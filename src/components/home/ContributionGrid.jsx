"use client";

import { useEffect, useRef } from "react";
import s from "@/app/home.module.css";

function levelFor(cell, max) {
  if (!cell.inRange || cell.count === 0) return 0;
  const ratio = Math.sqrt(cell.count / max);
  if (ratio < 0.4) return 1;
  if (ratio < 0.65) return 2;
  if (ratio < 0.85) return 3;
  return 4;
}

export default function ContributionGrid({ cells, max, weeks, since, asOf }) {
  const scrollerRef = useRef(null);

  useEffect(() => {
    const el = scrollerRef.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  return (
    <div className={s.contributionScroller} ref={scrollerRef}>
      <div
        className={s.contributionGrid}
        role="img"
        aria-label={`Contribution calendar from ${since} to ${asOf}, ${weeks} weeks`}
      >
        {cells.map((cell) => (
          <span
            key={`${cell.week}-${cell.day}`}
            data-level={levelFor(cell, max)}
            title={cell.inRange ? `${cell.date}: ${cell.count} commits` : cell.date}
          />
        ))}
      </div>
    </div>
  );
}
