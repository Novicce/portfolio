// Jednorázový render „fotek“ do úvodu: moderní dům za soumraku (three.js).
// Nepoužívá se přímo na webu. Spustí se v prohlížeči (headless), uloží 3 záběry jako obrázky:
//   npx esbuild render-domu.js --bundle --format=esm --outfile=render.js  → otevřít render.html, window.zaber(n) vrátí dataURL
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const W = 2400, H = 1350;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

let seed = 3;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const platno = (w, h, kresli) => { const c = document.createElement("canvas"); c.width = w; c.height = h; kresli(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xb9a89f, 35, 120);

// ---- Obloha: přechod od tmavě modré nahoře k teplému oparu u obzoru
{
  const g = new THREE.SphereGeometry(300, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
    fragmentShader: `varying vec3 vP; void main(){
      float y = clamp(vP.y, -0.1, 1.0);
      vec3 hor = vec3(0.80,0.64,0.55), mid = vec3(0.42,0.47,0.60), top = vec3(0.08,0.11,0.20);
      vec3 c = mix(hor, mid, smoothstep(0.0, 0.18, y));
      c = mix(c, top, smoothstep(0.12, 0.6, y));
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
  });
  scene.add(new THREE.Mesh(g, m));
}

// ---- Světla soumraku
scene.add(new THREE.HemisphereLight(0x7d8cab, 0x2a2a2c, 0.7));
const slunce = new THREE.DirectionalLight(0xffb98a, 0.55);
slunce.position.set(-30, 18, 20);
slunce.castShadow = true;
slunce.shadow.mapSize.set(4096, 4096);
Object.assign(slunce.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 120 });
slunce.shadow.radius = 4;
scene.add(slunce);

// ---- Materiály
const beton = platno(1024, 512, (x, w, h) => {
  x.fillStyle = "#9c9a96"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${rnd() < 0.5 ? "60,60,60" : "220,220,215"},${rnd() * 0.06})`; x.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 6, 2 + rnd() * 6); }
  x.strokeStyle = "rgba(50,50,50,.35)"; x.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * w / 8, 0); x.lineTo(i * w / 8, h); x.stroke(); }
  for (let j = 0; j <= 4; j++) { x.beginPath(); x.moveTo(0, j * h / 4); x.lineTo(w, j * h / 4); x.stroke(); }
  x.fillStyle = "rgba(40,40,40,.4)";
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) for (const [a, b] of [[.15, .2], [.85, .2], [.15, .8], [.85, .8]]) { x.beginPath(); x.arc((i + a) * w / 8, (j + b) * h / 4, 3, 0, 7); x.fill(); }
});
beton.wrapS = beton.wrapT = THREE.RepeatWrapping;
const omitka = new THREE.MeshStandardMaterial({ color: 0xe9e7e2, roughness: 0.85 });
const betonM = (rx, ry) => { const t = beton.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); };
const tmavyKov = new THREE.MeshStandardMaterial({ color: 0x2a2c30, roughness: 0.45, metalness: 0.6 });

