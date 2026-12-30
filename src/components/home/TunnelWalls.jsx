"use client";

import { useEffect, useRef } from "react";
import s from "@/app/home.module.css";
import { TONE_COLORS, TUNNEL_ROWS, tunnelTone } from "./tunnelData";

const WALL_DEFS = [
  { key: "left", className: s.wallLeft },
  { key: "right", className: s.wallRight },
  { key: "top", className: s.wallTop },
  { key: "bottom", className: s.wallBottom },
];

// Cross walls centre their words with a 0.24em gap (see home.module.css).
const CROSS_GAP_EM = 0.24;
const MAX_CANVAS_PIXELS = 10_000_000;
const MAX_CANVAS_EDGE = 4096;
const WALL_SAFETY_MARGIN = 2;

function pixelScale(width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const edge = MAX_CANVAS_EDGE / Math.max(width, height);
  const area = Math.sqrt(MAX_CANVAS_PIXELS / (width * height));
  return Math.min(dpr, edge, area);
}

let measureContext;

function getMeasureContext() {
  if (!measureContext) {
    const canvas = document.createElement("canvas");
    measureContext = canvas.getContext("2d");
  }
  return measureContext;
}

function applyTextStyle(ctx, wallStyle, fontSize) {
  ctx.font = `${wallStyle.fontWeight || 800} ${fontSize}px ${wallStyle.fontFamily}`;
  if ("letterSpacing" in ctx) {
    ctx.letterSpacing =
      wallStyle.letterSpacing === "normal" ? "0px" : wallStyle.letterSpacing;
  }
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

// Each wall is painted once into its own canvas at its layout size. The 3D
// scroll animation then moves four bitmap planes instead of re-laying out and
// re-layerising ~50 live text nodes on every frame.
function paintWall(canvas, key) {
  const wall = canvas.parentElement;
  if (!wall) return;
  if (getComputedStyle(canvas).display === "none") return;

  const wallWidth = wall.offsetWidth;
  const wallHeight = wall.offsetHeight;
  if (wallWidth < 1 || wallHeight < 1) return;

  const wallStyle = getComputedStyle(wall);
  const fontSize = parseFloat(wallStyle.fontSize);
  const lineHeight = parseFloat(wallStyle.lineHeight);
  const padLeft = parseFloat(wallStyle.paddingLeft);
  const padRight = parseFloat(wallStyle.paddingRight);
  if (!fontSize || !lineHeight) return;

  const measure = getMeasureContext();
  if (!measure) return;
  applyTextStyle(measure, wallStyle, fontSize);

  const metrics = measure.measureText("Hg");
  const ascent = metrics.fontBoundingBoxAscent || fontSize * 0.97;
  const descent = metrics.fontBoundingBoxDescent || fontSize * 0.29;
  const leading = (lineHeight - (ascent + descent)) / 2;

  const rows = TUNNEL_ROWS[key];
  const side = key === "left" || key === "right";
  const contentWidth = Math.max(0, wallWidth - padLeft - padRight);
  const crossGap = fontSize * CROSS_GAP_EM;

  const rowLayouts = rows.map((row) => {
    const widths = row.map((word) => measure.measureText(word).width);
    const total = widths.reduce((sum, value) => sum + value, 0);
    const gap = side ? 0 : crossGap;
    return { widths, total, width: total + gap * (row.length - 1) };
  });

  // Match the DOM grid's implicit column: it grows to the widest row's
  // max-content width, so narrow walls can overflow to the right. The canvas
  // has to cover that overflow or the clipping would change the composition.
  const widestRow = rowLayouts.reduce(
    (widest, layout) => Math.max(widest, layout.width),
    0
  );
  const columnWidth = Math.max(contentWidth, widestRow);
  const cssWidth = Math.max(
    wallWidth,
    padLeft + columnWidth + WALL_SAFETY_MARGIN
  );
  const cssHeight = wallHeight;
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;

  const scale = pixelScale(cssWidth, cssHeight);
  const bufferWidth = Math.max(1, Math.round(cssWidth * scale));
  const bufferHeight = Math.max(1, Math.round(cssHeight * scale));
  if (canvas.width !== bufferWidth) canvas.width = bufferWidth;
  if (canvas.height !== bufferHeight) canvas.height = bufferHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, bufferWidth, bufferHeight);
  ctx.setTransform(
    bufferWidth / cssWidth,
    0,
    0,
    bufferHeight / cssHeight,
    0,
    0
  );
  applyTextStyle(ctx, wallStyle, fontSize);

  const rowHeight = cssHeight / rows.length;

  rows.forEach((row, rowIndex) => {
    const { widths, total, width } = rowLayouts[rowIndex];
    const baseline =
      (rowIndex + 0.5) * rowHeight - lineHeight / 2 + leading + ascent;

    let x;
    let gap;
    if (side) {
      x = padLeft;
      gap = row.length > 1 ? (columnWidth - total) / (row.length - 1) : 0;
    } else {
      x = padLeft + (columnWidth - width) / 2;
      gap = crossGap;
    }

    row.forEach((word, wordIndex) => {
      ctx.fillStyle = TONE_COLORS[tunnelTone(key, rowIndex, wordIndex)];
      ctx.fillText(word, x, baseline);
      x += widths[wordIndex] + gap;
    });
  });
}

export default function TunnelWalls() {
  const canvasesRef = useRef({});

  useEffect(() => {
    let cancelled = false;
    let frame = 0;

    const drawAll = () => {
      if (cancelled) return;
      frame = 0;
      for (const { key } of WALL_DEFS) {
        const canvas = canvasesRef.current[key];
        if (canvas) paintWall(canvas, key);
      }
    };

    const schedule = () => {
      if (cancelled || frame) return;
      frame = requestAnimationFrame(drawAll);
    };

    const fonts = document.fonts;
    const ready = fonts
      ? fonts
          .load("800 100px Sora")
          .catch(() => undefined)
          .then(() => fonts.ready)
      : Promise.resolve();
    ready.then(() => {
      if (!cancelled) drawAll();
    });

    window.addEventListener("resize", schedule);
    const firstCanvas = canvasesRef.current.left;
    const stage = firstCanvas ? firstCanvas.closest(`.${s.heroStage}`) : null;
    const observer = stage ? new ResizeObserver(schedule) : null;
    if (observer && stage) observer.observe(stage);

    return () => {
      cancelled = true;
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
    };
  }, []);

  return (
    <>
      {WALL_DEFS.map(({ key, className }) => (
        <div key={key} className={`${s.wall} ${className}`}>
          <canvas
            ref={(node) => {
              if (node) canvasesRef.current[key] = node;
              else delete canvasesRef.current[key];
            }}
            className={s.wallCanvas}
            aria-hidden="true"
          />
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
    </>
  );
}
