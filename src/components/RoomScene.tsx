"use client";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

type V3 = [number, number, number];
const LINKS: [V3, V3][] = [[[-4.6, 2.6, -4.1], [0, 1.95, -0.9]], [[0, 1.95, -0.9], [4.7, 1.3, -1.3]]];

function Facility() {
  const gltf = useLoader(GLTFLoader, "/models/world.glb");
  const [room, props, screens] = useLoader(THREE.TextureLoader, ["/models/room.webp", "/models/props.webp", "/models/screens.webp"]);
  const meshes = useMemo(() => {
    [room, props, screens].forEach(t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; t.needsUpdate = true; });
    const out: [string, THREE.BufferGeometry, THREE.MeshBasicMaterial][] = [];
    gltf.scene.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return;
      const n = o.name || o.parent!.name;
      out.push([n, o.geometry, new THREE.MeshBasicMaterial({ map: n === "room" ? room : n === "screens" ? screens : props, toneMapped: false })]);
    });
    return out;
  }, [gltf, room, props, screens]);
  const curves = useMemo(() => LINKS.map(([a, b]) => new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a), new THREE.Vector3((a[0] + b[0]) / 2, 3.5, (a[2] + b[2]) / 2), new THREE.Vector3(...b))), []);
  const packets = useRef<(THREE.Mesh | null)[]>([]);
  const goal = useRef(new THREE.Vector3());
  useEffect(() => () => meshes.forEach(m => m[2].dispose()), [meshes]);
  useFrame(({ camera, pointer, clock, size }, dt) => {
    const cam = camera as THREE.PerspectiveCamera, t = clock.elapsedTime, wide = size.width >= 900;
    goal.current.set(0.2 + Math.sin(t * 0.12) * 0.35 + pointer.x * 0.4, 2.35 + pointer.y * 0.15, wide ? 5.6 : 4.6);
    cam.position.lerp(goal.current, 1 - Math.pow(0.1, Math.min(dt, 0.1)));
    cam.lookAt(0, 1.55, -1);
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(0.74 / cam.aspect, 0.42)));
    // On wide screens the table sits right of centre so the words on the left stay clear.
    if (wide) cam.setViewOffset(size.width, size.height, -size.width * 0.2, 0, size.width, size.height); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    packets.current.forEach((p, i) => { if (p) curves[i % 2].getPoint((t * 0.14 + i * 0.37) % 1, p.position); });
  });
  return (
    <>
      {meshes.map(([n, g, m]) => <mesh key={n} geometry={g} material={m} />)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} ref={el => { packets.current[i] = el; }}><sphereGeometry args={[0.028, 10, 8]} /><meshBasicMaterial color={i === 3 ? "#ffb454" : "#cdeb8f"} toneMapped={false} /></mesh>)}
    </>
  );
}

export default function RoomScene({ running }: { running: boolean }) {
  return (
    <Canvas dpr={[1, 1.75]} gl={{ alpha: true }} frameloop={running ? "always" : "never"} camera={{ position: [0.2, 2.35, 5.6], near: 0.1, far: 40 }} eventPrefix="client" eventSource={document.body}>
      <Suspense fallback={null}><Facility /></Suspense>
    </Canvas>
  );
}
