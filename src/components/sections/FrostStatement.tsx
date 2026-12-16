"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReduced } from "@/lib/motion";
import { statement } from "./styles";

// About statement: each word scrubs from frosted (faint, blurred, lowered) to crisp as it scrolls through view.
export function FrostStatement({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (prefersReduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-word]",
        { opacity: 0.08, filter: "blur(10px)", y: 12 },
        { opacity: 1, filter: "blur(0px)", y: 0, ease: "none", stagger: 0.1, scrollTrigger: { trigger: ref.current, start: "top 85%", end: "bottom 50%", scrub: 0.8 } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <p ref={ref} className={statement}>
      {text.split(" ").map((w, i) => (
        <span key={i} data-word className="inline-block">{w}&nbsp;</span>
      ))}
    </p>
  );
}
