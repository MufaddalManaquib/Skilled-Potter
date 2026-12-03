import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createMug } from './mug.js';
import { resolveShape, outerR } from './geometry.js';
import { buildKiln, buildFloor, blobShadow, KILN } from './props.js';
import { byId } from '../catalog.js';
import { WALK } from '../walk.js';
import { live, state } from '../store.js';
import { TL } from '../timeline.js';

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const ease = (t) => t * t * (3 - 2 * t);
const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const fitD = (size, fov, aspect) => size / (2 * Math.tan(THREE.MathUtils.degToRad(fov) / 2) * Math.min(aspect, 1));

// ---------- the opening: looking into a mug that spins, tumbles and settles ----------
const KEYS = [
  { t: 0.0, pos: (a) => [0, 1 + fitD(1.22, 40, a), 0.03], tgt: [0, 0.35, 0], fov: 40 },
  { t: 1.3, pos: (a) => [0, 1 + fitD(1.02, 40, a), 0.03], tgt: [0, 0.35, 0], fov: 40 },
  { t: 2.05, pos: (a) => { const d = fitD(2.8, 40, a); return [0, 0.5 + d * 0.55, d * 0.83]; }, tgt: [0, 0.6, 0], fov: 40 },
  { t: 2.85, pos: (a) => { const d = fitD(2.6, 40, a); return [0.45, 0.5 + d * 0.3, d * 0.95]; }, tgt: [0, 0.6, 0], fov: 40 },
  { t: 3.3, pos: (a) => [0, 0.62, fitD(1.65, 38, a)], tgt: [0, 0.5, 0], fov: 38 },
  { t: 3.75, pos: (a) => { const d = fitD(1.15, 34, a); return [0.05 + 0.5 * d, 0.8 + 0.28 * d, 0.82 * d]; }, tgt: [0.05, 0.8, 0], fov: 34 },
  { t: 4.2, pos: (a) => { const d = fitD(1.15, 34, a); return [-0.66 * d, 0.2 - 0.02 * d, 0.75 * d]; }, tgt: [0, 0.22, 0], fov: 34 },
  { t: 4.7, pos: (a) => [0, 0.75, fitD(1.5, 38, a)], tgt: [0, 0.5, 0], fov: 38 },
];
const val = (v, a) => (typeof v === 'function' ? v(a) : v);
function keyPose(K, T, a, out) {
  let i = 0;
  while (i < K.length - 2 && T > K[i + 1].t) i++;
  const A = K[i], B = K[i + 1], t = eio(seg(T, A.t, B.t));
  const pa = val(A.pos, a), pb = val(B.pos, a);
  out.pos.set(lerp(pa[0], pb[0], t), lerp(pa[1], pb[1], t), lerp(pa[2], pb[2], t));
  out.tgt.set(lerp(A.tgt[0], B.tgt[0], t), lerp(A.tgt[1], B.tgt[1], t), lerp(A.tgt[2], B.tgt[2], t));
  out.fov = lerp(A.fov, B.fov, t);
  return out;
}
function angVel(T) {
  if (T < 0.5) return 0.5;
  if (T < 2.0) return 0.5 + 21.5 * Math.pow(seg(T, 0.5, 2.0), 2.2);
  if (T < 2.7) return 22;
  if (T < 3.4) return 0.7 + 21.3 * Math.pow(1 - seg(T, 2.7, 3.4), 2.5);
  return 0.7 - 0.45 * seg(T, 3.4, 4.2);
}

