"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { MeshSurfaceSampler } from "three/examples/jsm/math/MeshSurfaceSampler.js";
import type { Machine } from "@/content";
import { BROKEN, LabMachines, LINKS } from "./LabScene";

/** Warm beads are the attack side, cool beads are the defence side. */
const TONES: Record<Machine, string[]> = {
  kali: ["#e58b45", "#b5502b", "#f5c48e", "#d96f3a"],
  target: ["#e0444e", "#94303a", "#eaa27c", "#c2553f"],
  wazuh: ["#2f9d6b", "#8fe3b4", "#1f7550", "#dcf7e7"],
  splunk: ["#4fbfae", "#2b8790", "#c9f2ea", "#7fd6a8"],
  windows: ["#6db6d8", "#3a7cab", "#d3ecf7", "#5fc7bf"],
};
const ORDER = Object.keys(TONES) as Machine[];
const FOG = "#07140e";

type View = [[number, number, number], [number, number, number]];
/** Where the camera stands and looks: the whole lab first, then one view for each tool. */
const VIEWS: View[] = [
  [[1.2, 5.0, 10.6], [0, 0.1, 0]],
  [[-5.8, 3.0, 5.0], [-1.7, 0.4, 0.1]],
  [[-0.5, 1.9, 5.3], [-1.9, 0.35, 1.3]],
  [[-0.2, 2.4, 4.3], [-1.6, 0.6, -1.0]],
  [[-6.0, 2.6, -3.0], [-1.7, 0.5, 0]],
  [[1.3, 3.0, 6.6], [0.2, 0.95, -0.25]],
  [[0.7, 2.5, 4.2], [1.9, 0.6, -1.0]],
  [[0.3, 1.9, 5.9], [1.7, 0.45, 1.4]],
];

