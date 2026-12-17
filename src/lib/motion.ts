"use client";

import { useEffect, useRef, useState } from "react";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Calls `onFrame` with the element's scroll progress every animation frame
 * while it is near the viewport. 0 = element top hits viewport bottom,
 * 1 = element bottom hits viewport top.
 */
export function useScrollProgress<T extends HTMLElement>(
  onFrame: (progress: number, rect: DOMRect) => void,
) {
  const ref = useRef<T>(null);
  const cb = useRef(onFrame);
  useEffect(() => {
    cb.current = onFrame;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let visible = false;
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(tick);
      },
      { rootMargin: "20% 0px 20% 0px" },
    );
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = clamp((vh - r.top) / (vh + r.height));
      cb.current(p, r);
      if (visible) raf = requestAnimationFrame(tick);
    };
    io.observe(el);
    tick();
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return ref;
}

/** True once the element has entered the viewport. */
export function useInView<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

/** A clock in seconds that runs while `running` is true; `restart` resets it. */
export function useClock(running: boolean, until: number) {
  const [t, setT] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (!running) return;
    const reduced = prefersReducedMotion();
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const s = reduced ? until : (now - start) / 1000;
      setT(Math.min(s, until));
      if (s < until) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, until, run]);
  return [t, () => setRun((n) => n + 1)] as const;
}
