import { Fragment } from "react";
import s from "@/app/home.module.css";

// Static split-text markup. Each word (or character) sits inside a clipped
// wrapper so GSAP can slide it up from below. Without JavaScript or motion,
// the text renders normally because the off-screen start state is gated in CSS.
export default function SplitText({
  text,
  mode = "words",
  reveal = "in",
  className = "",
  as: Tag = "span",
}) {
  if (mode === "chars") {
    const chars = Array.from(text);
    return (
      <Tag className={`${s.split} ${className}`} data-split data-split-reveal={reveal}>
        {chars.map((char, index) => (
          <Fragment key={`${char}-${index}`}>
            {char === " " ? (
              " "
            ) : (
              <span className={s.splitWord}>
                <span className={s.splitInner} data-split-inner>
                  {char}
                </span>
              </span>
            )}
          </Fragment>
        ))}
      </Tag>
    );
  }

  const words = text.split(" ");
  return (
    <Tag className={`${s.split} ${className}`} data-split data-split-reveal={reveal}>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          {index > 0 ? " " : null}
          <span className={s.splitWord}>
            <span className={s.splitInner} data-split-inner>
              {word}
            </span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
