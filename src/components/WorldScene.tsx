"use client";
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

type V3 = [number, number, number];
export const ZONES = ["servers", "network", "code", "evidence", "credentials"] as const;
export type Zone = (typeof ZONES)[number];
const HOME: [V3, V3] = [[0, 2.7, 7.2], [0, 1.65, -1]];
const VIEWS: Record<Zone, [V3, V3]> = {
  servers: [[-4.0, 1.8, -0.6], [-4.6, 1.35, -4.2]],
  network: [[0, 2.35, 2.4], [0, 1.25, -0.9]],
  code: [[4.0, 1.95, 1.5], [4.75, 1.1, -1.3]],
  evidence: [[-4.1, 2.0, 1.7], [-4.5, 0.95, -0.4]],
  credentials: [[3.7, 2.2, -1.1], [4.07, 2.2, -4.9]],
};
const ANCHOR: Record<Zone, V3> = { servers: [-4.6, 2.95, -4.1], network: [0, 2.35, -0.9], code: [4.7, 1.8, -1.3], evidence: [-4.5, 1.85, -0.4], credentials: [4.07, 3.55, -4.8] };
const LINKS: [V3, V3][] = [[[-4.6, 2.6, -4.1], [0, 1.95, -0.9]], [[0, 1.95, -0.9], [4.7, 1.3, -1.3]], [[-4.6, 2.6, -4.1], [-3.8, 1.1, -0.6]]];

function Facility({ zone, onPick, labels }: { zone: Zone | null; onPick: (z: Zone) => void; labels: RefObject<Record<string, HTMLElement | null>> }) {
  const gltf = useLoader(GLTFLoader, "/models/world.glb");
  const [roomMap, propMap, screenMap] = useLoader(THREE.TextureLoader, ["/models/room.webp", "/models/props.webp", "/models/screens.webp"]);
  const [hover, setHover] = useState<Zone | null>(null);
  const size = useThree(s => s.size);
  const meshes = useMemo(() => {
    [roomMap, propMap, screenMap].forEach(t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; t.needsUpdate = true; });
    const out: Record<string, { geometry: THREE.BufferGeometry; material: THREE.MeshBasicMaterial }> = {};
    gltf.scene.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return;
      const n = o.name || o.parent!.name;
      out[n] = { geometry: o.geometry, material: new THREE.MeshBasicMaterial({ map: n === "room" ? roomMap : n === "screens" ? screenMap : propMap, toneMapped: false }) };
    });
    return out;
  }, [gltf, roomMap, propMap, screenMap]);
  const curves = useMemo(() => LINKS.map(([a, b]) => new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, 3.5, (a[2] + b[2]) / 2), new THREE.Vector3(...b))), []);
  const lines = useMemo(() => curves.map(c => new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(40)), new THREE.LineBasicMaterial({ color: "#7d9a4c", transparent: true, opacity: 0.35 }))), [curves]);
  const packets = useRef<(THREE.Mesh | null)[]>([]);
  const look = useRef(new THREE.Vector3(...HOME[1]));
  const tmp = useRef(new THREE.Vector3());
  useEffect(() => () => {
    Object.values(meshes).forEach(m => m.material.dispose());
    lines.forEach(l => { l.geometry.dispose(); l.material.dispose(); });
  }, [meshes, lines]);
  useEffect(() => { document.body.style.cursor = hover ? "pointer" : ""; return () => { document.body.style.cursor = ""; }; }, [hover]);

  useFrame(({ camera, pointer, clock }, dt) => {
    const [pos, at] = zone ? VIEWS[zone] : HOME, k = 1 - Math.pow(0.06, Math.min(dt, 0.1)), t = clock.elapsedTime;
    camera.position.lerp(tmp.current.set(pos[0] + pointer.x * (zone ? 0.18 : 0.7), pos[1] + pointer.y * 0.15, pos[2]), k);
    look.current.lerp(tmp.current.set(...at), k);
    camera.lookAt(look.current);
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(0.74 / cam.aspect, 0.42))); cam.updateProjectionMatrix();
    for (const z of ZONES) {
      const m = meshes[z]?.material; if (m) { const v = THREE.MathUtils.lerp(m.color.r, zone === z || hover === z ? 1.3 : zone ? 0.62 : 1, k); m.color.setScalar(v); }
      const el = labels.current[z]; if (!el) continue;
      tmp.current.set(...ANCHOR[z]).project(camera);
      el.style.transform = `translate(-50%, -100%) translate(${(tmp.current.x * 0.5 + 0.5) * size.width}px, ${(0.5 - tmp.current.y * 0.5) * size.height}px)`;
      el.style.opacity = zone ? "0" : "1"; el.style.pointerEvents = zone ? "none" : "auto";
    }
    packets.current.forEach((p, i) => { if (p) curves[i % curves.length].getPoint((t * 0.16 + i * 0.37) % 1, p.position); });
  });
  return (
    <>
      {Object.entries(meshes).map(([n, m]) => {
        const z = (ZONES as readonly string[]).includes(n) ? n as Zone : n === "screens" ? "code" : null;
        const events = z ? {
          onClick: (e: ThreeEvent<MouseEvent>) => { if (e.delta > 6) return; e.stopPropagation(); onPick(z); },
          onPointerOver: (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(z); },
          onPointerOut: () => setHover(null),
        } : {};
        return <mesh key={n} geometry={m.geometry} material={m.material} {...events} />;
      })}
      {lines.map((l, i) => <primitive key={i} object={l} />)}
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} ref={el => { packets.current[i] = el; }}><sphereGeometry args={[0.028, 10, 8]} /><meshBasicMaterial color={i === 4 ? "#ffb454" : "#cdeb8f"} toneMapped={false} /></mesh>)}
    </>
  );
}

export default function WorldScene(props: { running: boolean; zone: Zone | null; onPick: (z: Zone) => void; labels: RefObject<Record<string, HTMLElement | null>> }) {
  return (
    <Canvas dpr={[1, 1.75]} frameloop={props.running ? "always" : "never"} camera={{ position: HOME[0], near: 0.1, far: 40 }}>
      <color attach="background" args={["#0b0d0d"]} />
      <Suspense fallback={null}><Facility {...props} /></Suspense>
    </Canvas>
  );
}
