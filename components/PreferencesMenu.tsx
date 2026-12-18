"use client";

import { useEffect, useRef } from "react";
import {
  preferenceCookie,
  READER_SIZES,
  SIZE_COOKIE,
  THEME_COOKIE,
  type ReaderSize,
  type Theme,
} from "@/lib/preferences";
import { MoonIcon, SunIcon, SunsetIcon } from "./Icons";

const THEME_OPTIONS: Array<{
  id: Theme;
  label: string;
  icon: React.ReactNode;
}> = [
  { id: "paper", label: "Paper", icon: <SunIcon /> },
  { id: "sepia", label: "Sepia", icon: <SunsetIcon /> },
  { id: "dark", label: "Dark", icon: <MoonIcon /> },
];

const SIZE_OPTIONS: Array<{ id: ReaderSize; label: string; name: string }> = [
  { id: "sm", label: "S", name: "Small" },
  { id: "md", label: "M", name: "Medium" },
  { id: "lg", label: "L", name: "Large" },
  { id: "xl", label: "XL", name: "Extra large" },
];

/**
 * Appearance menu: color theme and reading text size.
 * Values live on <html data-theme data-reader-size> for CSS and in cookies so
 * the server renders the saved appearance into the first HTML response.
 */
export function PreferencesMenu() {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const el = detailsRef.current;
      if (el?.open && !el.contains(event.target as Node)) {
        el.open = false;
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      const el = detailsRef.current;
      if (event.key === "Escape" && el?.open) {
        el.open = false;
        el.querySelector("summary")?.focus();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function chooseTheme(theme: Theme) {
    document.documentElement.dataset.theme = theme;
    try {
      document.cookie = preferenceCookie(THEME_COOKIE, theme);
    } catch {
      /* cookies may be unavailable — the theme still applies for this visit */
    }
  }

  function chooseSize(size: ReaderSize) {
    document.documentElement.dataset.readerSize = size;
    try {
      document.cookie = preferenceCookie(SIZE_COOKIE, size);
    } catch {
      /* ignore */
    }
  }

  return (
    <details className="pref-menu" ref={detailsRef}>
      <summary
        className="pref-trigger"
        aria-label="Appearance settings"
        title="Appearance"
      >
        <span aria-hidden="true" className="pref-aa">
          Aa
        </span>
      </summary>

      <div className="pref-panel">
        <p className="pref-label" id="pref-theme-label">
          Theme
        </p>
        <div
          className="pref-themes"
          role="group"
          aria-labelledby="pref-theme-label"
        >
          {THEME_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className="pref-theme"
              data-theme-id={option.id}
              onClick={() => chooseTheme(option.id)}
            >
              <span className="pref-swatch" data-theme-swatch={option.id}>
                {option.icon}
              </span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>

        <p className="pref-label" id="pref-size-label">
          Text size
        </p>
        <div
          className="pref-sizes"
          role="group"
          aria-labelledby="pref-size-label"
        >
          {SIZE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className="pref-size"
              data-size={option.id}
              aria-label={`${option.name} text`}
              title={option.name}
              onClick={() => chooseSize(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="pref-hint">
          Text size applies to the scripture text on the reading page.
        </p>
      </div>
    </details>
  );
}
