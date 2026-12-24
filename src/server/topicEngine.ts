import { GoogleGenAI } from '@google/genai';

export type AcademicLevel = 'BSc' | 'MSc' | 'PhD';

export interface TopicGenerationInput {
  discipline: string;
  customField?: string;
  keywords: string;
  level: AcademicLevel;
  methodology: string;
  resourceTier: string;
  region: string;
}

export interface ServerAnchorPaper {
  title: string;
  authors: string;
  year: number;
  journal: string;
  doiUrl: string;
  doiLabel: string;
}

export interface GeneratedTopicResponseItem {
  id: string;
  discipline: string;
  level: AcademicLevel;
  methodology: string;
  resourceTier: string;
  region: string;
  timeframe: string;
  title: string;
  narrowerTitle: string;
  computationalTitle: string;
  rationale: string;
  variables: string;
  suggestedMethod: string;
  anchorPapers: ServerAnchorPaper[];
}

export interface TopicGenerationResult {
  topics: GeneratedTopicResponseItem[];
  sourceNote: string;
  matchedWorksCount: number;
}

interface OpenAlexWork {
  display_name?: string;
  publication_year?: number;
  doi?: string;
  abstract_inverted_index?: Record<string, number[]> | null;
  primary_location?: {
    source?: {
      display_name?: string;
    };
  };
  authorships?: Array<{
    author?: {
      display_name?: string;
    };
  }>;
}

interface GeminiSynthesizedTopic {
  title: string;
  narrowerTitle: string;
  computationalTitle: string;
  rationale: string;
  variables: string;
  suggestedMethod: string;
  timeframe: string;
}

const VALID_LEVELS: ReadonlyArray<AcademicLevel> = ['BSc', 'MSc', 'PhD'];

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLength);
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function formatOpenAlexAuthor(work: OpenAlexWork): string {
  const first = work.authorships?.[0]?.author?.display_name;
  if (!first) return 'Scholarly Consortium';
  const parts = first.trim().split(/\s+/);
  const surname = parts[parts.length - 1] ?? first;
  return (work.authorships?.length ?? 0) > 1 ? `${surname} et al.` : surname;
}

function reconstructAbstract(
  invertedIndex: Record<string, number[]> | null | undefined,
  maxWords = 90
): string {
  if (!invertedIndex || typeof invertedIndex !== 'object') return '';
  const words: string[] = [];
  for (const [token, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      if (typeof pos === 'number' && pos >= 0 && pos < 600) {
        words[pos] = token;
      }
    }
  }
  const clean = words.filter(Boolean).slice(0, maxWords).join(' ');
  return clean ? `${clean}...` : '';
}

async function fetchRecentOpenAlexWorks(
  searchQuery: string
): Promise<Array<{ paper: ServerAnchorPaper; abstractSnippet: string }>> {
  const fetchWindow = async (yearFilter: string) => {
    const url = new URL('https://api.openalex.org/works');
    url.searchParams.set('search', searchQuery);
    url.searchParams.set('filter', `publication_year:${yearFilter},has_doi:true,is_paratext:false`);
    url.searchParams.set('per-page', '10');
    url.searchParams.set('sort', 'relevance_score:desc');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    try {
      const response = await fetch(url.toString(), {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'TopicPulse/1.0 (https://topicpulse.app)',
        },
      });
      if (!response.ok) return [];
      const payload = (await response.json()) as { results?: OpenAlexWork[] };
      return payload.results ?? [];
    } catch {
      return [];
    } finally {
      clearTimeout(timeout);
    }
  };

  let works = await fetchWindow('2024-2026');
  if (works.length < 4) {
    const broader = await fetchWindow('2022-2026');
    const seen = new Set(works.map((w) => w.doi));
    for (const item of broader) {
      if (item.doi && !seen.has(item.doi)) {
        works.push(item);
        seen.add(item.doi);
      }
    }
  }

  return works
    .filter((w) => w.display_name && w.doi && isSafeHttpUrl(w.doi))
    .slice(0, 8)
    .map((w) => {
      const rawDoi = w.doi ?? '';
      const cleanLabel = rawDoi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
      return {
        paper: {
          title: sanitizeText(w.display_name, 260) || 'Untitled scholarly record',
          authors: formatOpenAlexAuthor(w),
          year: typeof w.publication_year === 'number' ? w.publication_year : 2025,
          journal:
            sanitizeText(w.primary_location?.source?.display_name, 140) ||
            'Peer-Reviewed Journal',
          doiUrl: rawDoi,
          doiLabel: cleanLabel,
        },
        abstractSnippet: reconstructAbstract(w.abstract_inverted_index),
      };
    });
}

