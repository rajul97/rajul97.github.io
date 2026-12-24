"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import { profile } from "@/content";

const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false, loading: () => <p className="p-6">Loading 3D view…</p> });

const steps = [
  ["Sign-in attempts", "One source tries a password against ten accounts. Nine fail. One works."],
  ["The logs", "Each attempt becomes a sign-in record with a time, account, address and result code."],
  ["The rule", "A query counts how many different accounts failed from the same address."],
  ["The alert", "Nine failing accounts cross the threshold. The same address also has one success: user07."],
  ["The verdict", "True positive. Escalate, reset user07's password, revoke its sessions and block the source."],
];

/** If the 3D view throws, show the diagram and keep the rest of the page working. */
class Fallback extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** Plain SVG version of the scene, used when 3D is off or unavailable. */
function Diagram({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 400 260" role="img" aria-label={`Diagram: ${steps[step][0]}. ${steps[step][1]}`} className="h-full w-full">
      <rect x="16" y="24" width="64" height="42" fill="#e8eefb" />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i}>
          {step < 3 && <line x1="80" y1="46" x2={50 + i * 34} y2="128" stroke="#7cacff" strokeWidth="1.5" />}
          <circle cx={50 + i * 34} cy="140" r="12" fill={i === 6 && step >= 3 ? "#ffb454" : "#e8eefb"} />
          {step >= 1 && <rect x={36 + i * 34} y="200" width="28" height="12" fill={i === 6 ? "#ffb454" : "#38548c"} />}
        </g>
      ))}
      {step === 2 && <rect x="30" y="190" width="342" height="32" fill="none" stroke="#7cacff" strokeWidth="3" />}
      {step === 3 && <polygon points="254,88 270,116 238,116" fill="#ffb454" />}
      {step === 4 && <circle cx="254" cy="140" r="21" fill="none" stroke="#4fd1c5" strokeWidth="4" />}
    </svg>
  );
}

function can3D() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || nav.connection?.saveData) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  return !!document.createElement("canvas").getContext("webgl2");
}

export default function Story() {
  const [step, setStep] = useState(0);
  const [use3D, setUse3D] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => { setUse3D(can3D()); }, []);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const items = root.current?.querySelectorAll<HTMLElement>("[data-step]") ?? [];
      const wide = matchMedia("(min-width: 900px)").matches;
      const line = wide ? innerHeight * 0.55 : innerHeight * 0.75;
      let current = 0;
      items.forEach(el => { if (el.getBoundingClientRect().top < line) current = Number(el.dataset.step); });
      setStep(current);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    addEventListener("scroll", onScroll, { passive: true });
    update();
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (stage.current) io.observe(stage.current);
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); io.disconnect(); };
  }, []);

  return (
    <section ref={root} aria-label="From signal to verdict" className="story">
      <div className="story-intro">
        <h1>{profile.name}</h1>
        <p className="role">{profile.role}</p>
        <p>{profile.line}</p>
        <p className="muted">{profile.availability}</p>
        <div className="actions">
          <a className="btn primary" href="#projects">View projects</a>
          <a className="btn" href={profile.cv} download>Download CV</a>
          <a className="btn" href={profile.linkedin}>LinkedIn</a>
          <a className="btn" href={profile.github}>GitHub</a>
        </div>
      </div>

      <div ref={stage} className="stage">
        <div className="stage-view">{use3D ? <Fallback fallback={<Diagram step={step} />}><div aria-hidden="true" className="h-full w-full"><Scene3D step={step} running={visible} /></div></Fallback> : <Diagram step={step} />}</div>
        <div className="stage-bar">
          <p><strong>{steps[step][0]}</strong> <span className="muted">Synthetic demo</span></p>
          <button type="button" className="btn small" aria-pressed={use3D} onClick={() => setUse3D(v => !v)}>{use3D ? "Turn 3D off" : "Turn 3D on"}</button>
        </div>
      </div>

      <ol className="story-steps">
        {steps.map(([title, text], i) => (
          <li key={title} data-step={i} className={i === step ? "active" : ""}>
            <h2>{title}</h2>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
