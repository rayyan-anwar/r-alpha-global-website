"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Box, Check, Palette, Type, RotateCcw, Save, Sparkles, WandSparkles } from "lucide-react";

const themes = [
  { id: "midnight", label: "Midnight", colors: ["#080d18", "#c8a96a"] },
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
] as const;

type ThemeId = (typeof themes)[number]["id"];
type FontId = "dm-sans" | "manrope" | "system" | "serif" | "mono" | "arial" | "trebuchet" | "verdana" | "garamond" | "palatino" | "rounded" | "georgia";
type GlassMode = "off" | "frosted" | "glass" | "liquid";
type ColourKey = "background" | "surface" | "text" | "accent";
type CustomPalette = Record<ColourKey, string>;
type BackgroundGradient = { enabled: boolean; start: string; end: string; angle: number };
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
  background: "#080d18", surface: "#18263a", text: "#eef3fb", accent: "#c8a96a",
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

function applyBackgroundGradient(gradient: BackgroundGradient, baseBackground: string) {
  const value = gradient.enabled ? `linear-gradient(${gradient.angle}deg, ${gradient.start}, ${gradient.end})` : baseBackground;
  document.documentElement.style.setProperty("--theme-bg", value);
  document.documentElement.style.setProperty("--bg", value);
}

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>("midnight");
  const [open, setOpen] = useState(false);
  const [depth, setDepth] = useState(false);
  const [font, setFont] = useState<FontId>("dm-sans");
  const [glassMode, setGlassMode] = useState<GlassMode>("liquid");
  const [customMode, setCustomMode] = useState(false);
  const [palette, setPalette] = useState<CustomPalette>(defaultPalette);
  const [activeColour, setActiveColour] = useState<ColourKey>("accent");
  const [backgroundGradient, setBackgroundGradient] = useState<BackgroundGradient>(defaultGradient);
  const [themeName, setThemeName] = useState("My custom theme");
  const [savedPalettes, setSavedPalettes] = useState<{ name: string; palette: CustomPalette }[]>([]);
  const [effectMode, setEffectMode] = useState<EffectMode>("sparkle");
  const [effectColour, setEffectColour] = useState("#c8a96a");
  const [effectSize, setEffectSize] = useState(100);

  useEffect(() => {
    const saved = window.localStorage.getItem("ralpha-theme") as ThemeId | null;
    const initial = themes.some((item) => item.id === saved) ? saved! : "midnight";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
    const savedFont = window.localStorage.getItem("ralpha-font") as FontId | null;
    const initialFont = fonts.some((item) => item.id === savedFont) ? savedFont! : "dm-sans";
    setFont(initialFont);
    document.documentElement.dataset.font = initialFont;
    const savedGlass = window.localStorage.getItem("ralpha-glass") as GlassMode | null;
    const initialGlass: GlassMode = ["off", "frosted", "glass", "liquid"].includes(savedGlass || "") ? savedGlass! : "liquid";
    setGlassMode(initialGlass);
    document.documentElement.dataset.glass = initialGlass;
    const savedEffect = window.localStorage.getItem("ralpha-page-effect") as EffectMode | null;
    if (effectModes.some((item) => item.value === savedEffect)) setEffectMode(savedEffect!);
    const savedEffectColour = window.localStorage.getItem("ralpha-effect-colour");
    if (savedEffectColour && /^#[0-9a-fA-F]{6}$/.test(savedEffectColour)) setEffectColour(savedEffectColour);
    const savedEffectSize = Number(window.localStorage.getItem("ralpha-effect-size"));
    if (Number.isFinite(savedEffectSize) && savedEffectSize >= 50 && savedEffectSize <= 250) setEffectSize(savedEffectSize);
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
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) { if (event.key === "Escape") setOpen(false); }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function applyPalette(next: CustomPalette) {
    const root = document.documentElement;
    root.dataset.customTheme = "on";
    root.style.setProperty("--theme-bg", next.background);
    root.style.setProperty("--theme-panel", next.surface);
    root.style.setProperty("--theme-text", next.text);
    root.style.setProperty("--theme-muted", next.text);
    root.style.setProperty("--theme-accent", next.accent);
    root.style.setProperty("--theme-accent-contrast", readableText(next.accent));
    root.style.setProperty("--theme-line", next.accent + "55");
    root.style.setProperty("--bg", next.background);
    root.style.setProperty("--panel", next.surface);
    root.style.setProperty("--text", next.text);
    root.style.setProperty("--muted", next.text);
    root.style.setProperty("--line", next.accent + "55");
    root.style.colorScheme = readableText(next.background) === "#ffffff" ? "dark" : "light";
  }
  function updateBackgroundGradient(next: BackgroundGradient) {
    setBackgroundGradient(next);
    window.localStorage.setItem("ralpha-background-gradient", JSON.stringify(next));
    applyBackgroundGradient(next, palette.background);
  }
  function chooseTheme(next: ThemeId) {
    setTheme(next); setCustomMode(false);
    document.documentElement.dataset.customTheme = "off";
    setBackgroundGradient(defaultGradient);
    window.localStorage.removeItem("ralpha-background-gradient");
    document.documentElement.dataset.theme = next;
    ["--theme-bg", "--theme-panel", "--theme-text", "--theme-muted", "--theme-line", "--theme-accent", "--theme-accent-contrast", "--bg", "--panel", "--text", "--muted", "--line"].forEach((key) => document.documentElement.style.removeProperty(key));
    window.localStorage.setItem("ralpha-theme", next);
    window.localStorage.removeItem("ralpha-custom-palette");
  }
  function updateColour(key: ColourKey, value: string) {
    const next = { ...palette, [key]: value };
    setPalette(next); setCustomMode(true); applyPalette(next);
    window.localStorage.setItem("ralpha-custom-palette", JSON.stringify(next));
  }
  function changeRgb(channel: number, value: number) {
    const rgb = hexToRgb(palette[activeColour]);
    rgb[channel] = value;
    updateColour(activeColour, rgbToHex(rgb));
  }
  function savePalette() {
    const next = [...savedPalettes.filter((item) => item.name !== themeName.trim()), { name: themeName.trim() || "My custom theme", palette }];
    setSavedPalettes(next);
    window.localStorage.setItem("ralpha-saved-palettes", JSON.stringify(next));
    window.localStorage.setItem("ralpha-custom-palette", JSON.stringify(palette));
    setCustomMode(true);
  }
  function loadPalette(next: CustomPalette) {
    setPalette(next); setCustomMode(true); applyPalette(next);
    applyBackgroundGradient(backgroundGradient, next.background);
    window.localStorage.setItem("ralpha-custom-palette", JSON.stringify(next));
  }
  function resetPalette() {
    setPalette(defaultPalette); loadPalette(defaultPalette);
  }
  function chooseEffect(next: EffectMode) {
    setEffectMode(next);
    window.localStorage.setItem("ralpha-page-effect", next);
    window.dispatchEvent(new CustomEvent<EffectMode>("ralpha-effect-change", { detail: next }));
  }
  function updateEffectAppearance(nextColour: string, nextSize: number) {
    setEffectColour(nextColour); setEffectSize(nextSize);
    window.localStorage.setItem("ralpha-effect-colour", nextColour);
    window.localStorage.setItem("ralpha-effect-size", String(nextSize));
    window.dispatchEvent(new CustomEvent("ralpha-effect-settings-change", { detail: { colour: nextColour, size: nextSize } }));
  }
  function toggleDepth() {
    const next = !depth; setDepth(next);
    document.documentElement.dataset.depth = next ? "on" : "off";
    window.localStorage.setItem("ralpha-3d", next ? "on" : "off");
  }
  function chooseGlass(next: GlassMode) {
    setGlassMode(next);
    document.documentElement.dataset.glass = next;
    window.localStorage.setItem("ralpha-glass", next);
  }
  function chooseFont(next: FontId) {
    setFont(next); document.documentElement.dataset.font = next;
    window.localStorage.setItem("ralpha-font", next);
  }
  const rgb = hexToRgb(palette[activeColour]);

  return (
    <div className="theme-picker">
      <button className={depth ? "global-depth-toggle active" : "global-depth-toggle"} type="button" aria-label="Toggle 3D effects" aria-pressed={depth} onClick={toggleDepth}>
        <Box size={15} /> <span>3D</span>
      </button>
      <button className="global-theme theme-picker-trigger" type="button" aria-label="Choose website style" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen((value) => !value)}>
        <Palette size={15} /> <span>Style</span>
      </button>
      {open && typeof document !== "undefined" && createPortal(
        <>
        <button className="theme-editor-backdrop" type="button" aria-label="Close appearance settings" onClick={() => setOpen(false)} />
        <div className="theme-picker-panel theme-editor-panel" role="dialog" aria-modal="true" aria-label="Website appearance settings">
          <div className="theme-picker-heading"><span>Appearance settings</span><small>Presets or build your own colour theme</small></div>
          <section className="theme-picker-section" aria-labelledby="theme-picker-colours">
            <div className="theme-picker-section-title" id="theme-picker-colours">Preset themes</div>
            <div className="theme-picker-grid">
              {themes.map((item) => (
                <button key={item.id} type="button" className={!customMode && theme === item.id ? "theme-option selected" : "theme-option"} aria-label={item.label} title={item.label} aria-pressed={!customMode && theme === item.id} onClick={() => chooseTheme(item.id)}>
                  <span className="theme-option-circle" aria-hidden="true"><span style={{ background: `conic-gradient(${item.colors[0]} 0 50%, ${item.colors[1]} 50% 100%)` }} /></span>
                  <span className="theme-option-label">{item.label}</span>
                  {("premium" in item && item.premium) ? <small className="theme-premium-tag">PREMIUM</small> : <small className="theme-category-tag">STANDARD</small>}
                  {!customMode && theme === item.id && <Check className="theme-option-check" size={13} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </section>

          <section className="theme-customizer" aria-label="Custom RGB colour theme builder">
            <div className="theme-customizer-heading"><div><strong>Build your own theme</strong><small>Full RGB / HEX colour control</small></div><span className="theme-custom-preview" style={{ background: `linear-gradient(135deg, ${palette.background}, ${palette.accent})` }} /></div>
            <div className="theme-colour-roles">
              {colourLabels.map((item) => <button key={item.id} type="button" className={activeColour === item.id ? "theme-colour-role active" : "theme-colour-role"} onClick={() => setActiveColour(item.id)}><span style={{ background: palette[item.id] }} />{item.label}</button>)}
            </div>
            <label className="theme-colour-spectrum-label">Colour spectrum</label>
            <div className="theme-native-picker-wrap">
              <input className="theme-native-colour" aria-label={`${activeColour} colour spectrum picker`} type="color" value={palette[activeColour]} onChange={(event) => updateColour(activeColour, event.target.value)} />
              <span>Tap the colour field to open the full colour spectrum</span>
            </div>
            <label className="theme-hex-label" htmlFor="theme-hex-value">HEX colour</label>
            <div className="theme-hex-row"><input id="theme-hex-value" value={palette[activeColour]} maxLength={7} onChange={(event) => { const value = event.target.value; if (/^#[0-9a-fA-F]{6}$/.test(value)) updateColour(activeColour, value); }} /><span className="theme-rgb-readout">RGB {rgb.join(" / ")}</span></div>
            <div className="theme-rgb-controls">
              {(["R", "G", "B"] as const).map((channel, index) => <label key={channel}><span>{channel}<b>{rgb[index]}</b></span><input aria-label={`${channel} value`} type="range" min="0" max="255" value={rgb[index]} onChange={(event) => changeRgb(index, Number(event.target.value))} /></label>)}
            </div>
            <div className="theme-gradient-editor">
              <div className="theme-gradient-heading"><strong>Background gradient</strong><label><input type="checkbox" checked={backgroundGradient.enabled} onChange={(event) => updateBackgroundGradient({ ...backgroundGradient, enabled: event.target.checked })} /> Enable gradient</label></div>
              <div className="theme-gradient-controls">
                <label>Start <input type="color" value={backgroundGradient.start} onChange={(event) => updateBackgroundGradient({ ...backgroundGradient, start: event.target.value })} /></label>
                <label>End <input type="color" value={backgroundGradient.end} onChange={(event) => updateBackgroundGradient({ ...backgroundGradient, end: event.target.value })} /></label>
                <label className="theme-gradient-angle">Angle <b>{backgroundGradient.angle}°</b><input type="range" min="0" max="360" step="5" value={backgroundGradient.angle} onChange={(event) => updateBackgroundGradient({ ...backgroundGradient, angle: Number(event.target.value) })} /></label>
              </div>
              <div className="theme-gradient-preview" style={{ background: `linear-gradient(${backgroundGradient.angle}deg, ${backgroundGradient.start}, ${backgroundGradient.end})` }}>Gradient preview</div>
              <div className="theme-gradient-live-preview" data-effect={effectMode} data-glass={glassMode} style={{ background: `linear-gradient(${backgroundGradient.angle}deg, ${backgroundGradient.start}, ${backgroundGradient.end})`, color: effectColour, fontSize: `${effectSize / 100}rem` }}>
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
            <div className="theme-save-row"><input aria-label="Custom theme name" value={themeName} onChange={(event) => setThemeName(event.target.value)} maxLength={28} /><button type="button" onClick={savePalette}><Save size={13} /> Save</button><button type="button" title="Reset custom colours" onClick={resetPalette}><RotateCcw size={13} /></button></div>
            {savedPalettes.length > 0 && <div className="theme-saved-list"><small>Saved custom themes</small>{savedPalettes.map((item) => <button key={item.name} type="button" onClick={() => { setThemeName(item.name); loadPalette(item.palette); }}><span style={{ background: `linear-gradient(135deg, ${item.palette.background}, ${item.palette.accent})` }} />{item.name}</button>)}</div>}
          </section>

          <section className="theme-picker-section theme-effects-section" aria-labelledby="theme-picker-effects">
            <div className="theme-picker-section-title" id="theme-picker-effects"><Sparkles size={15} /> Interaction effects</div>
            <div className="theme-effect-card">
              <div className="theme-effect-icon"><WandSparkles size={20} /></div>
              <div className="theme-effect-copy"><strong>Page motion</strong><small>{effectModes.find((item) => item.value === effectMode)?.detail}</small></div>
              <span className="theme-effect-live">LIVE</span>
            </div>
            <label className="theme-effect-label" htmlFor="ralpha-effect-select">Choose an effect</label>
            <div className="theme-select-wrap">
              <select id="ralpha-effect-select" className="theme-picker-font-select theme-effect-select" value={effectMode} onChange={(event) => chooseEffect(event.target.value as EffectMode)}>
                {effectModes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
              <span className="theme-select-chevron" aria-hidden="true">⌄</span>
            </div>
            <p className="theme-effect-hint">Effects respond to clicks and touch movement on the page. Reduced-motion settings are respected.</p>
            <div className="theme-effect-appearance">
              <label className="theme-effect-colour-control" htmlFor="ralpha-effect-colour"><span>Effect colour</span><span className="theme-effect-colour-input"><input id="ralpha-effect-colour" type="color" value={effectColour} onChange={(event) => updateEffectAppearance(event.target.value, effectSize)} /><code>{effectColour.toUpperCase()}</code></span></label>
              <label className="theme-effect-size-control" htmlFor="ralpha-effect-size"><span>Effect size <b>{effectSize}%</b></span><input id="ralpha-effect-size" type="range" min="50" max="250" step="10" value={effectSize} onChange={(event) => updateEffectAppearance(effectColour, Number(event.target.value))} /><small>50% small · 100% default · 250% large</small></label>
            </div>
          </section>

          <section className="theme-picker-section theme-glass-section" aria-labelledby="theme-picker-glass">\n            <label className="theme-picker-section-title" id="theme-picker-glass" htmlFor="ralpha-glass-select"><WandSparkles size={14} /> Glassmorphism</label>\n            <select id="ralpha-glass-select" className="theme-picker-font-select" value={glassMode} onChange={(event) => chooseGlass(event.target.value as GlassMode)}>\n              <option value="off">Off</option><option value="frosted">Frosted glass</option><option value="glass">Crystal glass</option><option value="liquid">Liquid glass</option>\n            </select>\n            <p className="theme-effect-hint">Controls the transparency, blur, reflective edges and depth of cards, panels and navigation.</p>\n          </section>\n          <section className="theme-picker-section theme-picker-font-section" aria-labelledby="theme-picker-font">
            <label className="theme-picker-section-title" id="theme-picker-font" htmlFor="ralpha-font-select"><Type size={14} /> Typography</label>
            <select id="ralpha-font-select" className="theme-picker-font-select" value={font} onChange={(event) => chooseFont(event.target.value as FontId)}>
              {fonts.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </section>
          <button className="theme-picker-done" type="button" onClick={() => setOpen(false)}>Done</button>
        </div>
        </>,
        document.body
      )}
    </div>
  );
}
