"use client";

import { useEffect, useRef } from "react";
import useAssistantChat from "./useAssistantChat";
import ChatThread from "./ChatThread";
import s from "./assistant.module.css";

const SUGGESTIONS = [
  "What problem does it solve?",
  "How is it built?",
  "What are the limitations?",
];

// Inline assistant on full case studies. The server grounds every answer in
// this project's case-study data.
export default function ProjectAssistant({ slug, title }) {
  const logRef = useRef(null);
  const inputRef = useRef(null);
  const { messages, input, setInput, loading, send } = useAssistantChat({
    assistant: "project",
    slug,
  });

  useEffect(() => {
    const node = logRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, loading]);

  const titleId = `project-assistant-${slug}`;
  const inputId = `project-assistant-input-${slug}`;

  return (
    <section className={s.inlineSection} aria-labelledby={titleId}>
      <div className={`shell ${s.inlineGrid}`}>
        <div className={s.inlineIntro}>
          <p className={s.inlineLabel}>AI build assistant</p>
          <h2 id={titleId} className={s.inlineTitle}>
            Ask this build.
          </h2>
          <p className={s.inlineText}>
            Answers come from the {title} case study, its repository data and build log.
          </p>
        </div>

        <div className={s.inlinePanel}>
          <div className={s.inlineTop}>
            <span>AI assistant / {title}</span>
            <span>Grounded in case study</span>
          </div>

          <ChatThread
            logRef={logRef}
            className={s.inlineLog}
            messages={messages}
            loading={loading}
            greeting={`Ask about ${title}. I answer from its case study data: problem, stack, decisions, limitations, repositories and build log.`}
            suggestions={SUGGESTIONS}
            onSuggestion={(text) => send(text)}
            loadingLabel="Reading the case study…"
          />

          <form
            className={s.composer}
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <label htmlFor={inputId} className="sr-only">
              Ask a question about {title}
            </label>
            <input
              id={inputId}
              ref={inputRef}
              className={s.input}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={500}
              placeholder={`Ask about ${title}`}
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
        </div>
      </div>
    </section>
  );
}
