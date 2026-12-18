import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reader, type Neighbor } from "@/components/Reader";
import { SiteHeader } from "@/components/SiteHeader";
import { loadChapter } from "@/lib/bible";
import {
  getBook,
  getChapterNeighbors,
  type BookMeta,
  type ChapterNeighbor,
} from "@/lib/books";

type PageParams = { book: string; chapter: string };
type PageSearchParams = { verse?: string | string[] };

function parseChapter(book: BookMeta | undefined, value: string) {
  if (!book || !/^\d{1,3}$/.test(value)) return null;
  const chapter = Number(value);
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) {
    return null;
  }
  return chapter;
}

function toNeighbor(neighbor: ChapterNeighbor | null): Neighbor | null {
  return neighbor
    ? {
        slug: neighbor.book.slug,
        name: neighbor.book.name,
        chapter: neighbor.chapter,
      }
    : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { book: slug, chapter: chapterParam } = await params;
  const book = getBook(slug);
  const chapter = parseChapter(book, chapterParam);
  if (!book || chapter === null) return {};

  const verses = await loadChapter(book.slug, chapter);
  const first = verses[0] ?? "";
  const excerpt = first.length > 150 ? `${first.slice(0, 150).trimEnd()}…` : first;

  return {
    title: `${book.name} ${chapter}`,
    description: `${excerpt} Read ${book.name} chapter ${chapter} in the King James Version.`,
  };
}

export default async function ReadPage({
  params,
  searchParams,
}: {
  params: Promise<PageParams>;
  searchParams: Promise<PageSearchParams>;
}) {
  const [{ book: slug, chapter: chapterParam }, query] = await Promise.all([
    params,
    searchParams,
  ]);

  const book = getBook(slug);
  const chapter = parseChapter(book, chapterParam);
  if (!book || chapter === null) notFound();

  const verses = await loadChapter(book.slug, chapter);
  if (verses.length === 0) notFound();

  const { previous, next } = getChapterNeighbors(book, chapter);

  const rawVerse = Array.isArray(query.verse) ? query.verse[0] : query.verse;
  const verseNumber = rawVerse && /^\d{1,3}$/.test(rawVerse) ? Number(rawVerse) : null;
  const initialVerse =
    verseNumber && verseNumber >= 1 && verseNumber <= verses.length
      ? verseNumber
      : null;

  return (
    <>
      <SiteHeader />
      <Reader
        key={`${book.slug}-${chapter}`}
        book={book}
        chapter={chapter}
        verses={verses}
        previous={toNeighbor(previous)}
        next={toNeighbor(next)}
        initialVerse={initialVerse}
      />
    </>
  );
}
