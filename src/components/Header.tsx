"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { contact, LANGS } from "@/lib/content";
import Scramble from "./Scramble";
import ScrollProgress from "./ScrollProgress";

export default function Header() {
  const { t, lang, setLang } = useLang();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`header${scrolled ? " is-scrolled" : ""}`}>
      <ScrollProgress />
      <a href="#top" className="header__mark" aria-label="Abdulloh G’ofurjonov" data-magnetic>
        <span className="mark">AG</span>
      </a>
      <nav className="header__nav glass" aria-label="Main">
        <a href="#work"><Scramble text={t.nav.work} /></a>
        <a href="#skills"><Scramble text={t.nav.skills} /></a>
        <a href="#path"><Scramble text={t.nav.path} /></a>
        <a href="#contact"><Scramble text={t.nav.contact} /></a>
      </nav>
      <div className="header__right">
        <div className="lang glass" role="group" aria-label="Language">
          {LANGS.map((l) => (
            <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
          <span className="lang__pill" style={{ transform: `translateX(${LANGS.indexOf(lang) * 100}%)` }} aria-hidden="true" />
        </div>
        <a href={contact.cv} download className="btn btn--glass btn--small" data-magnetic>
          <Scramble text={t.nav.cv} />
        </a>
      </div>
    </header>
  );
}
