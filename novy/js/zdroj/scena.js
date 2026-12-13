// Asteroid v úvodu: nejdřív se nakreslí tužkou, pak se z kresby vynoří lesklý kov.
// V tmavém režimu kresba jemně světélkuje neonově modrou.
// Zdroj. Na web jde zabalená verze js/scena.min.js:
//   npx esbuild js/zdroj/scena.js --bundle --minify --format=esm --outfile=js/scena.min.js
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const canvas = document.querySelector(".scena");
const hero = document.querySelector(".hero");
const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
const malo = () => innerWidth < 760;

// ---- Šum (stejný pro povrch i pro tahy tužkou)
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hash = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); };
const sm = t => t * t * (3 - 2 * t);
const vnoise = (x, y, z) => {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z);
  const fx = sm(x - i), fy = sm(y - j), fz = sm(z - k);
  const l = (a, b, t) => a + (b - a) * t;
  return l(
    l(l(hash(i, j, k), hash(i + 1, j, k), fx), l(hash(i, j + 1, k), hash(i + 1, j + 1, k), fx), fy),
    l(l(hash(i, j, k + 1), hash(i + 1, j, k + 1), fx), l(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), fx), fy), fz);
};
const fbm = (x, y, z, o = 4) => { let a = 0, f = 1, s = 0.5; for (let n = 0; n < o; n++) { a += s * vnoise(x * f, y * f, z * f); f *= 2.03; s *= 0.5; } return a; };

