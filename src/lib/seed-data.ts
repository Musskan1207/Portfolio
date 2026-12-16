import type {
  CardStyle,
  FontPairing,
  ThemePresetId,
  VisibleSections,
} from "./types";

export interface ThemePresetDefinition {
  id: ThemePresetId;
  label: string;
  description: string;
  primaryAccent: string;
  secondaryAccent: string;
  backgroundSurface: string;
  cardSurface: string;
  textPrimary: string;
  cardStyle: CardStyle;
  isDark: boolean;
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePresetDefinition> = {
  light: {
    id: "light",
    label: "Crisp Light (Default)",
    description: "Editorial gallery white with crisp slate ink and precision blue accents",
    primaryAccent: "#2563EB",
    secondaryAccent: "#0EA5E9",
    backgroundSurface: "#FAFAFA",
    cardSurface: "#FFFFFF",
    textPrimary: "#0F172A",
    cardStyle: "bordered",
    isDark: false,
  },
  ivory: {
    id: "ivory",
    label: "Soft Warm Ivory",
    description: "Warm paper canvas with amber-terracotta highlights and soft contrast",
    primaryAccent: "#C2410C",
    secondaryAccent: "#D97706",
    backgroundSurface: "#FAF7F2",
    cardSurface: "#FFFDF9",
    textPrimary: "#1C1917",
    cardStyle: "elevated",
    isDark: false,
  },
  arctic: {
    id: "arctic",
    label: "Cool Arctic Blue",
    description: "Airy ice-blue surfaces with deep indigo accents and glass cards",
    primaryAccent: "#4F46E5",
    secondaryAccent: "#0284C7",
    backgroundSurface: "#F3F8FC",
    cardSurface: "#FFFFFF",
    textPrimary: "#0F172A",
    cardStyle: "glass",
    isDark: false,
  },
  dark: {
    id: "dark",
    label: "Midnight Dark",
    description: "Low-glare obsidian slate with electric cyan and indigo highlights",
    primaryAccent: "#38BDF8",
    secondaryAccent: "#818CF8",
    backgroundSurface: "#0B1120",
    cardSurface: "#111827",
    textPrimary: "#F8FAFC",
    cardStyle: "bordered",
    isDark: true,
  },
};

export const DEFAULT_VISIBLE_SECTIONS: VisibleSections = {
  hero: true,
  projects: true,
  experience: true,
  skills: true,
  education: true,
  certifications: true,
  leadership: true,
  contact: true,
};

export const SEED_PROFILE = {
  id: "primary",
  name: "Muskan Kumari",
  headline: "Computer Science Undergraduate | AI Engineer & Hybrid-Search RAG Architect",
  roleBadge: "AI Engineer & Hybrid-Search RAG Architect",
  location: "Punjab, India",
  email: "muskanyadav4541@gmail.com",
  phone: "+91 7667386824",
  summary:
    "Computer Science undergraduate focused on Artificial Intelligence, Hybrid-Search Retrieval-Augmented Generation (RAG), and data-driven systems. Experienced in architecting production-grade retrieval pipelines, clinical prediction models, and interactive dashboards through hackathons and independent deployments. Proven leadership in coordinating institutional initiatives, student councils, and community outreach campaigns with strong technical communication and rapid prototyping skills.",
  githubUrl: "https://github.com/Musskan1207",
  linkedinUrl: "https://www.linkedin.com/in/muskan-kumari-ai",
  resumeUrl: "/api/resume",
  avatarUrl: "",
  availabilityText: "Open to AI/ML Internships, RAG Systems & Research Collaborations",
};

export const SEED_THEME: {
  id: string;
  preset: ThemePresetId;
  primaryAccent: string;
  secondaryAccent: string;
  backgroundSurface: string;
  cardSurface: string;
  textPrimary: string;
  cardStyle: CardStyle;
  fontPairing: FontPairing;
  visibleSections: VisibleSections;
} = {
  id: "primary",
  preset: "light",
  primaryAccent: "#2563EB",
  secondaryAccent: "#0EA5E9",
  backgroundSurface: "#FAFAFA",
  cardSurface: "#FFFFFF",
  textPrimary: "#0F172A",
  cardStyle: "bordered",
  fontPairing: "editorial",
  visibleSections: DEFAULT_VISIBLE_SECTIONS,
};

export const SEED_PROJECTS = [
  {
    slug: "docurerank-enterprise-hybrid-search-rag-engine",
    title: "DocuRerank Enterprise Hybrid-Search RAG Engine",
    year: "2026",
    category: "RAG & AI",
    summary:
      "Two-stage enterprise hybrid retrieval engine combining dense vector search and BM25 sparse retrieval with FlashRank cross-encoder reranking and sub-second Groq LPU generation.",
    highlights: [
      "Engineered a two-stage hybrid retrieval engine combining dense vector search (all-MiniLM-L6-v2) and BM25 sparse search, eliminating semantic drift and exact-token drop rates on dense technical PDFs.",
      "Integrated a quantized CPU cross-encoder (FlashRank) filtering top-20 candidates to top-3 relevant passages (reducing prompt token bloat by >60%).",
      "Achieved sub-second grounded response generation (~0.6s) with inline page citations via Groq LPU; deployed on Streamlit Cloud.",
    ],
    techStack: [
      "Python",
      "ChromaDB",
      "Rank-BM25",
      "FlashRank",
      "Groq LPU",
      "Streamlit",
      "Sentence-Transformers",
    ],
    githubUrl: "https://github.com/Musskan1207",
    demoUrl: "https://docurerank.streamlit.app",
    screenshotUrl: null,
    featured: true,
    published: true,
    sortOrder: 1,
    source: "manual" as const,
  },
  {
    slug: "responsible-ai-type-2-diabetic-prediction",
    title: "Responsible AI System for Safe and Fair Type-2 Diabetic Prediction",
    year: "2026",
    category: "Healthcare AI",
    summary:
      "Fairness-aware clinical prediction pipeline and interactive Streamlit auditing dashboard designed for transparent, bias-mitigated Type-2 diabetes risk assessment.",
    highlights: [
      "Designed a Responsible AI clinical prediction model prioritizing fairness, transparency, and bias mitigation across patient datasets.",
      "Engineered an interactive Streamlit dashboard for real-time risk assessment, visual feature importance, and clinical parameter auditing.",
    ],
    techStack: [
      "Python",
      "Scikit-learn",
      "Streamlit",
      "Pandas",
      "NumPy",
      "Ethical AI Metrics",
    ],
    githubUrl: "https://github.com/Musskan1207",
    demoUrl: null,
    screenshotUrl: null,
    featured: true,
    published: true,
    sortOrder: 2,
    source: "manual" as const,
  },
  {
    slug: "guardianai-real-time-threat-intelligence-platform",
    title: "GuardianAI - Real-Time Threat Intelligence Platform",
    year: "2026",
    category: "Security",
    summary:
      "Real-time AI safety and anomaly detection telemetry platform featuring automated threat classification panels and live risk heatmapping.",
    highlights: [
      "Created an AI-powered safety platform providing real-time telemetry, threat detection, and automated user notifications.",
      "Constructed operational panels in Streamlit for threat level classification and risk heatmapping during a collaborative 3-day sprint.",
    ],
    techStack: [
      "Python",
      "Streamlit",
      "Threat Modeling",
      "Data Visualization",
      "Anomaly Detection",
    ],
    githubUrl: "https://github.com/Musskan1207",
    demoUrl: null,
    screenshotUrl: null,
    featured: true,
    published: true,
    sortOrder: 3,
    source: "manual" as const,
  },
  {
    slug: "women-only-ride-sharing-model",
    title: "Women-Only Ride-Sharing Model",
    year: "2026",
    category: "Security",
    summary:
      "End-to-end system workflow and identity-verified security architecture engineered for safe women-only urban transit operations.",
    highlights: [
      "Designed system workflows and security architecture for an identity-verified transit service tailored to female passenger safety.",
    ],
    techStack: ["System Architecture", "Product Strategy", "Security Protocols"],
    githubUrl: "https://github.com/Musskan1207",
    demoUrl: null,
    screenshotUrl: null,
    featured: false,
    published: true,
    sortOrder: 4,
    source: "manual" as const,
  },
];

export const SEED_EXPERIENCES = [
  {
    role: "AI Developer & Team Lead — GNA Hackathon 4.0",
    organization: "GNA University, Phagwara",
    location: "Phagwara, Punjab",
    period: "Apr 2026",
    description:
      "Led team engineering and architecture for an ethical clinical diagnostics platform in a 36-hour competitive sprint.",
    highlights: [
      "Spearheaded a multidisciplinary team in a 36-hour competitive hackathon sprint to conceptualize, engineer, and deploy SwasthyaScan AI, an ethical clinical diagnostics platform.",
      "Led end-to-end technical demonstrations and architectural walkthroughs before a panel of industry judges, securing recognition for algorithmic fairness and reliable model explainability.",
    ],
    sortOrder: 1,
    published: true,
  },
  {
    role: "AI System Prototyper — GuardianAI Hackathon Sprint",
    organization: "GuardianAI Sprint",
    location: "Remote / Punjab",
    period: "2026",
    description:
      "Rapid prototyping of real-time telemetry and threat intelligence pipelines.",
    highlights: [
      "Engineered real-time telemetry processing pipelines and interactive Streamlit monitoring dashboards within an intensive 3-day rapid prototyping sprint.",
    ],
    sortOrder: 2,
    published: true,
  },
];

export const SEED_EDUCATION = [
  {
    degree: "B.Tech in Computer Science & Engineering",
    institution: "I.K. Gujral Punjab Technical University",
    location: "Punjab, India",
    period: "2024 – Present",
    scoreOrDetails:
      "Coursework: Data Structures & Algorithms, Artificial Intelligence, Database Management Systems, Operating Systems, Machine Learning.",
    sortOrder: 1,
    published: true,
  },
  {
    degree: "Senior Secondary Education (PCM)",
    institution: "Shakti Shanti Academy",
    location: "India",
    period: "2024",
    scoreOrDetails: "Physics, Chemistry, Mathematics & Computer Science foundations.",
    sortOrder: 2,
    published: true,
  },
];

export const SEED_SKILLS = [
  {
    category: "Languages & Core",
    items: ["Python", "C++", "SQL", "HTML5", "CSS3", "Data Structures & Algorithms"],
    sortOrder: 1,
    published: true,
  },
  {
    category: "Information Retrieval & AI",
    items: [
      "Hybrid Search (Dense + Sparse)",
      "Retrieval-Augmented Generation (RAG)",
      "Cross-Encoders",
      "Sentence-Transformers",
      "ChromaDB",
      "Rank-BM25",
      "FlashRank",
      "Machine Learning",
      "Vector Databases",
    ],
    sortOrder: 2,
    published: true,
  },
  {
    category: "Developer Tools & Platforms",
    items: [
      "Groq API",
      "Streamlit Cloud",
      "Git",
      "GitHub",
      "VS Code",
      "Google Colab",
      "Linux",
      "Windows",
    ],
    sortOrder: 3,
    published: true,
  },
  {
    category: "Professional Competencies",
    items: [
      "Cross-functional Leadership",
      "Technical Communication",
      "Event Management",
      "Strategic Problem Solving",
    ],
    sortOrder: 4,
    published: true,
  },
];

export const SEED_CERTIFICATIONS = [
  {
    title: "Retrieval-Augmented Generation for Enhanced AI Outputs",
    issuer: "IBM SkillsBuild",
    year: "2026",
    credentialUrl: null,
    badgeLabel: "RAG Specialization",
    sortOrder: 1,
    published: true,
  },
  {
    title: "AI Fundamentals: Foundations for Understanding AI",
    issuer: "IBM SkillsBuild",
    year: "2026",
    credentialUrl: null,
    badgeLabel: "IBM Certified",
    sortOrder: 2,
    published: true,
  },
  {
    title: "Google AI Professional Certificate",
    issuer: "Google",
    year: "2026",
    credentialUrl: null,
    badgeLabel: "Professional",
    sortOrder: 3,
    published: true,
  },
  {
    title: "Google AI Fundamentals",
    issuer: "Google",
    year: "2026",
    credentialUrl: null,
    badgeLabel: "Foundations",
    sortOrder: 4,
    published: true,
  },
];

export const SEED_LEADERSHIP = [
  {
    role: "NSS Volunteer",
    organization: "Community Engagement & Social Outreach",
    period: "2024 – Present",
    description:
      "Coordinating institutional volunteer initiatives, community literacy drives, and civic outreach programs across campus and local communities.",
    sortOrder: 1,
    published: true,
  },
  {
    role: "School Leader",
    organization: "Leadership, Public Speaking & Event Operations",
    period: "2021 – 2024",
    description:
      "Directed student council activities, public assemblies, inter-school technical/cultural events, and peer mentorship operations.",
    sortOrder: 2,
    published: true,
  },
];

export const SEED_INBOX_MESSAGES = [
  {
    name: "Dr. Ananya Sharma",
    email: "ananya.sharma@healthai-research.org",
    subject: "Collaboration Inquiry: SwasthyaScan & Fair Clinical ML",
    message:
      "Hi Muskan, our clinical ML group reviewed your Responsible AI Type-2 Diabetes prediction architecture and GNA Hackathon demo. Would love to connect regarding a summer research internship on fairness auditing.",
    status: "unread" as const,
    starred: true,
  },
];
