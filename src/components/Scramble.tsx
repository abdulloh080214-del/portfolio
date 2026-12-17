"use client";

import { useCallback, useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";

const GLYPHS = "ABCDEFGHJKLMNOPQRSTUVWXYZабвгдежзиклмнопрстуф0123456789#%&*+<>/";

/**
 * Text that "decodes" itself: letters flicker through random glyphs and settle
 * left to right. Runs when the text changes (e.g. language switch) and on hover
 * of the closest link or button.
 */
export default function Scramble({ text, className }: { text: string; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);

  const run = useCallback(() => {
    // write into React's own text node so reconciliation keeps working
    const node = el.current?.firstChild;
    if (!node) return;
    if (prefersReducedMotion()) {
      node.nodeValue = text;
      return;
    }
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const dur = Math.min(700, 240 + text.length * 22);
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      const settled = Math.floor(p * text.length);
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (i < settled || ch === " ") out += ch;
        else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      node.nodeValue = out;
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [text]);

  useEffect(() => {
    run();
    return () => cancelAnimationFrame(raf.current);
  }, [run]);

  useEffect(() => {
    const host = el.current?.closest("a, button");
    if (!host) return;
    host.addEventListener("mouseenter", run);
    return () => host.removeEventListener("mouseenter", run);
  }, [run]);

  return (
    <span className={className} aria-label={text}>
      <span ref={el} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}
