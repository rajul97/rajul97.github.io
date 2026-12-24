"use client";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

export const PORTRAIT_RATIO = 1006 / 1128;

// The photo is never reshaped beyond a small parallax shift. Code is a separate light layer bent by the depth map.
const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D photo, depthMap, code;
  uniform vec2 pointer; uniform float time, reveal, leave;
  void main() {
    float d0 = texture2D(depthMap, vUv).r;
    vec2 uv = vUv - pointer * (d0 - 0.35) * 0.018;
    float d = texture2D(depthMap, uv).r;
    vec4 p = texture2D(photo, uv);

    // Surface slope from the depth map: lines curve at forehead, cheek and temple.
    vec2 e = vec2(0.008, 0.0);
    vec2 slope = vec2(texture2D(depthMap, uv + e.xy).r - texture2D(depthMap, uv - e.xy).r, texture2D(depthMap, uv + e.yx).r - texture2D(depthMap, uv - e.yx).r);
    float a = atan(uv.x - 0.47, 0.18 + d * 0.32);
    vec2 cuv = vec2(a * 0.80 + time * 0.006, uv.y * 0.80 + d * 0.12);
    float glyph = texture2D(code, cuv).r;

    float side = smoothstep(0.47, 0.68, uv.x);
    float front = smoothstep(0.0, 0.16, reveal * 1.25 - (1.0 - uv.x) * 0.9 - (1.0 - uv.y) * 0.15);
    float sweep = 0.75 + 0.45 * smoothstep(0.10, 0.0, abs(fract(uv.y + time * 0.05) - 0.5) - 0.02);
    float grazing = clamp(1.0 - length(slope) * 1.6, 0.25, 1.0);
    vec3 light = vec3(0.70, 0.92, 0.36) * glyph * side * front * sweep * grazing * 1.7;

    // Faint sheet of code far behind the subject, moving less than the face.
    vec2 b = vUv * vec2(1.0, 1.1) + pointer * 0.012 + vec2(-time * 0.004, 0.2);
    float back = texture2D(code, b).r * 0.12 * reveal * smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.8, vUv.x) * smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.75, vUv.y);

    float behind = back * (1.0 - p.a);
    float alpha = p.a + behind;
    vec3 col = ((p.rgb + light) * p.a + vec3(0.66, 0.80, 0.52) * behind) / max(alpha, 0.001);
    float scan = step(leave, 0.001) + step(0.001, leave) * smoothstep(leave * 1.2 - 0.15, leave * 1.2, vUv.y + glyph * 0.12);
    gl_FragColor = vec4(col, alpha * clamp(scan, 0.0, 1.0));
  }`;
const vertexShader = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

function Portrait({ skip }: { skip: boolean }) {
  const [photo, depthMap, code] = useLoader(THREE.TextureLoader, ["/portrait/base.webp", "/portrait/depth.webp", "/portrait/code.webp"]);
  const { viewport } = useThree();
  const eased = useRef(new THREE.Vector2());
  const material = useMemo(() => {
    photo.colorSpace = depthMap.colorSpace = code.colorSpace = THREE.NoColorSpace;
    code.wrapS = code.wrapT = THREE.RepeatWrapping; code.anisotropy = 8;
    [photo, depthMap, code].forEach(t => { t.needsUpdate = true; });
    return new THREE.ShaderMaterial({ transparent: true, vertexShader, fragmentShader, uniforms: { photo: { value: photo }, depthMap: { value: depthMap }, code: { value: code }, pointer: { value: new THREE.Vector2() }, time: { value: 0 }, reveal: { value: 0 }, leave: { value: 0 } } });
  }, [photo, depthMap, code]);
  useEffect(() => () => material.dispose(), [material]);
  useFrame(({ pointer }, dt) => {
    const u = material.uniforms, k = 1 - Math.pow(0.02, Math.min(dt, 0.1));
    eased.current.lerp(pointer, k); u.pointer.value.copy(eased.current);
    u.time.value += Math.min(dt, 0.1);
    u.reveal.value = skip ? 1 : Math.min(1, u.reveal.value + Math.min(dt, 0.1) / 3);
    u.leave.value = THREE.MathUtils.clamp((window.scrollY / window.innerHeight - 0.25) * 1.3, 0, 1);
  });
  const h = Math.min(viewport.height, viewport.width / PORTRAIT_RATIO);
  return <mesh material={material} position={[0, (h - viewport.height) / 2, 0]}><planeGeometry args={[h * PORTRAIT_RATIO, h]} /></mesh>;
}

export default function PortraitScene({ running, skip }: { running: boolean; skip: boolean }) {
  return (
    <Canvas orthographic flat linear dpr={[1, 1.75]} gl={{ alpha: true }} camera={{ position: [0, 0, 5], zoom: 100 }} frameloop={running ? "always" : "never"} eventPrefix="client" eventSource={document.body}>
      <Suspense fallback={null}><Portrait skip={skip} /></Suspense>
    </Canvas>
  );
}
