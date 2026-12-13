// Interakce: úvodní prezentace (záběry + tečky), filtr a seznam prací, detail projektu, vynořování.
document.documentElement.classList.add("js");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const KOREN = document.documentElement.dataset.koren ?? "../"; // /novy/ leží o složku níž, kořen webu má data-koren=""
const cesta = s => s && !/^(https?:|\/|\.\.\/)/.test(s) ? KOREN + s : s;
const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;
const video = document.querySelector(".hero .pozadi");
// Lišta je nad videem průhledná, jinde bílá.
const lista = document.querySelector(".hlava"), uvod = document.getElementById("uvod");
const listaStav = () => lista.classList.toggle("plna", !uvod || scrollY > uvod.offsetHeight - lista.offsetHeight - 10);
listaStav(); addEventListener("scroll", listaStav, { passive: true }); addEventListener("resize", listaStav);
if (video && klid) { video.removeAttribute("autoplay"); video.pause(); }

// 1) Úvod: záběry se střídají po 7 s, tečky vpravo přepínají ručně, při najetí myší se čeká
{
  const hero = document.querySelector(".hero");
  const slidy = [...hero.querySelectorAll(".slide")];
  const tecky = [...hero.querySelectorAll(".tecky button")];
  const duch = hero.querySelector(".duch");
  let i = 0, casovac;
  const jdi = n => {
    i = (n + slidy.length) % slidy.length;
    slidy.forEach((s, k) => s.classList.toggle("on", k === i));
    tecky.forEach((t, k) => t.setAttribute("aria-selected", k === i));
    duch.classList.remove("on"); void duch.offsetWidth;
    duch.textContent = slidy[i].dataset.duch; duch.classList.add("on");
  };
  const dalsi = () => { clearTimeout(casovac); if (!klid) casovac = setTimeout(() => { jdi(i + 1); dalsi(); }, 7000); };
  tecky.forEach((t, k) => t.addEventListener("click", () => { jdi(k); dalsi(); }));
  hero.addEventListener("pointerenter", () => clearTimeout(casovac));
  hero.addEventListener("pointerleave", dalsi);
  jdi(0); dalsi();
}