export class TopicGenerationError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

interface ModelAttemptConfig {
  model: string;
  thinkingLevel: 'minimal' | 'low';
}

const GEMINI_MODEL_FALLBACK_CHAIN: ReadonlyArray<ModelAttemptConfig> = [
  { model: 'gemini-helium', thinkingLevel: 'low' },
  { model: 'gemini-3.5-flash-lite', thinkingLevel: 'minimal' },
  { model: 'gemini-4-hydrogen', thinkingLevel: 'low' },
];

interface ParsedUpstreamError {
  status?: number;
  code?: string;
  message: string;
}

function parseUpstreamError(err: unknown): ParsedUpstreamError {
  const rawMessage = err instanceof Error ? err.message : String(err ?? 'Unknown upstream error');
  const statusFromProp =
    typeof (err as { status?: unknown })?.status === 'number'
      ? ((err as { status: number }).status)
      : undefined;

  let extractedMessage = rawMessage;
  let extractedCode: string | undefined;
  let extractedStatus = statusFromProp;

  // Unwrap nested JSON error bodies returned by Google APIs so users never see raw JSON blobs
  const jsonMatch = rawMessage.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]) as {
        error?: { code?: number; message?: string; status?: string };
        message?: string;
        status?: string;
      };
      if (parsed.error?.message) {
        extractedMessage = parsed.error.message;
      } else if (parsed.message) {
        extractedMessage = parsed.message;
      }
      if (typeof parsed.error?.code === 'number') {
        extractedStatus = extractedStatus ?? parsed.error.code;
      }
      if (typeof parsed.error?.status === 'string') {
        extractedCode = parsed.error.status;
      } else if (typeof parsed.status === 'string') {
        extractedCode = parsed.status;
      }
    } catch {
      // Keep rawMessage when JSON snippet isn't valid JSON
    }
  }

  if (!extractedStatus) {
    const codeMatch = rawMessage.match(/\b(400|401|403|404|429|500|502|503|504)\b/);
    if (codeMatch) {
      extractedStatus = Number(codeMatch[1]);
    }
  }

  return {
    status: extractedStatus,
    code: extractedCode,
    message: extractedMessage.replace(/\s+/g, ' ').trim().slice(0, 260),
  };
}

function isApiKeyError(parsed: ParsedUpstreamError): boolean {
  const upper = `${parsed.code ?? ''} ${parsed.message}`.toUpperCase();
  return (
    parsed.status === 401 ||
    parsed.status === 403 ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('UNAUTHENTICATED') ||
    upper.includes('INVALID API KEY')
  );
}

function isHighDemandOrUnavailable(parsed: ParsedUpstreamError): boolean {
  const lower = `${parsed.code ?? ''} ${parsed.message}`.toLowerCase();
  return (
    parsed.status === 503 ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('capacity')
  );
}

function isQuotaOrRateLimit(parsed: ParsedUpstreamError): boolean {
  const lower = `${parsed.code ?? ''} ${parsed.message}`.toLowerCase();
  return (
    parsed.status === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit')
  );
}

