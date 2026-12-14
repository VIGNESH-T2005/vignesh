import Link from "next/link";
import { notFound } from "next/navigation";
import { POSTS, getPost, readingMinutes } from "@/data/blog";
import { getProject, projectStats } from "@/data/projects";
import { fmtDate } from "@/lib/cache";
import s from "./note.module.css";

export const dynamicParams = false;

export const generateStaticParams = () => POSTS.map((post) => ({ slug: post.slug }));

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/notes/${post.slug}` },
    openGraph: {
      type: "article",
      publishedTime: post.date,
      title: post.title,
      description: post.summary,
    },
  };
}

function Block({ block }) {
  if (block.t === "h") return <h2 className={s.bodyHead}>{block.v}</h2>;
  if (block.t === "code") {
    return (
      <pre className={s.code}>
        <code>{block.v}</code>
      </pre>
    );
  }
  if (block.t === "ul") {
    return (
      <ul className={s.bodyList}>
        {block.v.map((item) => (
          <li key={item} className={s.bodyItem}>
            <span className={s.bodyMark} aria-hidden="true">
              —
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  }
  return <p className={s.bodyText}>{block.v}</p>;
}

export default async function NotePage({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const project = getProject(post.project);
  const repo = project ? projectStats(project).repos[0] : null;
  const index = POSTS.findIndex((item) => item.slug === post.slug);
  const next = POSTS[(index + 1) % POSTS.length];

  return (
    <main>
      <header className={s.hero}>
        <div className="shell">
          <div className={s.topline}>
            <Link href="/notes" className="label text-concrete/55 transition-colors hover:text-signal">
              ← Notes
            </Link>
            <p className="label text-concrete/35">
              Note {String(index + 1).padStart(2, "0")} / {String(POSTS.length).padStart(2, "0")}
            </p>
          </div>

          <div className={`${s.heroGrid} grid12`}>
            <div className="col-span-12 lg:col-span-9">
              <p className={s.kicker}>{post.tags.join(" / ")}</p>
              <h1 className={s.title}>{post.title}</h1>
              <p className={s.summary}>{post.summary}</p>
            </div>
          </div>

          <dl className={s.meta}>
            <div className={s.metaCell}>
              <dt className={s.metaLabel}>Written</dt>
              <dd className={s.metaValue}>{fmtDate(post.date)}</dd>
            </div>
            <div className={s.metaCell}>
              <dt className={s.metaLabel}>Reading</dt>
              <dd className={s.metaValue}>{readingMinutes(post)} min</dd>
            </div>
            <div className={s.metaCell}>
              <dt className={s.metaLabel}>Built in</dt>
              <dd className={s.metaValue}>
                {project ? (
                  <Link href={`/work/${project.slug}`} className={s.metaLink}>
                    {project.title} →
                  </Link>
                ) : (
                  "Independent"
                )}
              </dd>
            </div>
            {repo ? (
              <div className={`${s.metaCell} ${s.metaCellEnd}`}>
                <dt className={s.metaLabel}>Code</dt>
                <dd className={s.metaValue}>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={s.metaLink}
                  >
                    {repo.name} ↗
                  </a>
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
      </header>

      <article className="shell">
        <div className={`${s.layout} grid12`}>
          <aside className={s.rail}>
            <p className={s.railLabel}>In this note</p>
            <ol className={s.railList}>
              {post.body
                .filter((block) => block.t === "h")
                .map((block) => (
                  <li key={block.v} className={s.railItem}>
                    {block.v}
                  </li>
                ))}
            </ol>
          </aside>

          <div className={s.body}>
            {post.body.map((block, i) => (
              <Block key={`${block.t}-${i}`} block={block} />
            ))}
            <p className={s.source}>
              Every statement describes code in the public repository. Dates are commit dates, not
              publish dates.
            </p>
          </div>
        </div>
      </article>

      <nav className={`shell ${s.foot}`} aria-label="Notes">
        <Link href="/notes" className={s.footBack}>
          ← All notes
        </Link>
        <Link href={`/notes/${next.slug}`} className={s.next}>
          <p className="label text-concrete/45">Next note</p>
          <span className={s.nextTitle}>{next.title}</span>
        </Link>
      </nav>
    </main>
  );
}
