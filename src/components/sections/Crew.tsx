"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CREW, EMAIL, type Division } from "@/content";
import { gsap, prefersReduced } from "@/lib/motion";
import { h2, slide } from "./styles";

const FILTERS = ["ALL", "DEV", "MARKETING", "OUTREACH", "RESEARCH"] as const;
type Filter = (typeof FILTERS)[number];
type Person = (typeof CREW)[number] & { id: number };

const MIN_CARDS = 26; // the ring repeats the roster until the panorama is full (one pass on phones)
const radius = (W: number) => (W < 640 ? W * 0.8 : Math.max(420, W * 0.56));
const DRIFT = 3.2; // deg per second of idle rotation

const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

// Slide 11: a panoramic ring seen from inside a cylinder. Far cards sit small at the back wall, side cards
// wrap large toward the viewer. It turns endlessly, can be dragged with inertia, and hovering a card opens it.
export function Crew() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [active, setActive] = useState<number | null>(null); // slot index of the hovered/focused card
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const on = () => setNarrow(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const pop = useRef<HTMLDivElement>(null);
  const popBody = useRef<HTMLDivElement>(null);
  const shown = useRef<Person | null>(null); // keeps the frame's content while it fades out
  const wasOpen = useRef(false);
  const leaveTimer = useRef(0);
  // Physics state lives in a ref so the rAF loop never re-renders React.
  const s = useRef({ rot: 0, vel: DRIFT / 60, drag: false, moved: 0, lastX: 0, looking: false, target: null as number | null });

  const people = useMemo<Person[]>(
    () => CREW.map((m, id) => ({ ...m, id })).filter((m) => filter === "ALL" || m.division === (filter as Division)),
    [filter],
  );
  const slots = useMemo(() => {
    const reps = narrow ? Math.max(1, Math.ceil(8 / people.length)) : Math.ceil(MIN_CARDS / people.length);
    return Array.from({ length: people.length * reps }, (_, k) => people[k % people.length]);
  }, [people, narrow]);

  // The render loop: place every card on the cylinder from the current rotation.
  useEffect(() => {
    const st = s.current;
    const reduced = prefersReduced();
    if (reduced) st.vel = 0; // no idle motion at all, only what the visitor drags
    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(3, (now - last) / 16.67);
      last = now;
      const el = stage.current;
      if (!el) return;
      const W = el.clientWidth, R = radius(W), step = 360 / slots.length;
      ring.current!.style.setProperty("--R", `${R}px`);
      el.style.perspective = `${R * 0.9}px`; // camera just inside the cylinder's front wall
      ring.current!.style.setProperty("--cw", `${Math.min(240, R * (step * Math.PI / 180) * (W < 640 ? 0.84 : 0.93))}px`); // a hairline gap, as in the reference
      if (st.target !== null) {
        // Turning to a keyboard-focused card: ease the shortest way round.
        const d = wrap(st.target - st.rot);
        st.rot += d * 0.1 * dt; st.vel = 0;
        if (Math.abs(d) < 0.05) st.target = null;
      } else if (!st.drag) {
        // Endless: the drift never stops, it only slows while someone is looking at a card.
        const drift = reduced ? 0 : (st.looking ? DRIFT * 0.15 : DRIFT) / 60;
        st.vel += (drift - st.vel) * 0.03 * dt; // drag inertia bleeds smoothly back into the drift
        st.rot += st.vel * dt;
      }
      st.rot %= 360;
      for (let k = 0; k < slots.length; k++) {
        const c = cards.current[k];
        if (!c) continue;
        const a = wrap(k * step + st.rot);
        const hide = Math.abs(a) > 96; // behind the camera; opacity (not visibility) keeps it focusable
        c.style.opacity = hide ? "0" : ""; c.style.pointerEvents = hide ? "none" : "";
        if (!hide) c.style.transform = `translate(-50%, -50%) rotateY(${a}deg) translateZ(calc(var(--R) * -1))`;
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [slots]);

  // Filtering swaps the roster: a short crossfade instead of a jump.
  useEffect(() => {
    setActive(null);
    if (prefersReduced() || !ring.current) return;
    const t = gsap.fromTo(ring.current, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.6, ease: "power3.out" });
    return () => { t.kill(); };
  }, [filter]);

  // Drag to turn (horizontal); vertical swipes still scroll the page on touch.
  const onPointerDown = (e: React.PointerEvent) => {
    const st = s.current;
    st.drag = true; st.moved = 0; st.lastX = e.clientX; st.target = null;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const st = s.current;
    if (!st.drag) return;
    const dx = e.clientX - st.lastX;
    st.lastX = e.clientX; st.moved += Math.abs(dx);
    const el = e.currentTarget as HTMLElement; // capture only once it is a real drag
    if (st.moved > 6 && !el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
    const v = -dx * 0.11;
    st.rot += v; st.vel = v;
  };
  const onPointerUp = () => { s.current.drag = false; };

  // Hover (or focus) opens a card; a short grace period stops flicker when crossing the gap between cards.
  const look = (slot: number) => {
    window.clearTimeout(leaveTimer.current);
    s.current.looking = true;
    setActive(slot);
  };
  const unlook = () => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => { s.current.looking = false; setActive(null); }, 160);
  };
  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  // Escape closes; a tap outside the ring closes on touch screens, where there is no "leave".
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { s.current.looking = false; setActive(null); } };
    const onDown = (e: PointerEvent) => { if (!stage.current?.contains(e.target as Node)) { s.current.looking = false; setActive(null); } };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onDown); };
  }, [active]);

  if (active !== null) shown.current = slots[active] ?? null;
  const p = shown.current;

  // First open flies out of the card (FLIP); moving across cards swaps the content in place; leaving fades it.
  useLayoutEffect(() => {
    const el = pop.current;
    if (!el) return;
    const reduced = prefersReduced();
    if (active === null) {
      wasOpen.current = false;
      if (reduced) gsap.set(el, { autoAlpha: 0 });
      else gsap.to(el, { autoAlpha: 0, scale: 0.97, duration: 0.3, ease: "power2.out", overwrite: true });
      return;
    }
    if (reduced) { gsap.set(el, { autoAlpha: 1, x: 0, y: 0, scale: 1 }); wasOpen.current = true; return; }
    if (wasOpen.current) {
      gsap.fromTo(popBody.current, { autoAlpha: 0.25, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out", overwrite: true });
      return;
    }
    wasOpen.current = true;
    const src = cards.current[active];
    gsap.set(el, { clearProps: "transform", autoAlpha: 1 });
    if (!src) return;
    const a = src.getBoundingClientRect(), b = el.getBoundingClientRect();
    gsap.fromTo(el,
      { x: a.left - b.left, y: a.top - b.top, scaleX: a.width / b.width, scaleY: a.height / b.height, transformOrigin: "0 0" },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.8, ease: "expo.out", overwrite: true });
  }, [active]);

  const step = 360 / slots.length;

  return (
    <section id="crew" className={`${slide} relative overflow-hidden lg:min-h-[max(100svh,760px)]`}>
      <div className="flex flex-wrap items-start justify-between gap-6">
        <h2 className={h2}>Crew</h2>
        <div role="group" aria-label="Filter crew by division" className="flex flex-wrap gap-2 text-small uppercase">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`border-2 px-1.5 ${filter === f ? "border-ink bg-ink text-ground" : "border-ink-faint hover:border-ink"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* The open card. Display only: it ignores the pointer so moving onto it never counts as leaving the ring. */}
      <div
        ref={pop}
        aria-live="polite"
        className="pointer-events-none invisible absolute left-1/2 top-[205px] z-20 flex aspect-[245/355] w-[min(62vw,280px)] -translate-x-1/2 flex-col border-2 border-ink bg-ground p-4 opacity-0 sm:top-[max(150px,9vw)]"
      >
        {p && (
          <div ref={popBody} className="flex h-full flex-col justify-between">
            <div>
              <p className="text-small uppercase text-ink-soft">{p.division}</p>
              <p className="text-statement uppercase leading-tight">{p.role}</p>
            </div>
            <div className="text-right">
              <p className="text-statement uppercase leading-tight">{p.name ?? "Open role"}</p>
              {!p.name && <p className="mt-2 text-small uppercase text-ink-soft">Click the card to apply</p>}
            </div>
          </div>
        )}
      </div>

      <div
        ref={stage}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="absolute inset-x-0 bottom-[7%] h-[min(52vh,520px)] cursor-grab touch-pan-y select-none active:cursor-grabbing"
      >
        <div ref={ring} role="group" aria-label="Crew members" className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]">
          {slots.map((m, k) => {
            const primary = k < people.length; // duplicates fill the panorama but stay out of the tab order
            return (
              <button
                key={`${filter}-${k}`}
                ref={(el) => { cards.current[k] = el; }}
                type="button"
                tabIndex={primary ? 0 : -1}
                aria-hidden={primary ? undefined : true}
                aria-label={`${m.role}, ${m.division}: ${m.name ?? "open role, click to apply"}`}
                onPointerEnter={(e) => { if (!s.current.drag || e.pointerType !== "mouse") look(k); }}
                onPointerLeave={(e) => { if (e.pointerType === "mouse") unlook(); }}
                onFocus={(e) => { look(k); if (e.currentTarget.matches(":focus-visible")) s.current.target = wrap(-k * step); }}
                onBlur={unlook}
                onClick={() => {
                  if (!m.name && s.current.moved <= 6) window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Open role: ${m.role} (${m.division})`)}`;
                }}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                  e.preventDefault();
                  const n = people.length, next = (k % n + (e.key === "ArrowRight" ? 1 : n - 1)) % n;
                  cards.current[next]?.focus({ preventScroll: true });
                }}
                className={`absolute left-0 top-0 h-[calc(var(--cw)*1.4)] w-[var(--cw)] [backface-visibility:hidden] will-change-transform ${active === k ? "outline-2 outline-offset-2 outline-ink" : ""}`}
              >
                <CardFace m={m} variant={m.id % 3} />
              </button>
            );
          })}
        </div>
      </div>
      <p className="absolute inset-x-0 bottom-[2.5%] text-center text-small text-ink-soft">Hover a card to open it. Drag to turn the ring.</p>
    </section>
  );
}

// Duotone card faces; three treatments rotate through the roster so the panorama has rhythm without photos.
function CardFace({ m, variant }: { m: Person; variant: number }) {
  if (!m.name)
    return (
      <span className="flex h-full flex-col justify-between border-2 border-dashed border-ink bg-ground p-3 text-left">
        <span className="text-[11px] uppercase opacity-70">{m.division}</span>
        <span>
          <span className="block text-[11px] uppercase opacity-70">{m.role}</span>
          <span className="block font-display text-2xl leading-none">Open role</span>
        </span>
      </span>
    );
  if (variant === 0)
    return (
      <span className="flex h-full flex-col justify-between bg-ink p-3 text-left text-ground">
        <span className="text-[11px] uppercase">{m.role}</span>
        <span className="font-display text-2xl leading-[1.05]">{m.name}</span>
      </span>
    );
  if (variant === 1)
    return (
      <span className="relative flex h-full flex-col justify-end overflow-hidden border-2 border-ink bg-ground p-3 text-left">
        <span aria-hidden className="absolute -right-2 -top-6 font-display text-[150px] leading-none text-ink-faint">{m.name[0]}</span>
        <span className="relative block text-[11px] uppercase opacity-70">{m.role}</span>
        <span className="relative font-display text-xl leading-tight">{m.name}</span>
      </span>
    );
  return (
    <span className="relative flex h-full flex-col justify-end overflow-hidden bg-ground p-3 text-left outline-2 outline-ink-faint">
      {/* The studio's material: a block of micro fogestudio text behind the name. */}
      <span aria-hidden className="absolute inset-0 break-all font-mono text-[7px] leading-[8px] text-ink-faint">{"fogestudio".repeat(90)}</span>
      <span className="relative bg-ground pt-1 text-[11px] uppercase opacity-70">{m.role}</span>
      <span className="relative bg-ground font-display text-xl leading-tight">{m.name}</span>
    </span>
  );
}
