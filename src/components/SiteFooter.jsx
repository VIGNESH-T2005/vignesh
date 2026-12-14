import Link from "next/link";
import { SITE, SPINE } from "@/data/site";
import { GITHUB_AS_OF } from "@/data/repos";
import { fmtDate } from "@/lib/cache";

const indexLinks = [...SPINE, { href: "/brief", label: "Brief" }];

export default function SiteFooter() {
  return (
    <footer className="site-footer border-t border-concrete/15">
      <div className="shell py-16 md:py-24">
        <div className="grid12">
          <div className="col-span-12 md:col-span-5">
            <p className="label text-concrete/50">Contact</p>
            <a
              href={`mailto:${SITE.email}`}
              className="link-underline mt-5 block text-[clamp(24px,3.2vw,40px)] font-medium leading-[1.15] tracking-[-0.02em]"
            >
              {SITE.email}
            </a>
            <p className="mt-5 max-w-sm text-[15px] leading-7 text-concrete/60">
              {SITE.availability}.
            </p>
          </div>

          <div className="col-span-6 mt-12 md:col-span-3 md:col-start-6 md:mt-0">
            <p className="label text-concrete/50">Index</p>
            <ul className="mt-5 space-y-2.5">
              {indexLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-underline text-[15px] leading-6">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-6 mt-12 md:col-span-2 md:col-start-9 md:mt-0">
            <p className="label text-concrete/50">Elsewhere</p>
            <ul className="mt-5 space-y-2.5">
              <li>
                <a
                  href={SITE.socials.github.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-[15px] leading-6"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href={SITE.socials.linkedin.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline text-[15px] leading-6"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={SITE.resume} download="Vignesh-T-Resume.pdf" className="link-underline text-[15px] leading-6">
                  Résumé
                </a>
              </li>
            </ul>
          </div>

          <div className="col-span-12 md:col-span-2 md:col-start-11 md:mt-0">
            <p className="label text-concrete/50">Base</p>
            <p className="mt-5 text-[15px] leading-6 text-concrete/60">{SITE.location}</p>
            <p className="mono mt-2 text-[10px] uppercase tracking-[0.12em] text-concrete/40">
              {SITE.role}
            </p>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-concrete/10 pt-5 sm:flex-row sm:items-baseline sm:justify-between">
          <p className="mono text-[10px] uppercase leading-4 tracking-[0.12em] text-concrete/40">
            © {new Date().getFullYear()} {SITE.name}
          </p>
          <p className="mono text-[10px] uppercase leading-4 tracking-[0.12em] text-concrete/40">
            GitHub data as of {fmtDate(GITHUB_AS_OF)}
          </p>
        </div>
      </div>
    </footer>
  );
}
