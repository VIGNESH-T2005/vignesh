# Start here (OpenCode desktop app, no terminal)

## 1. Put the files in your repo
Copy these into the ROOT of your `vignesh` repo folder (same level as package.json):
- AGENTS.md
- opencode.json
- the `.opencode` folder (skills + command)
- the `starter` folder (reference code for GitHub stats; the agent will place it)

Tip: `.opencode` is a hidden folder. In Windows Explorer turn on "Hidden items";
on Mac press Cmd+Shift+. in Finder. Or skip manual copying and paste the files' contents
into the OpenCode app chat and tell it to create them at those paths.

## 2. Open the project in the OpenCode app
Open the repo folder as the project. Connect your model provider in the app settings.
Make sure Node.js is installed on your PC (the Playwright and Context7 helpers need it).

## 3. Make a branch (Git panel in the app or GitHub Desktop)
Create a branch named `Redesign-V2`. Never work on main.

## 4. Switch to Plan mode and send this first prompt
> Plan only, no code. Read AGENTS.md and the skills in .opencode/skills. Look at this repo, then follow
> the design-direction skill: propose 3 genuinely different concepts for my portfolio and wait for my pick.
> Then fill in the "Design decisions" block in AGENTS.md with me before building anything.

## 5. Then build, in this order, one prompt per step
1. tokens, fonts, layout (no 3D, no motion)
2. my real content (I will give you projects and text)
3. the 3D scene alone
4. GSAP scroll choreography
5. stats: "move starter/ into the app, wire the stats into the scene"
6. run /rmslop, fix, then check mobile

## 6. GitHub stats token
GitHub > Settings > Developer settings > Personal access tokens > create one with NO extra scopes.
Vercel > your project > Settings > Environment Variables > add GITHUB_TOKEN.
Never put the token in the repo.

## 7. Publish
Push `Redesign-V2`. Vercel makes a preview URL. When happy, merge to main and
vignesh-me.vercel.app updates automatically.
