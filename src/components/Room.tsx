"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { can3D, Stage } from "@/lib/three";

const RoomScene = dynamic(() => import("./RoomScene"), { ssr: false });

/** Decorative 3D room. The still image stays underneath while the model loads, or on its own when 3D is off. */
export default function Room() {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(can3D()); }, []);
  return (
    <div className="room" aria-hidden="true">
      <img src="/models/hero.webp" width={1600} height={900} alt="" fetchPriority="high" />
      <Stage on={on} className="fill" fallback={null}>{running => <RoomScene running={running} />}</Stage>
    </div>
  );
}
