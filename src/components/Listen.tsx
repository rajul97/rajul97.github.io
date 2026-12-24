"use client";
/** Asks the Sound panel to read one narration. Nothing plays without this click. */
export default function Listen({ id, label = "Listen" }: { id: string; label?: string }) {
  return <button type="button" className="link" onClick={() => dispatchEvent(new CustomEvent("narrate", { detail: id }))}>{label}</button>;
}
