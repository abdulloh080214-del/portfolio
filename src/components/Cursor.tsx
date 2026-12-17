"use client";

import { useEffect, useRef } from "react";

/**
 * A soft ring that trails the pointer and grows over anything clickable,
 * plus magnetic pull for elements marked data-magnetic.
 * Mouse only: touch devices keep their normal behaviour.
 */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("has-cursor");

    const p = { x: -100, y: -100 };
    const r = { x: -100, y: -100 };
    let hover = false;
    let magnet: HTMLElement | null = null;

    const onMove = (e: PointerEvent) => {
      p.x = e.clientX;
      p.y = e.clientY;
      const target = e.target as HTMLElement;
      hover = !!target.closest("a, button, [data-hover]");

      const m = target.closest<HTMLElement>("[data-magnetic]");
      if (magnet && magnet !== m) {
        magnet.style.transform = "";
        magnet = null;
      }
      if (m && !reduced) {
        magnet = m;
        const b = m.getBoundingClientRect();
        const dx = e.clientX - (b.left + b.width / 2);
        const dy = e.clientY - (b.top + b.height / 2);
        m.style.transform = `translate(${dx * 0.28}px, ${dy * 0.36}px)`;
      }
    };
    const onDown = (e: PointerEvent) => {
      ring.current?.classList.add("is-down");
      const btn = (e.target as HTMLElement).closest<HTMLElement>(".btn");
      if (!btn || reduced) return;
      const b = btn.getBoundingClientRect();
      const ripple = document.createElement("i");
      ripple.className = "ripple";
      ripple.style.left = `${e.clientX - b.left}px`;
      ripple.style.top = `${e.clientY - b.top}px`;
      btn.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    };
    const onUp = () => ring.current?.classList.remove("is-down");
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    let raf = 0;
    const tick = () => {
      r.x += (p.x - r.x) * (reduced ? 1 : 0.16);
      r.y += (p.y - r.y) * (reduced ? 1 : 0.16);
      if (ring.current) {
        ring.current.style.transform = `translate(${r.x}px, ${r.y}px)`;
        ring.current.classList.toggle("is-hover", hover);
      }
      if (dot.current) dot.current.style.transform = `translate(${p.x}px, ${p.y}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true">
        <span />
      </div>
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
