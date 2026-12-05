"use client";

import { useEffect, useState } from "react";
import { Box, Check, Palette, Type } from "lucide-react";

const themes = [
  { id: "midnight", colors: ["#080d18", "#c8a96a"] },
  { id: "arctic", colors: ["#edf5fb", "#2875b9"] },
  { id: "silver", colors: ["#e8ebf0", "#52657c"] },
  { id: "ocean", colors: ["#071b2c", "#42b9d5"] },
  { id: "emerald", colors: ["#071d18", "#45c49a"] },
  { id: "forest", colors: ["#142016", "#a4bd75"] },
  { id: "amethyst", colors: ["#171128", "#b59aff"] },
  { id: "rose", colors: ["#26141e", "#f09ab7"] },
  { id: "sunset", colors: ["#271710", "#f19b63"] },
  { id: "amber", colors: ["#211b0d", "#e6bd58"] },
  { id: "graphite", colors: ["#17191d", "#b7c0ca"] },
  { id: "cyber", colors: ["#080d20", "#73e6ff"] },
] as const;

type ThemeId = (typeof themes)[number]["id"];\n\nconst fonts = [\n  { id: "dm-sans", label: "DM Sans" },\n  { id: "manrope", label: "Manrope" },\n  { id: "system", label: "System" },\n  { id: "serif", label: "Classic Serif" },\n  { id: "mono", label: "Monospace" },\n] as const;\ntype FontId = (typeof fonts)[number]["id"];

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>("midnight");
  const [open, setOpen] = useState(false);
  const [depth, setDepth] = useState(false);\n  const [font, setFont] = useState<FontId>("dm-sans");

  useEffect(() => {
    const saved = window.localStorage.getItem("ralpha-theme") as ThemeId | null;
    const initial = themes.some((item) => item.id === saved) ? saved! : "midnight";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;\n    const savedFont = window.localStorage.getItem("ralpha-font") as FontId | null;\n    const initialFont = fonts.some((item) => item.id === savedFont) ? savedFont! : "dm-sans";\n    setFont(initialFont);\n    document.documentElement.dataset.font = initialFont;
    const savedDepth = window.localStorage.getItem("ralpha-3d") === "on";
    setDepth(savedDepth);
    document.documentElement.dataset.depth = savedDepth ? "on" : "off";
  }, []);

  function toggleDepth() {
    const next = !depth;
    setDepth(next);
    document.documentElement.dataset.depth = next ? "on" : "off";
    window.localStorage.setItem("ralpha-3d", next ? "on" : "off");
  }

  function chooseFont(next: FontId) {\n    setFont(next);\n    document.documentElement.dataset.font = next;\n    window.localStorage.setItem("ralpha-font", next);\n  }\n\n  function chooseTheme(next: ThemeId) {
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
        aria-label="Choose website theme"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
      >
        <Palette size={15} /> <span>Style</span>
      </button>
      {open && (
        <div className="theme-picker-panel" role="dialog" aria-label="Choose a colour theme">
          <div className="theme-picker-heading">
            <span>Appearance</span>
          </div>
          <div className="font-picker-row">\n            <label htmlFor="site-font"><Type size={14} /> Font</label>\n            <select id="site-font" value={font} onChange={(event) => chooseFont(event.target.value as FontId)}>\n              {fonts.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}\n            </select>\n          </div>\n          <div className="theme-picker-grid">
            {themes.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className={theme === item.id ? "theme-option selected" : "theme-option"}
                aria-label={`Colour palette ${index + 1}`}
                title={`Colour palette ${index + 1}`}
                aria-pressed={theme === item.id}
                onClick={() => chooseTheme(item.id)}
              >
                <span className="theme-swatches" aria-hidden="true">
                  <i style={{ background: item.colors[0] }} />
                  <i style={{ background: item.colors[1] }} />
                </span>
                {theme === item.id && <Check size={13} />}
              </button>
            ))}
          </div>
          <button className="theme-picker-done" type="button" onClick={() => setOpen(false)}>Done</button>
        </div>
      )}
    </div>
  );
}
