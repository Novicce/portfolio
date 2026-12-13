// Neonová 3D scéna v úvodu (three.js, vykresluje se v reálném čase, se září „bloom“).
// Zdroj. Na web jde zabalená verze js/scena.min.js:
//   npx esbuild js/zdroj/scena.js --bundle --minify --format=esm --outfile=js/scena.min.js
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

const canvas = document.querySelector(".scena");
const hero = document.querySelector(".hero");
const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
const malo = () => innerWidth < 760;

const CYAN = 0x00e5ff, MAGENTA = 0xff2bd6, FIALOVA = 0x7b5cff, LIMETKA = 0xc6ff3d;
const POZADI = 0x05060b;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
} catch (e) {
  document.documentElement.classList.add("bez-3d");
}

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, malo() ? 1.5 : 2));
  renderer.setClearColor(POZADI, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(POZADI);
  scene.fog = new THREE.FogExp2(POZADI, 0.045);

  // ---- Neonové prostředí pro odlesky: tmavá místnost se svítícími pruhy
  {
    const env = new THREE.Scene();
    env.background = new THREE.Color(0x020205);
    const pruh = (barva, sila, w, h, x, y, z, ry = 0, rx = 0) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(barva).multiplyScalar(sila), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
    };
    pruh(CYAN, 3.5, 1.2, 14, -6, 0, 2, Math.PI / 2);
    pruh(MAGENTA, 3.5, 1.2, 14, 6, 0, 1, -Math.PI / 2);
    pruh(FIALOVA, 2.5, 16, 1.5, 0, 6, 0, 0, Math.PI / 2);
    pruh(0xffffff, 1.6, 6, 0.4, 0, 3, 6);
    pruh(LIMETKA, 2.5, 0.5, 6, -2, -2, -6);
    pruh(CYAN, 2, 8, 0.3, 2, -5, 3, 0, Math.PI / 2);
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(env, 0.02).texture;
  }

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 11);

  const l1 = new THREE.PointLight(CYAN, 30, 25); l1.position.set(-5, 2, 4); scene.add(l1);
  const l2 = new THREE.PointLight(MAGENTA, 30, 25); l2.position.set(5, -1, 3); scene.add(l2);
  scene.add(new THREE.AmbientLight(0x404060, 0.4));

  const svet = new THREE.Group();
  scene.add(svet);

  // ---- Tekutý chrom (koule deformovaná šumem v shaderu)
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
    float f = snoise(n*1.05+vec3(uCas*0.2)) * 0.7 + snoise(n*2.2-vec3(uCas*0.13)) * 0.16;
    f += pow(max(dot(n,uMys),0.0),6.0) * uMysSila;
    return f * uSila;
  }
  vec3 posun(vec3 p){ vec3 n=normalize(p); return p + n*tvar(n); }
  `;
  const U = { uCas: { value: 0 }, uSila: { value: 0.32 }, uMys: { value: new THREE.Vector3(0, 0, 1) }, uMysSila: { value: 0 } };
  const chrom = new THREE.MeshPhysicalMaterial({
    color: 0xc8cad6, metalness: 1, roughness: 0.08,
    clearcoat: 1, clearcoatRoughness: 0.04,
    iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessMinimum: 200, iridescenceThicknessMaximum: 800,
  });
  chrom.onBeforeCompile = sh => {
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
  const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, malo() ? 40 : 80), chrom);
  svet.add(blob);

  // ---- Svítící drátěná schránka a neonové prstence
  const neon = (barva, sila = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(barva).multiplyScalar(sila), toneMapped: false });
  const linky = (barva, sila, opacity) => new THREE.LineBasicMaterial({ color: new THREE.Color(barva).multiplyScalar(sila), transparent: true, opacity, toneMapped: false });
  const schranka = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.45, 1)), linky(CYAN, 1.6, 0.45));
  svet.add(schranka);
  const prsten1 = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.014, 12, 220), neon(MAGENTA, 3));
  const prsten2 = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.01, 12, 220), neon(CYAN, 3));
  prsten1.rotation.set(1.25, 0.3, 0);
  prsten2.rotation.set(-0.9, -0.5, 0.4);
  svet.add(prsten1, prsten2);

  // ---- Svítící mřížka podlahy, která ubíhá k divákovi
  const UM = { uCas: { value: 0 } };
  const podlaha = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, toneMapped: false, uniforms: UM,
      vertexShader: `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
        uniform float uCas; varying vec3 vP;
        float linka(float x, float w){ float f = abs(fract(x) - 0.5); return smoothstep(w, 0.0, 0.5 - f); }
        void main(){
          vec2 p = vec2(vP.x, vP.z + uCas * 0.6);
          float g = max(linka(p.x * 0.8, 0.04), linka(p.y * 0.8, 0.04));
          float d = length(vP.xz);
          float fade = smoothstep(22.0, 3.0, d);
          vec3 c = mix(vec3(0.0, 0.9, 1.0), vec3(1.0, 0.17, 0.84), smoothstep(-6.0, 6.0, vP.x));
          gl_FragColor = vec4(c * 1.4, g * fade * 0.38);
        }`,
    })
  );
  podlaha.rotation.x = -Math.PI / 2;
  podlaha.position.y = -3.6;
  scene.add(podlaha);

  // ---- Plovoucí holografické karty s ukázkami z portfolia
  const karta = (w, h, r) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return s;
  };
  const tvar = karta(1.6, 1.2, 0.08);
  const geoKarta = new THREE.ShapeGeometry(tvar, 8);
  {
    const pos = geoKarta.attributes.position, uv = geoKarta.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + 0.8) / 1.6, (pos.getY(i) + 0.6) / 1.2);
  }
  const geoRam = new THREE.BufferGeometry().setFromPoints(tvar.getPoints(12).map(p => new THREE.Vector3(p.x, p.y, 0.002)));
  const loader = new THREE.TextureLoader();
  const base = new URL("../obrazky/", location.href).href;
  const KARTY = [
    { src: "atelier-hlina-nahled.webp", p: [-2.6, 1.7, -1.6], r: [-0.05, 0.5, 0.06], s: 0.95, b: CYAN },
    { src: "olivin-nahled.webp", p: [2.4, 1.45, -1.0], r: [0.04, -0.5, -0.05], s: 0.95, b: MAGENTA },
    { src: "vres-nahled.webp", p: [-0.2, -2.0, 0.9], r: [0.25, -0.15, -0.06], s: 0.8, b: FIALOVA },
    { src: "blacksmith-nahled.webp", p: [2.4, -1.15, -0.6], r: [-0.08, -0.5, 0.07], s: 0.85, b: CYAN },
    { src: "logo-pecet-nahled.webp", p: [-0.4, 2.45, -2.8], r: [0.22, 0.1, 0.04], s: 0.7, b: LIMETKA },
  ];
  const karty = KARTY.map((k, i) => {
    const map = loader.load(base + k.src, () => { if (klid) kresli(); });
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    const g = new THREE.Group();
    const lic = new THREE.Mesh(geoKarta, new THREE.MeshBasicMaterial({ map, color: 0xb8b8c8, side: THREE.DoubleSide }));
    const ram = new THREE.LineLoop(geoRam, linky(k.b, 3, 1));
    const ram2 = new THREE.LineLoop(geoRam, linky(k.b, 2, 0.35));
    ram2.scale.setScalar(1.035);
    g.add(lic, ram, ram2);
    g.scale.setScalar(k.s);
    g.userData = { k, faze: i * 1.7 };
    svet.add(g);
    return g;
  });

  // ---- Neonový prach
  const N = malo() ? 260 : 600;
  const body = new Float32Array(N * 3), barvy = new Float32Array(N * 3);
  const paleta = [CYAN, MAGENTA, FIALOVA, 0xffffff].map(c => new THREE.Color(c));
  for (let i = 0; i < N; i++) {
    const r = 3 + Math.random() * 8, a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1);
    body.set([r * Math.sin(b) * Math.cos(a), r * Math.cos(b) * 0.55, r * Math.sin(b) * Math.sin(a) - 3], i * 3);
    const c = paleta[i % 4]; barvy.set([c.r * 1.5, c.g * 1.5, c.b * 1.5], i * 3);
  }
  const gPrach = new THREE.BufferGeometry();
  gPrach.setAttribute("position", new THREE.BufferAttribute(body, 3));
  gPrach.setAttribute("color", new THREE.BufferAttribute(barvy, 3));
  const prach = new THREE.Points(gPrach, new THREE.PointsMaterial({ size: 0.03, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }));
  scene.add(prach);

  // ---- Záře (bloom) jako ve filmu nebo herním enginu
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.75, 0.5, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ---- Velikost, myš, scroll
  const resize = () => {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    const a = w / h;
    camera.position.z = a < 0.8 ? 17 : a < 1.3 ? 13 : 11;
    camera.updateProjectionMatrix();
    if (a > 1.3) { svet.position.set(2.1, 0.15, 0); svet.scale.setScalar(1); }
    else if (a > 0.8) { svet.position.set(0.8, 1.0, 0); svet.scale.setScalar(0.9); }
    else { svet.position.set(0, 2.3, 0); svet.scale.setScalar(0.68); }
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
    UM.uCas.value = t;
    U.uMysSila.value += ((0.25 + mys.rychlost * 0.9) - U.uMysSila.value) * 0.06;
    v.set(mys.x, -mys.y, 0.8).normalize();
    U.uMys.value.lerp(v, 0.08);

    const intro = klid ? 1 : ease((t - 0.1) / 1.8);
    blob.scale.setScalar((0.5 + 0.5 * intro) * (1 - scroll * 0.25));
    blob.rotation.y = t * 0.1;
    blob.rotation.x = Math.sin(t * 0.13) * 0.2;
    schranka.rotation.y = -t * 0.06;
    schranka.rotation.x = t * 0.03;
    schranka.scale.setScalar(Math.max(0.001, intro) * (1 + scroll * 0.3));
    prsten1.rotation.z = t * 0.12;
    prsten2.rotation.z = -t * 0.09;

    karty.forEach((m, i) => {
      const { k, faze } = m.userData;
      const vstup = klid ? 1 : ease((t - 0.35 - i * 0.12) / 1.6);
      const roz = 1 + scroll * 0.6;
      m.position.set(
        k.p[0] * roz,
        k.p[1] * roz + Math.sin(t * 0.55 + faze) * 0.08 + scroll * 0.6,
        k.p[2] - (1 - vstup) * 7 + scroll * 1.5
      );
      m.rotation.set(
        k.r[0] + Math.sin(t * 0.4 + faze) * 0.05,
        k.r[1] + Math.cos(t * 0.35 + faze) * 0.06,
        k.r[2]
      );
    });

    svet.rotation.y = mys.x * 0.22;
    svet.rotation.x = mys.y * 0.12;
    camera.position.y = -scroll * 1.2;
    prach.rotation.y = t * 0.02;
    composer.render();
  }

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
