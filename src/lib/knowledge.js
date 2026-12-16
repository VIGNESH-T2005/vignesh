import { SITE, ABOUT, SPINE } from "@/data/site";
import { PROJECTS_BY_WEIGHT, FULL_PROJECTS, getProject, projectStats } from "@/data/projects";
import { SKILL_GROUPS, tierOf } from "@/data/skills";
import { EXPERIENCE, EDUCATION, CERTIFICATIONS, ACHIEVEMENTS, LEARNING } from "@/data/journey";
import { ALL_REPOS, TOTALS, GITHUB_AS_OF } from "@/data/repos";
import { POSTS } from "@/data/blog";
import { fmtDate } from "@/lib/cache";

const FULL_SLUGS = new Set(FULL_PROJECTS.map((project) => project.slug));

function formatFullProject(project) {
  const stats = projectStats(project);
  const lines = [
    `### ${project.title} (${project.tier}, ${project.category}, ${project.status})`,
    project.fullPage ? `Case study: /work/${project.slug}` : "No separate case study page.",
    `Tagline: ${project.tagline}`,
    `Summary: ${project.summary}`,
    `Role: ${project.role}`,
    `Stack: ${project.stack.join(", ")}`,
  ];
  if (project.live) lines.push(`Live site: ${project.live}`);
  lines.push(
    `Repositories: ${stats.repos
      .map((repo) =>
        `${repo.url}${!repo.hideCommitCount && repo.commits ? ` (${repo.commits} commits, ${repo.activeDays} active days)` : ""}`,
      )
      .join("; ")}`,
  );
  if (project.problem) lines.push(`Problem: ${project.problem}`);
  if (project.features?.length) lines.push(`Features: ${project.features.join("; ")}`);
  if (project.architecture?.layers?.length) {
    lines.push(
      `Architecture: ${project.architecture.layers
        .map(
          (layer) =>
            `${layer.label} [${layer.nodes.map((node) => `${node.title} (${node.sub})`).join(", ")}]`,
        )
        .join(" | ")}`,
    );
    if (project.architecture.caption) lines.push(`Architecture note: ${project.architecture.caption}`);
  }
  if (project.decisions?.length) {
    lines.push(`Decisions: ${project.decisions.map(([term, detail]) => `${term}: ${detail}`).join(" | ")}`);
  }
  if (project.limitations?.length) lines.push(`Limitations: ${project.limitations.join(" ")}`);
  if (project.milestones?.length) {
    lines.push(
      `Build log: ${project.milestones
        .map((item) => `${item.date} ${item.title} (${item.detail})`)
        .join(" | ")}`,
    );
  }
  return lines.join("\n");
}

function formatCompactProject(project) {
  const stats = projectStats(project);
  const repos = stats.repos
    .map((repo) => `${repo.url}${!repo.hideCommitCount && repo.commits ? ` (${repo.commits} commits)` : ""}`)
    .join("; ");
  return `- ${project.title} (${project.tier}, ${project.category}, ${project.status}): ${project.tagline}. ${project.summary} Stack: ${project.stack.join(", ")}.${project.live ? ` Live: ${project.live}.` : ""} Repos: ${repos}`;
}

function formatSkillGroup(group) {
  return `${group.title}: ${group.items
    .map((skill) => `${skill.name} [${tierOf(skill)}] - ${skill.note}`)
    .join("; ")}`;
}

function formatRepo(repo) {
  const commits = repo.hideCommitCount ? "" : `, ${repo.commits} commits`;
  const span = repo.firstCommit ? `, ${repo.firstCommit} to ${repo.lastCommit}` : "";
  const language = repo.language ? `, ${repo.language}` : "";
  return `- ${repo.name} [${repo.category}, ${repo.status}${language}${commits}${span}]: ${repo.summary || repo.description || "No description."} ${repo.url}`;
}

const GITHUB_FACTS = `GITHUB SNAPSHOT (as of ${fmtDate(GITHUB_AS_OF)}):
${TOTALS.publicRepos} public repositories, ${TOTALS.commits} commits, ${TOTALS.activeDays} active days, ${TOTALS.stars} stars, ${TOTALS.followers} followers. Public history since ${fmtDate(TOTALS.since)}.
Profile: ${SITE.socials.github.href}
Repositories:
${ALL_REPOS.map(formatRepo).join("\n")}`;

