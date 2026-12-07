import Link from "next/link";
import { ArrowUpRight, Gauge, MonitorCog, ShieldCheck } from "lucide-react";

const current = [
  { title: "Browser-based device analysis", detail: "The Analyze now flow checks browser-visible CPU capacity, estimates available memory, checks WebGPU support and detects an available adapter when the browser exposes one.", icon: MonitorCog },
  { title: "CPU benchmark", detail: "A CPU benchmark provides an initial performance signal within the browser environment.", icon: Gauge },
  { title: "Responsive interface", detail: "The current interface uses a responsive blue visual theme and respects reduced-motion preferences.", icon: ShieldCheck },
];

const roadmap = [
  { title: "Native hardware inspection", detail: "Build a desktop-side analyzer for more complete CPU, GPU, memory, operating-system and driver information." },
  { title: "CUDA verification", detail: "Validate NVIDIA GPU and CUDA runtime/driver compatibility on supported Windows systems." },
  { title: "Local compute and reporting", detail: "Develop and test local AI/ML execution, workload benchmarking, monitoring and structured JSON reports." },
];

export default function CacePage() {
  return (
    <main className="profile-shell">
      <Link href="/" className="profile-back">← Back to R-Alpha</Link>
      <div className="profile-kicker">R-ALPHA · COMPUTING & AI SYSTEMS</div>
      <h1>CACE</h1>
      <p className="profile-intro">CUDA AI Computing Engine is a local-first computing project exploring CPU/GPU capability analysis, accelerated AI/ML workloads and practical performance tooling. The initial target environment is Windows 11. CACE is in development, not a released or fully validated CUDA platform.</p>

      <nav className="venture-section-nav" aria-label="Project pages">
  <Link href="/ventures/cace/overview"><span>01</span><strong>Overview</strong><small>Vision, purpose and intended users</small></Link>
  <Link href="/ventures/cace/capabilities"><span>02</span><strong>Products & capabilities</strong><small>Planned features and use cases</small></Link>
  <Link href="/ventures/cace/roadmap"><span>03</span><strong>Roadmap & collaboration</strong><small>Development stages and partnerships</small></Link>
</nav>
<section className="profile-focus">
        <h2>Current implementation</h2>
        <div className="profile-focus-grid">
          {current.map((item, index) => { const Icon = item.icon; return <article key={item.title}><span>0{index + 1} · IMPLEMENTED</span><Icon size={20}/><h3>{item.title}</h3><p>{item.detail}</p></article>; })}
        </div>
      </section>

      <section className="profile-focus">
        <h2>Development roadmap</h2>
        <div className="profile-focus-grid">
          {roadmap.map((item, index) => <article key={item.title}><span>0{index + 1} · PLANNED</span><h3>{item.title}</h3><p>{item.detail}</p></article>)}
        </div>
      </section>

      <section className="profile-focus">
        <h2>Important capability boundary</h2>
        <p className="profile-intro">The current Analyze now feature evaluates signals available to a web browser. It cannot conclusively verify NVIDIA CUDA installation, native GPU drivers, desktop application compatibility, or whether every AI model will run on a device. Those checks require native tooling and physical-device validation and are not represented as complete.</p>
      </section>

      <Link href="/technology" className="profile-cta">Explore R-Alpha technology <ArrowUpRight size={16}/></Link>
    </main>
  );
}
