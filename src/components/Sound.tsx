"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { narrations } from "@/content";

const TOUR = ["intro", "sentinel", "soclab", "next"];
// Notes for interface sounds, chosen by the data-sfx attribute of the clicked control.
const NOTES: Record<string, number[]> = { enter: [330, 495, 660], open: [440, 660], incident: [520, 390], timeline: [590], card: [740, 990], select: [660] };

// Sound only starts from a click. No microphone, no recording, no audio files.
export default function Sound() {
  const [open, setOpen] = useState(false);
  const [mute, setMute] = useState(false);
  const [ambient, setAmbient] = useState(false);
  const [effects, setEffects] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const [rate, setRate] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voice, setVoice] = useState("");
  const [now, setNow] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [note, setNote] = useState("");
  const ctx = useRef<AudioContext | null>(null);
  const master = useRef<GainNode | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const session = useRef(0);
  const level = mute ? 0 : volume;

  const engine = useCallback(() => {
    if (!ctx.current) {
      const c = ctx.current = new AudioContext();
      master.current = c.createGain(); analyser.current = c.createAnalyser(); analyser.current.fftSize = 256;
      master.current.connect(analyser.current).connect(c.destination);
    }
    void ctx.current.resume();
    return ctx.current;
  }, []);
  useEffect(() => { if (master.current) master.current.gain.value = level; }, [level, ambient, effects]);

  // Ambience: three soft oscillators through a slowly moving low-pass filter.
  useEffect(() => {
    if (!ambient) return;
    const c = engine(); master.current!.gain.value = level;
    const gain = c.createGain(), filter = c.createBiquadFilter(), lfo = c.createOscillator(), depth = c.createGain();
    gain.gain.setValueAtTime(0, c.currentTime); gain.gain.linearRampToValueAtTime(0.09, c.currentTime + 2);
    filter.type = "lowpass"; filter.frequency.value = 420; lfo.frequency.value = 0.07; depth.gain.value = 180;
    lfo.connect(depth).connect(filter.frequency); filter.connect(gain).connect(master.current!);
    const osc = [55, 82.4, 110.3, 164.8].map((f, i) => { const o = c.createOscillator(); o.type = i % 2 ? "triangle" : "sine"; o.frequency.value = f; o.connect(filter); o.start(); return o; });
    lfo.start();
    let frame = 0; const data = new Uint8Array(128);
    const draw = () => {
      analyser.current!.getByteTimeDomainData(data);
      const peak = data.reduce((m, v) => Math.max(m, Math.abs(v - 128)), 0) / 128;
      if (meter.current) meter.current.style.transform = `scaleX(${Math.min(1, peak * 4)})`;
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(frame); [...osc, lfo].forEach(o => o.stop()); gain.disconnect(); };
  }, [ambient, engine]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!effects) return;
    const click = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("button, a"); if (!el) return;
      const c = engine();
      (NOTES[el.dataset.sfx ?? ""] ?? [560]).forEach((f, i) => {
        const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + i * 0.06;
        o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.14, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        o.connect(g).connect(master.current!); o.start(t); o.stop(t + 0.15);
      });
    };
    addEventListener("click", click);
    return () => removeEventListener("click", click);
  }, [effects, engine]);

  const stopVoice = useCallback(() => { session.current++; window.speechSynthesis?.cancel(); setNow(null); setPaused(false); }, []);
  const speak = useCallback((ids: string[]) => {
    if (!("speechSynthesis" in window)) { setOpen(true); setNow(ids[0]); setNote("This browser has no speech support. The transcript is below."); return; }
    const run = ++session.current; speechSynthesis.cancel(); setPaused(false); setNote("");
    const next = ([id, ...rest]: string[]) => {
      if (run !== session.current) return;
      if (!id) { setNow(null); return; }
      setNow(id);
      const u = new SpeechSynthesisUtterance(narrations[id].text);
      u.lang = "en-GB"; u.volume = level; u.rate = rate;
      const v = speechSynthesis.getVoices().find(x => x.voiceURI === voice); if (v) { u.voice = v; u.lang = v.lang; }
      u.onend = () => next(rest); u.onerror = () => { if (run === session.current) { setNote("Speech could not start in this browser. The transcript is below."); } };
      speechSynthesis.speak(u);
    };
    next(ids);
  }, [level, rate, voice]);

  useEffect(() => {
    const on = (e: Event) => { setOpen(true); speak([(e as CustomEvent<string>).detail]); };
    addEventListener("narrate", on);
    return () => removeEventListener("narrate", on);
  }, [speak]);

  useEffect(() => {
    const load = () => setVoices(window.speechSynthesis?.getVoices().filter(v => v.lang.startsWith("en")) ?? []);
    load(); window.speechSynthesis?.addEventListener?.("voiceschanged", load);
    const hide = () => { if (document.hidden) { void ctx.current?.suspend(); stopVoice(); } else void ctx.current?.resume(); };
    document.addEventListener("visibilitychange", hide);
    return () => { window.speechSynthesis?.removeEventListener?.("voiceschanged", load); document.removeEventListener("visibilitychange", hide); window.speechSynthesis?.cancel(); };
  }, [stopVoice]);

  return (
    <div className="sound" onKeyDown={e => e.key === "Escape" && setOpen(false)}>
      <button type="button" className="btn small" aria-expanded={open} aria-controls="sound-panel" onClick={() => setOpen(o => !o)}>Sound</button>
      {open && (
        <div id="sound-panel" className="panel sound-panel" role="region" aria-label="Sound settings">
          <div className="actions">
            <button type="button" className="btn small primary" onClick={() => speak(TOUR)}>Play guided tour</button>
            {now && !note && <button type="button" className="btn small" onClick={() => { if (paused) speechSynthesis.resume(); else speechSynthesis.pause(); setPaused(!paused); }}>{paused ? "Resume" : "Pause"}</button>}
            <button type="button" className="btn small" onClick={() => { stopVoice(); setAmbient(false); setEffects(false); }}>Stop all</button>
          </div>
          {note && <p role="status">{note}</p>}
          <label><input type="checkbox" checked={mute} onChange={e => { setMute(e.target.checked); if (e.target.checked) stopVoice(); }} /> Mute everything</label>
          <label><input type="checkbox" checked={ambient} onChange={e => setAmbient(e.target.checked)} /> Room ambience</label>
          {ambient && <span className="meter" aria-hidden="true"><span ref={meter} /></span>}
          <label><input type="checkbox" checked={effects} onChange={e => setEffects(e.target.checked)} /> Interface sounds</label>
          <label className="slider">Volume<input type="range" min={0} max={1} step={0.05} value={volume} onChange={e => setVolume(Number(e.target.value))} /></label>
          <label className="slider">Speech rate<input type="range" min={0.7} max={1.4} step={0.1} value={rate} onChange={e => setRate(Number(e.target.value))} /></label>
          {voices.length > 0 && <label className="slider">Voice<select value={voice} onChange={e => setVoice(e.target.value)}><option value="">Browser default</option>{voices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}</select></label>}
          <p className="muted"><strong>Transcript, {narrations[now ?? "intro"].title.toLowerCase()}:</strong> {narrations[now ?? "intro"].text}</p>
        </div>
      )}
    </div>
  );
}
