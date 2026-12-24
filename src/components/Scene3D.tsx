"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SPRAY_IP } from "@/data/synthetic";

const BLUE = "#4d8dff", AMBER = "#ffab3d", TEAL = "#3fe0c8", RED = "#ff5a6a", METAL = "#2a3b60", DARK = "#111d35", BG = "#0a1222";
const HIT = 6, N = 10, TRAIL = 6, PERIOD = 2.4;
const accountX = (i: number) => (i - 4.5) * 0.82;
const SOURCE = new THREE.Vector3(-4.3, 2.6, 0.2);
const curve = (i: number) => new THREE.QuadraticBezierCurve3(SOURCE, new THREE.Vector3((SOURCE.x + accountX(i)) / 2, 4.1, -0.4), new THREE.Vector3(accountX(i), 0.95, -1.6));
const VIEWS: [number, number, number][] = [[0, 5.0, 11.4], [-1.6, 4.0, 11], [0.3, 5.4, 10.2], [2.2, 4.0, 9.6], [1.2, 3.6, 9.4]];
const LOOK: [number, number, number][] = [[0, 0.9, -0.4], [-0.3, 0.5, 0], [0, 0.3, 0.6], [0.7, 1.2, -1], [0.6, 0.8, -0.9]];

/** Text or graphics drawn once on a 2D canvas and used as a texture. No font or image downloads. */
function useDrawn(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}
const useGlow = () => useDrawn(64, 64, g => {
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.3, "rgba(255,255,255,0.45)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
});

function Label({ text, color = "#dbe6ff", position, width = 1.6 }: { text: string; color?: string; position: [number, number, number]; width?: number }) {
  const map = useDrawn(512, 96, g => {
    g.font = "600 46px 'IBM Plex Mono', monospace"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = color; g.fillText(text, 256, 50);
  });
  return <sprite position={position} scale={[width, width * 96 / 512, 1]}><spriteMaterial map={map} transparent depthWrite={false} fog={false} /></sprite>;
}

function Screen({ position, rotation, kind }: { position: [number, number, number]; rotation: number; kind: number }) {
  const map = useDrawn(256, 160, g => {
    g.fillStyle = "#08101f"; g.fillRect(0, 0, 256, 160);
    g.fillStyle = "#4d8dff"; g.fillRect(10, 10, 110, 8);
    if (kind === 0) for (let i = 0; i < 9; i++) { g.fillStyle = i === 6 ? "#ffab3d" : "#38548c"; g.fillRect(10, 30 + i * 13, 90 + ((i * 53) % 130), 6); }
    if (kind === 1) for (let i = 0; i < 10; i++) { const h = i === 6 ? 110 : 20 + ((i * 37) % 60); g.fillStyle = i === 6 ? "#ffab3d" : "#4d8dff"; g.fillRect(14 + i * 23, 148 - h, 15, h); }
    if (kind === 2) { g.strokeStyle = "#3fe0c8"; g.lineWidth = 4; g.beginPath(); [120, 108, 114, 96, 104, 40, 92, 100, 110].forEach((y, i) => i ? g.lineTo(10 + i * 30, y) : g.moveTo(10, y)); g.stroke(); }
  });
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh><boxGeometry args={[1.14, 0.74, 0.05]} /><meshStandardMaterial color={METAL} metalness={0.6} roughness={0.4} /></mesh>
      <mesh position={[0, 0, 0.03]}><planeGeometry args={[1.06, 0.66]} /><meshBasicMaterial map={map} toneMapped={false} /></mesh>
      <mesh position={[0, -0.48, -0.03]}><boxGeometry args={[0.08, 0.24, 0.06]} /><meshStandardMaterial color={METAL} /></mesh>
    </group>
  );
}

