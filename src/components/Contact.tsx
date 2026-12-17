"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { contact } from "@/lib/content";
import SplitReveal from "./SplitReveal";

export default function Contact() {
  const { t } = useLang();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  };

  const links = [
    { label: "Telegram", value: contact.telegram, href: contact.telegramHref },
    { label: "GitHub", value: "abdulloh080214-del", href: contact.github },
    { label: "LinkedIn", value: "Abdulloh G’ofurjonov", href: contact.linkedin },
    { label: t.contact.phone, value: contact.phone, href: contact.phoneHref },
  ];

  return (
    <section className="contact" id="contact" data-shape="4">
      <SplitReveal text={t.contact.title} className="contact__title" />
      <p className="contact__sub reveal-on-view">{t.contact.sub}</p>

      <div className="contact__mail reveal-on-view">
        <a href={`mailto:${contact.email}`} className="contact__email">
          {contact.email}
        </a>
        <button className={`btn btn--glass btn--small${copied ? " is-done" : ""}`} onClick={copy} aria-live="polite">
          <span>{copied ? t.contact.copied : t.contact.copy}</span>
        </button>
      </div>

      <ul className="contact__links">
        {links.map((l, i) => (
          <li key={l.label} className="reveal-on-view" style={{ ["--d" as string]: `${i * 80}ms` }}>
            <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="glass">
              <span>{l.label}</span>
              <b>{l.value}</b>
              <svg className="contact__arrow" width="16" height="16" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M4 10 L10 4 M5 4 H10 V9" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </a>
          </li>
        ))}
      </ul>

      <footer className="footer">
        <span>© 2026 Abdulloh G’ofurjonov. {t.footer.made}.</span>
        <span className="footer__note">{t.footer.pattern}</span>
        <a href="#top">{t.footer.top}</a>
      </footer>
    </section>
  );
}
