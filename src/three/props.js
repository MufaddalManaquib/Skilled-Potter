import * as THREE from 'three';
import { wheelHeadTex, brickTex, shelfTex, radialTex } from './textures.js';

// ---------- Potter's wheel ----------
export function buildWheel() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: '#8c959c', metalness: 0.7, roughness: 0.28 });
  const top = new THREE.MeshPhysicalMaterial({ map: wheelHeadTex(), metalness: 0.45, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.09, 96), [metal, top, metal]);
  head.position.y = -0.045;
  const spin = new THREE.Group(); spin.add(head); g.add(spin);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.2, 24), metal);
  shaft.position.y = -0.18; g.add(shaft);

  const plastic = new THREE.MeshStandardMaterial({ color: '#d7c3a6', roughness: 0.48, side: THREE.DoubleSide });
  const panPts = [[1.0, -0.26], [1.42, -0.26], [1.5, -0.22], [1.52, 0.05], [1.47, 0.08], [1.44, 0.04], [1.43, -0.19], [1.05, -0.21], [1.0, -0.26]].map(([x, y]) => new THREE.Vector2(x, y));
  const pan = new THREE.Mesh(new THREE.LatheGeometry(panPts, 96), plastic);
  g.add(pan);
  const slurry = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.43, 96), new THREE.MeshPhysicalMaterial({ color: '#9c8274', roughness: 0.18, clearcoat: 1 }));
  slurry.rotation.x = -Math.PI / 2; slurry.position.y = -0.205; g.add(slurry);

  const bodyMat = new THREE.MeshStandardMaterial({ color: '#cfc4b6', roughness: 0.55 });
  const basePts = [[0, -0.93], [1.18, -0.93], [1.26, -0.88], [1.3, -0.78], [1.28, -0.34], [1.16, -0.26], [0, -0.26]].map(([x, y]) => new THREE.Vector2(x, y));
  const base = new THREE.Mesh(new THREE.LatheGeometry(basePts, 96), bodyMat);
  g.add(base);
  // pedal
  const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.6), bodyMat);
  pedal.position.set(0.55, -0.87, 1.55); pedal.rotation.x = 0.12; g.add(pedal);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.55, -0.9, 1.25), new THREE.Vector3(0.7, -0.92, 1.1), new THREE.Vector3(0.9, -0.85, 0.9)]), 20, 0.02, 6), metal);
  g.add(cord);
  return { group: g, spin };
}

// ---------- Kiln ----------
export const KILN = { R: 4.3, H: 2.3, T: 0.36, coils: [0.5, 1.12, 1.74] };
export function buildKiln() {
  const { R, H, T, coils } = KILN;
  const g = new THREE.Group();
  const bt = brickTex(H, coils); bt.wrapS = THREE.RepeatWrapping; bt.repeat.set(Math.round(R * 1.7), 1);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 128, 1, true), new THREE.MeshStandardMaterial({ map: bt, side: THREE.BackSide, roughness: 0.95 }));
  inner.position.y = H / 2; g.add(inner);
  const steel = new THREE.MeshStandardMaterial({ color: '#CBD3E0', metalness: 0.6, roughness: 0.33 });
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(R + T, R + T, H + 0.25, 128, 1, true), steel);
  outer.position.y = H / 2 - 0.125; g.add(outer);
  const rimTex = brickTex(H, []); rimTex.wrapS = rimTex.wrapT = THREE.RepeatWrapping; rimTex.repeat.set(3, 0.5);
  const rim = new THREE.Mesh(new THREE.RingGeometry(R, R + T, 128, 1), new THREE.MeshStandardMaterial({ color: '#F6EBDB', roughness: 0.9 }));
  rim.rotation.x = -Math.PI / 2; rim.position.y = H; g.add(rim);
  const bandMat = new THREE.MeshStandardMaterial({ color: '#AEB9CB', metalness: 0.7, roughness: 0.28 });
  for (const y of [-0.12, H * 0.5, H - 0.06]) {
    const b = new THREE.Mesh(new THREE.TorusGeometry(R + T + 0.012, 0.035, 10, 128), bandMat);
    b.rotation.x = Math.PI / 2; b.position.y = y; g.add(b);
  }
  // latches around the rim
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.08), bandMat);
    l.position.set(Math.cos(a) * (R + T + 0.04), H - 0.14, Math.sin(a) * (R + T + 0.04));
    l.rotation.y = -a; g.add(l);
  }
  const st = shelfTex();
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R, 128), new THREE.MeshStandardMaterial({ map: st, roughness: 0.9 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.0; g.add(floor);
  const base = new THREE.Mesh(new THREE.CircleGeometry(R + T, 128), steel);
  base.rotation.x = Math.PI / 2; base.position.y = -0.25; g.add(base);

  // heating coils sitting in their grooves
  const coilMats = [];
  for (const h of coils) {
    const K = 300, rc = R - 0.045, a = 0.026;
    const curve = new THREE.Curve();
    curve.getPoint = (t, out = new THREE.Vector3()) => {
      const th = t * Math.PI * 2, ph = t * Math.PI * 2 * K;
      const rr = rc + a * Math.cos(ph);
      return out.set(rr * Math.cos(th), h + a * Math.sin(ph), rr * Math.sin(th));
    };
    const m = new THREE.MeshStandardMaterial({ color: '#BDB5AC', metalness: 0.5, roughness: 0.4, emissive: new THREE.Color('#ff6a2a'), emissiveIntensity: 0 });
    coilMats.push(m);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, K * 8, 0.009, 5, true), m));
  }
  const light = new THREE.PointLight('#ffb07a', 0, 9, 1.4);
  light.position.set(0, 1.4, 0); g.add(light);
  return { group: g, coilMats, light };
}

