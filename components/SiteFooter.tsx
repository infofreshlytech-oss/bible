import Link from "next/link";
import { LogoMark } from "./Icons";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <Link href="/" className="footer-brand">
          <LogoMark />
          <span>KJV Bible</span>
        </Link>
        <p>
          The Holy Bible in the King James Version · Public domain text
        </p>
      </div>
    </footer>
  );
}
