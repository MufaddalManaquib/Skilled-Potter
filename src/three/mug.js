import * as THREE from 'three';
import { latheGeo, handleCurve, resolveShape } from './geometry.js';
import { makePainter, hashStr, rng } from './paintkit.js';
import { varTube, blob, conform } from './decor.js';

const FINISH_R = { gloss: 0.14, satin: 0.36, matte: 0.6 };
const HEAT = new THREE.Color('#ff8a4c');
const texCache = new Map();

function texturesFor(prod, prof, shape) {
  let t = texCache.get(prod.id);
  if (!t) {
    const P = makePainter(prof, shape, hashStr(prod.id));
    prod.paint(P);
    P.finish();
    t = P.bake();
    texCache.set(prod.id, t);
  }
  return t;
}
export function hasTextures(id) { return texCache.has(id); }

// read the painted glaze at a point on the unrolled wall (x around, y up) -> linear colour
function sampler(tex) {
  return (xw, y, out) => {
    let u = (xw / tex.C) % 1; if (u < 0) u += 1;
    const row = (tex.A - tex.B * Math.max(0.005, y)) / tex.H;
    const px = Math.min(255, Math.max(0, Math.floor(u * 256))), py = Math.min(255, Math.max(0, Math.floor(row * 256)));
    const i = (py * 256 + px) * 4;
    return out.setRGB(tex.sample[i] / 255, tex.sample[i + 1] / 255, tex.sample[i + 2] / 255, THREE.SRGBColorSpace);
  };
}