function seeded(seed: number) {
  return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Turns the lab's own meshes and cables into beads. */
function makeBeads(root: THREE.Object3D) {
  const random = seeded(97);
  const position: number[] = [], color: number[] = [], size: number[] = [], who: number[] = [], along: number[] = [], seed: number[] = [];
  const tint = new THREE.Color();
  const add = (p: THREE.Vector3, hex: string, dim: number, s: number, w: number, a = -1) => {
    tint.set(hex).multiplyScalar(dim);
    position.push(p.x, p.y, p.z); color.push(tint.r, tint.g, tint.b); size.push(s); who.push(w); along.push(a); seed.push(random());
  };
  const p = new THREE.Vector3(), n = new THREE.Vector3(), normals = new THREE.Matrix3(), base = new THREE.Color();
  const pick = (list: string[]) => list[Math.floor(random() * list.length)];

  root.updateWorldMatrix(true, true);
  ORDER.forEach((id, w) => root.getObjectByName(id)?.traverse(node => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    const material = mesh.material as THREE.MeshStandardMaterial;
    const sampler = new MeshSurfaceSampler(mesh);
    (sampler as unknown as { setRandomGenerator(f: () => number): void }).setRandomGenerator(random);
    sampler.build();
    const areas = (sampler as unknown as { distribution: Float32Array }).distribution;
    const count = Math.max(5, Math.round(areas[areas.length - 1] * (material.transparent ? 500 : 2300)));
    base.copy(material.color);
    const lit = material.emissiveIntensity > 0 && material.emissive?.getHex() > 0;
    // Dark parts stay darker, and each part keeps one main tone, so the shapes still read.
    const shade = Math.min(1, 0.34 + (base.r + base.g + base.b) * 2), main = pick(TONES[id]);
    normals.getNormalMatrix(mesh.matrixWorld);
    for (let i = 0; i < count; i++) {
      sampler.sample(p, n);
      p.applyMatrix4(mesh.matrixWorld); n.applyMatrix3(normals).normalize();
      const loose = random() > 0.965;
      p.addScaledVector(n, loose ? 0.04 + random() * 0.22 : random() * 0.012);
      if (p.y < 0.01) continue;
      add(p, lit ? `#${base.getHexString()}` : random() < 0.6 ? main : pick(TONES[id]), lit ? 1.5 : shade, lit ? 0.018 : loose ? 0.009 : 0.011 + random() * 0.011, w);
    }
  }));

  const strand = (curve: THREE.Curve<THREE.Vector3>, tones: string[], count: number, spread: number, w: number, flow: boolean, s = 0.021) => {
    const phase = random() * 6.28;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      curve.getPoint(t, p);
      p.x += Math.cos(phase + t * 22) * spread; p.z += Math.sin(phase + t * 22) * spread; p.y += Math.max(0, Math.sin(phase + t * 17)) * spread * 1.3;
      add(p, pick(tones), 0.95, s * (0.6 + random() * 0.8), w, flow ? t : -1);
    }
  };
  LINKS.forEach((l, i) => { for (let k = 0; k < 6; k++) strand(l.path, i ? ["#8fe3b4", "#2f9d6b", "#c9f2ea"] : ["#e58b45", "#e0444e", "#f5c48e"], 170, 0.04 + k * 0.007, 5, true); });
  BROKEN.forEach(b => { for (let k = 0; k < 7; k++) strand(b.path, ["#ff3b48", "#d3202c", "#ff7a6b"], 110, 0.034 + k * 0.006, 5, false, 0.022); });

  // Loose patch cables run out across the floor into the dark.
  for (let i = 0; i < 30; i++) {
    const angle = (i / 30) * Math.PI * 2 + (random() - 0.5) * 0.3, from = 1.6 + random() * 1.2, reach = 6 + random() * 5;
    let bend = angle;
    const points = Array.from({ length: 8 }, (_, k) => {
      bend += (random() - 0.5) * 0.42;
      const r = from + (reach - from) * (k / 7);
      return new THREE.Vector3(Math.cos(bend) * r, 0.02 + (k && random() > 0.7 ? random() * 0.35 : 0), Math.sin(bend) * r);
    });
    const warm = Math.cos(angle) < 0;
    for (let k = 0; k < 3; k++) strand(new THREE.CatmullRomCurve3(points), warm ? ["#b5502b", "#e58b45", "#7a3a34", "#f5c48e"] : ["#1f7550", "#4fbfae", "#3a7cab", "#8fe3b4"], 300, 0.03 + k * 0.022, 6, false, 0.018);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("aColor", new THREE.Float32BufferAttribute(color, 3));
  Object.entries({ aSize: size, aWho: who, aAlong: along, aSeed: seed }).forEach(([name, list]) => g.setAttribute(name, new THREE.Float32BufferAttribute(list, 1)));
  return g;
}

const vertexShader = /* glsl */ `
  attribute vec3 aColor; attribute float aSize, aWho, aAlong, aSeed;
  uniform float uTime, uScale, uDim, uOn[7];
  varying vec3 vColor; varying float vDepth;
  void main() {
    float on = uOn[int(aWho + 0.5)];
    vec3 p = position + sin(uTime * 0.7 + aSeed * vec3(40.0, 71.0, 93.0)) * 0.007;
    float pulse = aAlong < 0.0 ? 0.0 : smoothstep(0.86, 1.0, 1.0 - abs(fract(aAlong * 1.5 - uTime * 0.28) - 0.5) * 0.9);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    vColor = aColor * mix(0.2, 1.15, on) + pulse * vec3(0.5, 0.6, 0.5);
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
    if (uDim < 1.0 && aSeed > 0.6) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // The reflection needs fewer beads.
    gl_PointSize = max(1.5, aSize * (1.0 + pulse * 0.7) * uScale / vDepth);
  }`;