function isTransientNetworkOrServerError(parsed: ParsedUpstreamError): boolean {
  const lower = `${parsed.code ?? ''} ${parsed.message}`.toLowerCase();
  return (
    parsed.status === 500 ||
    parsed.status === 502 ||
    parsed.status === 504 ||
    lower.includes('deadline_exceeded') ||
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('aborted') ||
    lower.includes('fetch failed') ||
    lower.includes('econnreset') ||
    lower.includes('etimedout') ||
    lower.includes('internal')
  );
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 22000,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function callStructuredGemini(params: {
  apiKey: string;
  systemInstruction: string;
  prompt: string;
  schema: Record<string, unknown>;
  actionLabel: string;
}): Promise<string> {
  const ai = createGeminiClient(params.apiKey);
  let lastError: ParsedUpstreamError | null = null;
  let sawHighDemand = false;
  let sawQuota = false;

  for (const candidate of GEMINI_MODEL_FALLBACK_CHAIN) {
    const maxAttemptsForModel = 2;

    for (let attempt = 1; attempt <= maxAttemptsForModel; attempt++) {
      try {
        const interaction = await ai.interactions.create({
          model: candidate.model,
          input: params.prompt,
          system_instruction: params.systemInstruction,
          store: false,
          generation_config: {
            thinking_level: candidate.thinkingLevel,
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: params.schema,
          },
        });

        const text = interaction.output_text?.trim();
        if (text) {
          return text;
        }
        lastError = {
          status: 502,
          message: `${candidate.model} returned an empty response.`,
        };
        break;
      } catch (err) {
        const parsed = parseUpstreamError(err);
        lastError = parsed;

        // Invalid or unauthorized API key: fail fast without wasting time on fallbacks
        if (isApiKeyError(parsed)) {
          throw new TopicGenerationError(
            'Your GEMINI_API_KEY was rejected or lacks permission. Check it in Vercel Project Settings → Environment Variables (or Settings → Secrets in AI Studio), then redeploy.',
            403
          );
        }

        // Immediately switch to the next healthy model on 503 high demand or 404 model unavailable
        if (isHighDemandOrUnavailable(parsed)) {
          sawHighDemand = true;
          break;
        }
        if (parsed.status === 404) {
          break;
        }

        if (isQuotaOrRateLimit(parsed)) {
          sawQuota = true;
          if (attempt < maxAttemptsForModel) {
            await delay(500 + Math.floor(Math.random() * 400));
            continue;
          }
          break;
        }

        if (isTransientNetworkOrServerError(parsed) && attempt < maxAttemptsForModel) {
          await delay(450 + Math.floor(Math.random() * 350));
          continue;
        }

        // Try the next model in the fallback chain for any other model-scoped error
        break;
      }
    }
  }

  if (sawHighDemand) {
    throw new TopicGenerationError(
      `Gemini is temporarily experiencing high demand across all backup models. Please wait a few seconds and click Try Again to ${params.actionLabel}.`,
      503
    );
  }

  if (sawQuota) {
    throw new TopicGenerationError(
      'Your Gemini API rate limit or quota was reached. Please wait a moment and try again, or switch to a billing-enabled API key in Settings → Secrets / Vercel Environment Variables.',
      429
    );
  }

  const detail = lastError?.message ? ` (${lastError.message})` : '';
  throw new TopicGenerationError(
    `Unable to ${params.actionLabel} right now${detail}. Please try again shortly.`,
    502
  );
}

export async function generateTopicsFromRequest(
  rawInput: Partial<TopicGenerationInput>
): Promise<TopicGenerationResult> {
  const disciplineBase = sanitizeText(rawInput.discipline, 80) || 'Interdisciplinary Studies';
  const customField = sanitizeText(rawInput.customField, 80);
  const activeDiscipline =
    disciplineBase === 'Custom / Other Field' && customField ? customField : disciplineBase;
  const keywords = sanitizeText(rawInput.keywords, 140);
  const level: AcademicLevel = VALID_LEVELS.includes(rawInput.level as AcademicLevel)
    ? (rawInput.level as AcademicLevel)
    : 'BSc';
  const methodology = sanitizeText(rawInput.methodology, 80) || 'Computational / Quantitative';
  const resourceTier =
    sanitizeText(rawInput.resourceTier, 80) || 'Desk, Library & Open Datasets';
  const region = sanitizeText(rawInput.region, 80) || 'Global';

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new TopicGenerationError(
      'GEMINI_API_KEY is not active on this deployment. Add it in Vercel Project Settings → Environment Variables (Production), or Settings → Secrets in AI Studio, then redeploy.',
      503
    );
  }

  const searchQuery = [activeDiscipline, keywords, region === 'Global' ? '' : region]
    .filter(Boolean)
    .join(' ')
    .slice(0, 160);

  const openAlexMatches = await fetchRecentOpenAlexWorks(searchQuery || activeDiscipline);

  const literatureContext =
    openAlexMatches.length > 0
      ? openAlexMatches
          .map(
            (m, i) =>
              `[${i + 1}] ${m.paper.authors} (${m.paper.year}) — "${m.paper.title}" (${m.paper.journal})${
                m.abstractSnippet ? `\nAbstract excerpt: ${m.abstractSnippet}` : ''
              }`
          )
          .join('\n\n')
      : `No direct OpenAlex hits returned for "${searchQuery}". Ground topics in current 2024–2026 scholarly debates in ${activeDiscipline}.`;

  const systemInstruction = `You are an experienced academic research advisor across all university faculties (STEM, Health & Medicine, Business & Economics, Law & Policy, Social Sciences, Education, Arts & Humanities, and Agriculture).
Generate exactly 4 distinct, contemporary, non-generic research project topics tailored strictly to the student's discipline, degree level, methodology, resource tier, and regional focus.
Rules:
- Avoid cliché, overly broad, or textbook titles. Make each topic concrete, researchable, and clearly scoped to the student's resource tier (e.g., if they only have desk/library/open-dataset access, do not propose expensive wet-lab assays or multi-site clinical trials).
- Adapt terminology naturally to the discipline: use variables/hypotheses for quantitative/experimental fields, and analytical lenses/corpora/comparative dimensions for law, humanities, or qualitative studies.
- Never invent DOIs or citations inside the JSON text fields (real anchor DOIs are attached separately).
- Keep each "rationale" to 3 crisp sentences explaining (1) timeliness from 2024-2026 trends, (2) practical feasibility under the stated resource tier, and (3) expected academic or applied contribution.`;

  const prompt = `Student Research Constraints:
- Discipline / Field of Study: ${activeDiscipline}
- Core Keywords / Subfield Focus: ${keywords || 'Current high-impact gaps in this field'}
- Academic Level: ${level}
- Preferred Methodology: ${methodology}
- Available Resource Tier: ${resourceTier}
- Geographic / Regional Context: ${region}

Recent Scholarly Literature Context (from OpenAlex):
${literatureContext}

Generate 4 distinct, feasible research topics with narrower and computational/desk-study variants.`;

  const responseText = await callStructuredGemini({
    apiKey,
    systemInstruction,
    prompt,
    actionLabel: 'synthesize topics',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'A specific, contemporary research title scoped to the student constraints.',
          },
          narrowerTitle: {
            type: 'string',
            description: 'A tighter, narrower-scope variation of the same topic for quick pivoting.',
          },
          computationalTitle: {
            type: 'string',
            description:
              'A desk-research, secondary-data, or computational variation requiring zero lab/field budget.',
          },
          rationale: {
            type: 'string',
            description:
              'Exactly 3 sentences covering 2024-2026 timeliness, resource feasibility, and contribution.',
          },
          variables: {
            type: 'string',
            description:
              'Core independent/dependent variables, or analytical dimensions/primary corpus for humanities/law.',
          },
          suggestedMethod: {
            type: 'string',
            description:
              'Practical, step-by-step methodology feasible under the selected resource tier.',
          },
          timeframe: {
            type: 'string',
            description: 'Realistic completion timeframe, e.g. "12–16 weeks".',
          },
        },
        required: [
          'title',
          'narrowerTitle',
          'computationalTitle',
          'rationale',
          'variables',
          'suggestedMethod',
          'timeframe',
        ],
      },
    },
  });

  let parsed: GeminiSynthesizedTopic[] = [];
  try {
    const raw = JSON.parse(responseText.trim());
    if (Array.isArray(raw)) {
      parsed = raw;
    }
  } catch {
    throw new TopicGenerationError('Failed to parse structured topic output.', 502);
  }

  if (parsed.length === 0) {
    throw new TopicGenerationError('No research topics were generated. Try broader keywords.', 502);
  }

  const papersPool = openAlexMatches.map((m) => m.paper);
  const stamp = Date.now();

  const topics: GeneratedTopicResponseItem[] = parsed.slice(0, 4).map((item, idx) => {
    const anchorPapers: ServerAnchorPaper[] = [];
    if (papersPool.length > 0) {
      const count = Math.min(2, papersPool.length);
      for (let j = 0; j < count; j++) {
        anchorPapers.push(papersPool[(idx * 2 + j) % papersPool.length]);
      }
    }

    return {
      id: `gen-${stamp}-${idx}`,
      discipline: activeDiscipline,
      level,
      methodology,
      resourceTier,
      region,
      timeframe: sanitizeText(item.timeframe, 40) || '12–16 weeks',
      title: sanitizeText(item.title, 280),
      narrowerTitle: sanitizeText(item.narrowerTitle, 280) || sanitizeText(item.title, 280),
      computationalTitle:
        sanitizeText(item.computationalTitle, 280) || sanitizeText(item.title, 280),
      rationale: sanitizeText(item.rationale, 900),
      variables: sanitizeText(item.variables, 500),
      suggestedMethod: sanitizeText(item.suggestedMethod, 600),
      anchorPapers,
    };
  });

  const sourceNote =
    papersPool.length > 0
      ? `OpenAlex (${papersPool.length} recent DOIs) + live synthesis for ${activeDiscipline}`
      : `Live multidisciplinary synthesis for ${activeDiscipline}`;

  return {
    topics,
    sourceNote,
    matchedWorksCount: papersPool.length,
  };
}