// Okno s teplým interiérem namalovaným na plátno (podlaha, stěny, lampy, pohovka, schody)
const interier = (typ) => platno(1024, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#f7d9a6"); g.addColorStop(0.55, "#e9b16a"); g.addColorStop(1, "#8a5a2c");
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = "rgba(255,240,210,.55)"; x.fillRect(0, 0, w, h * 0.06);
  // zadní stěna s obrazem a policí
  x.fillStyle = "rgba(120,80,40,.25)"; x.fillRect(w * 0.08, h * 0.2, w * 0.18, h * 0.3);
  x.fillStyle = "rgba(90,60,30,.35)"; x.fillRect(w * 0.55, h * 0.42, w * 0.35, h * 0.02);
  // podlaha
  x.fillStyle = "rgba(90,55,25,.55)"; x.fillRect(0, h * 0.78, w, h * 0.22);
  if (typ === "obyvak") {
    x.fillStyle = "#4a3426"; x.fillRect(w * 0.35, h * 0.62, w * 0.3, h * 0.12); x.fillRect(w * 0.35, h * 0.55, w * 0.04, h * 0.12); x.fillRect(w * 0.61, h * 0.55, w * 0.04, h * 0.12);
    x.fillStyle = "#3a2a20"; x.fillRect(w * 0.72, h * 0.6, w * 0.08, h * 0.16);
    x.fillStyle = "#fff4d8"; x.beginPath(); x.arc(w * 0.2, h * 0.35, 14, 0, 7); x.fill();
  }
  if (typ === "schody") {
    x.strokeStyle = "rgba(70,45,20,.8)"; x.lineWidth = 10;
    for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(w * 0.2, h * (0.95 - i * 0.075)); x.lineTo(w * 0.8, h * (0.95 - i * 0.075)); x.stroke(); }
    x.fillStyle = "rgba(255,245,220,.6)"; x.fillRect(w * 0.45, 0, w * 0.1, h);
  }
});
const sklo = (typ, sila = 1.6) => new THREE.MeshStandardMaterial({ map: interier(typ), emissive: 0xffffff, emissiveMap: interier(typ), emissiveIntensity: sila * 0.55, roughness: 0.15, metalness: 0.2 });

const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
const deska = (w, h, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };

// ---- Dům
// přízemí: betonová hmota s velkým proskleným obývákem
box(16, 0.4, 9, betonM(4, 1), 0, 0.2, 0);                       // podesta
box(16, 3.4, 0.5, betonM(4, 1), 0, 2.1, -4.2);                   // zadní stěna
box(0.5, 3.4, 9, betonM(2, 1), -7.75, 2.1, 0);                   // levá stěna
box(4.5, 3.4, 8.5, betonM(1.2, 1), 5.75, 2.1, 0);                // pravá plná hmota přízemí
deska(11, 3.2, sklo("obyvak", 1.7), -2.25, 2.0, 4.0);              // prosklení obýváku
for (let i = 0; i <= 5; i++) box(0.08, 3.2, 0.12, tmavyKov, -7.75 + i * 2.2, 2.0, 4.06); // sloupky
box(11, 0.1, 0.14, tmavyKov, -2.25, 3.58, 4.06);
// patro: bílá konzolová hmota přesahující přes terasu
box(13, 3.2, 8.5, omitka, -1.5, 5.4, -0.6);
box(13.4, 0.25, 8.9, omitka, -1.5, 7.1, -0.6);                   // atika
deska(6, 2.2, sklo("obyvak", 1.1), -4.5, 5.2, 3.67);               // okno v patře
box(6.1, 0.08, 0.1, tmavyKov, -4.5, 6.32, 3.72); box(6.1, 0.08, 0.1, tmavyKov, -4.5, 4.08, 3.72);
// malé čtvercové okno
deska(1.2, 1.2, sklo("obyvak", 0.9), 2.6, 5.6, 3.67);
box(1.4, 0.12, 0.3, tmavyKov, 2.6, 6.26, 3.75); box(1.4, 0.12, 0.3, tmavyKov, 2.6, 4.94, 3.75);
box(0.12, 1.4, 0.3, tmavyKov, 1.94, 5.6, 3.75); box(0.12, 1.4, 0.3, tmavyKov, 3.26, 5.6, 3.75);
// schodišťová věž s prosklením
box(3.2, 8.2, 3.6, betonM(1, 2), 7.6, 4.1, 2.4);
deska(2.2, 7.2, sklo("schody", 1.8), 7.6, 4.1, 4.21);
for (let i = 0; i < 9; i++) box(2.2, 0.05, 0.06, tmavyKov, 7.6, 0.6 + i * 0.85, 4.25);
// svislé lamely (žebrované sklo) přes část fasády
const lamela = new THREE.MeshPhysicalMaterial({ color: 0xd7dde2, roughness: 0.25, transmission: 0.5, thickness: 0.2, transparent: true, opacity: 0.55 });
for (let i = 0; i < 26; i++) box(0.05, 3.1, 0.18, lamela, 0.6 + i * 0.16, 2.0, 4.45);

