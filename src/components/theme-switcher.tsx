"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ChangeEvent } from "react";
import { createPortal } from "react-dom";
import { Box, Check, Palette, Type, RotateCcw, Save, Sparkles, WandSparkles, Undo2, Redo2, Download, Upload } from "lucide-react";

const themes = [
  { id: "midnight", label: "Obsidian Titanium", colors: ["#080d16", "#8ebcff"] },
  { id: "light", label: "Light", colors: ["#f4f7fb", "#2869b2"] },
  { id: "dark", label: "Dark", colors: ["#080d16", "#8ebcff"] },
  { id: "arctic", label: "Arctic", colors: ["#edf5fb", "#2875b9"] },
  { id: "silver", label: "Silver", colors: ["#e8ebf0", "#52657c"] },
  { id: "ocean", label: "Ocean", colors: ["#071b2c", "#42b9d5"] },
  { id: "emerald", label: "Emerald", colors: ["#071d18", "#45c49a"] },
  { id: "forest", label: "Forest", colors: ["#142016", "#a4bd75"] },
  { id: "amethyst", label: "Amethyst", colors: ["#171128", "#b59aff"] },
  { id: "rose", label: "Rose", colors: ["#26141e", "#f09ab7"] },
  { id: "sunset", label: "Sunset", colors: ["#271710", "#f19b63"] },
  { id: "amber", label: "Amber", colors: ["#211b0d", "#e6bd58"] },
  { id: "graphite", label: "Graphite", colors: ["#17191d", "#b7c0ca"] },
  { id: "cyber", label: "Cyber", colors: ["#080d20", "#73e6ff"] },
  { id: "aurora", label: "Aurora", colors: ["#10172b", "#7cf7d4"], premium: true },
  { id: "crimson", label: "Crimson", colors: ["#250d18", "#ff6685"] },
  { id: "lavender", label: "Lavender", colors: ["#f0eafa", "#8064b5"] },
  { id: "champagne", label: "Champagne", colors: ["#211a17", "#e7c99b"], premium: true },
  { id: "obsidian", label: "Obsidian", colors: ["#090a0e", "#d8e0ed"], premium: true },
  { id: "sapphire", label: "Sapphire", colors: ["#09152e", "#6d9eff"], premium: true },
  { id: "jade", label: "Jade", colors: ["#09251f", "#69e0b1"], premium: true },
  { id: "copper", label: "Copper", colors: ["#24150f", "#e69a6b"], premium: true },
  { id: "nebula", label: "Nebula", colors: ["#100d22", "#d8a7ff"], premium: true },
] as const;

