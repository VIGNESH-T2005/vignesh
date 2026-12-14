"use client";

import { useEffect, useRef, useState } from "react";
import ScrollStrip from "./ScrollStrip";
import s from "@/app/home.module.css";

const LEGEND = [
  { level: "empty", label: "0" },
  { level: "low", label: "1–2" },
  { level: "mid", label: "3–5" },
  { level: "high", label: "6+" },
];

export default function ContributionGrid({ weeks, activeDays, since, asOf }) {
  const [active, setActive] = useState(null);
  const viewport = useRef(null);
  const positioned = useRef(false);

  // The most recent weeks carry the activity, so the calendar opens at the
  // right edge. Older weeks sit to the left and stay reachable by dragging.
  useEffect(() => {
    const element = viewport.current;
    if (!element) return undefined;

    const align = () => {
      if (positioned.current) return;
      if (element.scrollWidth <= element.clientWidth) return;
      element.scrollLeft = element.scrollWidth;
      positioned.current = true;
    };

    align();

    const observer = new ResizeObserver(align);
    observer.observe(element);
    if (document.fonts?.ready) document.fonts.ready.then(align);

    return () => observer.disconnect();
  }, []);

  const handleCellOver = (event) => {
    const cell = event.target.closest("[data-day]");
    if (!cell) return;
    setActive({ label: cell.dataset.day, count: Number(cell.dataset.count) });
  };

  return (
    <div className={s.grid}>
      <div className={`shell ${s.gridHead}`}>
        <p className="label text-concrete/55">Contribution calendar</p>
        <p className={`mono ${s.gridReadout}`} aria-live="polite">
          {active ? (
            <>
              <span className={s.gridReadoutDate}>{active.label}</span>
              <span className={s.gridReadoutDot} aria-hidden="true" />
              {active.count} {active.count === 1 ? "commit" : "commits"}
            </>
          ) : (
            <>
              {activeDays} active days
              <span className={s.gridReadoutDot} aria-hidden="true" />
              {since} — {asOf}
            </>
          )}
        </p>
      </div>

      <div className={`shell ${s.gridStage}`}>
        <ScrollStrip
          className={s.gridViewport}
          trackClassName={s.gridTrack}
          label="Contribution calendar by day; drag sideways to read it"
          viewportRef={viewport}
        >
          <div className={s.gridMonths} aria-hidden="true">
            {weeks.map((week, index) => (
              <span key={index} className={s.gridMonth}>
                {week.month ?? ""}
              </span>
            ))}
          </div>

          <div
            className={s.gridWeeks}
            role="img"
            aria-label={`Contribution calendar from ${since} to ${asOf}. ${activeDays} active days across ${weeks.length} weeks.`}
            onPointerOver={handleCellOver}
            onPointerLeave={() => setActive(null)}
          >
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className={s.gridWeek} aria-hidden="true">
                {week.days.map((day, dayIndex) =>
                  day ? (
                    <span
                      key={day.key}
                      className={s.gridDay}
                      data-level={day.level}
                      data-day={day.label}
                      data-count={day.count}
                      title={day.title}
                    />
                  ) : (
                    <span key={dayIndex} className={s.gridDay} data-level="blank" />
                  ),
                )}
              </div>
            ))}
          </div>
        </ScrollStrip>
      </div>

      <div className={`shell ${s.gridFoot}`}>
        <p className={s.gridHint}>
          Drag the calendar sideways.
        </p>
        <div className={s.legend} aria-hidden="true">
          <span className={s.legendLabel}>Commits</span>
          {LEGEND.map((item) => (
            <span key={item.level} className={s.legendItem}>
              <span className={s.legendCell} data-level={item.level} />
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
