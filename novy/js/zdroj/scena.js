// 3D scéna v úvodu (three.js, vykresluje se v reálném čase).
// Zdroj. Na web jde zabalená verze js/scena.min.js:
//   npx esbuild js/zdroj/scena.js --bundle --minify --format=esm --outfile=js/scena.min.js
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const canvas = document.querySelector(".scena");
const hero = document.querySelector(".hero");
const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
const malo = () => innerWidth < 760;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
} catch (e) {
  document.documentElement.classList.add("bez-3d");
}

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, malo() ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  // Světla: teplé shora, hliněné zespodu, olivové zezadu (barevné odlesky)
  const l1 = new THREE.DirectionalLight(0xfff1dc, 1.6); l1.position.set(4, 6, 5); scene.add(l1);
  const l2 = new THREE.PointLight(0xe0784f, 40, 20); l2.position.set(-4, -3, 3); scene.add(l2);
  const l3 = new THREE.PointLight(0xa9b56f, 60, 20); l3.position.set(3, 1, -4); scene.add(l3);

  const svet = new THREE.Group();
  scene.add(svet);

  // ---- Tekutá skulptura (koule deformovaná šumem v shaderu)
  const NOISE = `
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+2.0*C.xxx; vec3 x3=x0-1.0+3.0*C.xxx;
    i=mod(i,289.0);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=1.0/7.0; vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }
  uniform float uCas; uniform float uSila; uniform vec3 uMys; uniform float uMysSila;
  float tvar(vec3 n){
    float f = snoise(n*0.95+vec3(uCas*0.14)) * 0.75 + snoise(n*1.9-vec3(uCas*0.09)) * 0.12;
    f += pow(max(dot(n,uMys),0.0),6.0) * uMysSila;
    return f * uSila;
  }
  vec3 posun(vec3 p){ vec3 n=normalize(p); return p + n*tvar(n); }
  `;
  const U = { uCas: { value: 0 }, uSila: { value: 0.3 }, uMys: { value: new THREE.Vector3(0, 0, 1) }, uMysSila: { value: 0 } };
  const blobMat = new THREE.MeshPhysicalMaterial({
    color: 0xa9472a, roughness: 0.12, metalness: 0.25,
    clearcoat: 1, clearcoatRoughness: 0.06,
    iridescence: 0.6, iridescenceIOR: 1.4, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 620,
  });
  blobMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = NOISE + sh.vertexShader
      .replace("#include <beginnormal_vertex>", `
        vec3 nn = normalize(position);
        vec3 tg = normalize(abs(nn.y) < 0.99 ? cross(nn, vec3(0.0,1.0,0.0)) : cross(nn, vec3(1.0,0.0,0.0)));
        vec3 bt = cross(nn, tg);
        vec3 posD = posun(position);
        vec3 pa = posun(position + tg*0.012);
        vec3 pb = posun(position + bt*0.012);
        vec3 objectNormal = normalize(cross(pa - posD, pb - posD));
        if (dot(objectNormal, nn) < 0.0) objectNormal = -objectNormal;
        #ifdef USE_TANGENT
          vec3 objectTangent = vec3( tangent.xyz );
        #endif`)
      .replace("#include <begin_vertex>", "vec3 transformed = posD;");
  };
  const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, malo() ? 40 : 80), blobMat);
  svet.add(blob);

  // Tenký prstenec kolem skulptury
  const prsten = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.012, 16, 200),
    new THREE.MeshPhysicalMaterial({ color: 0xe8d9bf, metalness: 1, roughness: 0.2 })
  );
  prsten.rotation.set(1.2, 0.2, 0);
  svet.add(prsten);

  // ---- Plovoucí karty s ukázkami z portfolia (skutečná 3D deska se zaoblenými rohy)
  const karta = (w, h, r) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 8 });
    g.translate(0, 0, -0.02);
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
    return g;
  };
  const geoKarta = karta(1.6, 1.2, 0.07);
  const hrana = new THREE.MeshPhysicalMaterial({ color: 0x1c1a17, roughness: 0.3, metalness: 0.6, clearcoat: 1 });
  const loader = new THREE.TextureLoader();
  const base = new URL("../obrazky/", location.href).href;
  const KARTY = [
    { src: "atelier-hlina-nahled.webp", p: [-2.5, 1.75, -1.6], r: [-0.05, 0.5, 0.06], s: 0.95 },
    { src: "olivin-nahled.webp", p: [2.35, 1.45, -1.0], r: [0.04, -0.5, -0.05], s: 0.95 },
    { src: "vres-nahled.webp", p: [-0.2, -2.0, 0.9], r: [0.2, -0.15, -0.06], s: 0.8 },
    { src: "blacksmith-nahled.webp", p: [2.35, -1.15, -0.6], r: [-0.08, -0.5, 0.07], s: 0.85 },
    { src: "logo-pecet-nahled.webp", p: [-0.4, 2.4, -2.8], r: [0.22, 0.1, 0.04], s: 0.7 },
  ];
  let nacteno = 0;
  const karty = KARTY.map((k, i) => {
    const map = loader.load(base + k.src, () => { nacteno++; if (klid) kresli(); });
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const lic = new THREE.MeshPhysicalMaterial({ map, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15, envMapIntensity: 0.5 });
    const m = new THREE.Mesh(geoKarta, [lic, hrana]);
    m.scale.setScalar(k.s);
    m.userData = { k, faze: i * 1.7 };
    svet.add(m);
    return m;
  });

  // ---- Jemný prach ve vzduchu
  const N = malo() ? 220 : 480;
  const body = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 3 + Math.random() * 6, a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1);
    body.set([r * Math.sin(b) * Math.cos(a), r * Math.cos(b) * 0.6, r * Math.sin(b) * Math.sin(a) - 2], i * 3);
  }
  const gPrach = new THREE.BufferGeometry();
  gPrach.setAttribute("position", new THREE.BufferAttribute(body, 3));
  const prach = new THREE.Points(gPrach, new THREE.PointsMaterial({ color: 0xe8d9bf, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(prach);

  // ---- Velikost, myš, scroll
  const resize = () => {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // na úzké obrazovce couvnout, aby se vše vešlo
    const a = w / h;
    camera.position.z = a < 0.8 ? 16 : a < 1.3 ? 12.5 : 10.5;
    camera.updateProjectionMatrix();
    // široká obrazovka: scéna vpravo od textu; úzká: nahoře nad textem
    if (a > 1.3) { svet.position.set(2.1, 0.15, 0); svet.scale.setScalar(1); }
    else if (a > 0.8) { svet.position.set(0.8, 1.0, 0); svet.scale.setScalar(0.9); }
    else { svet.position.set(0, 2.2, 0); svet.scale.setScalar(0.68); }
  };
  resize();
  addEventListener("resize", () => { resize(); if (klid) kresli(); });

  const mys = { x: 0, y: 0, tx: 0, ty: 0, rychlost: 0 };
  addEventListener("pointermove", e => {
    const nx = e.clientX / innerWidth * 2 - 1, ny = e.clientY / innerHeight * 2 - 1;
    mys.rychlost = Math.min(1, mys.rychlost + Math.hypot(nx - mys.tx, ny - mys.ty) * 2);
    mys.tx = nx; mys.ty = ny;
  }, { passive: true });

  const start = performance.now();
  const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
  const v = new THREE.Vector3();

  function kresli(now = performance.now()) {
    const t = klid ? 4 : (now - start) / 1000;
    const scroll = Math.min(1, scrollY / Math.max(1, hero.clientHeight));
    mys.x += (mys.tx - mys.x) * 0.05;
    mys.y += (mys.ty - mys.y) * 0.05;
    mys.rychlost *= 0.94;

    U.uCas.value = t;
    U.uMysSila.value += ((0.25 + mys.rychlost * 0.9) - U.uMysSila.value) * 0.06;
    v.set(mys.x, -mys.y, 0.8).normalize();
    U.uMys.value.lerp(v, 0.08);

    const intro = klid ? 1 : ease((t - 0.1) / 1.8);
    blob.scale.setScalar((0.55 + 0.45 * intro) * (1 - scroll * 0.25));
    blob.rotation.y = t * 0.08;
    blob.rotation.x = Math.sin(t * 0.13) * 0.2;
    prsten.rotation.z = t * 0.05;
    prsten.rotation.x = 1.2 + Math.sin(t * 0.2) * 0.08;

    karty.forEach((m, i) => {
      const { k, faze } = m.userData;
      const vstup = klid ? 1 : ease((t - 0.35 - i * 0.12) / 1.6);
      const roz = 1 + scroll * 0.55;
      m.position.set(
        k.p[0] * roz,
        k.p[1] * roz + Math.sin(t * 0.55 + faze) * 0.08 + scroll * 0.6,
        k.p[2] - (1 - vstup) * 6 + scroll * 1.5
      );
      m.rotation.set(
        k.r[0] + Math.sin(t * 0.4 + faze) * 0.05,
        k.r[1] + Math.cos(t * 0.35 + faze) * 0.06,
        k.r[2]
      );
    });

    svet.rotation.y = mys.x * 0.22;
    svet.rotation.x = mys.y * 0.12;
    prach.rotation.y = t * 0.015;
    renderer.render(scene, camera);
  }

  // Kreslit jen když je úvod vidět a karta prohlížeče je aktivní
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
  document.documentElement.classList.add("s-3d");
}
