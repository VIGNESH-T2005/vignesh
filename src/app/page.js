import Link from "next/link";
import ContributionGrid from "@/components/home/ContributionGrid";
import StatsStrip from "@/components/home/StatsStrip";
import { DEPTH } from "@/components/home/depth";
import { SITE } from "@/data/site";
import { COMPACT_PROJECTS, FULL_PROJECTS, PROJECTS } from "@/data/projects";
import { ACHIEVEMENTS, EDUCATION } from "@/data/journey";
import { POSTS } from "@/data/blog";
import { DAILY, GITHUB_AS_OF, TOTALS } from "@/data/repos";
import { fmtDate } from "@/lib/cache";
import s from "./home.module.css";

export const metadata = {
  alternates: { canonical: "/" },
};

const topWork = FULL_PROJECTS.slice(0, 5);
const leetcode = ACHIEVEMENTS.find((item) => item.kind === "Problem solving");

const STATS = [
  {
    value: TOTALS.commits,
    label: "Commits",
    note: "Across public repositories",
    tone: "concrete",
  },
  {
    value: TOTALS.activeDays,
    label: "Contribution days",
    note: "At least one commit",
    tone: "signal",
  },
  {
    value: TOTALS.publicRepos,
    label: "Public repositories",
    note: "Curated and discovered",
    tone: "concrete",
  },
  {
    value: TOTALS.stars,
    label: "Stars",
    note: "On public repositories",
    tone: "oxide",
  },
];

const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  timeZone: "UTC",
});

function cellLevel(count) {
  if (count === 0) return "empty";
  if (count <= 2) return "low";
  if (count <= 5) return "mid";
  return "high";
}

// One column per week, Sunday first. Empty leading and trailing days are kept
// so the columns stay aligned; they render as blank cells.
function buildWeeks() {
  const first = new Date(`${TOTALS.since}T00:00:00Z`);
  const last = new Date(`${GITHUB_AS_OF}T00:00:00Z`);
  const cursor = new Date(first);
  cursor.setUTCDate(first.getUTCDate() - first.getUTCDay());

  const weeks = [];
  let lastMonth = -1;

  while (cursor <= last) {
    const days = [];
    let firstInRange = null;

    for (let index = 0; index < 7; index += 1) {
      const day = new Date(cursor);
      day.setUTCDate(cursor.getUTCDate() + index);

      if (day < first || day > last) {
        days.push(null);
        continue;
      }

      if (!firstInRange) firstInRange = day;

      const key = day.toISOString().slice(0, 10);
      const count = DAILY[key] ?? 0;
      const label = dayFormat.format(day);

      days.push({
        key,
        count,
        label,
        level: cellLevel(count),
        title: `${label} — ${count} ${count === 1 ? "commit" : "commits"}`,
      });
    }

    let month = null;
    if (firstInRange && firstInRange.getUTCMonth() !== lastMonth) {
      month = monthFormat.format(firstInRange);
      lastMonth = firstInRange.getUTCMonth();
    }

    weeks.push({ days, month });
    cursor.setUTCDate(cursor.getUTCDate() + 7);
  }

  return weeks;
}

const weeks = buildWeeks();

function ChapterHead({ label, note, tone }) {
  return (
    <div className={s.chapterHead}>
      <p className={`label ${s.chapterId}`}>
        <span className={s.chapterTick} data-tone={tone} aria-hidden="true" />
        {label}
      </p>
      <p className={`label ${s.chapterNote}`}>{note}</p>
    </div>
  );
}

