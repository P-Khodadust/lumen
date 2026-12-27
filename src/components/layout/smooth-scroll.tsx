"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

/** Soft wheel scrolling, in step with the scroll scenes. Off with reduced motion. */
export function SmoothScroll() {
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        anchors: true,
        // Stops while the phone menu locks the page.
        autoToggle: true,
        stopInertiaOnNavigate: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      const step = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(step);
      gsap.ticker.lagSmoothing(0);
      // A shared link like /#pricing: the browser went there before the pinned scenes got their
      // extra height, so go again once that is measured.
      const openHash = () => {
        ScrollTrigger.removeEventListener("refresh", openHash);
        const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
        const target = document.getElementById(location.hash.slice(1));
        if (target && visit.type === "navigate") lenis.scrollTo(target, { immediate: true });
      };
      ScrollTrigger.addEventListener("refresh", openHash);

      return () => {
        ScrollTrigger.removeEventListener("refresh", openHash);
        gsap.ticker.remove(step);
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, []);
  return null;
}
