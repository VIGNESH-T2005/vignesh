// Server-only. Needs GITHUB_TOKEN or GH_STATS_TOKEN (read-only, no special scopes for public data).
const LOGIN = "VIGNESH-T2005";

const QUERY = `
query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, isFork: false, first: 100, orderBy: { field: STARGAZERS, direction: DESC }) {
      totalCount
      nodes { name stargazerCount primaryLanguage { name } }
    }
    contributionsCollection {
      totalCommitContributions
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

export async function getGithubStats() {
  const token = process.env.GH_STATS_TOKEN || process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set");

  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
    next: { revalidate: 3600 },
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);

  const json = await res.json();
  const user = json?.data?.user;
  if (!user) throw new Error("GitHub user data missing");

  const repos = user.repositories.nodes;

  const langCount = new Map();
  for (const r of repos) {
    const n = r.primaryLanguage?.name;
    if (n) langCount.set(n, (langCount.get(n) ?? 0) + 1);
  }

  const cal = user.contributionsCollection.contributionCalendar;
  const calendar = cal.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount }));

  return {
    followers: user.followers.totalCount,
    publicRepos: user.repositories.totalCount,
    totalStars: repos.reduce((s, r) => s + r.stargazerCount, 0),
    totalCommitsThisYear: user.contributionsCollection.totalCommitContributions,
    totalContributionsThisYear: cal.totalContributions,
    topLanguages: [...langCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, repos]) => ({ name, repos })),
    calendar,
    updatedAt: new Date().toISOString(),
  };
}