// 2) Práce: filtr (kategorie, rok, nástroj, hledání) a seznam s velkým náhledem vpravo
{
  const NAZVY = { web: "Web", eshop: "E-shop", banner: "Banner", karusel: "Karusel", identita: "Identita" };
  const P = window.PROJEKTY || [];
  const $ = id => document.getElementById(id);
  const kat = $("f-kat"), rok = $("f-rok"), nas = $("f-nastroj"), txt = $("f-text");
  const list = $("list"), empty = $("empty"), img = $("panel-img"), hvezda = $("hvezda"), pocet = $("pocet");
  const moznosti = (sel, hodnoty, nazev = v => v) =>
    [...new Set(hodnoty)].sort().forEach(v => sel.insertAdjacentHTML("beforeend", `<option value="${esc(v)}">${esc(nazev(v))}</option>`));
  // všechny kategorie, i ty zatím prázdné (služby na ně odkazují)
  moznosti(kat, Object.keys(NAZVY), v => NAZVY[v]);
  moznosti(rok, P.map(p => String(p.rok)));
  moznosti(nas, P.flatMap(p => p.nastroje || []));

  const bezDiak = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const BARVY = ["#2f6b45", "#4a3f9e", "#8d6577", "#2a2a2a"];
  const vykresli = () => {
    const q = bezDiak(txt.value.trim());
    const vyber = P.map((p, i) => ({ p, i })).filter(({ p }) =>
      (!kat.value || p.kategorie === kat.value) &&
      (!rok.value || String(p.rok) === rok.value) &&
      (!nas.value || (p.nastroje || []).includes(nas.value)) &&
      (!q || bezDiak(`${p.nazev} ${p.popis} ${NAZVY[p.kategorie]}`).includes(q)));
    list.innerHTML = vyber.map(({ p, i }, n) => `
      <li class="radek" data-i="${i}" style="--d:${n * 60}ms;--b:${BARVY[i % BARVY.length]}">
        <button type="button" class="radek-btn" aria-label="Otevřít detail: ${esc(p.nazev)}">
          <span class="nahled"><img src="${esc(cesta(p.obrazek))}" alt="" loading="lazy"><span class="ikona" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg></span></span>
          <span class="info">
            <span class="jmeno">${esc(p.nazev)}</span>
            <span class="meta">${esc(NAZVY[p.kategorie] || p.kategorie)} | ${esc(p.rok)} | ${esc((p.nastroje || []).join(", "))}</span>
            <span class="popis">${esc(p.popis)}</span>
          </span>
          <svg class="dal" viewBox="0 0 16 32" aria-hidden="true"><path d="M3 4l10 12L3 28"/></svg>
        </button>
      </li>`).join("");
    empty.hidden = vyber.length > 0;
    pocet.textContent = `${String(vyber.length).padStart(2, "0")} / ${String(P.length).padStart(2, "0")}`;
    ukaz(null);
  };
  const ukaz = i => {
    if (i == null) { img.classList.remove("on"); hvezda.classList.remove("pryc"); return; }
    img.src = cesta(P[i].obrazek);
    img.classList.add("on"); hvezda.classList.add("pryc");
  };
  [kat, rok, nas].forEach(s => s.addEventListener("change", vykresli));
  txt.addEventListener("input", vykresli);
  $("f-reset").addEventListener("click", () => setTimeout(vykresli));
  list.addEventListener("pointerover", e => { const r = e.target.closest(".radek"); if (r) ukaz(r.dataset.i); });
  list.addEventListener("pointerleave", () => ukaz(null));
  list.addEventListener("focusin", e => { const r = e.target.closest(".radek"); if (r) ukaz(r.dataset.i); });
  // dlaždice služeb nastaví filtr kategorie
  document.querySelectorAll(".dl[data-kat]").forEach(a => a.addEventListener("click", () => { kat.value = a.dataset.kat; vykresli(); }));

  // Detail projektu
  const dlg = $("detail"), body = $("detail-body");
  list.addEventListener("click", e => {
    const r = e.target.closest(".radek");
    if (!r) return;
    const p = P[r.dataset.i];
    const gal = (p.galerie?.length ? p.galerie : [p.obrazek]).map(cesta);
    const velke = (p.kategorie === "karusel" || p.listovat) && gal.length > 1
      ? `<div class="swipe-wrap"><div class="gal swipe" tabindex="0">${gal.map((s, n) => `<img src="${esc(s)}" alt="${esc(p.nazev)} – slide ${n + 1}">`).join("")}</div>
         <button class="sw prev" aria-label="Předchozí">‹</button><button class="sw next" aria-label="Další">›</button></div>`
      : `<div class="gal">${gal.map((s, n) => `<img src="${esc(s)}" alt="${esc(p.nazev)} – obrázek ${n + 1}">`).join("")}</div>`;
    body.innerHTML = `${velke}<div class="txt">
      <span class="meta">${esc(NAZVY[p.kategorie] || p.kategorie)} | ${esc(p.rok)}</span>
      <h2>${esc(p.nazev)}</h2><p>${esc(p.popis)}</p>
      ${p.nastroje?.length ? `<ul class="tools">${p.nastroje.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      ${p.odkaz ? `<a class="sipka tmava" href="${esc(cesta(p.odkaz))}" target="_blank" rel="noopener"><i aria-hidden="true"></i>${esc(p.odkazText || "Otevřít")}</a>` : ""}
    </div>`;
    dlg.showModal ? dlg.showModal() : dlg.setAttribute("open", "");
  });
  const posun = s => { const sw = body.querySelector(".swipe"); if (sw) sw.scrollBy({ left: s * sw.clientWidth, behavior: "smooth" }); };
  body.addEventListener("click", e => { if (e.target.closest(".prev")) posun(-1); if (e.target.closest(".next")) posun(1); });
  dlg.addEventListener("keydown", e => { if (e.key === "ArrowLeft") posun(-1); if (e.key === "ArrowRight") posun(1); });
  dlg.querySelector(".close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

  vykresli();
}

// 3) Jemné vynořování při scrollování
{
  const pozor = new IntersectionObserver(zaznamy => zaznamy.forEach(z => {
    if (z.isIntersecting) { z.target.classList.add("vid"); pozor.unobserve(z.target); }
  }), { rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".sekce-hlava, .dl, .filtr, .vysledky, .kroky li, .omne > *, .kontakt").forEach(el => {
    el.classList.add("odhal");
    pozor.observe(el);
  });
}
document.getElementById("rok").textContent = new Date().getFullYear();

// Postup: odlesk liquid glass sleduje myš
document.querySelectorAll(".kroky li").forEach(li => li.addEventListener("pointermove", e => {
  const r = li.getBoundingClientRect();
  li.style.setProperty("--mx", (e.clientX - r.left) + "px");
  li.style.setProperty("--my", (e.clientY - r.top) + "px");
}));
