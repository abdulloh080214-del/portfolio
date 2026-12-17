"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/*
 * One particle cloud lives behind the whole page.
 * Each section names a shape with data-shape="n"; as you scroll, every
 * particle travels from its spot in one shape to its spot in the next
 * (sphere → torus knot → map-like wave → spiral galaxy → wide sphere).
 * The cursor pushes particles aside and tilts the cloud.
 */

const VERT = /* glsl */ `
uniform float uTime;
uniform float uMorph;
uniform float uSize;
uniform float uPixelRatio;
uniform vec2 uMouse;
uniform float uMouseAmt;
uniform float uAspect;
uniform vec2 uShockPos;
uniform float uShockAge;
attribute vec3 aKnot;
attribute vec3 aWave;
attribute vec3 aGalaxy;
attribute vec3 aRand;
varying vec3 vColor;
varying float vAlpha;

vec3 hueShift(vec3 c, float a) {
  const vec3 k = vec3(0.57735);
  float ca = cos(a);
  return c * ca + cross(k, c) * sin(a) + k * dot(k, c) * (1.0 - ca);
}

vec3 shape(float i) {
  if (i < 0.5) return position;
  if (i < 1.5) return aKnot;
  if (i < 2.5) return aWave;
  if (i < 3.5) return aGalaxy;
  return position * 1.45;
}

void main() {
  float a = floor(uMorph);
  float f = uMorph - a;
  // each particle leaves a little earlier or later: the morph looks like a flock, not a tween
  float d = clamp((f - aRand.x * 0.4) / 0.6, 0.0, 1.0);
  d = d * d * (3.0 - 2.0 * d);
  vec3 p = mix(shape(a), shape(min(a + 1.0, 4.0)), d);

  // particles scatter mid-flight
  float mid = sin(d * 3.14159);
  p += (aRand - 0.5) * mid * 1.6;

  // breathing
  float t = uTime;
  p += 0.05 * vec3(
    sin(t * 0.9 + aRand.y * 40.0),
    cos(t * 0.8 + aRand.z * 40.0),
    sin(t * 0.7 + aRand.x * 40.0));

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;

  // cursor pushes particles away in screen space
  vec2 ndc = clip.xy / clip.w;
  vec2 dm = (ndc - uMouse) * vec2(uAspect, 1.0);
  float md = length(dm);
  float push = smoothstep(0.38, 0.0, md) * uMouseAmt;
  mv.xy += normalize(dm + 1e-5) * push * 0.55;

  // click shockwave: a ring that races outward from the click point
  vec2 ds = (ndc - uShockPos) * vec2(uAspect, 1.0);
  float sd = length(ds);
  float ring = uShockAge * 1.9;
  float shock = exp(-pow((sd - ring) * 5.5, 2.0)) * exp(-uShockAge * 1.6) * step(0.0, uShockAge);
  mv.xy += normalize(ds + 1e-5) * shock * 0.9;
  mv.z += shock * 0.8;
  gl_Position = projectionMatrix * mv;

  float size = uSize * (0.45 + aRand.y * 0.9);
  gl_PointSize = size * uPixelRatio * (6.5 / -mv.z);

  // cyan → violet → pink across the cloud
  vec3 cyan = vec3(0.30, 0.79, 0.94);
  vec3 violet = vec3(0.48, 0.36, 1.0);
  vec3 pink = vec3(1.0, 0.31, 0.85);
  float k = clamp(p.x * 0.16 + p.y * 0.12 + 0.5 + (aRand.z - 0.5) * 0.35, 0.0, 1.0);
  vec3 c = k < 0.5 ? mix(cyan, violet, k * 2.0) : mix(violet, pink, (k - 0.5) * 2.0);
  // every section tints the cloud a little differently
  c = hueShift(c, sin(uMorph * 1.1) * 0.55);
  vColor = c + push * 0.6 + shock * 1.2;
  vAlpha = 0.7 + aRand.x * 0.5;
}
`;

