"use client";
import { useState } from "react";
import { skills, type Level } from "@/content";

const levels: Level[] = ["Hands-on in labs", "Coursework, internship or lab familiarity", "Learning now"];
export default function Skills() {
  const [name, setName] = useState(skills[0].name);
  const s = skills.find(x => x.name === name)!;
  return (
    <div className="skillmap">
      <div>
        {levels.map(l => (
          <div key={l}><h3>{l}</h3><div className="actions" role="group" aria-label={l}>
            {skills.filter(x => x.level === l).map(x => <button key={x.name} type="button" className="chip" aria-pressed={x.name === name} data-sfx="select" onClick={() => setName(x.name)}>{x.name}</button>)}
          </div></div>
        ))}
      </div>
      <article className="panel" aria-live="polite">
        <h3>{s.name}</h3>
        <dl>
          <dt>What it does</dt><dd>{s.does}</dd>
          <dt>How I have used it</dt><dd>{s.used}</dd>
          <dt>Experience</dt><dd>{s.level}</dd>
        </dl>
        {s.proof && <p>Evidence: <a href={s.proof[1]}>{s.proof[0]}</a></p>}
      </article>
    </div>
  );
}
