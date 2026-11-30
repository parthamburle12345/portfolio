export type ProjectModelId =
  | 'siglip-lpformer'
  | 'ai-creative-director'
  | 'resume-builder-agent'
  | '3d-interactive-portfolio'
  | 'pharmascheduler'
  | 'systems-2048';

export interface Project {
  id: ProjectModelId;
  title: string;
  tagline: string;
  category: 'agentic' | 'vision' | 'ml' | 'systems';
  categoryLabel: string;
  highlightMetric: string;
  description: string;
  tags: string[];
  githubUrl: string;
  liveUrl?: string;
  architecture: {
    overview: string;
    keyInnovations: string[];
    technicalStack: string[];
    benchmarkOrImpact: string;
    flow: string[];
  };
}

export interface ExperienceItem {
  role: string;
  organization: string;
  location: string;
  period: string;
  badge?: string;
  type: 'experience' | 'education' | 'leadership';
  points: string[];
}

export interface CredentialItem {
  badgeIcon: string;
  badgeText: string;
  title: string;
  text: string;
  stats: Array<{ val: string; lbl: string }>;
}

const baseUrl = import.meta.env.BASE_URL;

export const PERSONAL_INFO = {
  name: "Parth Prashant Amburle",
  shortName: "Parth Amburle",
  role: "AI/ML Engineer & Systems Builder",
  location: "Bangalore & Mumbai, India",
  email: "parthamburle123@gmail.com",
  phone: "+91-9930310987",
  github: "https://github.com/parthamburle12345",
  linkedin: "https://www.linkedin.com/in/parth-amburle-44295331b",
  resumeUrl: `${baseUrl}Parth_Amburle_Resume.pdf`,
  photoUrl: `${baseUrl}parth-photo.jpg`,
};

