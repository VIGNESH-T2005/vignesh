---
name: anti-slop
description: Audit frontend changes for generic AI-looking design and copy. Use before finishing any UI task or when asked to review, polish or clean up the design.
---

# Anti-slop audit

Run this before reporting a frontend task as done.

1. List the files changed (`git diff --stat`) and read the UI diff.
2. Check every item in the "Banned" list in AGENTS.md. Report each violation with file and line.
3. Check copy: any sentence that could appear on a thousand other portfolios is a violation. Rewrite it
   to say something specific and true, or mark it TODO for the owner.
4. Check consistency: spacing from one scale, radii from at most two values, one easing curve, max 3 colors.
5. Check hierarchy: squint at the screenshot. One thing should dominate each screen.
6. Take Playwright screenshots at 1440px and 390px. If something looks like a template, say so and fix it.
7. Fix violations, then output a short list: what was wrong, what changed. Do not praise the result.
