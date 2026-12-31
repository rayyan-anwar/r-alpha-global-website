"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: {
      translate?: {
        TranslateElement: {
          new (
            options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean; layout: number },
            elementId: string,
          ): unknown;
          InlineLayout: { SIMPLE: number };
        };
      };
    };
  }
}

const GOOGLE_TRANSLATE_SCRIPT = "google-translate-element";

export default function GoogleLanguageSelector() {
  useEffect(() => {
    const initialize = () => {
      const api = window.google?.translate;
      const host = document.getElementById("google_translate_element");
      if (!api || !host || host.dataset.initialized === "true") return;
      host.dataset.initialized = "true";
      new api.TranslateElement(
        {
          pageLanguage: "en",
          includedLanguages: "en,hi,ur,bn,ta,te,mr,gu,pa,es,fr,de,ar,zh-CN,ja,ko,pt,ru",
          autoDisplay: false,
          layout: api.TranslateElement.InlineLayout.SIMPLE,
        },
        "google_translate_element",
      );
    };

    window.googleTranslateElementInit = initialize;
    if (window.google?.translate) {
      initialize();
    } else if (!document.getElementById(GOOGLE_TRANSLATE_SCRIPT)) {
      const script = document.createElement("script");
      script.id = GOOGLE_TRANSLATE_SCRIPT;
      script.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      script.async = true;
      script.onerror = () => {
        const host = document.getElementById("google_translate_element");
        if (host) host.dataset.unavailable = "true";
      };
      document.head.appendChild(script);
    }

    return () => {
      if (window.googleTranslateElementInit === initialize) {
        delete window.googleTranslateElementInit;
      }
    };
  }, []);

  return (
    <aside className="ralpha-language-control" aria-label="Website language">
      <span className="ralpha-language-label">LANGUAGE</span>
      <div id="google_translate_element" className="ralpha-google-translate" />
      <span className="ralpha-language-note">Powered by Google Translate</span>
    </aside>
  );
}
