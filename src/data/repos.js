import snapshot from "./github.generated.json";
import activity from "./activity.json";
import { DEFAULT_REPO_META, GITHUB_CONFIG } from "./github.config";

export const gh = (name) => `https://github.com/${GITHUB_CONFIG.username}/${name}`;

export const REPOS = snapshot.repos.map((repo) => ({
  ...repo,
  ...(GITHUB_CONFIG.repoMeta[repo.name] ?? DEFAULT_REPO_META),
  url: gh(repo.name),
}));

export function repoStats(name) {
  const repo = snapshot.repos.find((r) => r.name === name);
  if (!repo) return { commits: 0, first: null, last: null, activeDays: 0 };
  return {
    commits: repo.commits,
    first: repo.firstCommit,
    last: repo.lastCommit,
    activeDays: repo.activeDays,
  };
}

export function repoWithStats(repo) {
  return { ...repo, ...repoStats(repo.name) };
}

export const ALL_REPOS = REPOS.map(repoWithStats);

export const GITHUB_AS_OF = snapshot.asOf;

// Commits per day across all public repositories, from the same snapshot.
export const DAILY = snapshot.daily ?? {};

export const TOTALS = {
  repos: ALL_REPOS.length,
  commits: snapshot.totals.commits,
  activeDays: snapshot.totals.activeDays,
  since: snapshot.totals.firstCommit,
  projects: ALL_REPOS.filter((repo) => repo.kind === "project").length,
  stars: snapshot.totals.stars,
  followers: snapshot.followers,
  publicRepos: snapshot.totals.publicRepos,
  asOf: snapshot.asOf,
};

// Legacy shape for the old pages until they are removed.
export const ACTIVITY = activity;

export const GITHUB_REPOS = snapshot.repos;
export { snapshot as GITHUB_SNAPSHOT };