const fragmentShader = /* glsl */ `
  uniform vec3 uFog; uniform float uFar, uDim;
  varying vec3 vColor; varying float vDepth;
  void main() {
    vec2 c = gl_PointCoord * 2.0 - 1.0;
    float r = dot(c, c);
    if (r > 1.0) discard;
    vec3 n = vec3(c.x, -c.y, sqrt(1.0 - r));
    float light = max(dot(n, normalize(vec3(-0.45, 0.75, 0.6))), 0.0);
    vec3 color = vColor * (0.16 + 1.05 * light) + pow(light, 24.0) * 0.28 * min(vColor.g + vColor.r, 1.0);
    gl_FragColor = vec4(mix(color * uDim, uFog, smoothstep(uFar * 0.72, uFar * 1.45, vDepth)), 1.0);
    #include <colorspace_fragment>
  }`;

function Beads({ progress, on, moving }: { progress: RefObject<number>; on: Machine[]; moving: boolean }) {
  const source = useRef<THREE.Group>(null);
  const [beads, setBeads] = useState<THREE.BufferGeometry | null>(null);
  const { camera, size, viewport } = useThree();
  const eased = useRef(progress.current), aim = useRef(new THREE.Vector3()), time = useRef(1);
  const uniforms = useMemo(() => ({ uTime: { value: 1 }, uScale: { value: 1 }, uOn: { value: [1, 1, 1, 1, 1, 1, 1] }, uFog: { value: new THREE.Color(FOG) }, uFar: { value: 14 } }), []);
  const material = useMemo(() => new THREE.ShaderMaterial({ uniforms: { ...uniforms, uDim: { value: 1 } }, vertexShader, fragmentShader }), [uniforms]);
  const mirror = useMemo(() => new THREE.ShaderMaterial({ uniforms: { ...uniforms, uDim: { value: 0.2 } }, vertexShader, fragmentShader }), [uniforms]);
  const paths = useMemo(() => [0, 1].map(k => new THREE.CatmullRomCurve3(VIEWS.map(v => new THREE.Vector3(...v[k])), false, "centripetal")), []);

  useEffect(() => { const g = makeBeads(source.current!); setBeads(g); return () => g.dispose(); }, []);
  useEffect(() => () => { material.dispose(); mirror.dispose(); }, [material, mirror]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05), glide = 1 - Math.exp(-dt * 5);
    if (moving) time.current += dt;
    eased.current += (progress.current - eased.current) * glide;
    const last = VIEWS.length - 1, at = THREE.MathUtils.clamp(eased.current, 0, last);
    // Rest at each tool, then travel to the next one.
    const step = Math.min(Math.floor(at), last - 1), t = THREE.MathUtils.smoothstep(at - step, 0.18, 0.82);
    paths[0].getPoint((step + t) / last, camera.position);
    paths[1].getPoint((step + t) / last, aim.current);
    const back = Math.max(1, 1.15 / (size.width / size.height));
    camera.position.sub(aim.current).multiplyScalar(back).add(aim.current);
    const far = camera.position.distanceTo(aim.current);
    aim.current.y -= far * 0.085; // Leaves room for the words underneath.
    camera.lookAt(aim.current);
    uniforms.uTime.value = time.current;
    uniforms.uFar.value = far + 3;
    uniforms.uScale.value = (size.height * viewport.dpr) / Math.tan(THREE.MathUtils.degToRad(17.5)) ;
    const all = on.length === 0;
    uniforms.uOn.value.forEach((v, i, list) => { const goal = i === 5 ? 1 : i === 6 ? 0.5 : all || on.includes(ORDER[i]) ? 1 : 0; list[i] = v + (goal - v) * glide; });
  });

  return beads ? <><points geometry={beads} material={material} frustumCulled={false} /><points geometry={beads} material={mirror} scale={[1, -1, 1]} position={[0, -0.03, 0]} frustumCulled={false} /></> : <group ref={source} visible={false}><LabMachines /></group>;
}

export default function BeadScene({ progress, on, moving, running }: { progress: RefObject<number>; on: Machine[]; moving: boolean; running: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }} frameloop={running ? "always" : "never"} camera={{ fov: 35, near: 0.1, far: 60, position: VIEWS[0][0] }}>
      <Beads progress={progress} on={on} moving={moving} />
    </Canvas>
  );
}
