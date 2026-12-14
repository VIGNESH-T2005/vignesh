"use client";

import { useEffect, useRef } from "react";

// A native horizontal scroller with mouse drag. Touch and trackpads keep their
// own inertia; the pointer handlers only run for a primary mouse button.
// `loopWidth` keeps a repeated track inside the middle copy so the same edge
// can be crossed forever without a visible jump.
export default function ScrollStrip({
  className,
  trackClassName,
  label,
  children,
  viewportRef,
  loopWidth = 0,
}) {
  const viewport = useRef(null);

  useEffect(() => {
    if (viewportRef) viewportRef.current = viewport.current;
    return () => {
      if (viewportRef) viewportRef.current = null;
    };
  }, [viewportRef]);

  useEffect(() => {
    const element = viewport.current;
    if (!element) return undefined;

    let dragging = false;
    let startX = 0;
    let startLeft = 0;

    const wrap = (value) => {
      if (!loopWidth) return value;
      let next = value;

      while (next < loopWidth * 0.5) next += loopWidth;
      while (next > loopWidth * 1.5) next -= loopWidth;

      return next;
    };

    const onPointerDown = (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      dragging = true;
      startX = event.clientX;
      startLeft = element.scrollLeft;
      element.dataset.dragging = "true";
      element.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event) => {
      if (!dragging) return;
      const delta = event.clientX - startX;
      if (Math.abs(delta) < 3) return;

      const next = startLeft - delta;
      const wrapped = wrap(next);
      startLeft += wrapped - next;
      element.scrollLeft = wrapped;
      event.preventDefault();
    };

    const stopDragging = (event) => {
      if (!dragging) return;
      dragging = false;
      delete element.dataset.dragging;
      if (element.hasPointerCapture?.(event.pointerId)) {
        element.releasePointerCapture(event.pointerId);
      }
      if (loopWidth) element.scrollLeft = wrap(element.scrollLeft);
    };

    const onScroll = () => {
      if (!loopWidth || dragging) return;
      const next = wrap(element.scrollLeft);
      if (next !== element.scrollLeft) element.scrollLeft = next;
    };

    element.addEventListener("pointerdown", onPointerDown);
    element.addEventListener("pointermove", onPointerMove);
    element.addEventListener("pointerup", stopDragging);
    element.addEventListener("pointercancel", stopDragging);
    element.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      element.removeEventListener("pointerdown", onPointerDown);
      element.removeEventListener("pointermove", onPointerMove);
      element.removeEventListener("pointerup", stopDragging);
      element.removeEventListener("pointercancel", stopDragging);
      element.removeEventListener("scroll", onScroll);
    };
  }, [loopWidth]);

  return (
    <div
      ref={viewport}
      className={className}
      tabIndex={0}
      role="region"
      aria-label={label}
      data-drag-scroll
    >
      <div className={trackClassName}>{children}</div>
    </div>
  );
}