export function kilnSlots() {
  const slots = [{ x: 0, z: 0, yaw: 0.6, ring: 0 }];
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3; slots.push({ x: Math.cos(a) * 1.1, z: Math.sin(a) * 1.1, yaw: -a - Math.PI / 2, ring: 1 }); }
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.2; slots.push({ x: Math.cos(a) * 2.42, z: Math.sin(a) * 2.42, yaw: -a, ring: 2 }); }
  return slots;
}

// ---------- Fire veil (camera-space shader) ----------
const fireFrag = /* glsl */ `
  uniform float uTime, uI, uSolid; uniform vec2 uRes; varying vec2 vUv;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
  void main(){
    vec2 uv=vUv; float asp=uRes.x/uRes.y; vec2 p=vec2(uv.x*asp, uv.y);
    float t=uTime;
    float n = fbm(vec2(p.x*2.6, p.y*1.6 - t*1.25));
    float n2 = fbm(vec2(p.x*5.5+3.1, p.y*3.4 - t*2.1));
    float top = mix(-0.35, 1.45, uI);
    float f = n*0.85 + n2*0.4 + (top - uv.y)*1.15 - 0.35;
    float flame = smoothstep(0.28, 0.62, f);
    float holes = smoothstep(0.4, 0.6, fbm(p*1.6 + vec2(0., -t*0.35)));
    float a = flame * (1.0 - 0.92*holes*(1.0-uSolid));
    a = max(a, uSolid);
    vec3 coral = vec3(0.96,0.58,0.53), peach = vec3(0.98,0.76,0.6), butter = vec3(1.0,0.93,0.76), rose=vec3(0.93,0.62,0.7);
    vec3 col = mix(rose, coral, smoothstep(0.0, 0.5, f));
    col = mix(col, peach, smoothstep(0.45, 0.9, f));
    col = mix(col, butter, smoothstep(0.9, 1.35, f));
    // embers
    vec2 eg = vec2(p.x*14., p.y*9. - t*2.6); vec2 ei=floor(eg); vec2 ef=fract(eg)-.5;
    float eh = hash(ei); float ember = step(0.93, eh) * smoothstep(0.12, 0.0, length(ef + vec2(sin(t*2.+eh*20.)*0.2, 0.)));
    col = mix(col, vec3(1.,0.97,0.88), ember*uI);
    a = max(a, ember*uI*0.9);
    gl_FragColor = vec4(col, a * clamp(uI*1.6, 0., 1.));
  }`;
export function buildFire() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uI: { value: 0 }, uSolid: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: fireFrag, transparent: true, depthTest: false, depthWrite: false,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  m.renderOrder = 50; m.frustumCulled = false; m.visible = false;
  return m;
}

export function buildScrim() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#F8F1F6', transparent: true, opacity: 0, depthFunc: THREE.AlwaysDepth, depthWrite: true }));
  m.renderOrder = 10; m.frustumCulled = false; m.visible = false;
  return m;
}

export function buildFloor() {
  const alpha = radialTex('rgba(255,255,255,1)', 'rgba(0,0,0,0)', 256, 0.25);
  const m = new THREE.Mesh(new THREE.CircleGeometry(12, 96), new THREE.MeshStandardMaterial({ color: '#FBF2EA', roughness: 0.95, alphaMap: alpha, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

const SHADOW_TEX = radialTex('rgba(255,255,255,1)', 'rgba(0,0,0,0)', 128, 0.0);
export function blobShadow(size = 1.1, opacity = 0.3) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ color: '#5b4256', alphaMap: SHADOW_TEX, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}
