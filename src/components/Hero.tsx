"use client";

import { useLang } from "@/lib/i18n";
import Scramble from "./Scramble";
import CodeParticles from "./CodeParticles";

// letters squash and bounce like rubber when the cursor touches them
const boing = (e: React.PointerEvent<HTMLSpanElement>) => {
  const el = e.currentTarget;
  if (el.classList.contains("is-boing") || !document.documentElement.classList.contains("is-loaded")) return;
  el.classList.add("is-boing");
  el.addEventListener("animationend", () => el.classList.remove("is-boing"), { once: true });
};

export default function Hero() {
  const { t } = useLang();
  const { first, last } = t.hero;

  return (
    <section className="hero" id="top" data-shape="0">
      <div className="hero__inner">
        <p className="hero__now reveal" style={{ ["--d" as string]: "0ms" }}>
          <span className="pulse-dot" aria-hidden="true" />
          <Scramble text={t.hero.now} />
        </p>

        <h1 className="hero__name" aria-label={`${first} ${last}`}>
          {[first, last].map((line, li) => (
            <span key={line} className="hero__line" aria-hidden="true">
              {[...line].map((ch, i) => (
                <span key={i} className="hero__ch" style={{ ["--i" as string]: i + li * 6 }} onPointerEnter={boing}>
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p className="hero__role reveal" style={{ ["--d" as string]: "500ms" }}>
          {t.hero.role}
        </p>

        <div className="hero__ctas reveal" style={{ ["--d" as string]: "650ms" }}>
          <a href="#work" className="btn btn--glow" data-magnetic>
            <span>{t.hero.ctaWork}</span>
          </a>
          <a href="#contact" className="btn btn--glass" data-magnetic>
            <span>{t.hero.ctaContact}</span>
          </a>
        </div>
      </div>

      <div className="hero__code reveal" style={{ ["--d" as string]: "300ms" }}>
        <CodeParticles />
      </div>

      <div className="hero__bottom reveal" style={{ ["--d" as string]: "900ms" }}>
        <span>{t.hero.place}</span>
        <a href="#about" className="hero__scroll">
          <span className="hero__mouse" aria-hidden="true">
            <span />
          </span>
          {t.hero.scroll}
        </a>
<span>React · Next.js · TypeScript</span>
      </div>
    </section>
  );
}