// ---- Terén, terasa a bazén s odrazem
const dlazba = platno(1024, 1024, (x, w, h) => {
  x.fillStyle = "#77736c"; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { const v = 100 + rnd() * 30; x.fillStyle = `rgb(${v + 10},${v + 6},${v})`; x.fillRect(i * w / 4 + 3, j * h / 8 + 3, w / 4 - 6, h / 8 - 6); }
});
dlazba.wrapS = dlazba.wrapT = THREE.RepeatWrapping; dlazba.repeat.set(12, 12);
const zem = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: dlazba, roughness: 0.75 }));
zem.rotation.x = -Math.PI / 2; zem.receiveShadow = true; scene.add(zem);
const trava = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshStandardMaterial({ color: 0x3d4a37, roughness: 1 }));
trava.rotation.x = -Math.PI / 2; trava.position.set(0, 0.005, -40); scene.add(trava);
const voda = new Reflector(new THREE.PlaneGeometry(14, 4.2), { textureWidth: 2048, textureHeight: 1024, color: 0x7f9aa8, clipBias: 0.003 });
voda.rotation.x = -Math.PI / 2; voda.position.set(-3, 0.02, 7.6); scene.add(voda);
box(14.4, 0.12, 0.2, betonM(3, 0.1), -3, 0.06, 5.4); box(14.4, 0.12, 0.2, betonM(3, 0.1), -3, 0.06, 9.8);
const led = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x9fe6ff).multiplyScalar(2.2), toneMapped: false });
box(13.8, 0.03, 0.05, led, -3, 0.035, 5.55);
// trámy terasy a nízké rostliny
for (let i = 0; i < 18; i++) {
  const k = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35 + rnd() * 0.35, 3), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(0.27 + rnd() * 0.05, 0.2, 0.1 + rnd() * 0.04), roughness: 1 }));
  k.position.set(5 + rnd() * 6, 0.25, 6 + rnd() * 4); k.scale.y = 0.7; k.castShadow = true; scene.add(k);
}
for (let i = 0; i < 14; i++) {
  const k = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.9 + rnd() * 0.6, 4), new THREE.MeshStandardMaterial({ color: 0x55613f, roughness: 1 }));
  k.position.set(-9.5 + rnd() * 1.2, 0.5, 5 + rnd() * 3); k.rotation.z = (rnd() - 0.5) * 0.6; scene.add(k);
}
// vzdálené siluety stromů na obzoru
{
  const m = new THREE.MeshStandardMaterial({ color: 0x2b3030, roughness: 1 });
  for (let i = 0; i < 60; i++) {
    const t = new THREE.Mesh(new THREE.SphereGeometry(2 + rnd() * 3, 12, 8), m);
    t.position.set(-90 + i * 3 + rnd() * 2, 1 + rnd() * 2, -45 - rnd() * 15); t.scale.y = 0.8 + rnd() * 0.8; scene.add(t);
  }
}
// teplá světla z interiéru dopadající ven
for (const [x, y, z, s] of [[-5, 2, 3.2, 14], [0, 2, 3.2, 14], [7.6, 3, 3.6, 10], [-4.5, 5.2, 3.2, 8]]) {
  const l = new THREE.PointLight(0xffb36b, s, 12, 1.6); l.position.set(x, y, z); scene.add(l);
}

// ---- Kamera, záře a záběry
const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 500);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.28, 0.5, 0.9));
composer.addPass(new OutputPass());

const ZABERY = [
  { pos: [-1, 3.2, 25], cil: [1, 3.0, 0], fov: 40 },   // čelně, bazén v popředí
  { pos: [-20, 1.6, 17], cil: [0, 3.5, 2], fov: 36 },  // šikmo zleva od stromu
  { pos: [6, 5.5, 30], cil: [-1, 3.6, 0], fov: 30 },  // zprava od věže, nízko u bazénu
];
window.zaber = n => {
  const z = ZABERY[n];
  camera.position.set(...z.pos); camera.fov = z.fov; camera.updateProjectionMatrix();
  camera.lookAt(...z.cil);
  composer.render();
  return renderer.domElement.toDataURL("image/png");
};
window.hotovo = true;
