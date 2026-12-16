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

  return (
    <div className={s.widget}>
      {open ? (
        <section
          id="portfolio-assistant-panel"
          className={s.panel}
          role="dialog"
          aria-modal="false"
          aria-labelledby="portfolio-assistant-title"
        >
          <div className={s.panelTop}>
            <span className={s.panelId}>Assistant / 01</span>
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
        aria-label={open ? "Close portfolio assistant" : "Open portfolio assistant"}
      >
        <span className={s.launcherMark} aria-hidden="true" />
        <span>Ask about Vignesh</span>
        <span className={s.launcherMeta} aria-hidden="true">
          / {open ? "Close" : "Assistant"}
        </span>
      </button>
    </div>
  );
}
