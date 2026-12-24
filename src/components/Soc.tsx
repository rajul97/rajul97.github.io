"use client";
import { useState } from "react";
import { incidents, type Severity } from "@/data/synthetic";

const severities: Severity[] = ["High", "Medium", "Low"];
const statuses = ["New", "Investigating", "Closed"] as const;
type Status = (typeof statuses)[number];

export default function Soc() {
  const [severity, setSeverity] = useState<Severity | "All">("All");
  const [open, setOpen] = useState(incidents[0].id);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [verdict, setVerdict] = useState<Record<string, boolean>>({});
  const rows = incidents.filter(i => severity === "All" || i.severity === severity);
  const inc = incidents.find(i => i.id === open)!;
  const state = (id: string) => status[id] ?? "New";
  const hours = ["09", "10", "11"].map(h => ({ h, n: incidents.filter(i => i.time.startsWith(h)).length }));
  const pick = (id: string) => { setSeverity("All"); setOpen(id); };
  return (
    <div className="soc">
      <p className="flag soc-flag">Demonstration with invented data. This is not a live monitoring system.</p>
      <div className="soc-side">
        <div role="group" aria-label="Filter by severity" className="actions">
          {(["All", ...severities] as const).map(s => <button key={s} type="button" className="chip" aria-pressed={severity === s} data-sfx="select" onClick={() => setSeverity(s)}>{s} {s === "All" ? incidents.length : incidents.filter(i => i.severity === s).length}</button>)}
        </div>
        <ul className="queue" aria-label="Incident queue">
          {rows.map(i => (
            <li key={i.id}><button type="button" aria-pressed={open === i.id} data-sfx="incident" onClick={() => setOpen(i.id)}>
              <span className={`sev ${i.severity}`}>{i.severity}</span><strong>{i.title}</strong><span className="muted">{i.time}, {state(i.id)}</span>
            </button></li>
          ))}
        </ul>
        <h3 className="small-h">Incidents by hour</h3>
        <div className="hours">{hours.map(({ h, n }) => <div key={h}><span>{h}:00</span><i style={{ width: `${n * 28}%` }} /><b>{n}</b></div>)}</div>
      </div>
      <article className="soc-main" aria-live="polite">
        <h3>{inc.title}</h3>
        <p>{inc.summary}</p>
        <dl className="facts">
          {[["Incident", inc.id], ["Severity", inc.severity], ["Account", inc.account], ["Source address", inc.ip], ["Log source", inc.source]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          <div><dt><label htmlFor="inc-status">Status</label></dt><dd><select id="inc-status" value={state(inc.id)} onChange={e => setStatus(s => ({ ...s, [inc.id]: e.target.value as Status }))}>{statuses.map(s => <option key={s}>{s}</option>)}</select></dd></div>
        </dl>
        <h4>Timeline</h4>
        <ol className="events">{inc.events.map(([t, e]) => <li key={t + e}><time>{t}</time><span>{e}</span></li>)}</ol>
        {inc.related.length > 0 && <p>Related: {inc.related.map(r => <button key={r} type="button" className="link" onClick={() => pick(r)}>{r}, {incidents.find(i => i.id === r)!.title.toLowerCase()}</button>)}</p>}
        {verdict[inc.id] ? <p className="verdict"><strong>How I would close it:</strong> {inc.verdict}</p>
          : <button type="button" className="btn small" data-sfx="open" onClick={() => setVerdict(v => ({ ...v, [inc.id]: true }))}>Decide first, then show my verdict</button>}
      </article>
    </div>
  );
}
