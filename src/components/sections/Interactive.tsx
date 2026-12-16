"use client";

import { useEffect, useRef, useState } from "react";
import { FluidAsciiCanvas } from "@/components/FluidAsciiCanvas";
import { gsap, prefersReduced } from "@/lib/motion";
import { SOLUTIONS, TRACKS, WORK } from "@/content";
import { h2, slide, statement } from "./styles";

// Slide 5: unnumbered list; the active item opens its one-line description beneath it.
export function Solutions() {
  const [active, setActive] = useState<number | null>(null);
  return (
    <section id="solutions" className={`${slide} grid content-start gap-10 lg:grid-cols-[60fr_40fr] lg:gap-0`}>
      <div>
        <h2 className={`${h2} mb-[3.5vw]`}>Solutions we provide</h2>
        <ul className="pl-[3.9vw]" onMouseLeave={() => setActive(null)}>
          {SOLUTIONS.map((s, i) => {
            const on = active === i;
            return (
              <li key={s.name}>
                <button
                  type="button"
                  aria-expanded={on}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(on ? null : i)}
                  className={`block py-[0.55vw] text-left text-list uppercase transition-opacity duration-300 ${active === null || on ? "" : "opacity-40"}`}
                >
                  {s.name}
                </button>
                <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <p className="overflow-hidden text-small text-ink-soft">
                    <span className="block max-w-[34em] pb-3">{s.body}</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="aspect-[170/260] w-[min(70vw,380px)] justify-self-center lg:w-[78%] lg:justify-self-end lg:mr-[3vw]">
        <FluidAsciiCanvas mask="hand" fontSize={10} label="A hand drawn in flowing fogestudio characters" />
      </div>
    </section>
  );
}

// Slide 6: two lime blocks; the focused one grows, a click opens its drawer.
export function Work() {
  const [focus, setFocus] = useState(1);
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section id="work" className={slide}>
      <h2 className={`${h2} mb-[5vw]`}>Our Work</h2>
      <div className="mx-auto flex max-w-[880px] items-start gap-[0.6vw]">
        {WORK.map((w, i) => {
          const big = focus === i;
          return (
            <button
              key={w.name}
              type="button"
              aria-expanded={open === i}
              aria-controls="work-drawer"
              onMouseEnter={() => setFocus(i)}
              onFocus={() => setFocus(i)}
              onClick={() => setOpen(open === i ? null : i)}
              className="group text-center transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
              style={{ flexGrow: big ? 1.3 : 1, flexBasis: 0 }}
            >
              <span
                className="block bg-ink transition-[aspect-ratio] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
                style={{ aspectRatio: big ? "236 / 176" : "186 / 96" }}
              />
              <span className={`mt-3 block uppercase transition-[font-size] duration-500 ${big ? "text-statement" : "text-small"}`}>{w.name}</span>
              <span className="block text-small uppercase text-ink-soft">In build</span>
            </button>
          );
        })}
      </div>
      <div id="work-drawer" className={`mx-auto grid max-w-[880px] transition-[grid-template-rows] duration-500 ease-out ${open !== null ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <div className="overflow-hidden">
          {open !== null && (
            <div className="mt-[3vw] grid gap-8 border-t-2 border-ink pt-6 sm:grid-cols-[1.4fr_1fr]">
              <div>
                <p className="text-statement uppercase">{WORK[open].name}</p>
                <p className="mt-2 text-small text-ink-soft">{WORK[open].summary}</p>
                <ul className="mt-4 space-y-1 text-small uppercase">{WORK[open].modules.map((m) => <li key={m}>{m}</li>)}</ul>
              </div>
              <div>
                <p className="mb-2 text-small text-ink-soft">{open === 0 ? "Built with" : "Hardware"}</p>
                <ul className="text-small uppercase">{WORK[open].stack.map((s) => <li key={s}>{s}</li>)}</ul>
                <button type="button" onClick={() => setOpen(null)} className="mt-6 border-2 border-ink px-2 py-0.5 text-small uppercase hover:bg-ink hover:text-ground">Close</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// Slide 9: four void panels; like Our Work, the hovered (or focused) panel grows and shows its question and actions.
export function WorkingOn() {
  const [sel, setSel] = useState(1);
  const [more, setMore] = useState(false);
  return (
    <section id="research" className={slide}>
      <h2 className={`${h2} mb-[4vw]`}>What we are working on</h2>
      <div className="mx-auto flex max-w-[900px] items-start gap-[0.85vw] max-md:flex-col">
        {TRACKS.map((t, i) => {
          const on = sel === i;
          return (
            <div key={t.title} className="transition-[flex-grow] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] max-md:w-full" style={{ flexGrow: on ? 1.6 : 1, flexBasis: 0 }}>
              <button
                type="button"
                aria-pressed={on}
                onMouseEnter={() => { if (sel !== i) { setSel(i); setMore(false); } }}
                onFocus={() => { if (sel !== i) { setSel(i); setMore(false); } }}
                onClick={() => { setSel(i); setMore(false); }}
                className="block w-full text-left"
              >
                <span
                  className="flex flex-col justify-between bg-void p-[1vw] text-volt transition-[aspect-ratio] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] max-md:aspect-auto! max-md:min-h-28 max-md:p-4"
                  style={{ aspectRatio: on ? "232 / 315" : "135 / 183" }}
                >
                  <span className="text-small uppercase text-volt/60">Open inquiry</span>
                  <span className={`font-display leading-tight ${on ? "text-[clamp(20px,1.9vw,30px)]" : "text-small"}`}>{t.title}</span>
                </span>
                <span className={`mt-2 block text-center uppercase ${on ? "text-statement" : "text-small"}`}>Research {i + 1}</span>
              </button>
              {on && (
                <div className="mt-3">
                  <div className={`grid transition-[grid-template-rows] duration-500 ${more ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <p id={`track-${i}`} className="overflow-hidden text-small"><span className="block pb-3">{t.body}</span></p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-small uppercase">
                    <button type="button" aria-expanded={more} aria-controls={`track-${i}`} onClick={() => setMore(!more)} className="border-2 border-ink px-1.5 hover:bg-ink hover:text-ground">
                      {more ? "Read less" : "Read more"}
                    </button>
                    <a href="#contact" data-track="labs" className="border-2 border-ink px-1.5 hover:bg-ink hover:text-ground">Work with us</a>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

// The Labs band: crisp inversion. As it arrives the lime panel opens from inset to full bleed, and closes as it leaves.
export function PolarityBand({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(ref.current, { clipPath: "inset(0% 5% 0% 5%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "top 35%", scrub: true } });
      gsap.to(ref.current, { clipPath: "inset(0% 5% 0% 5%)", ease: "none", immediateRender: false, scrollTrigger: { trigger: ref.current, start: "bottom 65%", end: "bottom top", scrub: true } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return <div ref={ref} data-theme="lime">{children}</div>;
}
