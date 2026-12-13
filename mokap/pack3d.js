// Güç Plast packaging in 3D: one stage, several packs. Units are centimetres.
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const TAU = Math.PI * 2;

// A tube along X. u runs along the tube, v around it (v = 0.5 faces the camera).
// With taper, the ends squeeze from a circle into a flat vertical seal, like a flow-wrapped roll.
function tube({ half, R, rollHalf = half, sealStart = half, taper = false, front = 0.5, nx = 220, nv = 160 }) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= nx; i++) {
    const u = i / nx, x = -half + 2 * half * u, ax = Math.abs(x);
    let s = 0;
    if (taper) {
      const t = Math.min(1, Math.max(0, (ax - rollHalf) / (sealStart - rollHalf)));
      s = t * t * (3 - 2 * t);
    }
    const ry = R * (1 + (Math.PI / 2 - 1) * s);
    const rz = R * (1 - 0.985 * s);
    for (let j = 0; j <= nv; j++) {
      const v = j / nv, ph = TAU * (front - v);
      let y = ry * Math.sin(ph), z = rz * Math.cos(ph);
      if (taper) {
        const k = 4 * s * (1 - s);
        z += 0.09 * k * Math.sin(ph * 6 + ax * 2.1) * Math.cos(ph);
        y += 0.05 * k * Math.sin(ph * 9 - ax * 1.7);
        if (ax > sealStart) z += 0.018 * Math.cos((ax - sealStart) * TAU * 5.9);
      }
      pos.push(x, y, z);
      uv.push(u, 1 - v);
    }
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nv; j++) {
    const a = i * (nv + 1) + j, b = a + nv + 1;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let i = 0; i <= nx; i++) {            // close the seam at the back
    const a = i * (nv + 1), b = a + nv;
    const x = (n.getX(a) + n.getX(b)) / 2, y = (n.getY(a) + n.getY(b)) / 2, z = (n.getZ(a) + n.getZ(b)) / 2;
    n.setXYZ(a, x, y, z); n.setXYZ(b, x, y, z);
  }
  n.needsUpdate = true;
  return g;
}

function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// The bag roll: a cylinder with faint folds along it and rings on its ends.
function roll(R, half, color) {
  const side = canvasTexture(512, 64, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 22; i++) {
      const x = (i * 97) % w;
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.07)';
      g.fillRect(x, 0, 2 + (i % 3), h);
    }
  });
  const end = canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    for (let r = 250; r > 24; r -= 7) {
      g.beginPath(); g.arc(256, 256, r, 0, TAU);
      g.strokeStyle = (r / 7) % 2 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.14)';
      g.lineWidth = 2; g.stroke();
    }
    g.beginPath(); g.arc(256, 256, 22, 0, TAU); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fill();
  });
  const geo = new THREE.CylinderGeometry(R, R, half * 2, 96, 1, false);
  geo.rotateZ(Math.PI / 2);
  const sideMat = new THREE.MeshPhysicalMaterial({ map: side, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  const endMat = new THREE.MeshStandardMaterial({ map: end, roughness: 0.6 });
  const m = new THREE.Mesh(geo, [sideMat, endMat, endMat]);
  m.castShadow = true;
  return m;
}

const loader = new THREE.TextureLoader();
function loadTex(url) {
  return new Promise((ok, fail) => loader.load(url, t => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t);
  }, undefined, fail));
}

// Packs are built from sizes measured on the print files (cm). jelatin: film W x H; kagit: band width, circumference, roll length.
const ROLL = '#7DB9E2';

async function buildJelatin(cfg, url) {
  const g = new THREE.Group();
  const R = cfg.filmH / TAU, half = cfg.filmW / 2;
  g.add(roll(R - 0.17, half - 2.3, cfg.roll || ROLL));
  const geo = tube({ half, R, rollHalf: half - 2.2, sealStart: half - 0.9, taper: true, front: cfg.front ?? 0.5 });
  const map = await loadTex(url);
  const mk = (side, order) => {
    const mat = new THREE.MeshPhysicalMaterial({
      map, side, transparent: true, depthWrite: false,
      roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.3, envMapIntensity: 1.6,
    });
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = order; m.castShadow = true;
    return m;
  };
  g.add(mk(THREE.BackSide, 1), mk(THREE.FrontSide, 2));
  g.userData.floor = -R * Math.PI / 2 - 0.5;   // the seals reach below the roll
  g.userData.span = { half, R };
  return g;
}

async function buildKagit(cfg, url) {
  const g = new THREE.Group();
  const R = cfg.circ / TAU;
  g.add(roll(R - 0.04, cfg.rollLen / 2, cfg.roll || ROLL));
  const geo = tube({ half: cfg.bandW / 2, R, nv: 180, front: cfg.front ?? 0.6 });
  const map = await loadTex(url);
  const band = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 0.78 }));
  band.castShadow = true;
  g.add(band);
  g.userData.floor = -R;
  g.userData.span = { half: cfg.rollLen / 2, R };
  return g;
}

