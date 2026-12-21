export type VentureStatus = "In Development" | "Planning" | "Concept" | "Internal Testing" | "Beta" | "Live" | "Paused" | "Archived";

export type Venture = {
  name: string;
  slug: string;
  category: string;
  description: string;
  status: VentureStatus;
  detail: string;
};

// Public directory metadata. Keep status conservative and aligned with each venture profile.
export const ventures: Venture[] = [
  { name: "AIVora", slug: "aivora", category: "Artificial Intelligence", description: "Universal AI workspace and multi-model ecosystem.", status: "In Development", detail: "A unified workspace for model discovery, AI conversations and verified workflows." },
  { name: "FORTIS", slug: "fortis", category: "Developer Technology", description: "Programming language and developer ecosystem.", status: "Planning", detail: "An early language-design initiative focused on clear semantics and useful developer tooling." },
  { name: "CACE", slug: "cace", category: "Compute & Research", description: "Local-first compute analysis, benchmarking and AI workload readiness.", status: "In Development", detail: "Device capability analysis with CPU-first testing and clearly labelled supported acceleration." },
  { name: "CampusPulse", slug: "campuspulse", category: "Education Technology", description: "A college-focused attendance and academic administration platform.", status: "In Development", detail: "Separate student, teacher and administrator workflows for attendance, timetables and reporting." },
  { name: "R-Alpha Education", slug: "r-alpha-education", category: "Education Technology", description: "An education platform for live classes, recorded learning, practice and exam preparation.", status: "In Development", detail: "A planned learning ecosystem connecting educators, students, learning resources and career opportunities." },
  { name: "BotForge", slug: "botforge", category: "Artificial Intelligence", description: "AI bot creation and automation platform.", status: "Planning", detail: "A platform concept for creating and managing bots across supported provider types." },
  { name: "Fortisni", slug: "fortisni", category: "Artificial Intelligence", description: "AI companion and interactive character experience.", status: "Concept", detail: "An exploratory companion experience. Concept capabilities are not presented as released features." },
  { name: "COOKSY", slug: "cooksy", category: "Food & Lifestyle Technology", description: "AI cooking, meal planning and food discovery ecosystem.", status: "In Development", detail: "A cooking companion concept combining recipes, guided cooking and food discovery." },
  { name: "VAYRO", slug: "vayro", category: "Commerce & Lifestyle", description: "Footwear and commerce brand initiative.", status: "Paused", detail: "A brand initiative retained in the ecosystem directory; active expansion is currently deferred." },
  { name: "R-Trade", slug: "r-trade", category: "Commerce & Business", description: "Business-to-business marketplace initiative.", status: "Planning", detail: "An early marketplace direction. No live trading or marketplace service is implied." },
  { name: "R-Alpha Ayurveda", slug: "r-alpha-ayurveda", category: "Consumer Products", description: "Consumer wellness and Ayurveda product initiative.", status: "Planning", detail: "An exploratory consumer-products initiative. No product availability or health claims are implied." },
];
