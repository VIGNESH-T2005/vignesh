"use client";
import { useState } from "react";
import { SITE } from "@/data/site";
import s from "./email-copy.module.css";

export default function EmailCopy() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${SITE.email}`;
    }
  }

  return (
    <div className={s.wrap}>
      <a href={`mailto:${SITE.email}`} className={s.email}>
        {SITE.email}
      </a>
      <button
        type="button"
        onClick={copy}
        className={s.copy}
        aria-label={`Copy email address ${SITE.email}`}
      >
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </div>
  );
}
