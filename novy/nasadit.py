"""Z novy/index.html vyrobí hlavní stránku webu (../index.html).
Assety zůstávají ve složce novy/, mění se jen cesty, robots a canonical.
Spuštění: python3 novy/nasadit.py (ze složky portfolio-web)."""
import re, pathlib
koren = pathlib.Path(__file__).resolve().parent.parent
s = (koren / "novy/index.html").read_text()
s = s.replace('<html lang="cs">', '<html lang="cs" data-koren="">', 1)
s = s.replace('<meta name="robots" content="noindex">\n', '')
s = s.replace('src="../data/', 'src="data/')
s = re.sub(r'(href|src|poster)="(css|js|video|obrazky)/', r'\1="novy/\2/', s)
s = s.replace('<meta name="author" content="Martin N.">',
  '<meta name="author" content="Martin N.">\n<link rel="canonical" href="https://mn-design.cz/">\n'
  '<meta property="og:title" content="Martin N. · AI designér">\n<meta property="og:url" content="https://mn-design.cz/">\n'
  '<meta property="og:image" content="https://mn-design.cz/novy/video/uvod-poster.webp">', 1)
(koren / "index.html").write_text(s)
print("hotovo")
