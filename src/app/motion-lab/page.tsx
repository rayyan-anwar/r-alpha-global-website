"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Pause, Play, Sparkles, WandSparkles } from "lucide-react";
import "./motion-lab.css";

type Motion = { id: string; name: string; group: string; note: string; mark: string };

const motions: Motion[] = [
  { id:"parallax",name:"Parallax depth",group:"Scroll",note:"Layered planes travel at different speeds to create depth.",mark:"01" },
  { id:"fade-slide",name:"Fade & slide",group:"Scroll",note:"Content enters with a controlled fade and directional movement.",mark:"02" },
  { id:"scrollytelling",name:"Scrollytelling",group:"Scroll",note:"A visual sequence responds to the reader's progress.",mark:"03" },
  { id:"horizontal",name:"Horizontal journey",group:"Scroll",note:"A horizontal scene moves through a vertical scroll narrative.",mark:"04" },
  { id:"pinned",name:"Pinned scene",group:"Scroll",note:"A scene holds position while its visual layers evolve.",mark:"05" },
  { id:"stacked",name:"Stacked cards",group:"Scroll",note:"Panels stack and separate with measured depth.",mark:"06" },
  { id:"zoom-reveal",name:"Zoom reveal",group:"Reveal",note:"A focused image expands into the frame.",mark:"07" },
  { id:"marquee",name:"Infinite marquee",group:"Typography",note:"A seamless typographic ticker loops across the canvas.",mark:"08" },
  { id:"card-lift",name:"Card lift",group:"Interface",note:"A surface rises with a soft shadow and perspective.",mark:"09" },
  { id:"underline",name:"Drawn underline",group:"Typography",note:"A fine accent line writes itself beneath the heading.",mark:"10" },
  { id:"magnetic",name:"Magnetic control",group:"Interface",note:"A control subtly follows the pointer's direction.",mark:"11" },
  { id:"tilt",name:"3D tilt",group:"Interface",note:"A card pivots in perspective with a moving highlight.",mark:"12" },
  { id:"spotlight",name:"Cursor spotlight",group:"Interface",note:"A soft light follows the interaction focus.",mark:"13" },
  { id:"image-reveal",name:"Image reveal",group:"Reveal",note:"A new image layer replaces the first through a clean mask.",mark:"14" },
  { id:"ripple",name:"Ripple field",group:"Interface",note:"Concentric rings travel outward from a point of impact.",mark:"15" },
  { id:"split-text",name:"Split text",group:"Typography",note:"Letters and words arrive in a staggered sequence.",mark:"16" },
  { id:"typewriter",name:"Typewriter",group:"Typography",note:"A line types on with a crisp cursor.",mark:"17" },
  { id:"glitch",name:"Signal glitch",group:"Typography",note:"A short digital displacement flickers across the type.",mark:"18" },
  { id:"counter",name:"Number counter",group:"Interface",note:"A metric counts upward and settles on its value.",mark:"19" },
  { id:"preloader",name:"Skeleton preloader",group:"Interface",note:"A polished loading skeleton shimmers before content arrives.",mark:"20" },
  { id:"curtain",name:"Page curtain",group:"Transition",note:"A dark panel sweeps across the frame as a transition.",mark:"21" },
  { id:"svg-draw",name:"SVG line draw",group:"Graphic",note:"A vector path traces itself into a finished mark.",mark:"22" },
  { id:"glass",name:"Liquid glass",group:"Surface",note:"Translucent glass catches a moving highlight.",mark:"23" },
  { id:"neumorphism",name:"Soft relief",group:"Surface",note:"A soft raised surface shifts between light and shade.",mark:"24" },
  { id:"clay",name:"Clay surface",group:"Surface",note:"A rounded sculptural form gently changes its silhouette.",mark:"25" },
  { id:"blobs",name:"Morphing forms",group:"Graphic",note:"Organic shapes blend and reshape continuously.",mark:"26" },
  { id:"aurora",name:"Aurora field",group:"Graphic",note:"Slow colour ribbons move through a deep atmosphere.",mark:"27" },
  { id:"accordion",name:"Smooth accordion",group:"Interface",note:"A content panel opens with a natural easing curve.",mark:"28" },
  { id:"lightbox",name:"Focus lightbox",group:"Transition",note:"A selected visual expands into a focused overlay.",mark:"29" },
  { id:"logo-cutout",name:"Logo cutout reveal",group:"Brand reveal",note:"The R-Alpha mark is revealed through a precise moving cutout.",mark:"30" },
  { id:"letter-grid",name:"Letter grid reveal",group:"Brand reveal",note:"A grid of characters resolves into a clean headline.",mark:"31" },
  { id:"portfolio-zoom",name:"Portfolio zoom",group:"Portfolio",note:"A portfolio frame moves from a wide view into its detail.",mark:"32" },
  { id:"counter-preloader",name:"Counter preloader",group:"Transition",note:"A percentage counter advances as the visual loads.",mark:"33" },
  { id:"rapid-image",name:"Rapid image reveal",group:"Reveal",note:"Image panels arrive in a quick, ordered sequence.",mark:"34" },
  { id:"curtain-reveal",name:"Cinematic curtain",group:"Transition",note:"Twin curtains part to expose the scene behind them.",mark:"35" },
  { id:"cinematic-video",name:"Cinematic video reveal",group:"Video",note:"A widescreen frame opens with a cinematic lens-like reveal.",mark:"36" },
  { id:"micro",name:"Microinteractions",group:"Interface",note:"Small feedback details make controls feel responsive.",mark:"37" },
  { id:"button-squeeze",name:"Button squeeze",group:"Microinteraction",note:"A tactile press compresses the control and releases with a spring-soft return.",mark:"38" },
  { id:"loading-shimmer",name:"Loading shimmer",group:"Microinteraction",note:"A restrained light sweep communicates loading without shifting the layout.",mark:"39" },
  { id:"basket-fly",name:"Basket fly",group:"Commerce",note:"A product token arcs into a basket with a compact confirmation pulse. Demo only, no live cart.",mark:"40" },
  { id:"sticky-book-bar",name:"Sticky book bar",group:"Commerce",note:"A persistent booking action docks to the viewport while content scrolls. Demo only, no booking service.",mark:"41" },
  { id:"instant-form-trick",name:"Instant form trick",group:"Forms",note:"A focused field expands inline guidance and validates without a disruptive page jump.",mark:"42" },
  { id:"sliding-tabs",name:"Sliding tabs",group:"Interface",note:"An active indicator glides between tab positions while the selected state stays clear.",mark:"43" },
  { id:"count-up-numbers",name:"Count-up numbers",group:"Interface",note:"A numeric metric rises to its final value when it enters the scene.",mark:"44" },
  { id:"scroll-reveal",name:"Scroll reveal",group:"Scroll",note:"Content reveals once as it enters the viewport, with reduced-motion support.",mark:"45" },
  { id:"send-to-sent",name:"Send to sent",group:"Forms",note:"A send action transitions into a clear sent confirmation after successful submission.",mark:"46" },
  { id:"filling-heart",name:"Filling heart",group:"Microinteraction",note:"A save control fills smoothly and announces its selected state accessibly.",mark:"47" },
];

