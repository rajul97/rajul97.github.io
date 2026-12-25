"use client";
import { ContactShadows, Environment, Lightformer, OrbitControls, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { Machine } from "@/content";

type V3 = [number, number, number];

const GREEN = "#1d5a43", DEEP = "#12392a", PALE = "#e6ede7", INK = "#18211c", GLOW = "#8fe3b4", RED = "#d3202c";

/** Where each machine stands on the plate, and which way it faces. */
const SPOTS: Record<Machine, { at: V3; turn: number }> = {
  kali: { at: [-1.95, 0, 1.35], turn: 0.5 },
  target: { at: [-1.75, 0, -1.35], turn: 0.55 },
  wazuh: { at: [0.2, 0, -0.25], turn: 0.15 },
  splunk: { at: [2.05, 0, -1.2], turn: -0.35 },
  windows: { at: [1.75, 0, 1.45], turn: -0.3 },
};

const metal = { roughness: 0.32, metalness: 0.55 };
const satin = { roughness: 0.42, metalness: 0.05 };

function Screen({ size, children, ...rest }: { size: [number, number]; children: ReactNode; position?: V3; rotation?: V3 }) {
  return (
    <group {...rest}>
      <mesh><planeGeometry args={size} /><meshStandardMaterial color="#0c1a14" roughness={0.18} metalness={0.1} /></mesh>
      <group position={[0, 0, 0.012]}>{children}</group>
    </group>
  );
}

const Bar = ({ at, size, color = GLOW }: { at: V3; size: V3; color?: string }) => (
  <mesh position={at}><boxGeometry args={size} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} roughness={0.5} /></mesh>
);

function Laptop() {
  const lines = [0.5, 0.32, 0.62, 0.24, 0.44];
  return (
    <group>
      <RoundedBox args={[1.25, 0.07, 0.85]} radius={0.03} position={[0, 0.05, 0]} castShadow receiveShadow><meshStandardMaterial color="#c9d2cb" {...metal} /></RoundedBox>
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 11 }, (_, c) => (
        <mesh key={`${r}-${c}`} position={[-0.5 + c * 0.1, 0.092, -0.24 + r * 0.1]}><boxGeometry args={[0.078, 0.016, 0.076]} /><meshStandardMaterial color={INK} roughness={0.6} /></mesh>
      )))}
      <mesh position={[0, 0.088, 0.29]}><boxGeometry args={[0.36, 0.006, 0.19]} /><meshStandardMaterial color="#aeb9b1" {...metal} /></mesh>
      <group position={[0, 0.09, -0.41]} rotation={[-0.28, 0, 0]}>
        <RoundedBox args={[1.25, 0.84, 0.045]} radius={0.022} position={[0, 0.42, 0]} castShadow><meshStandardMaterial color="#c9d2cb" {...metal} /></RoundedBox>
        <Screen size={[1.15, 0.73]} position={[0, 0.43, 0.026]}>
          {lines.map((w, i) => <Bar key={i} at={[-0.5 + w / 2, 0.24 - i * 0.115, 0]} size={[w, 0.032, 0.006]} color={i === 4 ? RED : GLOW} />)}
        </Screen>
      </group>
    </group>
  );
}

function OpenServer() {
  return (
    <group>
      <RoundedBox args={[0.92, 1.7, 0.86]} radius={0.05} position={[0, 0.86, 0]} castShadow receiveShadow><meshStandardMaterial color={INK} {...satin} /></RoundedBox>
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[0, 0.27 + i * 0.235, 0.44]}>
          <mesh><boxGeometry args={[0.76, 0.175, 0.03]} /><meshStandardMaterial color="#36433b" {...metal} /></mesh>
          {[0, 1, 2, 3].map(k => <mesh key={k} position={[-0.27 + k * 0.1, 0, 0.018]}><boxGeometry args={[0.06, 0.1, 0.01]} /><meshStandardMaterial color="#0f1612" roughness={0.8} /></mesh>)}
          <mesh position={[0.3, 0, 0.022]}><sphereGeometry args={[0.021, 12, 10]} /><meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={1.6} /></mesh>
        </group>
      ))}
      {/* The door hangs open: this machine is built to be broken into. */}
      <group position={[-0.46, 0.86, 0.44]} rotation={[0, -1.85, 0]}>
        <RoundedBox args={[0.88, 1.6, 0.035]} radius={0.016} position={[0.44, 0, 0]} castShadow><meshPhysicalMaterial color="#8fa79a" roughness={0.12} metalness={0.05} transparent opacity={0.42} /></RoundedBox>
      </group>
    </group>
  );
}

