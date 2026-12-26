"use client";

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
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
  const [p, setP] = useState<Person | null>(null); // who the frame shows; changes only while its text is faded out
  // Physics state lives in a ref so the rAF loop never re-renders React.
  const s = useRef({
    rot: 0, vel: DRIFT / 60, drag: false, moved: 0, lastX: 0, looking: false, target: null as number | null,
    // Mouse position over the stage, and the slot it points at: `cand` now, since `since`; `hovered` once it settles.
    mx: 0, my: 0, over: false, keyboard: false, cand: -1, since: 0, hovered: -1,
  });

  const people = useMemo<Person[]>(
    () => CREW.map((m, id) => ({ ...m, id })).filter((m) => filter === "ALL" || m.division === (filter as Division)),
    [filter],
  );
  const slots = useMemo(() => {
    const reps = narrow ? Math.max(1, Math.ceil(8 / people.length)) : Math.ceil(MIN_CARDS / people.length);
    return Array.from({ length: people.length * reps }, (_, k) => people[k % people.length]);
  }, [people, narrow]);

  // The render loop: place every card on the cylinder from the current rotation. A layout effect, with the first
  // pass run at once, so a new roster is never painted before its cards are in place.
  useLayoutEffect(() => {
    const st = s.current;
    const reduced = prefersReduced();
    if (reduced) st.vel = 0; // no idle motion at all, only what the visitor drags
    let raf = 0, last = performance.now(), sized = "";
    // Which slot is under the mouse, from the ring's own projection. Neighbouring slots share an edge, so the
    // gaps between cards belong to a card too and hover never drops out while crossing them.
    const pick = (el: HTMLElement, R: number, step: number, cw: number) => {
      const r = el.getBoundingClientRect(), x = st.mx - r.left - r.width / 2, y = Math.abs(st.my - r.top - r.height / 2);
      const at = (deg: number) => { const a = deg * Math.PI / 180, k = 0.9 / (0.9 + Math.cos(a)); return { x: -R * Math.sin(a) * k, k }; };
      for (let k = 0; k < slots.length; k++) {
        const a = wrap(k * step + st.rot);
        if (Math.abs(a) > 90) continue;
        if (x <= at(a - step / 2).x && x > at(a + step / 2).x) return y <= cw * 0.7 * at(a).k ? k : -1;
      }
      return -1;
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(3, (now - last) / 16.67);
      last = now;
      const el = stage.current;
      if (!el) return;
      const W = el.clientWidth, R = radius(W), step = 360 / slots.length;
      const cw = Math.min(240, R * (step * Math.PI / 180) * (W < 640 ? 0.84 : 0.93)); // a hairline gap, as in the reference
      if (sized !== `${R} ${cw}`) {
        sized = `${R} ${cw}`;
        el.style.perspective = `${R * 0.9}px`; // camera just inside the cylinder's front wall
        ring.current!.style.setProperty("--cw", `${cw}px`);
      }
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
      // Hover: a card has to stay under the mouse briefly before it counts, so a fast sweep doesn't strobe.
      if (!st.keyboard && !st.drag) {
        const cand = st.over ? pick(el, R, step, cw) : -1;
        if (cand !== st.cand) { st.cand = cand; st.since = now; }
        if (cand !== st.hovered && now - st.since > (cand < 0 ? 180 : st.hovered < 0 ? 40 : 90)) {
          st.hovered = cand; st.looking = cand >= 0;
          setActive(cand < 0 ? null : cand);
        }
      }
      for (let k = 0; k < slots.length; k++) {
        const c = cards.current[k];
        if (!c) continue;
        const a = wrap(k * step + st.rot);
        const hide = Math.abs(a) > 96; // behind the camera; opacity (not visibility) keeps it focusable
        c.style.opacity = hide ? "0" : ""; c.style.pointerEvents = hide ? "none" : "";
        if (!hide) c.style.transform = `translate(-50%, -50%) rotateY(${a}deg) translateZ(${-R}px)`;
      }
    };
    frame(performance.now());
    return () => cancelAnimationFrame(raf);
  }, [slots]);

  // Filtering swaps the roster: a short crossfade instead of a jump.
  useLayoutEffect(() => {
    setActive(null);
    s.current.cand = s.current.hovered = -1;
    if (prefersReduced() || !stage.current) return;
    // Fade the stage, not the ring: opacity on a preserve-3d element flattens it until the fade ends.
    const t = gsap.fromTo(stage.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power2.out" });
    return () => { t.kill(); };
  }, [filter]);

  const close = () => { s.current.looking = false; setActive(null); };

  // Drag to turn (horizontal); vertical swipes still scroll the page on touch.
  const onPointerDown = (e: React.PointerEvent) => {
    const st = s.current;
    st.drag = true; st.moved = 0; st.lastX = e.clientX; st.target = null;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const st = s.current;
    if (e.pointerType === "mouse") { st.mx = e.clientX; st.my = e.clientY; st.over = true; st.keyboard = false; }
    if (!st.drag) return;
    const dx = e.clientX - st.lastX;
    st.lastX = e.clientX; st.moved += Math.abs(dx);
    const el = e.currentTarget as HTMLElement; // capture only once it is a real drag
    if (st.moved > 6 && !el.hasPointerCapture(e.pointerId)) {
      el.setPointerCapture(e.pointerId);
      st.cand = st.hovered = -1; close(); // turning the ring puts the open card away
    }
    const v = -dx * 0.11;
    st.rot += v; st.vel = v;
  };
  const onPointerUp = () => { s.current.drag = false; };

  // Escape closes; a tap outside the ring closes on touch screens, where there is no "leave".
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    const onDown = (e: PointerEvent) => { if (!stage.current?.contains(e.target as Node)) close(); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onDown); };
  }, [active]);

  // Opening flies up out of the card; leaving fades; coming back mid-fade carries on from where it is.
  useLayoutEffect(() => {
    const el = pop.current;
    if (!el) return;
    const reduced = prefersReduced();
    if (active === null) {
      gsap.to(el, { autoAlpha: 0, duration: reduced ? 0 : 0.5, ease: "power2.out", overwrite: true });
      return;
    }
    const next = slots[active];
    if (!next) return;
    const visible = Number(gsap.getProperty(el, "opacity")) > 0.02;
    if (reduced || !visible) { setP(next); gsap.set(popBody.current, { autoAlpha: 1 }); }
    else if (next.id !== p?.id) gsap.to(popBody.current, { autoAlpha: 0, duration: 0.16, ease: "power1.in", overwrite: true, onComplete: () => setP(next) });
    else gsap.to(popBody.current, { autoAlpha: 1, duration: 0.3, overwrite: true });
    if (reduced) { gsap.set(el, { autoAlpha: 1, x: 0, y: 0, scale: 1 }); return; }
    if (visible) {
      // Leave a flight in progress alone when only the person changes; otherwise settle back into place.
      if (!gsap.isTweening(el) || Number(gsap.getProperty(el, "opacity")) < 1) gsap.to(el, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 0.6, ease: "power2.out", overwrite: true });
      return;
    }
    const src = cards.current[active];
    gsap.set(el, { x: 0, y: 0, scale: 1 });
    if (src) {
      const a = src.getBoundingClientRect(), b = el.getBoundingClientRect();
      gsap.set(el, { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, scale: a.height / b.height });
    }
    gsap.to(el, { x: 0, y: 0, scale: 1, duration: 1.4, ease: "power3.out", overwrite: true });
    gsap.to(el, { autoAlpha: 1, duration: 0.3, ease: "power1.out" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs on selection only; p is read, not tracked
  }, [active]);

  // The new name and role fade in once they have replaced the old ones.
  useLayoutEffect(() => {
    if (p) gsap.to(popBody.current, { autoAlpha: 1, duration: prefersReduced() ? 0 : 0.4, ease: "power1.out", overwrite: true });
  }, [p]);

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
        className="pointer-events-none invisible absolute inset-x-0 top-[205px] z-20 flex aspect-[245/355] w-[min(62vw,280px)] mx-auto flex-col border-2 border-ink bg-ground p-4 opacity-0 sm:top-[max(150px,9vw)]"
      >
        <div ref={popBody} className="flex h-full flex-col justify-between">
          {p && (<>
            <div>
              <p className="text-small uppercase text-ink-soft">{p.division}</p>
              <p className="text-statement uppercase leading-tight">{p.role}</p>
            </div>
            <div className="text-right">
              <p className="text-statement uppercase leading-tight">{p.name ?? "Open role"}</p>
              {!p.name && <p className="mt-2 text-small uppercase text-ink-soft">Click the card to apply</p>}
            </div>
          </>)}
        </div>
      </div>

      <div
        ref={stage}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => { s.current.over = false; }}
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
                onFocus={(e) => {
                  if (!e.currentTarget.matches(":focus-visible")) return;
                  s.current.keyboard = true; s.current.target = wrap(-k * step);
                  s.current.looking = true; setActive(k);
                }}
                onBlur={() => { if (s.current.keyboard) close(); }}
                onClick={() => {
                  if (s.current.moved > 6) return; // that was a drag
                  if (active !== k) { s.current.looking = true; setActive(k); return; } // a tap opens it on touch
                  if (!m.name) window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Open role: ${m.role} (${m.division})`)}`;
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
const CardFace = memo(function CardFace({ m, variant }: { m: Person; variant: number }) {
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
});
