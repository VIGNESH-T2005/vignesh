import { SITE, SPINE } from "@/data/site";
import { FULL_PROJECTS } from "@/data/projects";
import { POSTS } from "@/data/blog";

export default function sitemap() {
  const now = new Date();
  const staticPaths = ["/", ...SPINE.map((item) => item.href), "/brief"];
  const uniq = [...new Set(staticPaths)];

  return [
    ...uniq.map((path) => ({
      url: `${SITE.url}${path === "/" ? "" : path}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: path === "/" ? 1 : 0.7,
    })),
    ...FULL_PROJECTS.map((project) => ({
      url: `${SITE.url}/work/${project.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: project.fullPage && project.weight >= 90 ? 0.9 : 0.8,
    })),
    ...POSTS.map((post) => ({
      url: `${SITE.url}/notes/${post.slug}`,
      lastModified: new Date(post.date),
      changeFrequency: "yearly",
      priority: 0.6,
    })),
  ];
}
