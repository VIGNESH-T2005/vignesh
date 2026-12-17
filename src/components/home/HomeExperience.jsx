"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap, CustomEase, useGSAP } from "@/lib/gsap";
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
    ["REACT", "PRISMA"],
    ["ASP.NET CORE", "C#"],
    ["TYPESCRIPT", "STRIPE"],
    [],
  ],
  right: [
    ["NODE.JS", "JAVA"],
    ["POSTGRESQL", "NEXT.JS"],
    ["PRISMA", "TAILWIND CSS"],
    [],
  ],
  top: [
    ["REACT", "NODE.JS"],
    [],
    [],
    ["JAVA"],
    [],
    [],
    ["NEXT.JS", "STRIPE"],
  ],
  bottom: [
    ["ASP.NET CORE", "C#"],
    [],
    [],
    ["POSTGRESQL"],
    [],
    [],
    ["TYPESCRIPT", "TAILWIND CSS"],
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

// Build prism: auto-turn dwell, turn/settle time, and resume delay.
const REEL_DWELL = 3.2;
const REEL_TURN = 0.6;
const REEL_RESUME = 2.2;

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
      CustomEase.create("reel-site", "0.22, 1, 0.36, 1");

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

      // Build prism: auto-turns through the build faces, drag/swipe to spin,
      // and settles on the nearest front face. Reduced-motion users never
      // enter this branch, so the CSS grid fallback stays static.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const reel = root.querySelector("[data-reel-root]");
        const stage = root.querySelector("[data-reel]");
        const rig = root.querySelector("[data-reel-rig]");
        const prevBtn = root.querySelector("[data-reel-prev]");
        const nextBtn = root.querySelector("[data-reel-next]");
        const toggleBtn = root.querySelector("[data-reel-toggle]");
        const currentEl = root.querySelector("[data-reel-current]");
        const nameEl = root.querySelector("[data-reel-name]");
        const items = gsap.utils.toArray("[data-reel-item]", root);
        const dots = gsap.utils.toArray("[data-reel-dot]", root);
        if (!reel || !stage || !rig || items.length < 3) return undefined;

        const count = items.length;
        const faceAngle = 360 / count;
        const mod = (value) => ((value % count) + count) % count;
        const clamp = gsap.utils.clamp(-1.25, 1.25);

        const state = { pos: 0 };
        let radius = 0;
        let dragUnit = 300;
        let activeIndex = -1;
        let autoEnabled = true;
        let inView = false;
        let focusPaused = false;
        let dragging = false;
        let pointer = null;
        let dragStartPos = 0;
        let velocity = 0;
        let suppressClickUntil = 0;
        let turnTarget = null;
        let turnTween = null;
        let autoCall = null;

        const setToggle = () => {
          if (!toggleBtn) return;
          toggleBtn.textContent = autoEnabled ? "Pause" : "Play";
          toggleBtn.setAttribute(
            "aria-label",
            autoEnabled ? "Pause auto-rotation" : "Play auto-rotation",
          );
          reel.dataset.reelAuto = autoEnabled ? "on" : "off";
        };

        const setActive = (index) => {
          if (index === activeIndex) return;
          activeIndex = index;
          items.forEach((item, i) => {
            item.dataset.active = i === index ? "true" : "false";
          });
          dots.forEach((dot, i) => {
            const current = i === index;
            dot.dataset.active = current ? "true" : "false";
            if (current) dot.setAttribute("aria-current", "true");
            else dot.removeAttribute("aria-current");
          });
          if (currentEl) currentEl.textContent = String(index + 1).padStart(2, "0");
          if (nameEl) nameEl.textContent = identityImages[index]?.title ?? "";
        };

        const render = () => {
          if (!radius) return;
          rig.style.transform = `translateZ(${-radius}px) rotateY(${-state.pos * faceAngle}deg)`;
          setActive(mod(Math.round(state.pos)));
        };

        const measure = () => {
          const width = rig.offsetWidth;
          if (!width) return;
          radius = width / (2 * Math.tan(Math.PI / count));
          dragUnit = Math.max(170, width * 0.62);
          items.forEach((item, i) => {
            item.style.transform = `rotateY(${i * faceAngle}deg) translateZ(${radius}px)`;
          });
          render();
        };

        const canAuto = () =>
          autoEnabled && inView && !focusPaused && !dragging && !pointer && !turnTween;

        const cancelAuto = () => {
          if (autoCall) {
            autoCall.kill();
            autoCall = null;
          }
        };

        const scheduleAuto = (delay = REEL_DWELL) => {
          cancelAuto();
          if (!canAuto()) return;
          autoCall = gsap.delayedCall(delay, () => {
            autoCall = null;
            if (!canAuto()) return;
            turnTo(Math.round(state.pos) + 1);
          });
        };

        const finishAt = (target) => {
          state.pos = mod(target);
          render();
        };

        const turnTo = (target, duration = REEL_TURN) => {
          const settled = Math.round(target);
          cancelAuto();
          if (turnTween) {
            turnTween.kill();
            turnTween = null;
          }
          turnTarget = settled;
          turnTween = gsap.to(state, {
            pos: settled,
            duration,
            ease: "reel-site",
            onUpdate: render,
            onComplete: () => {
              turnTween = null;
              turnTarget = null;
              finishAt(settled);
              scheduleAuto(REEL_DWELL);
            },
          });
        };

        const step = (direction) => {
          const base = turnTarget ?? Math.round(state.pos);
          turnTo(base + direction);
        };

        const goTo = (index) => {
          const base = turnTarget ?? Math.round(state.pos);
          let delta = mod(index - mod(base));
          if (delta > count / 2) delta -= count;
          turnTo(base + delta);
        };

        const toggleAuto = () => {
          autoEnabled = !autoEnabled;
          setToggle();
          if (!autoEnabled) {
            cancelAuto();
            return;
          }
          if (!turnTween) scheduleAuto(REEL_RESUME);
        };

        function detachPointer() {
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerup", onPointerUp);
          window.removeEventListener("pointercancel", onPointerCancel);
        }

        function endPointerTracking() {
          detachPointer();
          pointer = null;
          dragging = false;
          delete reel.dataset.reelDragging;
          delete stage.dataset.dragging;
        }

        function onPointerDown(event) {
          if (pointer) return;
          if (event.pointerType === "mouse" && event.button !== 0) return;
          pointer = {
            id: event.pointerId,
            startX: event.clientX,
            lastX: event.clientX,
            lastT: performance.now(),
          };
          dragStartPos = state.pos;
          velocity = 0;
          dragging = false;
          cancelAuto();
          if (turnTween) {
            turnTween.kill();
            turnTween = null;
            turnTarget = null;
          }
          window.addEventListener("pointermove", onPointerMove, { passive: false });
          window.addEventListener("pointerup", onPointerUp);
          window.addEventListener("pointercancel", onPointerCancel);
        }

        function onPointerMove(event) {
          if (!pointer || event.pointerId !== pointer.id) return;
          const dx = event.clientX - pointer.startX;
          if (!dragging) {
            if (Math.abs(dx) < 6) return;
            dragging = true;
            reel.dataset.reelDragging = "true";
            stage.dataset.dragging = "true";
            try {
              stage.setPointerCapture(event.pointerId);
            } catch {
              // Pointer capture is an enhancement; window listeners keep tracking.
            }
          }
          if (event.cancelable) event.preventDefault();
          const now = performance.now();
          const dt = Math.max(1, now - pointer.lastT);
          const delta = (event.clientX - pointer.lastX) / dragUnit;
          const instant = -delta / (dt / 1000);
          velocity = velocity * 0.65 + instant * 0.35;
          pointer.lastX = event.clientX;
          pointer.lastT = now;
          state.pos = dragStartPos - dx / dragUnit;
          render();
        }

        function onPointerUp(event) {
          if (!pointer || event.pointerId !== pointer.id) return;
          const wasDragging = dragging;
          const stale = performance.now() - pointer.lastT > 100;
          const releaseVelocity = stale ? 0 : velocity;
          endPointerTracking();
          if (!wasDragging) {
            const snapped = Math.round(state.pos);
            if (Math.abs(state.pos - snapped) > 0.001) {
              turnTo(snapped, REEL_TURN);
            } else {
              finishAt(snapped);
              scheduleAuto(REEL_RESUME);
            }
            return;
          }
          suppressClickUntil = performance.now() + 180;
          const projected = state.pos + clamp(releaseVelocity) * 0.18;
          turnTo(Math.round(projected), REEL_TURN);
        }

        function onPointerCancel(event) {
          if (!pointer || event.pointerId !== pointer.id) return;
          endPointerTracking();
          const snapped = Math.round(state.pos);
          if (Math.abs(state.pos - snapped) > 0.001) turnTo(snapped, REEL_TURN);
          else {
            finishAt(snapped);
            scheduleAuto(REEL_RESUME);
          }
        }

        function onDragStart(event) {
          event.preventDefault();
        }

        function onClickCapture(event) {
          if (performance.now() < suppressClickUntil) {
            suppressClickUntil = 0;
            event.preventDefault();
            event.stopPropagation();
          }
        }

        function isKeyboardFocus(el) {
          try {
            return el.matches(":focus-visible");
          } catch {
            return true;
          }
        }

        function onFocusIn(event) {
          if (!isKeyboardFocus(event.target)) return;
          focusPaused = true;
          cancelAuto();
          const item = event.target.closest("[data-reel-item]");
          if (!item) return;
          const index = Number(item.dataset.reelIndex);
          const base = turnTarget ?? Math.round(state.pos);
          if (mod(base) !== index) goTo(index);
        }

        function onFocusOut(event) {
          if (!focusPaused) return;
          if (event.relatedTarget && stage.contains(event.relatedTarget)) return;
          focusPaused = false;
          scheduleAuto(REEL_RESUME);
        }

        function onKeyDown(event) {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
          } else if (event.key === "Home") {
            event.preventDefault();
            goTo(0);
          } else if (event.key === "End") {
            event.preventDefault();
            goTo(count - 1);
          }
        }

        const onPrev = () => step(-1);
        const onNext = () => step(1);
        const onToggle = () => toggleAuto();

        function handleDotClick(event) {
          const index = Number(event.currentTarget.dataset.reelDot);
          if (Number.isFinite(index)) goTo(index);
        }

        const observer = new IntersectionObserver(
          (entries) => {
            inView = entries.some((entry) => entry.isIntersecting);
            if (inView) {
              scheduleAuto(REEL_DWELL);
            } else {
              cancelAuto();
            }
          },
          { threshold: 0.35 },
        );
        const resizeObserver = new ResizeObserver(measure);

        reel.dataset.reelReady = "true";
        stage.tabIndex = 0;
        setToggle();
        measure();
        observer.observe(stage);
        resizeObserver.observe(rig);

        stage.addEventListener("pointerdown", onPointerDown);
        stage.addEventListener("dragstart", onDragStart);
        stage.addEventListener("click", onClickCapture, true);
        stage.addEventListener("keydown", onKeyDown);
        stage.addEventListener("focusin", onFocusIn);
        stage.addEventListener("focusout", onFocusOut);
        if (prevBtn) prevBtn.addEventListener("click", onPrev);
        if (nextBtn) nextBtn.addEventListener("click", onNext);
        if (toggleBtn) toggleBtn.addEventListener("click", onToggle);
        dots.forEach((dot) => dot.addEventListener("click", handleDotClick));

        return () => {
          cancelAuto();
          if (turnTween) turnTween.kill();
          turnTween = null;
          detachPointer();
          observer.disconnect();
          resizeObserver.disconnect();
          stage.removeEventListener("pointerdown", onPointerDown);
          stage.removeEventListener("dragstart", onDragStart);
          stage.removeEventListener("click", onClickCapture, true);
          stage.removeEventListener("keydown", onKeyDown);
          stage.removeEventListener("focusin", onFocusIn);
          stage.removeEventListener("focusout", onFocusOut);
          if (prevBtn) prevBtn.removeEventListener("click", onPrev);
          if (nextBtn) nextBtn.removeEventListener("click", onNext);
          if (toggleBtn) toggleBtn.removeEventListener("click", onToggle);
          dots.forEach((dot) => dot.removeEventListener("click", handleDotClick));
          delete reel.dataset.reelReady;
          delete reel.dataset.reelAuto;
          delete reel.dataset.reelDragging;
          delete stage.dataset.dragging;
          stage.removeAttribute("tabindex");
          rig.style.transform = "";
          items.forEach((item) => {
            item.style.transform = "";
            item.removeAttribute("data-active");
          });
          dots.forEach((dot) => {
            delete dot.dataset.active;
            dot.removeAttribute("aria-current");
          });
          if (toggleBtn) toggleBtn.textContent = "Pause";
          if (currentEl) currentEl.textContent = "01";
          if (nameEl) nameEl.textContent = identityImages[0]?.title ?? "";
        };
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
                    <span>Software Developer</span>
                    <span className={s.kickerMark} aria-hidden="true">
                      /
                    </span>
                    <span>Full-Stack</span>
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
                      I BUILD <span className={s.accentText}>SYSTEMS</span> THAT SHIP.
                    </p>
                  </div>

                  <p className={s.heroDesc} data-hero-desc>
                    Full-stack developer building multi-tenant web apps, payment workflows, and
                    local ML tools with React, ASP.NET Core, Node.js, and PostgreSQL.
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
                <span className={s.finaleLine}>PRODUCTION CODE</span>{" "}
                <span className={`${s.finaleLine} ${s.finaleLineAccent}`}>&amp; TRADE-OFFS.</span>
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

            <div className={s.reel} data-reel-root>
              <div className={s.reelHead}>
                <p className={s.reelLabel}>Real screens / real builds</p>
                <div className={s.reelControls}>
                  <p className={s.reelHint}>
                    <span className={s.reelHintDesktop}>Auto-rotating / drag to turn</span>
                    <span className={s.reelHintMobile}>Auto-rotating / swipe</span>
                  </p>
                  <div className={s.reelButtons}>
                    <button
                      type="button"
                      className={s.reelBtn}
                      data-reel-prev
                      aria-label="Previous build"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className={`${s.reelBtn} ${s.reelBtnWide}`}
                      data-reel-toggle
                      aria-label="Pause auto-rotation"
                    >
                      Pause
                    </button>
                    <button
                      type="button"
                      className={s.reelBtn}
                      data-reel-next
                      aria-label="Next build"
                    >
                      →
                    </button>
                  </div>
                </div>
              </div>
              <div className={s.reelViewport}>
                <div
                  className={s.reelStage}
                  data-reel
                  role="group"
                  aria-roledescription="carousel"
                  aria-label="Project build reel"
                >
                  <div className={s.reelRig} data-reel-rig>
                    {identityImages.map((item, index) => (
                      <figure
                        key={item.slug}
                        className={s.reelItem}
                        data-reel-item
                        data-reel-index={index}
                      >
                        <div
                          className={`${s.reelMedia} ${
                            item.kind === "mark" ? s.reelMediaMark : ""
                          }`}
                        >
                          {item.kind === "mark" ? (
                            <div
                              className={s.reelMark}
                              role="img"
                              aria-label={item.imageAlt}
                            >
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
                                sizes="(max-width: 899px) 76vw, 44vw"
                                draggable={false}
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

              <div className={s.reelFoot}>
                <p className={s.reelNow} aria-hidden="true">
                  <span>
                    <span data-reel-current>01</span> /{" "}
                    {String(identityImages.length).padStart(2, "0")}
                  </span>
                  <span className={s.reelNowName} data-reel-name>
                    {identityImages[0]?.title}
                  </span>
                </p>
                <div className={s.reelSteps} role="group" aria-label="Choose a build">
                  {identityImages.map((item, index) => (
                    <button
                      key={item.slug}
                      type="button"
                      className={s.reelStep}
                      data-reel-dot={index}
                      aria-label={`Show ${item.title}`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </button>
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
                <SplitText text="COMMITS" as="span" className={s.headLine} />{" "}
                <SplitText
                  text="& CODE."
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
              <SplitText text="LET'S BUILD" mode="chars" as="span" className={s.contactLine} />{" "}
              <SplitText
                text="TOGETHER."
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
