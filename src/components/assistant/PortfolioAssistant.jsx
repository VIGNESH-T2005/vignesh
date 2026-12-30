"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SITE } from "@/data/site";
import useAssistantChat from "./useAssistantChat";
import ChatThread from "./ChatThread";
import s from "./assistant.module.css";

const SUGGESTIONS = [
  "What has Vignesh built?",
  "What is his core stack?",
  "Is he open to internships?",
  "Show his GitHub record.",
];

const GREETING = `Hi. I answer questions about ${SITE.name}'s projects, stack, experience and GitHub record using this site's data.`;

// Floating portfolio assistant. The API key stays on the server (/api/chat).
export default function PortfolioAssistant() {
  const [open, setOpen] = useState(false);
  const widgetRef = useRef(null);
  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);
  const { messages, input, setInput, loading, send } = useAssistantChat({
    assistant: "portfolio",
    slug: null,
  });

  const close = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  }, []);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const node = logRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, loading, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Pause the launcher's looping animations while the page is scrolling so
  // their per-frame style ticks do not compete with the scroll timeline.
  useEffect(() => {
    const widget = widgetRef.current;
    if (!widget) return undefined;
    let settle = 0;
    const onScroll = () => {
      if (widget.dataset.scrolling !== "true") widget.dataset.scrolling = "true";
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        delete widget.dataset.scrolling;
      }, 180);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(settle);
      delete widget.dataset.scrolling;
    };
  }, []);

  return (
    <div ref={widgetRef} className={s.widget}>
      {open ? (
        <section
          id="portfolio-assistant-panel"
          className={s.panel}
          role="dialog"
          aria-modal="false"
          aria-labelledby="portfolio-assistant-title"
        >
          <div className={s.panelTop}>
            <span className={s.panelId}>AI assistant / 01</span>
            <button type="button" className={s.close} onClick={close}>
              Close ×
            </button>
          </div>

          <div className={s.panelHead}>
            <h2 id="portfolio-assistant-title" className={s.panelTitle}>
              Ask about the work.
            </h2>
            <p className={s.panelSub}>
              Answers from {SITE.name}&apos;s projects, stack, experience and GitHub data.
            </p>
          </div>

          <ChatThread
            logRef={logRef}
            messages={messages}
            loading={loading}
            greeting={GREETING}
            suggestions={SUGGESTIONS}
            onSuggestion={(text) => send(text)}
            loadingLabel="Reading the site data…"
          />

          <form
            className={s.composer}
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <label htmlFor="portfolio-assistant-input" className="sr-only">
              Ask a question about {SITE.name}
            </label>
            <input
              id="portfolio-assistant-input"
              ref={inputRef}
              className={s.input}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={500}
              placeholder="Ask about projects, stack or experience"
              autoComplete="off"
              enterKeyHint="send"
            />
            <button
              type="submit"
              className={s.send}
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              <span aria-hidden="true">→</span>
            </button>
          </form>
        </section>
      ) : null}

      <button
        ref={launcherRef}
        type="button"
        className={`${s.launcher} ${open ? s.launcherOpen : ""}`}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={open ? "portfolio-assistant-panel" : undefined}
        aria-label={open ? "AI assistant: close assistant" : "AI assistant: ask about Vignesh"}
      >
        <span className={s.launcherBody}>
          <span className={s.launcherIcon} aria-hidden="true">
            <svg viewBox="0 0 28 28" fill="none" focusable="false">
              <path
                d="M4.75 5.25h18.5v13.5H12.25L7.75 22.5v-3.75h-3V5.25Z"
                stroke="currentColor"
                strokeWidth="1.7"
              />
              <circle className={s.dotA} cx="10.25" cy="12" r="1.35" fill="currentColor" />
              <circle className={s.dotB} cx="14" cy="12" r="1.35" fill="currentColor" />
              <circle className={s.dotC} cx="17.75" cy="12" r="1.35" fill="currentColor" />
            </svg>
          </span>
          <span className={s.launcherCopy}>
            <span className={s.launcherKicker}>
              <span className={s.launcherStatus} aria-hidden="true" />
              AI assistant
            </span>
            <span className={s.launcherLabel}>
              {open ? "Close assistant" : "Ask about Vignesh"}
            </span>
          </span>
          <span className={s.launcherCue} aria-hidden="true">
            {open ? "×" : "↑"}
          </span>
        </span>
      </button>
    </div>
  );
}
