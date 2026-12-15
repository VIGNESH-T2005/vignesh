"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { SITE, SPINE } from "@/data/site";
import SplitText from "./SplitText";
import ProjectPreview from "./ProjectPreview";
import s from "@/app/home.module.css";

const GitHubGrid3D = dynamic(() => import("./GitHubGrid3D"), {
  ssr: false,
  loading: () => (
    <div className={s.canvasLoading}>
      <span>Loading contribution grid</span>
    </div>
  ),
});

// Near-to-far planes in the hero tunnel. `left`/`top` are percentages of the
// stage; `z` is the resting depth before the scroll drive moves planes forward.
// Near-to-far planes in the hero tunnel. `left`/`top` are the resting frame
// positions; `toLeft`/`toTop` are where each plane converges as it approaches
// the camera, so the type sweeps through the viewport instead of off the edges.
const HERO_PLANES = [
  { word: "BUILD", left: "9%", top: "20%", z: -160, rot: -5, tone: "violet", toLeft: "34%", toTop: "30%" },
  { word: "CREATE", left: "100%", top: "9%", z: -420, rot: 4, tone: "outlineViolet", toLeft: "68%", toTop: "28%" },
  { word: "ENGINEER", left: "107%", top: "99%", z: -680, rot: -3, tone: "outlineWhite", toLeft: "64%", toTop: "68%" },
  { word: "INNOVATE", left: "-19%", top: "106%", z: -940, rot: 4, tone: "violet", toLeft: "36%", toTop: "68%" },
  { word: "YOUR IDEAS", left: "130%", top: "79%", z: -1200, rot: -4, tone: "outlineViolet", toLeft: "66%", toTop: "52%" },
  { word: "YOUR DIGITAL WORLD", left: "-43%", top: "78%", z: -1460, rot: 3, tone: "outlineWhite", toLeft: "50%", toTop: "50%" },
];

const LEVELS = [
  { level: 0, color: "rgba(255,255,255,0.07)" },
  { level: 1, color: "rgba(107,92,231,0.36)" },
  { level: 2, color: "rgba(107,92,231,0.62)" },
  { level: 3, color: "#6B5CE7" },
  { level: 4, color: "#EDEDED" },
];

function Arrow() {
  return (
    <span className={s.arrow} aria-hidden="true">
      ↗
    </span>
  );
}

