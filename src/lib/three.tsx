"use client";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";

/** 3D is skipped for reduced motion, data saver, low memory or missing WebGL 2. */
export function can3D() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || nav.connection?.saveData) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  return !!document.createElement("canvas").getContext("webgl2");
}

/** If a 3D view throws, show the still image and keep the page working. */
class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** Mounts a canvas near the viewport, runs it only while visible, and falls back to a still. */
export function Stage({ on, fallback, className, children }: { on: boolean; fallback: ReactNode; className: string; children: (running: boolean) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const a = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "60% 0px" });
    const b = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    a.observe(ref.current!); b.observe(ref.current!);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);
  return <div ref={ref} className={className}>{on && near ? <Boundary fallback={fallback}>{children(seen)}</Boundary> : fallback}</div>;
}
