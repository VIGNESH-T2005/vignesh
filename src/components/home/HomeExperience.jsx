"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { SITE, SPINE } from "@/data/site";
import SplitText from "./SplitText";
import ProjectPreview from "./ProjectPreview";
import ContributionGrid from "./ContributionGrid";
import { CareerLensMark, RetailFlowMark } from "./BrandMarks";
import s from "@/app/home.module.css";

// Four walls of the hero tunnel, boxed around the viewport axis and facing
// inward. Each wall spans one tile length; scroll travel stays well inside
// that length so the corridor keeps framing the copy. Words are drawn from
// Vignesh's role and stack in src/data.
const WALLS = [
  { key: "left", className: s.wallLeft },
  { key: "right", className: s.wallRight },
  { key: "top", className: s.wallTop },
  { key: "bottom", className: s.wallBottom },
];

const TUNNEL_ROWS = {
  left: [
    ["REACT", "NODE.JS", "POSTGRESQL"],
    ["ASP.NET CORE", "JAVA", "DSA"],
    ["TYPESCRIPT", "EXPRESS", "PRISMA"],
    ["FULL-STACK", "DEVELOPER", "SQL"],
  ],
  right: [
    ["POSTGRESQL", "REACT", "NODE.JS"],
    ["DSA", "ASP.NET CORE", "JAVA"],
    ["PRISMA", "TYPESCRIPT", "EXPRESS"],
    ["NEXT.JS", "MONGODB", "TAILWIND CSS"],
  ],
  top: [
    ["REACT", "NODE.JS"],
    ["ASP.NET CORE", "JAVA"],
    ["FULL-STACK", "DEVELOPER"],
    ["POSTGRESQL", "SQL"],
    ["TYPESCRIPT", "DSA"],
    ["EXPRESS", "PRISMA"],
    ["JAVASCRIPT", "REACT"],
  ],
  bottom: [
    ["FULL-STACK DEVELOPER"],
    ["REACT", "POSTGRESQL"],
    ["ASP.NET CORE", "NODE.JS"],
    ["JAVA", "DSA", "TYPESCRIPT"],
    ["EXPRESS", "PRISMA", "SQL"],
    ["MONGODB", "JAVASCRIPT"],
    ["TAILWIND CSS", "NEXT.JS"],
  ],
};

const SIDE_TONES = ["yellow", "outline", "red", "outlineYellow", "white", "outlineRed"];
const CROSS_TONES = ["outline", "yellow", "outlineRed", "outlineYellow", "red", "outline"];

function tunnelTone(wall, rowIndex, wordIndex) {
  const side = wall === "left" || wall === "right";
  const tones = side ? SIDE_TONES : CROSS_TONES;
  const offset = wall === "left" ? 0 : wall === "right" ? 2 : wall === "top" ? 1 : 3;
  return tones[(rowIndex * 2 + wordIndex + offset) % tones.length];
}

// Forward travel through the single tunnel tile. Must stay shorter than
// --tunnel-len (166vmax in home.module.css) so the walls keep framing the view.
function tunnelTravel() {
  return Math.max(window.innerWidth, window.innerHeight) * 0.72;
}

