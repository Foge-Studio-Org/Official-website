"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/motion";

export function Logo({ className = "" }: { className?: string }) {
  // Bolt path from assets/logo/Final logo.svg, filled with currentColor.
  return (
    <svg viewBox="88 22 415 548" className={className} aria-hidden fill="currentColor">
      <g transform="matrix(18.902826,0,0,16.469736,-5443.187091,-7559.087286)">
        <path d="M308.579,460.768L293.124,465.001L303.256,477.955L295.753,493.025L314.03,475.582L297.677,467.978L312.106,467.978L308.579,460.768Z" />
      </g>
    </svg>
  );
}

const LINKS = [
  { href: "#home", label: "HOME" },
  { href: "#systems", label: "SYSTEMS" },
  { href: "#labs", label: "LABS" },
];

// Deck nav: transparent, Clash Display 400, plain text links. Ink flips while the bar sits over the Labs band.
export function Navbar() {
  const [onLime, setOnLime] = useState(false);

  useEffect(() => {
    const triggers = Array.from(document.querySelectorAll<HTMLElement>('[data-theme="lime"]')).map((el) =>
      ScrollTrigger.create({ trigger: el, start: "top 30px", end: "bottom 30px", onToggle: (s) => setOnLime(s.isActive) }),
    );
    return () => triggers.forEach((t) => t.kill());
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 ${onLime ? "text-void" : "text-volt"}`}>
      <a href="#about" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-16 focus:bg-volt focus:px-2 focus:text-void">Skip to content</a>
      <nav aria-label="Primary" className="flex h-[62px] items-center justify-between gap-3 px-[max(16px,3.3vw)] font-display text-[14px] sm:grid sm:grid-cols-[1fr_auto_1fr] sm:text-nav">
        <a href="#home" className="flex items-center gap-2 justify-self-start">
          <Logo className="h-[1.1em] w-[0.85em]" />
          <span className="max-sm:sr-only">Foge Studio</span>
        </a>
        <ul className="flex gap-[clamp(14px,2.2vw,34px)]">
          {LINKS.map((l) => (
            <li key={l.href}><a href={l.href} className="underline-offset-[6px] hover:underline">{l.label}</a></li>
          ))}
        </ul>
        <a href="#contact" className="justify-self-end whitespace-nowrap underline-offset-[6px] hover:underline">Get in Touch</a>
      </nav>
    </header>
  );
}
