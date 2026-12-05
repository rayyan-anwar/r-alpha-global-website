"use client";

import { useEffect, useState } from "react";
import { Check, Palette } from "lucide-react";

const themes = [
  { id: "midnight", name: "Midnight", colors: ["#080d18", "#c8a96a"] },
  { id: "arctic", name: "Arctic", colors: ["#edf5fb", "#2875b9"] },
  { id: "silver", name: "Silver", colors: ["#e8ebf0", "#52657c"] },
  { id: "ocean", name: "Ocean", colors: ["#071b2c", "#42b9d5"] },
  { id: "emerald", name: "Emerald", colors: ["#071d18", "#45c49a"] },
  { id: "forest", name: "Forest", colors: ["#142016", "#a4bd75"] },
  { id: "amethyst", name: "Amethyst", colors: ["#171128", "#b59aff"] },
  { id: "rose", name: "Rose", colors: ["#26141e", "#f09ab7"] },
  { id: "sunset", name: "Sunset", colors: ["#271710", "#f19b63"] },
  { id: "amber", name: "Amber", colors: ["#211b0d", "#e6bd58"] },
  { id: "graphite", name: "Graphite", colors: ["#17191d", "#b7c0ca"] },
  { id: "cyber", name: "Cyber", colors: ["#080d20", "#73e6ff"] },
] as const;

type ThemeId = (typeof themes)[number]["id"];

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeId>("midnight");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("ralpha-theme") as ThemeId | null;
    const initial = themes.some((item) => item.id === saved) ? saved! : "midnight";
    setTheme(initial);
    document.documentElement.dataset.theme = initial;
  }, []);

  function chooseTheme(next: ThemeId) {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("ralpha-theme", next);
  }

  return (
    <div className="theme-picker">
      <button
        className="global-theme theme-picker-trigger"
        type="button"
        aria-label="Choose website theme"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
      >
        <Palette size={15} /> <span>Theme</span>
      </button>
      {open && (
        <div className="theme-picker-panel" role="dialog" aria-label="Choose a colour theme">
          <div className="theme-picker-heading">
            <span>Choose your theme</span>
            <small>12 colour palettes</small>
          </div>
          <div className="theme-picker-grid">
            {themes.map((item) => (
              <button
                key={item.id}
                type="button"
                className={theme === item.id ? "theme-option selected" : "theme-option"}
                aria-pressed={theme === item.id}
                onClick={() => chooseTheme(item.id)}
              >
                <span className="theme-swatches" aria-hidden="true">
                  <i style={{ background: item.colors[0] }} />
                  <i style={{ background: item.colors[1] }} />
                </span>
                <span>{item.name}</span>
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
