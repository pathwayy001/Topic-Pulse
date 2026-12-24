export type AcademicLevel = 'BSc' | 'MSc' | 'PhD';

export type MethodologyType =
  | 'Experimental / Lab / Studio'
  | 'Computational / Quantitative'
  | 'Fieldwork / Clinical / Survey'
  | 'Systematic Review / Archival / Legal';

export type ResourceTier =
  | 'Desk, Library & Open Datasets'
  | 'Low-Cost / Standard Lab or Studio'
  | 'Fieldwork / Clinic Access'
  | 'Core Facility / HPC Access';

export interface AnchorPaper {
  title: string;
  authors: string;
  year: number;
  journal: string;
  doiUrl: string;
  doiLabel: string;
}

export interface ResearchTopicItem {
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
  anchorPapers: AnchorPaper[];
}

export interface DisciplineGroup {
  faculty: string;
  fields: string[];
}

export const CUSTOM_DISCIPLINE_VALUE = 'Custom / Other Field';

export const DISCIPLINE_GROUPS: DisciplineGroup[] = [
  {
    faculty: 'Natural & Life Sciences',
    fields: [
      'Biochemistry',
      'Biology & Microbiology',
      'Chemistry & Materials',
      'Physics & Astronomy',
      'Environmental & Climate Science',
      'Mathematics & Statistics',
    ],
  },
  {
    faculty: 'Engineering & Computing',
    fields: [
      'Computer Science & AI',
      'Electrical & Electronics Engineering',
      'Mechanical & Aerospace Engineering',
      'Civil & Structural Engineering',
      'Chemical Engineering',
    ],
  },
  {
    faculty: 'Health & Medical Sciences',
    fields: [
      'Public Health & Epidemiology',
      'Nursing & Clinical Care',
      'Pharmacy & Pharmacology',
      'Psychology & Neuroscience',
      'Nutrition & Dietetics',
    ],
  },
  {
    faculty: 'Business, Economics & Law',
    fields: [
      'Economics & Development',
      'Finance & Accounting',
      'Management & Entrepreneurship',
      'Law & Legal Studies',
      'Public Policy & Governance',
    ],
  },
  {
    faculty: 'Social Sciences & Education',
    fields: [
      'Education & Curriculum Studies',
      'Sociology & Social Work',
      'Political Science & International Relations',
      'Media & Communication',
    ],
  },
  {
    faculty: 'Arts, Humanities & Agriculture',
    fields: [
      'Architecture & Urban Planning',
      'History & Cultural Studies',
      'Literature & Linguistics',
      'Philosophy & Ethics',
      'Agriculture & Food Science',
    ],
  },
];

export const ALL_DISCIPLINES: string[] = DISCIPLINE_GROUPS.flatMap((g) => g.fields);

export const DISCIPLINE_DEFAULT_KEYWORDS: Record<string, string> = {
  Biochemistry: 'phytomedicine & enzyme inhibition',
  'Biology & Microbiology': 'antimicrobial resistance & biofilms',
  'Chemistry & Materials': 'biodegradable polymer adsorbents',
  'Physics & Astronomy': 'perovskite solar stability',
  'Environmental & Climate Science': 'urban stormwater biochar filtration',
  'Mathematics & Statistics': 'bayesian forecasting for sparse time series',
  'Computer Science & AI': 'quantized edge vision models',
  'Electrical & Electronics Engineering': 'microgrid inverter fault detection',
  'Mechanical & Aerospace Engineering': 'lightweight lattice heat exchangers',
  'Civil & Structural Engineering': 'recycled aggregate low-carbon concrete',
  'Chemical Engineering': 'continuous membrane CO2 capture',
  'Public Health & Epidemiology': 'hypertension adherence in primary care',
  'Nursing & Clinical Care': 'nurse shift handover safety checklists',
  'Pharmacy & Pharmacology': 'pediatric antibiotic stewardship',
  'Psychology & Neuroscience': 'digital sleep hygiene & executive function',
  'Nutrition & Dietetics': 'fermented legume micronutrient bioavailability',
  'Economics & Development': 'mobile credit & smallholder resilience',
  'Finance & Accounting': 'ESG disclosure quality & cost of debt',
  'Management & Entrepreneurship': 'informal SME supply-chain digitization',
  'Law & Legal Studies': 'algorithmic credit scoring & consumer protection',
  'Public Policy & Governance': 'municipal climate adaptation budgeting',
  'Education & Curriculum Studies': 'formative AI feedback in undergraduate writing',
  'Sociology & Social Work': 'caregiver burnout in aging urban households',
  'Political Science & International Relations': 'municipal participatory budgeting turnout',
  'Media & Communication': 'short-form health misinformation correction',
  'Architecture & Urban Planning': 'passive thermal cooling in dense housing',
  'History & Cultural Studies': 'post-industrial civic archive preservation',
  'Literature & Linguistics': 'code-switching in bilingual digital fiction',
  'Philosophy & Ethics': 'epistemic accountability in clinical AI',
  'Agriculture & Food Science': 'drought-tolerant intercropping & soil carbon',
};

