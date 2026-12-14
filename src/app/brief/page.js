import Link from "next/link";
import { SITE } from "@/data/site";
import { PROJECTS_BY_WEIGHT } from "@/data/projects";
import { CERTIFICATIONS, EDUCATION, EXPERIENCE } from "@/data/journey";
import { SKILL_GROUPS, tierOf } from "@/data/skills";
import { GITHUB_AS_OF, TOTALS } from "@/data/repos";
import { fmtDate } from "@/lib/cache";
import BriefActions from "@/components/BriefActions";
import s from "./brief.module.css";

export const metadata = {
  title: "Brief",
  description:
    "One-screen summary for recruiters: selected full-stack work, experience, education, core stack and contact details for Vignesh T.",
  alternates: { canonical: "/brief" },
};

const selectedWork = PROJECTS_BY_WEIGHT.slice(0, 4);

const coreStack = SKILL_GROUPS.flatMap((group) =>
  group.items
    .filter((skill) => tierOf(skill) === "Core")
    .map((skill) => skill.name)
    .slice(0, 2),
);

export default function BriefPage() {
  return (
    <main className={s.page}>
      <div className="shell">
        <article className={s.sheet} aria-labelledby="brief-name">
          <div className={s.topline}>
            <p className="label text-concrete/55">Brief / 01</p>
            <p className="mono text-[9.5px] uppercase tracking-[0.12em] text-concrete/40">
              Updated {fmtDate(GITHUB_AS_OF)}
            </p>
          </div>

          <h1 id="brief-name" className={s.name}>
            Vignesh T
          </h1>

          <p className={s.lead}>{SITE.headline}</p>

          <ul className={s.contact}>
            <li>
              <a href={`mailto:${SITE.email}`} className="link-underline">
                {SITE.email}
              </a>
            </li>
            <li>
              <a
                href={SITE.socials.github.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline"
              >
                {SITE.socials.github.href.replace("https://", "")}
              </a>
            </li>
            <li>
              <a
                href={SITE.socials.linkedin.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline"
              >
                {SITE.socials.linkedin.href
                  .replace("https://www.", "")
                  .replace("https://", "")
                  .replace(/\/$/, "")}
              </a>
            </li>
            <li className="text-concrete/50">{SITE.location}</li>
          </ul>

          <p className={s.proof}>
            <span>
              <strong>{TOTALS.publicRepos}</strong> public repositories
            </span>
            <span>
              <strong>{TOTALS.commits}</strong> commits
            </span>
            <span>
              <strong>{TOTALS.activeDays}</strong> active days
            </span>
            <span>GitHub data as of {fmtDate(GITHUB_AS_OF)}</span>
          </p>

          <div className={s.body}>
            <div className={s.main}>
              <section className={s.section}>
                <h2 className={s.heading}>
                  <span>Profile</span>
                  <span>01</span>
                </h2>
                <p className={s.profile}>{SITE.intro}</p>
              </section>

              <section className={s.section}>
                <h2 className={s.heading}>
                  <span>Selected work</span>
                  <span>02</span>
                </h2>
                <ol className={s.workList}>
                  {selectedWork.map((project, index) => (
                    <li key={project.slug} className={s.workRow}>
                      <span className={s.workIndex} aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h3>
                          <Link href={`/work/${project.slug}`} className={s.workTitle}>
                            {project.title}
                          </Link>
                        </h3>
                        <p className={s.workTagline}>{project.tagline}</p>
                      </div>
                      <span className={s.workStatus}>{project.status}</span>
                    </li>
                  ))}
                </ol>
                <Link href="/work" className={`${s.allLink} link-underline`}>
                  All work and case studies
                </Link>
              </section>
            </div>

            <div className={s.side}>
              <section className={s.section}>
                <h2 className={s.heading}>
                  <span>Experience &amp; training</span>
                  <span>03</span>
                </h2>
                <ul className={s.entries}>
                  {EXPERIENCE.map((item) => (
                    <li key={item.id}>
                      <p className={s.entryTitle}>{item.role}</p>
                      <p className={s.entryMeta}>
                        {item.org} · {item.period}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>

              <section className={s.section}>
                <h2 className={s.heading}>
                  <span>Education</span>
                  <span>04</span>
                </h2>
                <p className={s.entryTitle}>{EDUCATION[0].title}</p>
                <p className={s.entryMeta}>{EDUCATION[0].place}</p>
                <p className={s.entryMeta}>
                  {EDUCATION[0].period} · {EDUCATION[0].detail}
                </p>
              </section>

              <section className={s.section}>
                <h2 className={s.heading}>
                  <span>Core stack</span>
                  <span>05</span>
                </h2>
                <p className={s.stack}>{coreStack.join(" · ")}</p>
              </section>

              <section className={s.section}>
                <h2 className={s.heading}>
                  <span>Certifications</span>
                  <span>06</span>
                </h2>
                <ul className={s.entries}>
                  {CERTIFICATIONS.slice(0, 2).map((item) => (
                    <li key={item.title}>
                      <p className={s.entryMeta}>
                        <span className="text-concrete/75">{item.title}</span> · {item.issuer},{" "}
                        {item.year}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>

          <div className={s.foot}>
            <p className={s.availability}>
              <span className={s.dot} aria-hidden="true" />
              {SITE.availability}
            </p>
            <BriefActions />
          </div>
        </article>
      </div>
    </main>
  );
}
