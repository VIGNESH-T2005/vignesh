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
    <div>
      <header className="page-hero">
        <div className="shell">
          <div className="page-meta">
            <span>Notes</span>
            <span>Engineering notes</span>
          </div>

          <div className={`${s.heroGrid} grid12`}>
            <h1 className="page-title col-span-12 lg:col-span-8">
              FIELD NOTES
              <br />
              <em>FROM THE BUILD.</em>
            </h1>

            <div className="col-span-12 mt-7 lg:col-span-4 lg:mt-1">
              <p className={s.lead}>
                Write-ups on the parts that were not obvious: protecting paid video, retrying a
                payment webhook without enrolling twice, and building a first Node API.
              </p>
            </div>
          </div>
        </div>
      </header>

      <section className={`shell ${s.listSection}`}>
        <div className={`section-label ${s.listHead}`}>
          <span>Index</span>
          <span>Newest first</span>
        </div>

        <ol className={s.list}>
          {NOTES.map((post) => {
            const project = getProject(post.project);
            return (
              <li key={post.slug} className={s.row}>
                <Link href={`/notes/${post.slug}`} className={s.rowLink}>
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
          <p className={s.endText}>
            The notes come from the work. <em>The work has the detail.</em>
          </p>
          <Link href="/work" className="btn">
            {FULL_PROJECTS.length} case studies ↗
          </Link>
        </div>
      </section>
    </div>
  );
}
