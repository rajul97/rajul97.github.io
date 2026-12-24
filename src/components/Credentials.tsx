"use client";
import { useState } from "react";
import { credentials } from "@/content";

export default function Credentials() {
  const [open, setOpen] = useState<string | null>(null);
  return <>{[...new Set(credentials.map(c => c.group))].map(g => (
    <div key={g}><h3>{g}</h3><ul className="cards">
      {credentials.filter(c => c.group === g).map(c => {
        const on = open === c.name;
        return (
          <li key={c.name} className={on ? "card open" : "card"}>
            <div className="card-in">
              <button type="button" className="face front" aria-expanded={on} data-sfx="card" onClick={() => setOpen(c.name)} inert={on}>
                <span className="by">{c.by}</span><strong>{c.name}</strong><span className="more">Show details</span>
              </button>
              <div className="face back" inert={!on}>
                <p>{c.about}</p>
                <div className="actions"><a href={c.url}>Verify with issuer<span className="sr-only">: {c.name}</span></a><button type="button" className="link" onClick={() => setOpen(null)}>Turn back</button></div>
              </div>
            </div>
          </li>
        );
      })}
    </ul></div>
  ))}</>;
}
