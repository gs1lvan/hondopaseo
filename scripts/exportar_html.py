#!/usr/bin/env python3
"""Exporta la guía actual a un HTML autónomo con las fotografías incluidas."""
from pathlib import Path
import base64
import json
import re

ROOT = Path(__file__).resolve().parents[1]

def encode_file(path):
    return base64.b64encode(path.read_bytes()).decode('ascii')

def main():
    page = (ROOT / 'index.html').read_text(encoding='utf-8')
    app = (ROOT / 'app.js').read_text(encoding='utf-8')
    data = json.loads((ROOT / 'data.json').read_text(encoding='utf-8'))
    photos = json.loads((ROOT / 'photos.json').read_text(encoding='utf-8'))
    for photo in photos:
        photo['file'] = 'data:image/webp;base64,' + encode_file(ROOT / photo['file'])
    payload = json.dumps({'guide': data, 'photos': photos}, ensure_ascii=False,
                         separators=(',', ':')).replace('</', '<\\/')
    page = page.replace(
        '<link rel="icon" href="assets/icon.svg?v=hp-menu-1" type="image/svg+xml"><link rel="manifest" href="manifest.webmanifest">',
        '<link rel="icon" href="data:image/svg+xml;base64,' + encode_file(ROOT / 'assets/icon.svg') + '" type="image/svg+xml">')
    page = page.replace(
        '<link rel="stylesheet" href="assets/leaflet.css"><link rel="stylesheet" href="styles.css?v=map-distance-1"><link rel="stylesheet" href="rutas.css?v=fixed-routes-2">',
        '<style>' + (ROOT / 'assets/leaflet.css').read_text(encoding='utf-8') + '\n' +
        (ROOT / 'styles.css').read_text(encoding='utf-8') + '\n' +
        (ROOT / 'rutas.css').read_text(encoding='utf-8') + '</style>')
    page = page.replace('href="ricote.html#inicio"', 'href="https://gs1lvan.github.io/hondopaseo/ricote.html#inicio"')
    page = page.replace('<script src="assets/leaflet.js" defer></script><script src="route-progress.js?v=1" defer></script><script src="app.js?v=map-distance-1" defer></script><script src="menu.js?v=fixed-routes-2" defer></script><script src="swipe.js?v=1" defer></script>', '')
    app = app.replace("function setHash(hash){history.replaceState(null,'',hash);}",
                      "function setHash(hash){try{history.replaceState(null,'',hash);}catch{}}")
    fetch_source = "const [a,b]=await Promise.all([fetch(dataFile),fetch(photosFile)]);if(!a.ok||!b.ok)throw Error('Missing data');guide=await a.json();let photoData=await b.json();"
    if fetch_source not in app:
        raise SystemExit('La carga de datos de app.js ha cambiado: revisa el exportador antes de generar la descarga.')
    app = app.replace(fetch_source,
        "const embedded=JSON.parse(document.getElementById('embedded-guide').textContent);guide=embedded.guide;let photoData=embedded.photos;")
    registration = app.find("if('serviceWorker'in navigator)")
    if registration != -1:
        app = app[:registration]
    page = page.replace('Puedes añadir esta página a la pantalla de inicio de tu móvil.',
        'Versión descargada: las fotos y los textos están incluidos. El mapa de calles y Google Maps necesitan internet.')
    kml_name = 'Cartagena_patrimonio_puerto_navidad.kml'
    page = page.replace('href="' + kml_name + '" download',
        'href="data:application/vnd.google-earth.kml+xml;base64,' + encode_file(ROOT / kml_name) +
        '" download="' + kml_name + '"')
    menu = (ROOT / 'menu.js').read_text(encoding='utf-8').replace('href="ricote.html#inicio"', 'href="https://gs1lvan.github.io/hondopaseo/ricote.html#inicio"')
    swipe = (ROOT / 'swipe.js').read_text(encoding='utf-8')
    progress = (ROOT / 'route-progress.js').read_text(encoding='utf-8')
    leaflet = re.sub(r'\n?//# sourceMappingURL=.*', '',
                     (ROOT / 'assets/leaflet.js').read_text(encoding='utf-8'))
    page = page.replace('</body>', '<script id="embedded-guide" type="application/json">' + payload +
        '</script>\n<script>' + leaflet.replace('</script', '<\\/script') + '</script>\n<script>' +
        progress.replace('</script', '<\\/script') + '</script>\n<script>' +
        app.replace('</script', '<\\/script') + '</script>\n<script>' +
        menu.replace('</script', '<\\/script') + '</script>\n<script>' +
        swipe.replace('</script', '<\\/script') + '</script>\n</body>')
    output = ROOT / 'descargas/HondoPaseo_Cartagena.html'
    output.parent.mkdir(exist_ok=True)
    output.write_text(page, encoding='utf-8')
    print(f'Creado {output} ({output.stat().st_size / 1024 / 1024:.1f} MB)')

if __name__ == '__main__':
    main()
