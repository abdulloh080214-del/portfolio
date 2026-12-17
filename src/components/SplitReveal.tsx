"use client";

import { Fragment } from "react";
import { useInView } from "@/lib/motion";

/** Words rise out of a mask one after another when the heading scrolls into view. */
export default function SplitReveal({
  text,
  as: Tag = "h2",
  className = "",
  delay = 0,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  delay?: number;
}) {
  const [ref, inView] = useInView<HTMLElement>(0.3);
  const words = text.split(" ");
  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      className={`split ${className}${inView ? " is-in" : ""}`}
      aria-label={text}
    >
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="split__mask" aria-hidden="true">
            <span className="split__word" style={{ transitionDelay: `${delay + i * 60}ms` }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