// Krátery: náhodné směry, velikost a hloubka
const KRATERY = Array.from({ length: 9 }, () => {
  const v = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
  return { v, vel: 0.22 + rnd() * 0.3, hl: 0.06 + rnd() * 0.08 };
});
// Tvar asteroidu: směr z jednotkové koule → bod na povrchu
const bod = (d, plus = 0) => {
  let r = 1 + (fbm(d.x * 1.3 + 3.1, d.y * 1.3 + 1.7, d.z * 1.3 + 5.3) - 0.5) * 0.55 + (fbm(d.x * 3.2 + 9, d.y * 3.2, d.z * 3.2, 2) - 0.5) * 0.05;
  for (const c of KRATERY) {
    const t = Math.acos(Math.min(1, Math.max(-1, d.dot(c.v)))) / c.vel;
    if (t < 1) r -= c.hl * (1 - t * t) ** 2;
    r += c.hl * 0.35 * Math.exp(-(((t - 1) / 0.16) ** 2));
  }
  r += plus;
  const p = new THREE.Vector3(d.x * r * 2.05, d.y * r * 0.92, d.z * r * 0.84);
  p.y += 0.16 * (p.x * p.x * 0.18 - 0.3); // lehké prohnutí
  return p;
};

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
} catch (e) {
  document.documentElement.classList.add("bez-3d");
}

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, malo() ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0xffffff, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const svetlo = new THREE.DirectionalLight(0xffffff, 1.4); svetlo.position.set(3, 4, 5); scene.add(svetlo);
  const modra = new THREE.PointLight(0x2fb8ff, 0, 20); modra.position.set(-4, -1, 3); scene.add(modra);
  const modra2 = new THREE.DirectionalLight(0x3fd0ff, 0); modra2.position.set(-2, 1, -5); scene.add(modra2);

  const asteroid = new THREE.Group();
  scene.add(asteroid);

  // ---- Kovový povrch
  let geo = new THREE.SphereGeometry(1, malo() ? 160 : 260, malo() ? 100 : 160);
  geo.deleteAttribute("uv"); geo.deleteAttribute("normal");
  geo = mergeVertices(geo);
  {
    const pos = geo.attributes.position, d = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      d.fromBufferAttribute(pos, i).normalize();
      const p = bod(d);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    geo.computeVertexNormals();
  }
  const kov = new THREE.MeshPhysicalMaterial({
    color: 0xc3c6cd, metalness: 0.92, roughness: 0.24,
    clearcoat: 0.7, clearcoatRoughness: 0.12,
    transparent: true, opacity: 0,
  });
  const povrch = new THREE.Mesh(geo, kov);
  povrch.renderOrder = 1;
  asteroid.add(povrch);

  // ---- Tahy tužkou: příčné řezy a podélné linie, každý tah dvakrát s lehkým chvěním ruky
  const tahy = [];
  const d = new THREE.Vector3();
  const tah = (fn, kroky, prach = 0.006) => {
    const body = [];
    const posunA = rnd() * 10, sila = 0.004 + rnd() * 0.006;
    for (let s = 0; s <= kroky; s++) {
      const t = s / kroky;
      fn(t, d);
      d.normalize();
      const p = bod(d, 0.012 + Math.sin(t * 5 + posunA) * sila * 0.6 + Math.sin(t * 13 + posunA * 3) * prach * 0.25);
      body.push(p);
    }
    tahy.push(body);
  };
  const KRUHY = malo() ? 26 : 38, PODELNE = malo() ? 18 : 26;
  // nejdřív pár rychlých obrysových tahů
  for (const fi of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    tah((t, v) => { const a = 0.04 + t * (Math.PI - 0.08); v.set(Math.cos(a), Math.sin(a) * Math.cos(fi), Math.sin(a) * Math.sin(fi)); }, 140, 0.012);
  }
  // příčné řezy zleva doprava
  for (let i = 0; i < KRUHY; i++) {
    const u = -0.96 + 1.92 * (i / (KRUHY - 1));
    const s = Math.sqrt(1 - u * u), start = rnd() * 6.28, delka = Math.PI * 2 + 0.2 + rnd() * 0.3;
    for (let pruchod = 0; pruchod < 2; pruchod++) {
      const du = (rnd() - 0.5) * 0.012;
      tah((t, v) => { const a = start + t * delka; v.set(u + du + Math.sin(a * 2 + du * 99) * 0.006, s * Math.cos(a), s * Math.sin(a)); }, 150);
    }
  }
  // podélné linie
  for (let j = 0; j < PODELNE; j++) {
    const fi = (j / PODELNE) * Math.PI * 2 + rnd() * 0.05;
    tah((t, v) => { const a = 0.03 + t * (Math.PI - 0.06); v.set(Math.cos(a), Math.sin(a) * Math.cos(fi), Math.sin(a) * Math.sin(fi)); }, 120);
  }
  // pár šrafovacích tahů do stínu
  for (let h = 0; h < 70; h++) {
    const u = -0.85 + rnd() * 1.7, a0 = 2.2 + rnd() * 1.8;
    const s = Math.sqrt(1 - u * u);
    tah((t, v) => { const a = a0 + t * 0.35; v.set(u + t * 0.18, s * Math.cos(a), s * Math.sin(a)); }, 10, 0.002);
  }

  const poz = [], barvy = [];
  for (const body of tahy) {
    const tlak = 0.55 + rnd() * 0.45;
    for (let s = 0; s < body.length - 1; s++) {
      const a = body[s], b = body[s + 1];
      const k = tlak * (0.75 + 0.25 * Math.sin(s * 0.3));
      poz.push(a.x, a.y, a.z, b.x, b.y, b.z);
      barvy.push(k, k, k, k, k, k);
    }
  }
  const gLinky = new THREE.BufferGeometry();
  gLinky.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3));
  gLinky.setAttribute("color", new THREE.Float32BufferAttribute(barvy, 3));
  const VSE = poz.length / 3;
  const tuzka = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, toneMapped: false, depthWrite: false });
  const linky = new THREE.LineSegments(gLinky, tuzka);
  linky.renderOrder = 2;
  asteroid.add(linky);

  // ---- Záře v tmavém režimu
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.45, 0.5, 0.55);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let tmavy = false;
  const BARVA_TMAVA = new THREE.Color(0x07080c);
  const rezim = () => {
    const r = document.documentElement.dataset.theme;
    tmavy = r ? r === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    scene.background = tmavy ? BARVA_TMAVA : null;
    tuzka.color.set(tmavy ? 0x3ec8ff : 0x23252b);
    if (tmavy) tuzka.color.multiplyScalar(1.25);
    kov.color.set(tmavy ? 0x5a6170 : 0xc3c6cd);
    modra.intensity = tmavy ? 14 : 0;
    modra2.intensity = tmavy ? 2.2 : 0;
    svetlo.intensity = tmavy ? 0.8 : 1.4;
    scene.environmentIntensity = tmavy ? 0.28 : 1;
    if (klid) kresli();
  };
  addEventListener("motiv", rezim);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", rezim);

  // ---- Velikost, myš, scroll
  const resize = () => {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.position.z = w / h < 0.75 ? 17 : w / h < 1.2 ? 13 : 10;
    camera.updateProjectionMatrix();
    // široká obrazovka: asteroid vpravo od nadpisu (nadpis ho částečně překrývá); úzká: nahoře
    asteroid.position.set(w / h > 1.2 ? 1.25 : 0, w / h < 0.75 ? 1.6 : 0.15, 0);
  };

  const mys = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", e => { mys.tx = e.clientX / innerWidth * 2 - 1; mys.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  const KRESBA = 6.5; // sekund kreslení
  const start = performance.now();
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

  function kresli(now = performance.now()) {
    const t = klid ? 99 : (now - start) / 1000 + (window.__cas || 0);
    // kreslení tužkou: tahy přibývají jeden po druhém
    const p = Math.min(1, t / KRESBA);
    const n = Math.floor((p < 1 ? 1 - Math.pow(1 - p, 1.6) : 1) * VSE / 2) * 2;
    gLinky.setDrawRange(0, n);
    // z kresby se vynoří kov
    const k = ease((t - KRESBA * 0.7) / 2.4);
    kov.opacity = k;
    kov.depthWrite = k > 0.5;
    tuzka.opacity = (tmavy ? 0.85 : 0.62) - k * (tmavy ? 0.5 : 0.46);
    bloom.strength = tmavy ? 0.45 : 0;

    mys.x += (mys.tx - mys.x) * 0.04;
    mys.y += (mys.ty - mys.y) * 0.04;
    const scroll = Math.min(1, scrollY / Math.max(1, hero.clientHeight));
    asteroid.rotation.set(0.35 + mys.y * 0.15 + Math.sin(t * 0.21) * 0.05, -0.5 + t * 0.07 + mys.x * 0.25, -0.18 + Math.sin(t * 0.17) * 0.04);
    asteroid.scale.setScalar(1 - scroll * 0.15);
    if (tmavy) composer.render(); else renderer.render(scene, camera);
  }

  resize();
  rezim();
  addEventListener("resize", () => { resize(); if (klid) kresli(); });

  let viditelne = true, bezi = false;
  const smycka = now => {
    if (!viditelne || document.hidden) { bezi = false; return; }
    kresli(now);
    requestAnimationFrame(smycka);
  };
  const spust = () => { if (!bezi && !klid) { bezi = true; requestAnimationFrame(smycka); } };
  new IntersectionObserver(([e]) => { viditelne = e.isIntersecting; spust(); }).observe(hero);
  document.addEventListener("visibilitychange", spust);
  if (klid) kresli(); else spust();
}
