"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getBook } from "@/lib/books";
import { LAST_READ_STORAGE_KEY } from "@/lib/preferences";
import { ArrowRightIcon } from "./Icons";

type LastRead = {
  slug: string;
  chapter: number;
  name: string;
};

/**
 * Shows a "continue reading" shortcut once the reader has visited a chapter.
 * Reads localStorage after mount so server and client markup always match.
 */
export function ContinueReading() {
  const [lastRead, setLastRead] = useState<LastRead | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LAST_READ_STORAGE_KEY);
      if (!raw) return;

      const parsed: unknown = JSON.parse(raw);
      if (
        typeof parsed !== "object" ||
        parsed === null ||
        !("slug" in parsed) ||
        !("chapter" in parsed)
      ) {
        return;
      }

      const { slug, chapter } = parsed as { slug: unknown; chapter: unknown };
      if (typeof slug !== "string" || typeof chapter !== "number") return;

      const book = getBook(slug);
      if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) {
        return;
      }

      setLastRead({ slug: book.slug, chapter, name: book.name });
    } catch {
      /* ignore unreadable storage */
    }
  }, []);

  if (!lastRead) return null;

  return (
    <Link
      href={`/read/${lastRead.slug}/${lastRead.chapter}`}
      className="continue-link"
    >
      <span className="continue-copy">
        <span className="continue-kicker">Continue reading</span>
        <span className="continue-title">
          {lastRead.name} {lastRead.chapter}
        </span>
      </span>
      <ArrowRightIcon />
    </Link>
  );
}
