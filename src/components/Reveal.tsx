"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/** Marks the current project in the side list and lets large visuals settle as they arrive. Text is never hidden. */
export default function Reveal() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const links = [...document.querySelectorAll<HTMLAnchorElement>(".index a")];
    const mark = (id: string) => links.forEach(a => a.hash === `#${id}` ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    const spies = [...document.querySelectorAll<HTMLElement>(".project")].map(el => ScrollTrigger.create({ trigger: el, start: "top 55%", end: "bottom 55%", onToggle: s => s.isActive && mark(el.id) }));
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".visual > *").forEach(el => gsap.from(el, { y: 56, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: 0.4 } }));
    });
    const again = () => ScrollTrigger.refresh();
    window.addEventListener("load", again);
    return () => { window.removeEventListener("load", again); spies.forEach(s => s.kill()); media.revert(); };
  }, []);
  return null;
}
