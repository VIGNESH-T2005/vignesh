import Link from "next/link";
import CommitCalendar from "@/components/activity/CommitCalendar";
import { FULL_PROJECTS } from "@/data/projects";
import { ALL_REPOS, DAILY, GITHUB_AS_OF, TOTALS } from "@/data/repos";
import { SITE } from "@/data/site";
import { fmtDate, fmtMonth } from "@/lib/cache";
import s from "./activity.module.css";

export const metadata = {
  title: "Activity",
  description:
    "Public GitHub activity for Vignesh T: monthly commit rhythm, repository spans and contribution days, read from a dated snapshot.",
  alternates: { canonical: "/activity" },
};

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAY_MS = 86400000;

// GitHub-style calendar: Sunday-first week columns, one cell per day over the
// whole public history. Month labels sit over the first week they reach.
function buildCommitCalendar() {
  const first = new Date(`${TOTALS.since}T00:00:00Z`);
  const last = new Date(`${GITHUB_AS_OF}T00:00:00Z`);
  const start = new Date(first);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const end = new Date(last);
  end.setUTCDate(end.getUTCDate() + (6 - end.getUTCDay()));

  const cells = [];
  const months = [];
  let weeks = 0;
  let lastMonth = "";

  for (let cursor = new Date(start); cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 7)) {
    let monthKey = weeks === 0 ? TOTALS.since.slice(0, 7) : "";
    for (let day = 0; day < 7; day += 1) {
      const date = new Date(cursor);
      date.setUTCDate(cursor.getUTCDate() + day);
      if (date >= first && date <= last && date.getUTCDate() === 1) {
        monthKey = date.toISOString().slice(0, 7);
        break;
      }
    }
    if (monthKey && monthKey !== lastMonth) {
      const [year, month] = monthKey.split("-").map(Number);
      months.push({
        week: weeks,
        label: MONTHS[month - 1],
        year: month === 1 ? String(year).slice(2) : null,
      });
      lastMonth = monthKey;
    }

    for (let day = 0; day < 7; day += 1) {
      const date = new Date(cursor);
      date.setUTCDate(cursor.getUTCDate() + day);
      const inRange = date >= first && date <= last;
      const key = date.toISOString().slice(0, 10);
      cells.push({
        week: weeks,
        day,
        date: key,
        inRange,
        count: inRange ? (DAILY[key] ?? 0) : 0,
      });
    }
    weeks += 1;
  }

  const max = Math.max(...cells.map((cell) => cell.count), 1);
  return { cells, weeks, months, max };
}

const CALENDAR = buildCommitCalendar();
const COMMIT_DAYS = Object.keys(DAILY).length;

const [axisStartYear, axisStartMonth] = TOTALS.since.split("-").map(Number);
const [axisEndYear, axisEndMonth] = GITHUB_AS_OF.split("-").map(Number);
const AXIS_START = Date.UTC(axisStartYear, axisStartMonth - 1, 1);
const AXIS_END = Date.UTC(axisEndYear, axisEndMonth, 1);
const AXIS_DAYS = (AXIS_END - AXIS_START) / DAY_MS;

function spanOf(repo) {
  if (!repo.firstCommit || !repo.lastCommit) return null;
  const start = Date.parse(`${repo.firstCommit}T00:00:00Z`);
  const end = Date.parse(`${repo.lastCommit}T00:00:00Z`) + DAY_MS;
  const left = Math.min(Math.max(((start - AXIS_START) / DAY_MS / AXIS_DAYS) * 100, 0), 99);
  const width = Math.max(((end - start) / DAY_MS / AXIS_DAYS) * 100, 0.6);
  return { left, width: Math.min(width, 100 - left) };
}

const REPOS_BY_RECENCY = [...ALL_REPOS].sort(
  (a, b) => (b.lastCommit || "").localeCompare(a.lastCommit || "") || a.name.localeCompare(b.name),
);

const FULL_SLUGS = new Set(FULL_PROJECTS.map((project) => project.slug));

const READOUT = [
  { label: "Commits", value: TOTALS.commits },
  { label: "Repositories", value: TOTALS.repos },
  { label: "Contribution days", value: TOTALS.activeDays },
  { label: "Stars", value: TOTALS.stars },
];

