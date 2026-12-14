"use client";

import { useEffect, useRef, useState } from "react";
import ScrollStrip from "./ScrollStrip";
import s from "@/app/home.module.css";

const COPIES = [0, 1, 2];

export default function StatsStrip({ stats, asOf }) {
  const [loopWidth, setLoopWidth] = useState(0);
  const viewport = useRef(null);
  const stage = useRef(null);
  const firstGroup = useRef(null);
  const positioned = useRef(false);

  useEffect(() => {
    const node = firstGroup.current;
    if (!node) return undefined;

    const measure = () => {
      const width = node.offsetWidth;
      if (!width) return;
      setLoopWidth(width);

      if (!positioned.current && viewport.current) {
        viewport.current.scrollLeft = width;
        positioned.current = true;
      }
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (document.fonts?.ready) document.fonts.ready.then(measure);

    return () => observer.disconnect();
  }, []);

  const handleTilt = (event) => {
    const element = viewport.current;
    const frame = stage.current;
    if (!element || !frame) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(max-width: 1023px)").matches) return;

    const rect = frame.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;

    element.style.setProperty("--stats-ry", `${(x * 16).toFixed(2)}deg`);
    element.style.setProperty("--stats-rx", `${(-y * 8).toFixed(2)}deg`);
    element.dataset.tilting = "true";
  };

  const resetTilt = () => {
    const element = viewport.current;
    if (!element) return;
    delete element.dataset.tilting;
    element.style.setProperty("--stats-ry", "0deg");
    element.style.setProperty("--stats-rx", "0deg");
  };

  return (
    <div className={s.stats}>
      <div className={`shell ${s.statsHead}`}>
        <p className="label text-concrete/55">Public record / drag to loop</p>
        <p className="mono text-[10px] uppercase tracking-[0.12em] text-concrete/40">
          GitHub data as of {asOf}
        </p>
      </div>

      <div
        ref={stage}
        className={`shell ${s.statsStage}`}
        onPointerMove={handleTilt}
        onPointerLeave={resetTilt}
      >
        <ScrollStrip
          className={s.statsViewport}
          trackClassName={s.statsTrack}
          label="GitHub totals; drag sideways to loop through them"
          viewportRef={viewport}
          loopWidth={loopWidth}
        >
          <div className={s.statsPlane}>
            {COPIES.map((copy) => (
              <div
                key={copy}
                ref={copy === 0 ? firstGroup : undefined}
                className={s.statsGroup}
                aria-hidden={copy > 0 ? "true" : undefined}
              >
                {stats.map((stat) => (
                  <div key={stat.label} className={s.stat} data-tone={stat.tone}>
                    <span className={s.statValue}>{stat.value}</span>
                    <span className={s.statLabel}>{stat.label}</span>
                    <span className={s.statNote}>{stat.note}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </ScrollStrip>
      </div>

      <div className={`shell ${s.statsFoot}`}>
        <p className={s.statsHint}>
          Drag to loop the totals.
          <span className={s.statsHintWide}> Hover across the strip to tilt the plane.</span>
        </p>
      </div>
    </div>
  );
}
