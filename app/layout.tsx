import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "@fontsource-variable/manrope";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import "./globals.css";
import {
  parseReaderSize,
  parseTheme,
  SIZE_COOKIE,
  THEME_COOKIE,
  type Theme,
} from "@/lib/preferences";

const siteTitle = "KJV Bible — The Holy Bible, King James Version";
const description =
  "Read the complete Holy Bible in the King James Version — all 66 books, 1,189 chapters, and 31,102 verses in a calm, distraction-free reader.";

const THEME_COLORS: Record<Theme, string> = {
  paper: "#f5efe3",
  sepia: "#ece0c8",
  dark: "#121419",
};

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: "%s · KJV Bible",
  },
  description,
  applicationName: "KJV Bible",
  keywords: [
    "KJV",
    "King James Version",
    "Holy Bible",
    "Bible",
    "Scripture",
    "read the Bible online",
  ],
  openGraph: {
    title: siteTitle,
    description,
    type: "website",
    siteName: "KJV Bible",
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description,
  },
};

export async function generateViewport(): Promise<Viewport> {
  const store = await cookies();
  const theme = parseTheme(store.get(THEME_COOKIE)?.value);
  return {
    width: "device-width",
    initialScale: 1,
    themeColor: THEME_COLORS[theme],
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Appearance preferences live in cookies, so the very first byte of HTML
  // already carries the right theme and text size — no flash, no boot script.
  const store = await cookies();
  const theme = parseTheme(store.get(THEME_COOKIE)?.value);
  const readerSize = parseReaderSize(store.get(SIZE_COOKIE)?.value);

  return (
    <html lang="en" data-theme={theme} data-reader-size={readerSize}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
