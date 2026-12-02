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

## Nuevas rutas

La versión actual contiene una ruta. La siguiente ampliación prevista es una portada con un catálogo de rutas y los datos de cada recorrido separados, reutilizando la plantilla y sus controles.

## Publicación actual

La guía está publicada en https://cartagena-a-pie-gonzalo.berrybook1025.chatgpt.site y requiere acceso con la cuenta de ChatGPT propietaria. Crear este repositorio público no cambia el acceso de esa web ni configura despliegue automático desde GitHub.

## Información turística y derechos

Información de Cartagena consultada el **2 de diciembre de 2026**. El anfiteatro se propone como parada exterior; no se confirma su acceso interior para ese fin de semana. Comprueba horarios, precios y eventos antes de otra visita.

Las fotos históricas y las imágenes de contexto están identificadas en sus pies. Consulta [CREDITOS.md](CREDITOS.md) y los enlaces de cada fotografía. Las licencias de recursos de terceros se mantienen; no se ha asignado una licencia general al código propio.
