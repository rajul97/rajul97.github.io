"use client";
import { Pause, Play } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { labTools, machines } from "@/content";
import { Boundary, can3D } from "./Lab";

const BeadScene = dynamic(() => import("./BeadScene"), { ssr: false });
const used = (i: number) => labTools[i].on.map(id => machines[id]).join(" and ");
const title = "Skills, and where I used them";

/** Scrolling walks through the lab, one tool at a time. Without 3D it is a plain list. */
export default function Skills() {
  const track = useRef<HTMLDivElement>(null), progress = useRef(0), names = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false), [near, setNear] = useState(false), [seen, setSeen] = useState(false), [step, setStep] = useState(0), [moving, setMoving] = useState(true);

  useEffect(() => { setOn(can3D()); }, []);
  useEffect(() => {
    // The section changes height, so other scroll positions need a refresh.
    window.dispatchEvent(new Event("resize"));
    if (!on) return;
    const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: "instant" });
    const el = track.current!;
    const read = () => {
      const box = el.getBoundingClientRect(), room = box.height - el.firstElementChild!.clientHeight;
      const bar = parseFloat(getComputedStyle(el.firstElementChild!).top) || 0;
      const at = Math.min(1, Math.max(0, (bar - box.top) / room)) * labTools.length;
      progress.current = at;
      setStep(Math.round(at));
    };
    const a = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "60% 0px" });
    const b = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    a.observe(el); b.observe(el); read();
    addEventListener("scroll", read, { passive: true }); addEventListener("resize", read);
    return () => { a.disconnect(); b.disconnect(); removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, [on]);
  useEffect(() => {
    const row = names.current, item = row?.querySelector<HTMLElement>('[aria-current="step"]');
    if (row && item) row.scrollTo({ left: item.offsetLeft - row.clientWidth / 2 + item.clientWidth / 2, behavior: "smooth" });
  }, [step]);

  const go = (i: number) => {
    const el = track.current!, stage = el.firstElementChild!;
    const top = el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(stage).top) || 0);
    scrollTo({ top: top + (i / labTools.length) * (el.clientHeight - stage.clientHeight), behavior: "smooth" });
  };

  if (!on) return (
    <div className="plain">
      <h2 id="skills-h">{title}</h2>
      <img src="/lab-dark.webp" width={1400} height={1000} alt="" loading="lazy" />
      <ul>{labTools.map((t, i) => <li key={t.name}><h3>{t.name}</h3><p>{t.text}</p><p className="used">Used on: {used(i)}</p></li>)}</ul>
    </div>
  );
  return (
    <div className="track" ref={track}>
      <div className="stage">
        {near && <Boundary onFail={() => setOn(false)}><div className="beads" aria-hidden="true"><BeadScene progress={progress} on={step ? labTools[step - 1].on : []} moving={moving} running={seen} /></div></Boundary>}
        <div className="names" ref={names} role="group" aria-label="Tools in my lab">
          {labTools.map((t, i) => <button key={t.name} type="button" aria-current={step === i + 1 ? "step" : undefined} onClick={() => go(i + 1)}>{t.name}</button>)}
        </div>
        <div className="panels">
          <div data-on={step === 0}><h2 id="skills-h">{title}</h2><p>This is my home lab again. Keep scrolling to visit each tool.</p></div>
          {labTools.map((t, i) => <div key={t.name} data-on={step === i + 1}><h3>{t.name}</h3><p>{t.text}</p><p className="used">Used on: {used(i)}</p></div>)}
        </div>
        <button type="button" className="motion" onClick={() => setMoving(m => !m)}>{moving ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}{moving ? "Pause" : "Play"}<span className="sr-only"> the bead animation</span></button>
      </div>
    </div>
  );
}