// Boxes: faces come from the folded dieline (cm), each a quad o + s*u + t*v with its rect in one texture atlas.
async function buildBox(cfg, url) {
  const map = await loadTex(url);
  const pos = [], uv = [], idx = [];
  for (const f of cfg.faces) {
    const o = f.o, u = f.u, v = f.v, b = pos.length / 3;
    pos.push(...o, o[0] + u[0], o[1] + u[1], o[2] + u[2], o[0] + v[0], o[1] + v[1], o[2] + v[2],
      o[0] + u[0] + v[0], o[1] + u[1] + v[1], o[2] + u[2] + v[2]);
    const [u0, v0, u1, v1] = f.uv;
    uv.push(u0, v0, u1, v0, u0, v1, u1, v1);
    idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const skin = new THREE.MeshPhysicalMaterial({ map, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 0.9 });
  const [w, h, d] = cfg.dims;
  const core = new THREE.BoxGeometry(w - 0.03, h - 0.03, d - 0.03);
  const coreMat = new THREE.MeshStandardMaterial({ color: cfg.inner || '#efece6', roughness: 0.85 });
  const one = () => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(geo, skin); m.castShadow = true; m.receiveShadow = true;
    const c = new THREE.Mesh(core, coreMat); c.castShadow = true;
    g.add(m, c);
    return g;
  };
  const g = new THREE.Group();
  const n = cfg.stack || 1, gap = 0.04;
  for (let i = 0; i < n; i++) {
    const b = one();
    b.position.y = (i - (n - 1) / 2) * (h + gap);
    g.add(b);
  }
  g.userData.floor = -(n * h + (n - 1) * gap) / 2;
  g.userData.span = { half: w / 2, R: d / 2 };
  return g;
}

export function buildPack(cfg, url) {
  if (cfg.kind === 'box') return buildBox(cfg, url);
  return cfg.kind === 'jelatin' ? buildJelatin(cfg, url) : buildKagit(cfg, url);
}

// The first sample page: Güç Plast Mini, sizes from the print file.
export const PACKS = {
  jelatin: { label: 'Jelatin', build: (tex) => buildJelatin({ filmW: 19, filmH: 21.9, front: 0.494 }, tex.jelatin) },
  kagit: { label: 'Kağıt', build: (tex) => buildKagit({ bandW: 8, circ: 18, rollLen: 14, front: 0.6 }, tex.kagit) },
};

export async function createStage(canvas, { tex, preserve = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: preserve });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;

  const camera = new THREE.PerspectiveCamera(26, 1, 1, 300);
  camera.position.set(7, 9, 38);

  const key = new THREE.DirectionalLight(0xffffff, 1.25);
  key.position.set(-5, 30, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 });
  key.shadow.radius = 8;
  key.shadow.bias = -0.0004;
  scene.add(key);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe4e6ee, 0.45));
  const rim = new THREE.DirectionalLight(0xffffff, 0.9);
  rim.position.set(14, 6, -12);
  scene.add(rim);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.ShadowMaterial({ opacity: 0.1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const blob = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false, color: 0x000000,
      alphaMap: canvasTexture(256, 256, (g, w, h) => {
        const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        r.addColorStop(0, '#fff'); r.addColorStop(1, '#000');
        g.fillStyle = r; g.fillRect(0, 0, w, h);
      }),
      opacity: 0.28,
    }));
  blob.rotation.x = -Math.PI / 2;
  scene.add(blob);

  const holder = new THREE.Group();
  holder.rotation.y = -0.38;
  scene.add(holder);
  const cache = {};
  let current = null;

  async function setPack(name, cfg, url) {
    if (!cache[name]) cache[name] = cfg ? await buildPack(cfg, url) : await PACKS[name].build(tex);
    if (current) holder.remove(current);
    current = cache[name];
    holder.add(current);
    const f = current.userData.floor;
    floor.position.y = f + 0.001;
    blob.position.y = f + 0.01;
    const sp = current.userData.span || { half: 9.5, R: 3.5 };
    blob.scale.set(sp.half * 2.5, sp.R * 1.9, 1);
    camera.lookAt(0, -0.8, 0);
    return current;
  }

  // Frame the current pack: same viewing direction, distance set so its outline fills `fill` of the frame.
  function fit(fill = 0.84) {
    holder.updateMatrixWorld(true);
    const pts = [];
    current.traverse((o) => {
      if (!o.isMesh) return;
      const p = o.geometry.attributes.position, v = new THREE.Vector3();
      const step = Math.max(1, Math.floor(p.count / 3000));
      for (let i = 0; i < p.count; i += step) pts.push(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).clone());
    });
    const center = new THREE.Box3().setFromPoints(pts).getCenter(new THREE.Vector3());
    const dir = new THREE.Vector3(7, 9, 38).normalize();
    let d = 40;
    for (let k = 0; k < 6; k++) {
      camera.position.copy(center).addScaledVector(dir, d);
      camera.lookAt(center);
      camera.updateMatrixWorld(true);
      let ext = 0;
      for (const q of pts) { const n = q.clone().project(camera); ext = Math.max(ext, Math.abs(n.x), Math.abs(n.y)); }
      d *= ext / fill;
    }
    camera.position.copy(center).addScaledVector(dir, d);
    camera.lookAt(center);
    return center;
  }

  function size(w, h, dpr = 1) {
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  return { renderer, scene, camera, holder, setPack, fit, size, render: () => renderer.render(scene, camera) };
}