export default function HomeExperience({ featured, identityImages, identityNotes, github }) {
  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const pinRef = useRef(null);
  const stageRef = useRef(null);
  const tunnelRigRef = useRef(null);
  const tunnelRef = useRef(null);
  const copyRef = useRef(null);
  const copyInnerRef = useRef(null);
  const veilRef = useRef(null);
  const finaleRef = useRef(null);
  const bottomRef = useRef(null);
  const [resetSignal, setResetSignal] = useState(0);
  const [gridMode, setGridMode] = useState("loading");

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return undefined;

      const mm = gsap.matchMedia();

      const setupHeroIntro = () => {
        const hero = heroRef.current;
        if (!hero) return;
        const veil = veilRef.current;
        const planes = gsap.utils.toArray(`.${s.plane}`, hero);
        const lines = gsap.utils.toArray("[data-hero-line]", hero);
        const kicker = hero.querySelector("[data-hero-kicker]");
        const desc = hero.querySelector("[data-hero-desc]");
        const actions = hero.querySelector("[data-hero-actions]");
        const foot = hero.querySelector("[data-hero-foot]");

        gsap.set(veil, { autoAlpha: 1 });
        gsap.set(planes, {
          xPercent: -50,
          yPercent: -50,
          z: (index) => HERO_PLANES[index].z,
          rotation: (index) => HERO_PLANES[index].rot,
          autoAlpha: 0,
        });
        gsap.set(lines, { yPercent: 138 });
        gsap.set([kicker, desc, actions, foot], { autoAlpha: 0, y: 18 });

        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .to(veil, { autoAlpha: 0, duration: 0.55, ease: "power2.inOut" }, 0.05)
          .to(
            planes,
            {
              autoAlpha: 1,
              duration: 0.9,
              stagger: 0.075,
            },
            0.18,
          )
          .to(kicker, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.45)
          .to(
            lines,
            {
              yPercent: 0,
              duration: 1.05,
              stagger: 0.11,
              ease: "expo.out",
            },
            0.6,
          )
          .to(desc, { autoAlpha: 1, y: 0, duration: 0.55 }, 1.35)
          .to(actions, { autoAlpha: 1, y: 0, duration: 0.55 }, 1.45)
          .to(foot, { autoAlpha: 1, y: 0, duration: 0.5 }, 1.6);

        return intro;
      };

      // Desktop: pinned hero with scroll-driven tunnel and pointer parallax.
      mm.add(
        "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
        () => {
          const hero = heroRef.current;
          const pin = pinRef.current;
          const stage = stageRef.current;
          const rig = tunnelRigRef.current;
          const tunnel = tunnelRef.current;
          const copy = copyRef.current;
          const copyInner = copyInnerRef.current;
          const finale = finaleRef.current;
          if (!hero || !pin || !stage || !rig || !tunnel || !copy || !copyInner) return undefined;

          setupHeroIntro();
          if (finale) gsap.set(finale, { autoAlpha: 0, y: 36 });

          const planes = gsap.utils.toArray(`.${s.plane}`, hero);
          const edges = gsap.utils.toArray(`.${s.edgeWord}`, hero);
          const foot = hero.querySelector("[data-hero-foot]");

          const scrollTl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "+=180%",
              pin,
              scrub: 0.5,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // Every plane travels from the back of the tunnel through the camera.
          // Staggered starts keep type crossing the frame for the whole pin.
          planes.forEach((plane, index) => {
            const start = 0.06 + index * 0.045;
            scrollTl.to(
              plane,
              {
                z: 760,
                left: `${HERO_PLANES[index].toLeft}`,
                top: `${HERO_PLANES[index].toTop}`,
                rotation: (index % 2 === 0 ? 1 : -1) * 7,
                duration: 0.42,
                ease: "power1.in",
              },
              start,
            );
            scrollTl.to(
              plane,
              { autoAlpha: 0, duration: 0.15, ease: "power1.in" },
              start + 0.27,
            );
          });

          scrollTl
            .to(tunnel, { rotationX: 5, rotationY: -4, duration: 1 }, 0)
            .to(
              copyInner,
              { yPercent: -12, autoAlpha: 0, duration: 0.22, ease: "power1.in" },
              0.24,
            )
            .to(foot, { autoAlpha: 0, duration: 0.18 }, 0.12)
            .to(finale, { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out" }, 0.7)
            .to(edges[0], { y: "-=130", rotate: "+=3", duration: 1 }, 0)
            .to(edges[1], { y: "+=130", rotate: "-=3", duration: 1 }, 0);

          // Pointer parallax. Depth does the rest: planes closer to the camera
          // shift further when the rig rotates.
          const rotY = gsap.quickTo(rig, "rotationY", { duration: 0.6, ease: "power3.out" });
          const rotX = gsap.quickTo(rig, "rotationX", { duration: 0.6, ease: "power3.out" });
          const copyX = gsap.quickTo(copy, "x", { duration: 0.8, ease: "power3.out" });
          const copyY = gsap.quickTo(copy, "y", { duration: 0.8, ease: "power3.out" });

          const onMove = (event) => {
            const rect = stage.getBoundingClientRect();
            const nx = (event.clientX - rect.left) / rect.width - 0.5;
            const ny = (event.clientY - rect.top) / rect.height - 0.5;
            rotY(nx * 7);
            rotX(ny * -5);
            copyX(nx * -14);
            copyY(ny * -10);
          };
          const onLeave = () => {
            rotY(0);
            rotX(0);
            copyX(0);
            copyY(0);
          };

          stage.addEventListener("pointermove", onMove);
          stage.addEventListener("pointerleave", onLeave);
          return () => {
            stage.removeEventListener("pointermove", onMove);
            stage.removeEventListener("pointerleave", onLeave);
          };
        },
      );

      // Mobile: same entrance, shallower tunnel, no pin and no pointer tilt.
      mm.add(
        "(max-width: 899px) and (prefers-reduced-motion: no-preference)",
        () => {
          setupHeroIntro();
          gsap.to(`.${s.heroStage} .${s.edgeWord}`, {
            scrollTrigger: {
              trigger: heroRef.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
            y: (index) => (index === 0 ? -40 : 40),
            ease: "none",
          });
        },
      );

      // Shared section reveals (both desktop and mobile, motion allowed).
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const isDesktop = window.matchMedia("(min-width: 900px)").matches;

        // Split text reveals (words or characters slide up from their mask).
        gsap.utils.toArray("[data-split][data-split-reveal='in']", root).forEach((el) => {
          const inners = el.querySelectorAll("[data-split-inner]");
          if (!inners.length) return;
          gsap.fromTo(
            inners,
            { yPercent: 140 },
            {
              yPercent: 0,
              duration: 0.95,
              ease: "expo.out",
              stagger: 0.028,
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            },
          );
        });

        // Editorial statement: words brighten one after another as it passes.
        gsap.utils.toArray("[data-split][data-split-reveal='scrub']", root).forEach((el) => {
          const inners = el.querySelectorAll("[data-split-inner]");
          if (!inners.length) return;
          gsap.fromTo(
            inners,
            { opacity: 0.16 },
            {
              opacity: 1,
              duration: 1.1,
              ease: "none",
              stagger: 0.08,
              scrollTrigger: {
                trigger: el,
                start: "top 78%",
                end: "bottom 58%",
                scrub: true,
              },
            },
          );
        });

        // Horizontal reel: scrub across on desktop, native touch scroll on mobile.
        const reel = root.querySelector("[data-reel]");
        const track = root.querySelector("[data-reel-track]");
        if (reel && track && isDesktop) {
          gsap.to(track, {
            x: () => -Math.max(0, track.scrollWidth - reel.clientWidth),
            ease: "none",
            scrollTrigger: {
              trigger: reel,
              start: "top 82%",
              end: "bottom 18%",
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        }

        // Project previews drift slowly against the scroll direction.
        gsap.utils.toArray("[data-project]", root).forEach((article) => {
          const visual = article.querySelector("[data-project-visual]");
          const inner = article.querySelector("[data-project-visual-inner]");
          if (!visual || !inner) return;
          if (isDesktop) {
            gsap.fromTo(
              inner,
              { yPercent: -4.5, scale: 1.09 },
              {
                yPercent: 4.5,
                scale: 1.09,
                ease: "none",
                scrollTrigger: {
                  trigger: visual,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          } else {
            gsap.fromTo(
              inner,
              { yPercent: -2 },
              {
                yPercent: 2,
                ease: "none",
                scrollTrigger: {
                  trigger: visual,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          }
        });
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  // The reset button is only useful when the WebGL scene is active.
  const gridInteractive = gridMode === "3d";

  return (
    <div ref={rootRef} data-home className={s.home}>
      <a href="#main-home" className={s.skipLink}>
        Skip to content
      </a>

      <header className={s.nav}>
        <Link href="/" className={s.brand} aria-label="Vignesh T, home">
          <span className={s.brandMark} aria-hidden="true">
            V
          </span>
          <span className={s.brandName}>VIGNESH T</span>
        </Link>
        <nav className={s.navLinks} aria-label="Homepage">
          <a href="#work">Work</a>
          <a href="#about" className={s.navHideMobile}>
            About
          </a>
          <a href="#github" className={s.navHideMobile}>
            GitHub
          </a>
          <a href="#contact">Contact</a>
        </nav>
        <Link href="/brief" className={s.navCta}>
          Brief <Arrow />
        </Link>
      </header>

      <main id="main-home">
        {/* 01 — Introduction / tunnel hero */}
        <section ref={heroRef} id="top" className={s.hero} aria-label="Introduction">
          <div ref={pinRef} className={s.heroPin}>
            <div ref={stageRef} className={s.heroStage}>
              <div className={s.heroGrid} aria-hidden="true" />

              <div ref={tunnelRigRef} className={s.tunnelRig} aria-hidden="true">
                <div ref={tunnelRef} className={s.tunnel}>
                  {HERO_PLANES.map((plane, index) => (
                    <span
                      key={`${plane.word}-${index}`}
                      className={s.plane}
                      data-tone={plane.tone}
                      style={{
                        left: plane.left,
                        top: plane.top,
                        "--z": `${plane.z}px`,
                        "--rot": `${plane.rot}deg`,
                      }}
                    >
                      {plane.word}
                    </span>
                  ))}
                </div>
              </div>

              <div className={s.edgeWords} aria-hidden="true">
                <span className={`${s.edgeWord} ${s.edgeLeft}`}>BUILD</span>
                <span className={`${s.edgeWord} ${s.edgeRight}`}>CREATE</span>
              </div>

              <div ref={copyRef} className={s.heroCopy}>
                <div ref={copyInnerRef} className={s.heroCopyInner}>
                  <p className={s.heroKicker} data-hero-kicker>
                    <span>Full Stack Developer</span>
                    <span className={s.kickerMark} aria-hidden="true">
                      /
                    </span>
                    <span>Portfolio 2026</span>
                  </p>

                  <h1 className={s.heroTitle}>
                    <span className={s.heroLine}>
                      <span className={s.heroHello} data-hero-line>
                        HELLO, I&apos;M
                      </span>
                    </span>
                    <span className={s.heroLine}>
                      <span className={s.heroName} data-hero-line>
                        VIGNESH
                      </span>
                    </span>
                  </h1>

                  <div className={s.heroLine}>
                    <p className={s.heroStatement} data-hero-line>
                      I BUILD <span className={s.violetText}>DIGITAL</span> EXPERIENCES.
                    </p>
                  </div>

                  <p className={s.heroDesc} data-hero-desc>
                    Full Stack Developer crafting practical digital products through code,
                    creativity and engineering.
                  </p>

                  <div className={s.heroActions} data-hero-actions>
                    <a href="#work" className={s.btnPrimary}>
                      Explore My Work
                      <span aria-hidden="true">↓</span>
                    </a>
                    <a
                      href={SITE.socials.github.href}
                      className={s.btnGhost}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View GitHub
                      <Arrow />
                    </a>
                  </div>
                </div>
              </div>

              <div ref={finaleRef} className={s.heroFinale} aria-hidden="true">
                <p className={s.finaleMeta}>
                  <span>01 → 02</span> / My Identity
                </p>
                <p className={s.finaleTitle}>
                  <span className={s.finaleLine}>YOUR DIGITAL</span>
                  <span className={`${s.finaleLine} ${s.finaleLineViolet}`}>WORLD.</span>
                </p>
                <p className={s.finaleCue}>
                  Keep scrolling <span>↓</span>
                </p>
              </div>

              <div className={s.heroFoot} data-hero-foot aria-hidden="true">
                <span>01 / Introduction</span>
                <span className={s.heroScroll}>
                  Scroll to explore <span>↓</span>
                </span>
              </div>

              <div ref={veilRef} className={s.heroVeil} aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* 02 — My Identity */}
        <section id="about" className={`${s.section} ${s.identity}`}>
          <div className={s.wrap}>
            <div className={s.sectionMeta}>
              <span>02 / My Identity</span>
              <span>{SITE.location}</span>
            </div>

            <div className={s.identityHead}>
              <h2 className={s.statementHead}>
                <SplitText text="THE EDGE CASES" as="span" className={s.headLine} />
                <span className={s.headLine}>
                  <SplitText text="ARE" as="span" />{" "}
                  <SplitText text="THE WORK." as="span" className={s.violetText} />
                </span>
              </h2>
            </div>

            <div className={s.statementGrid}>
              <p className={s.statementLabel}>In my own words</p>
              <SplitText
                text={SITE.intro}
                as="p"
                mode="words"
                reveal="scrub"
                className={s.statementWords}
              />
            </div>

            <div className={s.identityGrid}>
              <div className={s.identityNotes}>
                <p>{identityNotes[0]}</p>
                <p>{identityNotes[1]}</p>
              </div>
              <dl className={s.facts}>
                <div>
                  <dt>Based in</dt>
                  <dd>{SITE.location}</dd>
                </div>
                <div>
                  <dt>Role</dt>
                  <dd>{SITE.role}</dd>
                </div>
                <div>
                  <dt>Core stack</dt>
                  <dd>React · ASP.NET Core · Node.js · PostgreSQL</dd>
                </div>
                <div>
                  <dt>Availability</dt>
                  <dd>{SITE.availability}</dd>
                </div>
              </dl>
            </div>

            <div className={s.reel}>
              <div className={s.reelHead}>
                <p className={s.reelLabel}>Real screens / real builds</p>
                <p className={s.reelHint}>
                  <span className={s.reelHintDesktop}>Scroll to move through the builds</span>
                  <span className={s.reelHintMobile}>Swipe to browse</span>
                </p>
              </div>
              <div className={s.reelViewport} data-reel>
                <div className={s.reelTrack} data-reel-track>
                  {identityImages.map((item, index) => (
                    <figure key={item.slug} className={s.reelItem}>
                      <div className={s.reelMedia}>
                        <Image
                          src={item.image}
                          alt={item.imageAlt}
                          fill
                          sizes="(max-width: 899px) 82vw, 44vw"
                        />
                        <span className={s.reelTint} aria-hidden="true" />
                        <span className={s.reelIndex} aria-hidden="true">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                      <figcaption className={s.reelCap}>
                        <span className={s.reelTitle}>{item.title}</span>
                        <span className={s.reelMeta}>
                          {item.category} · {item.status}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 03 — Selected Projects */}
        <section id="work" className={`${s.section} ${s.projects}`}>
          <div className={s.wrap}>
            <div className={s.sectionMeta}>
              <span>03 / Selected Projects</span>
              <span>Three builds</span>
            </div>

            <div className={s.projectsHead}>
              <h2 className={s.displayHead}>
                <SplitText text="SELECTED" as="span" className={s.headLine} />
                <SplitText
                  text="PROJECTS"
                  as="span"
                  className={`${s.headLine} ${s.violetText}`}
                />
              </h2>
              <p className={s.projectsLede}>
                Retail operations, semantic job matching and a secure e-learning platform.
                Each one is a working system with its own code, data and trade-offs.
              </p>
            </div>

            <div className={s.projectList}>
              {featured.map((project, index) => (
                <article
                  key={project.slug}
                  className={`${s.project} ${
                    project.slug === "careerlens"
                      ? s.projectCareer
                      : project.slug === "hrc-tech"
                        ? s.projectHrc
                        : s.projectRetail
                  }`}
                  data-project
                >
                  <div className={s.projectHead}>
                    <div className={s.projectMeta}>
                      <span className={s.projectNo}>
                        {String(index + 1).padStart(2, "0")} /{" "}
                        {String(featured.length).padStart(2, "0")}
                      </span>
                      <span>
                        {project.category} — {project.status}
                      </span>
                    </div>
                    <h3 className={s.projectTitle}>
                      <SplitText text={project.title} mode="chars" as="span" />
                    </h3>
                  </div>

                  <div className={s.projectBody}>
                    <div className={s.projectVisual} data-project-visual>
                      <div className={s.projectVisualInner} data-project-visual-inner>
                        <ProjectPreview project={project} />
                      </div>
                    </div>

                    <div className={s.projectInfo}>
                      <p className={s.projectTagline}>{project.tagline}</p>
                      <p className={s.projectSummary}>{project.summary}</p>

                      <ul className={s.stackList} aria-label={`${project.title} stack`}>
                        {project.stack.slice(0, 8).map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>

                      <div className={s.projectLinks}>
                        <Link href={project.caseStudy} className={s.textLink}>
                          Case study <Arrow />
                        </Link>
                        {project.repo ? (
                          <a
                            href={project.repo.url}
                            className={s.textLink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            GitHub <Arrow />
                          </a>
                        ) : null}
                        {project.live ? (
                          <a
                            href={project.live}
                            className={s.textLink}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Live site <Arrow />
                          </a>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 04 — GitHub Visualization */}
        <section id="github" className={`${s.section} ${s.github}`}>
          <div className={s.wrap}>
            <div className={s.sectionMeta}>
              <span>04 / GitHub Visualization</span>
              <span>{github.username}</span>
            </div>

            <div className={s.githubHead}>
              <h2 className={s.displayHead}>
                <SplitText text="OPEN SOURCE," as="span" className={s.headLine} />
                <SplitText
                  text="IN PUBLIC."
                  as="span"
                  className={`${s.headLine} ${s.violetText}`}
                />
              </h2>
              <div className={s.githubIntro}>
                <p>
                  Public commits, repositories and contributions for{" "}
                  <strong>@{github.username}</strong>, drawn straight from the dated profile
                  snapshot.
                </p>
                <a
                  href={github.profile}
                  className={s.textLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  github.com/{github.username} <Arrow />
                </a>
              </div>
            </div>

            <div className={s.statsGrid}>
              {github.stats.map((stat) => (
                <div key={stat.label} className={s.stat}>
                  <SplitText
                    text={String(stat.value)}
                    mode="chars"
                    as="span"
                    className={s.statNumber}
                  />
                  <p className={s.statLabel}>{stat.label}</p>
                  <p className={s.statNote}>{stat.note}</p>
                  <p className={s.statStamp}>GitHub data as of {github.asOf}</p>
                </div>
              ))}
            </div>

            <div className={s.gridPanel}>
              <div className={s.gridHead}>
                <div>
                  <p className={s.gridTitle}>Contribution history</p>
                  <p className={s.gridSub}>
                    {github.since} — {github.asOf} · {github.weeks} weeks · peak{" "}
                    {github.peak.count} commits on {github.peak.label}
                  </p>
                </div>
                <div className={s.gridControls}>
                  {gridInteractive ? (
                    <>
                      <span className={s.gridHint}>Drag to rotate</span>
                      <button
                        type="button"
                        className={s.resetBtn}
                        onClick={() => setResetSignal((value) => value + 1)}
                      >
                        Reset view
                      </button>
                    </>
                  ) : null}
                </div>
              </div>

              <GitHubGrid3D
                cells={github.cells}
                max={github.max}
                weeks={github.weeks}
                resetSignal={resetSignal}
                asOf={github.asOf}
                since={github.since}
                onModeChange={setGridMode}
              />

              <div className={s.legendRow}>
                <div className={s.legend}>
                  <span>Fewer</span>
                  {LEVELS.map((item) => (
                    <i
                      key={item.level}
                      data-level={item.level}
                      style={{ background: item.color }}
                    />
                  ))}
                  <span>More</span>
                </div>
                <p className={s.stamp}>GitHub data as of {github.asOf}</p>
              </div>
            </div>

            <div className={s.reposBlock}>
              <div className={s.reposHead}>
                <div>
                  <p className={s.gridTitle}>Top repositories</p>
                  <p className={s.gridSub}>
                    {github.topRepos.length} of {github.publicRepos} public repositories · ranked by
                    stars, then commits
                  </p>
                </div>
                <p className={s.stamp}>GitHub data as of {github.asOf}</p>
              </div>
              <ul className={s.repoList}>
                {github.topRepos.map((repo) => (
                  <li key={repo.name}>
                    <a
                      href={repo.url}
                      className={s.repoRow}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className={s.repoName}>{repo.name}</span>
                      <span className={s.repoLang}>{repo.language}</span>
                      <span className={s.repoMeta}>
                        {repo.stars} stars · {repo.commits} commits
                      </span>
                      <span className={s.repoArrow} aria-hidden="true">
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 05 — Contact */}
        <footer ref={bottomRef} id="contact" className={s.contact}>
          <div className={s.wrap}>
            <div className={s.sectionMeta}>
              <span>05 / Contact</span>
              <span>Open to work</span>
            </div>

            <h2 className={s.contactTitle}>
              <SplitText text="LET'S MAKE" mode="chars" as="span" className={s.contactLine} />
              <SplitText
                text="IT REAL."
                mode="chars"
                as="span"
                className={`${s.contactLine} ${s.contactLineViolet}`}
              />
            </h2>

            <div className={s.contactRow}>
              <div>
                <p className={s.contactLede}>
                  {SITE.availability}. Tell me what you are building and where I can help.
                </p>
                <a className={s.mailLink} href={`mailto:${SITE.email}`}>
                  {SITE.email}
                </a>
              </div>
              <div className={s.contactActions}>
                <a className={s.btnPrimary} href={`mailto:${SITE.email}`}>
                  Send an email <Arrow />
                </a>
                <a
                  className={s.btnGhost}
                  href={SITE.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View résumé <Arrow />
                </a>
              </div>
            </div>

            <div className={s.footerGrid}>
              <div>
                <p className={s.footerBrand}>VIGNESH T</p>
                <p className={s.footerNote}>Full Stack Developer — {SITE.location}</p>
              </div>
              <nav aria-label="Site pages" className={s.footerNav}>
                <p className={s.footerLabel}>Pages</p>
                <ul>
                  {SPINE.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href}>{item.label}</Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/brief">Brief</Link>
                  </li>
                </ul>
              </nav>
              <div className={s.footerNav}>
                <p className={s.footerLabel}>Elsewhere</p>
                <ul>
                  <li>
                    <a href={SITE.socials.github.href} target="_blank" rel="noopener noreferrer">
                      GitHub <Arrow />
                    </a>
                  </li>
                  <li>
                    <a
                      href={SITE.socials.linkedin.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      LinkedIn <Arrow />
                    </a>
                  </li>
                  <li>
                    <a href={SITE.socials.leetcode.href} target="_blank" rel="noopener noreferrer">
                      LeetCode <Arrow />
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className={s.footerBottom}>
              <span>© 2026 Vignesh T</span>
              <span>Built with Next.js, GSAP and Three.js</span>
              <a href="#top">Back to top ↑</a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
