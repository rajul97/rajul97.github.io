"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { narration } from "@/content";

// Sound only starts from a click. No microphone, no recording, no audio files.
export default function Sound() {
  const [open, setOpen] = useState(false);
  const [ambient, setAmbient] = useState(false);
  const [effects, setEffects] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const master = useRef<GainNode | null>(null);
  const bed = useRef<OscillatorNode[]>([]);

  const engine = useCallback(() => {
    if (!ctx.current) {
      ctx.current = new AudioContext();
      master.current = ctx.current.createGain();
      master.current.connect(ctx.current.destination);
    }
    void ctx.current.resume();
    return ctx.current;
  }, []);

  useEffect(() => { if (master.current) master.current.gain.value = volume; }, [volume, ambient, effects]);

  useEffect(() => {
    if (!ambient) return;
    const c = engine();
    master.current!.gain.value = volume;
    const gain = c.createGain(); gain.gain.value = 0.05; gain.connect(master.current!);
    bed.current = [110, 164.8, 220.4].map(f => { const o = c.createOscillator(); o.frequency.value = f; o.connect(gain); o.start(); return o; });
    return () => { bed.current.forEach(o => o.stop()); gain.disconnect(); };
  }, [ambient, engine]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!effects) return;
    const click = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("button, a")) return;
      const c = engine(), o = c.createOscillator(), g = c.createGain();
      o.frequency.value = 660;
      g.gain.setValueAtTime(0.12, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.08);
      o.connect(g).connect(master.current!); o.start(); o.stop(c.currentTime + 0.09);
    };
    addEventListener("click", click);
    return () => removeEventListener("click", click);
  }, [effects, engine]);

  useEffect(() => {
    const hide = () => {
      if (document.hidden) { void ctx.current?.suspend(); window.speechSynthesis?.cancel(); setSpeaking(false); setPaused(false); }
      else void ctx.current?.resume();
    };
    document.addEventListener("visibilitychange", hide);
    return () => { document.removeEventListener("visibilitychange", hide); window.speechSynthesis?.cancel(); };
  }, []);

  const speak = () => {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(narration);
    u.lang = "en-GB"; u.volume = volume;
    u.onend = u.onerror = () => { setSpeaking(false); setPaused(false); };
    speechSynthesis.speak(u); setSpeaking(true); setPaused(false);
  };

  return (
    <div className="sound" onKeyDown={e => e.key === "Escape" && setOpen(false)}>
      <button type="button" className="btn small" aria-expanded={open} aria-controls="sound-panel" onClick={() => setOpen(o => !o)}>Sound</button>
      {open && (
        <div id="sound-panel" className="panel sound-panel">
          <label><input type="checkbox" checked={ambient} onChange={e => setAmbient(e.target.checked)} /> Ambient tone</label>
          <label><input type="checkbox" checked={effects} onChange={e => setEffects(e.target.checked)} /> Click sounds</label>
          <label className="slider">Volume<input type="range" min={0} max={1} step={0.05} value={volume} onChange={e => setVolume(Number(e.target.value))} /></label>
          <div className="actions">
            <button type="button" className="btn small primary" onClick={speak}>Play introduction</button>
            {speaking && <button type="button" className="btn small" onClick={() => { paused ? speechSynthesis.resume() : speechSynthesis.pause(); setPaused(!paused); }}>{paused ? "Resume" : "Pause"}</button>}
            {speaking && <button type="button" className="btn small" onClick={() => { speechSynthesis.cancel(); setSpeaking(false); }}>Stop</button>}
          </div>
          <p className="muted"><strong>Transcript:</strong> {narration}</p>
        </div>
      )}
    </div>
  );
}
