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
    page = (ROOT / 'cartagena.html').read_text(encoding='utf-8')
    app = (ROOT / 'app.js').read_text(encoding='utf-8')
    data = json.loads((ROOT / 'data.json').read_text(encoding='utf-8'))
    photos = json.loads((ROOT / 'photos.json').read_text(encoding='utf-8'))
    watercolor_sources = {}
    for photo in photos:
        for entry in [photo, *photo.get('gallery', [])]:
            for field in ('watercolorFile', 'watercolorThumbnail'):
                if entry.get(field):
                    source = entry[field]
                    entry[field] = 'data:image/webp;base64,' + encode_file(ROOT / source)
                    watercolor_sources[source] = entry[field]
        photo['file'] = 'data:image/webp;base64,' + encode_file(ROOT / photo['file'])
        for extra in photo.get('gallery', []):
            extra['file'] = 'data:image/webp;base64,' + encode_file(ROOT / extra['file'])
            if extra.get('thumbnail'):
                extra['thumbnail'] = 'data:image/webp;base64,' + encode_file(ROOT / extra['thumbnail'])
    payload = json.dumps({'guide': data, 'photos': photos}, ensure_ascii=False,
                         separators=(',', ':')).replace('</', '<\\/')
    # Inline the shared app logo everywhere, including appearance previews.
    for icon in (ROOT / 'assets').glob('icon-port-*.png'):
        page = page.replace('assets/' + icon.name, 'data:image/png;base64,' + encode_file(icon))
    page = re.sub(r'<link rel="manifest" href="[^"]*">', '', page)
    page = re.sub(r'assets/icon\.svg(?:\?[^"]*)?', lambda match:
                  'data:image/svg+xml;base64,' + encode_file(ROOT / 'assets/icon.svg'), page)
    page = re.sub(
        r'<link rel="stylesheet" href="assets/leaflet.css"><link rel="stylesheet" href="styles.css(?:\?[^"]*)?"><link rel="stylesheet" href="rutas.css(?:\?[^"]*)?">',
        lambda match: '<style>' + (ROOT / 'assets/leaflet.css').read_text(encoding='utf-8') + '\n' +
        (ROOT / 'styles.css').read_text(encoding='utf-8') + '\n' +
        (ROOT / 'rutas.css').read_text(encoding='utf-8') + '</style>', page)
    fonts = (ROOT / 'assets/fonts/fonts.css').read_text(encoding='utf-8')
    for font in (ROOT / 'assets/fonts').glob('*.woff'):
        fonts = fonts.replace('url(' + font.name + ')', 'url(data:font/woff;base64,' + encode_file(font) + ')')
    appearance_css = re.sub(r"@import url\('assets/fonts/fonts\.css(?:\?[^']*)?'\);", lambda match: fonts, (ROOT / 'appearance.css').read_text(encoding='utf-8'))
    page = re.sub(r'<link rel="stylesheet" href="appearance\.css(?:\?[^"]*)?">', lambda match: '<style>' + appearance_css + '</style>', page)
    page = re.sub(r'<link rel="stylesheet" href="experience\.css(?:\?[^"]*)?">', lambda match: '<style>' + (ROOT / 'experience.css').read_text(encoding='utf-8') + '</style>', page)
    appearance_js = (ROOT / 'appearance.js').read_text(encoding='utf-8')
    appearance_js = appearance_js.replace('assets/icon-port-48.png', 'data:image/png;base64,' + encode_file(ROOT / 'assets/icon-port-48.png'))
    page = re.sub(r'<script src="appearance\.js(?:\?[^"]*)?"></script>', lambda match: '<script>' + appearance_js.replace('</script', '<\\/script') + '</script>', page)
    page = page.replace('href="murcia.html#inicio"', 'href="https://gs1lvan.github.io/hondopaseo/murcia.html#inicio"')
    page = page.replace('href="index.html"', 'href="https://gs1lvan.github.io/hondopaseo/"')
    page = page.replace('href="ricote.html#inicio"' , 'href="https://gs1lvan.github.io/hondopaseo/ricote.html#inicio"')
    page = re.sub(r'<script src="(?:assets/leaflet|route-progress|experience|app|menu|swipe)\.js(?:\?[^"]*)?" defer></script>', '', page)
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
    page = page.replace('assets/cartagena-01-puerto.webp', photos[0]['file'])
    menu = (ROOT / 'menu.js').read_text(encoding='utf-8').replace('href="index.html"', 'href="https://gs1lvan.github.io/hondopaseo/"').replace('href="murcia.html#inicio"', 'href="https://gs1lvan.github.io/hondopaseo/murcia.html#inicio"').replace('href="ricote.html#inicio"', 'href="https://gs1lvan.github.io/hondopaseo/ricote.html#inicio"')
    swipe = (ROOT / 'swipe.js').read_text(encoding='utf-8')
    progress = (ROOT / 'route-progress.js').read_text(encoding='utf-8')
    experience = (ROOT / 'experience.js').read_text(encoding='utf-8')
    leaflet = re.sub(r'\n?//# sourceMappingURL=.*', '',
                     (ROOT / 'assets/leaflet.js').read_text(encoding='utf-8'))
    page = page.replace('</body>', '<script id="embedded-guide" type="application/json">' + payload +
        '</script>\n<script>' + leaflet.replace('</script', '<\\/script') + '</script>\n<script>' +
        progress.replace('</script', '<\\/script') + '</script>\n<script>' +
        experience.replace('</script', '<\\/script') + '</script>\n<script>' +
        app.replace('</script', '<\\/script') + '</script>\n<script>' +
        menu.replace('</script', '<\\/script') + '</script>\n<script>' +
        swipe.replace('</script', '<\\/script') + '</script>\n</body>')
    for source, embedded_image in watercolor_sources.items():
        page = page.replace(source, embedded_image)
    for illustration in (ROOT / 'assets/journal').glob('*.webp'):
        page = page.replace('assets/journal/' + illustration.name, 'data:image/webp;base64,' + encode_file(illustration))
    output = ROOT / 'descargas/HondoPaseo_Cartagena.html'
    output.parent.mkdir(exist_ok=True)
    output.write_text(page, encoding='utf-8')
    print(f'Creado {output} ({output.stat().st_size / 1024 / 1024:.1f} MB)')

if __name__ == '__main__':
    main()
