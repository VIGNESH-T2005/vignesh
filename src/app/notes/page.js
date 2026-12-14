import Link from "next/link";
import { POSTS, readingMinutes } from "@/data/blog";
import { FULL_PROJECTS, getProject } from "@/data/projects";
import { fmtDate } from "@/lib/cache";
import s from "./notes.module.css";

export const metadata = {
  title: "Notes",
  description:
    "Engineering notes by Vignesh T on protecting paid course content, idempotent Stripe webhooks and building an Express API.",
  alternates: { canonical: "/notes" },
};

const NOTES = POSTS;

export default function NotesPage() {
  return (
    <main>
      <header className={s.hero}>
        <div className="shell">
          <div className={s.topline}>
            <p className="label text-concrete/55">Notes / 04</p>
            <p className="label text-concrete/35">Engineering notes / {NOTES.length}</p>
          </div>

          <div className={`${s.heroGrid} grid12`}>
            <h1 className="type-h1 col-span-12 lg:col-span-8">
              Field notes
              <br />
              from the build.
            </h1>

            <div className="col-span-12 mt-7 lg:col-span-4 lg:mt-1">
              <p className={s.lead}>
                Write-ups on the parts that were not obvious: protecting paid video, retrying a
                payment webhook without enrolling twice, and building a first Node API.
              </p>
              <p className={s.note}>
                Each note describes code in a public repository. Dates are commit dates, not publish
                dates.
              </p>
            </div>
          </div>
        </div>
      </header>

      <section className="shell pb-16 md:pb-24">
        <div className={s.listHead}>
          <p className="label text-concrete/50">01 / Index</p>
          <p className="label text-concrete/30">Newest first</p>
        </div>

        <ol className={s.list}>
          {NOTES.map((post, index) => {
            const project = getProject(post.project);
            return (
              <li key={post.slug} className={s.row}>
                <Link href={`/notes/${post.slug}`} className={s.rowLink}>
                  <span className={s.rowNum} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className={s.rowMain}>
                    <p className={s.rowMeta}>
                      {fmtDate(post.date)} · {readingMinutes(post)} min read
                    </p>
                    <h2 className={s.rowTitle}>{post.title}</h2>
                    <p className={s.rowSummary}>{post.summary}</p>
                  </div>

                  <div className={s.rowSide}>
                    <p className={s.rowProject}>{project ? project.title : "Independent"}</p>
                    <p className={s.rowTags}>{post.tags.join(" / ")}</p>
                    <span className={s.rowArrow} aria-hidden="true">
                      →
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>

        <div className={s.end}>
          <p className={s.endText}>The notes come from the work. The work has the detail.</p>
          <Link href="/work" className="link-underline">
            {FULL_PROJECTS.length} case studies →
          </Link>
        </div>
      </section>
    </main>
  );
}
