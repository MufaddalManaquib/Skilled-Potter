import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createMug } from './three/mug.js';
import { blobShadow } from './three/props.js';

let R = null, scene, cam;
const cache = new Map();

function init() {
  R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  R.setSize(360, 360, false);
  R.setPixelRatio(1);
  R.toneMapping = THREE.NeutralToneMapping;
  scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;
  scene.add(new THREE.HemisphereLight('#fff4ee', '#e9dcef', 1.1));
  const k = new THREE.DirectionalLight('#fff7f0', 1.7); k.position.set(3, 6, 4); scene.add(k);
  const sh = blobShadow(1.5, 0.3); sh.position.y = 0.002; scene.add(sh);
  cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  cam.position.set(1.4, 1.75, 3.1); cam.lookAt(0.12, 0.47, 0);
}

export function mugThumb(prod) {
  if (cache.has(prod.id)) return cache.get(prod.id);
  if (!R) init();
  const m = createMug(prod, { seg: 96 });
  m.root.rotation.y = -0.55;
  scene.add(m.root);
  R.render(scene, cam);
  const url = R.domElement.toDataURL('image/png');
  scene.remove(m.root); m.dispose();
  cache.set(prod.id, url);
  return url;
}

export function mugShot(prod, yaw = -0.55, size = 360, elev = 1.75) {
  if (!R) init();
  R.setSize(size, size, false);
  cam.position.set(Math.sin(0.42) * 3.45, elev, Math.cos(0.42) * 3.45); cam.lookAt(0.05, 0.5, 0);
  const m = createMug(prod, { seg: 120 });
  m.root.rotation.y = yaw;
  scene.add(m.root);
  R.render(scene, cam);
  const url = R.domElement.toDataURL('image/png');
  scene.remove(m.root); m.dispose();
  R.setSize(360, 360, false);
  cam.position.set(1.4, 1.75, 3.1); cam.lookAt(0.12, 0.47, 0);
  return url;
}

import { buildHand } from './three/hands.js';
export function handShot(pose, yaw, size = 400, t = 0) {
  if (!R) init();
  R.setSize(size, size, false);
  const h = buildHand({ a: 'cup', b: pose, mirror: false, scale: 1 });
  h.setPose(t);
  const grp = new THREE.Group(); grp.add(h.group); grp.rotation.y = yaw; grp.position.y = -0.4;
  scene.add(grp);
  cam.position.set(0, 1.2, 4.2); cam.lookAt(0, 0.6, 0);
  R.render(scene, cam);
  const url = R.domElement.toDataURL('image/png');
  scene.remove(grp);
  R.setSize(360, 360, false); cam.position.set(1.4, 1.75, 3.1); cam.lookAt(0.12, 0.47, 0);
  return url;
}