export interface OutlineGenerationInput {
  title: string;
  discipline: string;
  level: AcademicLevel;
  methodology: string;
  resourceTier: string;
  region: string;
  timeframe?: string;
  rationale?: string;
  variables?: string;
  suggestedMethod?: string;
  anchorPapers?: ServerAnchorPaper[];
}

export interface OutlineSection {
  heading: string;
  purpose: string;
  keyPoints: string[];
  estimatedWeeks: string;
}

export interface ResearchOutlineResult {
  workingTitle: string;
  discipline: string;
  level: AcademicLevel;
  methodology: string;
  resourceTier: string;
  timeframe: string;
  executiveSummary: string;
  problemStatement: string;
  aim: string;
  objectives: string[];
  researchQuestions: string[];
  sections: OutlineSection[];
  methodologySnapshot: string;
  risksAndMitigations: string[];
  expectedContribution: string;
  anchorPapers: ServerAnchorPaper[];
}

interface GeminiOutlineDraft {
  executiveSummary: string;
  problemStatement: string;
  aim: string;
  objectives: string[];
  researchQuestions: string[];
  sections: Array<{
    heading: string;
    purpose: string;
    keyPoints: string[];
    estimatedWeeks: string;
  }>;
  methodologySnapshot: string;
  risksAndMitigations: string[];
  expectedContribution: string;
}

