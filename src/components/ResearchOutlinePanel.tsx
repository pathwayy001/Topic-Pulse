import {
  AlertCircle,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  RefreshCw,
  X,
} from 'lucide-react';

export interface OutlineAnchorPaper {
  title: string;
  authors: string;
  year: number;
  journal: string;
  doiUrl: string;
  doiLabel: string;
}

export interface OutlineSection {
  heading: string;
  purpose: string;
  keyPoints: string[];
  estimatedWeeks: string;
}

export interface ResearchOutline {
  workingTitle: string;
  discipline: string;
  level: string;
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
  anchorPapers: OutlineAnchorPaper[];
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatOutlineMarkdown(outline: ResearchOutline): string {
  const objectivesBlock =
    outline.objectives.length > 0
      ? outline.objectives.map((item, i) => `${i + 1}. ${item}`).join('\n')
      : '—';

  const questionsBlock =
    outline.researchQuestions.length > 0
      ? outline.researchQuestions.map((item, i) => `${i + 1}. ${item}`).join('\n')
      : '—';

  const sectionsBlock = outline.sections
    .map((sec, i) => {
      const bullets = sec.keyPoints.map((pt) => `  - ${pt}`).join('\n');
      return [
        `### ${String(i + 1).padStart(2, '0')}. ${sec.heading} (${sec.estimatedWeeks})`,
        sec.purpose,
        bullets,
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n\n');

  const risksBlock =
    outline.risksAndMitigations.length > 0
      ? outline.risksAndMitigations.map((item) => `- ${item}`).join('\n')
      : '—';

  const refsBlock =
    outline.anchorPapers.length > 0
      ? outline.anchorPapers
          .filter((p) => isSafeHttpUrl(p.doiUrl))
          .map(
            (paper, i) =>
              `${i + 1}. ${paper.authors} (${paper.year}). *${paper.title}*. ${paper.journal}. DOI: ${paper.doiUrl}`
          )
          .join('\n')
      : 'No verified OpenAlex DOI records were attached to this outline.';

  return [
    `# Logical Research Outline — TopicPulse`,
    ``,
    `## Working Title`,
    outline.workingTitle,
    ``,
    `- **Discipline:** ${outline.discipline}`,
    `- **Academic Level:** ${outline.level}`,
    `- **Methodology:** ${outline.methodology}`,
    `- **Resource Tier:** ${outline.resourceTier}`,
    `- **Target Timeframe:** ${outline.timeframe}`,
    ``,
    `## Executive Summary`,
    outline.executiveSummary,
    ``,
    `## Problem Statement & Literature Gap`,
    outline.problemStatement,
    ``,
    `## Research Aim`,
    outline.aim,
    ``,
    `## Specific Objectives`,
    objectivesBlock,
    ``,
    `## Research Questions / Hypotheses`,
    questionsBlock,
    ``,
    `## Chapter-by-Chapter Roadmap`,
    sectionsBlock,
    ``,
    `## Methodology & Resource Snapshot`,
    outline.methodologySnapshot,
    ``,
    `## Practical Risks & Mitigations`,
    risksBlock,
    ``,
    `## Expected Contribution`,
    outline.expectedContribution,
    ``,
    `## Verified Anchor References`,
    refsBlock,
  ].join('\n');
}

interface ResearchOutlinePanelProps {
  outline: ResearchOutline | null;
  isLoading: boolean;
  error: string | null;
  isCopied: boolean;
  onRegenerate: () => void;
  onCopy: () => void;
  onDownloadMarkdown: () => void;
  onClose?: () => void;
}

export function ResearchOutlinePanel({
  outline,
  isLoading,
  error,
  isCopied,
  onRegenerate,
  onCopy,
  onDownloadMarkdown,
  onClose,
}: ResearchOutlinePanelProps) {
  if (!isLoading && !error && !outline) {
    return null;
  }

  return (
    <div className="mt-7 pt-7 border-t border-slate-200/90">
      {isLoading && (
        <div
          aria-live="polite"
          className="rounded-2xl border border-slate-200/90 bg-[#F8F9FB] p-6 sm:p-7 space-y-5"
        >
          <div className="flex items-center gap-2.5 text-sm font-medium text-blue-700">
            <RefreshCw className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            <span>Drafting logical chapter structure, objectives, and timeline…</span>
          </div>
          <div className="space-y-3 animate-pulse">
            <div className="h-4 bg-slate-200/80 rounded w-3/4" />
            <div className="h-3 bg-slate-200/60 rounded w-full" />
            <div className="h-3 bg-slate-200/60 rounded w-5/6" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 animate-pulse">
            <div className="h-20 bg-white border border-slate-200/70 rounded-xl" />
            <div className="h-20 bg-white border border-slate-200/70 rounded-xl" />
          </div>
        </div>
      )}

      {!isLoading && error && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/75 px-4 py-3.5 text-xs text-red-800"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
            <span className="leading-relaxed">{error}</span>
          </div>
          <button
            type="button"
            onClick={onRegenerate}
            className="tp-btn-secondary px-3 py-1.5 rounded-lg text-xs self-start sm:self-center"
          >
            Try Again
          </button>
        </div>
      )}

      {!isLoading && outline && (
        <article
          aria-label="Drafted logical research outline"
          className="rounded-2xl border border-slate-200/90 bg-[#F8F9FB] overflow-hidden"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 bg-white border-b border-slate-200/80 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-blue-700 mb-1.5">
                  Logical Research Outline
                </p>
                <p className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-figures">
                  <span>{outline.discipline}</span>
                  <span aria-hidden="true">·</span>
                  <span>{outline.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{outline.timeframe}</span>
                  <span aria-hidden="true">·</span>
                  <span>{outline.sections.length} chapters</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onCopy}
                  className="tp-btn-secondary px-3 py-1.5 rounded-lg text-xs"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      Copy Outline
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={onDownloadMarkdown}
                  className="tp-btn-secondary px-3 py-1.5 rounded-lg text-xs"
                >
                  <Download className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  Outline (.md)
                </button>
                <button
                  type="button"
                  onClick={onRegenerate}
                  aria-label="Regenerate research outline"
                  className="tp-btn-secondary px-3 py-1.5 rounded-lg text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  Regenerate
                </button>
                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Hide outline"
                    className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <h4 className="text-base sm:text-lg font-semibold text-[#0C1424] leading-[1.35]">
              {outline.workingTitle}
            </h4>
          </div>

          <div className="p-5 sm:p-6 space-y-6 text-sm leading-[1.65] text-slate-600">
            {/* Executive Summary & Problem Statement */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <h5 className="text-xs font-semibold text-[#0C1424] mb-1.5 font-sans">
                  Executive Summary
                </h5>
                <p>{outline.executiveSummary}</p>
              </div>
              <div>
                <h5 className="text-xs font-semibold text-[#0C1424] mb-1.5 font-sans">
                  Problem Statement & Gap
                </h5>
                <p>{outline.problemStatement}</p>
              </div>
            </div>

            {/* Research Aim */}
            <div className="rounded-xl border border-slate-200/80 bg-white px-4 py-3.5">
              <h5 className="text-xs font-semibold text-blue-700 mb-1 font-sans">
                Overarching Research Aim
              </h5>
              <p className="text-[#0C1424] font-medium leading-[1.6]">{outline.aim}</p>
            </div>

            {/* Objectives & Research Questions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-200/80">
              <div>
                <h5 className="text-xs font-semibold text-[#0C1424] mb-2.5 font-sans">
                  Specific Objectives
                </h5>
                <ol className="space-y-2.5">
                  {outline.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-medium text-blue-700 tabular-figures mt-0.5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="text-slate-700">{obj}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h5 className="text-xs font-semibold text-[#0C1424] mb-2.5 font-sans">
                  Research Questions / Hypotheses
                </h5>
                <ul className="space-y-2.5">
                  {outline.researchQuestions.map((rq, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-medium text-slate-400 tabular-figures mt-0.5 shrink-0">
                        Q{idx + 1}
                      </span>
                      <span className="text-slate-700">{rq}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Ordered Chapter-by-Chapter Roadmap */}
            <div className="pt-5 border-t border-slate-200/80">
              <h5 className="text-xs font-semibold text-[#0C1424] mb-3.5 font-sans">
                Chapter-by-Chapter Roadmap
              </h5>
              <div className="rounded-xl border border-slate-200/80 bg-white divide-y divide-slate-100">
                {outline.sections.map((section, idx) => (
                  <div key={`${section.heading}-${idx}`} className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1.5">
                      <h6 className="text-sm font-semibold text-[#0C1424] flex items-baseline gap-2.5 font-sans">
                        <span className="font-mono text-xs font-medium text-blue-700 tabular-figures shrink-0">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{section.heading}</span>
                      </h6>
                      <span className="font-mono text-xs text-slate-500 tabular-figures whitespace-nowrap shrink-0">
                        {section.estimatedWeeks}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mb-3 leading-relaxed">
                      {section.purpose}
                    </p>
                    <ul className="space-y-1.5 text-xs sm:text-[13px] text-slate-700">
                      {section.keyPoints.map((point, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2">
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 shrink-0"
                            aria-hidden="true"
                          />
                          <span className="leading-relaxed">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* Methodology, Risks & Contribution */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-5 border-t border-slate-200/80">
              <div className="space-y-4">
                <div>
                  <h5 className="text-xs font-semibold text-[#0C1424] mb-1.5 font-sans">
                    Methodology & Resource Fit
                  </h5>
                  <p className="text-slate-600">{outline.methodologySnapshot}</p>
                </div>
                <div>
                  <h5 className="text-xs font-semibold text-[#0C1424] mb-1.5 font-sans">
                    Expected Contribution
                  </h5>
                  <p className="text-slate-600">{outline.expectedContribution}</p>
                </div>
              </div>

              <div>
                <h5 className="text-xs font-semibold text-[#0C1424] mb-2 font-sans">
                  Practical Risks & Mitigations
                </h5>
                <ul className="space-y-2.5 text-slate-600">
                  {outline.risksAndMitigations.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-blue-600/60 mt-2 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Anchor Papers attached to outline */}
            {outline.anchorPapers.length > 0 && (
              <div className="pt-5 border-t border-slate-200/80">
                <h5 className="text-xs font-semibold text-[#0C1424] mb-2.5 font-sans">
                  Verified References Attached
                </h5>
                <ul className="divide-y divide-slate-200/60">
                  {outline.anchorPapers.map((paper, idx) => (
                    <li
                      key={`${paper.doiLabel}-${idx}`}
                      className="py-2.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <span className="text-xs text-slate-700 leading-relaxed min-w-0 break-words">
                        <span className="font-medium text-[#0C1424]">{paper.title}</span>
                        {' — '}
                        <span className="text-slate-500">
                          {paper.authors} ({paper.year}), {paper.journal}
                        </span>
                      </span>
                      {isSafeHttpUrl(paper.doiUrl) && (
                        <a
                          href={paper.doiUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-blue-700 hover:text-blue-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                        >
                          DOI
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </article>
      )}
    </div>
  );
}
