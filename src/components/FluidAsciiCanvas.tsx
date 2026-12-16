"use client";

import { useEffect, useRef } from "react";
import { Field, trackPointer } from "@/lib/field";
import { flow, prefersReduced } from "@/lib/motion";

export type MaskName = "bolt" | "globe" | "hand" | "knot" | "foge" | "method";

const STREAM = "fogestudio";

type Props = {
  /** Density mask from public/masks (generated from assets/logo by scripts/make-masks.py). */
  mask: MaskName;
  /** Character size in CSS px. */
  fontSize?: number;
  className?: string;
  label: string;
};

async function loadMask(name: MaskName) {
  const img = new Image();
  img.src = `/masks/${name}.png`;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, c.width, c.height).data;
  const a = new Float32Array(c.width * c.height);
  for (let i = 0; i < a.length; i++) a[i] = px[i * 4] / 255;
  return { w: c.width, h: c.height, a };
}

// A sculpture rendered as a continuous "fogestudio" stream whose density follows the mask. The pointer
// leaves a fluid wake (cells sample the mask from where the liquid pushed them, and the stream phase shifts),
// and scroll speed nudges the current. Ink colour comes from CSS `color`, so it inverts on the Labs band.
export function FluidAsciiCanvas({ mask, fontSize = 11, className = "", label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = prefersReduced();
    const field = new Field();
    const ptr = trackPointer(() => canvas);
    let m: Awaited<ReturnType<typeof loadMask>> | null = null;
    let W = 0, H = 0, cols = 0, rows = 0, cw = 0, ch = 0, raf = 0, visible = false, t = 0, color = "#C1FF72", fit = { x: 0, y: 0, s: 1 };
    const buckets: number[][] = [[], [], [], []];

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cw = fontSize * 0.6; ch = fontSize * 1.15;
      cols = Math.floor(W / cw); rows = Math.floor(H / ch);
      field.resize(cols * cw, rows * ch, cw, ch);
      ctx.font = `500 ${fontSize}px ${getComputedStyle(canvas).fontFamily}`;
      ctx.textBaseline = "top";
      color = getComputedStyle(canvas).color;
      if (m) { const s = Math.min(W / m.w, H / m.h); fit = { s, x: (W - m.w * s) / 2, y: (H - m.h * s) / 2 }; }
      draw();
    };

    const density = (x: number, y: number) => {
      if (!m) return 0;
      const u = Math.floor((x - fit.x) / fit.s), v = Math.floor((y - fit.y) / fit.s);
      return u < 0 || v < 0 || u >= m.w || v >= m.h ? 0 : m.a[v * m.w + u];
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      if (!m) return;
      const phase = Math.floor(t * 1.8);
      for (const b of buckets) b.length = 0;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const d = density((c + 0.5) * cw - field.ox[i] * 1.4, (r + 0.5) * ch - field.oy[i] * 1.4);
        if (d < 0.16) continue;
        buckets[d > 0.75 ? 3 : d > 0.5 ? 2 : d > 0.3 ? 1 : 0].push(i);
      }
      ctx.fillStyle = color;
      for (let b = 0; b < 4; b++) {
        ctx.globalAlpha = 0.34 + b * 0.22;
        for (const i of buckets[b]) {
          const r = (i / cols) | 0, c = i - r * cols;
          const wake = Math.floor(Math.hypot(field.ox[i], field.oy[i]) * 0.45);
          ctx.fillText(STREAM[(((c + r * 3 + phase + wake) % 10) + 10) % 10], c * cw, r * ch);
        }
      }
      ctx.globalAlpha = 1;
    };

    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(2, (now - last) / 16.67);
      last = now;
      t += dt / 60 + Math.abs(flow.velocity) * 0.0007;
      const p = ptr.sample();
      if (p.inside) field.inject(p.x, p.y, p.vx, p.vy, fontSize * 10, 2);
      field.step(dt);
      draw();
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const start = () => { if (!raf && !reduced && m) { last = performance.now(); raf = requestAnimationFrame(frame); } };

    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: "120px" });
    loadMask(mask).then((data) => { m = data; resize(); start(); }).catch(() => {});
    ro.observe(canvas); io.observe(canvas);

    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); ptr.dispose(); };
  }, [mask, fontSize]);

  return <canvas ref={ref} role="img" aria-label={label} className={`block h-full w-full font-mono text-ink ${className}`} />;
}
