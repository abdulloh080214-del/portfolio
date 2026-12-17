"use client";

import { useEffect, useRef } from "react";

const ROW_A = ["React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js", "Three.js"];
const ROW_B = ["Ustamiz", "uz / ru / en", "REST API", "PostgreSQL", "Claude Code", "Git"];

/**
 * Two bands of giant words drifting in opposite directions. Scrolling pushes
 * them faster and leans them in the direction of travel.
 */
export default function Marquee() {
  const rows = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const x = [0, 0];
    let lastY = window.scrollY;
    let vel = 0;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const y = window.scrollY;
      const v = (y - lastY) / Math.max(dt, 0.001);
      lastY = y;
      vel += (v - vel) * 0.12;
      const boost = Math.min(Math.abs(vel) * 0.35, 1600);
      const dir = vel >= 0 ? 1 : -1;
      const skew = Math.max(-14, Math.min(14, vel * 0.012));

      rows.current.forEach((row, i) => {
        if (!row) return;
        const half = row.scrollWidth / 2;
        const sign = i === 0 ? -1 : 1;
        x[i] += sign * (60 + boost) * dir * dt;
        if (x[i] <= -half) x[i] += half;
        if (x[i] > 0) x[i] -= half;
        row.style.transform = `translate3d(${x[i]}px,0,0) skewX(${-skew * sign}deg)`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const band = (words: string[], i: number) => (
    <div className={`marquee__band marquee__band--${i}`} aria-hidden="true">
      <div className="marquee__row" ref={(el) => void (rows.current[i] = el)}>
        {[...words, ...words, ...words, ...words].map((w, k) => (
          <span key={k} className="marquee__item">
            {w}
            <svg viewBox="0 0 24 24" width="0.55em" height="0.55em">
              <path d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0Z" fill="currentColor" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <section className="marquee">
      {band(ROW_A, 0)}
      {band(ROW_B, 1)}
    </section>
  );
}