type StyleSection = "themes" | "effects" | "motion" | "elements" | "cursor" | "accessibility" | "globe" | "glass" | "typography";
const styleSections: { id: StyleSection; number: string; label: string }[] = [
  { id: "themes", number: "01", label: "Themes" },
  { id: "effects", number: "02", label: "Effects" },
  { id: "motion", number: "03", label: "Motion" },
  { id: "elements", number: "04", label: "Elements" },
  { id: "cursor", number: "05", label: "Cursor" },
  { id: "accessibility", number: "06", label: "Accessibility" },
  { id: "globe", number: "07", label: "3D Globe" },
  { id: "glass", number: "08", label: "Glass" },
  { id: "typography", number: "09", label: "Typography" },
];
const styleSectionGuides: Record<StyleSection, { description: string; count: string }> = {
  themes: { description: "Choose a ready-made colour system or build, save and export your own palette. Changes preview on this device.", count: "23 palettes" },
  effects: { description: "Optional decorative particles and interaction feedback. These effects are separate from page transitions and content motion.", count: "14 effects" },
  motion: { description: "Compare motion presets, preview the selected treatment and apply it to compatible page elements. Choose Off to keep motion still.", count: "37 presets + Off" },
  elements: { description: "Adjust corner shape, shadow depth and heading scale for all supported elements or one selected group.", count: "4 controls" },
  cursor: { description: "Choose a pointer treatment for mouse and trackpad. Touch devices keep their native controls and gestures.", count: "8 pointer styles" },
  accessibility: { description: "Increase contrast where supported. Your operating system's reduced-motion preference always takes priority.", count: "Display settings" },
  globe: { description: "Tune the home-page 3D globe, including its visual style, scale, orbit, particles and pointer response. Settings stay on this device.", count: "10 globe styles" },
  glass: { description: "Set the treatment for supported panels and navigation. Solid surfaces remain available when transparency makes content harder to read.", count: "4 surface modes" },
  typography: { description: "Choose from the available typefaces. Your selection is saved on this device and applied to supported site text.", count: "39 typefaces" },
};
type ThemeId = (typeof themes)[number]["id"];
type FontId = "dm-sans" | "manrope" | "system" | "serif" | "mono" | "arial" | "trebuchet" | "verdana" | "garamond" | "palatino" | "rounded" | "georgia" | "inter" | "roboto" | "open-sans" | "lato" | "montserrat" | "poppins" | "nunito" | "raleway" | "playfair" | "merriweather" | "source-sans" | "work-sans" | "outfit" | "plus-jakarta" | "ibm-plex" | "fira-code" | "space-grotesk" | "oswald" | "libre-baskerville" | "cormorant" | "sora" | "urbanist" | "archivo" | "fraunces" | "jetbrains-mono" | "ibm-plex-mono" | "bricolage";
type GlassMode = "off" | "frosted" | "glass" | "liquid";
type ColourKey = "background" | "surface" | "text" | "accent";
type CustomPalette = Record<ColourKey, string>;
type BackgroundGradient = { enabled: boolean; start: string; end: string; angle: number };
type ElementStyle = { target: "all" | "cards" | "buttons" | "headings" | "navigation"; cardRadius: number; buttonRadius: number; shadow: number; headingScale: number };
type PreviewMode = "desktop" | "tablet" | "mobile";
type GlobeStyle = "orbital" | "glass" | "hacker" | "neon" | "gravity" | "wireframe" | "solar" | "quantum" | "minimal" | "cyber";
type GlobeSettings = { style: GlobeStyle; speed: number; scale: number; orbit: number; gravity: boolean; particles: boolean; pointer: boolean };
const defaultGlobeSettings: GlobeSettings = { style: "orbital", speed: 100, scale: 100, orbit: 100, gravity: false, particles: true, pointer: true };
const globeStyles: { value: GlobeStyle; label: string; detail: string }[] = [
 { value: "orbital", label: "Orbital classic", detail: "Metallic core with orbit rings" },
 { value: "glass", label: "Liquid glass", detail: "Transparent crystal globe with reflective light" },
 { value: "hacker", label: "Hacker terminal", detail: "Matrix green wireframe and data nodes" },
 { value: "neon", label: "Neon cyberpunk", detail: "Electric neon glow and bright orbital trails" },
 { value: "gravity", label: "Gravity field", detail: "Gravity wells and drifting particles" },
 { value: "wireframe", label: "Wireframe", detail: "Geometric mesh and technical outlines" },
 { value: "solar", label: "Solar system", detail: "Warm star core and planetary rings" },
 { value: "quantum", label: "Quantum energy", detail: "Violet energy core and orbiting nodes" },
 { value: "minimal", label: "Minimal", detail: "Clean, slow-moving 3D sphere" },
 { value: "cyber", label: "Cyber grid", detail: "Blue digital grid with luminous points" },
];
type EditorSnapshot = { theme: ThemeId; customMode: boolean; palette: CustomPalette; gradient: BackgroundGradient; font: FontId; glass: GlassMode; effect: EffectMode; effectColour: string; effectGradient: boolean; effectGradientEnd: string; effectSize: number; depth: boolean; elementStyle: ElementStyle; globe: GlobeSettings; motion: MotionMode };
const defaultElementStyle: ElementStyle = { target: "all", cardRadius: 18, buttonRadius: 12, shadow: 55, headingScale: 100 };
type MotionMode = "off" | "parallax" | "fade-slide" | "scrollytelling" | "horizontal" | "pinned" | "stacked" | "zoom-reveal" | "marquee" | "card-lift" | "underline" | "magnetic" | "tilt" | "spotlight" | "image-reveal" | "ripple" | "split-text" | "typewriter" | "glitch" | "counter" | "preloader" | "curtain" | "svg-draw" | "glass" | "neumorphism" | "clay" | "blobs" | "aurora" | "accordion" | "lightbox" | "logo-cutout" | "letter-grid" | "portfolio-zoom" | "counter-preloader" | "rapid-image" | "curtain-reveal" | "cinematic-video" | "micro";
const motionModes: { value: MotionMode; label: string }[] = [
  { value: "off", label: "Off · No motion" },
  { value: "parallax", label: "Parallax scrolling" },
  { value: "fade-slide", label: "Fade in / Slide in" },
  { value: "scrollytelling", label: "Scrollytelling" },
  { value: "horizontal", label: "Horizontal scroll" },
  { value: "pinned", label: "Pinned / Sticky section" },
  { value: "stacked", label: "Stacked cards" },
  { value: "zoom-reveal", label: "Scroll zoom / Reveal" },
  { value: "marquee", label: "Infinite marquee / Ticker" },
  { value: "card-lift", label: "Card lift / Scale up" },
  { value: "underline", label: "Animated underline / Border draw" },
  { value: "magnetic", label: "Magnetic button" },
  { value: "tilt", label: "3D card tilt" },
  { value: "spotlight", label: "Cursor follower / Spotlight" },
  { value: "image-reveal", label: "Image swap / Hover reveal" },
  { value: "ripple", label: "Ripple effect" },
  { value: "split-text", label: "Split text / Stagger" },
  { value: "typewriter", label: "Typewriter" },
  { value: "glitch", label: "Text scramble / Glitch" },
  { value: "counter", label: "Number counter" },
  { value: "preloader", label: "Preloader / Skeleton" },
  { value: "curtain", label: "Page transition / Curtain" },
  { value: "svg-draw", label: "SVG line drawing" },
  { value: "glass", label: "Glassmorphism" },
  { value: "neumorphism", label: "Neumorphism" },
  { value: "clay", label: "Claymorphism" },
  { value: "blobs", label: "Morphing / Liquid blobs" },
  { value: "aurora", label: "Animated gradient / Aurora" },
  { value: "accordion", label: "Accordion / Smooth expand" },
  { value: "lightbox", label: "Modal / Lightbox" },
  { value: "logo-cutout", label: "Logo cutout reveal" },
  { value: "letter-grid", label: "Letter grid reveal" },
  { value: "portfolio-zoom", label: "Portfolio zoom reveal" },
  { value: "counter-preloader", label: "Counter preloader" },
  { value: "rapid-image", label: "Rapid image reveal" },
  { value: "curtain-reveal", label: "Cinematic curtain reveal" },
  { value: "cinematic-video", label: "Cinematic video reveal" },
  { value: "micro", label: "Microinteractions" },
];
type EffectMode = "sparkle" | "bubbles" | "confetti" | "stars" | "hearts" | "fireflies" | "petals" | "snow" | "ripple" | "orbs" | "comets" | "dust" | "neon" | "off";
const effectModes: { value: EffectMode; label: string; detail: string }[] = [
  { value: "sparkle", label: "Sparkles", detail: "Fine light particles on clicks and scroll" },
  { value: "bubbles", label: "Glass bubbles", detail: "Soft floating translucent bubbles" },
  { value: "confetti", label: "Confetti", detail: "Colourful celebratory bursts" },
  { value: "stars", label: "Star burst", detail: "Bright geometric star flashes" },
  { value: "hearts", label: "Hearts", detail: "Small heart-shaped particles" },
  { value: "fireflies", label: "Fireflies", detail: "Warm floating points of light" },
  { value: "petals", label: "Petals", detail: "Gentle drifting petals" },
  { value: "snow", label: "Snowfall", detail: "Cool, slow falling particles" },
  { value: "ripple", label: "Ripple rings", detail: "Expanding rings around interactions" },
  { value: "orbs", label: "Glow orbs", detail: "Soft glowing light orbs" },
  { value: "comets", label: "Comet trails", detail: "Fast light streaks that follow interactions" },
  { value: "dust", label: "Ambient dust", detail: "Subtle floating micro-particles" },
  { value: "neon", label: "Neon pulse", detail: "Bright outlined rings with a neon glow" },
  { value: "off", label: "Off", detail: "Disable interaction particles" },
];
const defaultGradient: BackgroundGradient = { enabled: false, start: "#080d18", end: "#263b59", angle: 135 };
const defaultPalette: CustomPalette = {
  background: "#080d16", surface: "#111b2a", text: "#f2f6fc", accent: "#8ebcff",
};
const colourLabels: { id: ColourKey; label: string }[] = [
  { id: "background", label: "Background" },
  { id: "surface", label: "Cards & surfaces" },
  { id: "text", label: "Text" },
  { id: "accent", label: "Accent & buttons" },
];
const fonts: { id: FontId; label: string }[] = [
  { id: "dm-sans", label: "DM Sans" }, { id: "manrope", label: "Manrope" },
  { id: "system", label: "System Default" }, { id: "serif", label: "Classic Serif" },
  { id: "mono", label: "Monospace" },
  { id: "arial", label: "Arial" }, { id: "trebuchet", label: "Trebuchet" },
  { id: "verdana", label: "Verdana" }, { id: "garamond", label: "Garamond" },
  { id: "palatino", label: "Palatino" }, { id: "rounded", label: "Rounded" },
  { id: "georgia", label: "Georgia" },
  { id: "inter", label: "Inter" }, { id: "roboto", label: "Roboto" },
  { id: "open-sans", label: "Open Sans" }, { id: "lato", label: "Lato" },
  { id: "montserrat", label: "Montserrat" }, { id: "poppins", label: "Poppins" },
  { id: "nunito", label: "Nunito" }, { id: "raleway", label: "Raleway" },
  { id: "playfair", label: "Playfair Display" }, { id: "merriweather", label: "Merriweather" },
  { id: "source-sans", label: "Source Sans 3" }, { id: "work-sans", label: "Work Sans" },
  { id: "outfit", label: "Outfit" }, { id: "plus-jakarta", label: "Plus Jakarta Sans" },
  { id: "ibm-plex", label: "IBM Plex Sans" }, { id: "fira-code", label: "Fira Code" },
  { id: "space-grotesk", label: "Space Grotesk" }, { id: "oswald", label: "Oswald" },
  { id: "libre-baskerville", label: "Libre Baskerville" }, { id: "cormorant", label: "Cormorant Garamond" },
  { id: "sora", label: "Sora" }, { id: "urbanist", label: "Urbanist" }, { id: "archivo", label: "Archivo" },
  { id: "fraunces", label: "Fraunces" }, { id: "jetbrains-mono", label: "JetBrains Mono" },
  { id: "ibm-plex-mono", label: "IBM Plex Mono" }, { id: "bricolage", label: "Bricolage Grotesque" },
];
function hexToRgb(hex: string) {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((x) => x + x).join("") : value;
  const number = Number.parseInt(full, 16);
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
}
function rgbToHex(rgb: number[]) {
  return "#" + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
}
function readableText(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
  });
  return .2126 * r + .7152 * g + .0722 * b > .42 ? "#111827" : "#ffffff";
}

function animateStyleChange(source: Element | null, apply: () => void) {
  const root = document.documentElement;
  const rect = source?.getBoundingClientRect();
  const originX = rect ? rect.left + rect.width / 2 : window.innerWidth * 0.82;
  const originY = rect ? rect.top + rect.height / 2 : 48;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    apply();
    return;
  }
  root.style.setProperty("--style-origin-x", `${Math.round(originX)}px`);
  root.style.setProperty("--style-origin-y", `${Math.round(originY)}px`);
  if (root.dataset.styleFlow === "on") {
    apply();
    root.style.setProperty("--style-ripple-colour", getComputedStyle(root).getPropertyValue("--theme-accent").trim() || "#8ebcff");
    return;
  }
  root.dataset.styleFlow = "on";
  apply();
  const accent = getComputedStyle(root).getPropertyValue("--theme-accent").trim() || "#8ebcff";
  root.style.setProperty("--style-ripple-colour", accent);
  window.setTimeout(() => {
    delete root.dataset.styleFlow;
    root.style.removeProperty("--style-origin-x");
    root.style.removeProperty("--style-origin-y");
    root.style.removeProperty("--style-ripple-colour");
  }, 1550);
}