const LEVELS = [
  { level: 0, color: "rgba(255,255,255,0.07)" },
  { level: 1, color: "rgba(227,181,5,0.32)" },
  { level: 2, color: "rgba(227,181,5,0.62)" },
  { level: 3, color: "#E3B505" },
  { level: 4, color: "#E8402C" },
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
  const tunnelRigRef = useRef(null);
  const tunnelRef = useRef(null);
  const copyInnerRef = useRef(null);
  const veilRef = useRef(null);
  const finaleRef = useRef(null);
  const fadeRef = useRef(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return undefined;

      const mm = gsap.matchMedia();

      const setupHeroIntro = () => {
        const hero = heroRef.current;
        if (!hero) return;
        const veil = veilRef.current;
        const tunnel = tunnelRef.current;
        const lines = gsap.utils.toArray("[data-hero-line]", hero);
        const kicker = hero.querySelector("[data-hero-kicker]");
        const desc = hero.querySelector("[data-hero-desc]");
        const actions = hero.querySelector("[data-hero-actions]");
        const foot = hero.querySelector("[data-hero-foot]");

        gsap.set(veil, { autoAlpha: 1 });
        gsap.set(tunnel, { autoAlpha: 0 });
        gsap.set(lines, { yPercent: 138 });
        gsap.set([kicker, desc, actions, foot], { autoAlpha: 0, y: 18 });

        const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
        intro
          .to(veil, { autoAlpha: 0, duration: 0.55, ease: "power2.inOut" }, 0.05)
          .to(tunnel, { autoAlpha: 1, duration: 1.1, ease: "power2.out" }, 0.18)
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

      // Desktop: the hero pins while scroll rolls and zooms the corridor.
      // No pointer tracking: motion comes from scroll alone.
      mm.add(
        "(min-width: 900px) and (prefers-reduced-motion: no-preference)",
        () => {
          const hero = heroRef.current;
          const pin = pinRef.current;
          const rig = tunnelRigRef.current;
          const tunnel = tunnelRef.current;
          const copyInner = copyInnerRef.current;
          const finale = finaleRef.current;
          const fade = fadeRef.current;
          if (!hero || !pin || !rig || !tunnel || !copyInner || !fade) return undefined;

          setupHeroIntro();
          if (finale) gsap.set(finale, { autoAlpha: 0, y: 36 });

          const foot = hero.querySelector("[data-hero-foot]");

          const scrollTl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "+=200%",
              pin,
              scrub: 0.5,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // Rotated zoom: the rig rolls and tilts while scaling into the
          // vanishing point; the tile creeps forward only enough for depth.
          // The copy clears before the tunnel fades and the finale lands.
          scrollTl
            .to(
              rig,
              {
                scale: 1.48,
                rotationZ: -12,
                rotationX: 5,
                rotationY: -7,
                duration: 1,
              },
              0,
            )
            .to(tunnel, { z: () => tunnelTravel() * 0.22, duration: 1 }, 0)
            .to(foot, { autoAlpha: 0, duration: 0.14 }, 0.08)
            .to(
              copyInner,
              { yPercent: -12, autoAlpha: 0, duration: 0.24, ease: "power1.in" },
              0.24,
            )
            // Cover with a flat layer before the finale lands: fading the
            // tunnel group itself would flatten its preserve-3d context.
            // The finale lands by 0.84 so it holds before the pin releases.
            .to(fade, { opacity: 1, duration: 0.24, ease: "power1.in" }, 0.56)
            .to(finale, { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.7);
        },
      );

      // Mobile: same entrance over a static tunnel, no pin and no scroll travel.
      mm.add(
        "(max-width: 899px) and (prefers-reduced-motion: no-preference)",
        () => {
          setupHeroIntro();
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
              end: "bottom 78%",
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        }

        // Project previews are locked in view while the block scrolls past,
        // and the preview inside pans against the scroll direction.
        gsap.utils.toArray("[data-project]", root).forEach((article) => {
          const body = article.querySelector("[data-project-body]");
          const visual = article.querySelector("[data-project-visual]");
          const inner = article.querySelector("[data-project-visual-inner]");
          if (!visual || !inner || !body) return;
          if (isDesktop) {
            gsap.fromTo(
              inner,
              { yPercent: -8, scale: 1.14 },
              {
                yPercent: 8,
                scale: 1.14,
                ease: "none",
                scrollTrigger: {
                  trigger: body,
                  start: "top 85%",
                  end: "bottom 15%",
                  scrub: true,
                },
              },
            );
          } else {
            gsap.fromTo(
              inner,
              { yPercent: -3.5, scale: 1.06 },
              {
                yPercent: 3.5,
                scale: 1.06,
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
        <nav className={s.navLinks} aria-label="Primary">
          {SPINE.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/brief" className={s.navCta}>
          Brief <Arrow />
        </Link>
      </header>

      <main id="main-home">
        {/* Introduction */}
        <section ref={heroRef} id="top" className={s.hero} aria-label="Introduction">
          <div ref={pinRef} className={s.heroPin}>
            <div className={s.heroStage}>
              <div className={s.heroGrid} aria-hidden="true" />

              <div ref={tunnelRigRef} className={s.tunnelRig} aria-hidden="true">
                <div ref={tunnelRef} className={s.tunnel}>
                  <div className={s.tunnelSegment}>
                    {WALLS.map(({ key, className }) => (
                      <div
                        key={key}
                        className={`${s.wall} ${className}`}
                      >
                        {TUNNEL_ROWS[key].map((row, rowIndex) => (
                          <div key={rowIndex} className={s.tunnelRow}>
                            {row.map((word, wordIndex) => (
                              <span
                                key={`${word}-${wordIndex}`}
                                className={s.tunnelWord}
                                data-tone={tunnelTone(key, rowIndex, wordIndex)}
                              >
                                {word}
                              </span>
                            ))}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className={s.heroShade} aria-hidden="true" />
              <div ref={fadeRef} className={s.heroFade} aria-hidden="true" />

              <div className={s.heroCopy}>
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
                      I BUILD <span className={s.accentText}>DIGITAL</span> EXPERIENCES.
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
                      href={SITE.resume}
                      className={s.btnGhost}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View résumé
                      <Arrow />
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

              <div className={s.heroFoot} data-hero-foot aria-hidden="true">
                <span>Introduction</span>
                <span className={s.heroScroll}>
                  Scroll to explore <span>↓</span>
                </span>
              </div>

              <div ref={veilRef} className={s.heroVeil} aria-hidden="true" />
            </div>

            <div ref={finaleRef} className={s.heroFinale}>
              <p className={s.finaleMeta}>
                <span>01 → 02</span> / My Identity
              </p>
              <p className={s.finaleTitle}>
                <span className={s.finaleLine}>YOUR DIGITAL</span>
                <span className={`${s.finaleLine} ${s.finaleLineAccent}`}>WORLD.</span>
              </p>
              <p className={s.finaleCue}>
                Keep scrolling <span>↓</span>
              </p>
            </div>
          </div>
        </section>

        {/* Identity */}
        <section id="about" className={`${s.section} ${s.identity}`}>
          <div className={s.wrap}>
            <div className={s.sectionMeta}>
              <span>My Identity</span>
              <span>{SITE.location}</span>
            </div>

            <div className={s.identityHead}>
              <h2 className={s.statementHead}>
                <SplitText text="THE EDGE CASES" as="span" className={s.headLine} />
                <span className={s.headLine}>
                  <SplitText text="ARE" as="span" />{" "}
                  <SplitText text="THE WORK." as="span" className={s.accentText} />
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
              <figure className={s.portrait}>
                <div className={s.portraitFrame}>
                  <Image
                    src="/dp.png"
                    alt="Portrait of Vignesh T"
                    width={1254}
                    height={1254}
                    sizes="(max-width: 899px) 220px, 260px"
                    className={s.portraitImage}
                  />
                </div>
                <figcaption className={s.portraitCaption}>
                  <span>Vignesh T</span>
                  <span>Full-stack developer</span>
                </figcaption>
              </figure>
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
                      <div
                        className={`${s.reelMedia} ${
                          item.kind === "mark" ? s.reelMediaMark : ""
                        }`}
                      >
                        {item.kind === "mark" ? (
                          <div className={s.reelMark} role="img" aria-label={item.imageAlt}>
                            <span className={s.reelMarkKicker} aria-hidden="true">
                              Local embeddings · CPU
                            </span>
                            <CareerLensMark size="lg" />
                            <span className={s.reelMarkFoot} aria-hidden="true">
                              Semantic job matching
                            </span>
                          </div>
                        ) : (
                          <>
                            <Image
                              src={item.image}
                              alt={item.imageAlt}
                              fill
                              sizes="(max-width: 899px) 82vw, 44vw"
                            />
                            {item.slug === "retailflow" ? (
                              <span className={s.reelBrand}>
                                <RetailFlowMark />
                              </span>
                            ) : null}
                          </>
                        )}
                        <span className={s.reelIndex} aria-hidden="true">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {item.caseStudy ? (
                          <Link
                            href={item.caseStudy}
                            className={s.reelMediaLink}
                            aria-label={`Open the ${item.title} case study`}
                          />
                        ) : null}
                      </div>
                      <figcaption className={s.reelCap}>
                        <div className={s.reelCapHead}>
                          <span className={s.reelTitle}>{item.title}</span>
                          <span className={s.reelMeta}>
                            {item.category} · {item.status}
                          </span>
                        </div>
                        {item.caseStudy || item.repo || item.live ? (
                          <div className={s.reelLinks}>
                            {item.caseStudy ? (
                              <Link href={item.caseStudy} className={s.reelLink}>
                                Case study <Arrow />
                              </Link>
                            ) : null}
                            {item.repo ? (
                              <a
                                href={item.repo.url}
                                className={s.reelLink}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                GitHub <Arrow />
                              </a>
                            ) : null}
                            {item.live ? (
                              <a
                                href={item.live}
                                className={s.reelLink}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Live site <Arrow />
                              </a>
                            ) : null}
                          </div>
                        ) : null}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Selected Projects */}
        <section id="work" className={`${s.section} ${s.projects}`}>
          <div className={s.wrap}>
            <div className={s.sectionMeta}>
              <span>Selected Projects</span>
              <span>Three builds</span>
            </div>

            <div className={s.projectsHead}>
              <h2 className={s.displayHead}>
                <SplitText text="SELECTED" as="span" className={s.headLine} />
                <SplitText
                  text="PROJECTS"
                  as="span"
                  className={`${s.headLine} ${s.accentText}`}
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

                  <div className={s.projectBody} data-project-body>
                    <div className={s.projectVisual} data-project-visual>
                      <Link
                        href={project.caseStudy}
                        className={s.projectVisualLink}
                        aria-label={`Open the ${project.title} case study`}
                      >
                        <div className={s.projectVisualFrame}>
                          <div className={s.projectVisualInner} data-project-visual-inner>
                            <ProjectPreview project={project} />
                          </div>
                          <div className={s.projectVisualCue} aria-hidden="true">
                            Open case study <Arrow />
                          </div>
                        </div>
                      </Link>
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

        {/* GitHub */}
        <section id="github" className={`${s.section} ${s.github}`}>
          <div className={s.wrap}>
            <div className={s.sectionMeta}>
              <span>GitHub Visualization</span>
              <span>{github.username}</span>
            </div>

            <div className={s.githubHead}>
              <h2 className={s.displayHead}>
                <SplitText text="OPEN SOURCE," as="span" className={s.headLine} />
                <SplitText
                  text="IN PUBLIC."
                  as="span"
                  className={`${s.headLine} ${s.accentText}`}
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
              </div>

              <ContributionGrid
                cells={github.cells}
                max={github.max}
                weeks={github.weeks}
                asOf={github.asOf}
                since={github.since}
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

        {/* Contact */}
        <footer id="contact" className={s.contact}>
          <div className={s.wrap}>
            <div className={s.sectionMeta}>
              <span>Contact</span>
              <span>Open to work</span>
            </div>

            <h2 className={s.contactTitle}>
              <SplitText text="LET'S MAKE" mode="chars" as="span" className={s.contactLine} />
              <SplitText
                text="IT REAL."
                mode="chars"
                as="span"
                className={`${s.contactLine} ${s.contactLineAccent}`}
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
              <span>Full Stack Developer — {SITE.location}</span>
              <a href="#top">Back to top ↑</a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
