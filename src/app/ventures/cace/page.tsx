import Link from "next/link";
import { ArrowDownToLine, ArrowUpRight, Cpu, Gauge, HardDrive, MonitorCog, ShieldCheck, Sparkles, Workflow } from "lucide-react";

const browserFeatures = [
  { title: "Browser device analysis", detail: "Inspect browser-visible capabilities, logical CPU concurrency, estimated memory, storage and connection signals. Unsupported browser APIs are shown as unavailable, not guessed.", icon: MonitorCog },
  { title: "CPU benchmark", detail: "Run a cancellable CPU workload in a Web Worker with a hard timeout, correctness checks and a downloadable JSON result.", icon: Cpu },
  { title: "Optional WebGPU benchmark", detail: "Where supported, test WebGPU adapter and device availability and run a bounded vector workload. WebGPU is optional and browser/driver dependent.", icon: Gauge },
];

const desktopFeatures = [
  { title: "Device Health Center", detail: "Live CPU and RAM pressure indicators with practical guidance. It does not claim unsupported battery, temperature, fan or SSD fault diagnosis.", icon: ShieldCheck },
  { title: "Workload Readiness Advisor", detail: "Transparent CPU/RAM-based guidance for common development, creative and local AI workloads.", icon: Workflow },
  { title: "AI Model Memory Estimator", detail: "Estimate model weight memory by parameter count and precision, with explicit runtime and KV-cache caveats.", icon: Sparkles },
  { title: "Software Compatibility Checker", detail: "Explainable hardware requirement heuristics for common software, not vendor-certified compatibility results.", icon: HardDrive },
  { title: "Device Compare and Benchmark History", detail: "Compare user-entered RAM/core figures and keep up to 100 local benchmark records with JSON export.", icon: Gauge },
];

export default function CacePage() {
  return (
    <main className="profile-shell">
      <Link href="/" className="profile-back">← Back to R-Alpha</Link>
      <div className="profile-kicker">R-ALPHA · COMPUTING & DEVICE INTELLIGENCE</div>
      <h1>CACE</h1>
      <p className="profile-intro">Compute Analysis & Evaluation is a CPU-first device intelligence and computing analysis platform. It combines a public browser experience with an optional local Python dashboard for deeper operating-system-level inspection and benchmarking. NVIDIA CUDA is an optional acceleration path, never a requirement for core CPU use.</p>

      <section className="profile-focus">
        <span className="profile-kicker">PUBLIC ACCESS · EARLY RELEASE</span>
        <h2>Explore CACE</h2>
        <p className="profile-intro">Start with the browser app instantly, or download the source package to run the local dashboard on Windows, Linux or macOS with Python 3.11 or newer.</p>
        <div className="profile-focus-grid">
          <article>
            <span>01 · BROWSER APP</span>
            <h3>Analyze this device</h3>
            <p>Run browser-visible device analysis and CPU/WebGPU checks without installing Python or requiring an NVIDIA GPU.</p>
            <a className="profile-cta" href="https://rayyan-anwar.github.io/CACE/" target="_blank" rel="noopener noreferrer">Launch CACE <ArrowUpRight size={16}/></a>
          </article>
          <article>
            <span>02 · LOCAL DASHBOARD</span>
            <h3>Run CACE on your computer</h3>
            <p>Download the source ZIP and use the Windows one-click launcher, or follow the setup instructions for your operating system.</p>
            <a className="profile-cta" href="https://github.com/rayyan-anwar/CACE/archive/refs/heads/main.zip" target="_blank" rel="noopener noreferrer">Download source ZIP <ArrowDownToLine size={16}/></a>
          </article>
          <article>
            <span>03 · OPEN SOURCE</span>
            <h3>Inspect the project</h3>
            <p>Review the source, installation guidance, limitations, test workflow and project roadmap.</p>
            <a className="profile-cta" href="https://github.com/rayyan-anwar/CACE" target="_blank" rel="noopener noreferrer">View GitHub repository <ArrowUpRight size={16}/></a>
          </article>
        </div>
      </section>

      <section className="profile-focus">
        <h2>Browser experience</h2>
        <p className="profile-intro">Available directly in a modern browser. Results are indicative and limited to information the browser exposes.</p>
        <div className="profile-focus-grid">
          {browserFeatures.map((item, index) => { const Icon = item.icon; return <article key={item.title}><span>0{index + 1} · AVAILABLE</span><Icon size={20}/><h3>{item.title}</h3><p>{item.detail}</p></article>; })}
        </div>
      </section>

      <section className="profile-focus">
        <h2>Local dashboard intelligence</h2>
        <p className="profile-intro">The optional Python dashboard uses local operating-system tools where available. Reports and benchmark history stay on the user's device unless the user chooses to share them.</p>
        <div className="profile-focus-grid">
          {desktopFeatures.map((item, index) => { const Icon = item.icon; return <article key={item.title}><span>0{index + 1} · IN MAIN BRANCH</span><Icon size={20}/><h3>{item.title}</h3><p>{item.detail}</p></article>; })}
        </div>
      </section>

      <section className="profile-focus">
        <h2>Performance and compatibility</h2>
        <div className="profile-focus-grid">
          <article><span>CPU-FIRST</span><h3>No NVIDIA GPU required</h3><p>Device analysis, CPU benchmarks and the local dashboard work in CPU mode. CUDA is checked separately and used only when compatible NVIDIA hardware, drivers and a CUDA-enabled PyTorch build are present.</p></article>
          <article><span>PRIVACY BY DESIGN</span><h3>Local-first processing</h3><p>No accounts, telemetry endpoint, cloud sync, automatic report upload or automatic system changes are included. Review any report before sharing it.</p></article>
          <article><span>WINDOWS PACKAGE</span><h3>Unsigned installer</h3><p>The automated Windows setup package is unsigned and requires Python 3.11+. Windows may show an unknown-publisher warning. The portable source ZIP remains available.</p></article>
        </div>
      </section>

      <section className="profile-focus">
        <h2>Validation status and honest limits</h2>
        <p className="profile-intro">Automated CI covers supported software environments and builds the Windows package. Physical-device validation across real Windows, Linux, macOS, Android and iOS hardware is still ongoing. Browser checks cannot conclusively inspect every physical hardware property. Health and compatibility results are guidance, not certified diagnostics or guarantees.</p>
        <p className="profile-intro">NVIDIA CUDA testing is optional and is not a release requirement for CPU-first use. AMD, Intel and Apple adapters may be inventoried, but are not represented as CUDA compute devices.</p>
      </section>

      <Link href="/technology" className="profile-cta">Explore R-Alpha technology <ArrowUpRight size={16}/></Link>
    </main>
  );
}