function WatchTower() {
  return (
    <group>
      {[0, 1, 2, 3].map(i => (
        <mesh key={i} position={[0, 0.2 + i * 0.4, 0]} castShadow receiveShadow><cylinderGeometry args={[0.56, 0.56, 0.32, 64]} /><meshStandardMaterial color={i % 2 ? DEEP : GREEN} {...satin} /></mesh>
      ))}
      {[0, 1, 2].map(i => <mesh key={i} position={[0, 0.4 + i * 0.4, 0]}><cylinderGeometry args={[0.46, 0.46, 0.09, 48]} /><meshStandardMaterial color={GLOW} emissive={GLOW} emissiveIntensity={0.5} /></mesh>)}
      <mesh position={[0, 1.92, 0]} castShadow><sphereGeometry args={[0.52, 48, 32]} /><meshPhysicalMaterial color="#f4f7f4" roughness={0.16} clearcoat={1} clearcoatRoughness={0.08} /></mesh>
      <mesh position={[0, 1.95, 0.4]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.28, 0.31, 0.2, 48]} /><meshStandardMaterial color={INK} {...metal} /></mesh>
      <mesh position={[0, 1.95, 0.46]} scale={[1, 1, 0.45]}><sphereGeometry args={[0.235, 32, 24]} /><meshPhysicalMaterial color="#0c3b29" roughness={0.04} clearcoat={1} emissive={GREEN} emissiveIntensity={0.5} /></mesh>
      <mesh position={[0, 1.95, 0.565]}><sphereGeometry args={[0.05, 20, 16]} /><meshBasicMaterial color={GLOW} /></mesh>
    </group>
  );
}

function Monitor({ wide = false, children }: { wide?: boolean; children: ReactNode }) {
  const w = wide ? 1.75 : 1.2, h = wide ? 1.05 : 0.78;
  return (
    <group>
      <RoundedBox args={[w * 0.44, 0.05, 0.46]} radius={0.02} position={[0, 0.03, 0]} castShadow receiveShadow><meshStandardMaterial color="#c9d2cb" {...metal} /></RoundedBox>
      <mesh position={[0, 0.32, -0.08]} castShadow><boxGeometry args={[0.12, 0.6, 0.06]} /><meshStandardMaterial color="#c9d2cb" {...metal} /></mesh>
      <group position={[0, 0.42 + h / 2, 0]} rotation={[-0.06, 0, 0]}>
        <RoundedBox args={[w, h, 0.08]} radius={0.03} castShadow><meshStandardMaterial color={INK} {...satin} /></RoundedBox>
        <Screen size={[w - 0.1, h - 0.1]} position={[0, 0, 0.042]}>{children}</Screen>
      </group>
    </group>
  );
}

const Dashboard = () => (
  <Monitor wide>
    {[0.62, 0.34, 0.18, 0.13, 0.08, 0.06].map((h, i) => <Bar key={i} at={[-0.62 + i * 0.25, -0.4 + h / 2, 0.04]} size={[0.17, h, 0.09]} />)}
    <Bar at={[-0.42, 0.39, 0]} size={[0.6, 0.035, 0.006]} color={PALE} />
  </Monitor>
);

const WindowsHost = () => (
  <Monitor>
    {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, y]) => <Bar key={`${x}${y}`} at={[x * 0.125, y * 0.125, 0]} size={[0.22, 0.22, 0.01]} color="#9fd8ea" />)}
  </Monitor>
);

const curve = (...points: V3[]) => new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));