const groups = ["All", "Scroll", "Reveal", "Typography", "Interface", "Microinteraction", "Commerce", "Forms", "Transition", "Graphic", "Surface", "Brand reveal", "Portfolio", "Video"];

export default function MotionLabPage() {
  const [activeGroup, setActiveGroup] = useState("All");
  const [paused, setPaused] = useState<string[]>([]);
  const [applied, setApplied] = useState("");
  const visible = useMemo(() => activeGroup === "All" ? motions : motions.filter((motion) => motion.group === activeGroup), [activeGroup]);

  function applyMotion(id: string) {
    document.documentElement.dataset.motion = id;
    window.localStorage.setItem("ralpha-motion-mode", id);
    window.dispatchEvent(new CustomEvent("ralpha-motion-change", { detail: id }));
    setApplied(id);
  }

  function togglePause(id: string) {
    setPaused((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  return <main className="motion-lab-page">
    <div className="motion-lab-shell">
      <Link href="/" className="motion-lab-back"><ArrowLeft size={15}/> R-Alpha home</Link>
      <header className="motion-lab-hero">
        <div className="motion-lab-kicker"><span/><Sparkles size={13}/> R-ALPHA MOTION LAB · 47 LIVE STUDIES</div>
        <h1>Motion, made<br/><em>visible.</em></h1>
        <p>Explore original motion studies, inspect each treatment in motion, then apply a style to supported R-Alpha pages. Every preview is built in CSS and remains responsive across desktop, tablet and mobile.</p>
        <div className="motion-lab-hero-meta"><span>47 MOTION STUDIES</span><span>LIVE CSS PREVIEWS</span><span>REDUCED-MOTION AWARE</span></div>
      </header>

      <section className="motion-lab-library" aria-label="Motion effect library">
        <div className="motion-lab-section-head">
          <div><span className="motion-lab-overline">THE LIBRARY</span><h2>Choose a movement language.</h2></div>
          <span className="motion-lab-count">{visible.length.toString().padStart(2,"0")} / 47</span>
        </div>
        <div className="motion-lab-filters" role="group" aria-label="Filter motion previews">
          {groups.map((group) => <button key={group} type="button" className={activeGroup===group ? "active" : ""} aria-pressed={activeGroup===group} onClick={() => setActiveGroup(group)}>{group}</button>)}
        </div>
        <div className="motion-lab-grid">
          {visible.map((motion) => <article className="motion-lab-card" key={motion.id}>
            <div className="motion-lab-card-top"><span>{motion.mark} / {motion.group.toUpperCase()}</span><span className="motion-lab-sticker"><b>∞</b> R-ALPHA · RESPONSIVE</span></div>
            <div className={"motion-lab-art"+(paused.includes(motion.id) ? " is-paused" : "")} data-effect={motion.id} aria-label={motion.name+" animation preview"}>
              <span className="motion-lab-art-grid"/>
              <span className="motion-lab-art-orb"/>
              <span className="motion-lab-art-line"/>
              <span className="motion-lab-art-panel"><i/><i/><i/></span>
              <span className="motion-lab-art-word">R-ALPHA</span>
              <span className="motion-lab-art-caption">INNOVATE · BUILD · GROW</span>
              <span className="motion-lab-art-curtain left"/>
              <span className="motion-lab-art-curtain right"/>
              <button className="motion-lab-play" type="button" aria-label={paused.includes(motion.id) ? "Play "+motion.name+" preview" : "Pause "+motion.name+" preview"} onClick={() => togglePause(motion.id)}>{paused.includes(motion.id) ? <Play size={13}/> : <Pause size={13}/>}</button>
            </div>
            <div className="motion-lab-card-copy"><div><h3>{motion.name}</h3><span>{motion.mark}</span></div><p>{motion.note}</p></div>
            <button className="motion-lab-apply" type="button" onClick={() => applyMotion(motion.id)}>{applied===motion.id ? "Applied to this device" : "Apply in Style"} <ArrowUpRight size={14}/></button>
          </article>)}
        </div>
      </section>
      <footer className="motion-lab-footer"><div><WandSparkles size={16}/><span>More controls live in the Style editor.</span></div><p>Motion preferences are saved locally on this device. Pages only use effects where their content supports them, and operating-system reduced-motion preferences take priority.</p><Link href="/" className="motion-lab-footer-link">Return to R-Alpha <ArrowUpRight size={14}/></Link></footer>
    </div>
  </main>;
}
