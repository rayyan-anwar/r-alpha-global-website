import Link from "next/link";
import { ArrowUpRight, Cpu, Layers3, Globe2, Sparkles, Code2 } from "lucide-react";

const products = [
  { name: "AIVora", category: "AI workspace", status: "In development", description: "A unified workspace for AI models, tools and workflows.", href: "/ventures/aivora", icon: Cpu },
  { name: "CACE", category: "AI computing engine", status: "In development", description: "CPU-first device analysis, repeatable benchmarks and AI/ML workload readiness, with optional supported GPU paths.", href: "/ventures/cace", icon: Cpu },
  { name: "COOKSY", category: "Food technology", status: "In development", description: "An AI-powered food ecosystem for recipes, ingredient scanning, guided cooking, meal planning, food-waste reduction and local discovery.", href: "/ventures/cooksy", icon: Layers3 },
  { name: "VAYRO", category: "Commerce platform", status: "In development", description: "A footwear marketplace for customers, brands and independent sellers.", href: "/ventures/vayro", icon: Globe2 },
  { name: "BotForge", category: "AI development", status: "Coming soon", description: "A planned toolkit for creating and managing intelligent bots.", href: "/ventures/botforge", icon: Sparkles },
  { name: "FORTIS", category: "Programming language", status: "In development", description: "R-Alpha’s programming language and developer technology initiative.", href: "/ventures/fortis", icon: Code2 },
];

export default function SoftwareHubPage() {
  return <main className="profile-shell software-page"><Link href="/" className="profile-back">← Back to R-Alpha</Link><div className="profile-kicker">R-ALPHA · SOFTWARE HUB</div><h1>Software for<br/>everyday ideas.</h1><p className="profile-intro">Discover software products being built across the R-Alpha ecosystem. Our goal is to make released tools freely accessible wherever possible. Product access will appear here as soon as each service is ready.</p><div className="software-page-grid">{products.map((product) => { const Icon = product.icon; return <article key={product.name}><div className="software-page-top"><Icon/><span>{product.status}</span></div><small>{product.category}</small><h2>{product.name}</h2><p>{product.description}</p><Link href={product.href}>Product details <ArrowUpRight size={15}/></Link></article>; })}</div><div className="software-page-note"><strong>Free access policy</strong><p>R-Alpha intends to offer free access to its software where operating costs and product readiness allow. Any usage limits or optional paid features will be explained clearly before launch. At present, the products listed above are not being advertised as live public applications.</p></div></main>;
}
