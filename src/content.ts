// All site copy, taken from the brief. No invented metrics; builds are IN BUILD, research is OPEN INQUIRY.

export const HERO = {
  caption: "Engineering production software systems and independent applied research from first principles.",
};

export const ABOUT =
  "Foge Studio is a multidisciplinary engineering and research studio founded to bridge the gap between dependable real-world software and deep technical exploration. We operate across two focused divisions: Foge Systems, where we architect custom digital infrastructure for businesses and institutions, and Foge Labs, where we investigate emerging AI, hardware, and systems architectures.";

export const SYSTEMS =
  "Foge Systems is our commercial and institutional engineering arm. We design, build, and deploy unified software ecosystems—combining resilient backend architecture, offline-ready workflows, and sharp user interfaces tailored to real operational demands.";

export const SOLUTIONS = [
  { name: "EDTECH & CAMPUS", body: "Unified school ecosystems, digital attendance, student portfolios, and administrative portals." },
  { name: "E-COMMERCE", body: "Custom storefronts, atomic inventory locking, and integrated payment/billing pipelines." },
  { name: "POS", body: "Fast point-of-sale terminals synced in real time with central inventory and invoicing." },
  { name: "ERP", body: "End-to-end operational dashboards unifying finance, orders, and resource tracking." },
  { name: "HR & PAYROLL", body: "Structured staff records, attendance logs, and automated payroll workflows." },
  { name: "PUBLIC & CIVIC", body: "Accessible, multilingual citizen utilities and civic triage platforms." },
];

export const WORK = [
  {
    name: "VASTRA BY AISHWARYA",
    summary: "Unified custom saree e-commerce storefront, private POS/management dashboard, and digital billing platform.",
    modules: ["Custom saree storefront", "Private POS / management dashboard", "Digital billing platform"],
    stack: ["Next.js", "Prisma", "PostgreSQL", "Cloudflare R2"],
  },
  {
    name: "CGS HUB",
    summary: "Comprehensive institutional school ecosystem.",
    modules: ["RFID / ESP32 digital attendance", "Student portfolios", "Mark registers", "Library management", "Administrative controls"],
    stack: ["RFID", "ESP32"],
  },
];

export const LABS =
  "Foge Labs is our independent R&D hub dedicated to open technical inquiry. Working across student researchers and systems builders, we study AI orchestration latency, embedded edge hardware, and quantitative models—turning first-principles questions into reproducible prototypes.";

export const METHOD = [
  { name: "RESEARCH PHILOSOPHY & APPROACH", body: "Problem-first inquiry grounded in measurable bottlenecks rather than hype." },
  { name: "RESEARCH DESIGN", body: "Controlled experimental baselines, modular prototypes, and clear evaluation criteria." },
  { name: "SAMPLING & PARTICIPANTS", body: "Structured field testing across real institutional and local environments." },
  { name: "DATA COLLECTION", body: "Reproducible telemetry logging, latency profiling, and empirical observation." },
  { name: "ANALYSIS & ETHICS", body: "Honest reporting of constraints, privacy-first data handling, and open documentation." },
];

export const TRACKS = [
  { title: "Multi-Agent Context Latency & Orchestration", body: "Profiling token overhead and coordination bottlenecks in sub-agent coding pipelines." },
  { title: "Offline-First Edge & Embedded Hardware", body: "Low-power microcontroller and local-inference architectures for resilient field deployment." },
  { title: "Multilingual Civic & Legal Triage Systems", body: "Evaluating accessible NLP interfaces for regional-language citizen guidance." },
  { title: "Urban Micro-Environment & Ecological Sensing", body: "Lightweight data collection and routing models for local civic sustainability." },
  { title: "Quantitative Models & Reproducible Prototypes", body: "Testing quantitative models from first principles and turning them into prototypes others can reproduce." },
];

export const FOUNDERS = {
  note: "We started Foge Studio with a simple conviction: young builders shouldn't have to choose between shipping serious production software and pursuing deep research. Every system we engineer for a client and every question we test in the lab is held to the same standard—clarity, durability, and real-world utility.",
  people: [
    { name: "K DUSHYAN", role: "FOUNDER" },
    { name: "K VISHAL", role: "CO-FOUNDER" },
  ],
};

export type Division = "DEV" | "MARKETING" | "OUTREACH" | "RESEARCH";
export const CREW: { division: Division; role: string; name: string | null }[] = [
  { division: "DEV", role: "Operations Lead", name: "Arjun Annamalai" },
  { division: "DEV", role: "Support", name: "K Vishal" },
  { division: "DEV", role: "Member", name: "Megul Baskar" },
  { division: "MARKETING", role: "Marketing Head", name: "Sanjay" },
  { division: "MARKETING", role: "Video Editor", name: "Sreejith" },
  { division: "MARKETING", role: "Marketing Support", name: null },
  { division: "OUTREACH", role: "Lead", name: "Jaya Harshitha" },
  { division: "OUTREACH", role: "Support", name: "AS Sri Krishna" },
  { division: "OUTREACH", role: "Member", name: "Dhana Sri" },
  { division: "OUTREACH", role: "Member", name: "Nishinthini" },
  { division: "RESEARCH", role: "Research Lead", name: null },
  { division: "RESEARCH", role: "Research Support", name: "Murali Anand" },
  { division: "RESEARCH", role: "Member 1", name: "Bala Murugan" },
];

export const EMAIL = "fogestudio@gmail.com";
export const PHONE = "+91 9597206620";
// Placeholders: the brief names the channels but not the profile URLs. Replace before launch.
export const CHANNELS = [
  { label: "INSTAGRAM", href: "https://www.instagram.com/" },
  { label: "LINKEDIN", href: "https://www.linkedin.com/" },
  { label: "FOGESTUDIO.IN", href: "https://fogestudio.in" },
  { label: "FOGESTUDIO@GMAIL.COM", href: `mailto:${EMAIL}` },
  { label: PHONE, href: "tel:+919597206620" },
];

export const TRACKS_CONTACT = [
  { id: "systems", arm: "Foge Systems", audience: "Businesses & Institutions" },
  { id: "labs", arm: "Foge Labs", audience: "Researchers & Enthusiasts" },
] as const;
