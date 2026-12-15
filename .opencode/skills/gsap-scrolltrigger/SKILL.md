---
name: gsap-scrolltrigger
description: Rules for GSAP and ScrollTrigger in React/Next.js. Use when adding scroll animation, timelines, text splitting or camera choreography.
---

# GSAP + ScrollTrigger rules

- Install only `gsap` and `@gsap/react`. All plugins are included and free.
- Register plugins once in a client module: `gsap.registerPlugin(useGSAP, ScrollTrigger)`.
- Always use the `useGSAP` hook with a `scope` ref. It handles cleanup; never leave raw `gsap.to` in `useEffect`.
- Animate `transform` and `opacity` only. Never animate width, height, top, left or margin.
- Use `gsap.matchMedia()` to split desktop, mobile and `(prefers-reduced-motion: reduce)` behavior.
- Define easing and duration once as tokens and reuse them.
- For scroll-driven camera movement: one master timeline with `scrub: 1` and `pin`, animating a plain object
  (progress 0..1) that the R3F scene reads inside `useFrame`. Do not call React state setters on every scroll tick.
- Call `ScrollTrigger.refresh()` after fonts and images load and after dynamic content mounts.
- If Lenis is used, connect it with `lenis.on('scroll', ScrollTrigger.update)` and drive it from `gsap.ticker`.
- Do not animate the same element with GSAP and Framer Motion.
- Look up current API in Context7 before using a plugin you have not used in this repo.
