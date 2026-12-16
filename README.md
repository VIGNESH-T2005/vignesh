# Vignesh T: Developer Portfolio

Single-page descent through a full-stack system, built with Next.js 16 (App Router), JavaScript and Tailwind CSS v4. The interface is HTML and CSS; there is no WebGL runtime.

Live: https://vignesh-me.vercel.app

## Routes

- `/` The Descent: Surface, Client, API, Application, Data, Bedrock
- `/work` weight-ordered project ledger
- `/work/[slug]` Flagship and Major case studies
- `/about`, `/activity`, `/notes`, `/notes/[slug]`, `/contact`
- `/brief` one-screen, print-ready summary

Old routes 308 to their new destinations. `/command` goes to `/work` and `/recruiter` goes to `/brief`. The sitemap lists only the routes above.

## Design

- One vertical cut through the stack, with HTML content readable without scripts or WebGL.
- Shaft `#101211`, concrete `#D6D0C2`, signal `#E3B505` and oxide `#C4513A`.
- Archivo for display and body, Azeret Mono for labels and measurements.
- Scroll motion is CSS-only and progressive: the hero log and name move at different rates, chapter headings cut in, and the closing signal panel rises. The static frame is the fallback; `prefers-reduced-motion` disables the choreography.
- The GitHub totals strip and contribution calendar are manually scrollable; both hide their scrollbars. The calendar opens at the newest weeks.

## Assistants

Two assistants read only from `src/data/`, so they never invent work, metrics or answers:

- **Portfolio assistant** (`Ask about Vignesh`): floating panel on every route except `/brief` and case-study pages.
- **Build assistant** (`Ask this build`): inline panel at the end of each `/work/[slug]` case study, grounded in that project's problem, stack, decisions, limitations, build log and repositories.

Both post to `POST /api/chat` (Node runtime, 500-character message limit, last 6 history messages, best-effort 10 requests/minute per IP). When `GROQ_API_KEY` is set, the route calls Groq's OpenAI-compatible REST endpoint with a facts-only prompt built from the data files (default model `openai/gpt-oss-20b`, override with `GROQ_MODEL`); no SDK dependency. Without a key, or if Groq fails, a deterministic local answerer responds from the same data and cites the GitHub snapshot date. Both panels hide in print.

## Single source of truth

All copy and numbers live in `src/data/`.

| File | Contents |
|---|---|
| `site.js` | identity, navigation, about copy |
| `projects.js` | curated projects, weights, tiers, case-study content |
| `github.generated.json` | dated GitHub snapshot: repositories, commits, daily counts |
| `github.config.js` | repository classification and display metadata |
| `repos.js` | snapshot selectors, totals and the GitHub date |
| `skills.js` | skills with the projects that prove them; tiers are computed |
| `journey.js` | experience, education, certifications, achievements |
| `blog.js` | engineering notes |

Project order comes from `weight` descending, then title. No component hardcodes project order or tier membership. Every count block shows the snapshot date; no count is typed into JSX.

## GitHub data

The site renders `src/data/github.generated.json` at build time. Regenerate it locally with a read-only token:

```bash
node scripts/sync-github.mjs
```

The script uses `GH_STATS_TOKEN` in Actions or `GITHUB_TOKEN` locally and on Vercel. Tokens are server-only and must never be prefixed with `NEXT_PUBLIC_`. A refresh failure leaves the last committed snapshot in place, with its original date. `.github/workflows/sync-github.yml` runs the same script daily and on manual dispatch; add `GH_STATS_TOKEN` under repository Actions secrets for that job.

## Setup

```bash
yarn install
yarn dev
```

Copy `.env.example` to `.env.local` if you need the optional values.

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | server-only key for assistant replies; without it the chat uses the local data answerer |
| `GROQ_MODEL` | optional Groq model override; defaults to `openai/gpt-oss-20b` |
| `GITHUB_TOKEN` | local snapshot sync; read-only public access is enough |
| `GH_STATS_TOKEN` | snapshot sync in GitHub Actions |
| `NEXT_PUBLIC_FORMSPREE_ID` | optional Formspree form override; defaults to the form in `site.js` |

`yarn lint` and `yarn build` are the checks. Deploy the `Redesign-V2` branch to the existing Vercel project; keep the domain on the production branch.