export default function ActivityPage() {
  return (
    <div>
      <header className="page-hero">
        <div className="shell">
          <div className="page-meta">
            <span>Activity</span>
            <span>Public record</span>
          </div>

          <div className={`${s.heroGrid} grid12`}>
            <div className="col-span-12 lg:col-span-8">
              <h1 className={s.heroTitle}>
                THE RECORD,
                <br />
                AS GITHUB
                <br />
                <em>KEEPS IT.</em>
              </h1>
            </div>

            <div className="col-span-12 mt-7 lg:col-span-4 lg:mt-1">
              <p className={s.lead}>
                Public commits, contribution days and repository spans since {fmtDate(TOTALS.since)}.
                Every number here is read from GitHub, not estimated.
              </p>
              <p className={s.asOf}>GitHub data as of {fmtDate(GITHUB_AS_OF)}</p>
            </div>
          </div>

          <dl className={s.readout}>
            {READOUT.map((item) => (
              <div key={item.label} className={s.readoutItem}>
                <dt className={s.readoutLabel}>{item.label}</dt>
                <dd className={s.readoutValue}>{item.value}</dd>
              </div>
            ))}
            <div className={`${s.readoutItem} ${s.readoutWindow}`}>
              <dt className={s.readoutLabel}>Window</dt>
              <dd className={s.readoutWindowValue}>
                {fmtMonth(TOTALS.since)} → {fmtMonth(GITHUB_AS_OF)}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <section className="shell page-section">
        <div className="grid12 items-end">
          <div className="col-span-12 md:col-span-6">
            <p className="label text-concrete/55">Calendar</p>
            <h2 className={`${s.sectionTitle} mt-4`}>Every commit day.</h2>
          </div>
          <div className="col-span-12 mt-6 md:col-span-5 md:col-start-8 md:mt-0">
            <p className={s.note}>
              One square per day across the whole public history. A brighter square means more
              commits that day; empty squares are days with none.
            </p>
          </div>
        </div>

        <CommitCalendar
          cells={CALENDAR.cells}
          weeks={CALENDAR.weeks}
          months={CALENDAR.months}
          max={CALENDAR.max}
          since={TOTALS.since}
          asOf={GITHUB_AS_OF}
        />

        <div className={s.calendarFoot}>
          <p className={s.calendarLegend} aria-hidden="true">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} className={s.calendarKey} data-level={level} />
            ))}
            <span>More</span>
          </p>
          <p className={s.chartFoot}>
            GitHub data as of {fmtDate(GITHUB_AS_OF)} · {TOTALS.commits} commits across{" "}
            {COMMIT_DAYS} commit days · {TOTALS.activeDays} contribution days including issues and
            reviews
          </p>
        </div>
      </section>

      <section className="shell page-section">
        <div className="grid12 items-end">
          <div className="col-span-12 md:col-span-6">
            <p className="label text-concrete/55">Inventory</p>
            <h2 className={`${s.sectionTitle} mt-4`}>Repository spans.</h2>
          </div>
          <div className="col-span-12 mt-6 md:col-span-5 md:col-start-8 md:mt-0">
            <p className={s.note}>
              Each line runs from the first commit to the last. A gap inside a line is not activity;
              only the endpoints are measured.
            </p>
          </div>
        </div>

        <div className={s.ledgerHead} aria-hidden="true">
          <span>Repository</span>
          <span>First → last commit</span>
          <span className={s.headCounts}>
            <span>Commits</span>
            <span>Days</span>
          </span>
        </div>

        <ol className={s.ledger}>
          {REPOS_BY_RECENCY.map((repo) => {
            const span = spanOf(repo);
            const study =
              repo.project && FULL_SLUGS.has(repo.project) ? `/work/${repo.project}` : null;
            return (
              <li key={repo.name} className={s.row}>
                <div className={s.repo}>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={s.repoName}
                  >
                    {repo.name} <span className={s.repoArrow}>↗</span>
                  </a>
                  <p className={s.repoMeta}>
                    <span>
                      {repo.category} · {repo.status}
                    </span>
                    {study ? (
                      <Link href={study} className={s.study}>
                        {" "}Case study →
                      </Link>
                    ) : null}
                  </p>
                </div>

                <div className={s.span}>
                  {span ? (
                    <>
                      <span className={s.track} aria-hidden="true">
                        <span
                          className={s.trackLine}
                          style={{ left: `${span.left}%`, width: `${span.width}%` }}
                        />
                        <span
                          className={s.trackEnd}
                          style={{ left: `${span.left + span.width}%` }}
                        />
                      </span>
                      <span className={s.dates}>
                        {fmtDate(repo.firstCommit)} → {fmtDate(repo.lastCommit)}
                      </span>
                    </>
                  ) : (
                    <span className={s.dates}>No commits</span>
                  )}
                </div>

                <div className={s.counts}>
                  <span className={s.count}>
                    {repo.hideCommitCount ? (
                      <>
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">Commit count not shown</span>
                      </>
                    ) : (
                      <>
                        {repo.commits}
                        <span className={s.unit}> {repo.commits === 1 ? "commit" : "commits"}</span>
                      </>
                    )}
                  </span>
                  <span className={s.count}>
                    {repo.activeDays}
                    <span className={s.unit}> {repo.activeDays === 1 ? "day" : "days"}</span>
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        <p className={s.ledgerFoot}>
          GitHub data as of {fmtDate(GITHUB_AS_OF)} · {TOTALS.repos} repositories · {TOTALS.commits}{" "}
          commits
        </p>
      </section>

      <section className="shell page-section">
        <div className="grid12">
          <div className="col-span-12 md:col-span-3">
            <p className="label text-concrete/55">Notes</p>
            <h2 className={`${s.sectionTitle} mt-4`}>How to read it.</h2>
          </div>

          <div className="col-span-12 mt-8 md:col-span-8 md:col-start-5 md:mt-0">
            <dl className={s.method}>
              <div className={s.methodRow}>
                <dt className={s.methodTerm}>Source</dt>
                <dd className={s.methodDetail}>
                  Public GitHub profile data captured on {fmtDate(GITHUB_AS_OF)}, covering public
                  repositories and contributions linked to my account.
                </dd>
              </div>
              <div className={s.methodRow}>
                <dt className={s.methodTerm}>Definitions</dt>
                <dd className={s.methodDetail}>
                  Contribution days count any public contribution, including issues and reviews.
                  Repository days count distinct commit dates. Spans run from the first commit to
                  the last.
                </dd>
              </div>
            </dl>

            <div className={s.links}>
              <a
                href={SITE.socials.github.href}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline"
              >
                GitHub profile ↗
              </a>
              <Link href="/brief" className="link-underline">
                The brief
              </Link>
              <Link href="/work" className="link-underline">
                The work
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