// words glazed into the bottom of the mug, on a pale medallion so they read on any glaze
function makeFloorText() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let last = '';
  const draw = (lines, small) => {
    const key = lines.join('|') + small;
    if (key === last) return; last = key;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 1024, 1024);
    const halo = g.createRadialGradient(512, 512, 60, 512, 512, 500);
    halo.addColorStop(0, 'rgba(255,250,246,0.92)'); halo.addColorStop(0.62, 'rgba(255,250,246,0.78)'); halo.addColorStop(1, 'rgba(255,250,246,0)');
    g.fillStyle = halo; g.beginPath(); g.arc(512, 512, 500, 0, Math.PI * 2); g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(46,32,40,0.92)';
    const size = lines.length > 2 ? 150 : 190;
    g.font = state.lang === 'ar' ? `500 ${size * 0.9}px "Reem Kufi", "IBM Plex Sans Arabic", sans-serif` : `italic 300 ${size}px Fraunces, Georgia, serif`;
    g.direction = state.lang === 'ar' ? 'rtl' : 'ltr';
    lines.forEach((l, i) => g.fillText(l, 512, 512 + (i - (lines.length - 1) / 2) * size * 1.06 - (small ? 36 : 0)));
    if (small) { g.font = state.lang === 'ar' ? '600 40px "IBM Plex Sans Arabic", sans-serif' : '600 40px "Instrument Sans", sans-serif'; g.fillStyle = 'rgba(46,32,40,0.6)'; g.fillText(small, 512, 512 + ((lines.length - 1) / 2) * size * 1.06 + size * 0.72); }
    tex.needsUpdate = true;
  };
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(0.5, 64), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, toneMapped: false }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = 2;
  return { mesh, draw, redraw: () => { last = ''; } };
}

const HERO_IDS = ['songbird', 'oceanwave', 'ammonite', 'sakura', 'whale', 'lavender', 'turtle', 'dusk'];
// the kiln, loaded like the first time: one in the middle, six around it, twelve round the wall
const CENTER = 'whale';
const RING1 = ['blossomtree', 'dino', 'cottage', 'holly', 'specs', 'bloom'];

