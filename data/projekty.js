/*
  PORTFOLIO – SEZNAM PROJEKTŮ
  ===========================
  Nový projekt přidáš tak, že zkopíruješ jeden blok { ... } a upravíš ho.
  Nejnovější projekt dej NAHORU.

  kategorie: "web" | "eshop" | "banner" | "karusel" | "identita"
  obrazek:   cesta k obrázku ve složce obrazky/ (např. "obrazky/kavarna.webp").
             Když ho vynecháš, web vykreslí barevnou dlaždici.
  barva:     barva dlaždice, když obrázek chybí (nepovinné).
  odkaz:     odkaz na hotový web nebo detail (nepovinné).

  galerie:   velké obrázky do detailu projektu (nepovinné). Když chybí, ukáže se obrazek.
*/
window.PROJEKTY = [
  {
    nazev: "Vřes wellness & spa",
    kategorie: "karusel",
    rok: 2026,
    popis: "Instagramový karusel o 4 slidech „Vánoční wellness balíčky“ pro smyšlené lázně. Fotky přes celou plochu, tmavě zelené panely s cenou a jednotná typografie vedou čtenáře až k objednávce.",
    nastroje: ["Canva", "Unsplash"],
    obrazek: "obrazky/vres-nahled.webp",
    galerie: ["obrazky/vres-1.webp", "obrazky/vres-2.webp", "obrazky/vres-3.webp", "obrazky/vres-4.webp"],
    barva: "#2f4a3c"
  },
  {
    nazev: "Atelier Hlína",
    kategorie: "web",
    rok: 2026,
    popis: "Koncept webu pro architektonické studio. Klidná typografie, zemité barvy a velké fotografie, které nechávají vyniknout materiál a prostor.",
    nastroje: ["Canva", "AI"],
    obrazek: "obrazky/atelier-hlina-nahled.webp",
    galerie: ["obrazky/atelier-hlina.webp"],
    barva: "#a8573a"
  },
  {
    nazev: "Kavárna Olivín",
    kategorie: "banner",
    rok: 2026,
    popis: "Reklamní post na Instagram pro kavárnu: ranní nabídka kávy s croissantem. Měkké světlo a olivové tóny podporují pocit klidného rána.",
    nastroje: ["Canva", "AI"],
    obrazek: "obrazky/olivin-nahled.webp",
    galerie: ["obrazky/olivin.webp"],
    barva: "#5d6b3a"
  },
  {
    nazev: "Barbershop Blacksmith",
    kategorie: "identita",
    rok: 2026,
    popis: "Oboustranná vizitka pro barbershop. Rytina břitvy, klasické patkové písmo a měděné linky odkazují na tradiční řemeslo.",
    nastroje: ["Canva", "AI"],
    obrazek: "obrazky/blacksmith-nahled.webp",
    galerie: ["obrazky/blacksmith-lic.webp", "obrazky/blacksmith-rub.webp"],
    barva: "#3b3a35"
  },
  {
    nazev: "Logo MN · Martin N.",
    kategorie: "identita",
    rok: 2026,
    popis: "Moje vlastní logo: pečeť s monogramem MN v olivové barvě a drobnou hvězdičkou. Zatím pracovní verze, kterou budu dál ladit.",
    nastroje: ["Canva", "AI"],
    obrazek: "obrazky/logo-pecet-nahled.webp",
    galerie: ["obrazky/logo-pecet.webp"],
    barva: "#6b7049"
  }
];
