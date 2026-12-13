// Kontaktní bublina: otevře se po kliknutí na e-mail nebo „Napsat mi“, odesílá přes FormSubmit na poptavky@mn-design.cz.
(() => {
  const dlg = document.getElementById("napsat");
  if (!dlg || !dlg.showModal) return; // bez podpory zůstane obyčejný odkaz mailto
  const form = document.getElementById("napsat-form"), diky = dlg.querySelector(".b-diky"), stav = dlg.querySelector(".b-stav");
  const ADRESA = "poptavky@mn-design.cz";

  document.querySelectorAll("[data-napsat]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    form.hidden = false; diky.hidden = true; stav.textContent = "";
    dlg.showModal();
    form.querySelector("input").focus();
  }));
  dlg.querySelector(".close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); }); // klik mimo bublinu

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const d = Object.fromEntries(new FormData(form));
    if (d._honey) return; // robot
    const tlacitko = form.querySelector("[type=submit]");
    tlacitko.disabled = true; stav.textContent = "Odesílám…";
    try {
      const r = await fetch("https://formsubmit.co/ajax/" + ADRESA, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          Jméno: d.jmeno, email: d.email, Služba: d.sluzba, Zpráva: d.zprava,
          _subject: "Poptávka z webu: " + d.sluzba + " (" + d.jmeno + ")",
          _replyto: d.email, _template: "table", _captcha: "false"
        })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) !== "true") throw new Error(j.message || r.status);
      form.reset(); form.hidden = true; diky.hidden = false;
    } catch (err) {
      stav.innerHTML = 'Nepodařilo se odeslat. Napište prosím přímo na <a href="mailto:' + ADRESA + '">' + ADRESA + "</a>.";
    } finally { tlacitko.disabled = false; }
  });
})();