export const PROJECTS: Project[] = [
  {
    id: "siglip-lpformer",
    title: "SigLIP-LPFormer: Hyperspectral SOTA Classifier",
    tagline: "Few-shot hyperspectral land-cover segmentation beating state-of-the-art MambaHSI",
    category: "vision",
    categoryLabel: "Vision & Remote Sensing",
    highlightMetric: "Beats SOTA (95.80% OA) with only 30 samples/class",
    description: "Novel Vision-Language deep learning pipeline for high-resolution semantic segmentation on hyperspectral images (HSI). Adapted SigLIP & ViT to geospatial domains under extreme data scarcity.",
    tags: ["PyTorch", "SigLIP", "Vision Transformers", "Few-Shot Learning", "Google Colab", "Geospatial AI"],
    githubUrl: "https://github.com/parthamburle12345",
    architecture: {
      overview: "Standard RGB imagery captures 3 bands; hyperspectral sensors record 100-300 continuous bands creating unique 'spectral fingerprints'. When restricted to only 30 labeled pixels per class (extreme scarcity), conventional deep models overfit severely. SigLIP-LPFormer adapts OpenAI CLIP and Google SigLIP vision-language representations to spectral domain physics.",
      keyInnovations: [
        "Feature Expansion: Engineered 311 spectral channels from 103 raw bands using spectral derivatives, L2-normalization, and vegetation indices (NDVI, SAVI, Iron Oxide).",
        "Spectral Derivative Gradient: 102 gradient bands capture chemical rate-of-change across adjacent wavelengths.",
        "Learnable Prompt Adapter: Seamlessly projects high-dimensional spectral tokens into the pretrained SigLIP embedding manifold.",
        "Outperformed MambaHSI benchmark (95.80% Overall Accuracy) on Pavia University and Houston datasets."
      ],
      technicalStack: ["PyTorch", "HuggingFace Transformers", "SigLIP / ViT-L/14", "NumPy / SciPy", "Google Colab Pro", "Scikit-Learn"],
      benchmarkOrImpact: "Achieved superior overall accuracy against SOTA MambaHSI on Pavia University with 30-shot sample constraint.",
      flow: [
        "Hyperspectral Raw Cube (610x340 x 103 bands)",
        "Spectral Feature Engineering (311 bands: NDVI, SAVI, 102 Derivatives)",
        "Patch Extraction & Tokenization",
        "SigLIP Vision-Language Backbone + Learnable Prompts",
        "Dense Semantic Land-Cover Classification Output"
      ]
    }
  },
  {
    id: "ai-creative-director",
    title: "AI Creative Director: Autonomous Ad Agency",
    tagline: "Multi-agent autonomous studio producing broadcast-ready audio commercials in under 3 minutes",
    category: "agentic",
    categoryLabel: "Agentic AI & LLMs",
    highlightMetric: "< 3 Min from Brand Brief to Finished Broadcast Audio",
    description: "An autonomous agentic production pipeline using CrewAI, ElevenLabs neural voices, and structured LLM orchestrations. Automates copy generation, emotional tone steering, and sound design.",
    tags: ["CrewAI", "ElevenLabs API", "Multi-Agent Systems", "Prompt Engineering", "Python OOP", "Audio Mixing"],
    githubUrl: "https://github.com/parthamburle12345",
    architecture: {
      overview: "Commercial ad creation typically requires a copywriter, creative director, voice artist, and audio engineer taking multiple days. AI Creative Director simulates this workflow using a synchronized multi-agent hierarchy communicating through structured JSON schemas.",
      keyInnovations: [
        "Agent 1 (Script Writer): Crafts high-conversion copy tailored for regional languages (Hindi, Marathi, Indian English, Global English).",
        "Agent 2 (Style Director): Performs sentiment & brand acoustic analysis to generate structured voice profiles and pacing parameters.",
        "Agent 3 (Voice Producer): Interfaces with ElevenLabs neural API to render hyper-realistic voice performances.",
        "Agent 4 (Audio Mixer): Programmatically stitches background music, Foley FX, and ducking curves into a finished master MP3."
      ],
      technicalStack: ["CrewAI", "Python 3.11", "ElevenLabs API", "OpenAI / Claude LLMs", "Pydub / FFmpeg", "Tkinter / REST API"],
      benchmarkOrImpact: "Reduced commercial audio ad turnaround from 4 days of agency work to < 180 seconds with zero human intervention.",
      flow: [
        "Client Brand Brief Input (e.g., OnePlus, Energetic, Hindi)",
        "Agent 1: Copywriting & Cultural Localization",
        "Agent 2: Style & Voice Persona Selection (JSON Schema)",
        "Agent 3: Neural Voice Synthesis via ElevenLabs",
        "Agent 4: Dynamic Audio Mastering & SFX Layering",
        "Broadcast-Ready MP3 Deliverable"
      ]
    }
  },
  {
    id: "resume-builder-agent",
    title: "Personal AI Recruitment & Job Application Agent",
    tagline: "Autonomous local-first career manager parsing JDs, tailoring ATS resumes, and scheduling follow-ups",
    category: "agentic",
    categoryLabel: "Agentic AI & LLMs",
    highlightMetric: "Zero-Cost Local Multi-Agent Architecture with HITL Guardrails",
    description: "An autonomous multi-agent recruitment intelligence platform that extracts job descriptions via encrypted Gmail OAuth, screens recruiter fraud, scores candidate-job fit, generates ATS-compliant LaTeX resumes/cover letters via MiKTeX, and automates WhatsApp interview reminders.",
    tags: ["LangGraph", "FastAPI", "React", "PostgreSQL", "Redis", "Ollama", "Gemini API", "MiKTeX pdflatex", "WhatsApp Cloud API"],
    githubUrl: "https://github.com/parthamburle12345",
    architecture: {
      overview: "Job hunting typically requires manually sifting through hundreds of emails, matching qualifications, and tailoring resumes to ATS keywords. This system operates as a local-first autonomous agent running on a dual-LLM fallback routing topology (Gemini Flash -> Local Ollama Qwen 2.5) with PostgreSQL state persistence, Redis message caching, and MiKTeX document compilation.",
      keyInnovations: [
        "Inbox Intelligence & Fraud Screening: Ingests raw MIME/HTML emails via encrypted Gmail OAuth, uses SHA-256 deduplication, and screens out scam recruiters using LangGraph state machines.",
        "Profile Matching & Suitability Scoring: Extracts structured JDs and scores candidate alignment against a personal YAML profile across technical proficiencies and location constraints.",
        "Dynamic ATS LaTeX Compilation: Tailors Jinja-templated LaTeX resumes and 3-paragraph cover letters matching JD keywords, compiled automatically into PDFs via local MiKTeX pdflatex.",
        "Multi-Turn Recruiter Agent & Reminders: Classifies recruiter replies (interview requests, CTC inquiries), manages approval queues with strict Human-in-the-Loop (HITL) send guards, and triggers 24h WhatsApp interview reminders."
      ],
      technicalStack: ["Python 3.12", "FastAPI", "LangGraph", "React 19", "Ollama (Qwen 2.5)", "Gemini Flash", "PostgreSQL 17", "Redis 8", "MiKTeX", "Meta WhatsApp API"],
      benchmarkOrImpact: "Achieved zero-cost local automation for end-to-end recruitment pipelines with 100% ATS-compliant compilation and strict HITL safety guards.",
      flow: [
        "Encrypted Gmail OAuth Sync & MIME Parser",
        "LangGraph Fraud Screening & JD Keyword Extraction",
        "Profile Semantic Matching & Suitability Scoring",
        "Dynamic ATS LaTeX Resume & Cover Letter Customization",
        "Local MiKTeX PDF Compilation & Dual-LLM Routing",
        "HITL Approval Queue & WhatsApp Reminder Dispatch"
      ]
    }
  },
  {
    id: "3d-interactive-portfolio",
    title: "Interactive 3D Portfolio & WebGL Engineering Showcase",
    tagline: "High-performance reactive 3D developer showcase featuring WebGL model inspection and dynamic case studies",
    category: "systems",
    categoryLabel: "Frontend & WebGL 3D",
    highlightMetric: "Hardware-Accelerated WebGL Scenes & 3D Perspective Physics",
    description: "A modern, high-performance responsive web application built with React 19, TypeScript, Vite, and Three.js. Features interactive 3D hero gallery pedestals, 360° project model inspection, hardened CSP headers, and automated Vercel CI/CD deployments.",
    tags: ["React 19", "TypeScript", "Three.js", "WebGL", "Vite", "CSS3 3D", "Vercel", "Canvas Confetti"],
    githubUrl: "https://github.com/parthamburle12345/portfolio",
    liveUrl: "https://parth-amburle-portfolio.vercel.app/",
    architecture: {
      overview: "Engineered to transcend static developer portfolios by integrating hardware-accelerated 3D graphics (Three.js/WebGL) with a strict-typed React architecture. Features recursive GPU geometry/material disposal to prevent WebGL memory leaks, offscreen IntersectionObserver throttling, pointer-tracked 3D card tilt physics, and strict Vercel security headers.",
      keyInnovations: [
        "Reactive Three.js Stage & Model Lab: Dual interactive WebGL canvases with mouse parallax, 360° drag-to-orbit inspection, camera preset interpolation, wireframe X-ray mode, and graceful fallback for WebGL-disabled or reduced-motion devices.",
        "Custom 3D Card Tilt Physics: Pointer-tracked CSS perspective transformations (rotateX/rotateY + radial sheen) implemented directly in React without heavy animation runtime overhead.",
        "Strict TypeScript & Async Code Splitting: Strict type safety across project schemas and 3D scene modules, with Three.js isolated into an async lazy-loaded chunk via Vite 8 / Rolldown.",
        "Hardened Production Deployment: Configured Vercel HTTP security headers (CSP, HSTS, X-Frame-Options, nosniff), SPA route rewrites, and immutable asset caching."
      ],
      technicalStack: ["React 19", "TypeScript", "Three.js (r187)", "Vite 8", "CSS3 3D Transforms", "Vercel", "Canvas Confetti"],
      benchmarkOrImpact: "Delivers smooth interactive 3D rendering with zero WebGL memory leaks, strict TypeScript verification, and sub-second chunked loading.",
      flow: [
        "Client WebGL & Reduced-Motion Capability Detection",
        "Lazy-Loaded Three.js Gallery & Lighting Rig Initialization",
        "Pointer Parallax, Drag-Orbit & Camera Preset Interpolation",
        "Interactive 360° Model Lab & Pointer-Tracked Tilt3DCard UI",
        "Architecture Modal Deep Dive & Hardened Contact Dispatch"
      ]
    }
  },
  {
    id: "pharmascheduler",
    title: "PharmaScheduler: Intelligent Batch Production Scheduler",
    tagline: "Algorithmic resource optimization system for pharmaceutical manufacturing bottlenecks",
    category: "ml",
    categoryLabel: "Algorithms & Systems",
    highlightMetric: "Automates multi-constraint medicine batch scheduling",
    description: "An algorithmic production management engine built in Django that optimizes complex pharmaceutical recipe compositions, machinery schedules, ingredient inventories, and delivery deadlines.",
    tags: ["Python", "Django", "Resource Optimization", "CSV Pipelines", "PostgreSQL/SQLite", "Scheduling Algorithms"],
    githubUrl: "https://github.com/parthamburle12345/pharmascheduler",
    architecture: {
      overview: "Pharmaceutical manufacturing facilities face severe scheduling bottlenecks due to shared reactors, cleaning changeover times, and perishable active pharmaceutical ingredients (APIs). PharmaScheduler uses constraint satisfaction algorithms to compute conflict-free production schedules.",
      keyInnovations: [
        "Constraint-Based Scheduler: Resolves machine availability, recipe steps, and batch deadlines.",
        "Automated BOM Calculation: Dynamically calculates raw material shortages and procurement windows.",
        "Robust CSV Engine: Efficient data ingest pipelines handling multi-facility product batches.",
        "Executive Dashboard: Interactive visual Gantt timeline of scheduled production slots."
      ],
      technicalStack: ["Python", "Django", "NumPy / Pandas", "Bootstrap", "CSV Stream Processors"],
      benchmarkOrImpact: "Eliminates idle machine downtime and prevents scheduling conflicts across simultaneous medicine formulations.",
      flow: [
        "Order Queue & Medicine Recipe Ingestion",
        "Constraint Evaluation (Machinery, Time, Ingredients)",
        "Optimization Heuristic Allocation",
        "Material Shortage Alert Dispatch",
        "Finalized Conflict-Free Manufacturing Schedule"
      ]
    }
  },
  {
    id: "systems-2048",
    title: "2048 Desktop Game Engine (OOP / Tkinter)",
    tagline: "Object-oriented desktop game engine engineered in Python with custom canvas state dispatchers",
    category: "systems",
    categoryLabel: "Core CS & Systems",
    highlightMetric: "Custom 4x4 Matrix Sliding & Merge Engine",
    description: "A complete standalone desktop implementation of the 2048 puzzle game featuring object-oriented encapsulation, keyboard event dispatchers, dynamic score caching, and win/loss state evaluation.",
    tags: ["Python 3", "Tkinter Canvas", "OOP Design", "Event-Driven Architecture", "Data Structures"],
    githubUrl: "https://github.com/parthamburle12345/2048-game",
    architecture: {
      overview: "Demonstrates core object-oriented programming principles, event loop listeners, and matrix state transformations in pure Python.",
      keyInnovations: [
        "2048 Matrix State Machine: Encapsulated 4x4 matrix managing sliding, merge arithmetic, and collision borders.",
        "Event Dispatcher: Smooth keyboard bindings handling up/down/left/right slide vectors.",
        "Score & Record Tracking: Live state serialization with high-score persistence across sessions."
      ],
      technicalStack: ["Python 3", "Tkinter Canvas", "OOP Patterns"],
      benchmarkOrImpact: "Robust zero-dependency desktop application practicing pure software engineering foundations.",
      flow: [
        "Event Dispatcher (Arrow Key Detection)",
        "Matrix Slide & Merge Evaluation",
        "Random Tile Spawner (2 or 4)",
        "Canvas Re-render",
        "Win/Loss State Check"
      ]
    }
  }
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    period: 'Aug 2024 - Present',
    role: 'Post Graduate Diploma in AI (PG-DAI)',
    organization: 'C-DAC Bangalore (Centre for Development of Advanced Computing)',
    location: 'Bangalore, Karnataka, India',
    badge: 'Post Graduate Diploma',
    type: 'education',
    points: [
      'Secured competitive admission into C-DAC Bangalore through the national CCAT examination.',
      'Undergoing advanced post-graduate specializations in Deep Learning, Generative AI, NLP, and Distributed Computing.',
      'Actively conducting research into Multi-Agent pipelines, parameter-efficient fine-tuning, and scalable deep learning architectures.',
      'Investigating Vision-Language models, prompt adaptation, and model quantization for low-latency inference.',
    ],
  },
  {
    period: 'Aug 2024 - Sep 2024',
    role: 'Machine Learning & Data Science Intern',
    organization: 'DARPin Dynamics',
    location: 'Remote / India',
    badge: 'Industry Internship',
    type: 'experience',
    points: [
      'Conducted technical research and algorithmic data extraction to scrape, mine, and curate domain-specific corpora.',
      'Executed end-to-end data engineering workflows including anomaly detection, feature extraction, and automated preprocessing for ML model readiness.',
      'Collaborated on data pipeline throughput optimization and exploratory predictive modeling.',
    ],
  },
  {
    period: '2022 - 2026',
    role: 'B.E. in Artificial Intelligence & Machine Learning',
    organization: 'SIES Graduate School of Technology',
    location: 'Navi Mumbai, Maharashtra, India',
    badge: 'Degree: B.E. AIML',
    type: 'education',
    points: [
      'Specialized in Artificial Intelligence, Deep Learning, Vision Transformers, and Multi-Agent Architectures.',
      'Mentored by Dr. Arundhati Das on novel Hyperspectral Image Classification research.',
      'Engineered complete production-grade systems including autonomous multi-agent pipelines and algorithmic schedulers.',
    ],
  },
  {
    period: 'Disciplined Leadership Training',
    role: 'Former Cadet — National Cadet Corps (NCC)',
    organization: 'National Cadet Corps (NCC)',
    location: 'Maharashtra, India',
    badge: 'Discipline & Command',
    type: 'leadership',
    points: [
      'Instilled peak operational discipline, high-stakes decision making, and standard operating procedure (SOP) compliance.',
      'Carried forward military-grade mental stamina, strategic planning, and team leadership directly into engineering execution and research rigor.',
    ],
  },
];

