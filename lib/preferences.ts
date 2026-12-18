export const THEMES = ["paper", "sepia", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export const READER_SIZES = ["sm", "md", "lg", "xl"] as const;
export type ReaderSize = (typeof READER_SIZES)[number];

export const DEFAULT_THEME: Theme = "paper";
export const DEFAULT_READER_SIZE: ReaderSize = "md";

/** Cookies hold appearance preferences so the server can render them directly. */
export const THEME_COOKIE = "kjv-theme";
export const SIZE_COOKIE = "kjv-reader-size";
export const LAST_READ_STORAGE_KEY = "kjv:last-read";

export const PREFERENCE_MAX_AGE = 60 * 60 * 24 * 365;

export function parseTheme(value: string | undefined | null): Theme {
  return (THEMES as readonly string[]).includes(value ?? "")
    ? (value as Theme)
    : DEFAULT_THEME;
}

export function parseReaderSize(
  value: string | undefined | null,
): ReaderSize {
  return (READER_SIZES as readonly string[]).includes(value ?? "")
    ? (value as ReaderSize)
    : DEFAULT_READER_SIZE;
}

/** Builds a first-party cookie string for a preference value. */
export function preferenceCookie(name: string, value: string): string {
  return `${name}=${encodeURIComponent(value)}; path=/; max-age=${PREFERENCE_MAX_AGE}; samesite=lax`;
}
