"use client";

import { useEffect, useRef, useState } from "react";
import { AsciiField } from "@/components/ui/ascii-field";

// Volt at 35%, 70% and 100% over Void: the field's faint, middle and dense characters, inside the duotone.
const VOLT_STEPS: [string, string, string] = ["#475C2C", "#89B452", "#C1FF72"];
const SITE_INTENSITY = 0.32; // the rest of the site gets the hero's effect at about a third of the strength

// Canvas text can't read CSS variables, and next/font gives JetBrains Mono a generated family name,
// so it is read from --font-jb once mounted.
function useMonoFont() {
  const [font, setFont] = useState("ui-monospace, monospace");
  useEffect(() => {
    const jb = getComputedStyle(document.documentElement).getPropertyValue("--font-jb").trim();
    if (jb) setFont(`${jb}, ui-monospace, monospace`);
  }, []);
  return font;
}

// The hero's ASCII field, at full strength, with the opening sweep and the wandering cursor.
export function HeroField() {
  return <AsciiField colors={VOLT_STEPS} font={useMonoFont()} />;
}

// One fixed field for everything below the hero (a single WebGL context rather than one per section).
// Blended with `difference`, so its Volt characters read as Volt on Void and as dark ink on the lime Labs band.
// It follows only the real cursor (no sweep, no wandering trail over text people are reading), and is clipped
// away from the hero so the two fields never stack.
export function SiteField() {
  const font = useMonoFont();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    const clip = () => {
      raf = 0;
      const bottom = document.getElementById("home")?.getBoundingClientRect().bottom ?? 0;
      el.style.clipPath = `inset(${Math.max(0, Math.round(bottom))}px 0 0 0)`;
    };
    const request = () => { if (!raf) raf = requestAnimationFrame(clip); };
    clip();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-30 mix-blend-difference" style={{ opacity: SITE_INTENSITY }}>
      <AsciiField colors={VOLT_STEPS} font={font} wander={false} sweep={false} />
    </div>
  );
}
