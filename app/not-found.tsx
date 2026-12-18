import Link from "next/link";
import { ArrowRightIcon } from "@/components/Icons";
import { SiteHeader } from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="not-found">
        <p className="eyebrow">Page not found</p>
        <h1>
          This page is not in <em>the Book.</em>
        </h1>
        <p className="not-found-copy">
          The address may be mistyped, or the chapter may not exist. Try
          searching for a reference like &ldquo;John 3:16&rdquo;, or browse all
          sixty-six books.
        </p>
        <div className="hero-actions">
          <Link href="/#books" className="btn btn-primary">
            Browse the books
            <ArrowRightIcon />
          </Link>
          <Link href="/" className="btn btn-ghost">
            Back to home
          </Link>
        </div>
      </main>
    </>
  );
}
