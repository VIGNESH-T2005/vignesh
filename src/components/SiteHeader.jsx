import Link from "next/link";
import { SITE, SPINE } from "@/data/site";

const navLinks = (extra = "") =>
  SPINE.map((item) => (
    <li key={item.href}>
      <Link
        href={item.href}
        className={`mono text-[11px] uppercase tracking-[0.14em] text-concrete/70 transition-colors duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-signal focus-visible:text-signal ${extra}`}
      >
        {item.label}
      </Link>
    </li>
  ));

export default function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-50 border-b border-concrete/15 bg-shaft">
      <div className="shell">
        <div className="flex h-14 items-center justify-between gap-6 md:grid md:h-[72px] md:grid-cols-[1fr_auto_1fr]">
          <Link href="/" className="flex items-center gap-3" aria-label={`${SITE.name}, home`}>
            <span className="flex items-center gap-[3px]" aria-hidden="true">
              <span className="block h-[7px] w-[7px] bg-signal" />
              <span className="block h-[7px] w-[3px] bg-oxide" />
            </span>
            <span className="text-[15px] font-semibold tracking-[-0.01em]">{SITE.name}</span>
            <span className="mono hidden text-[10px] uppercase tracking-[0.14em] text-concrete/40 sm:block">
              {SITE.role}
            </span>
          </Link>

          <nav className="hidden md:block" aria-label="Primary">
            <ul className="flex items-center gap-7">{navLinks()}</ul>
          </nav>

          <Link href="/brief" className="btn md:justify-self-end">
            Brief <span aria-hidden="true">/</span> PDF
          </Link>
        </div>

        <nav className="border-t border-concrete/10 md:hidden" aria-label="Primary mobile">
          <ul className="flex items-center justify-between gap-4 py-2.5">{navLinks()}</ul>
        </nav>
      </div>
    </header>
  );
}
