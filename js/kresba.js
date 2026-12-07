// Linka, která se kreslí přes celou stránku podle scrollování, a přepínač světlého a tmavého režimu.
{
  const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const NS = "http://www.w3.org/2000/svg";

  /* ---------- 3) Světlý / tmavý režim ---------- */
  const root = document.documentElement;
  const tlacitko = document.getElementById("theme");
  const jeTmavy = () => root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  if (tlacitko) {
    tlacitko.addEventListener("click", () => {
      const novy = jeTmavy() ? "light" : "dark";
      root.dataset.theme = novy;
      try { localStorage.setItem("motiv", novy); } catch (e) {}
    });
  }

  /* ---------- 2) Linka, která se kreslí při scrollování ---------- */
  const hero = document.querySelector(".hero");
  const sekce = [...document.querySelectorAll("main > section")].slice(1);
  if (hero && sekce.length) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "scroll-line");
    svg.setAttribute("aria-hidden", "true");
    const cara = document.createElementNS(NS, "path");
    const hrot = document.createElementNS(NS, "circle");
    hrot.setAttribute("r", "3.2");
    svg.append(cara, hrot);
    document.body.append(svg);

    let delka = 0, vzorky = [], zobrazeno = 0, cil = 0, bezi = false;

    const postav = () => {
      const W = document.documentElement.clientWidth;
      const H = document.documentElement.scrollHeight;
      svg.setAttribute("width", W);
      svg.setAttribute("height", H);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const okraj = Math.max(10, Math.min(60, (W - 1240) / 4 + 14));
      const vlevo = okraj, vpravo = W - okraj;
      const top = el => el.getBoundingClientRect().top + scrollY;

      // start: pod skicou v úvodu, vpravo
      let x = vpravo, y = top(hero) + hero.offsetHeight * 0.55;
      let d = `M${x} ${y}`;
      sekce.forEach((s, i) => {
        const hrana = top(s);                 // hranice mezi sekcemi
        const strana = i % 2 === 0 ? vlevo : vpravo;
        // dolů po okraji s jemným vlněním
        const y1 = hrana - 26;
        const vl = x === vpravo ? -14 : 14;
        d += ` C${x + vl} ${y + (y1 - y) * 0.35}, ${x - vl} ${y + (y1 - y) * 0.7}, ${x} ${y1}`;
        // přes stránku po hranici sekce, se smyčkou uprostřed
        const mx = (x + strana) / 2, smer = strana > x ? 1 : -1;
        d += ` C${x} ${hrana}, ${mx - 60 * smer} ${hrana + 8}, ${mx} ${hrana}`;
        d += ` c${18 * smer} -6, ${24 * smer} -30, ${4 * smer} -32 c${-20 * smer} -2, ${-18 * smer} 26, ${6 * smer} 30`;
        d += ` C${mx + 60 * smer} ${hrana + 4}, ${strana} ${hrana}, ${strana} ${hrana + 40}`;
        x = strana; y = hrana + 40;
      });
      const konec = H - 30;
      d += ` C${x} ${(y + konec) / 2}, ${x} ${konec - 40}, ${x} ${konec}`;
      cara.setAttribute("d", d);
      delka = cara.getTotalLength();
      cara.style.strokeDasharray = `${delka} ${delka}`;
      // vzorky: k jaké výšce stránky patří která délka čáry
      vzorky = [];
      for (let i = 0; i <= 600; i++) {
        const l = (delka * i) / 600;
        vzorky.push([l, cara.getPointAtLength(l).y]);
      }
      if (klid) { cara.style.strokeDashoffset = 0; hrot.style.display = "none"; }
      else spocti();
    };

    // délka čáry, jejíž hrot je zhruba ve 65 % výšky okna
    const spocti = () => {
      // u konce stránky se hladina posune až dolů, aby se linka dokreslila celá
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const k = Math.min(scrollY / maxScroll, 1);
      const hladina = scrollY + innerHeight * (0.65 + 0.37 * k * k * k);
      let l = 0;
      for (const [len, yy] of vzorky) { if (yy <= hladina) l = len; else break; }
      cil = l;
      if (!bezi) { bezi = true; requestAnimationFrame(animuj); }
    };
    const animuj = () => {
      zobrazeno += (cil - zobrazeno) * 0.12;
      if (Math.abs(cil - zobrazeno) < 0.5) zobrazeno = cil;
      cara.style.strokeDashoffset = delka - zobrazeno;
      const b = cara.getPointAtLength(Math.max(zobrazeno, 0.01));
      hrot.setAttribute("cx", b.x.toFixed(1));
      hrot.setAttribute("cy", b.y.toFixed(1));
      hrot.style.opacity = zobrazeno > 1 ? 1 : 0;
      if (zobrazeno !== cil) requestAnimationFrame(animuj); else bezi = false;
    };

    postav();
    if (!klid) addEventListener("scroll", spocti, { passive: true });
    let cekani;
    const znovu = () => { clearTimeout(cekani); cekani = setTimeout(postav, 150); };
    addEventListener("resize", znovu);
    const pozorovatel = new ResizeObserver(znovu);
    pozorovatel.observe(document.querySelector("main"));
  }

  /* ---------- 4) Pixely sypané pohybem myši (v pozadí za obsahem) ---------- */
  if (!klid && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const platno = document.createElement("canvas");
    platno.className = "pixely";
    platno.setAttribute("aria-hidden", "true");
    document.body.prepend(platno);
    const ctx = platno.getContext("2d");
    let dpr = 1;
    const velikost = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      platno.width = innerWidth * dpr;
      platno.height = innerHeight * dpr;
    };
    velikost();
    addEventListener("resize", velikost);

    // barvy z palety webu (hlína, olivová, písek, grafit)
    // (proměnné používají light-dark(), proto barvu zjistíme přes skrytý prvek)
    const sonda = document.createElement("span");
    sonda.style.display = "none";
    document.body.append(sonda);
    const barvy = () => ["--clay", "--olive", "--sand", "--ink"].map(v => {
      sonda.style.color = `var(${v})`;
      return getComputedStyle(sonda).color || "#a8573a";
    });
    let paleta = barvy();
    new MutationObserver(() => { paleta = barvy(); }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { paleta = barvy(); });

    const castice = [];
    let px = null, py = null, bezi2 = false, posl = 0;
    addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const x = e.clientX, y = e.clientY;
      if (px !== null) {
        const draha = Math.hypot(x - px, y - py);
        const pocet = Math.min(4, Math.floor(draha / 9));   // víc pixelů při rychlejším pohybu
        for (let i = 0; i < pocet && castice.length < 260; i++) {
          const t = Math.random();
          const s = [4, 5, 6, 8][Math.floor(Math.random() * 4)];
          castice.push({
            x: px + (x - px) * t, y: py + (y - py) * t,
            vx: (Math.random() - 0.5) * 0.6, vy: Math.random() * 0.4,
            s, b: paleta[Math.floor(Math.random() * paleta.length)],
            zivot: 0, delka: 900 + Math.random() * 900
          });
        }
      }
      px = x; py = y;
      if (!bezi2 && castice.length) { bezi2 = true; posl = performance.now(); requestAnimationFrame(sypej); }
    }, { passive: true });

    const sypej = ts => {
      const dt = Math.min(ts - posl, 50); posl = ts;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = castice.length - 1; i >= 0; i--) {
        const c = castice[i];
        c.zivot += dt;
        if (c.zivot >= c.delka) { castice.splice(i, 1); continue; }
        c.vy += 0.0009 * dt;              // jemná gravitace
        c.x += c.vx * dt * 0.06;
        c.y += c.vy * dt * 0.06;
        const k = 1 - c.zivot / c.delka;
        ctx.globalAlpha = 0.55 * k;
        ctx.fillStyle = c.b;
        // zarovnání na mřížku 4 px, ať to působí jako pixely
        ctx.fillRect(Math.round(c.x / 4) * 4, Math.round(c.y / 4) * 4, c.s, c.s);
      }
      ctx.globalAlpha = 1;
      if (castice.length) requestAnimationFrame(sypej);
      else { ctx.clearRect(0, 0, innerWidth, innerHeight); bezi2 = false; }
    };
  }
}

// 5) Otáčení skic v úvodu: na dotykových zařízeních klepnutím (myš to řeší CSS :hover)
{
  const listy = document.querySelectorAll(".sketch .sheet-g");
  listy.forEach(l => l.addEventListener("click", () => {
    if (matchMedia("(hover: hover)").matches) return;
    const bylo = l.classList.contains("otoceno");
    listy.forEach(x => x.classList.remove("otoceno"));
    if (!bylo) l.classList.add("otoceno");
  }));
}
