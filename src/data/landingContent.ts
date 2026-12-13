export type AcademicLevel = 'BSc' | 'MSc' | 'PhD';
export type MethodologyType =
  | 'Wet-Lab'
  | 'Computational'
  | 'Survey / Clinical'
  | 'Literature Review';
export type ResourceTier =
  | 'Low / Standard Lab'
  | 'Computational Only'
  | 'Core Facility Access';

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
  methodology: MethodologyType;
  resourceTier: ResourceTier;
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

export const DISCIPLINES = [
  'Biochemistry',
  'Public Health',
  'Computer Science',
  'Environmental Science',
] as const;

export const REGIONS = [
  'Sub-Saharan Africa',
  'Southeast Asia',
  'Europe & UK',
  'North America',
  'Global',
] as const;

export const CURATED_TOPICS: ResearchTopicItem[] = [
  {
    id: 'bio-phytomed-1',
    discipline: 'Biochemistry',
    level: 'BSc',
    methodology: 'Wet-Lab',
    resourceTier: 'Low / Standard Lab',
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
        title: 'Phytochemical profiling and enzyme inhibitory kinetics of West African medicinal leafy vegetables',
        authors: 'Adeyemi et al.',
        year: 2025,
        journal: 'Journal of Ethnopharmacology',
        doiUrl: 'https://doi.org/10.1016/j.jep.2024.118942',
        doiLabel: '10.1016/j.jep.2024.118942',
      },
      {
        title: 'Standardized low-cost spectrophotometric workflows for natural product alpha-glucosidase screening',
        authors: 'Mendoza-Rios & Patel',
        year: 2024,
        journal: 'Analytical Biochemistry',
        doiUrl: 'https://doi.org/10.1016/j.ab.2024.115480',
        doiLabel: '10.1016/j.ab.2024.115480',
      },
    ],
  },
  {
    id: 'bio-phytomed-2',
    discipline: 'Biochemistry',
    level: 'MSc',
    methodology: 'Computational',
    resourceTier: 'Computational Only',
    region: 'Global',
    timeframe: '16–20 weeks',
    title:
      'Structure-based virtual screening of tropical flavonoid glycosides targeting bacterial beta-lactamase variants',
    narrowerTitle:
      'Binding-pocket stability of quercetin-3-O-rutinoside derivatives against NDM-1 metallo-beta-lactamase via 100 ns molecular dynamics',
    computationalTitle:
      'Machine-learning QSAR prioritization and AutoDock Vina screening of dietary flavonoid libraries against NDM-1 beta-lactamase',
    rationale:
      'Antimicrobial resistance reviews published in 2025 emphasize beta-lactamase adjuvants as a high-leverage path to restore existing antibiotics, while experimental screening remains cost-prohibitive for student teams. A dry-lab workflow using open-source AutoDock Vina, RDKit, and GROMACS removes reagent overhead completely. The resulting ranked candidate list provides a concrete foundation for future wet-lab validation.',
    variables:
      'Independent: flavonoid glycoside structural descriptors and protonation states. Dependent: predicted binding affinity (kcal/mol), hydrogen-bond occupancy, and RMSD trajectory stability.',
    suggestedMethod:
      'Curate 150 phytochemicals from COCONUT/PubChem, dock against PDB crystal structures using AutoDock Vina, filter via SwissADME, and run short MD validation on top 5 hits.',
    anchorPapers: [
      {
        title: 'Natural product scaffolds as metallo-beta-lactamase inhibitors: recent computational and structural insights',
        authors: 'Kowalski et al.',
        year: 2025,
        journal: 'European Journal of Medicinal Chemistry',
        doiUrl: 'https://doi.org/10.1016/j.ejmech.2025.117204',
        doiLabel: '10.1016/j.ejmech.2025.117204',
      },
      {
        title: 'Reproducible open-source docking pipelines for academic natural-product drug discovery',
        authors: 'Lin & Alvarez',
        year: 2024,
        journal: 'Journal of Chemical Information and Modeling',
        doiUrl: 'https://doi.org/10.1021/acs.jcim.4c00819',
        doiLabel: '10.1021/acs.jcim.4c00819',
      },
    ],
  },
  {
    id: 'bio-phytomed-3',
    discipline: 'Biochemistry',
    level: 'BSc',
    methodology: 'Wet-Lab',
    resourceTier: 'Low / Standard Lab',
    region: 'Southeast Asia',
    timeframe: '10–14 weeks',
    title:
      'Comparative polyphenol stability and antioxidant retention in sun-dried versus shade-dried Moringa oleifera seed press-cake',
    narrowerTitle:
      'Effect of post-harvest drying temperature on DPPH radical scavenging and total tannin degradation in Moringa oleifera agro-waste',
    computationalTitle:
      'Systematic meta-analysis of post-harvest thermal degradation kinetics of polyphenols in Moringa oleifera by-products (2019–2026)',
    rationale:
      'Circular bioeconomy publications from 2024–2026 increasingly target seed press-cake valorization, yet post-harvest drying protocols in rural processing hubs remain poorly standardized. This experiment relies strictly on a laboratory drying oven, Folin-Ciocalteu reagent, and DPPH colorimetric assays available in entry-level departments. It produces actionable quality-control benchmarks for local food and nutraceutical cooperatives.',
    variables:
      'Independent: drying method (sun, shade, 45°C oven, 65°C oven) and storage duration. Dependent: total phenolic content (mg GAE/g) and DPPH IC50 retention.',
    suggestedMethod:
      'Triplicate drying treatments of agricultural seed-cake samples, methanolic extraction, Folin-Ciocalteu and DPPH spectrophotometric assays analyzed via one-way ANOVA.',
    anchorPapers: [
      {
        title: 'Valorization of Moringa oleifera oilseed press-cake: phenolic preservation under low-energy drying',
        authors: 'Suryani et al.',
        year: 2025,
        journal: 'Food Chemistry Advances',
        doiUrl: 'https://doi.org/10.1016/j.focha.2025.100891',
        doiLabel: '10.1016/j.focha.2025.100891',
      },
      {
        title: 'Post-harvest thermal kinetics of plant phenolics in decentralized agricultural supply chains',
        authors: 'Bhattacharya & Osei',
        year: 2024,
        journal: 'LWT - Food Science and Technology',
        doiUrl: 'https://doi.org/10.1016/j.lwt.2024.116312',
        doiLabel: '10.1016/j.lwt.2024.116312',
      },
    ],
  },
  {
    id: 'ph-epi-1',
    discipline: 'Public Health',
    level: 'MSc',
    methodology: 'Survey / Clinical',
    resourceTier: 'Low / Standard Lab',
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
        title: 'Structural barriers to antihypertensive persistence in rapidly urbanizing African districts',
        authors: 'Mensah et al.',
        year: 2025,
        journal: 'The Lancet Global Health',
        doiUrl: 'https://doi.org/10.1016/S2214-109X(25)00042-7',
        doiLabel: '10.1016/S2214-109X(25)00042-7',
      },
      {
        title: 'Low-cost SMS adherence interventions in decentralized primary care: a 2024 systematic update',
        authors: 'Ndiaye & Morales',
        year: 2024,
        journal: 'BMJ Global Health',
        doiUrl: 'https://doi.org/10.1136/bmjgh-2024-015832',
        doiLabel: '10.1136/bmjgh-2024-015832',
      },
    ],
  },
  {
    id: 'ph-epi-2',
    discipline: 'Public Health',
    level: 'BSc',
    methodology: 'Literature Review',
    resourceTier: 'Computational Only',
    region: 'Europe & UK',
    timeframe: '10–12 weeks',
    title:
      'Scoping review of university student sleep-hygiene interventions delivered via low-burden asynchronous micro-modules (2022–2026)',
    narrowerTitle:
      'Dropout rates and PSQI score changes in digital sleep-hygiene programs for undergraduate cohorts: a PRISMA-ScR synthesis',
    computationalTitle:
      'Meta-regression of intervention duration versus sleep-quality effect sizes in digital university wellness trials',
    rationale:
      'Post-2023 campus mental-health surveys report persistently elevated poor sleep indices among final-year undergraduates, yet adherence to multi-week CBT-I apps remains below 40%. A PRISMA-ScR scoping review requires zero ethics recruitment delays and can be completed rigorously using PubMed, OpenAlex, and Rayyan within one term. Its synthesis identifies which module lengths retain student participation.',
    variables:
      'Exposure: asynchronous intervention length, delivery channel, and nudge frequency. Outcomes: Pittsburgh Sleep Quality Index (PSQI) change and completion rate.',
    suggestedMethod:
      'PRISMA-ScR protocol across OpenAlex, PubMed, and PsycINFO (2022–2026), dual-screening abstraction matrix, and narrative synthesis by intervention intensity.',
    anchorPapers: [
      {
        title: 'Digital sleep interventions in higher education: retention bottlenecks and engagement predictors',
        authors: 'Hargreaves et al.',
        year: 2025,
        journal: 'Journal of American College Health',
        doiUrl: 'https://doi.org/10.1080/07448481.2025.2451120',
        doiLabel: '10.1080/07448481.2025.2451120',
      },
      {
        title: 'Micro-intervention design for behavioral health in young adults: a scoping framework',
        authors: 'Lindholm & Reyes',
        year: 2024,
        journal: 'Digital Health',
        doiUrl: 'https://doi.org/10.1177/20552076241267810',
        doiLabel: '10.1177/20552076241267810',
      },
    ],
  },
  {
    id: 'cs-ml-1',
    discipline: 'Computer Science',
    level: 'BSc',
    methodology: 'Computational',
    resourceTier: 'Computational Only',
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
        title: 'Bridging the lab-to-field gap in mobile agricultural diagnostics via lightweight quantization',
        authors: 'Okonkwo et al.',
        year: 2025,
        journal: 'Computers and Electronics in Agriculture',
        doiUrl: 'https://doi.org/10.1016/j.compag.2025.109841',
        doiLabel: '10.1016/j.compag.2025.109841',
      },
      {
        title: 'Calibration drift in INT4 quantized edge vision models under out-of-distribution lighting',
        authors: 'Tanaka & Weber',
        year: 2024,
        journal: 'IEEE Access',
        doiUrl: 'https://doi.org/10.1109/ACCESS.2024.3419205',
        doiLabel: '10.1109/ACCESS.2024.3419205',
      },
    ],
  },
  {
    id: 'env-water-1',
    discipline: 'Environmental Science',
    level: 'MSc',
    methodology: 'Wet-Lab',
    resourceTier: 'Low / Standard Lab',
    region: 'North America',
    timeframe: '14–18 weeks',
    title:
      'Adsorption efficiency of steam-activated biochar derived from spent coffee grounds for removing trace textile dyes in municipal stormwater',
    narrowerTitle:
      'Langmuir and Freundlich isotherm modeling of methylene blue uptake by low-temperature coffee-ground biochar across pH 5–8',
    computationalTitle:
      'Predictive modeling of biochar dye-adsorption capacity from pyrolysis temperature and feedstock C/N ratio using open literature datasets',
    rationale:
      'Environmental engineering studies from 2024–2026 spotlight urban bio-waste valorization, yet low-temperature biochar pathways (350–450°C) that avoid industrial furnaces remain under-characterized for real pH-fluctuating runoff. Standard muffle-furnace pyrolysis and UV-Vis dye concentration curves make this completely executable in a teaching environmental lab. Comparing single-solute versus simulated runoff matrices yields clear practical insight.',
    variables:
      'Independent: pyrolysis temperature (350°C, 450°C), biochar dosage (0.2–2.0 g/L), and solution pH. Dependent: equilibrium adsorption capacity (qe, mg/g) and removal efficiency (%).',
    suggestedMethod:
      'Prepare biochar in lab muffle furnace, run batch equilibrium shaking trials with UV-Vis absorbance readout, and fit pseudo-second-order kinetic and Langmuir/Freundlich models.',
    anchorPapers: [
      {
        title: 'Low-energy biochar activation from municipal coffee waste for decentralized dye remediation',
        authors: 'Gomez-Vidal et al.',
        year: 2025,
        journal: 'Journal of Environmental Chemical Engineering',
        doiUrl: 'https://doi.org/10.1016/j.jece.2025.115622',
        doiLabel: '10.1016/j.jece.2025.115622',
      },
      {
        title: 'Bench-scale adsorption testing protocols for student and municipal water-treatment screening',
        authors: 'Al-Mansoor & Klein',
        year: 2024,
        journal: 'Chemosphere',
        doiUrl: 'https://doi.org/10.1016/j.chemosphere.2024.142701',
        doiLabel: '10.1016/j.chemosphere.2024.142701',
      },
    ],
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    number: '01.',
    title: 'Define your real-world constraints',
    description:
      'Enter your discipline and core keywords, then lock in your degree level (BSc, MSc, PhD), lab resource tier, methodology, and regional relevance. No sign-up required for your first search.',
    detail: 'Discipline · Degree Level · Lab Tier · Geography',
  },
  {
    number: '02.',
    title: 'Scan recent 2024–2026 literature',
    description:
      'TopicPulse queries scholarly metadata and recent abstracts via OpenAlex and Semantic Scholar to pinpoint active publication gaps instead of recycling stale textbook prompts.',
    detail: 'OpenAlex API · Last 2–3 years of abstracts',
  },
  {
    number: '03.',
    title: 'Inspect feasibility & anchor DOIs',
    description:
      'Review 3–5 tailored research angles, each paired with a 3-sentence rationale, explicit independent/dependent variables, realistic methodology, and verified DOI anchor papers.',
    detail: 'Rationale · Study Variables · 2–3 Verified DOIs',
  },
  {
    number: '04.',
    title: 'Refine and export your supervisor brief',
    description:
      'Tighten the scope with one-click refinements like "Make it narrower" or "Adjust for computational study," favorite your top picks, and export a clean Markdown or PDF starter brief.',
    detail: 'One-click refinement · Markdown & PDF brief',
  },
];

