"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { can3D, Stage } from "@/lib/three";
import type { Zone } from "./WorldScene";

const WorldScene = dynamic(() => import("./WorldScene"), { ssr: false, loading: () => <p className="loading">Loading the 3D room…</p> });
const areas: { id: Zone; name: string; text: string; href: string; go: string }[] = [
  { id: "servers", name: "Server racks", text: "Where the logs come from. The operations room takes invented alerts from here and lets you triage them.", href: "#soc", go: "Open the operations room" },
  { id: "network", name: "Network table", text: "Accounts, addresses and the links between them. This is where the sign-in investigation starts.", href: "#investigation", go: "Open the investigation lab" },
  { id: "code", name: "Analyst desk", text: "Queries and scripts, with a plain explanation for each part.", href: "#code", go: "Open the code lab" },
  { id: "evidence", name: "Evidence bench", text: "Finished labs with screenshots, methods and limits.", href: "#projects", go: "Open the projects" },
  { id: "credentials", name: "Credential wall", text: "Certifications with links to the issuer's own page.", href: "#certifications", go: "Open the certifications" },
];

export default function World() {
  const [on, setOn] = useState(false);
  const [zone, setZone] = useState<Zone | null>(null);
  const labels = useRef<Record<string, HTMLElement | null>>({});
  useEffect(() => { setOn(can3D()); }, []);
  const area = areas.find(a => a.id === zone);
  return (
    <section id="world" className="world" aria-labelledby="world-title">
      <div className="wrap world-head">
        <h2 id="world-title">Enter the security world</h2>
        <p>Every object in this room opens a part of the portfolio. Pick one in the scene or from the list.</p>
      </div>
      <div className="world-stage">
        <Stage on={on} className="fill" fallback={<img src="/models/world.webp" width={1600} height={900} alt="" loading="lazy" />}>
          {running => <><div aria-hidden="true" className="fill"><WorldScene running={running} zone={zone} onPick={setZone} labels={labels} /></div>
            <div aria-hidden="true" className="tags">{areas.map(a => <button key={a.id} type="button" tabIndex={-1} data-sfx="select" ref={el => { labels.current[a.id] = el; }} onClick={() => setZone(a.id)}>{a.name}</button>)}</div></>}
        </Stage>
        {area && (
          <div className="panel world-panel" role="status">
            <h3>{area.name}</h3><p>{area.text}</p>
            <div className="actions"><a className="btn primary small" href={area.href} data-sfx="open">{area.go}</a><button type="button" className="btn small" onClick={() => setZone(null)}>Back to the room</button></div>
          </div>
        )}
      </div>
      <div className="wrap world-list" role="group" aria-label="Areas of the room">
        {areas.map(a => <button key={a.id} type="button" className="chip" aria-pressed={zone === a.id} data-sfx="select" onClick={() => setZone(a.id)}>{a.name}</button>)}
        <button type="button" className="link" aria-pressed={!on} onClick={() => { setOn(v => !v); }}>{on ? "Use a still image" : "Use 3D"}</button>
      </div>
    </section>
  );
}
