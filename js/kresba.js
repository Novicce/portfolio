// Kreslicí animace: 1) tužka postupně kreslí skicu webu v úvodu,
// 2) linka pokračuje přes celou stránku podle scrollování,
// 3) přepínač světlého a tmavého režimu.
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

  /* ---------- 1) Skica webu, kterou kreslí tužka ---------- */
  const ws = document.querySelector(".ws");
  if (ws) {
    const tahy = [...ws.querySelectorAll(".ink path")];
    const delky = tahy.map(p => p.getTotalLength());
    const celkem = delky.reduce((a, b) => a + b, 0);
    const poznamky = [...ws.querySelectorAll(".note")];
    const pero = ws.querySelector(".pen");

    if (klid) {
      poznamky.forEach(n => n.classList.add("on"));
    } else {
      tahy.forEach((p, i) => { p.style.strokeDasharray = `${delky[i]} ${delky[i]}`; p.style.strokeDashoffset = delky[i]; });

      // Křivka času: začátek kreslí rychle (kostra stránky), detaily přibývají pomaleji.
      const DOBA = 70;            // sekund do úplného dokončení
      const krivka = t => 1 - Math.pow(1 - Math.min(t / DOBA, 1), 1.7);

      // ?cas=30 přeskočí na 30. sekundu kreslení (pro kontrolu vzhledu)
      const ZRYCHLENI = 1;
      let cas = +(new URLSearchParams(location.search).get("cas") || 0), posledni = null, aktivni = 0, hotovo = 0;
      pero.classList.add("on");

      const krok = ts => {
        const dt = (posledni == null ? 0 : Math.min((ts - posledni) / 1000, 0.1)) * ZRYCHLENI;
        posledni = ts;
        cas += dt;
        const cil = celkem * krivka(cas);

        // dokresli všechny tahy až po aktuální délku
        while (aktivni < tahy.length && hotovo + delky[aktivni] <= cil) {
          tahy[aktivni].style.strokeDashoffset = 0;
          hotovo += delky[aktivni];
          aktivni++;
        }
        if (aktivni < tahy.length) {
          const uvnitr = cil - hotovo;
          const p = tahy[aktivni];
          p.style.strokeDashoffset = delky[aktivni] - uvnitr;
          const bod = p.getPointAtLength(uvnitr);
          pero.setAttribute("transform", `translate(${bod.x.toFixed(1)} ${bod.y.toFixed(1)})`);
        }
        poznamky.forEach(n => { if (+n.dataset.at < aktivni) n.classList.add("on"); });

        if (aktivni >= tahy.length) { pero.classList.remove("on"); return; }
        requestAnimationFrame(krok);
      };
      requestAnimationFrame(krok);
    }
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
}