function Cable({ path, color = INK, radius = 0.036 }: { path: THREE.Curve<THREE.Vector3>; color?: string; radius?: number }) {
  const geometry = useMemo(() => new THREE.TubeGeometry(path, 56, radius, 12), [path, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} castShadow><meshStandardMaterial color={color} roughness={0.5} /></mesh>;
}

export const LINKS = [
  { path: curve([-2.05, 0.06, 0.88], [-2.6, 0.05, 0.3], [-2.5, 0.05, -0.55], [-1.95, 0.06, -0.85]), color: RED },
  { path: curve([1.6, 0.06, 1.2], [1.2, 0.05, 0.65], [0.95, 0.05, 0.1], [0.66, 0.06, -0.08]), color: GLOW },
  { path: curve([0.68, 0.06, -0.45], [1.05, 0.05, -0.62], [1.3, 0.05, -0.62], [1.75, 0.06, -1.0]), color: GLOW },
];

/** The link I could not prove: both ends lift off the plate and never meet. */
export const BROKEN = [
  { path: curve([-1.3, 0.06, -1.0], [-1.08, 0.05, -0.8], [-0.94, 0.1, -0.64], [-0.86, 0.36, -0.52]), end: [-0.86, 0.36, -0.52] as V3, lean: -0.25 },
  { path: curve([-0.34, 0.06, -0.22], [-0.5, 0.05, -0.26], [-0.6, 0.12, -0.3], [-0.64, 0.42, -0.34]), end: [-0.64, 0.42, -0.34] as V3, lean: 0.2 },
];

function Wiring({ moving }: { moving: boolean }) {
  const dots = useRef<(THREE.Mesh | null)[]>([]);
  const time = useRef(0.4);
  useFrame((_, dt) => {
    if (moving) time.current += Math.min(dt, 0.05);
    dots.current.forEach((dot, i) => {
      if (!dot) return;
      LINKS[Math.floor(i / 2)].path.getPoint((time.current * 0.22 + (i % 2) * 0.5) % 1, dot.position);
      dot.position.y += 0.03;
    });
  });
  return (
    <>
      {LINKS.map((l, i) => <Cable key={i} path={l.path} />)}
      {LINKS.flatMap((l, i) => [0, 1].map(k => (
        <mesh key={`${i}${k}`} ref={el => { dots.current[i * 2 + k] = el; }}><sphereGeometry args={[0.068, 20, 16]} /><meshStandardMaterial color={l.color} emissive={l.color} emissiveIntensity={1.1} /></mesh>
      )))}
      {BROKEN.map((b, i) => (
        <group key={i}>
          <Cable path={b.path} color={RED} radius={0.044} />
          <group position={b.end} rotation={[0, 0, b.lean]}>
            {[-0.022, 0, 0.022].map((x, k) => <mesh key={k} position={[x, 0.06, (k - 1) * 0.012]} rotation={[0, 0, -x * 9]}><cylinderGeometry args={[0.009, 0.009, 0.15, 8]} /><meshStandardMaterial color="#d98a52" metalness={0.9} roughness={0.25} /></mesh>)}
          </group>
        </group>
      ))}
    </>
  );
}

/** The five machines, standing in place. The skills scene turns these same shapes into beads. */
export function LabMachines() {
  const parts: Record<Machine, ReactNode> = { kali: <Laptop />, target: <OpenServer />, wazuh: <WatchTower />, splunk: <Dashboard />, windows: <WindowsHost /> };
  return <>{(Object.keys(SPOTS) as Machine[]).map(id => <group key={id} name={id} position={SPOTS[id].at} rotation={[0, SPOTS[id].turn, 0]}>{parts[id]}</group>)}</>;
}

function Rig() {
  const { camera, size, gl } = useThree();
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  useEffect(() => {
    // Step back on narrow screens so the whole plate stays in view.
    const aspect = size.width / size.height;
    camera.position.set(1.1, 6.6, 9.6).setLength(12.3 * Math.max(1, 1.28 / aspect));
    controls.current?.target.set(0, 0.12, 0);
    controls.current?.update();
    // A sideways drag turns the lab; an up or down swipe still scrolls the page.
    gl.domElement.style.touchAction = "pan-y";
  }, [camera, size, gl]);
  return <OrbitControls ref={controls} enableZoom={false} enablePan={false} enableDamping dampingFactor={0.07} minPolarAngle={0.75} maxPolarAngle={1.4} rotateSpeed={0.7} />;
}

export default function LabScene({ running, moving }: { running: boolean; moving: boolean }) {
  return (
    <Canvas shadows="percentage" dpr={[1, 1.75]} gl={{ alpha: true, antialias: true }} frameloop={running ? "always" : "never"} camera={{ fov: 30, near: 0.1, far: 60, position: [1.1, 6.6, 9.6] }}>
      <Rig />
      <ambientLight intensity={0.7} />
      <directionalLight position={[-4.5, 8, 5]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.4} position={[0, 6, 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[9, 5, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-6, 3, 3]} rotation={[0, Math.PI / 2, 0]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#bfe8d0" position={[6, 2, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[5, 3, 1]} />
      </Environment>
      <mesh position={[0, -0.1, 0]} receiveShadow><cylinderGeometry args={[3.45, 3.45, 0.2, 128]} /><meshStandardMaterial color="#dfe9e1" roughness={0.7} /></mesh>
      <mesh position={[0, -0.25, 0]}><cylinderGeometry args={[3.52, 3.4, 0.1, 128]} /><meshStandardMaterial color={DEEP} roughness={0.4} /></mesh>
      <LabMachines />
      <Wiring moving={moving} />
      <ContactShadows position={[0, -0.31, 0]} scale={11} blur={2.6} far={1.6} opacity={0.32} frames={1} />
    </Canvas>
  );
}