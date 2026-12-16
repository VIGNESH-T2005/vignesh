"use client";

import { useEffect, useRef } from "react";
import s from "@/app/activity/activity.module.css";

const WEEKDAYS = ["", "MON", "", "WED", "", "FRI", ""];

function levelFor(cell, max) {
  if (!cell.inRange || cell.count === 0) return 0;
  const ratio = Math.sqrt(cell.count / max);
  if (ratio < 0.4) return 1;
  if (ratio < 0.65) return 2;
  if (ratio < 0.85) return 3;
  return 4;
}

export default function CommitCalendar({ cells, weeks, months, max, since, asOf }) {
  const scrollRef = useRef(null);

  // Phones start at the most recent week; the rest of the history stays one
  // sideways swipe away. The tail padding lets the scroll end on the next
  // month label, so no label or day cell is clipped at either edge.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;

    const align = () => {
      el.style.paddingRight = "0px";
      const grid = el.firstElementChild;
      const cell = grid?.querySelector("[data-level]");
      if (!grid || !cell) return;
      const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
      const step = cell.getBoundingClientRect().width + gap;
      const max = el.scrollWidth - el.clientWidth;
      if (!step || max <= 0) return;

      const nextMonth = months
        .map((month) => month.week * step)
        .find((offset) => offset >= max);
      const pad =
        nextMonth !== undefined && nextMonth - max <= step * 5 ? nextMonth - max : 0;
      if (pad) el.style.paddingRight = `${pad}px`;
      el.scrollLeft = max + pad;
    };

    align();
    window.addEventListener("resize", align);
    return () => window.removeEventListener("resize", align);
  }, [months]);

  return (
    <div className={s.calendar}>
      <div className={s.calendarBody}>
        <div className={s.calendarDays} aria-hidden="true">
          <span />
          {WEEKDAYS.map((label, day) => (
            <span key={day}>{label}</span>
          ))}
        </div>

        <div className={s.calendarScroll} ref={scrollRef}>
          <div
            className={s.calendarGrid}
            style={{ gridTemplateColumns: `repeat(${weeks}, 12px)` }}
            role="img"
            aria-label={`Contribution calendar from ${since} to ${asOf}, ${weeks} weeks. Brighter squares are busier days.`}
          >
            {months.map((month) => (
              <span
                key={`${month.week}-${month.label}`}
                className={s.calendarMonth}
                style={{ gridColumn: month.week + 1, gridRow: 1 }}
              >
                {month.label}
                {month.year ? <span className={s.calendarYear}>{month.year}</span> : null}
              </span>
            ))}

            {cells.map((cell) => (
              <span
                key={`${cell.week}-${cell.day}`}
                className={s.calendarCell}
                data-level={levelFor(cell, max)}
                data-outside={cell.inRange ? undefined : "true"}
                style={{ gridColumn: cell.week + 1, gridRow: cell.day + 2 }}
                title={cell.inRange ? `${cell.date}: ${cell.count} commits` : undefined}
              />
            ))}
          </div>
        </div>
      </div>

      <p className={s.calendarHint}>Swipe or scroll for earlier months</p>
    </div>
  );
}
