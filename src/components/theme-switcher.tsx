"use client";

import { useEffect, useState } from "react";
import { Box, Check, Palette, Type } from "lucide-react";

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

const fonts = [
  { id: "dm-sans", label: "DM Sans" },
  { id: "manrope", label: "Manrope" },
  { id: "system", label: "System Default" },
  { id: "serif", label: "Classic Serif" },
  { id: "mono", label: "Monospace" },
] as const;
type FontId = (typeof fonts)[number]["id"];

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>("midnight");
  const [open, setOpen] = useState(false);
  const [depth, setDepth] = useState(false);
  const [font, setFont] = useState<FontId>("dm-sans");

  useEffect(() => {
    const saved = window.localStorage.getItem("ralpha-theme") as ThemeId | null;
    const initial = themes.some((item) => item.id === saved) ? saved! : "midnight";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;

    const savedFont = window.localStorage.getItem("ralpha-font") as FontId | null;
    const initialFont = fonts.some((item) => item.id === savedFont) ? savedFont! : "dm-sans";
    setFont(initialFont);
    document.documentElement.dataset.font = initialFont;

    const savedDepth = window.localStorage.getItem("ralpha-3d") === "on";
    setDepth(savedDepth);
    document.documentElement.dataset.depth = savedDepth ? "on" : "off";
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function toggleDepth() {
    const next = !depth;
    setDepth(next);
    document.documentElement.dataset.depth = next ? "on" : "off";
    window.localStorage.setItem("ralpha-3d", next ? "on" : "off");
  }

  function chooseFont(next: FontId) {
    setFont(next);
    document.documentElement.dataset.font = next;
    window.localStorage.setItem("ralpha-font", next);
  }

  function chooseTheme(next: ThemeId) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("ralpha-theme", next);
  }

  return (
    <div className="theme-picker">
      <button className={depth ? "global-depth-toggle active" : "global-depth-toggle"} type="button" aria-label="Toggle 3D effects" aria-pressed={depth} onClick={toggleDepth}>
        <Box size={15} /> <span>3D</span>
      </button>
      <button
        className="global-theme theme-picker-trigger"
        type="button"
        aria-label="Choose website style"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
      >
        <Palette size={15} /> <span>Style</span>
      </button>
      {open && (
        <div className="theme-picker-panel" role="dialog" aria-label="Website appearance settings">
          <div className="theme-picker-heading">
            <span>Appearance settings</span>
            <small>Personalise your website</small>
          </div>

          <section className="theme-picker-section" aria-labelledby="theme-picker-colours">
            <div className="theme-picker-section-title" id="theme-picker-colours">Colour theme</div>
            <div className="theme-picker-grid">
              {themes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={theme === item.id ? "theme-option selected" : "theme-option"}
                  aria-label={item.label}
                  title={item.label}
                  aria-pressed={theme === item.id}
                  onClick={() => chooseTheme(item.id)}
                >
                  <span className="theme-option-circle" aria-hidden="true">
                    <span style={{ background: `conic-gradient(${item.colors[0]} 0 50%, ${item.colors[1]} 50% 100%)` }} />
                  </span>
                  <span className="theme-option-label">{item.label}</span>
                  {("premium" in item && item.premium) ? <small className="theme-premium-tag">PREMIUM</small> : <small className="theme-category-tag">STANDARD</small>}
                  {theme === item.id && <Check className="theme-option-check" size={13} aria-hidden="true" />}
                </button>
              ))}
            </div>
          </section>

          <section className="theme-picker-section theme-picker-font-section" aria-labelledby="theme-picker-font">
            <label className="theme-picker-section-title" id="theme-picker-font" htmlFor="ralpha-font-select">
              <Type size={14} /> Typography
            </label>
            <select
              id="ralpha-font-select"
              className="theme-picker-font-select"
              value={font}
              onChange={(event) => chooseFont(event.target.value as FontId)}
            >
              {fonts.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </section>

          <button className="theme-picker-done" type="button" onClick={() => setOpen(false)}>Done</button>
        </div>
      )}
    </div>
  );
}
