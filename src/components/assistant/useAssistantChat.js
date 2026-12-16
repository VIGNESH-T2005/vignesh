"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Shared chat state for the floating portfolio assistant and the inline
// project assistants. Both post to the same server route.
export default function useAssistantChat({ assistant = "portfolio", slug = null }) {
  const [messages, setMessages] = useState([]); // {role: "user"|"assistant", content, error?}
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const send = useCallback(
    async (raw) => {
      const question = (typeof raw === "string" ? raw : input).trim();
      if (!question || loading) return;

      const history = messages
        .filter((m) => !m.error)
        .slice(-6)
        .map(({ role, content }) => ({ role, content }));

      setMessages((m) => [...m, { role: "user", content: question }]);
      setInput("");
      setLoading(true);

      const controller = new AbortController();
      abortRef.current = controller;
      const timeout = setTimeout(() => controller.abort(), 25_000);
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ assistant, slug, message: question, history }),
          signal: controller.signal,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.reply) {
          throw new Error(data?.error || "Something went wrong. Please try again.");
        }
        if (!aliveRef.current) return;
        setMessages((m) => [...m, { role: "assistant", content: data.reply }]);
      } catch (err) {
        if (!aliveRef.current) return;
        const content =
          err?.name === "AbortError"
            ? "That took too long. Please try again."
            : err?.message || "Network error. Please try again.";
        setMessages((m) => [...m, { role: "assistant", content, error: true }]);
      } finally {
        clearTimeout(timeout);
        if (aliveRef.current) setLoading(false);
      }
    },
    [assistant, slug, input, loading, messages],
  );

  return { messages, input, setInput, loading, send };
}
