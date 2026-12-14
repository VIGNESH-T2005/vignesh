import Link from "next/link";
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

function monthSequence(startIso, endIso) {
  const [startYear, startMonth] = startIso.split("-").map(Number);
  const [endYear, endMonth] = endIso.split("-").map(Number);
  const keys = [];
  let year = startYear;
  let month = startMonth;
  while (year < endYear || (year === endYear && month <= endMonth)) {
    keys.push(`${year}-${String(month).padStart(2, "0")}`);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return keys;
}

const MONTH_KEYS = monthSequence(TOTALS.since, GITHUB_AS_OF);
const MONTH_TOTALS = MONTH_KEYS.map((key) => ({
  key,
  total: Object.entries(DAILY).reduce(
    (sum, [date, count]) => (date.startsWith(key) ? sum + count : sum),
    0,
  ),
}));
const PEAK = MONTH_TOTALS.reduce(
  (max, item) => (item.total > max.total ? item : max),
  { key: "", total: 0 },
);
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
    <main>
      <header className={s.hero}>
        <div className="shell">
          <div className={s.topline}>
            <p className="label text-concrete/55">Activity / 03</p>
            <p className="label text-concrete/35">Public record / GitHub</p>
          </div>

          <div className={`${s.heroGrid} grid12`}>
            <div className="col-span-12 lg:col-span-8">
              <h1 className="type-h1">
                The record,
                <br />
                as GitHub
                <br />
                keeps it.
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

      <section className="shell border-t border-concrete/15 py-16 md:py-24">
        <div className="grid12 items-end">
          <div className="col-span-12 md:col-span-6">
            <p className="label text-concrete/50">01 / Rhythm</p>
            <h2 className="type-h2 mt-4">Commits by month.</h2>
          </div>
          <div className="col-span-12 mt-6 md:col-span-5 md:col-start-8 md:mt-0">
            <p className={s.note}>
              One bar per month. The peak is {PEAK.total} commits in{" "}
              <span className={s.nowrap}>{fmtMonth(`${PEAK.key}-01`)}</span>. Months with no
              commits stay on the axis.
            </p>
          </div>
        </div>

        <ol
          className={s.chart}
          style={{ gridTemplateColumns: `repeat(${MONTH_KEYS.length}, minmax(0, 1fr))` }}
          aria-label={`Commits by month, ${fmtMonth(TOTALS.since)} to ${fmtMonth(GITHUB_AS_OF)}`}
        >
          {MONTH_TOTALS.map(({ key, total }) => {
            const [year, month] = key.split("-");
            const monthNumber = Number(month);
            const quarter = monthNumber % 3 === 0 || key === MONTH_KEYS[0];
            const yearMark =
              monthNumber === 1 || monthNumber === 6 || monthNumber === 12 || key === MONTH_KEYS[0];
            const isPeak = total === PEAK.total && total > 0;
            return (
              <li
                key={key}
                className={`${s.month} ${quarter ? s.monthQuarter : s.monthQuiet}`}
                aria-label={`${MONTHS[monthNumber - 1]} ${year}: ${total} commits`}
              >
                <span className={s.barWell}>
                  <span
                    className={`${s.bar} ${isPeak ? s.barPeak : ""}`}
                    style={{ height: `${(total / (PEAK.total || 1)) * 100}%` }}
                  />
                </span>
                <span className={`${s.tick} ${isPeak ? s.tickPeak : ""}`}>
                  {MONTHS[monthNumber - 1]}
                  {yearMark ? <span className={s.tickYear}>{year.slice(2)}</span> : null}
                </span>
              </li>
            );
          })}
        </ol>

        <p className={s.chartFoot}>
          {TOTALS.commits} commits across {COMMIT_DAYS} commit days · {TOTALS.activeDays}{" "}
          contribution days including issues and reviews
        </p>
      </section>

      <section className="shell border-t border-concrete/15 py-16 md:py-24">
        <div className="grid12 items-end">
          <div className="col-span-12 md:col-span-6">
            <p className="label text-concrete/50">02 / Inventory</p>
            <h2 className="type-h2 mt-4">Repository spans.</h2>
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

      <section className="shell border-t border-concrete/15 py-16 md:py-24">
        <div className="grid12">
          <div className="col-span-12 md:col-span-3">
            <p className="label text-concrete/50">03 / Method</p>
            <h2 className="type-h2 mt-4">Read from the source.</h2>
          </div>

          <div className="col-span-12 mt-8 md:col-span-8 md:col-start-5 md:mt-0">
            <dl className={s.method}>
              <div className={s.methodRow}>
                <dt className={s.methodTerm}>Source</dt>
                <dd className={s.methodDetail}>
                  Public repositories read through the GitHub GraphQL and REST APIs by{" "}
                  <code className={s.code}>scripts/sync-github.mjs</code>.
                </dd>
              </div>
              <div className={s.methodRow}>
                <dt className={s.methodTerm}>Refresh</dt>
                <dd className={s.methodDetail}>
                  A daily Action refreshes the committed snapshot. If the live read fails, the last
                  snapshot renders with its date.
                </dd>
              </div>
              <div className={s.methodRow}>
                <dt className={s.methodTerm}>Definitions</dt>
                <dd className={s.methodDetail}>
                  Contribution days count any public contribution, including issues and reviews.
                  Repository days count distinct commit dates. Spans use the first and last commit.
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
    </main>
  );
}
