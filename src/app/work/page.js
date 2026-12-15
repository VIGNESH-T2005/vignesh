import Link from "next/link";
import { COMPACT_PROJECTS, FULL_PROJECTS, PROJECTS } from "@/data/projects";
import { ALL_REPOS, GITHUB_AS_OF, gh } from "@/data/repos";
import { fmtDate } from "@/lib/cache";
import s from "./work.module.css";

export const metadata = {
  title: "Work",
  description:
    "Sixteen projects, strongest first: seven full-stack case studies and nine compact builds, each linked to its public repository.",
  alternates: { canonical: "/work" },
};

const autoRepos = ALL_REPOS.filter((repo) => !repo.project && repo.kind !== "meta").sort((a, b) =>
  b.pushedAt.localeCompare(a.pushedAt),
);

const smallBuilds = COMPACT_PROJECTS.filter((project) => project.tier === "Small builds");
const practice = COMPACT_PROJECTS.filter((project) => project.tier === "Practice");

function CompactGroup({ title, items }) {
  return (
    <div className={s.compactGroup}>
      <div className={s.compactHead}>
        <h3 className="label text-concrete/55">{title}</h3>
      </div>
      <ul>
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
      <header className={s.hero}>
        <div className="shell">
          <div className="flex flex-col gap-2 pb-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <p className="label text-concrete/55">Work</p>
            <p className="label text-concrete/35">Flagship → Major → Compact</p>
          </div>

          <div className="grid12 pt-10 md:pt-16">
            <h1 className="type-h1 col-span-12 lg:col-span-9">
              {PROJECTS.length} projects.
              <br />
              {FULL_PROJECTS.length} full case studies.
            </h1>
            <div className="col-span-12 mt-7 lg:col-span-3 lg:mt-1">
              <p className="text-[15px] leading-7 text-concrete/60">
                Ordered by weight, not by date. Flagship and Major projects have full case studies.
                Small builds and practice stay here as compact rows with their repositories.
              </p>
              <p className="mono mt-5 text-[9px] uppercase leading-4 tracking-[0.12em] text-concrete/35">
                Weights set once · order stays fixed
              </p>
            </div>
          </div>

          <div className="mt-12 flex items-baseline justify-between gap-4 py-3">
            <p className="label text-concrete/55">Case studies</p>
          </div>
        </div>
      </header>

      <section className="shell">
        <ol>
          {FULL_PROJECTS.map((project) => (
            <li key={project.slug} id={project.slug} className={s.row}>
              <Link href={`/work/${project.slug}`} className={s.rowLink}>
                <div className={s.rowGrid}>
                  <div>
                    <div className={s.titleRow}>
                      <h2 className={s.title}>{project.title}</h2>
                      <span className={s.tier}>{project.tier}</span>
                    </div>
                    <p className={s.tagline}>{project.tagline}</p>
                    <p className={s.stack}>
                      {project.stack.slice(0, 4).join(" / ")}
                    </p>
                  </div>
                  <div className={s.rowMeta}>
                    <p className={s.status}>{project.status}</p>
                    <p className={s.category}>{project.category}</p>
                    <span className={s.arrow}>Case study →</span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="shell py-16 md:py-24">
        <div className="grid12">
          <div className="col-span-12 md:col-span-3">
            <p className="label text-concrete/55">Compact</p>
            <h2 className="type-h2 mt-4">Small builds and practice.</h2>
            <p className={`${s.compactIntro} mt-5 max-w-xs text-[15px] leading-7 text-concrete/55`}>
              No case-study pages here. Each row opens the repository, where the work actually lives.
            </p>
          </div>
          <div className="col-span-12 mt-10 md:col-span-8 md:col-start-5 md:mt-0">
            <CompactGroup title="Small builds" items={smallBuilds} />
            <CompactGroup title="Practice" items={practice} />
          </div>
        </div>
      </section>

      {autoRepos.length > 0 ? (
        <section className="shell pb-16 md:pb-24">
          <div className="pt-6">
            <div className="flex items-baseline justify-between gap-4">
              <p className="label text-concrete/55">New repositories</p>
            </div>
            <p className="mt-3 max-w-xl text-[14px] leading-6 text-concrete/50">
              Public repositories that have not been given a weight or tier yet. They stay in this
              ledger until they are promoted into the curated list.
            </p>
            <ul className="mt-4">
              {autoRepos.map((repo) => (
                <li key={repo.name} className={s.autoRow}>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={s.autoName}
                  >
                    {repo.name} ↗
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
          </div>
        </section>
      ) : null}

      <section className="shell pb-20 md:pb-24">
        <div className="flex flex-col gap-6 pt-8 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-[15px] leading-7 text-concrete/60">
            Recruiting, or short on time? The brief condenses the work, experience and stack into one
            printable screen.
          </p>
          <Link href="/brief" className="btn">
            Read the brief
          </Link>
        </div>
      </section>
    </div>
  );
}