export default function HomePage() {
  return (
    <div>
      <section id="surface" className={s.hero} aria-labelledby="home-name">
        <div className={s.heroBack} aria-hidden="true">
          <div className={s.heroLog}>
            <div className={s.heroLogTrack}>
              {[0, 1].map((copy) => (
                <div key={copy} className={s.heroLogGroup}>
                  {DEPTH.map((layer) => (
                    <p key={`${copy}-${layer.id}`} data-tone={layer.tone}>
                      {layer.label}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className={`shell ${s.heroInner}`}>
          <div className={s.heroMeta}>
            <p className="label text-concrete/55">Portfolio</p>
            <p className="label text-concrete/45">Full-stack developer</p>
          </div>

          <h1 id="home-name" className={s.name}>
            <span className={s.nameClip}>
              Vignesh T
              <span className={s.nameMark} aria-hidden="true" />
            </span>
          </h1>

          <div className={s.heroLower}>
            <p className={`type-h3 ${s.heroLead}`}>{SITE.headline}</p>
            <div className={s.heroAside}>
              <p className={s.heroIntro}>{SITE.intro}</p>
              <div className={s.heroActions}>
                <Link href="/work" className="btn">
                  See the work
                </Link>
                <Link href="/brief" className="btn btn-quiet">
                  Read the brief
                </Link>
              </div>
            </div>
          </div>

          <div className={s.heroFoot}>
            <dl className={s.facts}>
              <div className={s.fact}>
                <dt>Based</dt>
                <dd>{SITE.location}</dd>
              </div>
              <div className={s.fact}>
                <dt>Focus</dt>
                <dd>{SITE.roleFocus}</dd>
              </div>
              <div className={s.fact}>
                <dt>Studying</dt>
                <dd>{EDUCATION[0].period} · ECE</dd>
              </div>
              <div className={s.fact}>
                <dt>Public since</dt>
                <dd>{fmtDate(TOTALS.since)}</dd>
              </div>
            </dl>
            <p className={s.availability}>
              <span className={s.statusMark} aria-hidden="true" />
              {SITE.availability}
            </p>
          </div>
        </div>
      </section>

      <section id="client" className={s.chapter} aria-labelledby="client-title">
        <div className={`shell ${s.chapterGrid}`}>
          <ChapterHead label="Client" note="React / Next.js" tone="signal" />
          <h2 id="client-title" className={`type-h2 ${s.chapterTitle}`}>
            What a person actually touches.
          </h2>
          <div className={s.chapterCol}>
            <p className={s.chapterLead}>
              React and Next.js interfaces with state that has to survive real use: carts, checkout,
              dashboards and a lesson player.
            </p>
            <p className={s.chapterText}>
              In HRC TECH the player streams protected video and PDFs. In Shop-Zone the cart sends
              product ids and quantities while the server owns the price. In RetailFlow the POS takes
              split cash, UPI and card payments and prints a receipt. The interface is the visible
              edge of all of it.
            </p>
            <div className={s.chapterLinks}>
              <Link href="/work/hrc-tech" className="link-underline">
                HRC TECH case study
              </Link>
              <Link href="/work/shop-zone" className="link-underline">
                Shop-Zone case study
              </Link>
              <Link href="/work/retailflow" className="link-underline">
                RetailFlow case study
              </Link>
            </div>
          </div>
          <p className={s.chapterSide}>
            React
            <br />
            Next.js
            <br />
            Vite
            <br />
            Tailwind CSS
          </p>
        </div>
      </section>

      <section
        id="api"
        className={`${s.chapter} ${s.chapterAlt}`}
        aria-labelledby="api-title"
      >
        <div className={`shell ${s.chapterGrid}`}>
          <ChapterHead label="API" note="Trust boundary" tone="oxide" />
          <h2 id="api-title" className={`type-h2 ${s.chapterTitle}`}>
            Trust is decided here.
          </h2>
          <div className={s.chapterCol}>
            <p className={s.chapterLead}>
              ASP.NET Core and Express APIs sit behind those interfaces. Authentication,
              authorization, pricing and payment confirmation are server decisions, not UI states.
            </p>
            <p className={s.chapterText}>
              HRC TECH keeps access tokens in memory, refresh tokens in an httpOnly cookie, and
              stores content tokens as SHA-256 hashes. Shop-Zone prices the cart on the server and
              treats Stripe webhooks as signed, idempotent events. RetailFlow checks permissions and
              keeps an append-only audit log.
            </p>
            <div className={s.chapterLinks}>
              <Link href="/work/hrc-tech" className="link-underline">
                HRC TECH case study
              </Link>
              <Link href="/work/shop-zone" className="link-underline">
                Shop-Zone case study
              </Link>
              <Link href="/notes/idempotent-stripe-webhooks" className="link-underline">
                Note: safe Stripe retries
              </Link>
            </div>
          </div>
          <p className={s.chapterSide}>
            ASP.NET Core
            <br />
            Express
            <br />
            JWT
            <br />
            Stripe
            <br />
            Argon2id
          </p>
        </div>
      </section>

      <section id="application" className={s.chapter} aria-labelledby="application-title">
        <div className={`shell ${s.chapterGrid}`}>
          <ChapterHead label="Application" note="Case studies" tone="signal" />
          <h2 id="application-title" className={`type-h2 ${s.chapterTitle}`}>
            The work, ordered by weight.
          </h2>
          <div className={s.chapterCol}>
            <p className={s.chapterLead}>
              {FULL_PROJECTS.length} full case studies and {COMPACT_PROJECTS.length} compact builds.
              Weight sets the order; the title breaks ties.
            </p>
          </div>
          <p className={s.chapterSide}>
            Weight 100 → 18
            <br />
            {FULL_PROJECTS.length} case studies
            <br />
            {COMPACT_PROJECTS.length} compact builds
          </p>

          <ol className={s.workList}>
            {topWork.map((project) => (
              <li key={project.slug} className={s.workRow}>
                <Link href={`/work/${project.slug}`} className={s.workLink}>
                  <span className={s.workText}>
                    <span className={s.workTitle}>{project.title}</span>
                    <span className={s.workTagline}>{project.tagline}</span>
                  </span>
                  <span className={s.workStatus}>{project.status}</span>
                  <span className={s.workArrow} aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>

          <p className={s.workAll}>
            <Link href="/work" className="link-underline">
              All {PROJECTS.length} projects, including the compact rows →
            </Link>
          </p>
        </div>
      </section>

      <section
        id="data"
        className={`${s.chapter} ${s.chapterAlt}`}
        aria-labelledby="data-title"
      >
        <div className={`shell ${s.chapterGrid}`}>
          <ChapterHead label="Data" note="Record" tone="oxide" />
          <h2 id="data-title" className={`type-h2 ${s.chapterTitle}`}>
            The record is kept.
          </h2>
          <div className={s.chapterCol}>
            <p className={s.chapterLead}>
              PostgreSQL for HRC TECH and RetailFlow, MongoDB for Shop-Zone, MySQL for the LMS
              prototype. The public record is read from a dated GitHub snapshot, not typed into a
              component.
            </p>
            <p className={s.chapterText}>
              The activity page draws the monthly commit rhythm and repository spans. The notes take
              one mechanism each: content tokens, Stripe webhook retries and the Shop-Zone API.
            </p>
          </div>
          <p className={s.chapterSide}>
            PostgreSQL
            <br />
            MongoDB
            <br />
            MySQL
            <br />
            Power BI
          </p>
        </div>

        <StatsStrip stats={STATS} asOf={fmtDate(GITHUB_AS_OF)} />

        <ContributionGrid
          weeks={weeks}
          activeDays={TOTALS.activeDays}
          since={fmtDate(TOTALS.since)}
          asOf={fmtDate(GITHUB_AS_OF)}
        />

        <div className={`shell ${s.dataWrap}`}>
          <div className={s.chapterLinks}>
            <Link href="/activity" className="link-underline">
              Activity and repository ledger
            </Link>
            <Link href="/notes" className="link-underline">
              {POSTS.length} engineering notes
            </Link>
            <a
              href={SITE.socials.github.href}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline"
            >
              GitHub profile ↗
            </a>
          </div>
        </div>
      </section>

      <section id="bedrock" className={s.chapter} aria-labelledby="bedrock-title">
        <div className={`shell ${s.chapterGrid}`}>
          <ChapterHead label="Bedrock" note="Foundation" tone="signal" />
          <h2 id="bedrock-title" className={`type-h2 ${s.chapterTitle}`}>
            What the rest stands on.
          </h2>
          <div className={s.chapterCol}>
            <p className={s.chapterLead}>
              A B.E. in Electronics and Communication Engineering at DSEC, Perambalur, with a CGPA
              of 8.21. Alongside it, steady Java practice.
            </p>
            <p className={s.chapterText}>
              The first public repository was a stopwatch in June 2025. The work now reaches a .NET
              platform with payments and protected content, an Express storefront with server-owned
              pricing, and a multi-tenant retail system in progress.
            </p>
            <div className={s.chapterLinks}>
              <Link href="/about" className="link-underline">
                About and full record
              </Link>
              <a
                href={SITE.resume}
                download="Vignesh-T-Resume.pdf"
                className="link-underline"
              >
                Résumé PDF
              </a>
              <Link href="/contact" className="link-underline">
                Contact
              </Link>
            </div>
          </div>
          <p className={s.chapterSide}>
            Java
            <br />
            DSA
            <br />
            ECE
            <br />
            CGPA 8.21
          </p>

          {leetcode ? (
            <div className={s.proof}>
              <p className={s.proofValue}>{leetcode.title}</p>
              <p className={s.proofNote}>{leetcode.note}</p>
            </div>
          ) : null}
        </div>
      </section>

      <div className="shell">
        <section className={s.end} aria-labelledby="end-title">
          <div className={s.endTop}>
            <p className={s.endLabel}>Surface again</p>
            <p className={s.endLabel}>End of section</p>
          </div>

          <div className={s.endGrid}>
            <h2 id="end-title" className={`type-h2 ${s.endTitle}`}>
              The brief is one screen. The work is the detail.
            </h2>
            <div>
              <p className={s.endBody}>
                The brief condenses the work, experience, education and stack onto one printable
                page. Everything else is linked from there.
              </p>
              <div className={s.endActions}>
                <Link href="/brief">Read the brief</Link>
                <Link href="/contact" data-quiet="true">
                  Contact
                </Link>
              </div>
              <a href={`mailto:${SITE.email}`} className={s.endMail}>
                {SITE.email}
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
