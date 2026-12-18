import { BOOKS, type BookMeta } from "./books";

/**
 * Small, forgiving reference parser for the home page and reader search.
 * Accepts things like "John 3:16", "john 3", "1 Cor 13:4", "ps 23", "Rom 8.28".
 */

const compact = (value: string): string =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");

const ORDINALS: Array<[RegExp, string]> = [
  [/^first/, "1"],
  [/^1st/, "1"],
  [/^second/, "2"],
  [/^2nd/, "2"],
  [/^third/, "3"],
  [/^3rd/, "3"],
];

function canonicalBookKey(value: string): string {
  let key = compact(value);
  for (const [pattern, digit] of ORDINALS) {
    key = key.replace(pattern, digit);
  }
  return key;
}

const ALIAS_TO_BOOK = new Map<string, BookMeta>();

for (const book of BOOKS) {
  ALIAS_TO_BOOK.set(canonicalBookKey(book.name), book);
  ALIAS_TO_BOOK.set(canonicalBookKey(book.abbrev), book);
}

/** Common English abbreviations and alternate names → book slug. */
const EXTRA_ALIASES: Record<string, string> = {
  // Old Testament
  ge: "genesis",
  gn: "genesis",
  ex: "exodus",
  exod: "exodus",
  lv: "leviticus",
  nm: "numbers",
  nb: "numbers",
  deut: "deuteronomy",
  dt: "deuteronomy",
  josh: "joshua",
  judg: "judges",
  jgs: "judges",
  jz: "judges",
  rth: "ruth",
  ru: "ruth",
  "1sam": "1-samuel",
  "1sm": "1-samuel",
  "2sam": "2-samuel",
  "2sm": "2-samuel",
  "1kgs": "1-kings",
  "1kg": "1-kings",
  "1k": "1-kings",
  "2kgs": "2-kings",
  "2kg": "2-kings",
  "2k": "2-kings",
  "1chr": "1-chronicles",
  "1chron": "1-chronicles",
  "1cr": "1-chronicles",
  "2chr": "2-chronicles",
  "2chron": "2-chronicles",
  "2cr": "2-chronicles",
  ezr: "ezra",
  ne: "nehemiah",
  esth: "esther",
  ps: "psalms",
  psa: "psalms",
  psalm: "psalms",
  psm: "psalms",
  prov: "proverbs",
  pr: "proverbs",
  prv: "proverbs",
  eccl: "ecclesiastes",
  eccles: "ecclesiastes",
  song: "song-of-solomon",
  songs: "song-of-solomon",
  songofsongs: "song-of-solomon",
  canticles: "song-of-solomon",
  cant: "song-of-solomon",
  sos: "song-of-solomon",
  ct: "song-of-solomon",
  is: "isaiah",
  jer: "jeremiah",
  la: "lamentations",
  ezek: "ezekiel",
  da: "daniel",
  dn: "daniel",
  ho: "hosea",
  jl: "joel",
  am: "amos",
  obad: "obadiah",
  ob: "obadiah",
  jnh: "jonah",
  mi: "micah",
  na: "nahum",
  hb: "habakkuk",
  zeph: "zephaniah",
  hg: "haggai",
  zech: "zechariah",
  zc: "zechariah",
  ml: "malachi",
  // New Testament
  matt: "matthew",
  mt: "matthew",
  mar: "mark",
  mk: "mark",
  mr: "mark",
  lk: "luke",
  lu: "luke",
  jn: "john",
  joh: "john",
  ac: "acts",
  ro: "romans",
  rm: "romans",
  "1cor": "1-corinthians",
  "2cor": "2-corinthians",
  ga: "galatians",
  ep: "ephesians",
  phil: "philippians",
  phili: "philippians",
  pp: "philippians",
  "1thess": "1-thessalonians",
  "1thes": "1-thessalonians",
  "2thess": "2-thessalonians",
  "2thes": "2-thessalonians",
  "1tim": "1-timothy",
  "2tim": "2-timothy",
  ti: "titus",
  phile: "philemon",
  phlm: "philemon",
  he: "hebrews",
  jam: "james",
  "1pet": "1-peter",
  "1pt": "1-peter",
  "2pet": "2-peter",
  "2pt": "2-peter",
  "1jo": "1-john",
  "2jo": "2-john",
  "3jo": "3-john",
  jud: "jude",
  jde: "jude",
  revelations: "revelation",
  apocalypse: "revelation",
};

for (const [alias, slug] of Object.entries(EXTRA_ALIASES)) {
  const book = BOOKS.find((item) => item.slug === slug);
  if (book) ALIAS_TO_BOOK.set(canonicalBookKey(alias), book);
}

function lookupBook(text: string): BookMeta | undefined {
  const key = canonicalBookKey(text);
  if (!key) return undefined;
  return ALIAS_TO_BOOK.get(key);
}

export type ParsedReference = {
  book: BookMeta;
  chapter: number;
  verse?: number;
};

export function parseReference(input: string): ParsedReference | null {
  if (!input.trim()) return null;

  // Normalize "John 3.16", "John 3：16", "John 3 v 16" and stray punctuation.
  let text = input.trim().toLowerCase();
  text = text.replace(/(\d)\s*[.:：]\s*(\d)/g, "$1:$2");
  text = text.replace(/[,;#]/g, " ").replace(/\s+/g, " ").trim();

  // Just a book name → open chapter 1.
  const bookOnly = lookupBook(text);
  if (bookOnly) return { book: bookOnly, chapter: 1 };

  // <book> <chapter>[:<verse>]
  const match = text.match(/^(.+?)\s*(\d{1,3})(?:\s*[:v]\s*(\d{1,3}))?$/);
  if (!match) return null;

  const [, bookText, chapterText, verseText] = match;
  const book = lookupBook(bookText);
  if (!book) return null;

  const chapter = Number(chapterText);
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters) {
    return null;
  }

  const verse = verseText ? Number(verseText) : undefined;
  if (verse !== undefined && (!Number.isInteger(verse) || verse < 1)) {
    return null;
  }

  return verse !== undefined ? { book, chapter, verse } : { book, chapter };
}

export function referenceHref(ref: ParsedReference): string {
  const base = `/read/${ref.book.slug}/${ref.chapter}`;
  return ref.verse ? `${base}?verse=${ref.verse}` : base;
}
