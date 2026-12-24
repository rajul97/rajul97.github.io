"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { profile } from "@/content";
import { can3D, Stage } from "@/lib/three";
import Listen from "./Listen";

const PortraitScene = dynamic(() => import("./PortraitScene"), { ssr: false });
const Still = () => <img src="/portrait/still.webp" width={1006} height={1128} alt="" fetchPriority="high" />;

export default function Hero() {
  const [on, setOn] = useState(false);
  const [intro, setIntro] = useState(false);
  const [skip, setSkip] = useState(false);
  useEffect(() => {
    if (!can3D()) return;
    setOn(true); setIntro(true);
    const t = setTimeout(() => setIntro(false), 4500);
    return () => clearTimeout(t);
  }, []);
  return (
    <section id="home" className="hero" aria-label="Introduction">
      <div className="hero-portrait" role="img" aria-label="Portrait of Rajul Gupta with lines of security code projected across one side of his face">
        <Stage on={on} className="fill" fallback={<Still />}>{running => <PortraitScene running={running} skip={skip} />}</Stage>
      </div>
      <div className="wrap hero-text">
        <h1>{profile.name}</h1>
        <p className="role">{profile.role}</p>
        <p className="degree">{profile.degree}</p>
        <p className="tagline">{profile.tagline[0]}<br />{profile.tagline[1]}</p>
        <div className="actions">
          <a className="btn primary" href="#world" data-sfx="enter">Enter my world</a>
          <a className="btn" href="#projects">View my projects</a>
          <a className="btn" href={profile.cv} download>Download my CV</a>
        </div>
        <div className="actions quiet">
          <Listen id="intro" label="Listen to my introduction" />
          {intro && !skip && <button type="button" className="link" onClick={() => setSkip(true)}>Skip intro</button>}
        </div>
      </div>
    </section>
  );
}
