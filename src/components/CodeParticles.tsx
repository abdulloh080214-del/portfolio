"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { CODE_COLORS, CODE_FILES, colorize } from "@/lib/code";
import Scramble from "./Scramble";

/*
 * A rectangle drawn entirely in glowing particles, with code being written
 * inside it. Loose particles drift inside the frame; as the code is "typed"
 * they gather into letters in syntax colours. When a file is done the letters
 * dissolve back into dust and the next file starts. It never stops.
 */

const FONT_PX = 22;
const LINE_PX = 34;
const STEP = 2; // sampling grid in px
const SCALE = 0.0105; // px → world units
const DUST = 2600; // extra loose particles inside the rectangle
const PAD = 0.42; // world units between the code and the frame
const HEADER = 0.44; // top strip of the frame (three dots + divider)

const VERT = /* glsl */ `
uniform float uTime;
uniform float uCount;
uniform float uOut;
uniform float uSize;
uniform float uPR;
uniform vec2 uMouse;
uniform float uMouseAmt;
uniform float uAspect;
uniform float uDraw;
attribute float aKind; // 0 = loose dust, 1..2 = frame (1 + position along the outline)
attribute vec3 aTarget;
attribute float aChar;
attribute vec3 aColor;
attribute vec3 aRand;
varying vec3 vColor;
varying float vAlpha;


void main() {
  float isFrame = step(0.5, aKind);
  vec3 home = position;
  float drift = mix(0.06, 0.005, isFrame);
  home += drift * vec3(sin(uTime * 0.7 + aRand.y * 40.0), cos(uTime * 0.6 + aRand.z * 40.0), sin(uTime * 0.5 + aRand.x * 40.0));

  // how far this particle is on its way into its letter
  float f = clamp((uCount - aChar) / 12.0 - aRand.y * 0.35, 0.0, 1.0);
  f *= 1.0 - clamp(uOut * 1.7 - aRand.z * 0.7, 0.0, 1.0);
  float e = f * f * (3.0 - 2.0 * f);
  float arc = sin(e * 3.14159);

  vec3 p = mix(home, aTarget, e);
  p.z += arc * (0.9 + aRand.x * 0.8);
  p += (aRand - 0.5) * arc * 0.5;
  // settled letters shimmer very slightly
  p.xy += e * 0.006 * vec2(sin(uTime * 3.0 + aRand.x * 30.0), cos(uTime * 2.6 + aRand.y * 30.0));

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;
  vec2 dm = (ndc - uMouse) * vec2(uAspect, 1.0);
  float push = smoothstep(0.3, 0.0, length(dm)) * uMouseAmt;
  mv.xy += normalize(dm + 1e-5) * push * 0.35;
  gl_Position = projectionMatrix * mv;

  float base = mix(uSize * (0.45 + aRand.y * 0.8), uSize * 1.25, isFrame);
  float size = mix(base, uSize * 1.35, e);
  gl_PointSize = size * uPR * (6.0 / -mv.z);

  vec3 cyan = vec3(0.30, 0.79, 0.94);
  vec3 violet = vec3(0.48, 0.36, 1.0);
  vec3 pink = vec3(1.0, 0.31, 0.85);
  float k = clamp(home.x * 0.16 + home.y * 0.12 + 0.5 + (aRand.z - 0.5) * 0.25, 0.0, 1.0);
  vec3 sphereCol = k < 0.5 ? mix(cyan, violet, k * 2.0) : mix(violet, pink, (k - 0.5) * 2.0);
  vColor = mix(sphereCol * (1.0 + isFrame * 0.5), aColor * 1.7, e) + push * 0.5 + arc * 0.45;
  // the frame traces itself on load
  float drawn = isFrame > 0.5 ? smoothstep(aKind - 1.03, aKind - 1.0, uDraw) : 1.0;
  vAlpha = mix(mix(0.2 + aRand.x * 0.3, 0.95, isFrame), 1.0, e) * drawn;
}
`;

const FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
uniform float uFade;
void main() {
  float r = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, r);
  gl_FragColor = vec4(vColor, pow(a, 1.5) * vAlpha * uFade);
}
`;

type Sampled = {
  targets: Float32Array; // xyz per point
  chars: Float32Array; // char index per point
  colors: Float32Array; // rgb per point
  count: number;
  caret: { x: number; y: number }[]; // caret position after each char
  width: number;
  height: number;
};

function sampleFile(code: string, glyphCache: Map<string, [number, number][]>, cw: number): Sampled {
  const lines = code.split("\n");
  const cols = Math.max(...lines.map((l) => l.length));
  const width = cols * cw;
  const height = lines.length * LINE_PX;
  const classes = colorize(code);
  const pts: number[] = [];
  const chars: number[] = [];
  const cols3: number[] = [];
  const caret: { x: number; y: number }[] = [];
  let line = 0,
    col = 0;
  const toWorld = (px: number, py: number) => [px * SCALE - (width * SCALE) / 2, -(py * SCALE) + (height * SCALE) / 2];

  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (ch === "\n") {
      line++;
      col = 0;
    } else {
      const g = glyphCache.get(ch);
      const [r, gg, b] = CODE_COLORS[classes[i]] ?? CODE_COLORS.plain;
      if (g) {
        for (const [gx, gy] of g) {
          const [x, y] = toWorld(col * cw + gx, line * LINE_PX + gy);
          pts.push(x, y, 0);
          chars.push(i);
          cols3.push(r, gg, b);
        }
      }
      col++;
    }
    const [cx, cy] = toWorld(col * cw + 2, line * LINE_PX + LINE_PX * 0.5);
    caret.push({ x: cx, y: cy });
  }
  return {
    targets: new Float32Array(pts),
    chars: new Float32Array(chars),
    colors: new Float32Array(cols3),
    count: chars.length,
    caret,
    width: width * SCALE,
    height: height * SCALE,
  };
}

function buildGlyphs(code: string[], font: string) {
  const cache = new Map<string, [number, number][]>();
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.font = font;
  const cw = Math.ceil(ctx.measureText("M").width);
  c.width = cw + 4;
  c.height = LINE_PX;
  for (const ch of new Set(code.join(""))) {
    if (ch === " " || ch === "\n") continue;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.font = font;
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.fillText(ch, 0, LINE_PX / 2);
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    const pts: [number, number][] = [];
    for (let y = 0; y < c.height; y += STEP)
      for (let x = 0; x < c.width; x += STEP) if (data[(y * c.width + x) * 4 + 3] > 120) pts.push([x, y]);
    cache.set(ch, pts);
  }
  return { cache, cw };
}

export default function CodeParticles() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fileIdx, setFileIdx] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = wrap.current;
    if (!canvas || !host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
    } catch {
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const font = `600 ${FONT_PX}px ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace`;
    const { cache, cw } = buildGlyphs(
      CODE_FILES.map((f) => f.code),
      font,
    );
    const files = CODE_FILES.map((f) => sampleFile(f.code, cache, cw));
    const maxPts = Math.max(...files.map((f) => f.count));
    const textW = Math.max(...files.map((f) => f.width));
    const textH = Math.max(...files.map((f) => f.height));
    const W = textW + PAD * 2;
    const H = textH + PAD * 2 + HEADER;
    const TEXT_DY = -HEADER / 2; // code sits below the header strip
    const top = H / 2, left = -W / 2;

    // frame: outline, header divider and three dots, all made of particles
    const outline: { x: number; y: number; t: number }[] = [];
    const perim = 2 * (W + H);
    const DENS = 340; // particles per world unit of line
    const edge = (x0: number, y0: number, x1: number, y1: number, t0: number, t1: number, dens = DENS) => {
      const len = Math.hypot(x1 - x0, y1 - y0);
      const n = Math.round(len * dens);
      for (let i = 0; i < n; i++) {
        const u = Math.random();
        outline.push({
          x: x0 + (x1 - x0) * u + (Math.random() - 0.5) * 0.022,
          y: y0 + (y1 - y0) * u + (Math.random() - 0.5) * 0.022,
          t: t0 + (t1 - t0) * u,
        });
      }
    };
    // trace clockwise from the top-left corner
    edge(left, top, left + W, top, 0, W / perim);
    edge(left + W, top, left + W, top - H, W / perim, (W + H) / perim);
    edge(left + W, top - H, left, top - H, (W + H) / perim, (2 * W + H) / perim);
    edge(left, top - H, left, top, (2 * W + H) / perim, 1);
    edge(left, top - HEADER, left + W, top - HEADER, 0.1, 0.6, DENS * 0.45);
    for (let d = 0; d < 3; d++) {
      const cx = left + 0.26 + d * 0.2, cy = top - HEADER / 2;
      for (let i = 0; i < 70; i++) {
        const a = Math.random() * Math.PI * 2, r = 0.055 * Math.sqrt(Math.random());
        outline.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, t: 0.02 + d * 0.03 });
      }
    }

    const LOOSE = maxPts + DUST;
    const N = LOOSE + outline.length;
    const home = new Float32Array(N * 3);
    const rand = new Float32Array(N * 3);
    const kind = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      if (i < LOOSE) {
        // loose dust floating inside the frame, below the header
        home[i * 3] = left + 0.08 + Math.random() * (W - 0.16);
        home[i * 3 + 1] = top - HEADER - 0.06 - Math.random() * (H - HEADER - 0.12);
        home[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
        kind[i] = 0;
      } else {
        const f = outline[i - LOOSE];
        home[i * 3] = f.x;
        home[i * 3 + 1] = f.y;
        home[i * 3 + 2] = 0;
        kind[i] = 1 + f.t;
      }
      rand[i * 3] = Math.random();
      rand[i * 3 + 1] = Math.random();
      rand[i * 3 + 2] = Math.random();
    }
    // a random dust → letter mapping, so letters gather dots from all over the frame
    const order = Array.from({ length: LOOSE }, (_, i) => i);
    for (let i = LOOSE - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(home, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(rand, 3));
    geo.setAttribute("aKind", new THREE.BufferAttribute(kind, 1));
    const aTarget = new THREE.BufferAttribute(new Float32Array(N * 3), 3);
    const aChar = new THREE.BufferAttribute(new Float32Array(N), 1);
    const aColor = new THREE.BufferAttribute(new Float32Array(N * 3), 3);
    geo.setAttribute("aTarget", aTarget);
    geo.setAttribute("aChar", aChar);
    geo.setAttribute("aColor", aColor);

    const loadFile = (fi: number) => {
      const f = files[fi];
      (aChar.array as Float32Array).fill(1e9);
      for (let k = 0; k < f.count; k++) {
        const i = order[k];
        aTarget.array[i * 3] = f.targets[k * 3];
        aTarget.array[i * 3 + 1] = f.targets[k * 3 + 1] + TEXT_DY;
        aTarget.array[i * 3 + 2] = 0;
        aChar.array[i] = f.chars[k];
        aColor.array[i * 3] = f.colors[k * 3];
        aColor.array[i * 3 + 1] = f.colors[k * 3 + 1];
        aColor.array[i * 3 + 2] = f.colors[k * 3 + 2];
      }
      aTarget.needsUpdate = aChar.needsUpdate = aColor.needsUpdate = true;
    };

    const uniforms = {
      uTime: { value: 0 },
      uCount: { value: 0 },
      uOut: { value: 0 },
      uSize: { value: 3.2 },
      uPR: { value: 1 },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uMouseAmt: { value: 0 },
      uAspect: { value: 1 },
      uFade: { value: 0 },
      uDraw: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;

    // blinking caret made of a short column of dots
    const CARET = 26;
    const caretGeo = new THREE.BufferGeometry();
    const cp = new Float32Array(CARET * 3);
    for (let i = 0; i < CARET; i++) {
      cp[i * 3] = (Math.random() - 0.5) * 0.02;
      cp[i * 3 + 1] = (i / (CARET - 1) - 0.5) * LINE_PX * SCALE * 0.8;
    }
    caretGeo.setAttribute("position", new THREE.BufferAttribute(cp, 3));
    const caretMat = new THREE.PointsMaterial({
      color: new THREE.Color(0.3, 0.85, 1),
      size: 4,
      sizeAttenuation: false,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const caret = new THREE.Points(caretGeo, caretMat);
    caret.frustumCulled = false;

    const group = new THREE.Group();
    group.add(points, caret);
    const scene = new THREE.Scene();
    scene.add(group);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

    const resize = () => {
      const w = host.clientWidth,
        h = host.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      // fit the code block (and the sphere) inside the canvas
      const dW = (W * 1.06) / (2 * tan * camera.aspect);
      const dH = (H * 1.06) / (2 * tan);
      camera.position.set(0, 0, Math.max(dW, dH) + 0.6);
      camera.updateProjectionMatrix();
      uniforms.uPR.value = dpr;
      uniforms.uAspect.value = w / h;
      uniforms.uSize.value = Math.max(2.4, Math.min(4, w / 220));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const mouse = { x: 9, y: 9, tx: 9, ty: 9, amt: 0, rx: 0, ry: 0 };
    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      mouse.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.ty = -((e.clientY - r.top) / r.height) * 2 + 1;
      if (mouse.x > 8) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
      mouse.amt = Math.abs(mouse.tx) < 1.3 && Math.abs(mouse.ty) < 1.3 ? 1 : 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // typing state machine: type → hold → dissolve → next file
    let fi = 0;
    loadFile(0);
    let typed = 0; // chars typed (integer)
    let phase: "type" | "hold" | "out" = "type";
    let nextAt = performance.now() + 900;
    let outStart = 0;
    let countSmooth = 0;

    const advanceTyping = (now: number) => {
      const code = CODE_FILES[fi].code;
      if (phase === "type" && now >= nextAt) {
        const ch = code[typed];
        typed++;
        if (ch === "\n") while (code[typed] === " ") typed++; // auto-indent
        if (typed >= code.length) {
          typed = code.length;
          phase = "hold";
          nextAt = now + 2600;
        } else {
          const base = ch === "\n" ? 120 : /[{(;,]/.test(ch) ? 80 : 26;
          nextAt = now + base + Math.random() * 40 + (Math.random() < 0.02 ? 380 : 0);
        }
      } else if (phase === "hold" && now >= nextAt) {
        phase = "out";
        outStart = now;
      } else if (phase === "out") {
        const p = (now - outStart) / 1400;
        uniforms.uOut.value = Math.min(1, p);
        if (p >= 1.15) {
          fi = (fi + 1) % CODE_FILES.length;
          loadFile(fi);
          setFileIdx(fi);
          typed = 0;
          countSmooth = 0;
          uniforms.uOut.value = 0;
          phase = "type";
          nextAt = now + 500;
        }
      }
    };

    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(host);

    const clock = new THREE.Clock();
    let raf = 0;
    const frame = () => {
      raf = 0;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const now = performance.now();

      if (reduced) {
        typed = CODE_FILES[0].code.length;
        countSmooth = typed + 20;
      } else {
        advanceTyping(now);
        countSmooth += (typed - countSmooth) * (1 - Math.pow(0.0001, dt));
      }

      mouse.x += (mouse.tx - mouse.x) * (1 - Math.pow(0.001, dt));
      mouse.y += (mouse.ty - mouse.y) * (1 - Math.pow(0.001, dt));
      mouse.amt *= Math.pow(0.4, dt);
      const px = mouse.x > 8 ? 0 : Math.max(-1, Math.min(1, mouse.x));
      const py = mouse.y > 8 ? 0 : Math.max(-1, Math.min(1, mouse.y));
      mouse.rx += (py * -0.12 - mouse.rx) * (1 - Math.pow(0.05, dt));
      mouse.ry += (px * 0.22 - mouse.ry) * (1 - Math.pow(0.05, dt));
      group.rotation.set(mouse.rx + 0.04, mouse.ry - 0.12, 0);

      uniforms.uTime.value = reduced ? 0 : t;
      uniforms.uCount.value = countSmooth;
      uniforms.uMouse.value.set(mouse.x, mouse.y);
      uniforms.uMouseAmt.value = reduced ? 0 : Math.min(1, mouse.amt);
      uniforms.uFade.value = Math.min(1, uniforms.uFade.value + dt * 0.8);
      uniforms.uDraw.value = reduced ? 1.1 : Math.min(1.1, uniforms.uDraw.value + dt * 0.75);

      const f = files[fi];
      const c = f.caret[Math.max(0, Math.min(f.caret.length - 1, typed - 1))];
      caret.position.set(typed === 0 ? f.caret[0].x - cw * SCALE : c.x, c.y + TEXT_DY, 0.05);
      caretMat.opacity = phase === "out" ? 0 : (Math.sin(t * 7) > -0.2 ? 0.95 : 0.1) * uniforms.uFade.value;

      renderer.render(scene, camera);
      if (visible) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      geo.dispose();
      mat.dispose();
      caretGeo.dispose();
      caretMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="codefx" ref={wrap} aria-hidden="true">
      <canvas ref={canvasRef} className="codefx__canvas" />
      <span className="codefx__file">
        <i />
        <Scramble text={CODE_FILES[fileIdx].name} />
      </span>
    </div>
  );
}
