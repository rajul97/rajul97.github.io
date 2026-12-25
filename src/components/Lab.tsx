"use client";
import { Pause, Play } from "lucide-react";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";

const LabScene = dynamic(() => import("./LabScene"), { ssr: false });

/** 3D is skipped for reduced motion, data saver, low memory or missing WebGL 2. */
export function can3D() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || nav.connection?.saveData) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  return !!document.createElement("canvas").getContext("webgl2");
}

/** If a 3D view fails, the page falls back and keeps working. */
export class Boundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function HeroLab() {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false), [near, setNear] = useState(false), [seen, setSeen] = useState(false), [moving, setMoving] = useState(true), [ready, setReady] = useState(false);
  useEffect(() => {
    setOn(can3D());
    const a = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "50% 0px" });
    const b = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    a.observe(box.current!); b.observe(box.current!);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);
  const live = on && near;
  useEffect(() => {
    if (!live) { setReady(false); return; }
    const wait = setInterval(() => { if (box.current?.querySelector("canvas")) { clearInterval(wait); setTimeout(() => setReady(true), 350); } }, 60);
    return () => clearInterval(wait);
  }, [live]);
  return (
    <figure className="hero-lab">
      <div ref={box} className="view" data-ready={live && ready}>
        <div className="still"><img src="/lab-light.webp" width={1400} height={1000} alt="" fetchPriority="high" /></div>
        {live && <Boundary onFail={() => setOn(false)}><div className="canvas" aria-hidden="true"><LabScene running={seen} moving={moving} /></div></Boundary>}
        {live && <button type="button" className="motion" onClick={() => setMoving(m => !m)}>{moving ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}{moving ? "Pause" : "Play"}<span className="sr-only"> the lab animation</span></button>}
      </div>
      <figcaption>My home lab: five machines. The red cable is the log link I couldn’t prove. <span className="drag">Drag to turn it.</span></figcaption>
    </figure>
  );
}
