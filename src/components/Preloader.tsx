"use client";

import { useEffect, useRef, useState } from "react";

/** Counts to 100, then lifts away and tells the page it can play its entrance. */
export default function Preloader() {
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduced ? 0 : 1500;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = duration ? Math.min(1, (now - start) / duration) : 1;
      const e = 1 - Math.pow(1 - p, 3);
      if (num.current) num.current.textContent = String(Math.round(e * 100)).padStart(3, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${e})`;
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setDone(true);
        document.documentElement.classList.add("is-loaded");
        setTimeout(() => setGone(true), 1200);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  if (gone) return null;
  return (
    <div className={`loader${done ? " is-done" : ""}`} aria-hidden="true">
      <div className="loader__row">
        <span className="loader__name">Abdulloh G’ofurjonov</span>
        <span className="loader__num" ref={num}>
          000
        </span>
      </div>
      <span className="loader__bar">
        <span ref={bar} />
      </span>
    </div>
  );
}
