// Vykreslí portfolio ze souboru data/projekty.js. Tady většinou nic měnit nemusíš.
{
  const NAZVY = { web: "Web", eshop: "E-shop", banner: "Banner", karusel: "Karusel", identita: "Identita" };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const projekty = window.PROJEKTY || [];
  const grid = document.getElementById("grid");
  const empty = document.getElementById("empty");
  const dlg = document.getElementById("detail");
  const body = document.getElementById("detail-body");

  // Skici tužkou pro projekty bez obrázku (podle kategorie)
  const SKICY = {
    web: `<rect x="60" y="34" width="280" height="232" rx="8"/><line x1="60" y1="58" x2="340" y2="58"/>
          <circle cx="76" cy="46" r="3.5"/><circle cx="88" cy="46" r="3.5"/><circle cx="100" cy="46" r="3.5"/>
          <rect x="150" y="41" width="130" height="10" rx="5" class="fa"/>
          <circle cx="82" cy="76" r="7" class="ac"/><line x1="240" y1="76" x2="260" y2="76"/><line x1="270" y1="76" x2="292" y2="76"/><line x1="302" y1="76" x2="322" y2="76"/>
          <text x="78" y="118" class="t2">Vítejte</text><line x1="78" y1="134" x2="170" y2="134" class="fa"/><line x1="78" y1="144" x2="150" y2="144" class="fa"/>
          <rect x="78" y="156" width="60" height="18" rx="9" class="hc"/><rect x="78" y="156" width="60" height="18" rx="9" class="ac"/>
          <rect x="196" y="94" width="128" height="88" rx="4"/><path d="M200 178 L232 132 L250 152 L276 116 L320 178 Z" class="ht"/><path d="M200 178 L232 132 L250 152 L276 116 L320 178"/>
          <circle cx="302" cy="112" r="8" class="ac"/>
          <rect x="78" y="196" width="76" height="54" rx="4"/><rect x="162" y="196" width="76" height="54" rx="4"/><rect x="246" y="196" width="78" height="54" rx="4"/>
          <circle cx="92" cy="210" r="6"/><circle cx="176" cy="210" r="6"/><circle cx="260" cy="210" r="6"/>
          <line x1="88" y1="234" x2="142" y2="234" class="fa"/><line x1="172" y1="234" x2="226" y2="234" class="fa"/><line x1="256" y1="234" x2="312" y2="234" class="fa"/>`,
    eshop: `<rect x="44" y="40" width="312" height="220" rx="8"/><line x1="44" y1="64" x2="356" y2="64"/>
          <path d="M318 46 h14 l-3 12 h-10 z" class="ac"/><circle cx="322" cy="61" r="1.5"/><circle cx="328" cy="61" r="1.5"/>
          <rect x="64" y="82" width="124" height="124" rx="4"/>
          <path d="M98 120 h56 l-6 70 h-44 z" class="ht"/><path d="M98 120 h56 l-6 70 h-44 z"/><path d="M110 120 c0 -26 32 -26 32 0" class="ac"/>
          <text x="206" y="104" class="t2">Bylinný čaj</text><text x="206" y="122" class="t3">Heřmánek &amp; máta · 50 g</text>
          <text x="206" y="156" class="t2" style="fill:var(--c)">149 Kč</text>
          <line x1="206" y1="170" x2="330" y2="170" class="fa"/><line x1="206" y1="180" x2="300" y2="180" class="fa"/>
          <rect x="206" y="190" width="110" height="24" rx="12" class="hc"/><rect x="206" y="190" width="110" height="24" rx="12" class="ac"/>
          <rect x="64" y="220" width="36" height="28" rx="3"/><rect x="108" y="220" width="36" height="28" rx="3"/><rect x="152" y="220" width="36" height="28" rx="3" class="fa"/>
          <text x="300" y="250">−20 %</text>`,
    banner: `<rect x="40" y="58" width="320" height="168" rx="4"/><rect x="44" y="62" width="312" height="160" rx="3" class="fa"/>
          <path d="M214 222 L250 120 L300 120 L336 222 Z" class="ht"/>
          <path d="M240 150 c10 -40 50 -40 60 0 l10 72 h-80 z"/><circle cx="270" cy="104" r="16"/>
          <text x="66" y="118" class="t2" style="font-size:32px">BLACK</text><text x="66" y="150" class="t2" style="font-size:32px;fill:var(--c)">FRIDAY</text>
          <line x1="66" y1="166" x2="180" y2="166" class="fa"/>
          <rect x="66" y="180" width="96" height="26" rx="13" class="hc"/><rect x="66" y="180" width="96" height="26" rx="13" class="ac"/>
          <text x="40" y="250">1200 × 628</text>`,
    karusel: `<rect x="34" y="56" width="104" height="160" rx="6"/><rect x="148" y="56" width="104" height="160" rx="6" class="ac"/><rect x="262" y="56" width="104" height="160" rx="6"/>
          <text x="46" y="96" class="t2" style="font-size:42px">5</text><text x="46" y="118" class="t3">chyb při výběru</text><text x="46" y="132" class="t3">kola</text>
          <circle cx="68" cy="182" r="16"/><circle cx="110" cy="182" r="16"/><path d="M68 182 l18 -26 l24 26 m-24 -26 h20"/>
          <circle cx="200" cy="112" r="30" class="hc"/><circle cx="200" cy="112" r="30"/><circle cx="200" cy="112" r="6"/>
          <line x1="162" y1="164" x2="238" y2="164" class="fa"/><line x1="162" y1="176" x2="224" y2="176" class="fa"/>
          <path d="M282 150 c14 -30 30 10 44 -24 s24 10 26 0" /><line x1="276" y1="176" x2="350" y2="176" class="fa"/>
          <path d="M376 136 l10 0 m-5 -5 l5 5 l-5 5" class="ac"/>
          <circle cx="182" cy="240" r="3" class="ac"/><circle cx="196" cy="240" r="3"/><circle cx="210" cy="240" r="3"/><circle cx="224" cy="240" r="3"/>`,
    identita: `<line x1="80" y1="70" x2="320" y2="70" class="fa"/><line x1="80" y1="210" x2="320" y2="210" class="fa"/>
          <circle cx="150" cy="140" r="64"/><circle cx="152" cy="138" r="61" class="fa"/>
          <path d="M150 140 c0 -36 34 -40 34 -14 c0 22 -34 26 -34 14 z" class="ht"/>
          <path d="M120 176 c4 -40 20 -70 50 -84" class="tk ac"/><path d="M150 100 c-4 30 6 56 30 70" class="tk"/>
          <rect x="242" y="86" width="26" height="26" rx="3" class="hc"/><rect x="242" y="86" width="26" height="26" rx="3" class="ac"/>
          <rect x="276" y="86" width="26" height="26" rx="3" class="ht"/><rect x="276" y="86" width="26" height="26" rx="3"/>
          <rect x="242" y="120" width="26" height="26" rx="3"/>
          <text x="242" y="178" class="t2" style="font-size:26px">Aa</text><text x="282" y="178" class="t3">Manrope</text>
          <text x="80" y="246">logo · barvy · písmo</text>`
  };
  const nahled = p => `<div class="thumb" style="--c:${esc(p.barva || "#a8573a")}">${
    p.obrazek ? `<img src="${esc(p.obrazek)}" alt="${esc(p.nazev)} – ${esc(NAZVY[p.kategorie] || p.kategorie)}, náhled" loading="lazy">`
              : `<svg viewBox="0 0 400 300" aria-hidden="true"><g filter="url(#pencil)">${SKICY[p.kategorie] || SKICY.web}</g></svg>`
  }</div>`;

  const vykresli = filtr => {
    const vyber = projekty.map((p, i) => ({ p, i })).filter(({ p }) => filtr === "vse" || p.kategorie === filtr);
    grid.innerHTML = vyber.map(({ p, i }) => `
      <article class="card" data-i="${i}">
        <button class="card-btn" aria-label="Otevřít detail: ${esc(p.nazev)}">${nahled(p)}</button>
        <h3>${esc(p.nazev)}</h3>
        <p class="meta">${esc(NAZVY[p.kategorie] || p.kategorie)} · ${esc(p.rok)}</p>
        <p class="card-popis">${esc(p.popis)}</p>
      </article>`).join("");
    empty.hidden = vyber.length > 0;
  };

  document.querySelector(".filters").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    document.querySelectorAll(".filters button").forEach(x => x.classList.toggle("on", x === b));
    vykresli(b.dataset.f);
  });

  grid.addEventListener("click", e => {
    const c = e.target.closest(".card");
    if (!c) return;
    const p = projekty[c.dataset.i];
    const velke = p.galerie?.length
      ? p.kategorie === "karusel" && p.galerie.length > 1
        ? `<div class="swipe-wrap"><div class="gal swipe" tabindex="0">${p.galerie.map((src, n) => `<img src="${esc(src)}" alt="${esc(p.nazev)} – slide ${n + 1}">`).join("")}</div>
           <button class="sw prev" aria-label="Předchozí slide">‹</button><button class="sw next" aria-label="Další slide">›</button></div>`
        : `<div class="gal">${p.galerie.map((src, n) => `<img src="${esc(src)}" alt="${esc(p.nazev)} – obrázek ${n + 1}">`).join("")}</div>`
      : nahled(p);
    body.innerHTML = `${velke}<div class="txt">
      <span class="meta">${esc(NAZVY[p.kategorie] || p.kategorie)} · ${esc(p.rok)}</span>
      <h2>${esc(p.nazev)}</h2>
      <p>${esc(p.popis)}</p>
      ${p.nastroje?.length ? `<ul class="tools">${p.nastroje.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
      ${p.odkaz ? `<a class="btn" href="${esc(p.odkaz)}" target="_blank" rel="noopener">Zobrazit projekt</a>` : ""}
    </div>`;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  });

  // Listování karuselem v detailu (tlačítka a šipky)
  const posun = smer => {
    const sw = body.querySelector(".swipe");
    if (sw) sw.scrollBy({ left: smer * sw.clientWidth, behavior: "smooth" });
  };
  body.addEventListener("click", e => {
    if (e.target.closest(".prev")) posun(-1);
    if (e.target.closest(".next")) posun(1);
  });
  dlg.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") posun(-1);
    if (e.key === "ArrowRight") posun(1);
  });

  dlg.querySelector(".close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });

  document.getElementById("rok").textContent = new Date().getFullYear();
  vykresli("vse");
}
