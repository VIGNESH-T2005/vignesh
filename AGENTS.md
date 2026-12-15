# Portfolio redesign: Vignesh T

Personal developer portfolio. Same repo, same Vercel project, same domain (https://vignesh-me.vercel.app/).
Links that must stay: GitHub https://github.com/VIGNESH-T2005 , LinkedIn https://www.linkedin.com/in/vignesh-t-web-dev/

## Goal
Replace the old design with "The Descent": one continuous vertical cut through a full-stack system.
Real 3D and one GSAP scroll timeline, but every page stays readable without WebGL. It must not look
AI-generated. The old design is replaced, not tweaked.

## Stack
Next.js 16 App Router, JavaScript (not TypeScript), Tailwind CSS v4, three, @react-three/fiber,
@react-three/drei, gsap + @gsap/react. Framer Motion stays installed until the final cleanup slice;
remove it only after no component imports it. Deploy target: Vercel.
Do not upgrade dependency majors without asking. Do not touch domain or Vercel settings.

## Working rules
1. Work only on the branch `Redesign-V2`. Never commit to main.
2. Before UI work in a new session, read `.opencode/skills/design-direction` and `anti-slop`.
3. Build in small slices, one concern at a time, and commit after each slice with a clear message.
4. After every visual change, screenshot at 1440px and 390px, critique the screenshots honestly,
   fix problems, then report.
5. Never invent content, metrics, testimonials, job titles or project descriptions. Content lives in
   `src/data/`. If something is missing, leave a clearly marked TODO and ask.
6. Use Context7 for GSAP, R3F, drei and Next.js docs instead of relying on memory.
7. Ask before adding a new dependency.
8. Keep exactly one `<Canvas>` and one GSAP master timeline in the whole site.

## Design decisions (locked)
- Concept: The Descent — one continuous vertical cut through a full-stack system; scroll descends
  Surface -> Client -> API -> Application -> Data -> Bedrock, while HTML content stays readable and
  the Brief is one click away.
- Palette: shaft `#101211`, concrete `#D6D0C2`, signal `#E3B505`. These are the only three colours.
  Other tones are opacity steps of these three. No gradients. Single dark theme; `/brief` prints white.
- Fonts: Archivo (display and body) + Azeret Mono (labels, measurements, annotations).
  Load Archivo with its `wdth` axis. Do not use Inter, Poppins, Roboto or Space Grotesk.
- Grid: 12 columns, 1440px max, 64px desktop margins, 20px mobile margins, 24px gutters.
  Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192. Radii: 0 and 2px only. Borders: 1px.
  No shadows. No glass. No floating particles.
- Type scale: display 136/120 desktop, 64/58 mobile; H1 88/80, 48/46; H2 56/56, 36/38;
  H3 32/36, 26/30; lead 22/34, 20/30; body 17/28, 16/26; mono label 12/18, 11/16.
- The one meaningful 3D idea: a single orthographic cutaway of five strata over bedrock. The camera
  translates vertically only; the active layer edge turns signal yellow; layers separate slightly as
  they pass. Reduced motion or no WebGL shows the static cutaway with all layers visible.
- Mobile: no pin, no camera travel, no Canvas. Stacked sections over a static section drawing.
- `/brief` is a one-screen, print-ready HTML summary with no Canvas, linked from every page.

## Project ordering
- Order is weight-driven from `src/data/projects.js`: `weight` descending, then title. Never hardcode
  project order or tier membership in JSX.
- Only Flagship and Major tiers get `/work/[slug]` pages. Small builds and Practice are compact rows
  with anchors and no case-study pages.
- The portfolio is the current live site and appears after CareerLens. P2 (old Shop-Zone) is retired;
  the old Shop-Zone repos stay in the Activity inventory only.
- Auto-added GitHub repositories appear in the repository ledger, after curated projects, until they
  are promoted with a weight and tier.

## GitHub data
- Every repo, commit and active-day count comes from `src/lib/github.js` or
  `src/data/github.generated.json`. No count literals in components.
- Every count block renders "GitHub data as of <date>".
- No LOC anywhere. `shop` never displays a commit count.
- Live repository discovery is cached for one hour. A daily GitHub Action refreshes the committed
  snapshot. If both fail, the last committed snapshot renders with its date.
- Token env: `GITHUB_TOKEN` locally and on Vercel; `GH_STATS_TOKEN` in Actions. Server-only. Never
  commit it or expose it with `NEXT_PUBLIC_`.

## Routes
Spine: `/`, `/work`, `/work/[slug]`, `/about`, `/activity`, `/notes`, `/notes/[slug]`, `/contact`,
`/brief`. Every old page URL 308s to its new route or anchored compact row. `/command` -> `/work`.
`/recruiter` -> `/brief`. Sitemap lists only real new routes.

## Banned (AI tells). Treat each as a bug.
- purple/blue/pink gradients, gradient text, gradient buttons
- glassmorphism cards, blur-backdrop panels
- glowing blobs/orbs, aurora backgrounds, random floating particles or shapes
- emoji as icons; icon-in-a-colored-square feature cards
- centered hero + three equal cards + CTA button layout
- uniform rounded-xl/2xl on everything, drop shadows on everything
- generic copy: "passionate developer", "crafting digital experiences", "building the future", "Hi, I'm ... "
- fake stats, fake testimonials, placeholder lorem text
- default Tailwind palette colors used unmodified
- scroll-triggered fade-up on every element
- progress bars, skill percentages and self-rated scores

## Motion rules
One easing curve `cubic-bezier(0.22, 1, 0.36, 1)` and one duration scale (180ms UI, 320ms section,
600ms major). Motion must explain or reveal something. Respect `prefers-reduced-motion`: disable scroll
choreography and render a static frame. Do not animate the same element with GSAP and Framer Motion.

## 3D rules
Canvas is lazy-loaded with `dynamic(..., { ssr: false })`, has a non-WebGL fallback, `dpr` capped at 2,
and uses `frameloop="demand"` plus `invalidate()`. No GLB, no textures, no particles. The camera moves
on Y only and reads a plain progress object inside `useFrame`. Never set React state per scroll tick.
