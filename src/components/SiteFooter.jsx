import Link from "next/link";
import { SITE, SPINE } from "@/data/site";
import { GITHUB_AS_OF } from "@/data/repos";
import { fmtDate } from "@/lib/cache";
import s from "./site-chrome.module.css";

const indexLinks = [...SPINE, { href: "/brief", label: "Brief" }];

export default function SiteFooter() {
  return (
    <footer className={`site-footer ${s.footer}`}>
      <div className={s.wrap}>
        <div className={s.contactRow}>
          <div>
            <p className={s.footerKicker}>Next step</p>
            <p className={s.footerTitle}>
              LET&apos;S BUILD <em>TOGETHER.</em>
            </p>
          </div>
          <a className={s.mail} href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
        </div>

        <div className={s.grid}>
          <div>
            <p className={s.footerBrand}>VIGNESH T</p>
            <p className={s.footerNote}>
              Full Stack Developer — {SITE.location}. {SITE.availability}.
            </p>
          </div>

          <nav aria-label="Site pages">
            <p className={s.colLabel}>Pages</p>
            <ul className={s.colList}>
              {indexLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className={s.colLabel}>Elsewhere</p>
            <ul className={s.colList}>
              <li>
                <a href={SITE.socials.github.href} target="_blank" rel="noopener noreferrer">
                  GitHub <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <a href={SITE.socials.linkedin.href} target="_blank" rel="noopener noreferrer">
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <a href={SITE.socials.leetcode.href} target="_blank" rel="noopener noreferrer">
                  LeetCode <span aria-hidden="true">↗</span>
                </a>
              </li>
              <li>
                <a href={SITE.resume} download="Vignesh-T-Resume.pdf">
                  Résumé (PDF)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className={s.bottom}>
          <span>© {new Date().getFullYear()} Vignesh T</span>
          <span>GitHub data as of {fmtDate(GITHUB_AS_OF)}</span>
          <a href="#main">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
