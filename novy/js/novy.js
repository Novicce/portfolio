// Interakce: přepínač režimu, tečková navigace, filtr a seznam prací, detail projektu, vynořování.
document.documentElement.classList.add("js");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const cesta = s => s && !/^(https?:|\/|\.\.\/)/.test(s) ? "../" + s : s; // stránka leží o složku níž

// 1) Světlý / tmavý režim
document.getElementById("theme").addEventListener("click", () => {
  const root = document.documentElement;
  const tmavy = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = tmavy ? "light" : "dark";
  try { localStorage.setItem("motiv", root.dataset.theme); } catch (e) {}
  dispatchEvent(new Event("motiv")); // dá vědět 3D asteroidu
});

// 2) Tečková navigace: zvýrazní sekci, kterou právě čtete
{
  const tecky = [...document.querySelectorAll(".tecky a")];
  const sekce = tecky.map(a => document.querySelector(a.getAttribute("href")));
  const obnov = () => {
    const stred = innerHeight * 0.45;
    let i = 0;
    sekce.forEach((s, n) => { if (s.getBoundingClientRect().top <= stred) i = n; });
    tecky.forEach((a, n) => a.classList.toggle("on", n === i));
    document.body.classList.toggle("na-hero", i === 0);
  };
  addEventListener("scroll", obnov, { passive: true });
  addEventListener("resize", obnov);
  obnov();
}

// 3) Práce: filtr (kategorie, rok, nástroj, hledání) a seznam s velkým náhledem vpravo
{
  const NAZVY = { web: "Web", eshop: "E-shop", banner: "Banner", karusel: "Karusel", identita: "Identita" };
  const P = window.PROJEKTY || [];
  const $ = id => document.getElementById(id);
  const kat = $("f-kat"), rok = $("f-rok"), nas = $("f-nastroj"), txt = $("f-text");
  const list = $("list"), empty = $("empty"), img = $("panel-img"), hvezda = $("hvezda"), pocet = $("pocet");
  const moznosti = (sel, hodnoty, nazev = v => v) => {
    [...new Set(hodnoty)].sort().forEach(v => sel.insertAdjacentHTML("beforeend", `<option value="${esc(v)}">${esc(nazev(v))}</option>`));
  };
  moznosti(kat, P.map(p => p.kategorie), v => NAZVY[v] || v);
  moznosti(rok, P.map(p => String(p.rok)));
  moznosti(nas, P.flatMap(p => p.nastroje || []));

  const bezDiak = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const vykresli = () => {
    const q = bezDiak(txt.value.trim());
    const vyber = P.map((p, i) => ({ p, i })).filter(({ p }) =>
      (!kat.value || p.kategorie === kat.value) &&
      (!rok.value || String(p.rok) === rok.value) &&
      (!nas.value || (p.nastroje || []).includes(nas.value)) &&
      (!q || bezDiak(`${p.nazev} ${p.popis} ${NAZVY[p.kategorie]}`).includes(q)));
    list.innerHTML = vyber.map(({ p, i }, n) => `
      <li class="radek" data-i="${i}" style="--d:${n * 60}ms">
        <button type="button" class="radek-btn" aria-label="Otevřít detail: ${esc(p.nazev)}">
          <span class="nahled"><img src="${esc(cesta(p.obrazek))}" alt="" loading="lazy"></span>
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

  // Detail projektu
  const dlg = $("detail"), body = $("detail-body");
  list.addEventListener("click", e => {
    const r = e.target.closest(".radek");
    if (!r) return;
    const p = P[r.dataset.i];
    const gal = (p.galerie?.length ? p.galerie : [p.obrazek]).map(cesta);
    const velke = p.kategorie === "karusel" && gal.length > 1
      ? `<div class="swipe-wrap"><div class="gal swipe" tabindex="0">${gal.map((s, n) => `<img src="${esc(s)}" alt="${esc(p.nazev)} – slide ${n + 1}">`).join("")}</div>
         <button class="sw prev" aria-label="Předchozí">‹</button><button class="sw next" aria-label="Další">›</button></div>`
      : `<div class="gal">${gal.map((s, n) => `<img src="${esc(s)}" alt="${esc(p.nazev)} – obrázek ${n + 1}">`).join("")}</div>`;
    body.innerHTML = `${velke}<div class="txt">
      <span class="meta">${esc(NAZVY[p.kategorie] || p.kategorie)} | ${esc(p.rok)}</span>
      <h2>${esc(p.nazev)}</h2><p>${esc(p.popis)}</p>
      ${p.nastroje?.length ? `<ul class="tools">${p.nastroje.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      ${p.odkaz ? `<a class="sipka" href="${esc(p.odkaz)}" target="_blank" rel="noopener"><i></i>Zobrazit projekt</a>` : ""}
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

// 4) Jemné vynořování při scrollování
{
  const pozor = new IntersectionObserver(zaznamy => zaznamy.forEach(z => {
    if (z.isIntersecting) { z.target.classList.add("vid"); pozor.unobserve(z.target); }
  }), { rootMargin: "0px 0px -6% 0px" });
  document.querySelectorAll(".nadpis, .seznam li, .filtr, .vysledky, .velky-text, .kroky, .mail").forEach(el => {
    el.classList.add("odhal");
    pozor.observe(el);
  });
}
document.getElementById("rok").textContent = new Date().getFullYear();
