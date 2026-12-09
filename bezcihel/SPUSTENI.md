# BEZCIHEL – co udělat před spuštěním

Tohle je **neoficiální koncept**. Všechno níže je připravené, ale vypnuté, dokud klient web neschválí a nepřesune na svou doménu.

## Potřebuje od klienta
- Adresu sídla, soud a spisovou značku, kontaktní e-mail a telefon (zásady ochrany údajů, patička, strukturovaná data).
- Jak dlouho chce poptávky uchovávat (návrh: 12 měsíců) a jaký hosting a e-mail používá.
- Účet pro měření návštěvnosti (návrh: GoatCounter nebo Plausible, oba bez cookies, takže není potřeba cookie lišta).
- Kam má formulář posílat poptávky (např. Formspree, Web3Forms nebo vlastní e-mail).
- Skutečné domy a fotky do katalogů a fotky jednatelů.

## Kroky při spuštění
1. Na všech stránkách smazat `<meta name="robots" content="noindex, nofollow">`.
2. Upravit titulky a popisy (níže) a odstranit z textů „neoficiální koncept“, a to i v patičce.
3. V `index.html` změnit u `#pripraveno-ld-json` typ na `application/ld+json` a doplnit údaje.
4. Analytika: `#pripraveno-analytika` přepsat na `<script data-goatcounter="…" async src="//gc.zgo.at/count.js"></script>`.
5. V `ochrana-udaju.html` doplnit žlutá místa a smazat rámeček „Vzor pro neoficiální koncept“.
6. Přidat `robots.txt` a `sitemap.xml` (níže) do kořene domény.
7. Napojit odesílání formuláře.

## Navržené titulky a popisy
- Úvod: „Dřevostavby na klíč Olomouc | BEZCIHEL“; popis „Dřevostavbu vám zprostředkujeme od nápadu po klíče. Ověření výrobci, stavební povolení a jeden kontakt po celou dobu stavby.“
- Katalog (výrobce): „Domy <výrobce> | BEZCIHEL“; popis „Prohlédněte si dřevostavby <výrobce>, které s vámi BEZCIHEL vybere a zařídí od povolení po předání klíčů.“
- Ochrana údajů: „Ochrana osobních údajů | BEZCIHEL“.

## robots.txt
```
User-agent: *
Allow: /
Sitemap: https://DOMENA/sitemap.xml
```

## sitemap.xml
Stránky: `/`, `/katalog-qhouse.html`, `/katalog-rd-rymarov.html`, `/katalog-flexidomy.html`, `/katalog-hp-domy.html`, `/ochrana-udaju.html`.
