/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { InteractiveGeneratorPreview } from './components/InteractiveGeneratorPreview';
import {
  BenefitsSection,
  FaqSection,
  FeaturesSection,
  FooterSection,
  HowItWorksSection,
  PricingSection,
  TestimonialsSection,
} from './components/Sections';
import { AccessModal } from './components/AccessModal';
import { ResilientImage } from './components/ResilientImage';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { trackPageView } from './utils/analytics';

const ROUTE_TO_SECTION: Record<string, string> = {
  '/generator': 'try-generator',
  '/try': 'try-generator',
  '/how-it-works': 'how-it-works',
  '/benefits': 'benefits',
  '/features': 'features',
  '/testimonials': 'testimonials',
  '/pricing': 'pricing',
  '/faqs': 'faqs',
};

export default function App() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  // Clean SPA path support and Google Analytics page-view tracking on route/hash changes
  useEffect(() => {
    const scrollToRouteSection = (shouldTrack: boolean) => {
      const normalized = window.location.pathname.replace(/\/+$/, '') || '/';
      const sectionId = ROUTE_TO_SECTION[normalized];
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      } else if (normalized !== '/' && !window.location.hash) {
        window.history.replaceState(null, '', '/');
      }

      if (shouldTrack) {
        trackPageView();
      }
    };

    const handlePopState = () => scrollToRouteSection(true);
    const handleHashChange = () => trackPageView();

    scrollToRouteSection(false);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return (
    <div id="top" className="min-h-screen min-h-[100dvh] bg-[#F8F9FB] text-[#0C1424]">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="pt-10 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-stretch">
              {/* Left Column: Proposition & Primary CTA */}
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-sm font-semibold text-blue-700 mb-3 sm:mb-4">
                  Contextual Research Topic Generator
                </p>
                <h1 className="text-[clamp(2rem,5vw,3.75rem)] font-semibold tracking-[-0.025em] text-[#0C1424] leading-[1.08] text-balance mb-5 sm:mb-6">
                  Research topics grounded in recent literature, scoped to your lab
                </h1>
                <p className="text-[15px] sm:text-lg text-slate-600 leading-[1.65] max-w-[58ch] mb-7 sm:mb-9">
                  Stop pitching generic chatbot titles your department cannot execute. TopicPulse
                  pairs 2024–2026 scholarly abstracts from OpenAlex with your degree level, lab
                  resources, timeframe, and regional focus—delivering feasible angles with verified
                  DOI anchor papers.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
                  <a
                    href="#try-generator"
                    className="tp-btn-primary h-12 px-7 rounded-full text-sm w-full sm:w-auto"
                  >
                    Generate Free Topics
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a
                    href="#how-it-works"
                    className="tp-btn-secondary h-12 px-6 rounded-full text-sm w-full sm:w-auto"
                  >
                    See how it works
                  </a>
                  <PWAInstallButton
                    variant="subtle"
                    className="justify-center py-2 sm:py-0 sm:ml-1"
                  />
                </div>

                {/* Quiet unboxed metadata line */}
                <div className="mt-8 sm:mt-10 pt-5 sm:pt-6 border-t border-slate-200/90 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-slate-500">
                  <span>No sign-up required for first search</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>BSc, MSc & PhD scoping</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>Real OpenAlex DOI links</span>
                </div>
              </div>

              {/* Right Column: Editorial Research Photography */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="relative rounded-2xl overflow-hidden border border-slate-200/90 bg-white shadow-[0_12px_36px_-18px_rgba(12,20,36,0.18)] flex-1 aspect-[4/3] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[420px]">
                  <ResilientImage
                    priority
                    src="/src/assets/images/hero_research_workspace_1796233333091.jpg"
                    alt="Sunlit university research workspace with open laboratory notebook, stacked scientific journals, glass beakers, and laptop"
                    className="w-full h-full object-cover lg:h-full"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0C1424]/85 via-[#0C1424]/40 to-transparent p-5 sm:p-7">
                    <p className="text-[11px] sm:text-xs font-mono text-slate-200/90 tabular-figures">
                      Sample Brief · Biochemistry · BSc Wet-Lab
                    </p>
                    <p className="text-sm font-medium text-white mt-1 sm:mt-1.5 leading-snug max-w-[34ch]">
                      Paired with 2024–2026 DOI references and UV-Vis teaching-lab feasibility
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Constraint-Based Generator Sandbox */}
        <InteractiveGeneratorPreview />

        {/* Cohesive Product Launch Narrative Sections */}
        <HowItWorksSection />
        <BenefitsSection />
        <FeaturesSection />
        <TestimonialsSection />
        <PricingSection onSelectPlan={setSelectedPlan} />
        <FaqSection />
      </main>

      <FooterSection />

      <AccessModal planLabel={selectedPlan} onClose={() => setSelectedPlan(null)} />
      <OfflineIndicator />
    </div>
  );
}