export function createMug(prod, { seg = 96, withBlur = false, ghosts = 0, shadows = false } = {}) {
  const shape = resolveShape(prod.shape);
  const seed = hashStr(prod.id);
  const { geo, prof } = latheGeo(shape, seg, seed);
  const tex = texturesFor(prod, latheGeo(shape, 8).prof, shape);
  const sample = sampler(tex);
  const rough = FINISH_R[prod.finish] ?? 0.2;
  const mat = new THREE.MeshPhysicalMaterial({
    map: tex.map, bumpMap: tex.orm, bumpScale: prod.bumpScale ?? 1.8,
    roughnessMap: tex.orm, roughness: 1, metalnessMap: tex.orm, metalness: 1,
    clearcoat: prod.cc ?? 0.5, clearcoatRoughness: prod.finish === 'gloss' ? 0.06 : 0.3,
    iridescence: prod.irid ?? 0, iridescenceIOR: 1.6, specularIntensity: 0.9,
  });
  const body = new THREE.Mesh(geo, mat);
  const root = new THREE.Group();
  root.add(body);
  root.userData.mugId = prod.id;

  // pulled handle: thick at the top, thinning down, glazed in the same bands as the body behind it,
  // joined to the wall with smoothed clay pads.
  const hs = prod.handle || {};
  const handleGroup = new THREE.Group();
  let handle = null, hgeo = null, hmat = null, curve = null;
  if (hs.style !== 'none') {
    curve = handleCurve(shape, hs);
    const tube = hs.tube ?? 0.05;
    const side = hs.side === 'left' ? 0.75 : 0.25;
    const xw = tex.C * side;
    const R = rng(seed + 3);
    const tmp = new THREE.Vector3();
    const tint = new THREE.Color(hs.metal || '#ffffff');
    const colorAt = (y, c, j = 0) => (hs.metal ? c.copy(tint) : sample(xw + j, y, c));
    hgeo = varTube(curve, (t) => tube * (1 + 0.55 * Math.exp(-t * 9) + 0.3 * Math.exp(-(1 - t) * 11)) * (1 - 0.12 * t), {
      segs: 110, rad: 22, ell: [0.8, 1.34], n0: new THREE.Vector3(0, 0, 1), caps: false,
      colorFn: (t, a, c) => { curve.getPointAt(t, tmp); colorAt(tmp.y, c, Math.sin(a) * 0.02); c.multiplyScalar(0.97 + R() * 0.04); },
    });
    hmat = hs.metal
      ? new THREE.MeshPhysicalMaterial({ color: hs.metal, metalness: 1, roughness: 0.16 })
      : new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: rough, clearcoat: prod.cc ?? 0.5, clearcoatRoughness: 0.12, bumpMap: tex.orm, bumpScale: 0.6 });
    handle = new THREE.Mesh(hgeo, hmat);
    handleGroup.add(handle);
    // attachment pads where the strap was smoothed onto the wall
    for (const [t, sy, sx] of [[0, 0.07, 0.085], [1, 0.055, 0.07]]) {
      const end = curve.getPointAt(t);
      const pad = blob(1, 1, 1, {
        seg: 30,
        deform: (v) => { const r2 = v.x * v.x + v.y * v.y; v.z = Math.max(0, v.z) * Math.exp(-r2 * 1.6) * 0.9; v.y *= t === 0 ? 1 : 0.9; },
      });
      pad.scale(sx, sy, 0.045);
      pad.translate(0, t === 0 ? -0.012 : 0.01, 0);
      const pc = [], c = new THREE.Color(), p = pad.attributes.position;
      for (let i = 0; i < p.count; i++) { colorAt(end.y + p.getY(i), c, p.getX(i) * (hs.side === 'left' ? -1 : 1)); pc.push(c.r, c.g, c.b); }
      pad.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3));
      conform(pad, shape, tex.C, tex.C * 0.25, end.y, -0.004);
      handleGroup.add(new THREE.Mesh(pad, hmat));
    }
  }
  if (hs.side === 'left') handleGroup.rotation.y = Math.PI;
  root.add(handleGroup);

  const decor = new THREE.Group();
  root.add(decor);
  if (prod.decor) {
    const bodyMat = new THREE.MeshPhysicalMaterial({ map: tex.map, roughness: rough, clearcoat: prod.cc ?? 0.5, clearcoatRoughness: 0.1 });
    prod.decor({ shape, C: tex.C, add: (o) => decor.add(o), handleGroup, handleCurve: curve, bodyMat, R: rng(seed + 7), sample });
  }

  let blurMesh = null, blurMat = null;
  if (withBlur) {
    blurMat = new THREE.MeshStandardMaterial({ map: tex.blur, roughness: 0.3, transparent: true, opacity: 0, depthWrite: false });
    blurMesh = new THREE.Mesh(geo, blurMat);
    blurMesh.visible = false;
    root.add(blurMesh);
  }
  const ghostMeshes = [];
  for (let i = 0; i < ghosts && hgeo; i++) {
    const gm = new THREE.MeshStandardMaterial({ color: prod.swatch[0], roughness: 0.3, transparent: true, opacity: 0, depthWrite: false });
    const g = new THREE.Mesh(hgeo, gm);
    g.visible = false;
    handleGroup.add(g); ghostMeshes.push(g);
  }
  if (shadows) root.traverse((o) => { if (o.isMesh && o !== blurMesh && !ghostMeshes.includes(o)) { o.castShadow = true; o.receiveShadow = true; } });

  const mats = [];
  root.traverse((o) => { if (o.isMesh && o.material && !mats.includes(o.material) && o.material !== blurMat && !ghostMeshes.includes(o)) mats.push(o.material); });
  return {
    id: prod.id, prod, root, body, handle, handleGroup, decor, mat, mats, shape, prof, tex, blurMesh, blurMat, ghostMeshes,
    setHeat(h) { for (const m of mats) if (m.emissive) { m.emissive.copy(HEAT); m.emissiveIntensity = h * 1.25; } },
    setOpacity(o) {
      const tr = o < 0.999;
      for (const m of mats) { if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.opacity = o; }
    },
    dispose() {
      root.traverse((o) => { if (o.isMesh && o.geometry !== geo) o.geometry.dispose(); });
      geo.dispose(); mats.forEach((m) => m.dispose()); blurMat?.dispose(); ghostMeshes.forEach((g) => g.material.dispose());
    },
  };
}
