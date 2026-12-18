import { loadChapter } from "./bible";
import { getBook, type BookMeta } from "./books";

/** A small rotation of well-loved KJV verses for the home page. */
const VERSE_ROTATION: Array<{ slug: string; chapter: number; verse: number }> = [
  { slug: "john", chapter: 3, verse: 16 },
  { slug: "psalms", chapter: 23, verse: 1 },
  { slug: "proverbs", chapter: 3, verse: 5 },
  { slug: "isaiah", chapter: 41, verse: 10 },
  { slug: "philippians", chapter: 4, verse: 13 },
  { slug: "psalms", chapter: 119, verse: 105 },
  { slug: "matthew", chapter: 11, verse: 28 },
  { slug: "romans", chapter: 8, verse: 28 },
  { slug: "joshua", chapter: 1, verse: 9 },
  { slug: "psalms", chapter: 46, verse: 1 },
  { slug: "hebrews", chapter: 11, verse: 1 },
  { slug: "jeremiah", chapter: 29, verse: 11 },
  { slug: "2-timothy", chapter: 1, verse: 7 },
  { slug: "psalms", chapter: 27, verse: 1 },
  { slug: "matthew", chapter: 6, verse: 33 },
  { slug: "isaiah", chapter: 40, verse: 31 },
  { slug: "psalms", chapter: 118, verse: 24 },
  { slug: "1-peter", chapter: 5, verse: 7 },
  { slug: "micah", chapter: 6, verse: 8 },
  { slug: "john", chapter: 14, verse: 6 },
  { slug: "psalms", chapter: 121, verse: 2 },
  { slug: "lamentations", chapter: 3, verse: 23 },
  { slug: "ephesians", chapter: 2, verse: 8 },
  { slug: "revelation", chapter: 21, verse: 4 },
];

export type DailyVerse = {
  text: string;
  reference: string;
  book: BookMeta;
  chapter: number;
  verse: number;
  href: string;
};

function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / 86_400_000);
}

export async function getVerseOfTheDay(
  date: Date = new Date(),
): Promise<DailyVerse> {
  const index = dayOfYear(date) % VERSE_ROTATION.length;
  const pick = VERSE_ROTATION[index];
  const book = getBook(pick.slug);

  if (!book) {
    throw new Error(`Unknown book in verse rotation: ${pick.slug}`);
  }

  const verses = await loadChapter(pick.slug, pick.chapter);
  const text = verses[pick.verse - 1];

  if (!text) {
    throw new Error(
      `Missing verse ${pick.slug} ${pick.chapter}:${pick.verse} in KJV data`,
    );
  }

  return {
    text,
    reference: `${book.name} ${pick.chapter}:${pick.verse}`,
    book,
    chapter: pick.chapter,
    verse: pick.verse,
    href: `/read/${book.slug}/${pick.chapter}?verse=${pick.verse}`,
  };
}
