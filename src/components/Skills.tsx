"use client";

import { useLang } from "@/lib/i18n";
import SplitReveal from "./SplitReveal";

/** Glass cards with a light that follows the cursor across all of them. */
export default function Skills() {
  const { t } = useLang();
  const onMove = (e: React.PointerEvent<HTMLUListElement>) => {
    for (const card of Array.from(e.currentTarget.children) as HTMLElement[]) {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--x", `${e.clientX - r.left}px`);
      card.style.setProperty("--y", `${e.clientY - r.top}px`);
    }
  };
  return (
    <section className="skills" id="skills" data-shape="3">
      <header className="section-head">
        <SplitReveal text={t.skills.title} />
      </header>
      <ul className="skills__grid" onPointerMove={onMove}>
        {t.skills.groups.map((g, i) => (
          <li key={g.name} className="skill-card reveal-on-view" style={{ ["--d" as string]: `${i * 70}ms` }}>
            <h3>{g.name}</h3>
            <ul>
              {g.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
