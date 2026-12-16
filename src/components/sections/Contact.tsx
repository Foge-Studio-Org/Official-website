"use client";

import { useEffect, useState } from "react";
import { FluidAsciiCanvas } from "@/components/FluidAsciiCanvas";
import { CHANNELS, EMAIL, TRACKS_CONTACT } from "@/content";
import { edge, h2 } from "./styles";

type Track = (typeof TRACKS_CONTACT)[number]["id"];

// Slide 12: channels in three columns, routing, a boxed form, and the FOGE monument cropped by the page edge.
export function Contact() {
  const [track, setTrack] = useState<Track>("systems");
  const [status, setStatus] = useState("");

  // "Work with us" in the Labs band routes here with Foge Labs preselected.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-track]");
      if (t) setTrack(t.dataset.track as Track);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // shortcut: no backend yet, so sending composes the message in the visitor's mail app. Swap for an API route when one exists.
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const [name, reach, note] = ["name", "reach", "note"].map((k) => String(f.get(k) ?? "").trim());
    const missing = [!name && "your name", !reach && "an email or number", !note && "a note"].filter(Boolean);
    if (missing.length) return setStatus(`Add ${new Intl.ListFormat("en").format(missing as string[])} to send.`);
    const arm = TRACKS_CONTACT.find((t) => t.id === track)!.arm;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`[${arm}] Message from ${name}`)}&body=${encodeURIComponent(`${note}\n\n${name}\n${reach}`)}`;
    setStatus(`Your mail app should open with the message to ${arm}.`);
  };

  const box = "block border-ink px-2 pt-1.5 text-small uppercase";
  const input = "mt-1 block w-full bg-transparent pb-2 text-nav normal-case text-ink focus:outline-none";
  const cols = [CHANNELS.slice(0, 2), CHANNELS.slice(2, 4), CHANNELS.slice(4)];

  return (
    <footer id="contact" className="overflow-hidden">
      <div className={`${edge} pt-[max(88px,6.5vw)]`}>
        <h2 className={`${h2} mb-[2vw]`}>Get in Touch</h2>
        <div className="grid gap-10 lg:grid-cols-[1fr_minmax(280px,24vw)] lg:gap-[5vw] lg:pl-[8.8vw]">
          <div>
            <div className="grid grid-cols-2 gap-x-[4vw] gap-y-4 text-small uppercase sm:grid-cols-3">
              {cols.map((col, i) => (
                <ul key={i} className="space-y-0.5">
                  {col.map((c) => (
                    <li key={c.label}>
                      <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="underline-offset-4 hover:underline">{c.label}</a>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
            <fieldset className="mt-[3vw]">
              <legend className="mb-2 text-small text-ink-soft">Who should read it?</legend>
              <div className="flex flex-wrap gap-2">
                {TRACKS_CONTACT.map((t) => (
                  <label key={t.id} className={`cursor-pointer border-2 px-3 py-2 ${track === t.id ? "border-ink bg-ink text-ground" : "border-ink-faint hover:border-ink"}`}>
                    <input type="radio" name="track" value={t.id} checked={track === t.id} onChange={() => setTrack(t.id)} className="sr-only" />
                    <span className="block font-display text-nav">{t.arm}</span>
                    <span className="block text-small opacity-70">{t.audience}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <form onSubmit={submit} noValidate className="border-2 border-ink">
            <label className={`${box} border-b-2`}>Name<input name="name" autoComplete="name" className={input} /></label>
            <label className={`${box} border-b-2`}>Email / number<input name="reach" autoComplete="email" className={input} /></label>
            <label className={box}>Note<textarea name="note" rows={3} className={`${input} resize-none`} /></label>
            <div className="flex items-center justify-between gap-3 border-t-2 border-ink">
              <p aria-live="polite" className="px-2 text-small text-ink-soft">{status}</p>
              <button type="submit" className="shrink-0 border-l-2 border-ink bg-surface px-3 py-2 text-small uppercase hover:bg-ink hover:text-ground">
                Send to {track === "systems" ? "Systems" : "Labs"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* The monument runs off the bottom of the page, as in the deck. */}
      <div className="mt-[4vw] h-[19vw] min-h-[90px] overflow-hidden">
        <div className="-mx-[1.6vw] h-[30vw] min-h-[140px]">
          <FluidAsciiCanvas mask="foge" fontSize={10} label="FOGE, sculpted from flowing fogestudio characters" />
        </div>
      </div>
      <div className={`${edge} flex items-end justify-between border-t-2 border-ink-faint py-4 text-small`}>
        <span>© {new Date().getFullYear()} Foge Studio</span>
        <span className="font-display text-[clamp(28px,3vw,44px)] leading-none">fin.</span>
      </div>
    </footer>
  );
}
