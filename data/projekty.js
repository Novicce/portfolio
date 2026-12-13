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
    nazev: "Reklamní příspěvek mn",
    kategorie: "banner",
    rok: 2026,
    popis: "Sponzorovaný příspěvek pro sociální sítě ve formátu 1080 × 1080 z mé vlastní vizuální identity. Velký tenký nadpis verzálkami, fialová plocha a růžová hvězda jako akcent, dole monogram mn. Ukázaný přímo ve feedu na mobilu.",
    nastroje: ["AI", "HTML a CSS"],
    obrazek: "obrazky/mn-post-nahled.webp",
    galerie: ["obrazky/mn-post-mobil.webp", "obrazky/mn-post.webp"],
    barva: "#4a3f9e"
  },
  {
    nazev: "Vizuální identita mn · Martin N.",
    kategorie: "identita",
    rok: 2026,
    popis: "Moje vlastní značka. Monogram „mn“ ze tří obloučků a růžové tečky jako hrotu tužky, paleta indigo, fialová, zelená a růžová, písma Inter Tight a Work Sans, ploché geometrické ilustrace a liquid glass. Kompletní manuál o 8 stranách: koncept, konstrukce loga, varianty, barvy, písmo, grafické prvky a použití.",
    nastroje: ["AI", "SVG", "HTML a CSS"],
    obrazek: "obrazky/identita-mn-nahled.webp",
    galerie: ["obrazky/identita-mn-1.webp", "obrazky/identita-mn-2.webp", "obrazky/identita-mn-3.webp", "obrazky/identita-mn-4.webp", "obrazky/identita-mn-5.webp", "obrazky/identita-mn-6.webp", "obrazky/identita-mn-7.webp", "obrazky/identita-mn-8.webp"],
    listovat: true,
    odkaz: "identita/",
    odkazText: "Otevřít celý manuál",
    barva: "#050d1f"
  },
  {
    nazev: "Vřes wellness & spa",
    kategorie: "karusel",
    rok: 2026,
    popis: "Instagramový karusel o 4 slidech „Vánoční wellness balíčky“ pro smyšlené lázně. Fotky přes celou plochu, tmavě zelené panely s cenou a jednotná typografie vedou čtenáře až k objednávce.",
    nastroje: ["Canva", "Unsplash"],
    obrazek: "obrazky/vres-mobil-nahled.webp",
    galerie: ["obrazky/vres-mobil-1.webp", "obrazky/vres-mobil-2.webp", "obrazky/vres-mobil-3.webp", "obrazky/vres-mobil-4.webp"],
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
    obrazek: "obrazky/olivin-mobil-nahled.webp",
    galerie: ["obrazky/olivin-mobil.webp", "obrazky/olivin.webp"],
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
  }
];