function applyBackgroundGradient(gradient: BackgroundGradient, baseBackground: string) {
  const value = gradient.enabled ? `linear-gradient(${gradient.angle}deg, ${gradient.start}, ${gradient.end})` : baseBackground;
  document.documentElement.style.setProperty("--theme-bg", value);
  document.documentElement.style.setProperty("--bg", value);
}

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>("midnight");
  const [open, setOpen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);
  const [controlsReady, setControlsReady] = useState(false);
  const [activeSection, setActiveSection] = useState<StyleSection>("themes");
  const [depth, setDepth] = useState(false);
  const [globe, setGlobe] = useState<GlobeSettings>(defaultGlobeSettings);
  const [font, setFont] = useState<FontId>("dm-sans");
  const [glassMode, setGlassMode] = useState<GlassMode>("liquid");
  const [customMode, setCustomMode] = useState(false);
  const [palette, setPalette] = useState<CustomPalette>(defaultPalette);
  const [activeColour, setActiveColour] = useState<ColourKey>("accent");
  const [backgroundGradient, setBackgroundGradient] = useState<BackgroundGradient>(defaultGradient);
  const [themeName, setThemeName] = useState("My custom theme");
  const [savedPalettes, setSavedPalettes] = useState<{ name: string; palette: CustomPalette }[]>([]);
  const [effectMode, setEffectMode] = useState<EffectMode>("sparkle");
  const [motionMode, setMotionMode] = useState<MotionMode>("off");
  const [effectColour, setEffectColour] = useState("#8ebcff");
  const [effectGradient, setEffectGradient] = useState(false);
  const [effectGradientEnd, setEffectGradientEnd] = useState("#7c9cff");
  const [effectSize, setEffectSize] = useState(100);
  const [elementStyle, setElementStyle] = useState<ElementStyle>(defaultElementStyle);
  const previewMode: PreviewMode = "desktop";
  const [history, setHistory] = useState<EditorSnapshot[]>([]);
  const [future, setFuture] = useState<EditorSnapshot[]>([]);
  const [highContrast, setHighContrast] = useState(true);
  const [importMessage, setImportMessage] = useState("");
  const [cursorStyle, setCursorStyle] = useState("system");

  useEffect(() => {
    const savedCursor = window.localStorage.getItem("ralpha-cursor-style");
    const allowedCursors = ["system", "infinity", "dot", "ring", "glow", "magnetic", "crosshair", "trail"];
    const initialCursor = savedCursor && allowedCursors.includes(savedCursor) ? savedCursor : "system";
    setCursorStyle(initialCursor);
    document.documentElement.dataset.cursor = initialCursor;
    applyElementStyle(defaultElementStyle);
    const saved = window.localStorage.getItem("ralpha-theme") as ThemeId | null;
    const initial = themes.some((item) => item.id === saved) ? saved! : "midnight";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
    const savedFont = window.localStorage.getItem("ralpha-font") as FontId | null;
    const initialFont = fonts.some((item) => item.id === savedFont) ? savedFont! : "dm-sans";
    setFont(initialFont);
    document.documentElement.dataset.font = initialFont;
    const initialGlass: GlassMode = "liquid";
    setGlassMode(initialGlass);
    document.documentElement.dataset.glass = initialGlass;
    const savedMotion = window.localStorage.getItem("ralpha-motion-mode") as MotionMode | null;
    const initialMotion = motionModes.some((item) => item.value === savedMotion) ? savedMotion! : "off";
    setMotionMode(initialMotion);
    document.documentElement.dataset.motion = initialMotion;
    const savedEffect = window.localStorage.getItem("ralpha-page-effect") as EffectMode | null;
    if (effectModes.some((item) => item.value === savedEffect)) setEffectMode(savedEffect!);
    const savedEffectColour = window.localStorage.getItem("ralpha-effect-colour");
    if (savedEffectColour && /^#[0-9a-fA-F]{6}$/.test(savedEffectColour)) setEffectColour(savedEffectColour);
    const savedEffectGradient = window.localStorage.getItem("ralpha-effect-gradient") === "on";
    setEffectGradient(savedEffectGradient);
    const savedEffectGradientEnd = window.localStorage.getItem("ralpha-effect-gradient-end");
    if (savedEffectGradientEnd && /^#[0-9a-fA-F]{6}$/.test(savedEffectGradientEnd)) setEffectGradientEnd(savedEffectGradientEnd);
    const savedEffectSize = Number(window.localStorage.getItem("ralpha-effect-size"));
    if (Number.isFinite(savedEffectSize) && savedEffectSize >= 50 && savedEffectSize <= 200) setEffectSize(savedEffectSize);
    const savedElementStyle = window.localStorage.getItem("ralpha-element-style");
    if (savedElementStyle) { try { const parsed = JSON.parse(savedElementStyle) as ElementStyle; if ([parsed.cardRadius, parsed.buttonRadius, parsed.shadow, parsed.headingScale].every(Number.isFinite)) { const safe = { ...defaultElementStyle, ...parsed, target: ["all", "cards", "buttons", "headings", "navigation"].includes(parsed.target) ? parsed.target : "all" } as ElementStyle; setElementStyle(safe); applyElementStyle(safe); } } catch { /* Ignore invalid saved controls. */ } }
    const contrastDefaultApplied = window.localStorage.getItem("ralpha-high-contrast-default-v1") === "done";
    const contrast = contrastDefaultApplied ? window.localStorage.getItem("ralpha-high-contrast") !== "off" : true;
    if (!contrastDefaultApplied) { window.localStorage.setItem("ralpha-high-contrast", "on"); window.localStorage.setItem("ralpha-high-contrast-default-v1", "done"); }
    setHighContrast(contrast); document.documentElement.dataset.contrast = contrast ? "high" : "normal";
    const savedGlobe = window.localStorage.getItem("ralpha-globe-settings");
    if (savedGlobe) { try { const parsed = JSON.parse(savedGlobe) as Partial<GlobeSettings>; const safe = { ...defaultGlobeSettings, ...parsed, style: globeStyles.some((item) => item.value === parsed.style) ? parsed.style! : "orbital", speed: Number.isFinite(parsed.speed) ? Math.min(250, Math.max(25, parsed.speed!)) : 100, scale: Number.isFinite(parsed.scale) ? Math.min(140, Math.max(70, parsed.scale!)) : 100, orbit: Number.isFinite(parsed.orbit) ? Math.min(250, Math.max(0, parsed.orbit!)) : 100 }; setGlobe(safe); } catch { /* Ignore invalid globe settings. */ } }
    const savedDepth = window.localStorage.getItem("ralpha-3d") === "on";
    setDepth(savedDepth);
    document.documentElement.dataset.depth = savedDepth ? "on" : "off";
    try {
      const custom = window.localStorage.getItem("ralpha-custom-palette");
      const stored = window.localStorage.getItem("ralpha-saved-palettes");
      if (custom) {
        const parsed = JSON.parse(custom) as CustomPalette;
        setPalette(parsed);
        setCustomMode(true);
        applyPalette(parsed);
        const storedGradient = window.localStorage.getItem("ralpha-background-gradient");
        if (storedGradient) {
          const gradient = JSON.parse(storedGradient) as BackgroundGradient;
          if (gradient.enabled && /^#[0-9a-fA-F]{6}$/.test(gradient.start) && /^#[0-9a-fA-F]{6}$/.test(gradient.end) && gradient.angle >= 0 && gradient.angle <= 360) {
            setBackgroundGradient(gradient);
            applyBackgroundGradient(gradient, parsed.background);
          }
        }
      }
      if (stored) setSavedPalettes(JSON.parse(stored));
    } catch { /* Ignore invalid local theme data and keep the default palette. */ }
  }, []);

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let touchStart: { x: number; y: number } | null = null;
    const revealControls = () => {
      setControlsVisible(true);
      if (hideTimer) clearTimeout(hideTimer);
      if (!open) hideTimer = setTimeout(() => setControlsVisible(false), 10_000);
    };
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) touchStart = { x: touch.clientX, y: touch.clientY };
    };
    const onTouchEnd = (event: TouchEvent) => {
      const touch = event.changedTouches[0];
      if (!touch || !touchStart) return;
      const distance = Math.hypot(touch.clientX - touchStart.x, touch.clientY - touchStart.y);
      touchStart = null;
      if (distance > 28) revealControls();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse") revealControls();
    };
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("wheel", revealControls, { passive: true });
    window.addEventListener("scroll", revealControls, { passive: true });
    window.addEventListener("keydown", revealControls);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    setControlsReady(true);
    return () => {
      if (hideTimer) clearTimeout(hideTimer);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("wheel", revealControls);
      window.removeEventListener("scroll", revealControls);
      window.removeEventListener("keydown", revealControls);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [open]);

  useEffect(() => {
    function onOpenStyleSection(event: Event) {
      const section = (event as CustomEvent<string>).detail;
      if (!styleSections.some((item) => item.id === section)) return;
      setActiveSection(section as StyleSection);
      setOpen(true);
      requestAnimationFrame(() => {
        const content = document.querySelector<HTMLElement>(".theme-picker-scroll-content");
        if (content) content.scrollTop = 0;
      });
    }
    window.addEventListener("ralpha-open-style-section", onOpenStyleSection);
    return () => window.removeEventListener("ralpha-open-style-section", onOpenStyleSection);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) { if (event.key === "Escape") setOpen(false); }
    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      if (target instanceof Element && !target.closest(".theme-picker") && !target.closest(".theme-editor-panel")) {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);



  useEffect(() => {
    const root = document.documentElement;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let cursor: HTMLDivElement | null = null;
    let raf = 0;
    let x = -100, y = -100;
    const ensureCursor = () => {
      if (!cursor) {
        cursor = document.createElement("div");
        cursor.className = "ralpha-live-cursor";
        cursor.setAttribute("aria-hidden", "true");
        document.body.appendChild(cursor);
      }
      cursor.dataset.style = root.dataset.cursor || "system";
    };
    const move = (event: PointerEvent) => {
      if (!finePointer.matches || !root.dataset.cursor || root.dataset.cursor === "system") return;
      x = event.clientX; y = event.clientY;
      ensureCursor();
      if (cursor) {
        cursor.dataset.visible = "true";
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          if (cursor) cursor.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
        });
      }
    };
    const down = () => { if (cursor) { cursor.dataset.pressed = "true"; window.setTimeout(() => { if (cursor) delete cursor.dataset.pressed; }, 180); } };
    const change = (event: Event) => {
      const value = (event as CustomEvent<string>).detail;
      root.dataset.cursor = value;
      if (value === "system" || !finePointer.matches) {
        cursor?.remove(); cursor = null;
      } else ensureCursor();
    };
    const leave = () => { if (cursor) cursor.dataset.visible = "false"; };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerout", leave);
    window.addEventListener("ralpha-cursor-change", change);
    finePointer.addEventListener?.("change", change as EventListener);
    if (root.dataset.cursor && root.dataset.cursor !== "system") ensureCursor();
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerout", leave);
      window.removeEventListener("ralpha-cursor-change", change);
      finePointer.removeEventListener?.("change", change as EventListener);
      cancelAnimationFrame(raf);
      cursor?.remove();
    };
  }, []);

  function currentSnapshot(): EditorSnapshot { return { theme, customMode, palette, gradient: backgroundGradient, font, glass: glassMode, effect: effectMode, effectColour, effectGradient, effectGradientEnd, effectSize, depth, elementStyle, globe, motion: motionMode }; }
  function remember() { setHistory((items) => [...items.slice(-19), currentSnapshot()]); setFuture([]); }
  function applyElementStyle(next: ElementStyle) { const root = document.documentElement; root.dataset.editorTarget = next.target; root.style.setProperty("--editor-card-radius", `${next.cardRadius}px`); root.style.setProperty("--editor-button-radius", `${next.buttonRadius}px`); root.style.setProperty("--editor-shadow-strength", String(next.shadow / 100)); root.style.setProperty("--editor-heading-scale", String(next.headingScale / 100)); }
  function updateElementStyle(next: ElementStyle, source: Element | null = null) {
    animateStyleChange(source, () => {
      remember(); setElementStyle(next); applyElementStyle(next);
      window.localStorage.setItem("ralpha-element-style", JSON.stringify(next));
    });
  }
  function applySnapshot(next: EditorSnapshot) {
    setTheme(next.theme); setCustomMode(next.customMode); setPalette(next.palette); setBackgroundGradient(next.gradient); setFont(next.font); setGlassMode("liquid"); setEffectMode(next.effect); setEffectColour(next.effectColour); setEffectGradient(Boolean(next.effectGradient)); setEffectGradientEnd(next.effectGradientEnd || "#7c9cff"); setEffectSize(next.effectSize); setDepth(next.depth); setElementStyle(next.elementStyle); setGlobe(next.globe || defaultGlobeSettings); setMotionMode(next.motion || "off");
    const root = document.documentElement; root.dataset.theme = next.theme; root.dataset.font = next.font; root.dataset.glass = "liquid"; root.dataset.depth = next.depth ? "on" : "off"; root.dataset.motion = next.motion || "off"; if (next.customMode) { applyPalette(next.palette); applyBackgroundGradient(next.gradient, next.palette.background); } else { root.dataset.customTheme = "off"; ["--theme-bg", "--theme-panel", "--theme-text", "--theme-muted", "--theme-line", "--theme-accent", "--theme-accent-contrast", "--bg", "--panel", "--text", "--muted", "--line"].forEach((key) => root.style.removeProperty(key)); root.style.colorScheme = ""; } applyElementStyle(next.elementStyle);
    window.localStorage.setItem("ralpha-motion-mode", next.motion || "off"); window.dispatchEvent(new CustomEvent("ralpha-motion-change", { detail: next.motion || "off" })); window.localStorage.setItem("ralpha-theme", next.theme); window.localStorage.setItem("ralpha-font", next.font); window.localStorage.setItem("ralpha-glass", "liquid"); window.localStorage.setItem("ralpha-3d", next.depth ? "on" : "off"); window.localStorage.setItem("ralpha-page-effect", next.effect); window.localStorage.setItem("ralpha-effect-colour", next.effectColour); window.localStorage.setItem("ralpha-effect-gradient", next.effectGradient ? "on" : "off"); window.localStorage.setItem("ralpha-effect-gradient-end", next.effectGradientEnd || "#7c9cff"); window.localStorage.setItem("ralpha-effect-size", String(next.effectSize)); window.localStorage.setItem("ralpha-custom-palette", JSON.stringify(next.palette)); window.localStorage.setItem("ralpha-background-gradient", JSON.stringify(next.gradient)); window.localStorage.setItem("ralpha-element-style", JSON.stringify(next.elementStyle)); window.localStorage.setItem("ralpha-globe-settings", JSON.stringify(next.globe || defaultGlobeSettings)); window.dispatchEvent(new CustomEvent("ralpha-globe-settings-change", { detail: next.globe || defaultGlobeSettings }));
    window.dispatchEvent(new CustomEvent("ralpha-effect-change", { detail: next.effect })); window.dispatchEvent(new CustomEvent("ralpha-effect-settings-change", { detail: { colour: next.effectColour, gradient: Boolean(next.effectGradient), gradientEnd: next.effectGradientEnd || "#7c9cff", size: next.effectSize } }));
  }
  function undo(source: Element | null = null) { if (!history.length) return; const previous = history[history.length - 1]; setFuture((items) => [currentSnapshot(), ...items]); setHistory((items) => items.slice(0, -1)); animateStyleChange(source, () => applySnapshot(previous)); }
  function redo(source: Element | null = null) { if (!future.length) return; const next = future[0]; setHistory((items) => [...items, currentSnapshot()]); setFuture((items) => items.slice(1)); animateStyleChange(source, () => applySnapshot(next)); }
  function exportTheme() { const data = { format: "r-alpha-theme", version: 1, name: themeName, ...currentSnapshot() }; const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${(themeName || "r-alpha-theme").trim().replace(/[^a-z0-9-_]+/gi, "-").toLowerCase()}.json`; anchor.click(); URL.revokeObjectURL(url); }
  async function importTheme(event: ChangeEvent<HTMLInputElement>) { const source = event.currentTarget; const file = event.target.files?.[0]; if (!file) return; try { const data = JSON.parse(await file.text()); const p = data.palette as CustomPalette; if (!p || !["background", "surface", "text", "accent"].every((key) => typeof p[key as ColourKey] === "string" && /^#[0-9a-fA-F]{6}$/.test(p[key as ColourKey]))) throw new Error("Invalid palette"); const next: EditorSnapshot = { theme: themes.some((item) => item.id === data.theme) ? data.theme : "midnight", customMode: true, palette: p, gradient: data.gradient && typeof data.gradient.enabled === "boolean" && /^#[0-9a-fA-F]{6}$/.test(data.gradient.start) && /^#[0-9a-fA-F]{6}$/.test(data.gradient.end) && Number.isFinite(data.gradient.angle) ? data.gradient : defaultGradient, font: fonts.some((item) => item.id === data.font) ? data.font : "dm-sans", glass: ["off", "frosted", "glass", "liquid"].includes(data.glass) ? data.glass : "liquid", effect: effectModes.some((item) => item.value === data.effect) ? data.effect : "sparkle", effectColour: /^#[0-9a-fA-F]{6}$/.test(data.effectColour) ? data.effectColour : "#c8a96a", effectGradient: Boolean(data.effectGradient), effectGradientEnd: /^#[0-9a-fA-F]{6}$/.test(data.effectGradientEnd) ? data.effectGradientEnd : "#7c9cff", effectSize: Number.isFinite(data.effectSize) ? Math.min(200, Math.max(50, data.effectSize)) : 100, depth: Boolean(data.depth), elementStyle: data.elementStyle && [data.elementStyle.cardRadius, data.elementStyle.buttonRadius, data.elementStyle.shadow, data.elementStyle.headingScale].every(Number.isFinite) ? { ...defaultElementStyle, ...data.elementStyle, target: ["all", "cards", "buttons", "headings", "navigation"].includes(data.elementStyle.target) ? data.elementStyle.target : "all" } : defaultElementStyle, globe: data.globe && globeStyles.some((item) => item.value === data.globe.style) ? { ...defaultGlobeSettings, ...data.globe, speed: Number.isFinite(data.globe.speed) ? Math.min(250, Math.max(25, data.globe.speed)) : 100, scale: Number.isFinite(data.globe.scale) ? Math.min(140, Math.max(70, data.globe.scale)) : 100, orbit: Number.isFinite(data.globe.orbit) ? Math.min(250, Math.max(0, data.globe.orbit)) : 100 } : defaultGlobeSettings, motion: motionModes.some((item) => item.value === data.motion) ? data.motion : "off" }; remember(); animateStyleChange(source, () => applySnapshot(next)); setThemeName(typeof data.name === "string" ? data.name.slice(0, 28) : "Imported theme"); setImportMessage("Theme imported successfully."); } catch { setImportMessage("Could not import this file. Choose a valid R-Alpha theme JSON."); } finally { event.target.value = ""; } }
  function toggleContrast(event: ChangeEvent<HTMLInputElement>) { const source = event.currentTarget; animateStyleChange(source, () => { const next = !highContrast; remember(); setHighContrast(next); document.documentElement.dataset.contrast = next ? "high" : "normal"; window.localStorage.setItem("ralpha-high-contrast", next ? "on" : "off"); }); }
  function applyPalette(next: CustomPalette) {
    const root = document.documentElement;
    root.dataset.customTheme = "on";
    root.style.setProperty("--theme-bg", next.background);
    root.style.setProperty("--theme-panel", next.surface);
    root.style.setProperty("--theme-text", next.text);
    root.style.setProperty("--theme-muted", `color-mix(in srgb, ${next.text} 68%, ${next.background})`);
    root.style.setProperty("--theme-accent", next.accent);
    root.style.setProperty("--theme-accent-contrast", readableText(next.accent));
    root.style.setProperty("--theme-line", next.accent + "55");
    root.style.setProperty("--bg", next.background);
    root.style.setProperty("--panel", next.surface);
    root.style.setProperty("--text", next.text);
    root.style.setProperty("--muted", `color-mix(in srgb, ${next.text} 68%, ${next.background})`);
    root.style.setProperty("--line", next.accent + "55");
    root.style.colorScheme = readableText(next.background) === "#ffffff" ? "dark" : "light";
  }
  function updateBackgroundGradient(next: BackgroundGradient, source: Element | null = null) {
    animateStyleChange(source, () => {
      remember(); setBackgroundGradient(next);
      window.localStorage.setItem("ralpha-background-gradient", JSON.stringify(next));
      applyBackgroundGradient(next, palette.background);
    });
  }
  function selectStyleSection(section: StyleSection) {
    setActiveSection(section);
    const scrollContent = document.querySelector<HTMLElement>(".theme-picker-scroll-content");
    if (scrollContent) scrollContent.scrollTop = 0;
    const panel = document.querySelector<HTMLElement>(".theme-picker-panel");
    if (panel) panel.scrollTop = 0;
  }

  function chooseTheme(next: ThemeId, source: Element | null = null) {
    animateStyleChange(source, () => {
      remember(); setTheme(next); setCustomMode(false);
      document.documentElement.dataset.customTheme = "off";
      setBackgroundGradient(defaultGradient);
      window.localStorage.removeItem("ralpha-background-gradient");
      document.documentElement.dataset.theme = next;
      ["--theme-bg", "--theme-panel", "--theme-text", "--theme-muted", "--theme-line", "--theme-accent", "--theme-accent-contrast", "--bg", "--panel", "--text", "--muted", "--line"].forEach((key) => document.documentElement.style.removeProperty(key));
      window.localStorage.setItem("ralpha-theme", next);
      window.localStorage.removeItem("ralpha-custom-palette");
    });
  }
  function updateColour(key: ColourKey, value: string, source: Element | null = null) {
    animateStyleChange(source, () => {
      remember(); const next = { ...palette, [key]: value };
      setPalette(next); setCustomMode(true); applyPalette(next);
      window.localStorage.setItem("ralpha-custom-palette", JSON.stringify(next));
    });
  }
  function changeRgb(channel: number, value: number, source: Element | null = null) {
    const rgb = hexToRgb(palette[activeColour]);
    rgb[channel] = value;
    updateColour(activeColour, rgbToHex(rgb), source);
  }
  function savePalette() {
    const next = [...savedPalettes.filter((item) => item.name !== themeName.trim()), { name: themeName.trim() || "My custom theme", palette }];
    setSavedPalettes(next);
    window.localStorage.setItem("ralpha-saved-palettes", JSON.stringify(next));
    window.localStorage.setItem("ralpha-custom-palette", JSON.stringify(palette));
    setCustomMode(true);
  }
  function loadPalette(next: CustomPalette, source: Element | null = null) {
    animateStyleChange(source, () => {
      setPalette(next); setCustomMode(true); applyPalette(next);
      applyBackgroundGradient(backgroundGradient, next.background);
      window.localStorage.setItem("ralpha-custom-palette", JSON.stringify(next));
    });
  }
  function resetPalette(source: Element | null = null) {
    loadPalette(defaultPalette, source);
  }
  function chooseMotion(next: MotionMode, source: Element | null = null) {
    animateStyleChange(source, () => {
      remember(); setMotionMode(next);
      document.documentElement.dataset.motion = next;
      window.localStorage.setItem("ralpha-motion-mode", next);
      window.dispatchEvent(new CustomEvent<MotionMode>("ralpha-motion-change", { detail: next }));
    });
  }
  function chooseEffect(next: EffectMode, source: Element | null = null) {
    animateStyleChange(source, () => {
      remember(); setEffectMode(next);
      window.localStorage.setItem("ralpha-page-effect", next);
      window.dispatchEvent(new CustomEvent<EffectMode>("ralpha-effect-change", { detail: next }));
    });
  }
  function updateEffectAppearance(next: { colour?: string; gradient?: boolean; gradientEnd?: string; size?: number }, source: Element | null = null) {
    animateStyleChange(source, () => {
      remember();
      const colour = next.colour ?? effectColour;
      const gradient = next.gradient ?? effectGradient;
      const gradientEnd = next.gradientEnd ?? effectGradientEnd;
      const size = next.size ?? effectSize;
      setEffectColour(colour); setEffectGradient(gradient); setEffectGradientEnd(gradientEnd); setEffectSize(size);
      window.localStorage.setItem("ralpha-effect-colour", colour);
      window.localStorage.setItem("ralpha-effect-gradient", gradient ? "on" : "off");
      window.localStorage.setItem("ralpha-effect-gradient-end", gradientEnd);
      window.localStorage.setItem("ralpha-effect-size", String(size));
      window.dispatchEvent(new CustomEvent("ralpha-effect-settings-change", { detail: { colour, gradient, gradientEnd, size } }));
    });
  }
  function toggleDepth(source: Element | null = null) {
    animateStyleChange(source, () => {
      remember(); const next = !depth; setDepth(next);
      document.documentElement.dataset.depth = next ? "on" : "off";
      window.localStorage.setItem("ralpha-3d", next ? "on" : "off");
    });
  }
  function updateGlobe(next: GlobeSettings, source: Element | null = null) {
    animateStyleChange(source, () => {
      remember(); setGlobe(next);
      window.localStorage.setItem("ralpha-globe-settings", JSON.stringify(next));
      window.dispatchEvent(new CustomEvent("ralpha-globe-settings-change", { detail: next }));
    });
  }
  function chooseGlass(source: Element | null = null) {
    animateStyleChange(source, () => {
      setGlassMode("liquid");
      document.documentElement.dataset.glass = "liquid";
      window.localStorage.setItem("ralpha-glass", "liquid");
    });
  }
  function chooseFont(next: FontId, source: Element | null = null) {
    animateStyleChange(source, () => {
      remember(); setFont(next); document.documentElement.dataset.font = next;
      document.documentElement.dataset.fontFlow = "on";
      window.localStorage.setItem("ralpha-font", next);
      window.setTimeout(() => { delete document.documentElement.dataset.fontFlow; }, 1600);
    });
  }
  const rgb = hexToRgb(palette[activeColour]);

  return (
    <div className={controlsVisible || open ? "theme-picker controls-visible" : "theme-picker"} data-controls-visible={controlsVisible || open} data-controls-ready={controlsReady}>
      <button className={depth ? "global-depth-toggle active" : "global-depth-toggle"} type="button" aria-label="Toggle 3D effects" aria-pressed={depth} onClick={(event) => toggleDepth(event.currentTarget)}>
        <Box size={15} /> <span>3D</span>
      </button>
      <button className="global-theme theme-picker-trigger" type="button" aria-label="Open R-Alpha Style Studio" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((value) => !value)}>
        <Palette size={16} /> <span>Style</span><small className="theme-trigger-subtitle">STUDIO</small>
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <>
        <div className="theme-picker-panel theme-editor-panel" role="dialog" aria-modal="false" aria-label="Website appearance settings">
          <div className="theme-picker-heading"><div className="theme-picker-heading-copy"><small className="theme-picker-kicker">R-ALPHA / EXPERIENCE CONTROLS</small><span>Style Studio</span><small className="theme-picker-heading-description">Shape the visual language, motion, glass and pointer response of this experience.</small></div><div className="theme-picker-heading-tools"><span className="theme-picker-live">LIVE PREVIEW</span><div className="theme-history-actions"><button type="button" onClick={(event) => undo(event.currentTarget)} disabled={!history.length} aria-label="Undo last style change"><Undo2 size={14}/> Undo</button><button type="button" onClick={(event) => redo(event.currentTarget)} disabled={!future.length} aria-label="Redo last style change"><Redo2 size={14}/> Redo</button></div></div></div>
          <div className="theme-picker-scroll-content">
          <nav className="theme-section-index" aria-label="Style Studio sections">
            {styleSections.map((item) => <button key={item.id} type="button" className={activeSection === item.id ? "active" : ""} aria-current={activeSection === item.id ? "page" : undefined} onClick={() => selectStyleSection(item.id)}><span>{item.number}</span><b>{item.label}</b></button>)}
          </nav>
          <div className="theme-section-guide" aria-live="polite">
            <span className="theme-section-guide-kicker">{styleSections.find((item) => item.id === activeSection)?.number} / SECTION GUIDE</span>
            <p>{styleSectionGuides[activeSection].description}</p>
            <small>{styleSectionGuides[activeSection].count}</small>
          </div>
          {activeSection === "themes" && <>
          <section className="theme-picker-section" aria-labelledby="theme-picker-colours">
            <div className="theme-picker-section-title" id="theme-picker-colours">Colour themes</div>
            <div className="theme-picker-grid">
              {themes.map((item) => (
                <button key={item.id} type="button" className={!customMode && theme === item.id ? "theme-option selected" : "theme-option"} aria-label={item.label} title={item.label} aria-pressed={!customMode && theme === item.id} onClick={(event) => chooseTheme(item.id, event.currentTarget)}>
                  <span className="theme-option-circle" aria-hidden="true"><span style={{ background: `conic-gradient(${item.colors[0]} 0 50%, ${item.colors[1]} 50% 100%)` }} /></span>
                  <span className="theme-option-label">{item.label}</span>
                  {("premium" in item && item.premium) ? <small className="theme-premium-tag">PREMIUM</small> : <small className="theme-category-tag">STANDARD</small>}
                  {!customMode && theme === item.id && <Check className="theme-option-check" size={13} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </section>

          <section className="theme-customizer" aria-label="Custom RGB colour theme builder">
            <div className="theme-customizer-heading"><div><strong>Create a custom palette</strong><small>Edit background, surfaces, text and accent colours</small></div><span className="theme-custom-preview" style={{ background: `linear-gradient(135deg, ${palette.background}, ${palette.accent})` }} /></div>
            <div className="theme-colour-roles">
              {colourLabels.map((item) => <button key={item.id} type="button" className={activeColour === item.id ? "theme-colour-role active" : "theme-colour-role"} onClick={() => setActiveColour(item.id)}><span style={{ background: palette[item.id] }} />{item.label}</button>)}
            </div>
            <label className="theme-colour-spectrum-label">Colour spectrum</label>
            <div className="theme-native-picker-wrap">
              <input className="theme-native-colour" aria-label={`${activeColour} colour spectrum picker`} type="color" value={palette[activeColour]} onChange={(event) => updateColour(activeColour, event.target.value, event.currentTarget)} />
              <span>Tap the colour field to open the full colour spectrum</span>
            </div>
            <label className="theme-hex-label" htmlFor="theme-hex-value">HEX colour</label>
            <div className="theme-hex-row"><input id="theme-hex-value" value={palette[activeColour]} maxLength={7} onChange={(event) => { const value = event.target.value; if (/^#[0-9a-fA-F]{6}$/.test(value)) updateColour(activeColour, value, event.currentTarget); }} /><span className="theme-rgb-readout">RGB {rgb.join(" / ")}</span></div>
            <div className="theme-rgb-controls">
              {(["R", "G", "B"] as const).map((channel, index) => <label key={channel}><span>{channel}<b>{rgb[index]}</b></span><input aria-label={`${channel} value`} type="range" min="0" max="255" value={rgb[index]} onChange={(event) => changeRgb(index, Number(event.target.value), event.currentTarget)} /></label>)}
            </div>
            <div className="theme-gradient-editor">
              <div className="theme-gradient-heading"><strong>Background gradient</strong><label><input type="checkbox" checked={backgroundGradient.enabled} onChange={(event) => updateBackgroundGradient({ ...backgroundGradient, enabled: event.target.checked }, event.currentTarget)} /> Enable gradient</label></div>
              <div className="theme-gradient-controls">
                <label>Start <input type="color" value={backgroundGradient.start} onChange={(event) => updateBackgroundGradient({ ...backgroundGradient, start: event.target.value }, event.currentTarget)} /></label>
                <label>End <input type="color" value={backgroundGradient.end} onChange={(event) => updateBackgroundGradient({ ...backgroundGradient, end: event.target.value }, event.currentTarget)} /></label>
                <label className="theme-gradient-angle">Angle <b>{backgroundGradient.angle}°</b><input type="range" min="0" max="360" step="5" value={backgroundGradient.angle} onChange={(event) => updateBackgroundGradient({ ...backgroundGradient, angle: Number(event.target.value) }, event.currentTarget)} /></label>
              </div>
              <div className="theme-gradient-preview" style={{ background: `linear-gradient(${backgroundGradient.angle}deg, ${backgroundGradient.start}, ${backgroundGradient.end})` }}>Gradient preview</div>
              <div className="theme-live-page-status"><span className="theme-live-dot" /> LIVE PAGE PREVIEW <small>Changes are applied directly to the page behind this editor.</small></div>
              <div className="theme-gradient-live-preview" data-preview={previewMode} data-effect={effectMode} data-glass={glassMode} style={{ background: `linear-gradient(${backgroundGradient.angle}deg, ${backgroundGradient.start}, ${backgroundGradient.end})`, color: effectColour, fontSize: `${effectSize / 100}rem` }}>
                <span className="gradient-preview-particle particle-one" aria-hidden="true" />
                <span className="gradient-preview-particle particle-two" aria-hidden="true" />
                <span className="gradient-preview-particle particle-three" aria-hidden="true" />
                <span className="gradient-preview-particle particle-four" aria-hidden="true" />
                <span className="gradient-preview-particle particle-five" aria-hidden="true" />
                <span className="gradient-preview-ring" aria-hidden="true" />
                <div className="gradient-preview-glass-card">
                  <small>LIVE EFFECT PREVIEW</small>
                  <strong>{effectModes.find((item) => item.value === effectMode)?.label} · {glassMode === "liquid" ? "Liquid Glass" : glassMode === "glass" ? "Crystal Glass" : glassMode === "frosted" ? "Frosted Glass" : "No Glass"}</strong>
                  <span>Gradient, glass surface and effect colour</span>
                </div>
              </div>
            </div>
            <div className="theme-custom-preview-card" style={{ background: backgroundGradient.enabled ? `linear-gradient(${backgroundGradient.angle}deg, ${backgroundGradient.start}, ${backgroundGradient.end})` : palette.background, color: palette.text, borderColor: palette.accent }}><strong>Live theme preview</strong><span>Text and surface preview</span><button type="button" style={{ background: palette.accent, color: readableText(palette.accent) }}>Accent button</button></div>
            <div className="theme-save-row"><input aria-label="Custom theme name" value={themeName} onChange={(event) => setThemeName(event.target.value)} maxLength={28} /><button type="button" onClick={savePalette}><Save size={13} /> Save</button><button type="button" title="Reset custom colours" onClick={(event) => resetPalette(event.currentTarget)}><RotateCcw size={13} /></button></div>
            <div className="theme-transfer-row"><button type="button" onClick={exportTheme}><Download size={14}/> Export theme</button><label><Upload size={14}/> Import theme<input type="file" accept="application/json,.json" onChange={importTheme}/></label></div>{importMessage && <p className="theme-transfer-message" role="status">{importMessage}</p>}
            {savedPalettes.length > 0 && <div className="theme-saved-list"><small>Saved custom themes</small>{savedPalettes.map((item) => <button key={item.name} type="button" onClick={(event) => { setThemeName(item.name); loadPalette(item.palette, event.currentTarget); }}><span style={{ background: `linear-gradient(135deg, ${item.palette.background}, ${item.palette.accent})` }} />{item.name}</button>)}</div>}
          </section>

          </>}
          {activeSection === "effects" && <section className="theme-picker-section theme-effects-section" aria-labelledby="theme-picker-effects">
            <div className="theme-picker-section-title" id="theme-picker-effects"><Sparkles size={15} /> Interaction effects</div>
            <div className="theme-effect-card">
              <div className="theme-effect-icon"><WandSparkles size={20} /></div>
              <div className="theme-effect-copy"><strong>Active effect</strong><small>{effectModes.find((item) => item.value === effectMode)?.detail}</small></div>
              <span className="theme-effect-live">LIVE</span>
            </div>
            <label className="theme-effect-label" htmlFor="ralpha-effect-select">Choose an effect</label>
            <div className="theme-select-wrap">
              <select id="ralpha-effect-select" className="theme-picker-font-select theme-effect-select" value={effectMode} onChange={(event) => chooseEffect(event.target.value as EffectMode, event.currentTarget)}>
                {effectModes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
              <span className="theme-select-chevron" aria-hidden="true">⌄</span>
            </div>
            <p className="theme-effect-hint">Particles provide optional pointer, click and touch feedback. They are decorative only; reduced-motion preferences are respected.</p>
            <div className="theme-effect-appearance">
              <div className="theme-effect-colour-control"><span>Particle colour</span><div className="theme-effect-colour-input"><button type="button" className={!effectGradient ? "active" : ""} aria-pressed={!effectGradient} onClick={(event) => updateEffectAppearance({ gradient: false }, event.currentTarget)}>Solid</button><button type="button" className={effectGradient ? "active" : ""} aria-pressed={effectGradient} onClick={(event) => updateEffectAppearance({ gradient: true }, event.currentTarget)}>Gradient</button></div></div>
              <div className="theme-effect-colour-pickers"><label htmlFor="ralpha-effect-colour"> {effectGradient ? "Start colour" : "Colour"} <input id="ralpha-effect-colour" type="color" value={effectColour} onChange={(event) => updateEffectAppearance({ colour: event.target.value }, event.currentTarget)} /></label>{effectGradient && <label htmlFor="ralpha-effect-gradient-end">End colour <input id="ralpha-effect-gradient-end" type="color" value={effectGradientEnd} onChange={(event) => updateEffectAppearance({ gradientEnd: event.target.value }, event.currentTarget)} /></label>}</div>
              <label className="theme-effect-size-control" htmlFor="ralpha-effect-size"><span>Particle size <b>{effectSize}%</b></span><input id="ralpha-effect-size" type="range" min="50" max="200" step="10" value={effectSize} onChange={(event) => updateEffectAppearance({ size: Number(event.target.value) }, event.currentTarget)} /></label>
            </div>
          </section>}


          {activeSection === "motion" && <section className="theme-picker-section theme-motion-section" aria-labelledby="theme-picker-motion">
            <div className="theme-picker-section-title" id="theme-picker-motion"><WandSparkles size={15}/> Motion & interaction library <span className="theme-effect-live">37 PRESETS + OFF</span></div>
            <p className="theme-effect-hint">Choose a preset to see its sample animation above. The selected treatment is applied only to compatible page elements; not every page supports every motion pattern.</p>
            <Link className="motion-lab-open-link" href="/motion-lab">Open Motion Lab · 37 original previews <span aria-hidden="true">↗</span></Link>
            <div className="motion-preview-panel" data-motion-preview={motionMode} aria-live="polite">
              <div className="motion-preview-panel-head"><span>LIVE PREVIEW</span><strong>{motionModes.find((item) => item.value === motionMode)?.label}</strong></div>
              <div className="motion-preview-stage" data-motion-preview={motionMode}><span className="motion-preview-orb"/><span className="motion-preview-line"/><span className="motion-preview-card"><i/><i/><i/></span></div>
              <small className="motion-preview-responsive"><span className="motion-preview-brand">R</span> R-ALPHA · RESPONSIVE PREVIEW</small>
            </div>
            <div className="motion-style-grid">
              {motionModes.map((item) => <button key={item.value} type="button" className={motionMode === item.value ? "motion-style-option active" : "motion-style-option"} aria-pressed={motionMode === item.value} onClick={(event) => chooseMotion(item.value, event.currentTarget)}>
                <span className="motion-style-demo" data-motion-preview={item.value} aria-hidden="true"><i/><b/><em/><span className="motion-style-mark">R</span></span>
                <span className="motion-style-name">{item.label}</span>
                {motionMode === item.value && <Check size={13} className="motion-style-check" aria-label="Selected"/>}
              </button>)}
            </div>
            <p className="theme-effect-hint">Pinned scenes, horizontal storytelling and content-aware counters need matching page sections. Your reduced-motion preference takes priority over these presets.</p>
          </section>}
          {activeSection === "elements" && <section className="theme-picker-section theme-element-section" aria-labelledby="theme-picker-elements">
            <div className="theme-picker-section-title" id="theme-picker-elements"><Box size={14}/> Element-level design controls</div>
            <p className="theme-effect-hint">Choose which element group receives the controls below.</p>
            <label className="theme-range-control"><span>Apply settings to</span><select aria-label="Element group to customise" value={elementStyle.target} onChange={(event) => updateElementStyle({ ...elementStyle, target: event.target.value as ElementStyle["target"] }, event.currentTarget)}><option value="all">All supported elements</option><option value="cards">Cards & panels</option><option value="buttons">Buttons & actions</option><option value="headings">Headings</option><option value="navigation">Navigation</option></select></label>
            <label className="theme-range-control"><span>Card corner radius <b>{elementStyle.cardRadius}px</b></span><input type="range" min="0" max="36" value={elementStyle.cardRadius} onChange={(event) => updateElementStyle({ ...elementStyle, cardRadius: Number(event.target.value) }, event.currentTarget)}/></label>
            <label className="theme-range-control"><span>Button corner radius <b>{elementStyle.buttonRadius}px</b></span><input type="range" min="0" max="30" value={elementStyle.buttonRadius} onChange={(event) => updateElementStyle({ ...elementStyle, buttonRadius: Number(event.target.value) }, event.currentTarget)}/></label>
            <label className="theme-range-control"><span>Shadow depth <b>{elementStyle.shadow}%</b></span><input type="range" min="0" max="100" step="5" value={elementStyle.shadow} onChange={(event) => updateElementStyle({ ...elementStyle, shadow: Number(event.target.value) }, event.currentTarget)}/></label>
            <label className="theme-range-control"><span>Heading scale <b>{elementStyle.headingScale}%</b></span><input type="range" min="80" max="120" step="5" value={elementStyle.headingScale} onChange={(event) => updateElementStyle({ ...elementStyle, headingScale: Number(event.target.value) }, event.currentTarget)}/></label>
          </section>}
          {activeSection === "cursor" && <section className="theme-picker-section" aria-labelledby="theme-picker-cursor">
            <div className="theme-picker-section-title" id="theme-picker-cursor">Cursor Studio</div>
            <p className="theme-effect-hint">Choose a pointer style for mouse and trackpad. Touch devices retain native gestures and controls; system default removes the custom pointer.</p>
            <label className="theme-range-control"><span>Cursor design</span><select value={cursorStyle} onChange={(event) => { const value = event.target.value; animateStyleChange(event.currentTarget, () => { setCursorStyle(value); window.localStorage.setItem("ralpha-cursor-style", value); document.documentElement.dataset.cursor = value; window.dispatchEvent(new CustomEvent("ralpha-cursor-change", { detail: value })); }); }}>
              <option value="system">System default</option><option value="infinity">Infinity</option><option value="dot">Dot</option><option value="ring">Ring</option><option value="glow">Glow</option><option value="magnetic">Magnetic halo</option><option value="crosshair">Crosshair</option><option value="trail">Soft trail</option>
            </select></label>
          </section>}
          {activeSection === "accessibility" && <section className="theme-picker-section theme-accessibility-section" aria-labelledby="theme-picker-accessibility">
            <div className="theme-picker-section-title" id="theme-picker-accessibility">Accessibility</div>
            <label className="theme-contrast-toggle"><input type="checkbox" checked={highContrast} onChange={toggleContrast}/> High contrast mode</label>
            <p className="theme-effect-hint">High contrast improves separation across supported interface surfaces. Operating-system reduced motion remains active and cannot be overridden here.</p>
          </section>}
          {activeSection === "globe" && <section className="theme-picker-section theme-globe-section" aria-labelledby="theme-picker-globe">
            <div className="theme-picker-section-title" id="theme-picker-globe"><Box size={15}/> 3D Globe Studio</div>
            <p className="theme-effect-hint">Tune the home-page 3D globe style, scale, orbit, particles and pointer response. Changes apply live and are saved on this device.</p>
            <label className="theme-range-control"><span>Globe style</span><select value={globe.style} onChange={(event) => updateGlobe({ ...globe, style: event.target.value as GlobeStyle }, event.currentTarget)}>{globeStyles.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
            <p className="theme-effect-hint">{globeStyles.find((item) => item.value === globe.style)?.detail}</p>
            <label className="theme-range-control"><span>Animation speed <b>{globe.speed}%</b></span><input type="range" min="25" max="250" step="5" value={globe.speed} onChange={(event) => updateGlobe({ ...globe, speed: Number(event.target.value) }, event.currentTarget)}/></label>
            <label className="theme-range-control"><span>Globe size <b>{globe.scale}%</b></span><input type="range" min="70" max="140" step="5" value={globe.scale} onChange={(event) => updateGlobe({ ...globe, scale: Number(event.target.value) }, event.currentTarget)}/></label>
            <label className="theme-range-control"><span>Orbit speed <b>{globe.orbit}%</b></span><input type="range" min="0" max="250" step="5" value={globe.orbit} onChange={(event) => updateGlobe({ ...globe, orbit: Number(event.target.value) }, event.currentTarget)}/></label>
            <div className="theme-globe-toggles">
              <label><input type="checkbox" checked={globe.gravity} onChange={(event) => updateGlobe({ ...globe, gravity: event.target.checked }, event.currentTarget)}/> Gravity motion</label>
              <label><input type="checkbox" checked={globe.particles} onChange={(event) => updateGlobe({ ...globe, particles: event.target.checked }, event.currentTarget)}/> Ambient particles</label>
              <label><input type="checkbox" checked={globe.pointer} onChange={(event) => updateGlobe({ ...globe, pointer: event.target.checked }, event.currentTarget)}/> Pointer interaction</label>
            </div>
            <button className="theme-globe-reset" type="button" onClick={(event) => updateGlobe(defaultGlobeSettings, event.currentTarget)}>Reset globe settings</button>
          </section>}
          {activeSection === "glass" && <section className="theme-picker-section theme-glass-section" aria-labelledby="theme-picker-glass">
            <label className="theme-picker-section-title" id="theme-picker-glass" htmlFor="ralpha-glass-select"><WandSparkles size={14} /> Glassmorphism</label>
            <select id="ralpha-glass-select" className="theme-picker-font-select" value={glassMode} onChange={(event) => chooseGlass(event.currentTarget)}>
              <option value="liquid">Liquid glass · Always on</option>
            </select>
            <p className="theme-effect-hint">Liquid glass is the permanent site-wide surface treatment for supported navigation, cards and panels.</p>
          </section>}
          {activeSection === "typography" && <section className="theme-picker-section theme-picker-font-section" aria-labelledby="theme-picker-font">
            <label className="theme-picker-section-title" id="theme-picker-font" htmlFor="ralpha-font-select"><Type size={14} /> Typeface</label>
            <select id="ralpha-font-select" className="theme-picker-font-select" value={font} onChange={(event) => chooseFont(event.target.value as FontId, event.currentTarget)}>
              {fonts.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
            <p className="theme-effect-hint">39 typefaces are available, including modern geometric, editorial serif, humanist and developer-focused monospace families. The selected family is stored locally on this device.</p>
          </section>}
          </div>
          <footer className="theme-picker-footer"><button className="theme-picker-done" type="button" onClick={() => setOpen(false)}>Done</button></footer>
        </div>
        </>,
        document.body
      )}
    </div>
  );
}
