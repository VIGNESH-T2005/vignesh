import Link from "next/link";
import Image from "next/image";
import { ABOUT, SITE } from "@/data/site";
import { CERTIFICATIONS, EDUCATION, EXPERIENCE } from "@/data/journey";
import { SKILL_GROUPS, tierOf } from "@/data/skills";
import { FULL_PROJECTS } from "@/data/projects";
import { GITHUB_AS_OF, TOTALS } from "@/data/repos";
import { fmtDate } from "@/lib/cache";
import s from "./about.module.css";

export const metadata = {
  title: "About",
  description:
    "About Vignesh T: ECE student and full-stack developer working with React, ASP.NET Core, Node.js and PostgreSQL.",
  alternates: { canonical: "/about" },
};

const experience = [...EXPERIENCE].reverse();
const education = EDUCATION[0];

export default function AboutPage() {
  return (
    <div>
      <header className={`page-hero ${s.hero}`}>
        <div className="shell">
          <div className="page-meta"><span>About</span><span>{SITE.role}</span></div>

          <div className={`${s.heroGrid} grid12`}>
            <div className="col-span-12 lg:col-span-8">
              <h1 className={s.heroTitle}>{ABOUT.headline}</h1>
              <p className={s.lead}>{SITE.headline}</p>
            </div>

            <div className="col-span-12 mt-9 lg:col-span-4 lg:col-start-9 lg:mt-1">
              <figure className={s.portrait}>
                <div className={s.portraitFrame}>
                  <Image
                    src="/dp.png"
                    alt="Portrait of Vignesh T"
                    width={1254}
                    height={1254}
                    sizes="(max-width: 1023px) 190px, 240px"
                    className={s.portraitImage}
                  />
                </div>
                <figcaption className={s.portraitCaption}>
                  <span>Vignesh T</span>
                  <span>Full-stack developer</span>
                </figcaption>
              </figure>

              <dl className={s.facts}>
                <div className={s.fact}>
                  <dt className={s.factLabel}>Based</dt>
                  <dd className={s.factValue}>{SITE.location}</dd>
                </div>
                <div className={s.fact}>
                  <dt className={s.factLabel}>Studying</dt>
                  <dd className={s.factValue}>
                    {education.title}
                    <span className={s.factSub}>{education.period}</span>
                  </dd>
                </div>
                <div className={s.fact}>
                  <dt className={s.factLabel}>Focus</dt>
                  <dd className={s.factValue}>{SITE.roles[1]}</dd>
                </div>
                <div className={s.fact}>
                  <dt className={s.factLabel}>Status</dt>
                  <dd className={`${s.factValue} ${s.status}`}>
                    <span className={s.dot} aria-hidden="true" />
                    <span>{SITE.availability}</span>
                  </dd>
                </div>
              </dl>

              <div className={s.links}>
                <a href={`mailto:${SITE.email}`} className="link-underline">
                  Email
                </a>
                <a
                  href={SITE.socials.github.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline"
                >
                  GitHub ↗
                </a>
                <a
                  href={SITE.socials.linkedin.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline"
                >
                  LinkedIn ↗
                </a>
              </div>
            </div>
          </div>

          <div className={s.record}>
            <div className={s.recordCell}>
              <p className={s.recordValue}>{TOTALS.publicRepos}</p>
              <p className={s.recordLabel}>Public repositories</p>
            </div>
            <div className={s.recordCell} data-tone="signal">
              <p className={s.recordValue}>{TOTALS.commits}</p>
              <p className={s.recordLabel}>Commits</p>
            </div>
            <div className={s.recordCell} data-tone="oxide">
              <p className={s.recordValue}>{TOTALS.activeDays}</p>
              <p className={s.recordLabel}>Active days</p>
            </div>
            <p className={s.recordAsOf}>GitHub data as of {fmtDate(GITHUB_AS_OF)}</p>
          </div>
        </div>
      </header>

      <section id="background" className="shell page-section scroll-mt-28">
        <div className="grid12">
          <div className="col-span-12 md:col-span-3">
            <p className="label text-concrete/50">Background</p>
            <h2 className={`${s.sectionTitle} mt-4`}>From circuits to shipped software.</h2>
          </div>
          <div className="col-span-12 mt-8 md:col-span-8 md:col-start-5 md:mt-0">
            <p className={s.leadBody}>{ABOUT.paragraphs[0]}</p>
            <div className={s.prose}>
              {ABOUT.paragraphs.slice(1).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="method" className="shell page-section scroll-mt-28">
        <div className="grid12">
          <div className="col-span-12 md:col-span-3">
            <p className="label text-concrete/50">Method</p>
            <h2 className={`${s.sectionTitle} mt-4`}>How I work.</h2>
            <p className={s.sectionNote}>
              These are the checks I apply before calling a project finished.
            </p>
          </div>
          <ol className="col-span-12 mt-8 md:col-span-8 md:col-start-5 md:mt-0">
            {ABOUT.principles.map(([term, detail]) => (
              <li key={term} className={s.principle}>
                <div>
                  <h3 className={s.principleTitle}>{term}</h3>
                  <p className={s.principleDetail}>{detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="experience" className="shell page-section scroll-mt-28">
        <div className="grid12">
          <div className="col-span-12 md:col-span-3">
            <p className="label text-concrete/50">Experience</p>
            <h2 className={`${s.sectionTitle} mt-4`}>Where the work has happened.</h2>
          </div>
          <ol className="col-span-12 mt-8 md:col-span-8 md:col-start-5 md:mt-0">
            {experience.map((item) => (
              <li key={item.id} className={s.job}>
                <div className={s.jobMeta}>
                  <p className={s.jobPeriod}>{item.period}</p>
                  <p className={s.jobMode}>{item.mode}</p>
                </div>
                <div>
                  <h3 className={s.jobRole}>{item.role}</h3>
                  <p className={s.jobOrg}>{item.org}</p>
                  <p className={s.jobSummary}>{item.summary}</p>
                  <ul className={s.jobPoints}>
                    {item.points.map((point) => (
                      <li key={point} className={s.jobPoint}>
                        {point}
                      </li>
                    ))}
                  </ul>
                  <p className={s.jobTech}>{item.tech.join(" / ")}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="education" className="shell page-section scroll-mt-28">
        <div className="grid12">
          <div className="col-span-12 md:col-span-3">
            <p className="label text-concrete/50">Foundation</p>
            <h2 className={`${s.sectionTitle} mt-4`}>The formal record.</h2>
          </div>

          <div className="col-span-12 mt-8 md:col-span-8 md:col-start-5 md:mt-0">
            <h3 className={s.subhead}>Education</h3>
            <ul>
              {EDUCATION.map((item) => (
                <li key={item.title} className={s.eduRow}>
                  <div className={s.eduMeta}>
                    <p className={s.eduPeriod}>{item.period}</p>
                    {item.current ? <p className={s.eduCurrent}>Current</p> : null}
                  </div>
                  <div>
                    <h4 className={s.eduTitle}>{item.title}</h4>
                    <p className={s.eduPlace}>{item.place}</p>
                    <p className={s.eduDetail}>{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>

            <h3 id="certifications" className={`${s.subhead} ${s.subheadSpaced} scroll-mt-28`}>Certifications</h3>
            <ul className={s.certGrid}>
              {CERTIFICATIONS.map((item) => (
                <li key={item.title} className={s.cert}>
                  <p className={s.certMeta}>
                    {item.year} / {item.kind}
                  </p>
                  <h4 className={s.certTitle}>{item.title}</h4>
                  <p className={s.certIssuer}>{item.issuer}</p>
                  <p className={s.certRelevance}>{item.relevance}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="stack" className="shell page-section scroll-mt-28">
        <div className="grid12">
          <div className="col-span-12 md:col-span-6">
            <p className="label text-concrete/50">Stack</p>
            <h2 className={`${s.sectionTitle} mt-4`}>Stack, checked against the work.</h2>
          </div>
          <div className="col-span-12 mt-6 md:col-span-5 md:col-start-8 md:mt-0">
            <p className={s.stackIntro}>
              Every entry below appears in at least one project or repository. Core means a
              deployed full-stack project or four or more repositories. Working means at least one
              real project. Learning means practice or an AI-assisted prototype.
            </p>
          </div>
        </div>

        <div className={s.skillGrid}>
          {SKILL_GROUPS.map((group) => (
            <section key={group.id} className={s.skillGroup} aria-labelledby={`skill-${group.id}`}>
              <div className={s.skillGroupHead}>
                <h3 id={`skill-${group.id}`} className={s.skillGroupTitle}>
                  {group.title}
                </h3>
                <span className={s.skillGroupCount}>{group.items.length} skills</span>
              </div>
              <ul>
                {group.items.map((skill) => {
                  const tier = tierOf(skill);
                  return (
                    <li key={skill.name} className={s.skillRow} title={skill.note}>
                      <span className={s.skillName}>
                        {skill.name}
                        <span className="sr-only"> — {skill.note}</span>
                      </span>
                      <span className={`${s.tier} ${s[`tier${tier}`]}`}>{tier}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <p className={s.stackFoot}>
          Tiers are computed from where each skill appears in the project data; they are not
          self-assessments.
        </p>
      </section>

      <section id="direction" className="shell page-section scroll-mt-28">
        <div className="grid12">
          <div className="col-span-12 md:col-span-3">
            <p className="label text-concrete/50">Direction</p>
            <h2 className={`${s.sectionTitle} mt-4`}>Now and next.</h2>
          </div>
          <dl className="col-span-12 mt-8 md:col-span-8 md:col-start-5 md:mt-0">
            {ABOUT.focus.map(([term, detail]) => (
              <div key={term} className={s.focusRow}>
                <dt className={s.focusTerm}>{term}</dt>
                <dd className={s.focusDetail}>{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="shell pb-16 md:pb-24">
        <div className={s.cta}>
          <div>
            <p className="label text-concrete/50">Short on time</p>
            <p className={s.ctaTitle}>
              The brief is the one-screen summary. The work is the detail.
            </p>
          </div>
          <div className={s.ctaActions}>
            <Link href="/brief" className="btn">
              Read the brief
            </Link>
            <Link href="/work" className="btn btn-quiet">
              {FULL_PROJECTS.length} case studies
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
