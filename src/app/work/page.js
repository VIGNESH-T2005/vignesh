import Link from "next/link";
import { COMPACT_PROJECTS, FULL_PROJECTS, PROJECTS } from "@/data/projects";
import { ALL_REPOS, GITHUB_AS_OF, gh } from "@/data/repos";
import { fmtDate } from "@/lib/cache";
import s from "./work.module.css";

export const metadata = {
  title: "Work",
  description:
    "Full-stack case studies and compact builds by Vignesh T, ordered strongest first and linked to each project's code.",
  alternates: { canonical: "/work" },
};

const autoRepos = ALL_REPOS.filter((repo) => !repo.project && repo.kind !== "meta").sort((a, b) =>
  b.pushedAt.localeCompare(a.pushedAt),
);

const smallBuilds = COMPACT_PROJECTS.filter((project) => project.tier === "Small builds");
const practice = COMPACT_PROJECTS.filter((project) => project.tier === "Practice");

function CompactGroup({ title, items, count }) {
  return (
    <div className={s.compactGroup}>
      <div className={s.compactHead}>
        <h3>{title}</h3>
        <span>{String(count).padStart(2, "0")}</span>
      </div>
      <ul className={s.compactList}>
        {items.map((project) => {
          const repo = project.repos?.[0]?.name;
          return (
            <li key={project.slug} id={project.slug} className={s.compactRow}>
              <div>
                {repo ? (
                  <a
                    href={gh(repo)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={s.compactTitle}
                  >
                    {project.title} <span className={s.compactArrow}>↗</span>
                  </a>
                ) : (
                  <span className={s.compactTitle}>{project.title}</span>
                )}
                <p className={s.compactTagline}>{project.tagline}</p>
              </div>
              <span className={s.compactMeta}>
                {project.category} / {project.stack[0]}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function WorkPage() {
  return (
    <div>
      <header className="page-hero">
        <div className="shell">
          <div className="page-meta">
            <span>Work</span>
            <span>
              {FULL_PROJECTS.length} case studies / {COMPACT_PROJECTS.length} compact builds
            </span>
          </div>

          <div className={s.heroGrid}>
            <h1 className="page-title">
              SELECTED
              <br />
              <em>WORK.</em>
            </h1>
            <div className={s.heroSide}>
              <p className={s.heroLede}>
                {PROJECTS.length} projects, ordered strongest first. Flagship and Major builds open
                into full case studies; compact builds and practice work link straight to their
                repositories.
              </p>
              <div className={s.heroActions}>
                <a href="#case-studies" className="btn">
                  Case studies ↓
                </a>
                <Link href="/brief" className="btn btn-quiet">
                  Read the brief ↗
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section id="case-studies" className={`shell ${s.caseSection}`}>
        <div className="section-label">
          <span>01 / Case studies</span>
          <span>{FULL_PROJECTS.length} full builds</span>
        </div>

        <ol className={s.grid}>
          {FULL_PROJECTS.map((project, index) => (
            <li key={project.slug} id={project.slug} className={s.cardItem}>
              <Link href={`/work/${project.slug}`} className={s.card}>
                <div className={s.cardTop}>
                  <span className={s.cardNo}>{String(index + 1).padStart(2, "0")}</span>
                  <span>
                    {project.tier} / {project.category}
                  </span>
                </div>
                <h2 className={s.cardTitle}>{project.title}</h2>
                <p className={s.cardTagline}>{project.tagline}</p>
                <div className={s.cardBottom}>
                  <p className={s.cardStack}>{project.stack.slice(0, 5).join(" / ")}</p>
                  <span className={s.cardStatus}>{project.status}</span>
                </div>
                <span className={s.cardCta}>
                  Open case study <span aria-hidden="true">↗</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section id="compact" className={`shell ${s.compactSection}`}>
        <div className={s.compactGrid}>
          <div className={s.compactAside}>
            <div className="section-label">
              <span>02 / Compact</span>
              <span>{COMPACT_PROJECTS.length} builds</span>
            </div>
            <h2 className={s.compactHeading}>
              Small builds,
              <br />
              real practice.
            </h2>
            <p className={s.compactIntro}>
              Focused utilities and learning builds. Each row opens the public repository where the
              code lives.
            </p>
          </div>

          <div className={s.compactGroups}>
            <CompactGroup title="Small builds" items={smallBuilds} count={smallBuilds.length} />
            <CompactGroup title="Practice" items={practice} count={practice.length} />
          </div>
        </div>
      </section>

      {autoRepos.length > 0 ? (
        <section className={`shell ${s.autoSection}`}>
          <div className="section-label">
            <span>03 / Repository ledger</span>
            <span>{autoRepos.length} recent</span>
          </div>
          <p className={s.autoIntro}>
            Recent public repositories beyond the curated list, newest push first.
          </p>
          <ul className={s.autoList}>
            {autoRepos.map((repo) => (
              <li key={repo.name} className={s.autoRow}>
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={s.autoName}
                >
                  {repo.name} <span aria-hidden="true">↗</span>
                </a>
                <p className={s.autoSummary}>{repo.summary}</p>
                <p className={s.autoMeta}>
                  {repo.language ?? "No primary language"} / {repo.commits} commits / pushed{" "}
                  {fmtDate(repo.pushedAt)}
                </p>
              </li>
            ))}
          </ul>
          <p className={s.asOf}>GitHub data as of {fmtDate(GITHUB_AS_OF)}</p>
        </section>
      ) : null}

      <section className={`shell ${s.ctaSection}`}>
        <div className={s.cta}>
          <div>
            <p className={s.ctaLabel}>Short on time?</p>
            <p className={s.ctaTitle}>
              The brief fits the work, experience and stack <em>on one screen.</em>
            </p>
          </div>
          <Link href="/brief" className="btn">
            Read the brief ↗
          </Link>
        </div>
      </section>
    </div>
  );
}
