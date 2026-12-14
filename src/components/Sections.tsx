import { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  Globe,
  Layers,
  Minus,
  Sliders,
} from 'lucide-react';
import {
  COMPARISON_ROWS,
  FAQ_ITEMS,
  HOW_IT_WORKS_STEPS,
  TESTIMONIALS,
} from '../data/landingContent';
import { ResilientImage } from './ResilientImage';
import { PWAInstallButton } from './PWAInstallButton';

interface PricingProps {
  onSelectPlan: (planLabel: string) => void;
}

export function HowItWorksSection() {
  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-semibold text-blue-700 mb-2">How it works</p>
          <h2
            id="how-heading"
            className="text-3xl sm:text-[2.25rem] font-semibold tracking-[-0.02em] leading-[1.15] text-[#0C1424] text-balance"
          >
            From blank proposal page to a supervisor-ready brief in four steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-slate-200/90">
          {HOW_IT_WORKS_STEPS.map((step, index) => (
            <div
              key={step.number}
              className={`pt-8 pb-6 flex flex-col justify-between md:pr-8 ${
                index > 0 ? 'border-t md:border-t-0 border-slate-200/90' : ''
              } ${
                index % 2 === 1 ? 'md:border-l md:pl-8 lg:pl-8' : ''
              } ${
                index > 0 ? 'lg:border-l lg:pl-8' : ''
              } ${
                index >= 2 ? 'md:border-t lg:border-t-0' : ''
              }`}
            >
              <div>
                <span className="font-mono text-sm font-medium text-blue-700 tabular-figures">
                  {step.number}
                </span>
                <h3 className="text-lg font-semibold text-[#0C1424] mt-3.5 mb-2.5 leading-snug">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-[1.65]">{step.description}</p>
              </div>
              <p className="text-xs text-slate-400 font-medium mt-6 pt-4 border-t border-slate-200/60">
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BenefitsSection() {
  return (
    <section
      id="benefits"
      aria-labelledby="benefits-heading"
      className="py-20 sm:py-28 bg-white border-y border-slate-200/80"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-14">
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-blue-700 mb-2">Why TopicPulse</p>
            <h2
              id="benefits-heading"
              className="text-3xl sm:text-[2.25rem] font-semibold tracking-[-0.02em] leading-[1.15] text-[#0C1424] text-balance"
            >
              Built for real university constraints, not generic brainstorming
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base text-slate-600 leading-[1.65]">
              Standard chatbots generate repetitive titles that ignore reagent budgets, semester
              deadlines, and recent publications. TopicPulse grounds every suggestion in active
              literature and realistic methods.
            </p>
          </div>
        </div>

        {/* Quantified Proof Strip Adjacent to Claim */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pb-12 mb-12 border-b border-slate-200/90">
          <div>
            <p className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#0C1424] tabular-figures">
              2024–2026
            </p>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed max-w-[30ch]">
              Publication window pulled from OpenAlex & Semantic Scholar abstracts
            </p>
          </div>
          <div>
            <p className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#0C1424] tabular-figures">
              Under 15 min
            </p>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed max-w-[30ch]">
              Typical time to shortlist 3 feasible thesis angles instead of 2–4 weeks
            </p>
          </div>
          <div>
            <p className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-[#0C1424] tabular-figures">
              2–3 DOIs
            </p>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed max-w-[30ch]">
              Real, clickable anchor papers attached to every topic card to start your lit review
            </p>
          </div>
        </div>

        {/* Mobile Comparison Cards (zero horizontal scroll on small phones) */}
        <div className="space-y-3.5 md:hidden">
          {COMPARISON_ROWS.map((row) => (
            <div
              key={row.dimension}
              className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-[0_1px_3px_rgba(12,20,36,0.03)]"
            >
              <div className="px-4 py-3 bg-[#F8F9FB] border-b border-slate-200/80">
                <h3 className="text-sm font-semibold text-[#0C1424] font-sans">
                  {row.dimension}
                </h3>
              </div>
              <div className="p-4 space-y-3 text-sm">
                <div>
                  <p className="text-[11px] font-semibold text-slate-400 mb-1">
                    Generic AI Chatbots
                  </p>
                  <p className="text-slate-500 leading-relaxed flex items-start gap-2">
                    <Minus className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{row.generic}</span>
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-[11px] font-semibold text-blue-700 mb-1">TopicPulse Engine</p>
                  <p className="text-slate-800 font-medium leading-relaxed flex items-start gap-2">
                    <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{row.topicPulse}</span>
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop & Tablet Framed Comparison Table */}
        <div className="hidden md:block rounded-2xl border border-slate-200/90 overflow-hidden bg-white shadow-[0_1px_3px_rgba(12,20,36,0.03)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8F9FB] border-b border-slate-200/90 text-xs font-semibold text-slate-600">
                  <th className="py-4 px-6 w-[24%]">Evaluation Criteria</th>
                  <th className="py-4 px-6 w-[38%]">Generic AI Chatbots</th>
                  <th className="py-4 px-6 w-[38%] text-blue-700 bg-[#EFF4FF]/50">
                    TopicPulse Engine
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.dimension}
                    className="align-top transition-colors hover:bg-slate-50/60"
                  >
                    <td className="py-5 px-6 font-semibold text-[#0C1424]">{row.dimension}</td>
                    <td className="py-5 px-6 text-slate-500 leading-relaxed">
                      <span className="inline-flex items-start gap-2.5">
                        <Minus
                          className="w-4 h-4 text-slate-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{row.generic}</span>
                      </span>
                    </td>
                    <td className="py-5 px-6 text-slate-800 leading-relaxed font-medium bg-[#EFF4FF]/25">
                      <span className="inline-flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-blue-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{row.topicPulse}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  return (
    <section id="features" aria-labelledby="features-heading" className="py-20 sm:py-28">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-semibold text-blue-700 mb-2">Core Capabilities</p>
          <h2
            id="features-heading"
            className="text-3xl sm:text-[2.25rem] font-semibold tracking-[-0.02em] leading-[1.15] text-[#0C1424] text-balance"
          >
            Designed for how academic research is actually scoped and approved
          </h2>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Marquee Feature 1 (2 cols) */}
          <div className="md:col-span-2 tp-card p-8 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#EFF4FF] text-blue-700 flex items-center justify-center mb-5">
                <Sliders className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.015em] text-[#0C1424] mb-3">
                Constraint-Based Filter Engine Across All Faculties
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-[1.65] max-w-xl">
                Pick any discipline across Science, Engineering, Health, Business, Law, Education,
                or Humanities—then set your degree level, study mode, resource tier, and region so
                every generated angle fits your real schedule and budget.
              </p>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-5 text-xs">
              <div>
                <p className="text-slate-400 mb-1">Academic Tier</p>
                <p className="font-semibold text-[#0C1424]">BSc · MSc · PhD</p>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Study Mode</p>
                <p className="font-semibold text-[#0C1424]">Lab, Field, Quant & Legal</p>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Resource Scope</p>
                <p className="font-semibold text-[#0C1424]">Desk, Lab or Clinic</p>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Geography</p>
                <p className="font-semibold text-[#0C1424]">Local or Global Focus</p>
              </div>
            </div>
          </div>

          {/* Side Feature 2 (1 col) */}
          <div className="tp-card p-8 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#EFF4FF] text-blue-700 flex items-center justify-center mb-5">
                <Globe className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold tracking-[-0.015em] text-[#0C1424] mb-3">
                Trend-Grounded Literature Pull
              </h3>
              <p className="text-sm text-slate-600 leading-[1.65]">
                Queries OpenAlex and Semantic Scholar abstracts from the past 2–3 years to surface
                under-explored regional and methodological gaps rather than outdated textbook
                questions.
              </p>
            </div>
            <p className="text-xs font-mono text-slate-500 mt-8 pt-6 border-t border-slate-100 tabular-figures">
              240M+ indexed scholarly works
            </p>
          </div>

          {/* Side Feature 3 (1 col) */}
          <div className="tp-card p-8 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-[#EFF4FF] text-blue-700 flex items-center justify-center mb-5">
                <Layers className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold tracking-[-0.015em] text-[#0C1424] mb-3">
                One-Click Scope Refinement
              </h3>
              <p className="text-sm text-slate-600 leading-[1.65]">
                Spot an interesting angle that feels slightly too ambitious? Pivot instantly with
                targeted controls like “Make it narrower,” “Adjust for computational study,” or
                “Focus on local cohorts.”
              </p>
            </div>
            <p className="text-xs text-slate-500 mt-8 pt-6 border-t border-slate-100">
              Narrower scope · Dry-lab pivot · Regional focus
            </p>
          </div>

          {/* Marquee Feature 4 (2 cols with editorial photo) */}
          <div className="md:col-span-2 tp-card overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 p-8 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#EFF4FF] text-blue-700 flex items-center justify-center mb-5">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold tracking-[-0.015em] text-[#0C1424] mb-3">
                  Feasibility Rationale & Proposal Brief Export
                </h3>
                <p className="text-sm text-slate-600 leading-[1.65]">
                  Every topic includes a concise 3-sentence justification, study variables,
                  suggested assay or analytical workflow, and verified DOI anchor papers—ready to
                  bookmark or export as a clean Markdown or one-page PDF brief for your supervisor.
                </p>
              </div>
              <a
                href="#try-generator"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 mt-7 group whitespace-nowrap shrink-0"
              >
                Export a sample brief above
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
            <div className="lg:col-span-6 min-h-[240px]">
              <ResilientImage
                src="/src/assets/images/feature_lab_synthesis_1796233243884.jpg"
                alt="Graduate researcher reviewing printed academic literature beside organized laboratory pipettes and bench glassware"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="py-20 sm:py-28 bg-white border-y border-slate-200/80"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-sm font-semibold text-blue-700 mb-2">Student & Supervisor Feedback</p>
          <h2
            id="testimonials-heading"
            className="text-3xl sm:text-[2.25rem] font-semibold tracking-[-0.02em] leading-[1.15] text-[#0C1424] text-balance"
          >
            Trusted across undergraduate capstones, Master’s theses, and lab kickoffs
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {TESTIMONIALS.map((item) => (
            <figure
              key={item.name}
              className="rounded-2xl border border-slate-200/90 bg-[#F8F9FB] p-7 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-blue-700 mb-4">{item.outcome}</p>
                <blockquote className="text-sm text-slate-700 leading-[1.7]">
                  “{item.quote}”
                </blockquote>
              </div>
              <figcaption className="flex items-center gap-3.5 mt-8 pt-5 border-t border-slate-200/80">
                <ResilientImage
                  src={item.avatar}
                  alt={`Portrait of ${item.name}, ${item.role}`}
                  className="w-11 h-11 rounded-full object-cover shrink-0 border border-slate-200"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0C1424] truncate">{item.name}</p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {item.role} · {item.institution}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PricingSection({ onSelectPlan }: PricingProps) {
  const [proBilling, setProBilling] = useState<'pass' | 'monthly'>('pass');

  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="py-20 sm:py-28">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-blue-700 mb-2">Student-Friendly Pricing</p>
            <h2
              id="pricing-heading"
              className="text-3xl sm:text-[2.25rem] font-semibold tracking-[-0.02em] leading-[1.15] text-[#0C1424] text-balance"
            >
              Start free, or grab a one-time 30-day thesis pass
            </h2>
          </div>

          {/* Interactive Billing Segmented Control */}
          <div
            role="group"
            aria-label="Pro Student billing format"
            className="inline-flex items-center p-1 rounded-xl bg-slate-200/75 w-full sm:w-auto"
          >
            <button
              type="button"
              onClick={() => setProBilling('pass')}
              className={`flex-1 sm:flex-initial px-3.5 sm:px-4 py-2.5 sm:py-2 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
                proBilling === 'pass'
                  ? 'bg-white text-[#0C1424] shadow-[0_1px_2px_rgba(12,20,36,0.08)]'
                  : 'text-slate-600 hover:text-[#0C1424]'
              }`}
            >
              30-Day Pass
            </button>
            <button
              type="button"
              onClick={() => setProBilling('monthly')}
              className={`flex-1 sm:flex-initial px-3.5 sm:px-4 py-2.5 sm:py-2 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
                proBilling === 'monthly'
                  ? 'bg-white text-[#0C1424] shadow-[0_1px_2px_rgba(12,20,36,0.08)]'
                  : 'text-slate-600 hover:text-[#0C1424]'
              }`}
            >
              Monthly Plan
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Free Tier */}
          <div className="tp-card p-8 sm:p-9 flex flex-col justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-600">Free Tier</p>
              <div className="mt-3.5 flex items-baseline gap-2.5">
                <span className="font-display text-4xl sm:text-[2.75rem] font-semibold tracking-[-0.02em] text-[#0C1424] tabular-figures">
                  $0
                </span>
                <span className="text-sm text-slate-500">forever · no card required</span>
              </div>
              <p className="text-sm text-slate-600 mt-4 leading-[1.65]">
                Ideal for exploring your initial thesis direction and verifying recent literature
                gaps before your first supervisor check-in.
              </p>

              <ul className="mt-8 space-y-3.5 text-sm text-slate-700 border-t border-slate-100 pt-7">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>3 contextual topic generations per day</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Discipline, academic level, and methodology filters</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>2 verified DOI anchor papers per topic card</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Save top 2 topics and export Markdown brief</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onSelectPlan('Free Student Account ($0)')}
              className="tp-btn-secondary mt-9 w-full h-11 rounded-xl text-sm"
            >
              Create Free Account
            </button>
          </div>

          {/* Pro Student Pass */}
          <div className="rounded-2xl border border-blue-700 bg-white p-8 sm:p-9 flex flex-col justify-between shadow-[0_12px_32px_-16px_rgba(29,78,216,0.22)] ring-1 ring-blue-700/10">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-blue-700">Pro Student Pass</p>
                <span className="text-xs font-medium text-slate-500">
                  {proBilling === 'pass' ? 'Most popular · No auto-renewal' : 'Cancel anytime'}
                </span>
              </div>
              <div className="mt-3.5 flex items-baseline gap-2.5">
                <span className="font-display text-4xl sm:text-[2.75rem] font-semibold tracking-[-0.02em] text-[#0C1424] tabular-figures">
                  {proBilling === 'pass' ? '$6' : '$4'}
                </span>
                <span className="text-sm text-slate-500">
                  {proBilling === 'pass' ? 'one-time for 30 days' : 'per month'}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-4 leading-[1.65]">
                Built for thesis proposal season—unlimited literature-grounded iterations and
                one-page proposal outlines without recurring subscription fatigue.
              </p>

              <ul className="mt-8 space-y-3.5 text-sm text-slate-700 border-t border-slate-100 pt-7">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Unlimited daily topic generations & refinements</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Advanced filters (low-cost lab assays, regional datasets)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Full 1-page mini-proposal outline (aims, objectives, study design)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Unlimited workspace favorites + PDF & Word brief export</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() =>
                onSelectPlan(
                  proBilling === 'pass'
                    ? 'Pro Student 30-Day Pass ($6 one-time)'
                    : 'Pro Student Monthly Plan ($4/month)'
                )
              }
              className="tp-btn-primary mt-9 w-full h-11 rounded-xl text-sm"
            >
              {proBilling === 'pass' ? 'Get 30-Day Pass — $6' : 'Start Monthly Plan — $4/mo'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faqs"
      aria-labelledby="faq-heading"
      className="py-20 sm:py-28 bg-white border-t border-slate-200/80"
    >
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <div className="mb-12">
          <p className="text-sm font-semibold text-blue-700 mb-2">Frequently Asked Questions</p>
          <h2
            id="faq-heading"
            className="text-3xl sm:text-[2.25rem] font-semibold tracking-[-0.02em] leading-[1.15] text-[#0C1424] text-balance"
          >
            Straight answers before you start your literature search
          </h2>
        </div>

        <div className="divide-y divide-slate-200/90 border-y border-slate-200/90">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded-md"
                >
                  <span className="text-base font-medium text-[#0C1424] group-hover:text-blue-700 transition-colors leading-snug">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 group-hover:text-blue-700 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-blue-700' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="pb-6 pr-8 text-sm text-slate-600 leading-[1.7]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FooterSection() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>('idle');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      return;
    }
    setStatus('success');
    setEmail('');
  };

  return (
    <footer className="bg-[#F8F9FB] border-t border-slate-200/90">
      {/* Final Conversion Band */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="tp-card p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] leading-[1.2] text-[#0C1424] text-balance mb-3">
              Walk into your next supervisor meeting with a feasible, literature-backed angle
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-[1.65] max-w-xl">
              Try TopicPulse directly above, or drop your email to receive our one-page BSc/MSc
              research proposal template and semester release notes.
            </p>
          </div>
          <div className="lg:col-span-5">
            {status === 'success' ? (
              <div className="flex items-center gap-2.5 text-sm font-medium text-emerald-700 bg-emerald-50/70 border border-emerald-200/90 rounded-xl px-4 py-3.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Template sent. Check your inbox shortly.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <label htmlFor="footer-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === 'error') setStatus('idle');
                    }}
                    placeholder="student@university.edu"
                    className="tp-input flex-1"
                  />
                  <button
                    type="submit"
                    className="tp-btn-primary h-11 px-5 rounded-xl text-sm"
                  >
                    Send Template
                  </button>
                </div>
                {status === 'error' && (
                  <p role="alert" className="text-xs text-red-600 mt-2">
                    Please enter a valid email address.
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Quiet Editorial Footer */}
      <div className="border-t border-slate-200/80">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <a
              href="#top"
              className="font-display text-base font-bold tracking-[-0.02em] text-[#0C1424]"
            >
              TopicPulse
            </a>
            <p className="text-xs text-slate-500 mt-1">
              Contextual Research Topic Generator · Grounded in OpenAlex & Semantic Scholar
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-600"
          >
            <a href="#how-it-works" className="hover:text-[#0C1424] transition-colors">
              How it works
            </a>
            <a href="#benefits" className="hover:text-[#0C1424] transition-colors">
              Benefits
            </a>
            <a href="#features" className="hover:text-[#0C1424] transition-colors">
              Features
            </a>
            <a href="#pricing" className="hover:text-[#0C1424] transition-colors">
              Pricing
            </a>
            <a href="#faqs" className="hover:text-[#0C1424] transition-colors">
              FAQs
            </a>
          </nav>

          <div className="flex flex-wrap items-center gap-4">
            <PWAInstallButton variant="subtle" />
            <p className="text-xs text-slate-400 tabular-figures">
              © {new Date().getFullYear()} TopicPulse. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
