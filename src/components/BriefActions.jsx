"use client";

import { SITE } from "@/data/site";

export default function BriefActions() {
  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <button type="button" className="btn" onClick={() => window.print()}>
        Print / save PDF
      </button>
      <a href={SITE.resume} download="Vignesh-T-Resume.pdf" className="btn btn-quiet">
        Résumé (PDF)
      </a>
    </div>
  );
}
