// Interakce nového designu: přepínač režimu, odhalování při scrollu, světlo pod myší, náklon karet, manifest.
document.documentElement.classList.add("js");
const mysOK = matchMedia("(hover: hover) and (pointer: fine)").matches;
const klid = matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1) Přepínač světlý / tmavý (pamatuje si volbu)
document.getElementById("theme").addEventListener("click", () => {
  const root = document.documentElement;
  const tmavy = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = tmavy ? "light" : "dark";
  try { localStorage.setItem("motiv", root.dataset.theme); } catch (e) {}
});

// 2) Lišta nahoře zhoustne po odscrollování
const hlava = document.querySelector(".top");
const lista = () => hlava.classList.toggle("scrolled", scrollY > 40);
addEventListener("scroll", lista, { passive: true });
lista();

// 3) Prvky se při scrollování plynule vynoří (i karty portfolia, které se vykreslují později)
const pozor = new IntersectionObserver(zaznamy => zaznamy.forEach(z => {
  if (z.isIntersecting) { z.target.classList.add("vid"); pozor.unobserve(z.target); }
}), { rootMargin: "0px 0px -8% 0px" });
const sleduj = () => document.querySelectorAll(".odhal:not(.vid), .card:not(.odhal)").forEach(el => {
  el.classList.add("odhal");
  pozor.observe(el);
});
sleduj();
new MutationObserver(sleduj).observe(document.getElementById("grid"), { childList: true });

// 4) Světlo, které sleduje myš (dlaždice služeb a náhledy projektů)
if (mysOK) {
  addEventListener("pointermove", e => {
    const el = e.target.closest?.(".dlazdice, .thumb");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`);
    el.style.setProperty("--y", `${e.clientY - r.top}px`);
  }, { passive: true });
}

// 5) Jemný 3D náklon karet portfolia
if (mysOK && !klid) {
  const grid = document.getElementById("grid");
  grid.addEventListener("pointermove", e => {
    const b = e.target.closest(".card-btn");
    if (!b) return;
    const r = b.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    b.style.transform = `rotateY(${x * 7}deg) rotateX(${-y * 7}deg)`;
  });
  grid.addEventListener("pointerout", e => {
    const b = e.target.closest(".card-btn");
    if (b && !b.contains(e.relatedTarget)) b.style.transform = "";
  });
}

// 6) Manifest v sekci O mně se při scrollování rozsvěcuje slovo po slově
{
  const m = document.getElementById("manifest");
  const DURAZ = ["štětec:", "celé", "studio."];
  m.innerHTML = m.textContent.trim().split(/\s+/).map(w => `<span class="s${DURAZ.includes(w) ? " zd" : ""}">${w}</span>`).join(" ");
  const slova = [...m.querySelectorAll(".s")];
  const obnov = () => {
    const r = m.getBoundingClientRect();
    const p = klid ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    const n = Math.round(p * slova.length);
    slova.forEach((s, i) => s.classList.toggle("on", i < n));
  };
  addEventListener("scroll", obnov, { passive: true });
  addEventListener("resize", obnov);
  obnov();
}
