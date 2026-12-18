import { promises as fs } from "node:fs";
import path from "node:path";

export type BookText = {
  name: string;
  chapters: string[][];
};

const cache = new Map<string, Promise<BookText>>();

/** Loads a book's KJV text from data/kjv (cached in memory per server process). */
export function loadBookText(slug: string): Promise<BookText> {
  const cached = cache.get(slug);
  if (cached) return cached;

  const file = path.join(process.cwd(), "data", "kjv", `${slug}.json`);
  const pending = fs
    .readFile(file, "utf8")
    .then((raw) => JSON.parse(raw) as BookText);

  cache.set(slug, pending);
  pending.catch(() => cache.delete(slug));
  return pending;
}

export async function loadChapter(
  slug: string,
  chapter: number,
): Promise<string[]> {
  const book = await loadBookText(slug);
  return book.chapters[chapter - 1] ?? [];
}
