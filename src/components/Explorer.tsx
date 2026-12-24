"use client";
import { useState } from "react";
import { failuresByIp, signIns, sprayIps } from "@/data/synthetic";

const titles = ["All sign-ins", "Find the spray", "Success after spray", "A user who mistyped"];

export default function Explorer() {
  const [q, setQ] = useState(1);
  const [threshold, setThreshold] = useState(5);

  const queries = [
    `SigninLogs_Demo\n| project TimeGenerated, UserPrincipalName, IPAddress, ResultType\n| order by TimeGenerated asc`,
    `SigninLogs_Demo\n| where ResultType == "50126"   // wrong user name or password\n| summarize Accounts = dcount(UserPrincipalName), Attempts = count()\n    by IPAddress, bin(TimeGenerated, 10m)\n| where Accounts >= ${threshold}`,
    `let Spray = SigninLogs_Demo\n    | where ResultType == "50126"\n    | summarize Accounts = dcount(UserPrincipalName) by IPAddress\n    | where Accounts >= ${threshold}\n    | project IPAddress;\nSigninLogs_Demo\n| where ResultType == "0" and IPAddress in (Spray)`,
    `SigninLogs_Demo\n| where UserPrincipalName == "user03@example.com"\n| order by TimeGenerated asc`,
  ];
  const lessons = [
    "Read the raw events first. Result code 0 is success and 50126 is a bad user name or password.",
    "Move the threshold. Set it to 1 and the person who mistyped is flagged too. Set it to 10 and the attack is missed.",
    "A success from a spraying address changes the priority: that account may be compromised.",
    "Two failures then a success from the usual office address, on one account, looks like a typing mistake.",
  ];

  const found = sprayIps(threshold);
  const events = (rows: typeof signIns) => ({ head: ["Time", "User", "IP address", "Result"], rows: rows.map(s => [s.time, s.user, s.ip, s.result]) });
  const table = [
    () => events(signIns),
    () => ({ head: ["IP address", "Accounts", "Attempts"], rows: failuresByIp().filter(r => r.accounts >= threshold).map(r => [r.ip, String(r.accounts), String(r.attempts)]) }),
    () => events(signIns.filter(s => s.result === "0" && found.includes(s.ip))),
    () => events(signIns.filter(s => s.user === "user03@example.com")),
  ][q]();

  return (
    <div className="panel">
      <div role="group" aria-label="Example queries" className="actions">
        {titles.map((t, i) => <button key={t} type="button" className={`btn small ${i === q ? "primary" : ""}`} aria-pressed={i === q} onClick={() => setQ(i)}>{t}</button>)}
      </div>
      {(q === 1 || q === 2) && (
        <label className="slider">Accounts threshold: <strong>{threshold}</strong>
          <input type="range" min={1} max={10} value={threshold} onChange={e => setThreshold(Number(e.target.value))} />
        </label>
      )}
      <pre tabIndex={0} aria-label="KQL query"><code>{queries[q]}</code></pre>
      <p>{lessons[q]}</p>
      <div className="scroll" tabIndex={0} role="region" aria-label="Query results">
        <table>
          <thead><tr>{table.head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p role="status" className="muted">{table.rows.length} {table.rows.length === 1 ? "row" : "rows"}. This page imitates the query results in your browser; it is not connected to Azure.</p>
    </div>
  );
}
