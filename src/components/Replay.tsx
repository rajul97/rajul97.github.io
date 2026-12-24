"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { can3D, Stage } from "@/lib/three";

const Scene3D = dynamic(() => import("./Scene3D"), { ssr: false, loading: () => <p className="loading">Loading 3D view…</p> });
const steps = [
  ["Sign-in attempts", "One source tries a password against ten accounts. Nine fail. One works."],
  ["The logs", "Each attempt becomes a sign-in record with a time, account, address and result code."],
  ["The rule", "A query counts how many different accounts failed from the same address."],
  ["The alert", "Nine failing accounts cross the threshold. The same address also has one success: user07."],
  ["The verdict", "True positive. Escalate, reset user07's password, revoke its sessions and block the source."],
];

function Diagram({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 400 240" role="img" aria-label={`Diagram: ${steps[step][0]}. ${steps[step][1]}`} className="fill">
      <rect x="16" y="24" width="64" height="42" fill="#e9ede4" />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i}>
          {step < 3 && <line x1="80" y1="46" x2={50 + i * 34} y2="128" stroke="#7f9a55" strokeWidth="1.5" />}
          <circle cx={50 + i * 34} cy="140" r="12" fill={i === 6 && step >= 3 ? "#ffb454" : "#e9ede4"} />
          {step >= 1 && <rect x={36 + i * 34} y="190" width="28" height="12" fill={i === 6 ? "#ffb454" : "#566252"} />}
        </g>
      ))}
      {step === 2 && <rect x="30" y="180" width="342" height="32" fill="none" stroke="#b8dd74" strokeWidth="3" />}
      {step === 3 && <polygon points="254,118 270,90 238,90" fill="#ffb454" />}
      {step === 4 && <circle cx="254" cy="140" r="21" fill="none" stroke="#b8dd74" strokeWidth="4" />}
    </svg>
  );
}

export default function Replay() {
  const [step, setStep] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(can3D()); }, []);
  return (
    <figure className="replay">
      <Stage on={on} className="replay-stage" fallback={<Diagram step={step} />}>{running => <div aria-hidden="true" className="fill"><Scene3D step={step} running={running} /></div>}</Stage>
      <figcaption>
        <div role="group" aria-label="Replay steps" className="actions">
          {steps.map(([t], i) => <button key={t} type="button" className="chip" aria-pressed={i === step} data-sfx="timeline" onClick={() => setStep(i)}>{i + 1}. {t}</button>)}
        </div>
        <p role="status">{steps[step][1]}</p>
      </figcaption>
    </figure>
  );
}
