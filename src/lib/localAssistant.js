import { SITE, ABOUT, SPINE } from "@/data/site";
import { PROJECTS_BY_WEIGHT, FULL_PROJECTS, projectStats } from "@/data/projects";
import { ALL_SKILLS, SKILL_GROUPS, tierOf } from "@/data/skills";
import { EXPERIENCE, EDUCATION, CERTIFICATIONS, ACHIEVEMENTS } from "@/data/journey";
import { ALL_REPOS, TOTALS, GITHUB_AS_OF } from "@/data/repos";
import { POSTS } from "@/data/blog";
import { fmtDate } from "@/lib/cache";

const PROJECT_ALIASES = {
  "hrc-tech": ["hrc", "hrc tech", "hrctech"],
  "shop-zone": ["shop", "shop-zone", "shop zone", "shopzone"],
  retailflow: ["retailflow", "retail flow"],
  careerlens: ["careerlens", "career lens"],
  portfolio: ["developer portfolio", "portfolio project", "this site", "this website"],
  lms: ["lms", "centralized lms", "learning management"],
  "powerbi-analytics": ["power bi", "powerbi", "power-bi", "dashboards project"],
  "tic-tac-toe": ["tic tac toe", "tic-tac-toe", "tictactoe"],
  stopwatch: ["stopwatch", "stop watch"],
  "java-mvc": ["java mvc", "java-mvc", "servlet", "jsp"],
  "java-awt": ["java awt", "java-awt", "java gui", "awt", "swing"],
  "java-problems": ["java problems", "java_problems", "leetcode repo"],
  "ps-java": ["ps_java", "ps java", "problem solving repo"],
  "java-oops": ["java oops", "java_oops_dsa", "collections repo"],
  "dsa-java": ["dsa in java", "dsa-java", "dsa repo"],
  "js-basics": ["js basics", "js_basics", "javascript basics"],
};

const STOP_WORDS = new Set(
  "a an the and or but if then else of in on at to for from by with about as into through during before after above below between out off over under again further once here there all any both each few more most other some such no nor not only own same so than too very just can could should would will shall may might must do does did done have has had be been being is are was were what which who whom whose where when why how i me my we us our you your yours he him his she her it its they them their please tell give show know explain describe like want need".split(
    " ",
  ),
);

const lower = (value) => value.toLowerCase();

function hasPhrase(text, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(text);
}

function tokenize(text) {
  return lower(text)
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
}

function projectAliases(project) {
  const aliases = new Set([
    lower(project.title),
    project.slug,
    project.slug.replace(/-/g, " "),
    ...(PROJECT_ALIASES[project.slug] ?? []),
  ]);
  return [...aliases].filter(Boolean).sort((a, b) => b.length - a.length);
}

const PROJECT_ALIAS_INDEX = PROJECTS_BY_WEIGHT.map((project) => ({
  project,
  aliases: projectAliases(project),
}));

function findProject(query) {
  for (const { project, aliases } of PROJECT_ALIAS_INDEX) {
    if (aliases.some((alias) => hasPhrase(query, alias))) return project;
  }
  return null;
}

const GENERIC_SKILL_ALIASES = new Set(["core", "design", "api", "role", "based", "framework", "web"]);

