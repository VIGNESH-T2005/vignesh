import { IBM_Plex_Mono, Inter, Sora } from "next/font/google";
import HomeExperience from "@/components/home/HomeExperience";
import { PROJECTS, getProject } from "@/data/projects";
import { ALL_REPOS, DAILY, GITHUB_AS_OF, TOTALS, gh } from "@/data/repos";
import { ABOUT, SITE } from "@/data/site";
import { fmtDate } from "@/lib/cache";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata = {
  title: { absolute: "Vignesh T — Full Stack Developer" },
  description:
    "Full Stack Developer crafting practical digital products through code, creativity and engineering. Selected work: RetailFlow, CareerLens and HRC TECH, plus public GitHub activity for VIGNESH-T2005.",
  alternates: { canonical: "/" },
};

export const viewport = {
  themeColor: "#030303",
};

const FEATURED_SLUGS = ["retailflow", "careerlens", "hrc-tech"];
const IDENTITY_SLUGS = ["hrc-tech", "shop-zone", "retailflow", "careerlens"];

function buildFeatured() {
  return FEATURED_SLUGS.map((slug) => {
    const project = getProject(slug);
    if (!project) return null;
    const repo = project.repos[0];
    return {
      slug: project.slug,
      title: project.title,
      category: project.category,
      status: project.status,
      tagline: project.tagline,
      summary: project.summary,
      stack: project.stack,
      live: project.live,
      image: project.image,
      imageAlt: project.imageAlt,
      caseStudy: `/work/${project.slug}`,
      repo: repo ? { name: repo.name, label: repo.label, url: gh(repo.name) } : null,
    };
  }).filter(Boolean);
}

function buildIdentityImages() {
  return IDENTITY_SLUGS.map((slug) => {
    const project = PROJECTS.find((item) => item.slug === slug);
    if (!project) return null;
    const isMark = slug === "careerlens";
    if (!project.image && !isMark) return null;
    return {
      slug: project.slug,
      title: project.title,
      category: project.category,
      status: project.status,
      image: project.image,
      imageAlt: isMark
        ? "CareerLens wordmark with a reticle lens mark and the line Semantic job matching"
        : project.imageAlt,
      kind: isMark ? "mark" : "image",
    };
  }).filter(Boolean);
}

// Contribution grid covering the full public history, Sunday-first columns.
function buildContributionGrid() {
  const first = new Date(`${TOTALS.since}T00:00:00Z`);
  const last = new Date(`${GITHUB_AS_OF}T00:00:00Z`);
  const start = new Date(first);
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());
  const end = new Date(last);
  end.setUTCDate(end.getUTCDate() + (6 - end.getUTCDay()));

  const cells = [];
  let weeks = 0;

  for (
    let cursor = new Date(start);
    cursor <= end;
    cursor.setUTCDate(cursor.getUTCDate() + 7)
  ) {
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
  return { cells, weeks, max };
}

function buildPeak() {
  const [date, count] = Object.entries(DAILY).reduce(
    (best, entry) => (entry[1] > best[1] ? entry : best),
    [GITHUB_AS_OF, 0],
  );
  return { date, count, label: fmtDate(date) };
}

function buildTopRepos() {
  return [...ALL_REPOS]
    .filter((repo) => repo.name !== SITE.socials.github.user)
    .sort((a, b) => b.stars - a.stars || b.commits - a.commits || a.name.localeCompare(b.name))
    .slice(0, 4)
    .map((repo) => ({
      name: repo.name,
      language: repo.language || "—",
      stars: repo.stars,
      commits: repo.commits,
      url: repo.url,
    }));
}

const grid = buildContributionGrid();
const peak = buildPeak();

const github = {
  username: SITE.socials.github.user,
  profile: SITE.socials.github.href,
  asOf: fmtDate(GITHUB_AS_OF),
  since: fmtDate(TOTALS.since),
  weeks: grid.weeks,
  max: grid.max,
  cells: grid.cells,
  peak,
  topRepos: buildTopRepos(),
  publicRepos: TOTALS.publicRepos,
  stats: [
    { value: TOTALS.commits, label: "Commits", note: "Across public repositories" },
    { value: TOTALS.activeDays, label: "Active days", note: "At least one commit" },
    { value: TOTALS.publicRepos, label: "Public repositories", note: "On the profile" },
    { value: TOTALS.stars, label: "Stars", note: "On public repositories" },
    { value: TOTALS.followers, label: "Followers", note: "Public profile" },
  ],
};

export default function HomePage() {
  return (
    <div className={`${sora.variable} ${inter.variable} ${plexMono.variable}`}>
      <HomeExperience
        featured={buildFeatured()}
        identityImages={buildIdentityImages()}
        identityNotes={[ABOUT.paragraphs[1], ABOUT.paragraphs[2]]}
        github={github}
      />
    </div>
  );
}
