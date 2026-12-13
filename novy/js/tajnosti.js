// Tajnosti (easter eggy). Nic se nespustí samo, jen na skrytý podnět návštěvníka.
// 1) Konamiho kód ↑↑↓↓←→←→BA → déšť geometrických tvarů v barvách webu.
// 2) Napsat na klávesnici „kresli“ → tužka kreslí po celé stránce, čáry samy vyblednou. Znovu „kresli“ = vypnout.
// 3) 5× rychle kliknout na logo → znak se roztočí a pozdraví.
// 4) Klik na růžovou hvězdu → změní barvu.
// 5) Vzkaz v konzoli prohlížeče pro zvědavé vývojáře.
(() => {
  const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BARVY = ["#4b45f5", "#2f6b45", "#4a3f9e", "#8d6577", "#f4a6d7", "#2a2a2a"];

  // --- Bublina se zprávou ---
  let bublina, casBubliny;
  const zprava = text => {
    if (!bublina) {
      bublina = document.createElement("div");
      bublina.className = "tajna-bublina";
      bublina.setAttribute("role", "status");
      document.body.append(bublina);
    }
    bublina.textContent = text;
    bublina.classList.add("on");
    clearTimeout(casBubliny);
    casBubliny = setTimeout(() => bublina.classList.remove("on"), 3200);
  };

  // --- 1) Déšť tvarů ---
  const dest = () => {
    zprava("↑↑↓↓←→←→BA · Tak tohle znáš. Respekt.");
    if (klid) return;
    const pole = document.createElement("div");
    pole.className = "tajny-dest";
    document.body.append(pole);
    const kusy = [];
    for (let i = 0; i < 70; i++) {
      const el = document.createElement("i");
      const typ = i % 4; // 0 čtverec, 1 kruh, 2 proužek, 3 oblouk
      const vel = 10 + Math.random() * 22;
      el.className = "t" + typ;
      el.style.width = (typ === 2 ? vel * 0.35 : vel) + "px";
      el.style.height = vel + "px";
      el.style.background = typ === 3 ? "none" : BARVY[i % BARVY.length];
      el.style.borderColor = BARVY[i % BARVY.length];
      pole.append(el);
      kusy.push({ el, x: Math.random() * innerWidth, y: -40 - Math.random() * innerHeight * 0.6,
        vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2, r: Math.random() * 360, vr: (Math.random() - 0.5) * 8 });
    }
    const start = performance.now();
    const krok = t => {
      for (const k of kusy) {
        k.vy += 0.12; k.x += k.vx; k.y += k.vy; k.r += k.vr;
        k.el.style.transform = `translate(${k.x}px,${k.y}px) rotate(${k.r}deg)`;
      }
      if (t - start < 4500) requestAnimationFrame(krok); else pole.remove();
    };
    requestAnimationFrame(krok);
  };

  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let poradi = 0, napsano = "";
  addEventListener("keydown", e => {
    if (e.target.closest("input, textarea, select, [contenteditable]")) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    poradi = k === KONAMI[poradi] ? poradi + 1 : (k === KONAMI[0] ? 1 : 0);
    if (poradi === KONAMI.length) { poradi = 0; dest(); }
    if (e.key.length === 1) {
      napsano = (napsano + k).slice(-6);
      if (napsano === "kresli") { napsano = ""; prepniKresleni(); }
    }
  });

  // --- 2) Kreslení tužkou po stránce ---
  let platno, ctx, kreslim = false, posledni = null, cary = [], smycka = 0;
  const velikost = () => {
    const d = devicePixelRatio || 1;
    platno.width = innerWidth * d; platno.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  const vykresli = () => {
    const ted = performance.now();
    cary = cary.filter(c => ted - c.t < 3000);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = "round";
    for (const c of cary) {
      const a = 1 - (ted - c.t) / 3000;
      ctx.strokeStyle = `rgba(42,42,42,${0.75 * a})`;
      ctx.lineWidth = c.w;
      ctx.beginPath(); ctx.moveTo(c.x1, c.y1); ctx.lineTo(c.x2, c.y2); ctx.stroke();
    }
    smycka = cary.length || kreslim ? requestAnimationFrame(vykresli) : 0;
  };
  const tah = e => {
    if (!kreslim || e.pointerType === "touch") return;
    const p = { x: e.clientX, y: e.clientY };
    if (posledni) {
      // jemné roztřesení, ať to vypadá jako grafit, ne jako fix
      const j = () => (Math.random() - 0.5) * 0.8;
      cary.push({ x1: posledni.x + j(), y1: posledni.y + j(), x2: p.x + j(), y2: p.y + j(), w: 1 + Math.random() * 0.8, t: performance.now() });
    }
    posledni = p;
    if (!smycka) smycka = requestAnimationFrame(vykresli);
  };
  const prepniKresleni = () => {
    if (!platno) {
      platno = document.createElement("canvas");
      platno.className = "tajne-platno";
      platno.setAttribute("aria-hidden", "true");
      document.body.append(platno);
      ctx = platno.getContext("2d");
      velikost();
      addEventListener("resize", velikost);
      addEventListener("pointermove", tah, { passive: true });
      document.addEventListener("pointerleave", () => (posledni = null));
    }
    kreslim = !kreslim;
    posledni = null;
    zprava(kreslim ? "✎ Režim tužky zapnutý. Kresli myší. Vypneš ho, když znovu napíšeš „kresli“." : "Tužka odložena.");
    if (kreslim && !smycka) smycka = requestAnimationFrame(vykresli);
  };

  // --- 3) Roztočené logo ---
  const logo = document.querySelector(".logo");
  let kliky = [];
  logo?.addEventListener("click", () => {
    const ted = Date.now();
    kliky = kliky.filter(t => ted - t < 2000).concat(ted);
    if (kliky.length >= 5) {
      kliky = [];
      const znak = logo.querySelector(".znak");
      if (!klid) znak?.animate([{ transform: "rotate(0)" }, { transform: "rotate(720deg)" }], { duration: 1200, easing: "cubic-bezier(.3,1.4,.5,1)" });
      zprava("Ahoj! Tohle logo je M a N propletené dohromady. Hezky, že ses díval tak zblízka.");
    }
  });

  // --- 4) Hvězda mění barvu ---
  document.querySelectorAll(".hvezda").forEach(h => {
    let i = 4;
    h.style.cursor = "inherit";
    h.addEventListener("click", () => {
      i = (i + 1) % BARVY.length;
      if (BARVY[i] === "#2a2a2a") i = (i + 1) % BARVY.length; // tmavá na tmavém panelu by zmizela
      h.style.setProperty("--ruzova", BARVY[i]);
      if (!klid) h.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 500, easing: "ease-out" });
    });
  });

  // --- 5) Vzkaz v konzoli ---
  console.log(
    "%c✎ MN %c Koukáš do kódu? To se mi líbí.\nZkus na stránce napsat „kresli“, nebo si vzpomeň na jeden starý kód ze 80. let. ↑↑↓↓…",
    "background:#4b45f5;color:#fff;font:600 14px sans-serif;padding:4px 8px;border-radius:4px",
    "color:#2a2a2a;font:13px sans-serif"
  );
})();