const SKILL_ALIAS_INDEX = ALL_SKILLS.map((skill) => {
  const aliases = new Set([lower(skill.name)]);
  for (const raw of lower(skill.name).split(/[^a-z0-9#.]+/)) {
    if (raw.length < 2) continue;
    aliases.add(raw);
    if (raw.includes(".")) aliases.add(raw.split(".")[0]);
  }
  if (lower(skill.name).includes("node.js")) aliases.add("node");
  if (lower(skill.name).includes("role-based")) aliases.add("auth");
  if (lower(skill.name).includes("rest api")) aliases.add("rest");
  if (lower(skill.name).includes("vercel")) {
    aliases.add("vercel");
    aliases.add("render");
    aliases.add("netlify");
  }
  return {
    skill,
    aliases: [...aliases].filter((alias) => alias.length >= 2 && !GENERIC_SKILL_ALIASES.has(alias)),
  };
});

function findSkills(query) {
  return SKILL_ALIAS_INDEX.filter(({ aliases }) => aliases.some((alias) => hasPhrase(query, alias))).map(
    ({ skill }) => skill,
  );
}

function fullUrl(path) {
  return `${SITE.url}${path}`;
}

function formatLinks(project) {
  const stats = projectStats(project);
  const parts = [];
  if (project.fullPage) parts.push(`Case study: ${fullUrl(`/work/${project.slug}`)}`);
  if (stats.repos.length) {
    parts.push(
      `Repositories: ${stats.repos
        .map((repo) => `${repo.url}${!repo.hideCommitCount && repo.commits ? ` (${repo.commits} commits)` : ""}`)
        .join(", ")}`,
    );
  }
  if (project.live) parts.push(`Live site: ${project.live}`);
  return parts.join("\n");
}

function stripProjectAliases(project, query) {
  let result = query;
  for (const alias of projectAliases(project)) {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    result = result.replace(new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "gi"), " ");
  }
  return result;
}

function projectEvidence(project, query) {
  const words = [...new Set(tokenize(stripProjectAliases(project, query)))].filter((word) => word.length >= 3);
  if (!words.length) return null;
  const candidates = [
    project.problem,
    ...(project.decisions ?? []).map(([term, detail]) => `${term}: ${detail}`),
    ...(project.features ?? []),
    ...(project.limitations ?? []).map((item) => `Limitation: ${item}`),
    ...(project.milestones ?? []).map((item) => `${fmtDate(item.date)} ${item.title}: ${item.detail}`),
    project.architecture?.caption,
    ...(project.architecture?.layers ?? []).flatMap((layer) =>
      layer.nodes.map((node) => `${node.title}: ${node.sub}`),
    ),
    project.summary,
  ].filter(Boolean);

  const scored = candidates
    .map((text, index) => {
      const haystack = lower(text);
      const score = words.reduce((total, word) => total + (haystack.includes(word) ? 1 : 0), 0);
      return { text, score, index };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index);
  if (!scored.length) return null;

  const picked = scored.slice(0, 3).map((item) => item.text);
  return `${project.title} notes:\n${picked.map((item) => `- ${item}`).join("\n")}\n${formatLinks(project)}`;
}

function projectAnswer(project, query) {
  const wantsProblem = /\b(problem|solve|solves|solution|purpose|goal|why does it exist)\b/.test(query);
  const wantsLimits = /\b(limit|limits|limitation|limitations|missing|drawback|caveat|unfinished|not deployed|does not do|doesn'?t do|what does it not)\b/.test(
    query,
  );
  const wantsBuild = /\b(stack|built|build|architecture|technology|technologies|decision|decisions|why|choose|chose|database|framework|language|how does it work|how is it built|under the hood)\b/.test(
    query,
  );
  const wantsFeatures = /\b(feature|features|what does it do|what can it do|functionality|capabilities)\b/.test(query);
  const wantsRepo = /\b(repo|repository|repositories|code|source|github|commits?)\b/.test(query);
  const wantsLive = /\b(live|demo|deployed|deployment|hosted|try it|url)\b/.test(query);
  const wantsLog = /\b(milestone|milestones|build log|timeline|when did|when was|started|history)\b/.test(query);

  if (wantsProblem) {
    if (!project.problem) return `${project.title} has no separate problem statement on the site.\n${project.summary}`;
    return `${project.title} problem:\n${project.problem}\n${formatLinks(project)}`;
  }

  if (wantsLimits) {
    if (!project.limitations?.length) return `${project.title} has no limitations recorded on the site.`;
    return `Limitations noted for ${project.title}:\n${project.limitations.map((item) => `- ${item}`).join("\n")}\n${formatLinks(project)}`;
  }

  if (wantsLive) {
    if (project.live) return `${project.title} live site: ${project.live}\nStatus: ${project.status}`;
    return `${project.title} has no live deployment listed. Status: ${project.status}.\n${formatLinks(project)}`;
  }

  if (wantsRepo) {
    const stats = projectStats(project);
    const repoLines = stats.repos.map(
      (repo) =>
        `- ${repo.name}: ${repo.url}${!repo.hideCommitCount && repo.commits ? ` (${repo.commits} commits, ${repo.activeDays} active days)` : ""}`,
    );
    return `${project.title} repositories:\n${repoLines.join("\n")}${project.live ? `\nLive site: ${project.live}` : ""}`;
  }

  if (wantsLog && project.milestones?.length) {
    return `${project.title} build log:\n${project.milestones
      .slice(0, 6)
      .map((item) => `- ${fmtDate(item.date)} ${item.title}: ${item.detail}`)
      .join("\n")}${project.milestones.length > 6 ? `\nMore at ${fullUrl(`/work/${project.slug}`)}` : ""}`;
  }

  if (wantsBuild) {
    const decisions = (project.decisions ?? [])
      .slice(0, 4)
      .map(([term, detail]) => `- ${term}: ${detail}`)
      .join("\n");
    return `${project.title} stack: ${project.stack.join(", ")}.${
      project.architecture?.caption ? `\nArchitecture: ${project.architecture.caption}` : ""
    }${decisions ? `\nKey decisions:\n${decisions}` : ""}\n${formatLinks(project)}`;
  }

  if (wantsFeatures && project.features?.length) {
    return `${project.title}: ${project.tagline}.\nWhat it does:\n${project.features
      .slice(0, 8)
      .map((item) => `- ${item}`)
      .join("\n")}\n${formatLinks(project)}`;
  }

  const evidence = projectEvidence(project, query);
  if (evidence) return evidence;

  return `${project.title} (${project.tier ?? "Build"}, ${project.status}) - ${project.tagline}.\n${project.summary}\nStack: ${project.stack.join(", ")}.\n${formatLinks(project)}`;
}

function availabilityAnswer() {
  return `${SITE.availability}. Based in ${SITE.location}.\nEmail: ${SITE.email}\nLinkedIn: ${SITE.socials.linkedin.href}\nResume: ${fullUrl(SITE.resume)}\nBrief: ${fullUrl("/brief")}`;
}

function contactAnswer() {
  return `Email: ${SITE.email}\nGitHub: ${SITE.socials.github.href}\nLinkedIn: ${SITE.socials.linkedin.href}\nLeetCode: ${SITE.socials.leetcode.href}\nResume: ${fullUrl(SITE.resume)}`;
}

function aboutAnswer() {
  return `${SITE.name} is a ${SITE.role} based in ${SITE.location}. ${SITE.headline} ${SITE.intro}\n${SITE.availability}.`;
}

function educationAnswer() {
  return `Education:\n${EDUCATION.map((item) => `- ${item.period}: ${item.title}, ${item.place} (${item.detail})`).join("\n")}`;
}

function experienceAnswer() {
  return `Experience and training:\n${EXPERIENCE.map(
    (item) => `- ${item.period}: ${item.role}, ${item.org} (${item.mode}). ${item.summary}`,
  ).join("\n")}`;
}

function certificationsAnswer() {
  return `Certifications and courses:\n${CERTIFICATIONS.map(
    (item) => `- ${item.year}: ${item.title}, ${item.issuer} (${item.kind}). ${item.relevance}`,
  ).join("\n")}`;
}

function achievementsAnswer() {
  return `Achievements:\n${ACHIEVEMENTS.map(
    (item) => `- ${item.year}: ${item.title}, ${item.org}${item.note ? `. ${item.note}` : ""}`,
  ).join("\n")}`;
}

function githubAnswer() {
  const top = [...ALL_REPOS]
    .filter((repo) => repo.name !== SITE.socials.github.user && repo.kind !== "meta")
    .sort((a, b) => b.stars - a.stars || b.commits - a.commits || a.name.localeCompare(b.name))
    .slice(0, 4)
    .map((repo) => `- ${repo.name}: ${repo.url}${!repo.hideCommitCount ? ` (${repo.commits} commits)` : ""}`)
    .join("\n");
  return `GitHub data as of ${fmtDate(GITHUB_AS_OF)}: ${TOTALS.publicRepos} public repositories, ${TOTALS.commits} commits, ${TOTALS.activeDays} active days, ${TOTALS.stars} stars and ${TOTALS.followers} followers, since ${fmtDate(TOTALS.since)}.\nTop repositories:\n${top}\nActivity: ${fullUrl("/activity")}`;
}

function generalSkillsAnswer() {
  const groups = SKILL_GROUPS.map((group) => {
    const core = group.items.filter((skill) => tierOf(skill) === "Core").map((skill) => skill.name);
    return core.length ? `${group.title}: ${core.join(", ")}` : null;
  }).filter(Boolean);
  return `Core stack by area:\n${groups.map((line) => `- ${line}`).join("\n")}\nFull evidence-based skill list: ${fullUrl("/about#stack")}`;
}

function skillAnswer(skills) {
  return skills
    .slice(0, 4)
    .map(
      (skill) =>
        `- ${skill.name}: ${skill.tier} (${skill.group}). ${skill.note} Used in: ${
          skill.projects?.map((project) => project.title).join(", ") || "practice repositories"
        }.`,
    )
    .join("\n");
}

function stackTechAnswer(matches) {
  return matches
    .slice(0, 5)
    .map(
      ({ label, projects }) =>
        `- ${label}: used in ${projects.map((project) => project.title).join(", ")}.${
          projects[0]?.fullPage ? ` ${fullUrl(`/work/${projects[0].slug}`)}` : ""
        }`,
    )
    .join("\n");
}

function findStackTech(query) {
  const found = new Map();
  for (const project of PROJECTS_BY_WEIGHT) {
    for (const tech of project.stack ?? []) {
      const base = tech.replace(/\s+\d[\d.+-]*\s*$/, "");
      const aliases = [...new Set([lower(tech), lower(base)])].filter((alias) => alias.length >= 2);
      if (!aliases.some((alias) => hasPhrase(query, alias))) continue;
      const key = lower(tech);
      if (!found.has(key)) found.set(key, { label: tech, projects: [] });
      found.get(key).projects.push(project);
    }
  }
  return [...found.values()];
}

function projectsAnswer(all) {
  if (all) {
    return `Projects, strongest first:\n${PROJECTS_BY_WEIGHT.map(
      (project) =>
        `- ${project.title} (${project.tier}, ${project.category}, ${project.status}): ${project.tagline}. ${
          project.fullPage ? fullUrl(`/work/${project.slug}`) : projectStats(project).repos[0]?.url ?? ""
        }`,
    ).join("\n")}`;
  }
  return `Full case studies:\n${FULL_PROJECTS.map(
    (project) =>
      `- ${project.title} (${project.tier}, ${project.category}, ${project.status}): ${project.tagline}. ${fullUrl(`/work/${project.slug}`)}`,
  ).join("\n")}\nCompact builds and practice rows: ${fullUrl("/work")}`;
}

function notesAnswer() {
  return `Engineering notes:\n${POSTS.map(
    (post) => `- ${post.title} (${fmtDate(post.date)}): ${post.summary} ${fullUrl(`/notes/${post.slug}`)}`,
  ).join("\n")}`;
}

function pagesAnswer() {
  const pages = [
    ["/", "Home"],
    ["/work", "Work"],
    ...SPINE.map((item) => [item.href, item.label]),
    ["/brief", "Brief, one-screen printable summary"],
  ];
  const seen = new Set();
  const lines = pages
    .filter(([href]) => {
      if (seen.has(href)) return false;
      seen.add(href);
      return true;
    })
    .map(([href, label]) => `- ${label}: ${fullUrl(href)}`);
  return `Site pages:\n${lines.join("\n")}`;
}

function focusAnswer() {
  return `Current focus:\n${ABOUT.focus.map(([term, detail]) => `- ${term}: ${detail}`).join("\n")}\nInterests: ${ABOUT.interests.join("; ")}.`;
}

function helpAnswer(project) {
  if (project) {
    return `I answer from the ${project.title} case-study data: its problem, features, stack, decisions, limitations, build log, repositories and live link. Try "What problem does it solve?", "How is it built?" or "What are the limitations?".`;
  }
  return `I answer from this site's data about Vignesh: projects, stack, experience, education, GitHub record, notes and contact details. Try "What has Vignesh built?", "What is his stack?" or "Is he open to internships?". For anything outside that, email ${SITE.email}.`;
}

function greetingAnswer(project) {
  return project
    ? `Hi. Ask me anything about ${project.title} using its case study data.`
    : `Hi. Ask about Vignesh's projects, stack, experience, education, GitHub record or contact details.`;
}

function keywordFallback(query) {
  const words = tokenize(query);
  if (!words.length) return null;

  let bestProject = null;
  let bestProjectScore = 0;
  for (const project of PROJECTS_BY_WEIGHT) {
    const haystack = lower(
      [
        project.title,
        project.tagline,
        project.summary,
        project.stack.join(" "),
        (project.features ?? []).join(" "),
        project.category,
      ].join(" "),
    );
    const score = words.filter((word) => haystack.includes(word)).length;
    if (score > bestProjectScore) {
      bestProject = project;
      bestProjectScore = score;
    }
  }
  if (bestProject && bestProjectScore >= 2) return projectAnswer(bestProject, query);

  let bestPost = null;
  let bestPostScore = 0;
  for (const post of POSTS) {
    const haystack = lower([post.title, post.summary, post.tags.join(" ")].join(" "));
    const score = words.filter((word) => haystack.includes(word)).length;
    if (score > bestPostScore) {
      bestPost = post;
      bestPostScore = score;
    }
  }
  if (bestPost && bestPostScore >= 2) {
    return `${bestPost.title} (${fmtDate(bestPost.date)}): ${bestPost.summary} ${fullUrl(`/notes/${bestPost.slug}`)}`;
  }
  return null;
}

export function answerLocally({ assistant = "portfolio", project = null, message }) {
  const query = lower(message.trim());
  const compact = query.replace(/\s+/g, " ");

  if (/^(hi|hello|hey|namaste|vanakkam|good (morning|afternoon|evening))\b/.test(compact)) {
    return greetingAnswer(project);
  }
  if (/\b(thanks|thank you|thx)\b/.test(compact)) {
    return `You're welcome. If a detail is not on the site, email ${SITE.email}.`;
  }
  if (/\b(who are you|what can you do|how can you help|what do you know|help me)\b/.test(compact)) {
    return helpAnswer(project);
  }

  if (assistant === "project" && project) {
    if (/\b(email|contact|hire|hiring|available|availability|resume|cv)\b/.test(compact)) {
      return `${SITE.availability}.\n${contactAnswer()}\nBrief: ${fullUrl("/brief")}`;
    }
    return projectAnswer(project, compact);
  }

  const sections = [];
  const seen = new Set();
  const add = (key, value) => {
    if (!value || seen.has(key)) return;
    seen.add(key);
    sections.push(value);
  };

  const matchedProject = findProject(compact);
  if (matchedProject) add("project", projectAnswer(matchedProject, compact));

  if (/\b(resume|cv)\b/.test(compact)) add("resume", `Resume: ${fullUrl(SITE.resume)}\nOne-screen brief: ${fullUrl("/brief")}`);
  if (/\b(available|availability|open to|hiring|hire|recruiter|opportunit(y|ies)|looking for|internships?|full[- ]time|job)\b/.test(compact)) {
    add("availability", availabilityAnswer());
  }
  if (/\b(contact|email|reach out|get in touch|message)\b/.test(compact)) add("contact", contactAnswer());
  if (/\b(location|located|based|where is he|where does he live|remote|relocate)\b/.test(compact)) {
    add("location", `${SITE.name} is based in ${SITE.location}. ${SITE.availability}.`);
  }
  if (
    /\b(who is|about him|background|introduction|introduce|summary|profile|tell me about (him|vignesh|yourself)|bio)\b/.test(
      compact,
    )
  ) {
    add("about", aboutAnswer());
  }
  if (
    /\b(education|college|degree|b\.?e\.?|cgpa|school|university|engineering student|student|study|studied|studying|qualification)\b/.test(
      compact,
    )
  ) {
    add("education", educationAnswer());
  }
  if (
    /\b(experience|work history|employment|employer|company|worked (at|for|with)|where (does|did) he work|has he worked|internship at|where did he intern|skill craft|training)\b/.test(
      compact,
    )
  ) {
    add("experience", experienceAnswer());
  }
  if (/\b(certifications?|certificates?|courses?)\b/.test(compact)) add("certs", certificationsAnswer());
  if (/\b(achievements?|awards?|leetcode|shield award|rank)\b/.test(compact)) add("achievements", achievementsAnswer());
  if (/\b(github|commits?|contributions?|active days?|stars?|followers?|activity|repositories|repos)\b/.test(compact)) {
    add("github", githubAnswer());
  }
  if (/\b(notes?|blog|articles?|writes?|written|posts?)\b/.test(compact)) add("notes", notesAnswer());
  if (/\b(pages?|routes?|brief|print|sitemap|site map|navigate|navigation)\b/.test(compact)) add("pages", pagesAnswer());
  if (/\b(focus|focusing|interests?|principles?|currently|right now|next steps?|working on)\b/.test(compact)) {
    add("focus", focusAnswer());
  }

  const matchedSkills = findSkills(compact).filter(
    (skill) => !(seen.has("github") && lower(skill.name) === "git & github"),
  );
  if (matchedSkills.length) {
    add("skills", skillAnswer(matchedSkills));
  } else if (
    /\b(skills?|stack|technologies|tech|frameworks?|languages?|tools?|what does he know|what does vignesh know|proficient)\b/.test(
      compact,
    )
  ) {
    add("skills", generalSkillsAnswer());
  } else {
    const matchedTech = findStackTech(compact);
    if (matchedTech.length) add("stack", stackTechAnswer(matchedTech));
  }

  const asksAllProjects = /\b(all|every|list)\s+(the\s+)?(projects?|builds?|work)\b/.test(compact);
  const asksProjects =
    /\b(projects?|case stud(y|ies)|builds?|selected work|portfolio work)\b/.test(compact) ||
    /\bwhat (has|did) (he|vignesh) (built|build|made|make)\b/.test(compact) ||
    /\bwhat has been built\b/.test(compact);
  if ((asksProjects || asksAllProjects) && !matchedProject && !matchedSkills.length) {
    add("projects", projectsAnswer(asksAllProjects));
  }

  if (!sections.length) {
    const fallback = keywordFallback(compact);
    if (fallback) return fallback;
    return `I couldn't find that in the site data. I can answer questions about Vignesh's projects, stack, experience, education, GitHub record, notes and contact details. For anything else, email ${SITE.email}.`;
  }

  return sections.slice(0, 3).join("\n\n");
}
