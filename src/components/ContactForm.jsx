"use client";
import { useState } from "react";
import { SITE } from "@/data/site";
import s from "./contact-form.module.css";

const FORM_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID || SITE.formspreeId;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TOPICS = [
  "Job or internship opportunity",
  "Project collaboration",
  "Question about my work",
  "Something else",
];
const EMPTY = { name: "", email: "", topic: TOPICS[0], message: "", _gotcha: "" };

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email address.";
  if (v.message.trim().length < 10) e.message = "Message should be at least 10 characters.";
  return e;
}

export default function ContactForm() {
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const set = (k) => (e) => {
    setV((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    if (status === "sending") return;
    const found = validate(v);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (v._gotcha) return setStatus("success");
    setStatus("sending");
    try {
      const res = await fetch(`https://formspree.io/f/${FORM_ID}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: v.name.trim(),
          email: v.email.trim(),
          subject: `Portfolio: ${v.topic}`,
          message: v.message.trim(),
        }),
      });
      if (!res.ok) throw new Error("failed");
      setStatus("success");
      setV(EMPTY);
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className={s.form}>
      <div className={s.row}>
        <div className={s.field}>
          <label htmlFor="c-name" className={s.label}>
            Name <span className={s.req}>*</span>
          </label>
          <input
            id="c-name"
            autoComplete="name"
            required
            value={v.name}
            onChange={set("name")}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "c-name-err" : undefined}
            className={s.input}
            placeholder="Your name"
          />
          {errors.name ? (
            <p id="c-name-err" className={s.error}>
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className={s.field}>
          <label htmlFor="c-email" className={s.label}>
            Email <span className={s.req}>*</span>
          </label>
          <input
            id="c-email"
            type="email"
            autoComplete="email"
            required
            value={v.email}
            onChange={set("email")}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "c-email-err" : undefined}
            className={s.input}
            placeholder="you@company.com"
          />
          {errors.email ? (
            <p id="c-email-err" className={s.error}>
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className={`${s.field} ${s.fieldGap}`}>
        <label htmlFor="c-topic" className={s.label}>
          Topic
        </label>
        <div className={s.selectWrap}>
          <select id="c-topic" value={v.topic} onChange={set("topic")} className={s.select}>
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <span className={s.selectArrow} aria-hidden="true">
            ↓
          </span>
        </div>
      </div>

      <div className={`${s.field} ${s.fieldGap}`}>
        <label htmlFor="c-message" className={s.label}>
          Message <span className={s.req}>*</span>
        </label>
        <textarea
          id="c-message"
          rows={6}
          maxLength={2000}
          required
          value={v.message}
          onChange={set("message")}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "c-message-err" : undefined}
          className={s.textarea}
          placeholder="Tell me about the role or project."
        />
        {errors.message ? (
          <p id="c-message-err" className={s.error}>
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className={s.gotcha} aria-hidden="true">
        <label>
          Leave empty
          <input tabIndex={-1} autoComplete="off" value={v._gotcha} onChange={set("_gotcha")} />
        </label>
      </div>

      <div className={s.submitRow}>
        <button type="submit" disabled={status === "sending"} className={s.submit}>
          {status === "sending" ? "Sending…" : "Send message →"}
        </button>
        <p className={s.hint}>Handled by Formspree.</p>
      </div>

      <div aria-live="polite" className={s.status}>
        {status === "success" ? (
          <p className={s.success}>Thanks. Your message was sent. I&apos;ll reply as soon as I can.</p>
        ) : null}
        {status === "error" ? (
          <p className={s.error}>
            Couldn&apos;t send it. Try again or email{" "}
            <a href={`mailto:${SITE.email}`} className={s.errorLink}>
              {SITE.email}
            </a>
            .
          </p>
        ) : null}
      </div>
    </form>
  );
}