export function createWorld({ scene, camera, gl }) {
  const root = new THREE.Group();
  const pm = new THREE.PMREMGenerator(gl);
  const envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;

  const hemi = new THREE.HemisphereLight('#fff4ee', '#e3d3ea', 0.75);
  const key = new THREE.DirectionalLight('#fff6ee', 2.1); key.position.set(2.5, 7, 3.5);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -4.6, right: 4.6, top: 4.6, bottom: -4.6, near: 1, far: 20 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 7;
  const rimL = new THREE.DirectionalLight('#e6dcff', 0.6); rimL.position.set(-4, 3, -3);
  root.add(hemi, key, key.target, rimL);

  // ---------- hero mugs ----------
  const story = new THREE.Group(); root.add(story);
  const floor = buildFloor(); floor.position.y = -0.93; story.add(floor);
  const heroShadow = blobShadow(1.5, 0.26); heroShadow.position.y = -0.92; story.add(heroShadow);
  const pivot = new THREE.Group(); pivot.position.y = 0.5;
  const spinG = new THREE.Group(); pivot.add(spinG);
  story.add(pivot);
  const heroes = HERO_IDS.map((id) => {
    const m = createMug(byId[id], { seg: 120, withBlur: true, ghosts: 6 });
    m.root.position.y = -0.5; m.root.visible = false;
    spinG.add(m.root);
    return m;
  });
  heroes[0].root.visible = true;
  const floorText = makeFloorText();
  pivot.add(floorText.mesh);
  if (document.fonts) document.fonts.ready.then(() => floorText.redraw());

  // ---------- kiln ----------
  const kilnG = new THREE.Group(); root.add(kilnG); kilnG.visible = false;
  const kiln = buildKiln(); kilnG.add(kiln.group);
  kiln.group.traverse((o) => { if (o.isMesh) o.receiveShadow = true; });
  const kfloor = buildFloor(); kfloor.position.y = -0.26; kfloor.scale.setScalar(1.4); kilnG.add(kfloor);
  const kshadow = blobShadow(12, 0.35); kshadow.position.y = -0.255; kilnG.add(kshadow);
  const mugsG = new THREE.Group();

  const R1 = 1.45, R2 = KILN.R - 1.0;
  const slots = [{ id: CENTER, pos: new THREE.Vector3(0, 0, 0), yaw: 0.6, ring: 0 }];
  RING1.forEach((id, i) => { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; slots.push({ id, pos: new THREE.Vector3(Math.cos(a) * R1, 0, Math.sin(a) * R1), yaw: -a - Math.PI / 2, ring: 1 }); });
  // the outer ring is the walk: each stop has a 3D mug, and (after the first two) the real photograph it turns into
  const stations = WALK.map((w, i) => {
    const a = (i / WALK.length) * Math.PI * 2 + Math.PI / 2;
    const pos = new THREE.Vector3(Math.cos(a) * R2, 0, Math.sin(a) * R2);
    const rad = new THREE.Vector3(-Math.cos(a), 0, -Math.sin(a));
    const st = { ...w, i, a, pos, rad, w: 1, h: 1, blend: 0 };
    slots.push({ id: w.model, pos, yaw: Math.atan2(rad.x, rad.z), ring: 2, st });
    return st;
  });
  const loader = new THREE.TextureLoader();
  stations.forEach((st) => {
    const shape = resolveShape(byId[st.model].shape);
    st.h = shape.h; st.w = outerR(shape, shape.h / 2) * 2 + 0.3;
    if (!st.photo) return;
    const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, alphaTest: 0.02, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    plane.visible = false; plane.renderOrder = 3;
    const holder = new THREE.Group(); holder.position.copy(st.pos); holder.rotation.y = Math.atan2(st.rad.x, st.rad.z); holder.add(plane);
    mugsG.add(holder);
    loader.load(st.photo.src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      const asp = tex.image.width / tex.image.height;
      let hgt = 1.15, wid = hgt * asp;
      if (wid > 1.5) { wid = 1.5; hgt = wid / asp; }
      plane.scale.set(wid, hgt, 1); plane.position.set(0, hgt / 2, 0);
      mat.map = tex; mat.needsUpdate = true;
      st.pw = wid; st.ph = hgt;
    });
    st.plane = plane; st.pmat = mat;
  });

  const kilnMugs = [];
  const pending = [...slots];
  live.loadTotal = pending.length; live.loadDone = 0;
  function firePending() {
    const s = pending.shift();
    const m = createMug(byId[s.id], { seg: 88, shadows: true });
    m.root.position.copy(s.pos).setY(0.003);
    m.root.userData.mugId = s.st ? 'st' + s.st.i : s.id;
    const sh = blobShadow(1.3, 0.28); sh.position.copy(s.pos).setY(0.006); mugsG.add(sh);
    m.slot = s; m.spin0 = s.yaw; m.shadowMesh = sh; m.fade = 1;
    m.setHeat(Math.max(0, heat));
    if (s.st) s.st.mug = m;
    mugsG.add(m.root); kilnMugs.push(m);
    live.loadDone++;
  }

  // ---------- state ----------
  let frames = 0, time = 0, spin = 0, prevT = 0, heat = -1;
  let cur = 0, prev = -1, fade = 1, swapSpin = 0, hovered = null;
  const pose = { pos: new THREE.Vector3(), tgt: new THREE.Vector3(), fov: 40 };
  const poseA = { pos: new THREE.Vector3(), tgt: new THREE.Vector3(), fov: 40 };
  const poseB = { pos: new THREE.Vector3(), tgt: new THREE.Vector3(), fov: 40 };
  const topPose = (a, out) => { out.pos.set(0, KILN.H + fitD(KILN.R * 2 + (a < 1 ? 0.3 : 3.2), 40, a), 0.05); out.tgt.set(0, 0, 0); out.fov = 40; return out; };
  function stationPose(i, out) {
    const st = stations[clamp(i, 0, stations.length - 1)];
    const a = camera.aspect;
    const size = Math.max(st.pw || st.w, (st.ph || st.h) * 0.75);
    const dist = a > 1 ? 2.6 : Math.max(1.8, fitD(size * 1.25, 54, a));
    out.pos.copy(st.pos).addScaledVector(st.rad, dist).setY(0.36);
    out.tgt.copy(st.pos).setY((st.ph || st.h) * 0.5);
    out.fov = 54;
    return out;
  }

  function update(dt) {
    time += dt; frames++;
    if (pending.length && frames > 2 && (live.T > 3 || frames % 3 === 0)) firePending();
    const a = camera.aspect;
    const T = live.T;
    const dT = T - prevT; prevT = T;

    // ---------- hero: spin, swap through the collection, tumble, settle ----------
    const vel = angVel(T);
    spin += vel * dt + dT * 3.2;
    spinG.rotation.y = spin;
    const tt = seg(T, 2.05, 3.15);
    pivot.rotation.x = eio(tt) * Math.PI * 2;
    pivot.rotation.z = Math.sin(tt * Math.PI) * 0.45;
    pivot.position.y = 0.5 + Math.sin(tt * Math.PI) * 0.42;
    heroShadow.scale.setScalar(1 - Math.sin(tt * Math.PI) * 0.25);
    let want = 0;
    if (T > 0.75 && T < 2.95) want = 1 + (((Math.floor((spin - swapSpin) / (Math.PI * 2 * 1.6)) % (heroes.length - 1)) + heroes.length - 1) % (heroes.length - 1));
    else swapSpin = spin;
    if (want !== cur) { prev = cur; cur = want; fade = 0; }
    fade = Math.min(1, fade + dt / 0.28);
    const sf = clamp((vel - 5) / 12, 0, 1);
    heroes.forEach((m, i) => {
      const on = i === cur || (i === prev && fade < 1);
      m.root.visible = on;
      if (!on) return;
      m.setOpacity(i === cur ? 1 : 1 - fade);
      m.blurMesh.visible = sf > 0.01 && i === cur; m.blurMat.opacity = sf * 0.92;
      m.ghostMeshes.forEach((g, k) => { g.visible = sf > 0.02 && i === cur; g.rotation.y = (k + 1) * 0.17; g.material.opacity = sf * 0.28 * (1 - k / 6); });
    });
    const hm = heroes[cur];
    const yb = hm.shape.h - hm.shape.depth;
    floorText.mesh.position.y = yb + 0.004 - 0.5;
    floorText.mesh.scale.setScalar(Math.max(0.2, (outerR(hm.shape, yb) - hm.shape.wall) * 1.7));
    const ar = state.lang === 'ar';
    if (T < 0.6) floorText.draw(ar ? ['أهلًا بك', 'في أرقى', 'مجموعة'] : ['Welcome to', 'the finest', 'collection'], '');
    else if (T < 1.15) floorText.draw(ar ? ['كل كوب', 'يبدأ', 'دائرة.'] : ['Every mug', 'begins as', 'a circle.'], '');
    else if (T < 1.62) floorText.draw(ar ? ['من', 'طين فاخر'] : ['Made of', 'fine clay'], ar ? 'فخار حجري · بورسلين' : 'stoneware · porcelain');
    else floorText.draw(ar ? ['بطلاء من', 'معادن نادرة'] : ['Glazed with', 'rare minerals'], ar ? 'نحاس · كوبالت · حديد' : 'copper · cobalt · iron');
    floorText.mesh.material.opacity = 1 - seg(T, 1.8, 2.1);
    floorText.mesh.visible = T < 2.1;

    // ---------- kiln ----------
    story.visible = T < TL.clay[0] + 0.2;
    const showKiln = T > TL.kiln - 0.2;
    kilnG.visible = mugsG.visible = showKiln;
    const h = 1 - ease(seg(T, TL.kiln, TL.top + 0.8));
    if (Math.abs(h - heat) > 0.002) {
      heat = h;
      kilnMugs.forEach((km) => km.setHeat(h));
      kiln.coilMats.forEach((cm) => (cm.emissiveIntensity = h * 2.4));
      kiln.light.intensity = h * 7;
    }
    // the inner mugs step aside once you are ant-sized; the walk's 3D mugs turn into photographs as you reach them
    const inner = 1 - seg(T, TL.descend + 0.2, TL.descend + 0.8);
    kilnMugs.forEach((km) => {
      km.spin0 += 0.32 * dt;
      km.root.rotation.y = km.spin0;
      km.hover = (km.hover || 0) + ((hovered === km.root.userData.mugId ? 1 : 0) - (km.hover || 0)) * (1 - Math.exp(-dt * 10));
      km.root.position.y = 0.003 + km.hover * 0.12;
      let o = 1;
      if (km.slot.ring < 2) o = inner;
      else if (km.slot.st && km.slot.st.photo) o = 1 - km.slot.st.blend;
      if (Math.abs(o - km.fade) > 0.002) { km.fade = o; km.setOpacity(o); km.shadowMesh.material.opacity = 0.28 * o; }
      km.root.visible = o > 0.01;
    });
    stations.forEach((st) => {
      if (!st.photo) return;
      const t0 = TL.stations + st.i * TL.step;
      st.blend = ease(seg(T, t0 - 0.75, t0 - 0.2));
      st.pmat.opacity = st.blend;
      st.plane.visible = st.blend > 0.01;
    });

    // ---------- camera ----------
    let shift = 0;
    if (T < TL.kiln) keyPose(KEYS, T, a, pose);
    else if (T < TL.descend) {
      topPose(a, poseB);
      const k = ease(seg(T, TL.kiln, TL.top));
      pose.pos.set(0, lerp(KILN.H + 2.6, poseB.pos.y, k), lerp(2.0, 0.05, k));
      pose.tgt.set(0, 0, lerp(-0.4, 0, k)); pose.fov = lerp(48, 40, k);
      shift = -0.13 * k; // lower the kiln so the words sit above it, never on a mug
    } else {
      const f = Math.max(-1, (T - TL.stations) / TL.step);
      if (f < -0.02) {
        topPose(a, poseA); stationPose(0, poseB);
        const k = eio(seg(T, TL.descend, TL.stations));
        pose.pos.lerpVectors(poseA.pos, poseB.pos, k);
        pose.pos.y = lerp(poseA.pos.y, poseB.pos.y, Math.pow(k, 0.6));
        pose.tgt.lerpVectors(poseA.tgt, poseB.tgt, Math.pow(k, 0.5));
        pose.fov = lerp(poseA.fov, poseB.fov, k);
        shift = lerp(-0.13, 1, k);
      } else {
        const i = Math.min(stations.length - 1, Math.max(0, Math.floor(f)));
        const frac = i >= stations.length - 1 ? 0 : Math.max(0, f - i);
        const move = eio(seg(frac, 0.62, 1));
        stationPose(i, poseA);
        if (move > 0) {
          stationPose(i + 1, poseB);
          const r0 = Math.hypot(poseA.pos.x, poseA.pos.z), r1 = Math.hypot(poseB.pos.x, poseB.pos.z);
          const a0 = Math.atan2(poseA.pos.z, poseA.pos.x); let a1 = Math.atan2(poseB.pos.z, poseB.pos.x);
          if (a1 - a0 > Math.PI) a1 -= Math.PI * 2; if (a0 - a1 > Math.PI) a1 += Math.PI * 2;
          const ang = lerp(a0, a1, move), rr = lerp(r0, r1, move) - Math.sin(move * Math.PI) * 0.4;
          pose.pos.set(Math.cos(ang) * rr, 0.36 + Math.sin(move * Math.PI) * 0.08, Math.sin(ang) * rr);
          pose.tgt.lerpVectors(poseA.tgt, poseB.tgt, move);
        } else { pose.pos.copy(poseA.pos); pose.tgt.copy(poseA.tgt); }
        pose.fov = 54;
        pose.pos.y += Math.sin(time * 1.1) * 0.005;
        shift = 1;
      }
    }
    camera.fov = pose.fov;
    camera.position.copy(pose.pos);
    camera.lookAt(pose.tgt);
    // on wide screens, slide the mug right while the captions speak on the left
    const side = a > 1.05 ? ease(seg(T, 2.05, 2.5)) * (1 - ease(seg(T, 4.45, 4.8))) : 0;
    if (Math.abs(shift) > 0.001 || side > 0.001) {
      const w = gl.domElement.clientWidth, hh = gl.domElement.clientHeight;
      camera.setViewOffset(w, hh, -w * 0.14 * side, hh * (shift < 0 ? 1 : a > 1.05 ? 0.12 : 0.22) * shift, w, hh);
    } else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  const canPick = () => live.T > TL.top - 0.1 && live.T < TL.descend + 0.2;
  function pick(e) {
    if (!canPick() || e.delta > 8) return;
    let o = e.object; while (o && !o.userData.mugId) o = o.parent;
    if (!o) return;
    e.stopPropagation();
    const id = o.userData.mugId;
    if (id.startsWith && id.startsWith('st') && live.goStation) live.goStation(+id.slice(2));
    else if (live.goStation) live.goStation(0);
  }
  function hover(e, on) {
    if (!on || !canPick()) { hovered = null; document.body.style.cursor = ''; return; }
    let o = e.object; while (o && !o.userData.mugId) o = o.parent;
    hovered = o ? o.userData.mugId : null;
    document.body.style.cursor = hovered ? 'pointer' : '';
  }
  function dispose() { pm.dispose(); envTex.dispose(); }
  return { root, mugsG, update, pick, hover, dispose };
}
