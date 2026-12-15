import Image from "next/image";
import { CareerLensMark, RetailFlowMark } from "./BrandMarks";
import s from "@/app/home.module.css";

// Project previews are built from each project's own UI and architecture:
// RetailFlow uses the real overview dashboard screenshot with its product
// lockup, CareerLens carries its lens mark and 70/20/10 ranking weights, and
// HRC TECH uses the real student sign-up screenshot.
export default function ProjectPreview({ project }) {
  if (project.slug === "retailflow") {
    return (
      <div
        className={`${s.preview} ${s.previewRetail}`}
        role="img"
        aria-label="RetailFlow overview dashboard showing today's takings, bills, stock watch and open purchases"
      >
        <div className={s.retailWindow}>
          <div className={s.retailBar}>
            <RetailFlowMark compact />
            <span className={s.retailBarMeta}>Overview · POS · Inventory · GST</span>
          </div>
          <div className={s.retailShot}>
            <Image
              src="/retailflow.png"
              alt=""
              fill
              sizes="(max-width: 899px) 100vw, 60vw"
              priority={false}
            />
          </div>
        </div>
      </div>
    );
  }

  if (project.slug === "careerlens") {
    return (
      <div
        className={`${s.preview} ${s.previewCareer}`}
        role="img"
        aria-label="CareerLens interface illustration: a local semantic job matcher with 70 percent semantic similarity, 20 percent skills overlap and 10 percent experience and work-mode fit"
      >
        <span className={s.careerWord} aria-hidden="true">
          MEANING
        </span>
        <div className={s.previewGrid} aria-hidden="true" />

        <div className={s.careerPanel}>
          <div className={`${s.previewBar} ${s.previewBarBrand}`}>
            <CareerLensMark />
            <span>LOCAL · CPU</span>
          </div>
          <div className={s.careerBody}>
            <p className={s.previewKicker}>Hybrid ranking weights</p>
            <div className={s.weightRow}>
              <span>Semantic similarity</span>
              <i aria-hidden="true">
                <b style={{ width: "70%" }} />
              </i>
              <em>70%</em>
            </div>
            <div className={s.weightRow}>
              <span>Skills overlap</span>
              <i aria-hidden="true">
                <b style={{ width: "20%" }} />
              </i>
              <em>20%</em>
            </div>
            <div className={s.weightRow}>
              <span>Experience + work mode</span>
              <i aria-hidden="true">
                <b style={{ width: "10%" }} />
              </i>
              <em>10%</em>
            </div>

            <div className={s.careerQuery}>
              <span>Sample profile</span>
              full-stack developer · React · ASP.NET Core
            </div>

            <div className={s.careerTags}>
              <span>Matching skills</span>
              <span>Missing skills</span>
              <span>Why it matches</span>
            </div>
            <p className={s.previewFoot}>
              all-MiniLM-L6-v2 · rule-based explanations · Precision@5 evaluated
            </p>
          </div>
        </div>

        <div className={s.careerCard}>
          <p className={s.previewKicker}>Embeddings</p>
          <p className={s.careerCardTitle}>sentence-transformers</p>
          <p className={s.careerCardText}>No paid API. No API key. Runs locally.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${s.preview} ${s.previewHrc}`}>
      <div className={s.hrcFrame}>
        <div className={s.previewBar}>
          <span>HRC TECH / Student sign-up</span>
          <span>hrctech.onrender.com</span>
        </div>
        <div className={s.hrcShot}>
          <Image
            src={project.image || "/hrc-tech.png"}
            alt={project.imageAlt || "HRC TECH student sign-up screen"}
            fill
            sizes="(max-width: 900px) 100vw, 1240px"
          />
        </div>
      </div>
      <div className={s.hrcTag}>
        <span>Protected content</span>
        <em>Token-gated stream</em>
      </div>
    </div>
  );
}
