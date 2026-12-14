import Link from "next/link";
import { notFound } from "next/navigation";
import { FULL_PROJECTS, getProject, projectStats } from "@/data/projects";
import { GITHUB_AS_OF } from "@/data/repos";
import ArchitectureCutaway from "@/components/ArchitectureCutaway";
import { fmtDate } from "@/lib/cache";
import c from "./case-study.module.css";

export const dynamicParams = false;

export const generateStaticParams = () => FULL_PROJECTS.map((project) => ({ slug: project.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: `${project.tagline}. ${project.summary}`.slice(0, 190),
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: `${project.title} — ${project.tagline}`,
      description: project.summary.slice(0, 190),
    },
  };
}

function buildWindow(stats) {
  if (!stats.first) return "Not published";
  if (stats.first === stats.last) return fmtDate(stats.first);
  return `${fmtDate(stats.first)} → ${fmtDate(stats.last)}`;
}

export default async function CaseStudyPage({ params }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const stats = projectStats(project);
  const index = FULL_PROJECTS.findIndex((item) => item.slug === project.slug);
  const next = FULL_PROJECTS[(index + 1) % FULL_PROJECTS.length];

  return (
    <main>
      <header className="border-b border-concrete/15">
        <div className="shell">
          <div className="flex items-center justify-between gap-4 border-b border-concrete/10 py-4">
            <Link href="/work" className="label text-concrete/55 transition-colors hover:text-signal">
              ← Work
            </Link>
            <p className="label text-concrete/35">
              {project.tier} / {project.category}
            </p>
          </div>

          <div className="grid12 pb-10 pt-10 md:pb-14 md:pt-16">
            <div className="col-span-12 lg:col-span-8">
              <h1 className={c.title}>{project.title}</h1>
              <p className={c.tagline}>{project.tagline}</p>
            </div>

            <div className="col-span-12 mt-8 lg:col-span-3 lg:col-start-10 lg:mt-0">
              <p className={c.status}>
                <span className={c.dot} aria-hidden="true" />
                {project.status}
              </p>
              <p className={c.role}>{project.role}</p>
              <div className={c.links}>
                {project.live ? (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn"
                  >
                    Live site ↗
                  </a>
                ) : null}
                {stats.repos.map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={c.repoLink}
                    title={repo.label}
                  >
                    {repo.name} ↗
                  </a>
                ))}
              </div>
            </div>
          </div>

          <dl className={c.meta}>
            <div className={c.metaCell}>
              <dt className={c.metaLabel}>Build window</dt>
              <dd className={c.metaValue}>{buildWindow(stats)}</dd>
            </div>
            {stats.commits > 0 ? (
              <div className={c.metaCell}>
                <dt className={c.metaLabel}>Commits</dt>
                <dd className={c.metaValue}>{stats.commits}</dd>
              </div>
            ) : null}
            <div className={c.metaCell}>
              <dt className={c.metaLabel}>Repositories</dt>
              <dd className={c.metaValue}>{stats.repos.length}</dd>
            </div>
          </dl>

          <p className={c.stack}>{project.stack.join(" / ")}</p>
          <p className={c.asOf}>GitHub data as of {fmtDate(GITHUB_AS_OF)}</p>
        </div>
      </header>

      <section className="shell py-14 md:py-20">
        <div className="grid12">
          <div className="col-span-12 md:col-span-7">
            <h2 className="label text-concrete/45">Overview</h2>
            <p className={c.lead}>{project.summary}</p>
          </div>
          <div className="col-span-12 mt-10 md:col-span-4 md:col-start-9 md:mt-0">
            <h2 className="label text-concrete/45">The problem</h2>
            <p className={c.body}>{project.problem}</p>
          </div>
        </div>
      </section>

      {project.architecture ? (
        <section className="shell border-t border-concrete/15 py-14 md:py-20">
          <div className={c.sectionHead}>
            <h2 className={c.sectionTitle}>The stack, in section.</h2>
            <span className={c.sectionNum}>01</span>
          </div>
          <ArchitectureCutaway architecture={project.architecture} />
        </section>
      ) : null}

      {project.features?.length ? (
        <section className="shell border-t border-concrete/15 py-14 md:py-20">
          <div className="grid12">
            <div className="col-span-12 md:col-span-3">
              <h2 className={c.sectionTitle}>What it does.</h2>
            </div>
            <div className="col-span-12 mt-8 md:col-span-8 md:col-start-5 md:mt-0">
              <ul className="grid gap-x-10 sm:grid-cols-2">
                {project.features.map((feature, i) => (
                  <li key={feature} className={c.feature}>
                    <span className={c.featureNum} aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className={c.featureText}>{feature}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ) : null}

      {project.decisions?.length ? (
        <section className="shell border-t border-concrete/15 py-14 md:py-20">
          <div className="grid12">
            <div className="col-span-12 md:col-span-3">
              <h2 className={c.sectionTitle}>What I chose, and why.</h2>
            </div>
            <div className="col-span-12 mt-8 md:col-span-8 md:col-start-5 md:mt-0">
              <dl>
                {project.decisions.map(([term, detail], i) => (
                  <div key={term} className={c.decision}>
                    <dt className={c.decisionTerm}>
                      <span className={c.decisionNum} aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{term}</span>
                    </dt>
                    <dd className={c.decisionDetail}>{detail}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      ) : null}

      {project.limitations?.length ? (
        <section className="shell border-t border-concrete/15 py-14 md:py-20">
          <div className="grid12">
            <div className="col-span-12 md:col-span-3">
              <h2 className={c.sectionTitle}>What it does not do.</h2>
            </div>
            <div className="col-span-12 mt-8 md:col-span-8 md:col-start-5 md:mt-0">
              <div className={c.limits}>
                <ul>
                  {project.limitations.map((limit) => (
                    <li key={limit} className={c.limitItem}>
                      <span className={c.limitMark} aria-hidden="true">
                        —
                      </span>
                      <span>{limit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {project.milestones?.length ? (
        <section className="shell border-t border-concrete/15 py-14 md:py-20">
          <div className="grid12">
            <div className="col-span-12 md:col-span-3">
              <h2 className={c.sectionTitle}>Build log.</h2>
            </div>
            <ol className="col-span-12 mt-8 md:col-span-8 md:col-start-5 md:mt-0">
              {project.milestones.map((milestone) => (
                <li key={`${milestone.date}-${milestone.title}`} className={c.milestone}>
                  <p className={c.milestoneDate}>{fmtDate(milestone.date)}</p>
                  <div>
                    <h3 className={c.milestoneTitle}>{milestone.title}</h3>
                    <p className={c.milestoneDetail}>{milestone.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section className="shell border-t border-concrete/15 py-14 md:py-20">
        <Link href={`/work/${next.slug}`} className={c.next}>
          <p className="label text-concrete/45">
            Next case study / {String(((index + 1) % FULL_PROJECTS.length) + 1).padStart(2, "0")}
          </p>
          <div className={c.nextRow}>
            <h2 className={c.nextTitle}>{next.title}</h2>
            <span className={c.nextArrow} aria-hidden="true">
              →
            </span>
          </div>
          <p className={c.nextTagline}>{next.tagline}</p>
        </Link>
      </section>
    </main>
  );
}