function sanitizeStringList(value: unknown, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => sanitizeText(item, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

export async function draftOutlineFromRequest(
  rawInput: Partial<OutlineGenerationInput>
): Promise<ResearchOutlineResult> {
  const title = sanitizeText(rawInput.title, 300);
  if (!title) {
    throw new TopicGenerationError('Please select a research topic before drafting an outline.', 400);
  }

  const discipline = sanitizeText(rawInput.discipline, 80) || 'Interdisciplinary Studies';
  const level: AcademicLevel = VALID_LEVELS.includes(rawInput.level as AcademicLevel)
    ? (rawInput.level as AcademicLevel)
    : 'BSc';
  const methodology = sanitizeText(rawInput.methodology, 80) || 'Computational / Quantitative';
  const resourceTier =
    sanitizeText(rawInput.resourceTier, 80) || 'Desk, Library & Open Datasets';
  const region = sanitizeText(rawInput.region, 80) || 'Global';
  const timeframe = sanitizeText(rawInput.timeframe, 40) || '12–16 weeks';
  const rationale = sanitizeText(rawInput.rationale, 900);
  const variables = sanitizeText(rawInput.variables, 500);
  const suggestedMethod = sanitizeText(rawInput.suggestedMethod, 600);

  const safeAnchorPapers: ServerAnchorPaper[] = Array.isArray(rawInput.anchorPapers)
    ? rawInput.anchorPapers
        .filter(
          (p): p is ServerAnchorPaper =>
            Boolean(p && typeof p === 'object' && typeof p.title === 'string' && typeof p.doiUrl === 'string' && isSafeHttpUrl(p.doiUrl))
        )
        .slice(0, 4)
        .map((p) => ({
          title: sanitizeText(p.title, 260),
          authors: sanitizeText(p.authors, 120) || 'Scholarly Consortium',
          year: typeof p.year === 'number' ? p.year : 2025,
          journal: sanitizeText(p.journal, 140) || 'Peer-Reviewed Journal',
          doiUrl: p.doiUrl,
          doiLabel: sanitizeText(p.doiLabel, 120) || p.doiUrl.replace(/^https?:\/\/(dx\.)?doi\.org\//i, ''),
        }))
    : [];

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    throw new TopicGenerationError(
      'GEMINI_API_KEY is not active on this deployment. Add it in Vercel Project Settings → Environment Variables (Production), or Settings → Secrets in AI Studio, then redeploy.',
      503
    );
  }

  const anchorSummary =
    safeAnchorPapers.length > 0
      ? safeAnchorPapers
          .map((p, i) => `[${i + 1}] ${p.authors} (${p.year}) — "${p.title}" (${p.journal})`)
          .join('\n')
      : 'None attached yet; recommend standard database search strategies appropriate to the discipline.';

  const systemInstruction = `You are a senior academic thesis supervisor across all university disciplines (Sciences, Engineering, Health, Economics & Business, Law, Education, Social Sciences, Arts & Humanities, and Agriculture).
Draft a clear, logically sequenced, supervisor-ready research proposal outline for the exact topic provided.
Rules:
- Adapt chapter headings and terminology to the discipline (e.g., doctrinal/statutory chapters for Law, studio/design phases for Architecture, experimental controls/assays for Wet-Lab Sciences, datasets/identification strategy for Economics, qualitative coding/corpus for Humanities).
- Every section must logically build on the previous one from problem framing to contribution, fitting realistically within the student's timeframe and resource tier.
- Provide 5 or 6 ordered sections in "sections", each with 3–4 concrete, actionable bullet points in "keyPoints" and a realistic timeline window in "estimatedWeeks" (spanning the stated timeframe).
- Never invent DOIs, fake citations, or author names inside any text field; anchor references are attached separately.`;

  const prompt = `Draft a logical research outline for this topic:
- Working Title: ${title}
- Discipline / Field: ${discipline}
- Academic Level: ${level}
- Methodology: ${methodology}
- Resource Tier: ${resourceTier}
- Regional Context: ${region}
- Target Timeframe: ${timeframe}
${rationale ? `- Feasibility Rationale: ${rationale}` : ''}
${variables ? `- Core Variables / Analytical Scope: ${variables}` : ''}
${suggestedMethod ? `- Suggested Methodology: ${suggestedMethod}` : ''}

Attached Verified Anchor Papers:
${anchorSummary}`;

  const responseText = await callStructuredGemini({
    apiKey,
    systemInstruction,
    prompt,
    actionLabel: 'draft this outline',
    schema: {
      type: 'object',
      properties: {
        executiveSummary: {
          type: 'string',
          description: '2–3 sentence overview summarizing the logical arc and feasibility of the study.',
        },
        problemStatement: {
          type: 'string',
          description: 'Concise 2–3 sentence problem and literature gap statement.',
        },
        aim: {
          type: 'string',
          description: 'One clear overarching research aim.',
        },
        objectives: {
          type: 'array',
          items: { type: 'string' },
          description: '3–4 sequential, measurable research objectives.',
        },
        researchQuestions: {
          type: 'array',
          items: { type: 'string' },
          description: '2–3 focused research questions or testable hypotheses.',
        },
        sections: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              heading: {
                type: 'string',
                description: 'Logical chapter or section heading adapted to the discipline.',
              },
              purpose: {
                type: 'string',
                description: 'One sentence explaining this section’s role in the argument.',
              },
              keyPoints: {
                type: 'array',
                items: { type: 'string' },
                description: '3–4 concrete sub-points or tasks to write in this section.',
              },
              estimatedWeeks: {
                type: 'string',
                description: 'Realistic schedule window, e.g., "Weeks 1–2".',
              },
            },
            required: ['heading', 'purpose', 'keyPoints', 'estimatedWeeks'],
          },
          description: '5–6 logically ordered sections from Introduction to Conclusion/Contribution.',
        },
        methodologySnapshot: {
          type: 'string',
          description: 'Practical execution summary aligned with the student resource tier.',
        },
        risksAndMitigations: {
          type: 'array',
          items: { type: 'string' },
          description: '2–3 likely practical constraints paired with concrete mitigations.',
        },
        expectedContribution: {
          type: 'string',
          description: '1–2 sentences summarizing academic or applied contribution.',
        },
      },
      required: [
        'executiveSummary',
        'problemStatement',
        'aim',
        'objectives',
        'researchQuestions',
        'sections',
        'methodologySnapshot',
        'risksAndMitigations',
        'expectedContribution',
      ],
    },
  });

  let parsed: Partial<GeminiOutlineDraft>;
  try {
    parsed = JSON.parse(responseText.trim()) as Partial<GeminiOutlineDraft>;
  } catch {
    throw new TopicGenerationError('Failed to parse structured outline output.', 502);
  }

  const sections: OutlineSection[] = Array.isArray(parsed.sections)
    ? parsed.sections
        .filter((s) => s && typeof s === 'object' && typeof s.heading === 'string')
        .slice(0, 7)
        .map((s) => ({
          heading: sanitizeText(s.heading, 140),
          purpose: sanitizeText(s.purpose, 320),
          keyPoints: sanitizeStringList(s.keyPoints, 5, 240),
          estimatedWeeks: sanitizeText(s.estimatedWeeks, 40) || 'Flexible',
        }))
    : [];

  if (sections.length === 0) {
    throw new TopicGenerationError('Outline draft was incomplete. Please try again.', 502);
  }

  return {
    workingTitle: title,
    discipline,
    level,
    methodology,
    resourceTier,
    timeframe,
    executiveSummary: sanitizeText(parsed.executiveSummary, 800),
    problemStatement: sanitizeText(parsed.problemStatement, 800),
    aim: sanitizeText(parsed.aim, 400),
    objectives: sanitizeStringList(parsed.objectives, 5, 260),
    researchQuestions: sanitizeStringList(parsed.researchQuestions, 4, 260),
    sections,
    methodologySnapshot: sanitizeText(parsed.methodologySnapshot, 700),
    risksAndMitigations: sanitizeStringList(parsed.risksAndMitigations, 4, 300),
    expectedContribution: sanitizeText(parsed.expectedContribution, 500),
    anchorPapers: safeAnchorPapers,
  };
}

