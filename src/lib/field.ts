// Shared "liquid" physics: a grid of damped springs. The pointer injects velocity (drag + vortex + push),
// neighbours share velocity so ripples travel, and every cell eases back home. Units are CSS px.

export class Field {
  cols = 0; rows = 0; cw = 1; ch = 1;
  ox = new Float32Array(0); oy = this.ox; vx = this.ox; vy = this.ox;
  energy = 0;

  resize(width: number, height: number, cw: number, ch: number) {
    this.cw = cw; this.ch = ch;
    this.cols = Math.max(1, Math.ceil(width / cw)); this.rows = Math.max(1, Math.ceil(height / ch));
    const n = this.cols * this.rows;
    this.ox = new Float32Array(n); this.oy = new Float32Array(n); this.vx = new Float32Array(n); this.vy = new Float32Array(n);
  }

  /** Stir around (x, y) with pointer velocity (pvx, pvy), all in px. `radius` in px. */
  inject(x: number, y: number, pvx: number, pvy: number, radius: number, gain = 1) {
    const { cols, rows, cw, ch } = this;
    const speed = Math.min(60, Math.hypot(pvx, pvy));
    if (speed < 0.2) return;
    const c0 = Math.max(0, Math.floor((x - radius) / cw)), c1 = Math.min(cols - 1, Math.ceil((x + radius) / cw));
    const r0 = Math.max(0, Math.floor((y - radius) / ch)), r1 = Math.min(rows - 1, Math.ceil((y + radius) / ch));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const dx = (c + 0.5) * cw - x, dy = (r + 0.5) * ch - y, d = Math.hypot(dx, dy);
      if (d >= radius || d < 0.01) continue;
      const f = (1 - d / radius) ** 2 * gain, i = r * cols + c;
      // drag along the stroke, swirl perpendicular to it, and a little outward push
      this.vx[i] += (pvx * 0.16 + (-dy / d) * speed * 0.05 + (dx / d) * speed * 0.04) * f;
      this.vy[i] += (pvy * 0.16 + (dx / d) * speed * 0.05 + (dy / d) * speed * 0.04) * f;
    }
  }

  /**
   * Advance by dt (in 60fps frames). Returns true while anything is still moving.
   * Tuned near critical damping (zeta = damping / (2 * sqrt(stiffness)) ~ 0.9): a wake glides home once, no wobble.
   */
  step(dt: number, stiffness = 0.012, damping = 0.2, couple = 0.22) {
    const { cols, rows, ox, oy, vx, vy } = this;
    const k = stiffness * dt, damp = Math.pow(1 - damping, dt);
    let e = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const l = c > 0 ? i - 1 : i, rr = c < cols - 1 ? i + 1 : i, u = r > 0 ? i - cols : i, d = r < rows - 1 ? i + cols : i;
      vx[i] = (vx[i] + ((vx[l] + vx[rr] + vx[u] + vx[d]) * 0.25 - vx[i]) * couple - ox[i] * k) * damp;
      vy[i] = (vy[i] + ((vy[l] + vy[rr] + vy[u] + vy[d]) * 0.25 - vy[i]) * couple - oy[i] * k) * damp;
      ox[i] += vx[i] * dt; oy[i] += vy[i] * dt;
      e += Math.abs(ox[i]) + Math.abs(oy[i]);
    }
    this.energy = e;
    return e > 0.05 * cols * rows * 0.01 + 0.5;
  }

  at(c: number, r: number) {
    const i = Math.min(this.rows - 1, Math.max(0, r)) * this.cols + Math.min(this.cols - 1, Math.max(0, c));
    return i;
  }
}

/** Pointer position relative to an element, with smoothed velocity. Call `sample()` once per frame. */
export function trackPointer(el: () => HTMLElement | null) {
  const p = { x: -1e4, y: -1e4, vx: 0, vy: 0, inside: false, lx: -1e4, ly: -1e4, cx: -1e4, cy: -1e4 };
  const onMove = (e: PointerEvent) => { p.cx = e.clientX; p.cy = e.clientY; };
  window.addEventListener("pointermove", onMove, { passive: true });
  return {
    p,
    sample() {
      const node = el();
      if (!node) return p;
      const r = node.getBoundingClientRect();
      const x = p.cx - r.left, y = p.cy - r.top;
      const inside = x > -60 && y > -60 && x < r.width + 60 && y < r.height + 60;
      // Velocity from client coords, so scrolling under a still cursor doesn't read as a stroke.
      if (p.lx < -9e3) { p.lx = p.cx; p.ly = p.cy; }
      p.vx += (p.cx - p.lx - p.vx) * 0.25; p.vy += (p.cy - p.ly - p.vy) * 0.25; // low-pass the stroke so the wake has no jitter
      p.lx = p.cx; p.ly = p.cy; p.x = x; p.y = y; p.inside = inside;
      return p;
    },
    dispose: () => window.removeEventListener("pointermove", onMove),
  };
}
