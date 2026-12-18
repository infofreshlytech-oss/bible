import Link from "next/link";
import { BookBrowser } from "@/components/BookBrowser";
import { ContinueReading } from "@/components/ContinueReading";
import { ArrowRightIcon, OrnamentIcon } from "@/components/Icons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { TOTAL_BOOKS, TOTAL_CHAPTERS } from "@/lib/books";
import { getVerseOfTheDay } from "@/lib/daily-verse";

export default async function HomePage() {
  const verse = await getVerseOfTheDay();

  return (
    <>
      <SiteHeader />

      <main id="main">
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="eyebrow reveal">King James Version · 1611</span>
              <h1 className="hero-title reveal reveal-1">
                <span>The Holy</span>
                <em>Bible</em>
              </h1>
              <p className="hero-lead reveal reveal-2">
                The complete King James Bible — every book, every chapter, every
                verse — set in a calm, uncluttered reader made for unhurried
                time in Scripture.
              </p>

              <div className="hero-actions reveal reveal-3">
                <Link href="/read/genesis/1" className="btn btn-primary">
                  Begin in Genesis
                  <ArrowRightIcon />
                </Link>
                <a href="#books" className="btn btn-ghost">
                  Browse the books
                </a>
              </div>

              <ContinueReading />

              <dl className="hero-stats reveal reveal-4">
                <div className="stat">
                  <dt>Books</dt>
                  <dd>{TOTAL_BOOKS}</dd>
                </div>
                <div className="stat">
                  <dt>Chapters</dt>
                  <dd>{TOTAL_CHAPTERS.toLocaleString("en-US")}</dd>
                </div>
                <div className="stat">
                  <dt>Verses</dt>
                  <dd>31,102</dd>
                </div>
              </dl>
            </div>

            <figure className="verse-card reveal reveal-2">
              <figcaption className="verse-card-label">
                <OrnamentIcon />
                Verse of the day
              </figcaption>
              <blockquote className="verse-card-quote">
                <p>{verse.text}</p>
              </blockquote>
              <div className="verse-card-foot">
                <Link href={verse.href} className="verse-card-ref">
                  {verse.reference}
                </Link>
                <Link href={verse.href} className="verse-card-link">
                  Read in context
                  <ArrowRightIcon />
                </Link>
              </div>
            </figure>
          </div>
        </section>

        <BookBrowser />

        <section className="kjv-note" aria-labelledby="kjv-note-title">
          <div className="container">
            <div className="kjv-note-inner">
              <div>
                <span className="eyebrow">About this edition</span>
                <h2 id="kjv-note-title">
                  The <em>King James Version.</em>
                </h2>
              </div>
              <div>
                <p>
                  First published in 1611 under the commission of King James I,
                  the King James Version — also called the Authorized Version —
                  has shaped English worship and literature for more than four
                  centuries.
                </p>
                <p>
                  This reader presents the complete KJV text, from Genesis to
                  Revelation, without notes, commentary, or denominational
                  additions. Just the Scripture, in a quiet place to read it.
                </p>
                <div className="kjv-facts">
                  <span className="kjv-fact">66 books</span>
                  <span className="kjv-fact">1,189 chapters</span>
                  <span className="kjv-fact">31,102 verses</span>
                  <span className="kjv-fact">Public domain</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