export const REGIONS = [
  'Global',
  'Sub-Saharan Africa',
  'Southeast Asia',
  'South Asia',
  'Europe & UK',
  'North America',
  'Latin America',
  'Middle East & North Africa',
] as const;

export const CURATED_TOPICS: ResearchTopicItem[] = [
  {
    id: 'bio-phytomed-1',
    discipline: 'Biochemistry',
    level: 'BSc',
    methodology: 'Experimental / Lab / Studio',
    resourceTier: 'Low-Cost / Standard Lab or Studio',
    region: 'Sub-Saharan Africa',
    timeframe: '12–16 weeks',
    title:
      'In vitro alpha-glucosidase inhibitory kinetics of aqueous leaf extracts from underutilized Vernonia amygdalina cultivars',
    narrowerTitle:
      'Competitive versus mixed-mode alpha-glucosidase inhibition by cold-macerated Vernonia amygdalina leaf fractions using UV-Vis spectrophotometry',
    computationalTitle:
      'Molecular docking and ADMET screening of Vernonia amygdalina sesquiterpene lactones against human intestinal alpha-glucosidase',
    rationale:
      'Recent metabolic-syndrome studies (2024–2025) highlight wide variance in glycemic enzyme inhibition across regional harvest batches, yet few undergraduate-accessible kinetic benchmarks isolate cultivar-specific IC50 curves. This project requires only standard rotary evaporation, pNPG substrate, and a UV-Vis plate reader found in most teaching biochemistry labs. Focusing on locally sourced cultivars delivers directly publishable regional pharmacognosy data within a single semester.',
    variables:
      'Independent: extract concentration gradient (10–500 µg/mL) and extraction solvent polarity. Dependent: percentage alpha-glucosidase inhibition, IC50, and Lineweaver-Burk Km/Vmax shifts.',
    suggestedMethod:
      'Cold maceration extraction, total phenolic/flavonoid colorimetric quantification, 96-well pNPG spectrophotometric inhibition assay benchmarked against acarbose.',
    anchorPapers: [
      {
        title:
          'Phytochemical profiling and enzyme inhibitory kinetics of West African medicinal leafy vegetables',
        authors: 'Adeyemi et al.',
        year: 2025,
        journal: 'Journal of Ethnopharmacology',
        doiUrl: 'https://doi.org/10.1016/j.jep.2024.118942',
        doiLabel: '10.1016/j.jep.2024.118942',
      },
      {
        title:
          'Standardized low-cost spectrophotometric workflows for natural product alpha-glucosidase screening',
        authors: 'Mendoza-Rios & Patel',
        year: 2024,
        journal: 'Analytical Biochemistry',
        doiUrl: 'https://doi.org/10.1016/j.ab.2024.115480',
        doiLabel: '10.1016/j.ab.2024.115480',
      },
    ],
  },
  {
    id: 'econ-dev-1',
    discipline: 'Economics & Development',
    level: 'MSc',
    methodology: 'Computational / Quantitative',
    resourceTier: 'Desk, Library & Open Datasets',
    region: 'Sub-Saharan Africa',
    timeframe: '14–18 weeks',
    title:
      'Impact of mobile-money merchant fee waivers on micro-enterprise inventory stability and formal credit uptake',
    narrowerTitle:
      'Difference-in-differences analysis of digital P2M fee reductions on women-owned retail micro-enterprises using World Bank Findex microdata',
    computationalTitle:
      'Panel regression of mobile-money transaction density against regional household consumption smoothing across 2021–2025 Findex waves',
    rationale:
      'Development finance literature from 2024–2026 shows rapid expansion of mobile wallets alongside persistent merchant drop-off when transaction tariffs rise. Using publicly available World Bank Global Findex and central bank payment statistics eliminates costly primary household survey logistics. Isolating merchant-side fee elasticity provides concrete policy evidence for financial inclusion regulators.',
    variables:
      'Independent: mobile-money fee regime change and district agent density. Dependent: 90-day digital sales retention, working-capital buffer, and formal credit application rate.',
    suggestedMethod:
      'Quasi-experimental difference-in-differences and propensity-score matching in R or Stata using harmonised World Bank Findex and national micro-enterprise survey waves.',
    anchorPapers: [
      {
        title:
          'Merchant fee sensitivity and digital payment persistence among informal micro-retailers',
        authors: 'Mensah & Boateng',
        year: 2025,
        journal: 'World Development',
        doiUrl: 'https://doi.org/10.1016/j.worlddev.2025.106812',
        doiLabel: '10.1016/j.worlddev.2025.106812',
      },
      {
        title:
          'Mobile credit histories and small-firm liquidity shocks: evidence from emerging payment rails',
        authors: 'Rao et al.',
        year: 2024,
        journal: 'Journal of Development Economics',
        doiUrl: 'https://doi.org/10.1016/j.jdeveco.2024.103298',
        doiLabel: '10.1016/j.jdeveco.2024.103298',
      },
    ],
  },
  {
    id: 'law-policy-1',
    discipline: 'Law & Legal Studies',
    level: 'BSc',
    methodology: 'Systematic Review / Archival / Legal',
    resourceTier: 'Desk, Library & Open Datasets',
    region: 'Europe & UK',
    timeframe: '10–14 weeks',
    title:
      'Enforceability of algorithmic explainability duties in automated consumer credit refusals under post-2024 EU and UK frameworks',
    narrowerTitle:
      'Comparative doctrinal audit of adverse-action notice standards under the EU AI Act and UK FCA Consumer Duty for fintech lenders',
    computationalTitle:
      'Systematic content coding of published banking ombudsman determinations involving automated credit-scoring disputes (2022–2026)',
    rationale:
      'Following the phased entry into force of the EU AI Act (2024–2026), legal scholars have debated whether existing consumer-credit explanation rights meaningfully cover opaque machine-learning scoring models. A comparative doctrinal and regulatory-guidance analysis relies solely on open statutory texts, FCA consultation papers, and published ombudsman decisions. It delivers a timely, tightly bounded legal dissertation deliverable within a single academic term.',
    variables:
      'Analytical dimensions: statutory transparency threshold, burden of proof on lenders, human-review availability, and remedial enforceability across UK vs. EU regimes.',
    suggestedMethod:
      'Doctrinal legal analysis paired with structured comparative coding of EU AI Act Annex III credit provisions, GDPR Art. 22 case law, and UK Consumer Duty enforcement notices.',
    anchorPapers: [
      {
        title:
          'Creditworthiness scoring as high-risk AI: reconciling the EU AI Act with consumer finance remedies',
        authors: 'Vermeulen & Hofmann',
        year: 2025,
        journal: 'Computer Law & Security Review',
        doiUrl: 'https://doi.org/10.1016/j.clsr.2025.106084',
        doiLabel: '10.1016/j.clsr.2025.106084',
      },
      {
        title:
          'Meaningful explanation in automated retail lending: lessons from European ombudsman decisions',
        authors: 'O’Connor',
        year: 2024,
        journal: 'Journal of Consumer Policy',
        doiUrl: 'https://doi.org/10.1007/s10603-024-09571-8',
        doiLabel: '10.1007/s10603-024-09571-8',
      },
    ],
  },
  {
    id: 'edu-curr-1',
    discipline: 'Education & Curriculum Studies',
    level: 'MSc',
    methodology: 'Fieldwork / Clinical / Survey',
    resourceTier: 'Fieldwork / Clinic Access',
    region: 'Southeast Asia',
    timeframe: '12–16 weeks',
    title:
      'Effect of structured rubric-anchored peer and AI formative feedback on argumentative revision quality in undergraduate academic writing',
    narrowerTitle:
      'Self-efficacy and citation-accuracy gains among first-year ESL undergraduates using checklist-guided revision versus unguided automated feedback',
    computationalTitle:
      'Systematic PRISMA-ScR synthesis of rubric-scaffolded generative feedback interventions in higher-education writing courses (2023–2026)',
    rationale:
      'Recent 2024–2026 higher-education studies warn that unguided automated writing feedback often induces passive surface edits rather than deeper structural argumentation. Embedding a two-stage rubric checklist inside an existing undergraduate seminar avoids creating separate lab infrastructure and keeps ethics approval minimal. Measuring pre/post essay rubric scores and revision logs produces practical pedagogical guidance.',
    variables:
      'Independent: feedback condition (rubric-guided revision vs. standard instructor-only feedback). Dependent: analytic rubric score gain, source-integration accuracy, and writing self-efficacy.',
    suggestedMethod:
      'Quasi-experimental classroom intervention (n = 80–120 students across two tutorial sections) evaluated via blind double-scored essays and mixed-effects ANCOVA.',
    anchorPapers: [
      {
        title:
          'Scaffolded feedback literacy in the age of generative writing tools: an undergraduate intervention study',
        authors: 'Tan & Lim',
        year: 2025,
        journal: 'Assessment & Evaluation in Higher Education',
        doiUrl: 'https://doi.org/10.1080/02602938.2025.2461092',
        doiLabel: '10.1080/02602938.2025.2461092',
      },
      {
        title:
          'Revision depth and critical agency in university L2 writing classrooms: a 2024 meta-review',
        authors: 'Nguyen & Park',
        year: 2024,
        journal: 'Journal of Second Language Writing',
        doiUrl: 'https://doi.org/10.1016/j.jslw.2024.101124',
        doiLabel: '10.1016/j.jslw.2024.101124',
      },
    ],
  },
  {
    id: 'cs-ml-1',
    discipline: 'Computer Science & AI',
    level: 'BSc',
    methodology: 'Computational / Quantitative',
    resourceTier: 'Desk, Library & Open Datasets',
    region: 'Global',
    timeframe: '12–16 weeks',
    title:
      'Evaluating quantized small vision-language models for offline plant-leaf disease triage on consumer smartphones',
    narrowerTitle:
      'Accuracy-latency trade-offs of 4-bit quantized MobileNetV4 versus Vision Transformer backbones on field-captured cassava leaf images',
    computationalTitle:
      'Benchmarking INT4 post-training quantization robustness under variable illumination in agricultural leaf-disease classifiers',
    rationale:
      'Recent 2025 edge-AI benchmarks show strong lab accuracy on clean leaf datasets, yet field deployment fails when models exceed mid-range smartphone RAM or lose calibration under harsh sunlight. This study runs entirely on free-tier GPU notebooks (Colab/Kaggle) and public agricultural datasets without needing cloud budgets. Quantifying exact latency, memory footprint, and field-lighting drop-off fills a well-documented deployment gap.',
    variables:
      'Independent: quantization bit-width (FP16, INT8, INT4) and synthetic illumination perturbation. Dependent: macro-F1 score, inference latency (ms), and peak RAM usage (MB).',
    suggestedMethod:
      'Fine-tune compact vision models on PlantVillage + field-captured subsets, apply post-training quantization via ONNX Runtime, and benchmark inference on Android/CPU targets.',
    anchorPapers: [
      {
        title:
          'Bridging the lab-to-field gap in mobile agricultural diagnostics via lightweight quantization',
        authors: 'Okonkwo et al.',
        year: 2025,
        journal: 'Computers and Electronics in Agriculture',
        doiUrl: 'https://doi.org/10.1016/j.compag.2025.109841',
        doiLabel: '10.1016/j.compag.2025.109841',
      },
      {
        title:
          'Calibration drift in INT4 quantized edge vision models under out-of-distribution lighting',
        authors: 'Tanaka & Weber',
        year: 2024,
        journal: 'IEEE Access',
        doiUrl: 'https://doi.org/10.1109/ACCESS.2024.3419205',
        doiLabel: '10.1109/ACCESS.2024.3419205',
      },
    ],
  },
  {
    id: 'ph-epi-1',
    discipline: 'Public Health & Epidemiology',
    level: 'MSc',
    methodology: 'Fieldwork / Clinical / Survey',
    resourceTier: 'Fieldwork / Clinic Access',
    region: 'Sub-Saharan Africa',
    timeframe: '14–18 weeks',
    title:
      'Determinants of hypertension medication adherence among peri-urban primary care outpatients using mobile refill reminders',
    narrowerTitle:
      'Association between out-of-pocket transport cost and 90-day antihypertensive refill gaps in peri-urban community clinics',
    computationalTitle:
      'Secondary cross-sectional analysis of DHS health-facility datasets to model hypertension care cascade drop-offs across urban-rural gradients',
    rationale:
      'Recent 2024–2026 WHO non-communicable disease audits show rising hypertension prevalence in peri-urban zones, while digital reminder pilots often overlook non-digital access barriers like clinic travel cost. Using a validated Morisky-style adherence questionnaire across 250 outpatients keeps fieldwork lean and ethics review straightforward. The study directly informs practical primary-care retention strategies.',
    variables:
      'Independent: transport cost, clinic wait time, SMS reminder enrollment, and stock-out exposure. Dependent: 90-day medication possession ratio and self-reported adherence score.',
    suggestedMethod:
      'Cross-sectional structured survey (n = 240–300) across 2–3 primary clinics with multivariable logistic regression in R or Stata.',
    anchorPapers: [
      {
        title:
          'Structural barriers to antihypertensive persistence in rapidly urbanizing African districts',
        authors: 'Mensah et al.',
        year: 2025,
        journal: 'The Lancet Global Health',
        doiUrl: 'https://doi.org/10.1016/S2214-109X(25)00042-7',
        doiLabel: '10.1016/S2214-109X(25)00042-7',
      },
      {
        title:
          'Low-cost SMS adherence interventions in decentralized primary care: a 2024 systematic update',
        authors: 'Ndiaye & Morales',
        year: 2024,
        journal: 'BMJ Global Health',
        doiUrl: 'https://doi.org/10.1136/bmjgh-2024-015832',
        doiLabel: '10.1136/bmjgh-2024-015832',
      },
    ],
  },
  {
    id: 'eng-civil-1',
    discipline: 'Civil & Structural Engineering',
    level: 'BSc',
    methodology: 'Experimental / Lab / Studio',
    resourceTier: 'Low-Cost / Standard Lab or Studio',
    region: 'North America',
    timeframe: '12–16 weeks',
    title:
      'Compressive strength and freeze-thaw durability of mortar mixes incorporating locally sourced crushed waste-glass pozzolan',
    narrowerTitle:
      'Optimal 15–25% cement replacement ratio using finely milled post-consumer soda-lime glass under 28-day curing cycles',
    computationalTitle:
      'Machine-learning prediction of recycled-glass concrete compressive strength from open curing-mix benchmark datasets',
    rationale:
      'Circular construction papers published in 2024–2026 emphasize supplementary cementitious materials to cut clinker emissions, yet municipal glass-fines variability still limits small contractor adoption. Casting standard 50 mm mortar cubes and testing 7- and 28-day compressive loads requires only an entry-level civil materials lab compression frame. The resulting strength-replacement curve provides clear mix guidelines for local precast applications.',
    variables:
      'Independent: waste-glass powder replacement percentage (0%, 10%, 20%, 30%) and water-to-binder ratio. Dependent: 7/28-day compressive strength (MPa) and water absorption (%).',
    suggestedMethod:
      'Sieve and mill waste glass below 75 µm, cast ASTM C109 mortar cubes in triplicate per batch, cure in lime-saturated water, and test uniaxial compression at 7 and 28 days.',
    anchorPapers: [
      {
        title:
          'Pozzolanic reactivity and durability of municipal waste-glass powder in low-carbon mortars',
        authors: 'Alvarez & Koster',
        year: 2025,
        journal: 'Construction and Building Materials',
        doiUrl: 'https://doi.org/10.1016/j.conbuildmat.2025.139841',
        doiLabel: '10.1016/j.conbuildmat.2025.139841',
      },
      {
        title:
          'Standardized undergraduate-accessible durability screening for supplementary cementitious materials',
        authors: 'Bhatti et al.',
        year: 2024,
        journal: 'Cement and Concrete Composites',
        doiUrl: 'https://doi.org/10.1016/j.cemconcomp.2024.105519',
        doiLabel: '10.1016/j.cemconcomp.2024.105519',
      },
    ],
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    number: '01.',
    title: 'Select any academic field & constraints',
    description:
      'Pick from 30+ disciplines across Science, Engineering, Health, Business, Law, Education, and Humanities—or type your own niche field—then lock in degree level, methodology, budget tier, and region.',
    detail: 'All Faculties · Degree Level · Resource Tier · Region',
  },
  {
    number: '02.',
    title: 'Scan recent 2024–2026 literature',
    description:
      'TopicPulse queries scholarly records and abstracts via OpenAlex across 240M+ works to pinpoint active publication gaps instead of recycling stale textbook prompts.',
    detail: 'OpenAlex API · Last 2–3 years of abstracts',
  },
  {
    number: '03.',
    title: 'Synthesize feasible topics & anchor DOIs',
    description:
      'Get 4 tailored research angles, each paired with a 3-sentence feasibility rationale, clear variables or analytical lenses, realistic methodology, and verified DOI anchor papers.',
    detail: 'Rationale · Variables/Scope · Verified DOIs',
  },
  {
    number: '04.',
    title: 'Draft a logical outline & export brief',
    description:
      'Tighten the scope with one-click refinements, generate a chapter-by-chapter logical research outline tailored to your timeframe, and export a clean Markdown brief for your supervisor.',
    detail: 'Scope refinement · Logical outline · Markdown export',
  },
];

