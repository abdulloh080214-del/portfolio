# Abdulloh G’ofurjonov — Portfolio

Personal portfolio of a frontend developer (React · Next.js · TypeScript), built with Next.js and Three.js.

- **Hero:** code written purely in particles: dots streak in from nowhere and settle into syntax-coloured letters, then burst apart and the next file is typed. It never stops.
- **3D background:** 20k particles morph between shapes as you scroll (torus knot → wave map → spiral galaxy → sphere). Move the mouse to push them; click to send a shockwave.
- **Ustamiz demo:** an interactive phone mock-up of the Ustamiz marketplace (post a job → nearby pros respond in ~2 minutes), with its own uz/ru/en switch.
- **Motion:** preloader, smooth scroll (Lenis), word-by-word reveals, scramble text, rubber-band letters, velocity marquee, spotlight cards, custom cursor and magnetic buttons. `prefers-reduced-motion` is respected.
- **Languages:** Uzbek, Russian and English.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Where things live

- `src/lib/content.ts` — all copy in uz / ru / en
- `src/lib/code.ts` — the code the hero writes
- `src/components/CodeParticles.tsx` — particles that write code
- `src/components/Scene3D.tsx` — scroll-driven particle background
- `src/components/UstamizDemo.tsx` — interactive Ustamiz demo
