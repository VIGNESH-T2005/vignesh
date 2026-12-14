/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  async redirects() {
    // Every old URL lands on its new route or on the compact row that now
    // carries it. The fallback for unknown project slugs keeps the 16 old
    // project pages from turning into 404s if a slug is ever renamed.
    return [
      { source: "/projects", destination: "/work", permanent: true },
      { source: "/projects/hrc-tech", destination: "/work/hrc-tech", permanent: true },
      { source: "/projects/shop-zone", destination: "/work/shop-zone", permanent: true },
      { source: "/projects/retailflow", destination: "/work/retailflow", permanent: true },
      { source: "/projects/careerlens", destination: "/work/careerlens", permanent: true },
      { source: "/projects/portfolio", destination: "/work/portfolio", permanent: true },
      { source: "/projects/lms", destination: "/work/lms", permanent: true },
      { source: "/projects/powerbi-analytics", destination: "/work/powerbi-analytics", permanent: true },
      { source: "/projects/tic-tac-toe", destination: "/work#tic-tac-toe", permanent: true },
      { source: "/projects/stopwatch", destination: "/work#stopwatch", permanent: true },
      { source: "/projects/java-mvc", destination: "/work#java-mvc", permanent: true },
      { source: "/projects/java-awt", destination: "/work#java-awt", permanent: true },
      { source: "/projects/java-problems", destination: "/work#java-problems", permanent: true },
      { source: "/projects/ps-java", destination: "/work#ps-java", permanent: true },
      { source: "/projects/java-oops", destination: "/work#java-oops", permanent: true },
      { source: "/projects/js-basics", destination: "/work#js-basics", permanent: true },
      { source: "/projects/dsa-java", destination: "/work#dsa-java", permanent: true },
      { source: "/projects/:slug", destination: "/work", permanent: true },
      { source: "/skills", destination: "/about#stack", permanent: true },
      { source: "/experience", destination: "/about#experience", permanent: true },
      { source: "/education", destination: "/about#education", permanent: true },
      { source: "/achievements", destination: "/about#certifications", permanent: true },
      { source: "/learning", destination: "/activity", permanent: true },
      { source: "/github", destination: "/activity", permanent: true },
      { source: "/coding", destination: "/activity", permanent: true },
      { source: "/changelog", destination: "/activity", permanent: true },
      { source: "/blog", destination: "/notes", permanent: true },
      { source: "/blog/:slug", destination: "/notes/:slug", permanent: true },
      { source: "/recruiter", destination: "/brief", permanent: true },
      { source: "/command", destination: "/work", permanent: true },
    ];
  },
};

export default nextConfig;
