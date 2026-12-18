import Link from "next/link";
import {
  NEW_TESTAMENT,
  OLD_TESTAMENT,
  type BookMeta,
  type Testament,
} from "@/lib/books";
import { ChevronDownIcon } from "./Icons";

const TESTAMENTS: Array<{ id: Testament; title: string; books: BookMeta[] }> = [
  { id: "old", title: "Old Testament", books: OLD_TESTAMENT },
  { id: "new", title: "New Testament", books: NEW_TESTAMENT },
];

function BookCard({ book }: { book: BookMeta }) {
  return (
    <details className="book-card">
      <summary>
        <span className="book-card-name">{book.name}</span>
        <span className="book-card-meta">
          {book.chapters} {book.chapters === 1 ? "chapter" : "chapters"}
        </span>
        <ChevronDownIcon className="book-card-chevron" />
      </summary>
      <div className="book-chapters" aria-label={`${book.name} chapters`}>
        {Array.from({ length: book.chapters }, (_, index) => {
          const chapter = index + 1;
          return (
            <Link
              key={chapter}
              href={`/read/${book.slug}/${chapter}`}
              prefetch={false}
              className="chapter-chip"
              aria-label={`${book.name} chapter ${chapter}`}
            >
              {chapter}
            </Link>
          );
        })}
      </div>
    </details>
  );
}

export function BookBrowser() {
  return (
    <section id="books" className="books-section" aria-labelledby="books-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Browse Scripture</span>
          <h2 id="books-title">
            All 66 books, <em>chapter by chapter.</em>
          </h2>
          <p>
            Choose a book to open its chapters, or use the search above to jump
            straight to a passage. Every verse is the King James Version,
            unchanged.
          </p>
        </div>

        {TESTAMENTS.map((testament) => (
          <div className="testament" key={testament.id}>
            <div className="testament-head">
              <h3>{testament.title}</h3>
              <span>{testament.books.length} books</span>
            </div>
            <div className="book-grid">
              {testament.books.map((book) => (
                <BookCard key={book.slug} book={book} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
