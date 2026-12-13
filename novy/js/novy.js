// Interakce: přepínač světlý / tmavý režim a jemné vynořování při scrollování.
document.documentElement.classList.add("js");

document.getElementById("theme").addEventListener("click", () => {
  const root = document.documentElement;
  const tmavy = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = tmavy ? "light" : "dark";
  try { localStorage.setItem("motiv", root.dataset.theme); } catch (e) {}
  dispatchEvent(new Event("motiv")); // dá vědět 3D asteroidu
});

const pozor = new IntersectionObserver(zaznamy => zaznamy.forEach(z => {
  if (z.isIntersecting) { z.target.classList.add("vid"); pozor.unobserve(z.target); }
}), { rootMargin: "0px 0px -6% 0px" });
const sleduj = () => document.querySelectorAll(".nadpis, .seznam li, .velky-text, .kroky, .mail, .card").forEach(el => {
  if (el.classList.contains("odhal")) return;
  el.classList.add("odhal");
  pozor.observe(el);
});
sleduj();
new MutationObserver(sleduj).observe(document.getElementById("grid"), { childList: true });
