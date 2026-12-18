"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { BOOKS, type BookMeta } from "@/lib/books";
import { LAST_READ_STORAGE_KEY } from "@/lib/preferences";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BooksIcon,
  ChevronDownIcon,
  CloseIcon,
} from "./Icons";
import { ReferenceJump } from "./ReferenceJump";

export type Neighbor = {
  slug: string;
  name: string;
  chapter: number;
};

type ReaderProps = {
  book: BookMeta;
  chapter: number;
  verses: string[];
  previous: Neighbor | null;
  next: Neighbor | null;
  /** Verse number from ?verse=, already validated against this chapter. */
  initialVerse: number | null;
};

const TESTAMENTS = [
  { id: "old", title: "Old Testament" },
  { id: "new", title: "New Testament" },
] as const;

export function Reader({
  book,
  chapter,
  verses,
  previous,
  next,
  initialVerse,
}: ReaderProps) {
  const router = useRouter();
  const [selectedVerse, setSelectedVerse] = useState<number | null>(
    initialVerse,
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const booksButtonRef = useRef<HTMLButtonElement>(null);
  const drawerBodyRef = useRef<HTMLDivElement>(null);
  const currentBookRef = useRef<HTMLLIElement>(null);
  const shouldRestoreFocus = useRef(false);

  // Remember where the reader left off.
  useEffect(() => {
    try {
      localStorage.setItem(
        LAST_READ_STORAGE_KEY,
        JSON.stringify({ slug: book.slug, chapter }),
      );
    } catch {
      /* storage may be unavailable */
    }
  }, [book.slug, chapter]);

  // Highlight and scroll to the verse requested in the URL.
  useEffect(() => {
    if (!(initialVerse && initialVerse >= 1 && initialVerse <= verses.length)) {
      setSelectedVerse(null);
      return undefined;
    }

    setSelectedVerse(initialVerse);

    let cancelled = false;
    let userMoved = false;
    const scrollToVerse = () => {
      if (cancelled || userMoved) return;
      const verse = document.getElementById(`verse-${initialVerse}`);
      if (!verse) return;

      // Center the verse in the space left over by the sticky header and
      // toolbar; tall verses align to the top of that space instead.
      const headerHeight =
        document.querySelector(".site-header")?.getBoundingClientRect().height ??
        0;
      const toolbarHeight =
        document
          .querySelector(".reader-toolbar")
          ?.getBoundingClientRect().height ?? 0;
      const topInset = headerHeight + toolbarHeight + 20;
      const bottomInset = 24;
      const available = window.innerHeight - topInset - bottomInset;
      const rect = verse.getBoundingClientRect();
      const offset = Math.max(0, (available - rect.height) / 2);
      const targetTop = topInset + offset;

      window.scrollTo({
        top: window.scrollY + rect.top - targetTop,
        behavior: "auto",
      });
    };
    const markMoved = () => {
      userMoved = true;
    };

    const recenter = () => requestAnimationFrame(scrollToVerse);

    const frame = recenter();

    // Webfonts change the height of the chapter, so center the verse again
    // as fonts finish loading (and once the page is fully loaded) — unless
    // the reader has already scrolled away.
    window.addEventListener("wheel", markMoved, { passive: true, once: true });
    window.addEventListener("touchstart", markMoved, {
      passive: true,
      once: true,
    });
    window.addEventListener("keydown", markMoved, { once: true });
    window.addEventListener("load", recenter);
    document.fonts?.addEventListener("loadingdone", recenter);
    document.fonts?.ready.then(recenter);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", markMoved);
      window.removeEventListener("touchstart", markMoved);
      window.removeEventListener("keydown", markMoved);
      window.removeEventListener("load", recenter);
      document.fonts?.removeEventListener("loadingdone", recenter);
    };
  }, [initialVerse, verses.length, book.slug, chapter]);

  // Left / right arrows move between chapters while reading.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowLeft" && previous) {
        router.push(`/read/${previous.slug}/${previous.chapter}`);
      } else if (event.key === "ArrowRight" && next) {
        router.push(`/read/${next.slug}/${next.chapter}`);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [previous, next, router]);

  // Drawer: lock page scroll, move focus in, and restore it on close.
  useEffect(() => {
    if (drawerOpen) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      closeButtonRef.current?.focus();

      // Bring the current book (and its chapter grid) into view.
      const body = drawerBodyRef.current;
      const current = currentBookRef.current;
      if (body && current) {
        const bodyTop = body.getBoundingClientRect().top;
        const currentTop = current.getBoundingClientRect().top;
        body.scrollTop += currentTop - bodyTop - 64;
      }

      function handleEscape(event: KeyboardEvent) {
        if (event.key === "Escape") {
          shouldRestoreFocus.current = true;
          setDrawerOpen(false);
        }
      }

      document.addEventListener("keydown", handleEscape);
      return () => {
        document.body.style.overflow = previousOverflow;
        document.removeEventListener("keydown", handleEscape);
      };
    }

    if (shouldRestoreFocus.current) {
      shouldRestoreFocus.current = false;
      booksButtonRef.current?.focus();
    }
    return undefined;
  }, [drawerOpen]);

  function closeDrawer() {
    shouldRestoreFocus.current = true;
    setDrawerOpen(false);
  }

  function handleVerseClick(event: MouseEvent<HTMLSpanElement>, verse: number) {
    // Let people select and copy text without toggling the highlight.
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed && selection.toString().trim()) {
      return;
    }
    if (event.detail === 0) return; // ignore synthetic clicks
    setSelectedVerse((current) => (current === verse ? null : verse));
  }

  function handleChapterChange(value: string) {
    router.push(`/read/${book.slug}/${value}`);
  }

  return (
    <main id="main" className="reader">
      <div className="reader-toolbar">
        <div className="reader-toolbar-inner">
          <button
            type="button"
            className="tool-btn"
            onClick={() => setDrawerOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={drawerOpen}
            ref={booksButtonRef}
          >
            <BooksIcon />
            <span>Books</span>
          </button>

          <p className="reader-crumb">
            <strong>{book.name}</strong>
            <span className="crumb-dot" aria-hidden="true">
              ·
            </span>
            <span>Chapter {chapter}</span>
          </p>

          <div className="reader-nav">
            {previous ? (
              <Link
                href={`/read/${previous.slug}/${previous.chapter}`}
                className="nav-arrow"
                aria-label={`Previous chapter: ${previous.name} ${previous.chapter}`}
                title={`${previous.name} ${previous.chapter}`}
              >
                <ArrowLeftIcon />
              </Link>
            ) : (
              <span className="nav-arrow is-disabled" aria-hidden="true">
                <ArrowLeftIcon />
              </span>
            )}

            <label className="chapter-select">
              <span className="sr-only">Choose a chapter</span>
              <select
                value={chapter}
                onChange={(event) => handleChapterChange(event.target.value)}
              >
                {Array.from({ length: book.chapters }, (_, index) => (
                  <option key={index} value={index + 1}>
                    Chapter {index + 1}
                  </option>
                ))}
              </select>
              <ChevronDownIcon />
            </label>

            {next ? (
              <Link
                href={`/read/${next.slug}/${next.chapter}`}
                className="nav-arrow"
                aria-label={`Next chapter: ${next.name} ${next.chapter}`}
                title={`${next.name} ${next.chapter}`}
              >
                <ArrowRightIcon />
              </Link>
            ) : (
              <span className="nav-arrow is-disabled" aria-hidden="true">
                <ArrowRightIcon />
              </span>
            )}
          </div>
        </div>
      </div>

      <article className="chapter" aria-labelledby="chapter-title">
        <header className="chapter-head">
          <p className="chapter-kicker">
            {book.testament === "old" ? "Old Testament" : "New Testament"} ·{" "}
            {book.name}
          </p>
          <h1 id="chapter-title" className="chapter-title">
            {book.name} <em>{chapter}</em>
          </h1>
          <div className="chapter-rule" aria-hidden="true">
            <span />
          </div>
        </header>

        <p className="chapter-body">
          {verses.map((text, index) => {
            const verse = index + 1;
            const isSelected = selectedVerse === verse;
            return (
              <span
                key={verse}
                id={`verse-${verse}`}
                className={`verse${isSelected ? " is-selected" : ""}`}
                onClick={(event) => handleVerseClick(event, verse)}
              >
                <sup className="verse-num" aria-hidden="true">
                  {verse}
                </sup>
                {text}{" "}
              </span>
            );
          })}
        </p>

        <p className="chapter-end">
          End of {book.name} {chapter}
        </p>
      </article>

      <nav className="chapter-pager" aria-label="Chapter navigation">
        {previous ? (
          <Link
            href={`/read/${previous.slug}/${previous.chapter}`}
            className="pager-card pager-prev"
          >
            <span className="pager-label">
              <ArrowLeftIcon />
              Previous
            </span>
            <strong>
              {previous.name} {previous.chapter}
            </strong>
          </Link>
        ) : (
          <Link href="/#books" className="pager-card pager-prev">
            <span className="pager-label">
              <ArrowLeftIcon />
              Library
            </span>
            <strong>All books</strong>
          </Link>
        )}

        {next ? (
          <Link
            href={`/read/${next.slug}/${next.chapter}`}
            className="pager-card pager-next"
          >
            <span className="pager-label">
              Next
              <ArrowRightIcon />
            </span>
            <strong>
              {next.name} {next.chapter}
            </strong>
          </Link>
        ) : (
          <Link href="/#books" className="pager-card pager-next">
            <span className="pager-label">
              Library
              <ArrowRightIcon />
            </span>
            <strong>All books</strong>
          </Link>
        )}
      </nav>

      {drawerOpen
        ? createPortal(
            <div className="drawer-root">
              <div
                className="drawer-backdrop"
                onClick={closeDrawer}
                aria-hidden="true"
              />
              <aside
                className="drawer"
                role="dialog"
                aria-modal="true"
                aria-label="Books of the Bible"
              >
                <div className="drawer-head">
                  <div>
                    <p className="drawer-kicker">Library</p>
                    <h2 className="drawer-title">Books of the Bible</h2>
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={closeDrawer}
                    aria-label="Close book list"
                    ref={closeButtonRef}
                  >
                    <CloseIcon />
                  </button>
                </div>

                <div className="drawer-search">
                  <ReferenceJump
                    placeholder="Jump to a reference, e.g. Romans 8:28"
                    onNavigate={() => {
                      shouldRestoreFocus.current = false;
                      setDrawerOpen(false);
                    }}
                  />
                </div>

                <div className="drawer-body" ref={drawerBodyRef}>
                  {TESTAMENTS.map((testament) => {
                    const books = BOOKS.filter(
                      (item) => item.testament === testament.id,
                    );
                    return (
                      <section
                        key={testament.id}
                        className="drawer-testament"
                        aria-label={testament.title}
                      >
                        <h3>
                          {testament.title} <span>{books.length} books</span>
                        </h3>
                        <ul className="drawer-books">
                          {books.map((item) => {
                            const isCurrent = item.slug === book.slug;
                            return (
                              <li
                                key={item.slug}
                                className={isCurrent ? "is-current" : undefined}
                                ref={isCurrent ? currentBookRef : undefined}
                              >
                                <Link
                                  href={`/read/${item.slug}/${isCurrent ? chapter : 1}`}
                                  prefetch={false}
                                  className="drawer-book-link"
                                  aria-current={isCurrent ? "page" : undefined}
                                  onClick={() => {
                                    shouldRestoreFocus.current = false;
                                    setDrawerOpen(false);
                                  }}
                                >
                                  <span>{item.name}</span>
                                  <span className="drawer-book-meta">
                                    {isCurrent
                                      ? `${chapter} of ${item.chapters}`
                                      : item.chapters}
                                  </span>
                                </Link>

                                {isCurrent ? (
                                  <div className="drawer-chapters">
                                    {Array.from(
                                      { length: item.chapters },
                                      (_, index) => {
                                        const chapterNumber = index + 1;
                                        const isCurrentChapter =
                                          chapterNumber === chapter;
                                        return (
                                          <Link
                                            key={chapterNumber}
                                            href={`/read/${item.slug}/${chapterNumber}`}
                                            prefetch={false}
                                            className={`drawer-chapter${
                                              isCurrentChapter ? " is-current" : ""
                                            }`}
                                            aria-current={
                                              isCurrentChapter ? "page" : undefined
                                            }
                                            aria-label={`${item.name} chapter ${chapterNumber}`}
                                            onClick={() => {
                                              shouldRestoreFocus.current = false;
                                              setDrawerOpen(false);
                                            }}
                                          >
                                            {chapterNumber}
                                          </Link>
                                        );
                                      },
                                    )}
                                  </div>
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    );
                  })}
                </div>
              </aside>
            </div>,
            document.body,
          )
        : null}
    </main>
  );
}
