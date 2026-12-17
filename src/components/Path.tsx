"use client";

import { useRef } from "react";
import { useLang } from "@/lib/i18n";
import { clamp, useScrollProgress } from "@/lib/motion";
import SplitReveal from "./SplitReveal";

/** Timeline whose thread is stitched down as you scroll past it. */
export default function Path() {
  const { t } = useLang();
  const list = useRef<HTMLOListElement>(null);
  const ref = useScrollProgress<HTMLElement>(() => {
    const el = list.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = clamp((vh * 0.62 - r.top) / r.height);
    el.style.setProperty("--fill", p.toFixed(3));
    el.querySelectorAll<HTMLElement>(".path__item").forEach((item) => {
      const ir = item.getBoundingClientRect();
      item.classList.toggle("is-on", ir.top < vh * 0.62);
    });
  });

  return (
    <section className="path" id="path" ref={ref}>
      <header className="section-head">
        <SplitReveal text={t.path.title} />
      </header>
      <ol className="path__list" ref={list}>
        {t.path.items.map((it) => (
          <li key={it.what} className="path__item">
            <span className="path__knot" aria-hidden="true" />
            <p className="path__when">{it.when}</p>
            <div>
              <h3 className="path__what">{it.what}</h3>
              <p className="path__where">{it.where}</p>
              <p className="path__note">{it.note}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="path__langs">{t.path.langs}</p>
    </section>
  );
}
