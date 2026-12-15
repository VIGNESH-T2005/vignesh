"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SPINE } from "@/data/site";
import s from "./site-chrome.module.css";

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className={`site-header ${s.header}`}>
      <div className={s.inner}>
        <Link href="/" className={s.brand} aria-label="Vignesh T, home">
          <span className={s.brandMark} aria-hidden="true">
            V
          </span>
          <span className={s.brandName}>VIGNESH T</span>
        </Link>

        <nav className={s.nav} aria-label="Primary">
          <ul className={s.links}>
            {SPINE.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`${s.link} ${active ? s.linkActive : ""}`}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <Link href="/brief" className={s.cta}>
          Brief <span className={s.arrow} aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}
