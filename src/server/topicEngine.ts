import { GoogleGenAI, Type } from '@google/genai';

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

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new TopicGenerationError(
      'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets (or your hosting environment variables) to enable live synthesis across all disciplines.',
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

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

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

  let responseText: string | undefined;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: {
                type: Type.STRING,
                description: 'A specific, contemporary research title scoped to the student constraints.',
              },
              narrowerTitle: {
                type: Type.STRING,
                description: 'A tighter, narrower-scope variation of the same topic for quick pivoting.',
              },
              computationalTitle: {
                type: Type.STRING,
                description:
                  'A desk-research, secondary-data, or computational variation requiring zero lab/field budget.',
              },
              rationale: {
                type: Type.STRING,
                description:
                  'Exactly 3 sentences covering 2024-2026 timeliness, resource feasibility, and contribution.',
              },
              variables: {
                type: Type.STRING,
                description:
                  'Core independent/dependent variables, or analytical dimensions/primary corpus for humanities/law.',
              },
              suggestedMethod: {
                type: Type.STRING,
                description:
                  'Practical, step-by-step methodology feasible under the selected resource tier.',
              },
              timeframe: {
                type: Type.STRING,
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
      },
    });
    responseText = response.text;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Upstream topic synthesis request failed.';
    throw new TopicGenerationError(
      `Unable to synthesize topics right now (${message}). Please try again shortly.`,
      502
    );
  }

  if (!responseText) {
    throw new TopicGenerationError('Topic synthesis returned an empty response.', 502);
  }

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
