(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,19419,38408,a=>{"use strict";var b=a.i(30353);a.s(["f",()=>b.H],19419),a.s(["f",()=>b.D],38408)},62140,a=>{"use strict";var b=a.i(43476),c=a.i(75056),d=a.i(98903),e=a.i(19419),f=a.i(38408),g=a.i(71645),h=a.i(90072);let i=1006/1128,j=`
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
  }`;function k({skip:a}){let[c,l,m]=(0,e.f)(h.H5,["/portrait/base.webp","/portrait/depth.webp","/portrait/code.webp"]),{viewport:n}=(0,f.f)(),o=(0,g.useRef)(new h.wq),p=(0,g.useMemo)(()=>(c.colorSpace=l.colorSpace=m.colorSpace=h.Ik,m.wrapS=m.wrapT=h.FP,m.anisotropy=8,[c,l,m].forEach(a=>{a.needsUpdate=!0}),new h.Zg({transparent:!0,vertexShader:"varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:j,uniforms:{photo:{value:c},depthMap:{value:l},code:{value:m},pointer:{value:new h.wq},time:{value:0},reveal:{value:0},leave:{value:0}}})),[c,l,m]);(0,g.useEffect)(()=>()=>p.dispose(),[p]),(0,d.f)(({pointer:b},c)=>{let d=p.uniforms,e=1-Math.pow(.02,Math.min(c,.1));o.current.lerp(b,e),d.pointer.value.copy(o.current),d.time.value+=Math.min(c,.1),d.reveal.value=a?1:Math.min(1,d.reveal.value+Math.min(c,.1)/3),d.leave.value=h.rB.clamp((window.scrollY/window.innerHeight-.25)*1.3,0,1)});let q=Math.min(n.height,n.width/i);return(0,b.jsx)("mesh",{material:p,position:[0,(q-n.height)/2,0],children:(0,b.jsx)("planeGeometry",{args:[q*i,q]})})}a.s(["PORTRAIT_RATIO",0,i,"default",0,function({running:a,skip:d}){return(0,b.jsx)(c.f,{orthographic:!0,flat:!0,linear:!0,dpr:[1,1.75],gl:{alpha:!0},camera:{position:[0,0,5],zoom:100},frameloop:a?"always":"never",eventPrefix:"client",eventSource:document.body,children:(0,b.jsx)(g.Suspense,{fallback:null,children:(0,b.jsx)(k,{skip:d})})})}])},78789,function(a){a.n(a.i(62140))}]);