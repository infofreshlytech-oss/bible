import Link from "next/link";
import { LogoMark } from "./Icons";
import { PreferencesMenu } from "./PreferencesMenu";
import { ReferenceJump } from "./ReferenceJump";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand" aria-label="KJV Bible — home">
          <LogoMark className="brand-mark" />
          <span className="brand-word">
            KJV <span>Bible</span>
          </span>
        </Link>

        <div className="header-search">
          <ReferenceJump />
        </div>

        <div className="header-actions">
          <PreferencesMenu />
        </div>
      </div>
    </header>
  );
}
