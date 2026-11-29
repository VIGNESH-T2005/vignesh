"use client";
import { useEffect, useRef } from "react";

// Horizontally scrollable region that opens scrolled to its right edge (most recent data).
export default function ScrollX({ children, className = "", label }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);
  return (
    <div ref={ref} role="group" aria-label={label} tabIndex={0} className={`min-w-0 max-w-full overflow-x-auto overscroll-x-contain pb-2 [-webkit-overflow-scrolling:touch] ${className}`}>
      {children}
    </div>
  );
}