const IDENTITY_FACTS = `NAME: ${SITE.name}
ROLE: ${SITE.role}
LOCATION: ${SITE.location}
AVAILABILITY: ${SITE.availability}
HEADLINE: ${SITE.headline}
INTRO: ${SITE.intro}
ABOUT: ${ABOUT.paragraphs.join(" ")}
INTERESTS: ${ABOUT.interests.join("; ")}
PRINCIPLES: ${ABOUT.principles.map(([term, detail]) => `${term}: ${detail}`).join(" | ")}
FOCUS: ${ABOUT.focus.map(([term, detail]) => `${term}: ${detail}`).join(" | ")}
CONTACT: email ${SITE.email}; GitHub ${SITE.socials.github.href}; LinkedIn ${SITE.socials.linkedin.href}; LeetCode ${SITE.socials.leetcode.href}
RESUME: ${SITE.url}${SITE.resume}
PRINT BRIEF: ${SITE.url}/brief`;

const PAGES_FACTS = `SITE PAGES: / (home), ${SPINE.map((item) => `${item.href} (${item.label})`).join(", ")}, /work/[slug] (full case studies), /notes/[slug] (engineering notes), /brief (one-screen printable brief). Old URLs redirect to these routes.`;

const SKILLS_FACTS = SKILL_GROUPS.map(formatSkillGroup).join("\n");

const EXPERIENCE_FACTS = `EXPERIENCE:
${EXPERIENCE.map((item) => `- ${item.period}: ${item.role}, ${item.org} (${item.mode}). ${item.summary} ${item.points.join(" ")} Tech: ${item.tech.join(", ")}`).join("\n")}
EDUCATION:
${EDUCATION.map((item) => `- ${item.period}: ${item.title}, ${item.place} (${item.detail})`).join("\n")}
CERTIFICATIONS:
${CERTIFICATIONS.map((item) => `- ${item.year}: ${item.title}, ${item.issuer} (${item.kind}). ${item.relevance}`).join("\n")}
ACHIEVEMENTS:
${ACHIEVEMENTS.map((item) => `- ${item.year}: ${item.title}, ${item.org}${item.note ? `. ${item.note}` : ""}`).join("\n")}
LEARNING TIMELINE:
${LEARNING.map((item) => `- ${item.date}: ${item.title} - ${item.detail} (${item.repo}, ${item.topic})`).join("\n")}`;

const NOTES_FACTS = `ENGINEERING NOTES:
${POSTS.map((post) => `- ${post.title} (/notes/${post.slug}, ${post.date}, tags: ${post.tags.join(", ")}): ${post.summary}`).join("\n")}`;

const FULL_PROJECT_FACTS = `FULL CASE-STUDY PROJECTS:
${FULL_PROJECTS.map(formatFullProject).join("\n\n")}`;

const COMPACT_PROJECT_FACTS = `COMPACT BUILDS AND PRACTICE:
${PROJECTS_BY_WEIGHT.filter((project) => !project.fullPage).map(formatCompactProject).join("\n")}`;

export const PORTFOLIO_KNOWLEDGE = [
  IDENTITY_FACTS,
  PAGES_FACTS,
  GITHUB_FACTS,
  `SKILLS (Core = used in a deployed project or four or more repositories; Working = used in a project; Learning = practice only):\n${SKILLS_FACTS}`,
  FULL_PROJECT_FACTS,
  COMPACT_PROJECT_FACTS,
  EXPERIENCE_FACTS,
  NOTES_FACTS,
].join("\n\n");

export function buildKnowledgeBase() {
  return PORTFOLIO_KNOWLEDGE;
}

export function buildProjectKnowledge(slug) {
  const project = getProject(slug);
  if (!project) return null;
  const others = FULL_PROJECTS.filter((item) => item.slug !== slug)
    .map((item) => `- ${item.title}: /work/${item.slug}`)
    .join("\n");
  return [
    `ABOUT VIGNESH:
${SITE.name} is a ${SITE.role} based in ${SITE.location}. ${SITE.intro}
Availability: ${SITE.availability}
Contact: ${SITE.email}; GitHub ${SITE.socials.github.href}; LinkedIn ${SITE.socials.linkedin.href}; resume ${SITE.url}${SITE.resume}; brief ${SITE.url}/brief

SELECTED PROJECT CASE STUDY:
${formatFullProject(project)}

OTHER FULL CASE STUDIES:
${others}`,
  ].join("\n\n");
}

export function formatProjectFacts(project) {
  return formatFullProject(project);
}

export function isFullProject(slug) {
  return FULL_SLUGS.has(slug);
}
