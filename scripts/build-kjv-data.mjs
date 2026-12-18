// Builds the per-book KJV data files used by the app.
//
// Source: scripts/source/kjv/*.json — the public-domain King James Version
// (66 books, 1,189 chapters, 31,102 verses), one file per book, from
// https://github.com/aruljohn/Bible-kjv (pure KJV text, no marginal notes).
//
// Usage: npm run data

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const sourceDir = path.join(__dirname, "source", "kjv");
const outDir = path.join(root, "data", "kjv");
const booksFile = path.join(root, "lib", "books.generated.ts");

/** [name, slug, abbrev, testament] */
const META = [
  ["Genesis", "genesis", "gen", "old"],
  ["Exodus", "exodus", "exo", "old"],
  ["Leviticus", "leviticus", "lev", "old"],
  ["Numbers", "numbers", "num", "old"],
  ["Deuteronomy", "deuteronomy", "deu", "old"],
  ["Joshua", "joshua", "jos", "old"],
  ["Judges", "judges", "jdg", "old"],
  ["Ruth", "ruth", "rut", "old"],
  ["1 Samuel", "1-samuel", "1sa", "old"],
  ["2 Samuel", "2-samuel", "2sa", "old"],
  ["1 Kings", "1-kings", "1ki", "old"],
  ["2 Kings", "2-kings", "2ki", "old"],
  ["1 Chronicles", "1-chronicles", "1ch", "old"],
  ["2 Chronicles", "2-chronicles", "2ch", "old"],
  ["Ezra", "ezra", "ezr", "old"],
  ["Nehemiah", "nehemiah", "neh", "old"],
  ["Esther", "esther", "est", "old"],
  ["Job", "job", "job", "old"],
  ["Psalms", "psalms", "psa", "old"],
  ["Proverbs", "proverbs", "pro", "old"],
  ["Ecclesiastes", "ecclesiastes", "ecc", "old"],
  ["Song of Solomon", "song-of-solomon", "sng", "old"],
  ["Isaiah", "isaiah", "isa", "old"],
  ["Jeremiah", "jeremiah", "jer", "old"],
  ["Lamentations", "lamentations", "lam", "old"],
  ["Ezekiel", "ezekiel", "eze", "old"],
  ["Daniel", "daniel", "dan", "old"],
  ["Hosea", "hosea", "hos", "old"],
  ["Joel", "joel", "joe", "old"],
  ["Amos", "amos", "amo", "old"],
  ["Obadiah", "obadiah", "oba", "old"],
  ["Jonah", "jonah", "jon", "old"],
  ["Micah", "micah", "mic", "old"],
  ["Nahum", "nahum", "nah", "old"],
  ["Habakkuk", "habakkuk", "hab", "old"],
  ["Zephaniah", "zephaniah", "zep", "old"],
  ["Haggai", "haggai", "hag", "old"],
  ["Zechariah", "zechariah", "zec", "old"],
  ["Malachi", "malachi", "mal", "old"],
  ["Matthew", "matthew", "mat", "new"],
  ["Mark", "mark", "mrk", "new"],
  ["Luke", "luke", "luk", "new"],
  ["John", "john", "jhn", "new"],
  ["Acts", "acts", "act", "new"],
  ["Romans", "romans", "rom", "new"],
  ["1 Corinthians", "1-corinthians", "1co", "new"],
  ["2 Corinthians", "2-corinthians", "2co", "new"],
  ["Galatians", "galatians", "gal", "new"],
  ["Ephesians", "ephesians", "eph", "new"],
  ["Philippians", "philippians", "php", "new"],
  ["Colossians", "colossians", "col", "new"],
  ["1 Thessalonians", "1-thessalonians", "1th", "new"],
  ["2 Thessalonians", "2-thessalonians", "2th", "new"],
  ["1 Timothy", "1-timothy", "1ti", "new"],
  ["2 Timothy", "2-timothy", "2ti", "new"],
  ["Titus", "titus", "tit", "new"],
  ["Philemon", "philemon", "phm", "new"],
  ["Hebrews", "hebrews", "heb", "new"],
  ["James", "james", "jas", "new"],
  ["1 Peter", "1-peter", "1pe", "new"],
  ["2 Peter", "2-peter", "2pe", "new"],
  ["1 John", "1-john", "1jn", "new"],
  ["2 John", "2-john", "2jn", "new"],
  ["3 John", "3-john", "3jn", "new"],
  ["Jude", "jude", "jud", "new"],
  ["Revelation", "revelation", "rev", "new"],
];

const EXPECTED = { books: 66, chapters: 1189, verses: 31102 };

/** Light typographic clean-up of the source text. */
function cleanVerse(raw) {
  return String(raw)
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:?!])/g, "$1")
    .trim();
}

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await mkdir(path.dirname(booksFile), { recursive: true });

const generated = [];
let totalChapters = 0;
let totalVerses = 0;

for (const [name, slug, abbrev, testament] of META) {
  const fileName = `${name.replace(/\s+/g, "")}.json`;
  const book = JSON.parse(
    await readFile(path.join(sourceDir, fileName), "utf8"),
  );

  if (book.book !== name) {
    throw new Error(`Book "${name}": source file has "${book.book}"`);
  }
  if (!Array.isArray(book.chapters) || book.chapters.length === 0) {
    throw new Error(`Book "${name}" has no chapters`);
  }

  const chapters = book.chapters.map((chapter, chapterIndex) => {
    if (Number(chapter.chapter) !== chapterIndex + 1) {
      throw new Error(`${name}: unexpected chapter order at ${chapter.chapter}`);
    }
    if (!Array.isArray(chapter.verses) || chapter.verses.length === 0) {
      throw new Error(`${name} ${chapterIndex + 1} is empty`);
    }
    return chapter.verses.map((verse, verseIndex) => {
      if (Number(verse.verse) !== verseIndex + 1) {
        throw new Error(
          `${name} ${chapterIndex + 1}: unexpected verse number ${verse.verse}`,
        );
      }
      const text = cleanVerse(verse.text);
      if (!text) {
        throw new Error(`${name} ${chapterIndex + 1}:${verseIndex + 1} is empty`);
      }
      return text;
    });
  });

  totalChapters += chapters.length;
  totalVerses += chapters.reduce((sum, chapter) => sum + chapter.length, 0);

  await writeFile(
    path.join(outDir, `${slug}.json`),
    JSON.stringify({ name, chapters }),
    "utf8",
  );

  generated.push({ slug, name, abbrev, testament, chapters: chapters.length });
}

if (totalChapters !== EXPECTED.chapters || totalVerses !== EXPECTED.verses) {
  throw new Error(
    `Unexpected totals: ${totalChapters} chapters, ${totalVerses} verses ` +
      `(expected ${EXPECTED.chapters} / ${EXPECTED.verses})`,
  );
}

const lines = generated.map(
  (b) =>
    `  { slug: ${JSON.stringify(b.slug)}, name: ${JSON.stringify(b.name)}, abbrev: ${JSON.stringify(
      b.abbrev,
    )}, testament: ${JSON.stringify(b.testament)}, chapters: ${b.chapters} },`,
);

const ts = `// This file is generated by scripts/build-kjv-data.mjs. Do not edit by hand.
// Run \`npm run data\` to regenerate it.

export const BOOKS = [
${lines.join("\n")}
] as const;
`;

await writeFile(booksFile, ts, "utf8");

console.log(
  `Built ${generated.length} books · ${totalChapters} chapters · ${totalVerses} verses`,
);
console.log(`  → ${path.relative(root, outDir)}`);
console.log(`  → ${path.relative(root, booksFile)}`);
