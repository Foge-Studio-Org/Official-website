"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { flow, gsap, prefersReduced, ScrollTrigger } from "@/lib/motion";

export function SmoothScroll() {
  useEffect(() => {
    if (prefersReduced()) return;
    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -56 } });
    lenis.on("scroll", (l: Lenis) => {
      flow.velocity = l.velocity;
      ScrollTrigger.update();
    });
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      flow.velocity = 0;
    };
  }, []);
  return null;
}
