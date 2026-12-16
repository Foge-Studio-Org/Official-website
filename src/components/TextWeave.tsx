"use client";

import { useEffect, useRef } from "react";

const ROW = 7; // px between weave lines (deck: 5pt text on ~7pt leading)
const WORD = "FOGESTUDIO";

// The page canvas, woven from micro "fogestudio" text. One fixed layer blended with `difference`, so the same
// lime strokes read as faint lime on Void and as faint ink on the Volt Labs band. Rows scroll with the page.
// It is a static texture: the cursor effect across the site is AsciiField's.
export function TextWeave() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let W = 0, H = 0, dpr = 1, raf = 0, queued = false;
    let rows: HTMLCanvasElement[] = []; // 10 pre-rendered phases of one line

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      const font = `500 5.4px ${getComputedStyle(document.body).fontFamily}`;
      ctx.font = font;
      const n = Math.ceil(W / ctx.measureText(WORD).width) + 2;
      rows = Array.from({ length: 10 }, (_, k) => {
        const c = document.createElement("canvas");
        c.width = Math.round(W * dpr); c.height = Math.round(ROW * dpr);
        const g = c.getContext("2d")!;
        g.scale(dpr, dpr); g.font = font; g.fillStyle = "#C1FF72"; g.textBaseline = "middle";
        g.fillText(WORD.slice(k) + WORD.repeat(n), 0, ROW / 2);
        return c;
      });
    };

    const draw = () => {
      queued = false;
      const sy = window.scrollY;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 0.075;
      const first = Math.floor(sy / ROW), off = -(sy - first * ROW);
      for (let r = 0; r * ROW + off < H + ROW; r++) {
        const src = rows[(((first + r) * 3) % 10 + 10) % 10];
        ctx.drawImage(src, 0, 0, src.width, src.height, 0, r * ROW + off, W, ROW);
      }
    };

    // Redraw only when the page scrolls or resizes, at most once a frame.
    const request = () => { if (!queued) { queued = true; raf = requestAnimationFrame(draw); } };
    const onResize = () => { build(); request(); };
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", onResize);
    document.fonts.ready.then(() => { build(); request(); });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-40 h-full w-full mix-blend-difference" />;
}