function Racks() {
  const leds = useRef<THREE.InstancedMesh>(null!);
  const racks = [-7.4, -6, 6, 7.4];
  useEffect(() => {
    const d = new THREE.Object3D();
    for (let i = 0; i < racks.length * 24; i++) {
      d.position.set(racks[Math.floor(i / 24)] - 0.3 + (i % 3) * 0.16, 0.25 + Math.floor((i % 24) / 3) * 0.36, -3.98);
      d.updateMatrix(); leds.current.setMatrixAt(i, d.matrix);
    }
    leds.current.instanceMatrix.needsUpdate = true;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const color = useRef(new THREE.Color());
  useFrame(({ clock }) => {
    const t = Math.floor(clock.elapsedTime * 3);
    for (let i = 0; i < racks.length * 24; i++) leds.current.setColorAt(i, color.current.set((i * 7 + t) % 11 === 0 ? TEAL : (i * 5 + t) % 7 === 0 ? BLUE : "#1b2c4f"));
    leds.current.instanceColor!.needsUpdate = true;
  });
  return (
    <>
      {racks.map(x => <mesh key={x} position={[x, 1.55, -4.4]}><boxGeometry args={[1.1, 3.2, 0.8]} /><meshStandardMaterial color={DARK} metalness={0.5} roughness={0.5} /></mesh>)}
      <instancedMesh ref={leds} args={[undefined, undefined, racks.length * 24]}><boxGeometry args={[0.09, 0.05, 0.02]} /><meshBasicMaterial toneMapped={false} /></instancedMesh>
    </>
  );
}

function World({ step }: { step: number }) {
  const glow = useGlow();
  const curves = useMemo(() => Array.from({ length: N }, (_, i) => curve(i)), []);
  const arcs = useMemo(() => {
    const material = new THREE.LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0.16 });
    return curves.map(c => new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(48)), material));
  }, [curves]);
  const dust = useMemo(() => {
    const p = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) p.set([((i * 73) % 160) / 10 - 8, ((i * 37) % 50) / 10, ((i * 91) % 90) / 10 - 5], i * 3);
    return new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(p, 3));
  }, []);
  useEffect(() => () => { arcs.forEach(a => a.geometry.dispose()); (arcs[0].material as THREE.Material).dispose(); dust.dispose(); }, [arcs, dust]);

  const trail = useRef<(THREE.Sprite | null)[]>([]);
  const cores = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const halos = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const arcGroup = useRef<THREE.Group>(null!);
  const logs = useRef<THREE.Group>(null!);
  const scan = useRef<THREE.Group>(null!);
  const alert = useRef<THREE.Group>(null!);
  const shield = useRef<THREE.Group>(null!);
  const light = useRef<THREE.PointLight>(null!);
  const motes = useRef<THREE.Points>(null!);
  const look = useRef(new THREE.Vector3(...LOOK[0]));
  const v = useRef(new THREE.Vector3());
  const { size } = useThree();

  useFrame(({ clock, camera, pointer }, dt) => {
    const t = clock.elapsedTime, k = 1 - Math.pow(0.03, Math.min(dt, 0.1));
    const cam = camera as THREE.PerspectiveCamera;
    const wide = size.width >= 900;
    camera.position.lerp(v.current.set(...VIEWS[step]).add({ x: pointer.x * 0.5, y: pointer.y * 0.25, z: 0 } as THREE.Vector3), k);
    look.current.lerp(v.current.set(...LOOK[step]), k);
    camera.lookAt(look.current);
    // Wide screens keep the left side free for text, so the scene is framed to the right of it.
    const tanH = wide ? 0.82 : 0.56;
    const fov = THREE.MathUtils.radToDeg(2 * Math.atan(tanH / cam.aspect));
    cam.fov = fov;
    if (wide) cam.setViewOffset(size.width, size.height, -size.width * 0.2, 0, size.width, size.height);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();

    const arrived: number[] = [];
    for (let i = 0; i < N; i++) {
      const p = (t / PERIOD + i / N) % 1;
      arrived[i] = p;
      for (let j = 0; j < TRAIL; j++) {
        const s = trail.current[i * TRAIL + j]; if (!s) continue;
        const q = p - j * 0.022;
        s.visible = step < 3 && q >= 0;
        if (s.visible) curves[i].getPoint(q, s.position);
      }
      const flash = step < 3 ? (p < 0.16 ? 1 - p / 0.16 : 0) : 0;
      const bad = i === HIT ? (step >= 3 ? AMBER : TEAL) : RED;
      const mat = cores.current[i];
      if (mat) {
        mat.emissive.set(flash > 0 || (step >= 3 && i === HIT) ? bad : BLUE);
        mat.emissiveIntensity = 0.25 + flash * 1.6 + (step >= 3 && i === HIT ? 1 : 0);
      }
      halos.current[i]?.color.set(flash > 0 || (step >= 3 && i === HIT) ? bad : BLUE);
    }
    arcGroup.current.visible = step < 3;
    logs.current.visible = step >= 1;
    scan.current.visible = step === 2;
    scan.current.position.x = Math.sin(t * 0.9) * 3.7;
    alert.current.visible = step === 3;
    alert.current.rotation.y = t;
    shield.current.visible = step === 4;
    shield.current.rotation.y = t * 0.5;
    light.current.intensity = step === 3 ? 14 + Math.sin(t * 5) * 8 : 0;
    motes.current.rotation.y = Math.sin(t * 0.05) * 0.2;
  });

  const hx = accountX(HIT);
  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 13, 24]} />
      <hemisphereLight args={["#b9ceff", "#0b1020", 1.5]} />
      <directionalLight position={[4, 8, 5]} intensity={1.8} />
      <pointLight position={[-5, 3, 2]} color={BLUE} intensity={12} />
      <pointLight ref={light} position={[hx, 2.6, -1]} color={AMBER} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]}><planeGeometry args={[60, 40]} /><meshStandardMaterial color="#0d1830" metalness={0.4} roughness={0.6} /></mesh>
      <gridHelper args={[60, 75, "#27406e", "#17274a"]} position={[0, -0.21, 0]} />
      <points ref={motes} geometry={dust}><pointsMaterial size={0.035} color="#7fa8ff" transparent opacity={0.5} /></points>
      <Racks />

      {/* the source of the spray */}
      <group position={SOURCE.toArray()}>
        <mesh position={[0, 0, -0.1]}><boxGeometry args={[1.15, 0.75, 0.06]} /><meshStandardMaterial color={METAL} metalness={0.6} roughness={0.35} /></mesh>
        <mesh position={[0, 0, -0.06]}><planeGeometry args={[1.05, 0.65]} /><meshBasicMaterial color="#4a1420" /></mesh>
        <mesh position={[0, -0.43, 0.25]}><boxGeometry args={[1.2, 0.07, 0.7]} /><meshStandardMaterial color={METAL} metalness={0.6} roughness={0.35} /></mesh>
        <sprite scale={[2.2, 2.2, 1]}><spriteMaterial map={glow} color={RED} transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
        <Label text={SPRAY_IP} color="#ff9aa5" position={[0, 0.72, 0]} width={2} />
      </group>

      <group ref={arcGroup}>
        {arcs.map((a, i) => <primitive key={i} object={a} />)}
      </group>
      {Array.from({ length: N * TRAIL }, (_, n) => {
        const j = n % TRAIL, s = 0.42 * (1 - j / TRAIL);
        return <sprite key={n} ref={el => { trail.current[n] = el; }} scale={[s, s, 1]}><spriteMaterial map={glow} color={j ? BLUE : "#cfe0ff"} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>;
      })}

      {/* ten invented accounts */}
      {Array.from({ length: N }, (_, i) => (
        <group key={i} position={[accountX(i), 0, -1.6]}>
          <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.32, 0.36, 0.2, 6]} /><meshStandardMaterial color={METAL} metalness={0.7} roughness={0.3} /></mesh>
          <mesh position={[0, 0.34, 0]}><capsuleGeometry args={[0.17, 0.3, 6, 14]} /><meshStandardMaterial color="#1d2d52" metalness={0.5} roughness={0.35} /></mesh>
          <mesh position={[0, 0.85, 0]}><sphereGeometry args={[0.19, 24, 18]} /><meshStandardMaterial ref={el => { cores.current[i] = el; }} color="#16233f" emissive={BLUE} emissiveIntensity={0.25} /></mesh>
          <mesh position={[0, -0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.34, 0.4, 32]} /><meshBasicMaterial ref={el => { halos.current[i] = el; }} color={BLUE} toneMapped={false} /></mesh>
          <Label text={`user${String(i + 1).padStart(2, "0")}`} position={[0, 1.34 + (i % 2) * 0.24, 0]} width={1.45} />
        </group>
      ))}

      {/* sign-in log stacks */}
      <group ref={logs}>
        {Array.from({ length: N * 5 }, (_, n) => {
          const i = n % N, level = Math.floor(n / N), hot = i === HIT;
          return (
            <group key={n} position={[accountX(i), -0.12 + level * 0.13, 1.1]}>
              <mesh><boxGeometry args={[0.6, 0.08, 0.85]} /><meshStandardMaterial color={hot ? "#6b4416" : "#1c2c50"} emissive={hot ? AMBER : "#000000"} emissiveIntensity={0.35} metalness={0.5} roughness={0.4} /></mesh>
              <mesh position={[0, 0, 0.431]}><planeGeometry args={[0.46, 0.022]} /><meshBasicMaterial color={hot ? AMBER : BLUE} toneMapped={false} /></mesh>
            </group>
          );
        })}
        <Label text="sign-in logs" position={[0, -0.02, 2.05]} width={2} />
      </group>

      {/* the rule scans the logs */}
      <group ref={scan} position={[0, 0.3, 1.1]}>
        <mesh><boxGeometry args={[0.72, 1.1, 1.2]} /><meshBasicMaterial color={BLUE} transparent opacity={0.16} depthWrite={false} /></mesh>
        <lineSegments><edgesGeometry args={[new THREE.BoxGeometry(0.72, 1.1, 1.2)]} /><lineBasicMaterial color="#9cc0ff" /></lineSegments>
      </group>

      <group position={[hx, 0, -1.6]}>
        <group ref={alert}>
          <mesh position={[0, 2.1, 0]}><cylinderGeometry args={[0.16, 0.42, 3.6, 24, 1, true]} /><meshBasicMaterial color={AMBER} transparent opacity={0.2} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
          <mesh position={[0, 2.25, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.3, 0.55, 4]} /><meshStandardMaterial color={AMBER} emissive={AMBER} emissiveIntensity={1} /></mesh>
          <Label text="HIGH ALERT" color="#ffc778" position={[0, 2.95, 0]} width={1.9} />
        </group>
        <group ref={shield}>
          <mesh position={[0, 0.5, 0]}><icosahedronGeometry args={[0.82, 1]} /><meshBasicMaterial color={TEAL} wireframe transparent opacity={0.6} /></mesh>
          <mesh position={[0, 0.5, 0]}><icosahedronGeometry args={[0.8, 1]} /><meshBasicMaterial color={TEAL} transparent opacity={0.08} depthWrite={false} /></mesh>
          <Label text="contained" color="#8ff0e0" position={[0, 1.95, 0]} width={1.8} />
        </group>
      </group>

      {/* analyst desk */}
      <group position={[3.3, 0, 2.5]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.08, 0.1]}><boxGeometry args={[2.9, 0.1, 0.9]} /><meshStandardMaterial color={METAL} metalness={0.6} roughness={0.4} /></mesh>
        <Screen position={[-1.02, 0.74, 0]} rotation={0.3} kind={0} />
        <Screen position={[0.12, 0.74, -0.12]} rotation={0} kind={1} />
        <Screen position={[1.26, 0.74, 0]} rotation={-0.3} kind={2} />
      </group>
    </>
  );
}

export default function Scene3D({ step, running }: { step: number; running: boolean }) {
  return (
    <Canvas dpr={[1, 1.6]} frameloop={running ? "always" : "never"} camera={{ position: VIEWS[0], fov: 40 }} eventPrefix="client"
      eventSource={typeof document === "undefined" ? undefined : document.body}>
      <World step={step} />
    </Canvas>
  );
}