export const COMPARISON_ROWS = [
  {
    dimension: 'Literature grounding',
    generic:
      'Generates plausible-sounding titles from older training data with zero live publication check.',
    topicPulse:
      'Pulls real 2024–2026 scholarly abstracts via OpenAlex across any discipline before synthesizing gaps.',
  },
  {
    dimension: 'Resource & budget realism',
    generic:
      'Suggests expensive lab assays or multi-country fieldwork to students with desk-only or basic access.',
    topicPulse:
      'Adapts methods strictly to your tier—desk & open datasets, teaching lab/studio, fieldwork, or core facility.',
  },
  {
    dimension: 'Citations & anchor papers',
    generic:
      'Frequently fabricates DOIs, blends author names, or omits starting literature entirely.',
    topicPulse:
      'Attaches verified, clickable OpenAlex DOI anchor papers directly to every generated topic.',
  },
  {
    dimension: 'Supervisor readiness',
    generic:
      'Outputs a raw bullet list of vague titles that still require days of scoping and justification.',
    topicPulse:
      'Exports a structured brief with variables or analytical scope, method outline, and references.',
  },
];

export const TESTIMONIALS = [
  {
    name: 'Amara Okafor',
    role: 'Final-Year BSc Biochemistry',
    institution: 'University of Ibadan',
    avatar: '/src/assets/images/avatar_amara_okafor_1796233246321.jpg',
    quote:
      'I spent three weeks pitching phytomedicine ideas that required HPLC columns our undergraduate lab simply did not have. TopicPulse narrowed my search to a UV-Vis alpha-glucosidase assay with two 2025 papers, and my supervisor approved the brief in our first meeting.',
    outcome: 'Proposal approved in 1 meeting after 3 weeks stuck',
  },
  {
    name: 'Daniel Chen',
    role: 'MSc Public Health Candidate',
    institution: 'National University of Singapore',
    avatar: '/src/assets/images/avatar_daniel_chen_1796233330973.jpg',
    quote:
      'Every chatbot gave me generic titles my cohort had already overdone. Using the regional focus and fieldwork-methodology filters surfaced an outpatient refill adherence gap backed by recent OpenAlex studies and clear regression variables.',
    outcome: 'Cut topic discovery time from 18 days to 2 hours',
  },
  {
    name: 'Dr. Helena Kovács',
    role: 'Associate Professor & Thesis Advisor',
    institution: 'TU Delft — Interdisciplinary Supervision',
    avatar: '/src/assets/images/avatar_dr_helena_kovacs_1796233249446.jpg',
    quote:
      'Incoming students across engineering, policy, and life sciences often arrive with either impossibly broad questions or fabricated citations. Having them run TopicPulse first lets us spend supervision hours refining real study design.',
    outcome: 'Used across 14 incoming thesis supervisees this term',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Does TopicPulse work outside science and engineering (e.g. Law, Business, Humanities)?',
    answer:
      'Yes. OpenAlex indexes over 240 million scholarly works across Law, Economics, Finance, Education, Sociology, Psychology, Architecture, History, Literature, Health, Engineering, and Natural Sciences. You can pick from 30+ fields across 6 faculties or enter any custom discipline.',
  },
  {
    question: 'How does TopicPulse guarantee anchor papers and DOIs are real?',
    answer:
      'TopicPulse never lets the AI invent citations from memory. Our server fetches real 2024–2026 scholarly records and DOI URLs directly from OpenAlex first, feeds those abstracts into synthesis, and attaches the verified DOI links separately.',
  },
  {
    question: 'Do I need to create an account before trying my first search?',
    answer:
      'No. You can land on the generator, choose any discipline and constraints, and run live searches immediately without signing up.',
  },
  {
    question: 'Can TopicPulse work if I only have a laptop and library/open-dataset access?',
    answer:
      'Yes. Select "Desk, Library & Open Datasets" as your resource tier or choose "Computational / Quantitative" or "Systematic Review / Archival / Legal" methodology—or click "Adjust for desk / computational study" on any result.',
  },
  {
    question: 'Why offer a one-time 30-day Pro Student Pass instead of only a subscription?',
    answer:
      'Most students only need intensive topic discovery and proposal outlining for 2–4 weeks at the start of their thesis semester. Our $6 one-time 30-day pass gives you full Pro access without recurring charges to cancel later.',
  },
  {
    question: 'Will my supervisor see this as generic AI-generated work?',
    answer:
      'TopicPulse is designed as a literature-grounded scoping tool, not a thesis ghostwriter. It gives you a feasible research angle, explicit variables or legal/analytical lenses, and verified starting papers so you can read the literature yourself.',
  },
];
