import s from "@/app/home.module.css";

// Brand lockups reused on the identity reel and in the selected-project previews.
// RetailFlow uses the supplied product screenshot; CareerLens is a typographic
// lens mark built from its own name and ranking facts.

export function RetailFlowMark({ compact = false }) {
  return (
    <span className={`${s.retailLockup} ${compact ? s.retailLockupCompact : ""}`}>
      <span className={s.retailMark} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
          <path d="M4 9.5 5.7 4.5h12.6L20 9.5" strokeLinejoin="round" />
          <path d="M4 9.5h16v10H4z" strokeLinejoin="round" />
          <path d="M9 19.5v-5h6v5" strokeLinejoin="round" />
        </svg>
      </span>
      <span className={s.retailLockupText}>
        <span className={s.retailWordmark}>RetailFlow</span>
        {compact ? null : <span className={s.retailSub}>Retail operations</span>}
      </span>
    </span>
  );
}

export function CareerLensMark({ size = "md" }) {
  return (
    <span className={`${s.careerLockup} ${size === "lg" ? s.careerLockupLg : ""}`}>
      <svg className={s.careerLensMark} viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <circle cx="22" cy="22" r="19" stroke="currentColor" strokeWidth="1.6" />
        <circle className={s.careerLensRing} cx="22" cy="22" r="12" strokeWidth="1.6" />
        <path
          className={s.careerLensAxis}
          d="M22 1v7M22 36v7M1 22h7M36 22h7"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle className={s.careerLensDot} cx="22" cy="22" r="3.4" />
      </svg>
      <span className={s.careerWordmark}>
        Career<span>Lens</span>
      </span>
    </span>
  );
}