export const CREDENTIALS: CredentialItem[] = [
  {
    badgeIcon: 'fa-solid fa-certificate',
    badgeText: 'Udemy Certified',
    title: 'Machine Learning Specialization',
    text: 'Comprehensive mastery covering Supervised Learning, Unsupervised Clustering, Optimization, Loss Formulations, and production Data Science workflows.',
    stats: [
      { val: 'Verified', lbl: 'Credential Status' },
      { val: 'Mastery', lbl: 'Coursework Scope' },
    ],
  },
  {
    badgeIcon: 'fa-solid fa-award',
    badgeText: 'IIT Kanpur — NPTEL',
    title: 'AI in Industrial & Management Engineering',
    text: 'Rigorous engineering examination evaluated by IIT Kanpur, focused on Operations Management, Decision Support Systems, Heuristic Search, and Industrial Optimization.',
    stats: [
      { val: 'Elite Grade', lbl: 'Classification' },
      { val: 'IIT Kanpur', lbl: 'Evaluating Institute' },
    ],
  },
  {
    badgeIcon: 'fa-solid fa-graduation-cap',
    badgeText: 'IIT Roorkee — NPTEL',
    title: 'Data Analytics with Python',
    text: 'Rigorous analytical examination evaluated by IIT Roorkee, covering Descriptive Statistics, Statistical Inference, Probability Distributions, and numerical libraries.',
    stats: [
      { val: 'Certified', lbl: 'Classification' },
      { val: 'IIT Roorkee', lbl: 'Evaluating Institute' },
    ],
  },
  {
    badgeIcon: 'fa-solid fa-building-columns',
    badgeText: 'University Degree',
    title: 'B.E. in Artificial Intelligence & Machine Learning',
    text: 'SIES Graduate School of Technology, with strong preparatory foundations from Mahatma Phule College and Changu Kana Thakur.',
    stats: [
      { val: 'B.E. AIML', lbl: 'Degree Specialization' },
      { val: 'Graduating 2026', lbl: 'Academic Status' },
    ],
  },
];
