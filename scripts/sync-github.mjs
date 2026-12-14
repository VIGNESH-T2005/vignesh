// Server-side GitHub snapshot generator.
// Run with: node scripts/sync-github.mjs
// Uses GH_STATS_TOKEN (Actions) or GITHUB_TOKEN (local/Vercel). Never prints the token.

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const LOGIN = "VIGNESH-T2005";
const OUT = path.join(process.cwd(), "src", "data", "github.generated.json");

try {
  process.loadEnvFile(".env.local");
} catch {
  // .env.local is optional in CI.
}

const TOKEN = process.env.GH_STATS_TOKEN || process.env.GITHUB_TOKEN;
if (!TOKEN) {
  console.error("[sync] Missing GH_STATS_TOKEN or GITHUB_TOKEN.");
  process.exit(1);
}

const headers = {
  Accept: "application/vnd.github+json",
  Authorization: `Bearer ${TOKEN}`,
  "User-Agent": "vignesh-portfolio-sync",
  "X-GitHub-Api-Version": "2022-11-28",
};

async function graphql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error(`GraphQL ${res.status}: ${json.errors?.[0]?.message || res.statusText}`);
  }
  return json.data;
}

async function rest(url) {
  const res = await fetch(`https://api.github.com${url}`, { headers });
  if (res.status === 404 || res.status === 409) return null;
  if (!res.ok) throw new Error(`REST ${res.status}: ${url}`);
  return res.json();
}

async function fetchCommits(name) {
  const all = [];
  for (let page = 1; page <= 10; page += 1) {
    const data = await rest(`/repos/${LOGIN}/${name}/commits?per_page=100&page=${page}`);
    if (!data || !Array.isArray(data) || data.length === 0) break;
    all.push(...data);
    if (data.length < 100) break;
  }
  return all;
}

async function fetchReadme(name) {
  const data = await rest(`/repos/${LOGIN}/${name}/readme`);
  if (!data?.content) return null;
  return Buffer.from(data.content, "base64").toString("utf8");
}

function stripMarkdown(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/[`*_>#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function firstParagraph(markdown) {
  if (!markdown) return "";
  const lines = markdown.split(/\r?\n/);
  const buffer = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (buffer.length) break;
      continue;
    }
    if (
      line.startsWith("#") ||
      line.startsWith("![") ||
      line.startsWith("[![") ||
      line.startsWith("<") ||
      line.startsWith(">") ||
      line.startsWith("|") ||
      line.startsWith("```")
    ) {
      if (buffer.length) break;
      continue;
    }
    buffer.push(line);
  }
  return stripMarkdown(buffer.join(" ")).slice(0, 240);
}

const [year] = new Date().toISOString().split("-");
const contributionYears = [];
for (let y = 2025; y <= Number(year); y += 1) contributionYears.push(y);

const REPOS_QUERY = `
query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, isFork: false, first: 100, orderBy: { field: PUSHED_AT, direction: DESC }) {
      totalCount
      nodes {
        name
        description
        homepageUrl
        url
        isArchived
        stargazerCount
        createdAt
        pushedAt
        primaryLanguage { name }
        repositoryTopics(first: 20) { nodes { topic { name } } }
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges { size node { name } }
        }
        defaultBranchRef { target { ... on Commit { history { totalCount } } } }
      }
    }
  }
}`;

const contributionAliases = contributionYears
  .map(
    (y) => `
  y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") {
    contributionCalendar { weeks { contributionDays { date contributionCount } } }
  }`,
  )
  .join("\n");

const CONTRIB_QUERY = `query($login: String!) { user(login: $login) { ${contributionAliases} } }`;

console.log("[sync] Reading GitHub repositories...");
const repoData = await graphql(REPOS_QUERY, { login: LOGIN });
const user = repoData.user;
if (!user) throw new Error("GitHub user not found");

console.log("[sync] Reading contribution calendar...");
const contribData = await graphql(CONTRIB_QUERY, { login: LOGIN });
const contribUser = contribData.user;
const contributionDays = new Set();
for (const y of contributionYears) {
  const weeks = contribUser?.[`y${y}`]?.contributionCalendar?.weeks ?? [];
  for (const week of weeks) {
    for (const day of week.contributionDays) {
      if (day.contributionCount > 0) contributionDays.add(day.date);
    }
  }
}

const repos = [];
const dailyCommits = {};
for (const node of user.repositories.nodes) {
  const commits = await fetchCommits(node.name);
  const dates = commits
    .map((c) => c.commit?.author?.date || c.commit?.committer?.date)
    .filter(Boolean)
    .map((d) => d.slice(0, 10))
    .sort();

  for (const date of dates) dailyCommits[date] = (dailyCommits[date] ?? 0) + 1;

  const activeDays = [...new Set(dates)];
  let summary = (node.description || "").trim();
  if (!summary) {
    const readme = await fetchReadme(node.name);
    summary = firstParagraph(readme);
  }

  repos.push({
    name: node.name,
    description: node.description || "",
    summary,
    homepage: node.homepageUrl || "",
    url: node.url,
    language: node.primaryLanguage?.name || null,
    topics: node.repositoryTopics.nodes.map((t) => t.topic.name),
    createdAt: node.createdAt.slice(0, 10),
    pushedAt: node.pushedAt.slice(0, 10),
    stars: node.stargazerCount,
    commits: commits.length,
    firstCommit: dates[0] || null,
    lastCommit: dates[dates.length - 1] || null,
    activeDays: activeDays.length,
    languages: node.languages.edges.map((e) => ({ name: e.node.name, bytes: e.size })),
  });
  console.log(`[sync] ${node.name}: ${commits.length} commits, ${activeDays.length} active days`);
}

const allDates = repos.flatMap((r) => (r.firstCommit ? [r.firstCommit] : [])).sort();
const allLast = repos.flatMap((r) => (r.lastCommit ? [r.lastCommit] : [])).sort();
const totals = {
  publicRepos: user.repositories.totalCount,
  commits: repos.reduce((sum, r) => sum + r.commits, 0),
  activeDays: contributionDays.size,
  firstCommit: allDates[0] || null,
  lastCommit: allLast[allLast.length - 1] || null,
  stars: repos.reduce((sum, r) => sum + r.stars, 0),
};

const daily = Object.fromEntries(
  Object.entries(dailyCommits).sort(([a], [b]) => a.localeCompare(b)),
);

const snapshot = {
  asOf: new Date().toISOString().slice(0, 10),
  username: LOGIN,
  followers: user.followers.totalCount,
  totals,
  daily,
  repos: repos.sort((a, b) => b.pushedAt.localeCompare(a.pushedAt) || a.name.localeCompare(b.name)),
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
console.log(`[sync] Wrote ${path.relative(process.cwd(), OUT)}`);
console.log(
  `[sync] ${totals.publicRepos} repos, ${totals.commits} commits, ${totals.activeDays} active days, as of ${snapshot.asOf}`,
);
