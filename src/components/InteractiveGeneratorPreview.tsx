import { useState, useMemo, useRef } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bookmark,
  Check,
  Download,
  ListOrdered,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  AcademicLevel,
  CURATED_TOPICS,
  CUSTOM_DISCIPLINE_VALUE,
  DISCIPLINE_DEFAULT_KEYWORDS,
  DISCIPLINE_GROUPS,
  MethodologyType,
  REGIONS,
  ResearchTopicItem,
  ResourceTier,
} from '../data/landingContent';
import { trackEvent } from '../utils/analytics';
import {
  formatOutlineMarkdown,
  ResearchOutline,
  ResearchOutlinePanel,
} from './ResearchOutlinePanel';

type RefinementMode = 'default' | 'narrower' | 'computational';

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function InteractiveGeneratorPreview() {
  const [discipline, setDiscipline] = useState<string>('Biochemistry');
  const [customField, setCustomField] = useState<string>('');
  const [keywords, setKeywords] = useState<string>(DISCIPLINE_DEFAULT_KEYWORDS['Biochemistry']);
  const [keywordsDirty, setKeywordsDirty] = useState<boolean>(false);
  const [level, setLevel] = useState<AcademicLevel>('BSc');
  const [methodology, setMethodology] = useState<MethodologyType>('Experimental / Lab / Studio');
  const [resourceTier, setResourceTier] = useState<ResourceTier>(
    'Low-Cost / Standard Lab or Studio'
  );
  const [region, setRegion] = useState<string>('Sub-Saharan Africa');

  const [topics, setTopics] = useState<ResearchTopicItem[]>(
    CURATED_TOPICS.slice(0, 4)
  );
  const [selectedId, setSelectedId] = useState<string>(CURATED_TOPICS[0].id);
  const [refinements, setRefinements] = useState<Record<string, RefinementMode>>({});
  const [savedIds, setSavedIds] = useState<string[]>([CURATED_TOPICS[0].id]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sourceNote, setSourceNote] = useState<string>(
    'Sample across disciplines · Click Generate Topics for live 2024–2026 synthesis'
  );
  const [exportedId, setExportedId] = useState<string | null>(null);
  const [outlines, setOutlines] = useState<Record<string, ResearchOutline>>({});
  const [outlineLoadingKey, setOutlineLoadingKey] = useState<string | null>(null);
  const [outlineErrors, setOutlineErrors] = useState<Record<string, string>>({});
  const [copiedOutlineKey, setCopiedOutlineKey] = useState<string | null>(null);
  const [hiddenOutlineKeys, setHiddenOutlineKeys] = useState<Record<string, boolean>>({});
  const inspectorRef = useRef<HTMLDivElement | null>(null);
  const outlineSectionRef = useRef<HTMLDivElement | null>(null);

  const isCustomMode = discipline === CUSTOM_DISCIPLINE_VALUE;

  const handleDisciplineChange = (nextDiscipline: string) => {
    setDiscipline(nextDiscipline);
    setErrorMsg(null);

    if (!keywordsDirty) {
      if (nextDiscipline === CUSTOM_DISCIPLINE_VALUE) {
        setKeywords('');
      } else {
        setKeywords(
          DISCIPLINE_DEFAULT_KEYWORDS[nextDiscipline] ??
            `recent advances in ${nextDiscipline.toLowerCase()}`
        );
      }
    }

    const matchingSample = CURATED_TOPICS.find((t) => t.discipline === nextDiscipline);
    if (matchingSample) {
      setSelectedId(matchingSample.id);
    }
  };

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

  const activeOutlineKey = selectedTopic
    ? `${selectedTopic.id}:${activeRefinement}`
    : '';
  const activeOutline = activeOutlineKey ? outlines[activeOutlineKey] ?? null : null;
  const activeOutlineError = activeOutlineKey ? outlineErrors[activeOutlineKey] ?? null : null;
  const isDraftingActiveOutline = Boolean(
    activeOutlineKey && outlineLoadingKey === activeOutlineKey
  );
  const isActiveOutlineHidden = Boolean(
    activeOutlineKey && hiddenOutlineKeys[activeOutlineKey]
  );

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
    setErrorMsg(null);

    if (isCustomMode && !customField.trim()) {
      setErrorMsg('Please enter your custom academic field of study before generating topics.');
      return;
    }

    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          discipline,
          customField: isCustomMode ? customField.trim() : '',
          keywords: keywords.trim(),
          level,
          methodology,
          resourceTier,
          region,
        }),
      });

      const data = (await response.json()) as {
        topics?: ResearchTopicItem[];
        sourceNote?: string;
        error?: string;
      };

      if (!response.ok || !Array.isArray(data.topics) || data.topics.length === 0) {
        setErrorMsg(
          data.error ||
            'Unable to generate topics right now. Please check your connection and try again.'
        );
        return;
      }

      setTopics(data.topics);
      setSelectedId(data.topics[0].id);
      setRefinements({});
      setOutlines({});
      setOutlineErrors({});
      setHiddenOutlineKeys({});
      setSourceNote(
        data.sourceNote || 'Grounded in recent 2024–2026 scholarly records'
      );

      trackEvent('generate_topics', {
        discipline: isCustomMode ? customField.trim() : discipline,
        level,
        methodology,
      });
    } catch {
      setErrorMsg(
        'Network error reaching the topic generator API. Please verify the server is running or try again shortly.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const triggerMarkdownDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  };

  const handleDraftOutline = async (topic: ResearchTopicItem) => {
    const mode = refinements[topic.id] ?? 'default';
    const key = `${topic.id}:${mode}`;
    const activeTitle = getDisplayTitle(topic);
    const activeMethodology =
      mode === 'computational' ? 'Computational / Secondary-Data Study' : topic.methodology;

    setHiddenOutlineKeys((prev) => ({ ...prev, [key]: false }));
    setOutlineErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setOutlineLoadingKey(key);

    window.requestAnimationFrame(() => {
      outlineSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    try {
      const response = await fetch('/api/draft-outline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: activeTitle,
          discipline: topic.discipline,
          level: topic.level,
          methodology: activeMethodology,
          resourceTier: topic.resourceTier,
          region: topic.region,
          timeframe: topic.timeframe,
          rationale: topic.rationale,
          variables: topic.variables,
          suggestedMethod: topic.suggestedMethod,
          anchorPapers: topic.anchorPapers,
        }),
      });

      const data = (await response.json()) as {
        outline?: ResearchOutline;
        error?: string;
      };

      if (!response.ok || !data.outline) {
        setOutlineErrors((prev) => ({
          ...prev,
          [key]:
            data.error ||
            'Unable to draft a logical outline right now. Please try again shortly.',
        }));
        return;
      }

      setOutlines((prev) => ({ ...prev, [key]: data.outline! }));
      trackEvent('draft_outline', {
        discipline: topic.discipline,
        level: topic.level,
        mode,
      });

      window.requestAnimationFrame(() => {
        outlineSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } catch {
      setOutlineErrors((prev) => ({
        ...prev,
        [key]:
          'Network error reaching the outline generator API. Please verify the server is running or try again shortly.',
      }));
    } finally {
      setOutlineLoadingKey((current) => (current === key ? null : current));
    }
  };

  const handleCopyOutline = async (outline: ResearchOutline, key: string) => {
    const markdown = formatOutlineMarkdown(outline);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(markdown);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = markdown;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      }
      setCopiedOutlineKey(key);
      trackEvent('copy_outline', { discipline: outline.discipline, level: outline.level });
      window.setTimeout(() => {
        setCopiedOutlineKey((current) => (current === key ? null : current));
      }, 2200);
    } catch {
      // Fallback silently if clipboard access is blocked in iframe
    }
  };

  const handleDownloadOutline = (outline: ResearchOutline) => {
    const slug = outline.discipline.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerMarkdownDownload(
      `topicpulse-outline-${slug}.md`,
      formatOutlineMarkdown(outline)
    );
    trackEvent('export_outline', { discipline: outline.discipline, level: outline.level });
  };

  const handleExportMarkdown = (topic: ResearchTopicItem) => {
    const mode = refinements[topic.id] ?? 'default';
    const outline = outlines[`${topic.id}:${mode}`];
    const title = getDisplayTitle(topic);
    const refs =
      topic.anchorPapers.length > 0
        ? topic.anchorPapers
            .map(
              (paper, i) =>
                `${i + 1}. ${paper.authors} (${paper.year}). *${paper.title}*. ${paper.journal}. DOI: ${paper.doiUrl}`
            )
            .join('\n')
        : 'Run a live search with keywords to attach specific OpenAlex DOI records.';

    const briefParts = [
      `# Research Topic Brief — TopicPulse`,
      ``,
      `## Proposed Title`,
      title,
      ``,
      `## Student Constraints`,
      `- Discipline: ${topic.discipline}`,
      `- Academic Level: ${topic.level}`,
      `- Methodology: ${
        mode === 'computational'
          ? 'Computational / Secondary-Data Study'
          : topic.methodology
      }`,
      `- Resource Tier: ${topic.resourceTier}`,
      `- Regional Focus: ${topic.region}`,
      `- Estimated Timeframe: ${topic.timeframe}`,
      ``,
      `## Feasibility & Literature Rationale`,
      topic.rationale,
      ``,
      `## Key Variables / Analytical Scope`,
      topic.variables,
      ``,
      `## Suggested Study Design`,
      topic.suggestedMethod,
      ``,
      `## Verified Anchor Papers (2024–2026)`,
      refs,
    ];

    if (outline) {
      briefParts.push(``, `---`, ``, formatOutlineMarkdown(outline));
    }

    const slug = topic.discipline.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    triggerMarkdownDownload(`topicpulse-brief-${slug}.md`, briefParts.join('\n'));

    setExportedId(topic.id);
    trackEvent('export_brief', {
      discipline: topic.discipline,
      level: topic.level,
      includes_outline: Boolean(outline),
    });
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
            <p className="text-sm font-semibold text-blue-700 mb-2">Interactive Generator</p>
            <h2
              id="try-generator-heading"
              className="text-2xl sm:text-3xl lg:text-[2.25rem] font-semibold tracking-[-0.02em] leading-[1.15] text-[#0C1424] text-balance"
            >
              Generate topics across any academic discipline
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
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-end">
            <div className={isCustomMode ? 'md:col-span-3' : 'md:col-span-4'}>
              <label
                htmlFor="tp-discipline"
                className="block text-xs font-semibold text-slate-700 mb-2"
              >
                Field of Study
              </label>
              <select
                id="tp-discipline"
                value={discipline}
                onChange={(e) => handleDisciplineChange(e.target.value)}
                className="tp-select h-11 text-sm"
              >
                {DISCIPLINE_GROUPS.map((group) => (
                  <optgroup key={group.faculty} label={group.faculty}>
                    {group.fields.map((field) => (
                      <option key={field} value={field}>
                        {field}
                      </option>
                    ))}
                  </optgroup>
                ))}
                <optgroup label="Any Other Subject">
                  <option value={CUSTOM_DISCIPLINE_VALUE}>Custom / Other Field...</option>
                </optgroup>
              </select>
            </div>

            {isCustomMode && (
              <div className="md:col-span-3">
                <label
                  htmlFor="tp-custom-field"
                  className="block text-xs font-semibold text-slate-700 mb-2"
                >
                  Enter Your Discipline
                </label>
                <input
                  id="tp-custom-field"
                  type="text"
                  value={customField}
                  onChange={(e) => setCustomField(e.target.value)}
                  maxLength={80}
                  placeholder="e.g., Maritime Law, Music Therapy"
                  className="tp-input"
                />
              </div>
            )}

            <div className={isCustomMode ? 'md:col-span-3' : 'md:col-span-5'}>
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
                  onChange={(e) => {
                    setKeywords(e.target.value);
                    setKeywordsDirty(true);
                  }}
                  maxLength={140}
                  placeholder="e.g., AI credit scoring, rural fintech, solar grids"
                  className="tp-input pl-10"
                />
              </div>
            </div>

            <div className="md:col-span-3">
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
                    className="tp-select h-10 w-full sm:w-auto sm:min-w-[200px] text-xs font-medium text-slate-700 rounded-xl"
                  >
                    <option value="Experimental / Lab / Studio">Experimental / Lab / Studio</option>
                    <option value="Computational / Quantitative">
                      Computational / Quantitative
                    </option>
                    <option value="Fieldwork / Clinical / Survey">
                      Fieldwork / Clinical / Survey
                    </option>
                    <option value="Systematic Review / Archival / Legal">
                      Systematic Review / Archival / Legal
                    </option>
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
                    className="tp-select h-10 w-full sm:w-auto sm:min-w-[210px] text-xs font-medium text-slate-700 rounded-xl"
                  >
                    <option value="Desk, Library & Open Datasets">
                      Desk, Library & Open Datasets
                    </option>
                    <option value="Low-Cost / Standard Lab or Studio">
                      Low-Cost / Standard Lab or Studio
                    </option>
                    <option value="Fieldwork / Clinic Access">Fieldwork / Clinic Access</option>
                    <option value="Core Facility / HPC Access">Core Facility / HPC Access</option>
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
              {isGenerating ? 'Synthesizing from OpenAlex...' : 'Generate Topics'}
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-xs text-red-800"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}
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
                      <span className="font-medium text-slate-700">{topic.discipline}</span>
                      <span aria-hidden="true">·</span>
                      <span>{topic.level}</span>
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
                      ? 'Desk / Computational Study'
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
                    : 'Adjust for desk / computational study'}
                </button>
                <button
                  type="button"
                  disabled={isDraftingActiveOutline}
                  onClick={() => {
                    if (activeOutline && isActiveOutlineHidden) {
                      setHiddenOutlineKeys((prev) => ({
                        ...prev,
                        [activeOutlineKey]: false,
                      }));
                      window.requestAnimationFrame(() => {
                        outlineSectionRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      });
                    } else {
                      handleDraftOutline(selectedTopic);
                    }
                  }}
                  className="tp-btn-primary px-4 py-2 rounded-lg text-xs"
                >
                  {isDraftingActiveOutline ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      Drafting Outline…
                    </>
                  ) : (
                    <>
                      <ListOrdered className="w-3.5 h-3.5" aria-hidden="true" />
                      {activeOutline
                        ? isActiveOutlineHidden
                          ? 'Show Logical Outline'
                          : 'Refresh Logical Outline'
                        : 'Draft Logical Outline'}
                    </>
                  )}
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
                      Core Variables / Analytical Scope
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
                  {selectedTopic.anchorPapers.length > 0 ? (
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
                  ) : (
                    <p className="text-xs text-slate-500">
                      No direct OpenAlex DOI matches were returned for this query. Try broader
                      keywords to attach anchor papers.
                    </p>
                  )}
                </div>

                {/* Logical Research Outline Section */}
                <div ref={outlineSectionRef} className="scroll-mt-24">
                  {!isActiveOutlineHidden && (
                    <ResearchOutlinePanel
                      outline={activeOutline}
                      isLoading={isDraftingActiveOutline}
                      error={activeOutlineError}
                      isCopied={Boolean(
                        activeOutlineKey && copiedOutlineKey === activeOutlineKey
                      )}
                      onRegenerate={() => handleDraftOutline(selectedTopic)}
                      onCopy={() => {
                        if (activeOutline && activeOutlineKey) {
                          handleCopyOutline(activeOutline, activeOutlineKey);
                        }
                      }}
                      onDownloadMarkdown={() => {
                        if (activeOutline) {
                          handleDownloadOutline(activeOutline);
                        }
                      }}
                      onClose={
                        activeOutline
                          ? () =>
                              setHiddenOutlineKeys((prev) => ({
                                ...prev,
                                [activeOutlineKey]: true,
                              }))
                          : undefined
                      }
                    />
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
