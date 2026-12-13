import { useState, useMemo, useRef } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Download,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AcademicLevel,
  AnchorPaper,
  CURATED_TOPICS,
  DISCIPLINES,
  MethodologyType,
  REGIONS,
  ResearchTopicItem,
  ResourceTier,
} from '../data/landingContent';

type RefinementMode = 'default' | 'narrower' | 'computational';

interface OpenAlexWork {
  display_name?: string;
  publication_year?: number;
  doi?: string;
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

export function InteractiveGeneratorPreview() {
  const [discipline, setDiscipline] = useState<string>('Biochemistry');
  const [keywords, setKeywords] = useState<string>('phytomedicine & enzyme inhibition');
  const [level, setLevel] = useState<AcademicLevel>('BSc');
  const [methodology, setMethodology] = useState<MethodologyType>('Wet-Lab');
  const [resourceTier, setResourceTier] = useState<ResourceTier>('Low / Standard Lab');
  const [region, setRegion] = useState<string>('Sub-Saharan Africa');

  const [topics, setTopics] = useState<ResearchTopicItem[]>(
    CURATED_TOPICS.filter((t) => t.discipline === 'Biochemistry')
  );
  const [selectedId, setSelectedId] = useState<string>(CURATED_TOPICS[0].id);
  const [refinements, setRefinements] = useState<Record<string, RefinementMode>>({});
  const [savedIds, setSavedIds] = useState<string[]>([CURATED_TOPICS[0].id]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [sourceNote, setSourceNote] = useState<string>(
    'Grounded in recent 2024–2026 scholarly records'
  );
  const [exportedId, setExportedId] = useState<string | null>(null);
  const inspectorRef = useRef<HTMLDivElement | null>(null);

  const handleSelectTopic = (id: string) => {
    setSelectedId(id);
    if (window.innerWidth < 1024 && inspectorRef.current) {
      window.requestAnimationFrame(() => {
        inspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  };

  const selectedTopic = useMemo(
    () => topics.find((t) => t.id === selectedId) ?? topics[0],
    [topics, selectedId]
  );

  const activeRefinement: RefinementMode = selectedTopic
    ? refinements[selectedTopic.id] ?? 'default'
    : 'default';

  const getDisplayTitle = (topic: ResearchTopicItem) => {
    const mode = refinements[topic.id] ?? 'default';
    if (mode === 'narrower') return topic.narrowerTitle;
    if (mode === 'computational') return topic.computationalTitle;
    return topic.title;
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);

    const matchingBase = CURATED_TOPICS.filter((item) => item.discipline === discipline);
    const pool = matchingBase.length > 0 ? matchingBase : CURATED_TOPICS.slice(0, 3);

    const queryText = [discipline, keywords.trim()].filter(Boolean).join(' ').slice(0, 140);
    let livePapers: AnchorPaper[] = [];

    try {
      const url = new URL('https://api.openalex.org/works');
      url.searchParams.set('search', queryText);
      url.searchParams.set('filter', 'publication_year:2024-2026,has_doi:true');
      url.searchParams.set('per-page', '6');
      url.searchParams.set('sort', 'cited_by_count:desc');

      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 5000);
      const response = await fetch(url.toString(), { signal: controller.signal });
      window.clearTimeout(timeout);

      if (response.ok) {
        const payload = (await response.json()) as { results?: OpenAlexWork[] };
        const works = payload.results ?? [];
        livePapers = works
          .filter((w) => w.display_name && w.doi && isSafeHttpUrl(w.doi))
          .slice(0, 6)
          .map((w) => {
            const rawDoi = w.doi ?? '';
            const cleanLabel = rawDoi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
            return {
              title: w.display_name ?? 'Untitled scholarly record',
              authors: formatOpenAlexAuthor(w),
              year: w.publication_year ?? 2025,
              journal: w.primary_location?.source?.display_name ?? 'Peer-Reviewed Journal',
              doiUrl: rawDoi,
              doiLabel: cleanLabel,
            };
          });
      }
    } catch {
      livePapers = [];
    }

    const cleanKeywordFocus = keywords.trim() || `${discipline.toLowerCase()} mechanisms`;

    const synthesized: ResearchTopicItem[] = pool.map((base, idx) => {
      const assignedPapers =
        livePapers.length >= 2
          ? livePapers.slice((idx * 2) % livePapers.length, (idx * 2) % livePapers.length + 2)
          : base.anchorPapers;

      const finalPapers = assignedPapers.length >= 2 ? assignedPapers : base.anchorPapers;

      const customSuffix =
        idx === 0 &&
        keywords.trim() &&
        !base.title.toLowerCase().includes(keywords.trim().toLowerCase().slice(0, 10))
          ? ` with emphasis on ${cleanKeywordFocus}`
          : '';

      return {
        ...base,
        id: `${base.id}-${Date.now()}-${idx}`,
        level,
        methodology,
        resourceTier,
        region,
        title: `${base.title}${customSuffix}`,
        anchorPapers: finalPapers,
      };
    });

    setTopics(synthesized);
    setSelectedId(synthesized[0].id);
    setRefinements({});
    setSourceNote(
      livePapers.length >= 2
        ? `Live OpenAlex pull: matched ${livePapers.length} recent DOI records (2024–2026)`
        : 'Grounded in curated 2024–2026 scholarly records'
    );
    setIsGenerating(false);
  };

  const handleExportMarkdown = (topic: ResearchTopicItem) => {
    const title = getDisplayTitle(topic);
    const refs = topic.anchorPapers
      .map(
        (paper, i) =>
          `${i + 1}. ${paper.authors} (${paper.year}). *${paper.title}*. ${paper.journal}. DOI: ${paper.doiUrl}`
      )
      .join('\n');

    const markdown = [
      `# Research Topic Brief — TopicPulse`,
      ``,
      `## Proposed Title`,
      title,
      ``,
      `## Student Constraints`,
      `- Discipline: ${topic.discipline}`,
      `- Academic Level: ${topic.level}`,
      `- Methodology: ${activeRefinement === 'computational' ? 'Computational / Dry-Lab' : topic.methodology}`,
      `- Resource Tier: ${topic.resourceTier}`,
      `- Regional Focus: ${topic.region}`,
      `- Estimated Timeframe: ${topic.timeframe}`,
      ``,
      `## Feasibility & Literature Rationale`,
      topic.rationale,
      ``,
      `## Key Variables`,
      topic.variables,
      ``,
      `## Suggested Study Design`,
      topic.suggestedMethod,
      ``,
      `## Verified Anchor Papers (2024–2026)`,
      refs,
    ].join('\n');

    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `topicpulse-brief-${topic.discipline.toLowerCase().replace(/\s+/g, '-')}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);

    setExportedId(topic.id);
    window.setTimeout(() => setExportedId(null), 2400);
  };

  return (
    <section
      id="try-generator"
      aria-labelledby="try-generator-heading"
      className="py-20 sm:py-28 border-y border-slate-200/80 bg-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-700 mb-2">Interactive Sandbox</p>
            <h2
              id="try-generator-heading"
              className="text-2xl sm:text-3xl lg:text-[2.25rem] font-semibold tracking-[-0.02em] leading-[1.15] text-[#0C1424] text-balance"
            >
              Test the constraint engine before signing up
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 tabular-figures">
            {sourceNote} · {savedIds.length} shortlisted
          </p>
        </div>

        {/* Constraint Form Bar */}
        <form
          onSubmit={handleGenerate}
          className="rounded-2xl border border-slate-200/90 bg-[#F8F9FB] p-4 sm:p-6 lg:p-7 mb-7 sm:mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
            <div className="md:col-span-3">
              <label
                htmlFor="tp-discipline"
                className="block text-xs font-semibold text-slate-700 mb-2"
              >
                Broad Discipline
              </label>
              <select
                id="tp-discipline"
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value)}
                className="tp-select h-11 text-sm"
              >
                {DISCIPLINES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="tp-keywords"
                className="block text-xs font-semibold text-slate-700 mb-2"
              >
                Core Subfield & Keywords
              </label>
              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="tp-keywords"
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  maxLength={120}
                  placeholder="e.g., phytomedicine & enzyme inhibition"
                  className="tp-input pl-10"
                />
              </div>
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="tp-region"
                className="block text-xs font-semibold text-slate-700 mb-2"
              >
                Geographic / Regional Focus
              </label>
              <select
                id="tp-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="tp-select h-11 text-sm"
              >
                {REGIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 pt-5 border-t border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center gap-3 sm:gap-3.5">
              {/* Academic Level Segmented Control */}
              <div className="flex items-center justify-between sm:justify-start gap-2.5">
                <span className="text-xs font-semibold text-slate-600 shrink-0">Level</span>
                <div
                  role="group"
                  aria-label="Academic level"
                  className="inline-flex items-center p-1 rounded-xl bg-slate-200/75 flex-1 sm:flex-initial"
                >
                  {(['BSc', 'MSc', 'PhD'] as AcademicLevel[]).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setLevel(item)}
                      className={`flex-1 sm:flex-initial px-3.5 py-2 sm:py-1.5 text-xs font-semibold rounded-lg transition-all duration-150 whitespace-nowrap shrink-0 ${
                        level === item
                          ? 'bg-white text-[#0C1424] shadow-[0_1px_2px_rgba(12,20,36,0.08)]'
                          : 'text-slate-600 hover:text-[#0C1424]'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 min-[440px]:grid-cols-2 sm:flex sm:items-center gap-2.5 sm:gap-3">
                {/* Methodology Selector */}
                <div className="flex items-center gap-2">
                  <SlidersHorizontal
                    className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:block"
                    aria-hidden="true"
                  />
                  <label htmlFor="tp-method" className="sr-only">
                    Methodology
                  </label>
                  <select
                    id="tp-method"
                    value={methodology}
                    onChange={(e) => setMethodology(e.target.value as MethodologyType)}
                    className="tp-select h-10 w-full sm:w-auto sm:min-w-[148px] text-xs font-medium text-slate-700 rounded-xl"
                  >
                    <option value="Wet-Lab">Wet-Lab</option>
                    <option value="Computational">Computational</option>
                    <option value="Survey / Clinical">Survey / Clinical</option>
                    <option value="Literature Review">Literature Review</option>
                  </select>
                </div>

                {/* Resource Tier Selector */}
                <div>
                  <label htmlFor="tp-tier" className="sr-only">
                    Resource tier
                  </label>
                  <select
                    id="tp-tier"
                    value={resourceTier}
                    onChange={(e) => setResourceTier(e.target.value as ResourceTier)}
                    className="tp-select h-10 w-full sm:w-auto sm:min-w-[168px] text-xs font-medium text-slate-700 rounded-xl"
                  >
                    <option value="Low / Standard Lab">Low / Standard Lab</option>
                    <option value="Computational Only">Computational Only</option>
                    <option value="Core Facility Access">Core Facility Access</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              className="tp-btn-primary h-11 px-6 rounded-xl text-sm w-full lg:w-auto"
            >
              <RefreshCw
                className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {isGenerating ? 'Querying OpenAlex...' : 'Generate Topics'}
            </button>
          </div>
        </form>

        {/* Results Split View: Topic List + Detailed Feasibility Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: Generated Topic List */}
          <div className="lg:col-span-5 space-y-3.5">
            {topics.map((topic, index) => {
              const isSelected = selectedTopic?.id === topic.id;
              const isSaved = savedIds.includes(topic.id);
              return (
                <div
                  key={topic.id}
                  onClick={() => handleSelectTopic(topic.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectTopic(topic.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className={`rounded-2xl border p-5 sm:p-6 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                    isSelected
                      ? 'border-blue-700 bg-[#EFF4FF]/65 ring-1 ring-blue-700/15 shadow-[0_2px_10px_-4px_rgba(29,78,216,0.16)]'
                      : 'border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`font-mono font-medium tabular-figures ${
                          isSelected ? 'text-blue-700' : 'text-slate-400'
                        }`}
                      >
                        0{index + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{topic.level}</span>
                      <span aria-hidden="true">·</span>
                      <span>{topic.resourceTier}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSave(topic.id);
                      }}
                      aria-label={isSaved ? 'Remove from shortlist' : 'Save topic to shortlist'}
                      className={`w-8 h-8 inline-flex items-center justify-center rounded-lg transition-colors duration-150 ${
                        isSaved
                          ? 'text-blue-700 bg-blue-100/80 hover:bg-blue-100'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={isSaved ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  <h3 className="text-[16px] font-semibold text-[#0C1424] leading-[1.38] mb-3">
                    {getDisplayTitle(topic)}
                  </h3>
                  <p className="text-xs text-slate-500 tabular-figures">
                    {topic.region} · {topic.timeframe} · {topic.anchorPapers.length} anchor DOIs
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right column: Feasibility & Rationale Inspector */}
          {selectedTopic && (
            <div
              ref={inspectorRef}
              className="lg:col-span-7 tp-card p-5 sm:p-8 lg:p-9 min-w-0 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200/80">
                <div className="text-xs text-slate-500 flex items-center flex-wrap gap-2">
                  <span className="font-semibold text-blue-700">{selectedTopic.discipline}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedTopic.level} Scope</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeRefinement === 'computational'
                      ? 'Computational Study'
                      : selectedTopic.methodology}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-figures">{selectedTopic.timeframe}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleExportMarkdown(selectedTopic)}
                  className="tp-btn-secondary px-3.5 py-2 rounded-lg text-xs"
                >
                  {exportedId === selectedTopic.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      Brief Exported
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      Export Markdown Brief
                    </>
                  )}
                </button>
              </div>

              <h3 className="text-xl sm:text-[1.5rem] font-semibold tracking-[-0.015em] text-[#0C1424] leading-[1.3] mt-6 mb-5">
                {getDisplayTitle(selectedTopic)}
              </h3>

              {/* Refinement Actions */}
              <div className="flex flex-wrap items-center gap-2.5 mb-7">
                <button
                  type="button"
                  onClick={() =>
                    setRefinements((prev) => ({
                      ...prev,
                      [selectedTopic.id]:
                        activeRefinement === 'narrower' ? 'default' : 'narrower',
                    }))
                  }
                  className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all duration-150 whitespace-nowrap shrink-0 ${
                    activeRefinement === 'narrower'
                      ? 'bg-blue-700 text-white border-blue-700 shadow-[0_1px_2px_rgba(29,78,216,0.25)]'
                      : 'bg-[#F8F9FB] text-slate-700 border-slate-200/90 hover:border-slate-300 hover:bg-slate-100/80 hover:text-[#0C1424]'
                  }`}
                >
                  {activeRefinement === 'narrower' ? 'Reset Scope' : 'Make it narrower'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRefinements((prev) => ({
                      ...prev,
                      [selectedTopic.id]:
                        activeRefinement === 'computational' ? 'default' : 'computational',
                    }))
                  }
                  className={`px-4 py-2 rounded-lg text-xs font-medium border transition-all duration-150 whitespace-nowrap shrink-0 ${
                    activeRefinement === 'computational'
                      ? 'bg-blue-700 text-white border-blue-700 shadow-[0_1px_2px_rgba(29,78,216,0.25)]'
                      : 'bg-[#F8F9FB] text-slate-700 border-slate-200/90 hover:border-slate-300 hover:bg-slate-100/80 hover:text-[#0C1424]'
                  }`}
                >
                  {activeRefinement === 'computational'
                    ? 'Restore Original Method'
                    : 'Adjust for computational study'}
                </button>
              </div>

              <div className="space-y-6 text-sm leading-[1.68] text-slate-600">
                <div>
                  <h4 className="text-xs font-semibold text-[#0C1424] mb-2 font-sans">
                    Feasibility & Timeliness Rationale
                  </h4>
                  <p>{selectedTopic.rationale}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-100">
                  <div>
                    <h4 className="text-xs font-semibold text-[#0C1424] mb-2 font-sans">
                      Core Study Variables
                    </h4>
                    <p className="text-slate-600 leading-[1.65]">{selectedTopic.variables}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-[#0C1424] mb-2 font-sans">
                      Suggested Methodology
                    </h4>
                    <p className="text-slate-600 leading-[1.65]">{selectedTopic.suggestedMethod}</p>
                  </div>
                </div>

                {/* Anchor Papers */}
                <div className="pt-6 border-t border-slate-100">
                  <h4 className="text-xs font-semibold text-[#0C1424] mb-3.5 font-sans">
                    Verified Anchor Papers (2024–2026)
                  </h4>
                  <ul className="divide-y divide-slate-100">
                    {selectedTopic.anchorPapers.map((paper, idx) => (
                      <li
                        key={`${paper.doiLabel}-${idx}`}
                        className="py-3.5 first:pt-0 last:pb-0"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                          <div className="min-w-0">
                            <p className="font-medium text-[#0C1424] leading-snug break-words">
                              {paper.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-1.5 tabular-figures break-words">
                              {paper.authors} · {paper.year} · {paper.journal}
                            </p>
                          </div>
                          {isSafeHttpUrl(paper.doiUrl) && (
                            <a
                              href={paper.doiUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-mono text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 mt-0.5"
                            >
                              DOI
                              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
