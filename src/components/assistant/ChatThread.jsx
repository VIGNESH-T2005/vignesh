"use client";

import { Fragment } from "react";
import s from "./assistant.module.css";

function LinkedText({ text }) {
  return text.split(/(https?:\/\/[^\s]+)/g).map((part, index) => {
    if (!/^https?:\/\//.test(part)) return part;
    const match = part.match(/^(.*?)([.,;:!?]+)?$/);
    const href = match?.[1] ?? part;
    const tail = match?.[2] ?? "";
    return (
      <Fragment key={`${index}-${href}`}>
        <a href={href} target="_blank" rel="noopener noreferrer" className={s.messageLink}>
          {href}
        </a>
        {tail}
      </Fragment>
    );
  });
}

export default function ChatThread({
  messages,
  loading,
  logRef,
  greeting,
  suggestions,
  onSuggestion,
  loadingLabel,
  className,
}) {
  return (
    <div
      ref={logRef}
      className={`${s.log} ${className ?? ""}`}
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      aria-label="Conversation"
      tabIndex={0}
    >
      {messages.length === 0 ? (
        <div className={s.empty}>
          <p className={s.greeting}>{greeting}</p>
          {suggestions?.length ? (
            <div className={s.suggestions}>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className={s.suggestion}
                  onClick={() => onSuggestion(suggestion)}
                  disabled={loading}
                >
                  <span>{suggestion}</span>
                  <span aria-hidden="true">→</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {messages.length ? (
        <div className={s.messages}>
          {messages.map((message, index) => {
            const user = message.role === "user";
            return (
              <div
                key={`${message.role}-${index}`}
                className={`${s.message} ${user ? s.messageUser : s.messageAssistant} ${
                  message.error ? s.messageError : ""
                }`}
              >
                <span className={s.messageRole}>
                  {user ? "You" : message.error ? "Assistant / Error" : "Assistant"}
                </span>
                <p className={s.messageBody}>
                  <LinkedText text={message.content} />
                </p>
              </div>
            );
          })}
        </div>
      ) : null}

      {loading ? (
        <p className={s.thinking} role="status">
          <span className={s.thinkingMark} aria-hidden="true" />
          {loadingLabel}
        </p>
      ) : null}
    </div>
  );
}