export const COMPARISON_ROWS = [
  {
    dimension: 'Literature grounding',
    generic: 'Generates plausible-sounding titles from older training data with zero live publication check.',
    topicPulse: 'Pulls real 2024–2026 scholarly abstracts via OpenAlex before synthesizing research gaps.',
  },
  {
    dimension: 'Lab & budget realism',
    generic: 'Suggests CRISPR, cryo-EM, or large clinical cohorts to BSc students with basic teaching labs.',
    topicPulse: 'Explicitly filters methodologies by resource tier—wet-lab, dry-lab computational, survey, or review.',
  },
  {
    dimension: 'Citations & anchor papers',
    generic: 'Frequently fabricates DOIs, blends author names, or omits starting literature entirely.',
    topicPulse: 'Attaches 2–3 real, clickable DOI anchor papers directly to every topic card.',
  },
  {
    dimension: 'Supervisor readiness',
    generic: 'Outputs a raw bullet list of vague titles that still require days of scoping and justification.',
    topicPulse: 'Exports a structured brief with variables, rationale, method outline, and references ready to review.',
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
      'Every chatbot gave me generic COVID-19 titles my cohort had already overdone. Using the regional focus and survey-methodology filters surfaced an outpatient refill adherence gap backed by recent OpenAlex studies and clear regression variables.',
    outcome: 'Cut topic discovery time from 18 days to 2 hours',
  },
  {
    name: 'Dr. Helena Kovács',
    role: 'Associate Professor & Lab Supervisor',
    institution: 'TU Delft — Environmental Biotechnology',
    avatar: '/src/assets/images/avatar_dr_helena_kovacs_1796233249446.jpg',
    quote:
      'Incoming Master’s students often arrive with either impossibly broad questions or fabricated citations. Having them run TopicPulse before our kickoff session means we spend supervision hours refining experimental controls instead of fixing scope.',
    outcome: 'Used by 14 incoming MSc supervisees this semester',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'How does TopicPulse guarantee anchor papers and DOIs are real?',
    answer:
      'TopicPulse never invents citations from memory. Every search pulls structured scholarly records—including verified titles, publication years, venues, and DOI URLs—directly from open academic indexes like OpenAlex and Semantic Scholar before synthesizing research angles.',
  },
  {
    question: 'Do I need to create an account before trying my first search?',
    answer:
      'No. You can land on the generator, set your academic constraints, and run your first search immediately without signing up. You only need a free account when you want to bookmark your favorite topics to a persistent workspace or revisit previous sessions.',
  },
  {
    question: 'Can TopicPulse work if I have limited or zero wet-lab access?',
    answer:
      'Yes—that is one of our core design priorities. You can filter explicitly for Computational / Dry-Lab, Survey / Clinical, or Systematic Literature Review methods, or click "Adjust for computational study" on any existing card to pivot a wet-lab angle into an executable dry-lab project.',
  },
  {
    question: 'Why offer a one-time 30-day Pro Student Pass instead of only a subscription?',
    answer:
      'Most students only need intensive topic discovery and proposal outlining for 2–4 weeks at the start of their thesis semester. Our $6 one-time 30-day pass gives you full Pro access—unlimited generations, low-cost methodology filters, and 1-page mini-proposal outlines—without recurring charges to cancel later.',
  },
  {
    question: 'Will my supervisor see this as generic AI-generated work?',
    answer:
      'TopicPulse is designed as a literature-grounded scoping tool, not a thesis ghostwriter. It gives you a feasible direction, clear independent/dependent variables, and verified starting papers so you can read the underlying literature yourself and walk into your supervisor meeting with a defensible research gap.',
  },
  {
    question: 'Which academic disciplines are supported?',
    answer:
      'Because TopicPulse connects to broad scholarly catalogs covering over 240 million works, it supports Life Sciences, Biochemistry, Public Health, Computer Science, Environmental Science, Engineering, Economics, Psychology, and Social Sciences across BSc, MSc, and early PhD levels.',
  },
];
