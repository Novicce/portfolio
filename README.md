# Portfolio web – Martin, AI designér

Jednoduchý statický web (HTML + CSS + trocha JavaScriptu). Žádná instalace, žádný build.
Hostuje se zdarma na GitHub Pages.

## Struktura

```
index.html          stránka (texty sekcí: úvod, služby, o mně, kontakt)
css/styl.css        vzhled
js/portfolio.js     vykreslení portfolia (není potřeba měnit)
data/projekty.js    SEZNAM PROJEKTŮ – sem přidáváš nové práce
obrazky/            obrázky k projektům
```

## Jak přidat nový projekt (3 kroky)

1. Nahraj obrázek do složky `obrazky/` (ideálně `.webp` nebo `.jpg`, šířka cca 1600 px, poměr 4:3).
2. Otevři `data/projekty.js`, zkopíruj jeden blok `{ ... },` a dej ho nahoru do seznamu.
3. Přepiš název, kategorii, popis, nástroje a `obrazek: "obrazky/tvuj-soubor.webp"`.

Kategorie: `web`, `eshop`, `banner`, `karusel`, `identita`.

Na GitHubu to jde udělat přímo v prohlížeči (tlačítko tužky u souboru, „Add file → Upload files“
pro obrázky). Po uložení (Commit) se web sám aktualizuje do 1–2 minut.

## Jak web zobrazit u sebe

Stačí dvakrát kliknout na `index.html`.

## Zveřejnění na GitHub Pages

1. Repozitář na GitHubu → **Settings → Pages**.
2. Source: **Deploy from a branch**, branch **main**, složka **/ (root)** → Save.
3. Za chvíli běží na `https://novicce.github.io/<název-repa>/`.

## Vlastní doména

1. Kup doménu (např. u Wedos/VEDOS, Forpsi, Active24).
2. V DNS u registrátora nastav:
   - 4× záznam **A** pro `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - **CNAME** pro `www` → `novicce.github.io`
3. Na GitHubu v Settings → Pages vyplň Custom domain a zapni **Enforce HTTPS**.
