"use client";

import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { useClock, useInView } from "@/lib/motion";

type DL = "uz" | "ru" | "en";

const T: Record<DL, {
  q: string; chips: string[]; job: string; post: string; viewing: string;
  responded: string; found: string; you: string; km: string; fee: string; trade: string;
}> = {
  uz: {
    q: "Qanday usta kerak?", chips: ["Elektrik", "Santexnik", "Duradgor", "Konditsioner"],
    job: "Oshxonadagi rozetka ishlamayapti, bugun kelsa yaxshi", post: "E’lon joylash",
    viewing: "Yaqin atrofdagi ustalar ko’rmoqda", responded: "javob berdi", found: "Usta topildi",
    you: "Siz", km: "km", fee: "Komissiya 0%", trade: "Elektrik",
  },
  ru: {
    q: "Какой мастер нужен?", chips: ["Электрик", "Сантехник", "Плотник", "Кондиционер"],
    job: "На кухне не работает розетка, желательно сегодня", post: "Разместить заказ",
    viewing: "Мастера рядом смотрят заказ", responded: "откликнулся", found: "Мастер найден",
    you: "Вы", km: "км", fee: "Комиссия 0%", trade: "Электрик",
  },
  en: {
    q: "What do you need?", chips: ["Electrician", "Plumber", "Carpenter", "AC repair"],
    job: "Kitchen socket stopped working, today if possible", post: "Post job",
    viewing: "Nearby pros are viewing", responded: "responded", found: "Pro found",
    you: "You", km: "km", fee: "0% commission", trade: "Electrician",
  },
};

const MASTERS = [
  { name: "Jasur", dist: "0.8", rate: "4.9", at: 3.5, x: 72, y: 92 },
  { name: "Bekzod", dist: "1.4", rate: "4.8", at: 4.15, x: 206, y: 118 },
  { name: "Sardor", dist: "2.1", rate: "5.0", at: 4.85, x: 168, y: 228 },
];

const END = 7.6;
const MAP_AT = 2.9;
const FOUND_AT = 6.6;
const SHOWN_SECONDS = 112; // ~2 minutes, as on the real platform

export default function UstamizDemo({ labels }: { labels: { demo: string; replay: string } }) {
  const { lang } = useLang();
  // the phone has its own language switch; it follows the site language until touched
  const [pick, setPick] = useState<{ dl: DL; site: string } | null>(null);
  const dl: DL = pick && pick.site === lang ? pick.dl : lang;
  const setDl = (v: DL) => setPick({ dl: v, site: lang });

  const [ref, inView] = useInView<HTMLDivElement>(0.4);
  const [t, restart] = useClock(inView, END);
  const L = T[dl];

  const chipOn = t > 0.7;
  const typed = L.job.slice(0, Math.floor(Math.max(0, Math.min(1, (t - 0.9) / 1.3)) * L.job.length));
  const pressing = t > 2.4 && t < 2.75;
  const onMap = t >= MAP_AT;
  const found = t >= FOUND_AT;
  const secs = Math.round(Math.min(1, Math.max(0, (t - MAP_AT) / (FOUND_AT - MAP_AT))) * SHOWN_SECONDS);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;

  return (
    <div className="demo" ref={ref}>
      <div className="demo__bar">
        <span className="demo__label">
          <span className="pulse-dot" aria-hidden="true" />
          {labels.demo}
        </span>
        <button className="demo__replay" onClick={restart}>
          {labels.replay}
        </button>
      </div>

      <div className="phone" role="img" aria-label="Ustamiz">
        <div className="phone__screen">
          <div className="ua-bar">
            <span className="ua-logo">
              <span className="ua-logo__u">u</span>stamiz
            </span>
            <div className="ua-lang" role="group" aria-label="Demo language">
              {(["uz", "ru", "en"] as const).map((l) => (
                <button key={l} aria-pressed={dl === l} onClick={() => setDl(l)}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* step 1: post a job */}
          <div className={`ua-view ua-form${onMap ? " is-out" : ""}`}>
            <p className="ua-q">{L.q}</p>
            <div className="ua-chips">
              {L.chips.map((c, i) => (
                <span key={c} className={`ua-chip${i === 0 && chipOn ? " is-on" : ""}`}>
                  {c}
                </span>
              ))}
            </div>
            <div className="ua-field">
              {typed}
              <span className="caret" aria-hidden="true" />
            </div>
            <span className={`ua-post${pressing ? " is-press" : ""}${typed.length === L.job.length ? " is-live" : ""}`}>
              {L.post}
            </span>
          </div>

          {/* step 2: nearby pros respond */}
          <div className={`ua-view ua-mapview${onMap ? " is-in" : ""}`}>
            <div className="ua-map">
              <svg viewBox="0 0 260 270" aria-hidden="true">
                <path d="M-10 60 C 60 80, 120 30, 270 70" className="st" />
                <path d="M-10 150 C 80 140, 160 170, 270 150" className="st" />
                <path d="M-10 230 C 70 210, 150 250, 270 220" className="st" />
                <path d="M50 -10 C 40 90, 70 180, 40 280" className="st" />
                <path d="M120 -10 C 140 80, 110 190, 130 280" className="st" />
                <path d="M210 -10 C 190 90, 230 170, 200 280" className="st" />
                <path d="M-10 110 C 60 120, 90 200, 160 210 S 250 250, 280 260" className="river" />
                {onMap && (
                  <>
                    <circle cx="130" cy="160" r="10" className="ping" />
                    <circle cx="130" cy="160" r="10" className="ping ping--2" />
                  </>
                )}
                {MASTERS.map((m) =>
                  t >= m.at ? (
                    <g key={m.name} className="ua-m">
                      <line x1={m.x} y1={m.y} x2="130" y2="160" className="link" />
                      <circle cx={m.x} cy={m.y} r="7" className="m-dot" />
                    </g>
                  ) : null,
                )}
                <circle cx="130" cy="160" r="7" className="me" />
                <text x="130" y="185" textAnchor="middle" className="me-t">
                  {L.you}
                </text>
              </svg>
              <span className={`ua-timer${found ? " is-done" : ""}`}>{clock}</span>
            </div>
            <div className="ua-sheet">
              <p className="ua-status">
                {found ? L.found : L.viewing}
                {!found && <span className="dots" aria-hidden="true" />}
              </p>
              {MASTERS.map((m, i) =>
                t >= m.at + 0.15 ? (
                  <div key={m.name} className={`ua-card${found && i === 0 ? " is-picked" : ""}`}>
                    <span className="ua-ava">{m.name[0]}</span>
                    <span className="ua-who">
                      <b>{m.name}</b>
                      <small>
                        {L.trade}, {m.dist} {L.km}
                      </small>
                    </span>
                    <span className="ua-rate">★ {m.rate}</span>
                  </div>
                ) : null,
              )}
            </div>
            <div className={`ua-found${found ? " is-in" : ""}`}>
              <b>{L.found}</b>
              <span>
                {clock} · {L.fee}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
