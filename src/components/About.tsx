"use client";

import { useRef } from "react";
import { useLang } from "@/lib/i18n";
import { clamp, useScrollProgress } from "@/lib/motion";
import Scramble from "./Scramble";

/** Words light up one by one as the reader scrolls through the section. */
export default function About() {
  const { t } = useLang();
  const words = t.about.text.split(" ");
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const ref = useScrollProgress<HTMLElement>((p) => {
    // the section is tall and the text is sticky; map the middle of the scroll to the reading
    const read = clamp((p - 0.18) / 0.5);
    const n = wordRefs.current.length;
    wordRefs.current.forEach((el, i) => {
      if (!el) return;
      const v = clamp(read * n * 1.15 - i * 1.0, 0, 1);
      el.style.setProperty("--lit", v.toFixed(3));
    });
  });

  return (
    <section className="about" id="about" ref={ref} data-shape="1">
      <div className="about__sticky">
        <p className="label">
          <Scramble text={t.about.label} />
        </p>
        <p className="about__text">
          {words.map((w, i) => (
            <span key={`${w}-${i}`} ref={(el) => void (wordRefs.current[i] = el)} className="about__w">
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
