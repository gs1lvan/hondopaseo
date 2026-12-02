# HondoPaseo

Guía móvil de paseos y rutas culturales con fotografías, historia, mapas y navegación entre paradas.

La primera ruta es **Cartagena a pie**: un recorrido circular de unos **3,9 km**, con inicio y final en el puerto y **15 paradas**.

## Qué incluye

- Fotografías reales con sus autores y licencias.
- Historia, curiosidades y recomendaciones en cada parada.
- Botones Anterior y Siguiente, con navegación circular.
- Lista de paradas con búsqueda y mapa interactivo.
- Enlaces para caminar hasta la siguiente parada en Google Maps.
- Recorrido KML para Google Earth y otras aplicaciones compatibles.
- Caché de la guía para lectura sin conexión tras completar la primera carga. El mapa de calles necesita internet.

## Abrir en el ordenador

Es una aplicación estática: no necesita Node, base de datos ni compilación.

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000` en el navegador. Abrir `index.html` directamente como archivo puede bloquear la carga de los JSON; usa el servidor local o la versión HTML autónoma.

## Descargar como un único HTML

```bash
python3 scripts/exportar_html.py
```

Genera `descargas/HondoPaseo_Cartagena.html`, con estilos, código, textos y fotografías incluidos. Se puede guardar y abrir sin servidor. Los mapas de calles y enlaces externos necesitan conexión.

## Organización

| Archivo | Contenido |
| --- | --- |
| `index.html` | Portada y vistas de la guía |
| `styles.css` | Diseño adaptable al móvil |
| `app.js` | Navegación, búsqueda y mapa |
| `data.json` | Paradas, historias, fuentes y recorrido |
| `photos.json` | Fotografías utilizadas y sus licencias |
| `photo_manifest.json` | Catálogo de fotografías y recursos adicionales |
| `assets/` | Fotografías, icono y Leaflet 1.9.4 |
| `sw.js` | Caché de la aplicación |
| `scripts/exportar_html.py` | Exportación a un HTML autónomo |

## Valle de Ricote

La segunda guía es **Valle de Ricote**, con 34 propuestas para combinar coche y paseos a pie sin fijar un número de días. El selector superior permite pasar de una guía a otra.

- Seis pueblos del valle, con Archena como puerta de entrada y Cieza como ampliación al norte.
- Filtros combinables por localidad, tipo de plan y búsqueda sin distinguir tildes.
- Pueblos, patrimonio, miradores, naturaleza, gastronomía y actividades.
- Fichas con acceso, estacionalidad, fuentes oficiales y búsquedas en Google Maps.
- Mapa de localidades y dos enlaces de orientación en coche; no se presenta un trazado GPS de senderismo.
- Fotografías de contexto con autor y licencia. Sin recomendaciones de restaurantes ni alojamientos.
- Enlaces compartibles que conservan filtros y ficha abierta.

`ricote.html`, `ricote.js`, `ricote.json` y `ricote-photos.json` contienen la nueva guía. `rutas.css` contiene el selector compartido y los estilos de Ricote. La exportación autónoma sigue siendo la de Cartagena; desde ella se enlaza a Ricote en la web.

## Publicación actual

La web pública está en https://gs1lvan.github.io/hondopaseo/ mediante GitHub Pages. La nueva guía se abre en https://gs1lvan.github.io/hondopaseo/ricote.html.

La primera publicación de Cartagena en ChatGPT Sites es una copia independiente y no se actualiza al cambiar este repositorio.

## Información turística y derechos

Información de Cartagena consultada el **2 de diciembre de 2026**. El anfiteatro se propone como parada exterior; no se confirma su acceso interior para ese fin de semana. Comprueba horarios, precios y eventos antes de otra visita.

Información del Valle de Ricote revisada el **3 de diciembre de 2026**, con enlaces al portal oficial de Turismo Región de Murcia y al Ayuntamiento de Ricote. Las actividades estacionales y las visitas con reserva se identifican en sus fichas. Las coordenadas del mapa sitúan localidades, no accesos a monumentos.

Las fotos históricas y las imágenes de contexto están identificadas en sus pies. Consulta [CREDITOS.md](CREDITOS.md) y los enlaces de cada fotografía. Las licencias de recursos de terceros se mantienen; no se ha asignado una licencia general al código propio.
