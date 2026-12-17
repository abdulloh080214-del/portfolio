"use client";

import { useRef } from "react";
import { useLang } from "@/lib/i18n";
import SplitReveal from "./SplitReveal";
import UstamizDemo from "./UstamizDemo";

/** The phone leans toward the cursor like a real object on a desk. */
function Tilt({ children }: { children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !el.current) return;
    const r = el.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.current.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
    el.current.style.setProperty("--ry", `${(x * 14).toFixed(2)}deg`);
    el.current.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.current.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
  };
  const onLeave = () => {
    el.current?.style.setProperty("--rx", "0deg");
    el.current?.style.setProperty("--ry", "0deg");
  };
  return (
    <div className="tilt" ref={el} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="tilt__inner">{children}</div>
    </div>
  );
}

export default function Work() {
  const { t } = useLang();
  const u = t.ustamiz;
  return (
    <section className="work" id="work" data-shape="2">
      <header className="section-head">
        <SplitReveal text={t.work.title} />
        <p className="reveal-on-view">{t.work.intro}</p>
      </header>

      <article className="feature">
        <div className="feature__info">
          <p className="feature__kind">{u.kind}</p>
          <h3 className="feature__title" aria-label="Ustamiz">
            {[..."Ustamiz"].map((ch, i, all) => (
              <span key={i} aria-hidden="true" style={{ ["--i" as string]: i, ["--n" as string]: all.length }}>
                {ch}
              </span>
            ))}
          </h3>
          <p className="feature__desc">{u.desc}</p>

          <dl className="feature__facts">
            {u.facts.map((f) => (
              <div key={f.big} className="glass">
                <dt>{f.big}</dt>
                <dd>{f.small}</dd>
              </div>
            ))}
          </dl>

          <p className="feature__role">
            <span>{t.work.role}</span>
            {u.role}
          </p>
          <ul className="tags" aria-label={t.work.stack}>
            {u.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>

          <a className="btn btn--glow" href="https://ustamiz.uz/" target="_blank" rel="noreferrer" data-magnetic>
            <span>{t.work.visit}: ustamiz.uz</span>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M4 10 L10 4 M5 4 H10 V9" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </a>
        </div>

        <div className="feature__demo">
          <Tilt>
            <UstamizDemo labels={{ demo: t.work.demo, replay: t.work.replay }} />
          </Tilt>
        </div>
      </article>
    </section>
  );
}
