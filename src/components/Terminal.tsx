"use client";
import { useEffect, useRef, useState } from "react";
import { certifications, profile, projects, skills } from "@/content";

// A lookup table only. Nothing typed here is executed or sent anywhere.
const commands: Record<string, () => string> = {
  help: () => "Commands: help, projects, skills, certs, contact, clear",
  projects: () => projects.map(p => `${p.title} (${p.status})`).join("\n"),
  skills: () => Object.entries(skills).map(([k, v]) => `${k}: ${v.join(", ")}`).join("\n"),
  certs: () => certifications.map(c => `${c.name}, ${c.by}`).join("\n"),
  contact: () => `${profile.email}\n${profile.linkedin}\n${profile.github}`,
};

export default function Terminal() {
  const [lines, setLines] = useState<string[]>(["Simulated terminal. Type help and press Enter."]);
  const [value, setValue] = useState("");
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => { log.current?.scrollTo(0, log.current.scrollHeight); }, [lines]);

  return (
    <form className="terminal" onSubmit={e => {
      e.preventDefault();
      const cmd = value.trim().toLowerCase();
      setValue("");
      if (!cmd) return;
      if (cmd === "clear") return setLines([]);
      const out = Object.hasOwn(commands, cmd) ? commands[cmd]() : `Unknown command. Type help.`;
      setLines(l => [...l, `> ${cmd}`, out].slice(-40));
    }}>
      <div ref={log} role="log" aria-live="polite" tabIndex={0}>{lines.map((l, i) => <p key={i}>{l}</p>)}</div>
      <label><span aria-hidden="true">&gt;</span><span className="sr-only">Terminal command</span>
        <input value={value} onChange={e => setValue(e.target.value)} autoComplete="off" spellCheck={false} maxLength={40} />
      </label>
    </form>
  );
}
