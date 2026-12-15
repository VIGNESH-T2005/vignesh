// Core identity + navigation. Everything else lives in the other data files.
export const SITE = {
  url: "https://vignesh-me.vercel.app",
  name: "Vignesh T",
  shortName: "Vicky",
  role: "Full-Stack Developer",
  email: "vigneshhari8739@gmail.com",
  resume: "/Vignesh-T-Resume.pdf",
  location: "Tamil Nadu, India",
  headline: "I build secure, production-style full-stack web apps.",
  intro:
    "Final-year Electronics & Communication Engineering student building full-stack applications with React, ASP.NET Core, Node.js and PostgreSQL, and practising problem solving with DSA in Java.",
  roles: ["Full-Stack Developer", "React + ASP.NET Core", "Java Problem Solver"],
  availability: "Open to internships and full-time full-stack developer roles",
  roleFocus: "Full-Stack Developer",
  socials: {
    github: { label: "GitHub", href: "https://github.com/VIGNESH-T2005", user: "VIGNESH-T2005" },
    linkedin: { label: "LinkedIn", href: "https://www.linkedin.com/in/vignesh-t-web-dev/" },
    leetcode: { label: "LeetCode", href: "https://leetcode.com/u/vignesh_webdev/", user: "vignesh_webdev" },
  },
  formspreeId: "xvzpylkw",
};

// The new spine. Brief sits apart from these, in the header and footer.
export const SPINE = [
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/activity", label: "Activity" },
  { href: "/notes", label: "Notes" },
  { href: "/contact", label: "Contact" },
];

export const ABOUT = {
  headline: "The edge cases are the work.",
  paragraphs: [
    "I'm an Electronics & Communication Engineering student who moved into software because I like building things people can actually use. I work across the stack: React on the front, ASP.NET Core or Node/Express on the back, and PostgreSQL, MySQL or MongoDB underneath.",
    "My flagship project, HRC TECH, is a full e-learning platform with role-based access, Stripe payments and watermarked course content. I care about the unglamorous parts too: authentication, validation, error handling and deployment.",
    "I learn by shipping. The work on GitHub runs from first HTML, CSS and JavaScript apps in 2025 to Java problem-solving practice and a .NET platform with payments.",
  ],
  interests: [
    "Secure, full-stack web applications",
    "REST API design, authentication and payments",
    "Data structures & algorithms in Java",
    "Clean, maintainable architecture",
    "Data analytics with Power BI",
  ],
  principles: [
    ["Security by default", "Hashed tokens, httpOnly cookies, rate limits and server-side authorization. HRC TECH enforces all four in its API."],
    ["Ship it", "Live demos on Vercel, Render and Netlify, not just local projects. Shop-Zone's checkout runs Stripe test mode against a deployed frontend and API."],
    ["Readable architecture", "Layered backends and small, well-named components that are easy to extend. HRC TECH is split into Domain, Application, Infrastructure and API projects."],
  ],
  focus: [
    ["Now", "Full-stack projects with .NET and React; Java DSA practice"],
    ["Next", "Deeper testing and deployment automation for HRC TECH"],
    ["Looking for", "Internships and full-time full-stack developer roles"],
  ],
};
