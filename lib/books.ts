import { BOOKS as RAW_BOOKS } from "./books.generated";

export type Testament = "old" | "new";

export type BookMeta = {
  slug: string;
  name: string;
  abbrev: string;
  testament: Testament;
  chapters: number;
};

/** All 66 books of the King James Bible, in canonical order. */
export const BOOKS: BookMeta[] = RAW_BOOKS.map((book) => ({ ...book }));

const BY_SLUG = new Map(BOOKS.map((book) => [book.slug, book]));

export function getBook(slug: string): BookMeta | undefined {
  return BY_SLUG.get(slug);
}

export const OLD_TESTAMENT: BookMeta[] = BOOKS.filter(
  (book) => book.testament === "old",
);
export const NEW_TESTAMENT: BookMeta[] = BOOKS.filter(
  (book) => book.testament === "new",
);

export const TOTAL_BOOKS = BOOKS.length;
export const TOTAL_CHAPTERS = BOOKS.reduce((sum, book) => sum + book.chapters, 0);

export type ChapterNeighbor = {
  book: BookMeta;
  chapter: number;
};

/** Previous / next chapter across book boundaries. */
export function getChapterNeighbors(
  book: BookMeta,
  chapter: number,
): { previous: ChapterNeighbor | null; next: ChapterNeighbor | null } {
  const index = BOOKS.findIndex((item) => item.slug === book.slug);
  const previousBook = index > 0 ? BOOKS[index - 1] : null;
  const nextBook = index >= 0 && index < BOOKS.length - 1 ? BOOKS[index + 1] : null;

  const previous =
    chapter > 1
      ? { book, chapter: chapter - 1 }
      : previousBook
        ? { book: previousBook, chapter: previousBook.chapters }
        : null;

  const next =
    chapter < book.chapters
      ? { book, chapter: chapter + 1 }
      : nextBook
        ? { book: nextBook, chapter: 1 }
        : null;

  return { previous, next };
}