const FRAG = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float r = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, r);
  a *= a;
  gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
}
`;

// per-shape placement of the whole cloud: x, y, scale, tilt, opacity
type Pose = { x: number; y: number; s: number; tilt: number; o: number };
const POSES_WIDE: Pose[] = [
  { x: 2.1, y: 0.1, s: 1.0, tilt: 0.0, o: 0.0 }, // hero: the code editor takes the stage
  { x: 0.0, y: 0.0, s: 1.05, tilt: 0.2, o: 0.5 },
  { x: -1.8, y: -0.6, s: 1.0, tilt: 0.9, o: 0.75 },
  { x: 1.6, y: 0.0, s: 1.0, tilt: 1.05, o: 0.7 },
  { x: 0.0, y: 0.2, s: 1.0, tilt: 0.0, o: 0.65 },
];
const POSES_NARROW: Pose[] = [
  { x: 0.0, y: 1.2, s: 0.72, tilt: 0.0, o: 0.0 },
  { x: 0.0, y: 0.0, s: 0.75, tilt: 0.2, o: 0.4 },
  { x: 0.0, y: -0.8, s: 0.65, tilt: 0.9, o: 0.55 },
  { x: 0.0, y: 0.0, s: 0.7, tilt: 1.05, o: 0.55 },
  { x: 0.0, y: 0.6, s: 0.7, tilt: 0.0, o: 0.5 },
];

function buildShapes(n: number) {
  const sphere = new Float32Array(n * 3);
  const knot = new Float32Array(n * 3);
  const wave = new Float32Array(n * 3);
  const galaxy = new Float32Array(n * 3);
  const rand = new Float32Array(n * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < n; i++) {
    const i3 = i * 3;
    rand[i3] = Math.random();
    rand[i3 + 1] = Math.random();
    rand[i3 + 2] = Math.random();

    // fibonacci sphere with a soft shell
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const R = 2.05 + (Math.random() - 0.5) * 0.12;
    sphere[i3] = Math.cos(th) * r * R;
    sphere[i3 + 1] = y * R;
    sphere[i3 + 2] = Math.sin(th) * r * R;

    // torus knot (2,3)
    const u = (i / n) * Math.PI * 2 * 1;
    const p = 2, q = 3;
    const kr = 1.25 + 0.5 * Math.cos(q * u);
    const cx = kr * Math.cos(p * u);
    const cy = kr * Math.sin(p * u);
    const cz = 0.5 * Math.sin(q * u);
    const a = Math.random() * Math.PI * 2;
    const tube = 0.28 * Math.sqrt(Math.random());
    knot[i3] = cx + Math.cos(a) * tube;
    knot[i3 + 1] = cy + Math.sin(a) * tube;
    knot[i3 + 2] = cz + Math.cos(a + 1.3) * tube;

    // wave plane, like a terrain / city map
    const gx = (Math.random() - 0.5) * 9;
    const gz = (Math.random() - 0.5) * 6;
    wave[i3] = gx;
    wave[i3 + 1] = Math.sin(gx * 1.1) * 0.25 + Math.cos(gz * 1.4 + gx * 0.4) * 0.22;
    wave[i3 + 2] = gz;

    // three-arm spiral galaxy
    const arm = i % 3;
    const dist = Math.pow(Math.random(), 1.6) * 3.6;
    const ang = arm * ((Math.PI * 2) / 3) + dist * 1.1;
    const spread = 0.35 * (1 - dist / 4.2) + 0.05;
    galaxy[i3] = Math.cos(ang) * dist + (Math.random() - 0.5) * spread * 2;
    galaxy[i3 + 1] = (Math.random() - 0.5) * 0.25 * (1.2 - dist / 3.6);
    galaxy[i3 + 2] = Math.sin(ang) * dist + (Math.random() - 0.5) * spread * 2;
  }
  return { sphere, knot, wave, galaxy, rand };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function Scene3D() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
    } catch {
      canvas.dataset.fallback = "true";
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const narrow = () => window.innerWidth < 820;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 7.5);

    const n = narrow() ? 9000 : 20000;
    const s = buildShapes(n);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(s.sphere, 3));
    geo.setAttribute("aKnot", new THREE.BufferAttribute(s.knot, 3));
    geo.setAttribute("aWave", new THREE.BufferAttribute(s.wave, 3));
    geo.setAttribute("aGalaxy", new THREE.BufferAttribute(s.galaxy, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(s.rand, 3));

    const uniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uSize: { value: narrow() ? 3.8 : 3.4 },
      uPixelRatio: { value: 1 },
      uMouse: { value: new THREE.Vector2(9, 9) },
      uMouseAmt: { value: 0 },
      uAspect: { value: 1 },
      uOpacity: { value: 0 },
      uShockPos: { value: new THREE.Vector2(0, 0) },
      uShockAge: { value: -1 },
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
    const group = new THREE.Group();
    group.add(points);
    scene.add(group);

    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uPixelRatio.value = dpr;
      uniforms.uAspect.value = w / h;
    };
    resize();
    window.addEventListener("resize", resize);

    // scroll → which shape
    let anchors: { y: number; i: number }[] = [];
    const measure = () => {
      anchors = Array.from(document.querySelectorAll<HTMLElement>("[data-shape]"))
        .map((el) => ({ y: el.getBoundingClientRect().top + window.scrollY, i: Number(el.dataset.shape) }))
        .sort((a, b) => a.y - b.y);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);

    const targetMorph = () => {
      const y = window.scrollY + window.innerHeight * 0.45;
      if (!anchors.length || y <= anchors[0].y + window.innerHeight * 0.45) return anchors[0]?.i ?? 0;
      for (let k = 0; k < anchors.length - 1; k++) {
        const a = anchors[k], b = anchors[k + 1];
        if (y < b.y) {
          // hold the shape for most of a section, then travel during the last 45%
          const t = (y - a.y) / (b.y - a.y);
          const travel = Math.min(1, Math.max(0, (t - 0.55) / 0.45));
          return lerp(a.i, b.i, travel);
        }
      }
      return anchors[anchors.length - 1].i;
    };

    const mouse = { x: 9, y: 9, tx: 9, ty: 9, amt: 0, px: 0, py: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
      if (mouse.x > 8) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
      mouse.amt = 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let shockAt = -10;
    const onDown = (e: PointerEvent) => {
      if (reduced) return;
      uniforms.uShockPos.value.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      shockAt = clock.elapsedTime;
    };
    window.addEventListener("pointerdown", onDown, { passive: true });

    let morph = targetMorph();
    const pose = { ...POSES_WIDE[0] };
    let raf = 0;
    let running = true;
    const clock = new THREE.Clock();
    let fadeIn = reduced ? 1 : 0;

    const frame = () => {
      raf = 0;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      morph = lerp(morph, targetMorph(), 1 - Math.pow(0.0015, dt));
      const poses = narrow() ? POSES_NARROW : POSES_WIDE;
      const lo = Math.floor(morph), hi = Math.min(lo + 1, 4), f = morph - lo;
      const P = poses[lo], Q = poses[hi];
      const k = 1 - Math.pow(0.02, dt);
      pose.x = lerp(pose.x, lerp(P.x, Q.x, f), k);
      pose.y = lerp(pose.y, lerp(P.y, Q.y, f), k);
      pose.s = lerp(pose.s, lerp(P.s, Q.s, f), k);
      pose.tilt = lerp(pose.tilt, lerp(P.tilt, Q.tilt, f), k);
      pose.o = lerp(pose.o, lerp(P.o, Q.o, f), k);

      mouse.x = lerp(mouse.x, mouse.tx, 1 - Math.pow(0.001, dt));
      mouse.y = lerp(mouse.y, mouse.ty, 1 - Math.pow(0.001, dt));
      mouse.amt *= Math.pow(0.35, dt);
      mouse.px = lerp(mouse.px, mouse.x > 8 ? 0 : mouse.x, 1 - Math.pow(0.05, dt));
      mouse.py = lerp(mouse.py, mouse.y > 8 ? 0 : mouse.y, 1 - Math.pow(0.05, dt));

      fadeIn = Math.min(1, fadeIn + dt * 0.6);

      group.position.set(pose.x, pose.y, 0);
      group.scale.setScalar(pose.s * (0.6 + 0.4 * easeOut(fadeIn)));
      group.rotation.x = pose.tilt + mouse.py * -0.25;
      group.rotation.y = (reduced ? 0 : t * 0.08) + mouse.px * 0.35;
      points.rotation.y = reduced ? 0 : t * 0.05;

      uniforms.uTime.value = reduced ? 0 : t;
      uniforms.uMorph.value = morph;
      uniforms.uMouse.value.set(mouse.x, mouse.y);
      uniforms.uMouseAmt.value = reduced ? 0 : Math.min(1, mouse.amt);
      uniforms.uOpacity.value = pose.o * easeOut(fadeIn);
      const age = t - shockAt;
      uniforms.uShockAge.value = age < 3 ? age : -1;

      renderer.render(scene, camera);
      if (running) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onVis = () => {
      running = !document.hidden;
      if (running && !raf) {
        clock.getDelta();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVis);
      ro.disconnect();
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}

function easeOut(x: number) {
  return 1 - Math.pow(1 - x, 3);
}
