# HondoPaseo

Guía móvil de paseos y rutas culturales con fotografías, historia, mapas y navegación entre paradas.

La primera ruta es **Cartagena a pie**: un recorrido circular de unos **3,9 km**, con inicio y final en el puerto y **15 paradas**.

## Qué incluye

- Fotografías reales con sus autores y licencias.
- Historia, arquitectura, paisaje y vida local en cada parada.
- Botones Anterior y Siguiente y swipe en ambos sentidos, con vuelta entre última y primera parada.
- Lista completa de paradas sin buscador y mapa interactivo.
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
| `index.html` | Inicio con las tres rutas y sus acuarelas principales |
| `cartagena.html` | Portada y vistas de la guía de Cartagena |
| `home.css` / `home.js` | Diseño del selector, enlaces antiguos y registro sin conexión |
| `styles.css` | Diseño adaptable al móvil |
| `app.js` | Navegación, búsqueda y mapa |
| `data.json` | Paradas, historias, fuentes y recorrido |
| `photos.json` | Fotografías utilizadas y sus licencias |
| `photo_manifest.json` | Catálogo de fotografías y recursos adicionales |
| `assets/` | Fotografías, icono y Leaflet 1.9.4 |
| `sw.js` | Caché de la aplicación |
| `scripts/exportar_html.py` | Exportación a un HTML autónomo |

## Valle de Ricote

La segunda guía es **Valle de Ricote**: una ruta definida de **8 paradas ordenadas**, de Archena a Cieza, en coche entre localidades y a pie dentro de ellas. Cada parada reúne sus lugares y actividades; se conservan las 34 propuestas originales y sus fuentes. No hay filtros ni selector de planes.

El orden es Archena, Villanueva del Río Segura, Ulea, Ojós, Ricote, Blanca, Abarán y Cieza. Los lugares de cada parada se presentan por sus temas culturales y paisajísticos. No se fija un número de días. Los marcadores y el KML sitúan las localidades; no contienen un trazado GPS por carretera ni de senderismo.

`ricote.html`, `ricote.json` y `ricote-photos.json` contienen la guía. Usa el mismo `app.js`, navegación, estilos y controles que Cartagena. La exportación autónoma sigue siendo la de Cartagena; desde ella se enlaza a Ricote en la web.

## Paseo por Murcia

La tercera guía es **Paseo por Murcia**: un recorrido circular a pie de unos **4,7 km**, con inicio y final en la Glorieta de España y **16 paradas**. Está planteado para **3–4 horas**, con pausas breves y visitas exteriores. Las visitas completas a interiores y una comida larga serían ampliaciones.

`murcia.html`, `murcia.json`, `murcia-photos.json` y `Murcia_paseo_circular.kml` reutilizan el navegador de Cartagena. La línea sigue calles y pasos peatonales de OpenStreetMap, incluye una vuelta corta por los jardines del Malecón y conserva el mismo trazado en el mapa y el KML. Es orientativa y no representa el estado de cada acceso. Cartografía © OpenStreetMap contributors, https://www.openstreetmap.org/copyright.

Las 16 fotografías de Wikimedia Commons conservan autor, fuente y licencia en las fichas. Cuaderno prestado muestra sus 16 adaptaciones en acuarela, realizadas con ayuda de IA a partir de las fotografías originales, y una acuarela de portada basada en la fotografía de la Catedral. Se identifican como interpretaciones y conservan la atribución y licencia de la referencia. Esencial y Patrimonio muestran las fotos. La imagen de Santa Clara representa su interior; la parada se sitúa en el exterior y no obliga a entrar.

Murcia está enlazada desde el inicio, el selector y Rutas guardadas. Se mantienen los gestos, los cambios de estilo, el reinicio del progreso y la caché comunes. Los textos se limitan a historia, arquitectura, paisaje y cultura, sin horarios, precios, reservas ni agendas.

## Comportamiento común de todas las rutas

Cartagena es el modelo de todas las rutas: recorridos definidos con paradas numeradas, lista, mapa y navegación Anterior/Siguiente. Las nuevas rutas reutilizan `app.js` y la estructura de `cartagena.html`; cambian el contenido y los archivos indicados en `data-route`, `data-guide` y `data-photos`, sin crear navegadores ni filtros propios.

Estos ajustes son generales de HondoPaseo y también deben usarse al añadir nuevas rutas:

- Icono de copiar junto al nombre de cada parada, con confirmación «Nombre copiado». Copia el nombre sin el subtítulo para pegarlo en Google u otra aplicación.
- Kilómetros: las rutas exclusivamente a pie muestran siempre la distancia de `guide.distance` con el texto «a pie» (por ejemplo, «3,9 km a pie»). Se presenta en la cabecera fija, la portada, las fichas y los encabezados de la lista de paradas, el mapa y los créditos, con el mismo estilo azul bajo el título. Los encabezados de las listas permanecen visibles al desplazarse. Las rutas que incluyen coche, como Ricote, no muestran kilómetros, tampoco los de sus paseos internos. Todas las rutas comparten `updateRouteDistances()` y los elementos `[data-route-distance]`.
- Lista de paradas: muestra todas las paradas ordenadas, sin buscador.
- Mapas: los recorridos a pie muestran la línea del paseo. Las rutas con traslados en coche muestran solo las paradas, sin líneas entre ellas; los lugares de cada parada se exploran libremente a pie.
- El icono y el nombre HondoPaseo abren y cierran el mismo menú compartido. Ambos botones sincronizan su estado y son accesibles con teclado. La primera opción del menú es «Inicio», que lleva a `index.html` para elegir entre todas las rutas. En las guías, «Portada de esta ruta» abre su portada mediante `hondopaseo:home`; no se repite en el inicio general. Escape cierra el menú y devuelve el foco al botón que lo abrió.
- Accesos destacados **Paradas** y **Mapa** inmediatamente después de las etiquetas informativas de la portada, con las clases compartidas `hero-route-actions` y `hero-route-button`.
- Botón **Iniciar ruta** centrado horizontal y verticalmente sobre la imagen de portada, con fondo oscuro semitransparente y texto blanco, compartido por todas las rutas y estilos. Abre la primera parada al entrar; muestra **Continuar ruta** después de visitar una parada durante esa sesión. El mismo control conserva la navegación y el progreso temporal, sin duplicarse bajo la portada.
- Progreso temporal mediante `route-progress.js`, solo en memoria mientras se permanece en la ruta actual. Al recargar, entrar en otra ruta o volver a ella con el navegador, se reinicia y se muestra su portada con «Iniciar paseo» desde la primera parada. Un fragmento antiguo como `#parada-15` tampoco restaura el punto al abrir la página. Volver a la portada de la misma ruta sin abandonarla permite continuar durante ese uso. No se lee ni se guarda el progreso en almacenamiento persistente del navegador.
- Los botones con los nombres de las rutas cambian suavemente su fondo, texto y borde al pasar la selección de una ruta a otra, con la misma duración de 320 ms y respetando «Reducir movimiento». Funciona al usar swipe, el selector y el menú, sin cambiar la ruta que indican las etiquetas de accesibilidad.
- En las portadas, deslizar hacia la izquierda abre la siguiente ruta del selector; hacia la derecha, la anterior. En los extremos se mantiene la ruta actual. Los enlaces del selector siguen disponibles. Todas las rutas comparten este gesto mediante `swipe.js`.
- Fichas de parada: sin etiqueta de categoría ni enlace «Ver en el mapa» bajo la foto. El acceso al mapa permanece en la cabecera de la aplicación.
- Distintivo compacto sobre la esquina superior izquierda de la foto, con el contador «N de total» como único contenido (por ejemplo, «4 de 8»). Sin etiqueta «Parada», descripción del recorrido ni barra de avance. Se actualiza al navegar o abrir una parada desde la lista o el mapa.
- Esquema de posicionamiento visual sobre la esquina superior derecha de la foto, con la forma aproximada del recorrido y un punto por parada. La parada que se está leyendo destaca con un punto mayor y un halo; las anteriores se rellenan y las pendientes quedan huecas. Se actualiza al avanzar, retroceder, deslizar o abrir desde la lista o el mapa. Conserva el norte y la forma general, separando ligeramente las paradas cercanas para distinguir los puntos, sin calles ni seguimiento GPS. En rutas a pie une las paradas con una línea suave (cerrada solo si el recorrido es circular); en rutas en coche y a pie muestra únicamente puntos. Comparte las paletas clara y oscura de los tres estilos y permanece fijo junto al contador durante los fundidos. Al tocarlo o activarlo con el teclado se abre el mapa en la parada que se está leyendo.
- Fondo negro bajo las imágenes. Al cambiar de parada, la foto anterior permanece hasta que la nueva carga y se decodifica; ambas se funden durante 320 ms sin pasar por una pantalla vacía. El contador permanece fijo sobre la foto y solo se actualiza su número. Las zonas de lectura mantienen el fondo blanco.
- Los swipes entre paradas deslizan solo el texto durante 260 ms; la foto hace un fundido y el contador no se desplaza. Los cambios entre rutas, tanto por swipe como al pulsar el selector o el menú, usan el mismo fundido de fotos de 320 ms. Se conserva temporalmente la dirección de la foto visible entre páginas para mostrarla hasta que la nueva portada esté cargada y decodificada. Se ignoran gestos repetidos durante la transición y se respeta «Reducir movimiento». La referencia a la foto anterior dura solo durante esa navegación en la pestaña actual; no conserva progreso.
- Navegación entre paradas con `swipe.js`: derecha a izquierda avanza y de izquierda a derecha retrocede, con transición en ambos sentidos. La última enlaza con la primera y la primera con la última, incluso en las rutas lineales; este ciclo es solo de navegación por las fichas y no añade un traslado al mapa. Los enlaces a pie o en coche siguen terminando donde acaba el recorrido real. Todas usan `guideView`, `nextButton` y `prevButton`, sin interferir con el desplazamiento vertical ni los controles.

Las guías cargan `route-progress.js` antes de `app.js`, que crea el progreso con un identificador de ruta único. Los datos comparten el esquema `stops`, `highlights`, `circular` y `travelMode`; una parada puede reunir varios lugares en `places`. El progreso previo guardado por versiones antiguas se ignora. Al añadir una guía, registrar también sus enlaces en el menú, el selector y los recursos de `sw.js`.

## Criterio editorial

Los textos de todas las rutas se centran en historia, arquitectura, paisaje, cultura y vida local. Se conservan las fechas históricas y las fechas de las fotografías de archivo. No se incluyen agendas de eventos, horarios de visita, duraciones programadas, precios, gratuidad, reservas, disponibilidad ni estados de obras o accesos. Las fichas de lugares usan categorías temáticas en lugar de costes o temporadas. Las portadas, los pies de foto y los KML siguen el mismo criterio; los KML conservan los nombres de archivo para mantener sus enlaces.

## Fotografías de cada parada

Cada parada tiene una fotografía principal y miradas complementarias en `gallery`, dentro de su registro de `photos.json` o `ricote-photos.json`. Las miniaturas compactas bajo la foto seleccionan la imagen que ocupa ese mismo espacio, con un fundido suave y su pie correspondiente. La miniatura seleccionada se indica con un borde y `aria-pressed`. No hay visor aparte, botón de galería ni contador de imágenes. El contador de paradas y el esquema de posicionamiento permanecen sobre la foto; tocar el esquema sigue abriendo el mapa.

Seleccionar una fotografía no cambia la parada, su progreso ni la posición de lectura. Al pasar a otra parada se muestra su fotografía principal. Deslizar sobre la foto sigue navegando entre paradas. Los créditos de todas las imágenes están disponibles en las fuentes de la ficha y los créditos generales.

Las imágenes complementarias son fotografías o documentos históricos de Wikimedia Commons con licencias de reutilización comprobadas; las imágenes de archivo, los interiores y las imágenes de contexto se identifican en sus pies. No se utilizan imágenes generadas para documentar lugares reales. Los archivos WebP optimizados y sus miniaturas están en `assets/gallery/`. Las imágenes se incluyen en la caché y la exportación autónoma de Cartagena conserva todas las fotografías y los créditos. El diseño de las miniaturas y los controles comparte los tres estilos y sus versiones clara y oscura.

## Publicación actual

La web pública está en https://gs1lvan.github.io/hondopaseo/ mediante GitHub Pages. Las guías se abren en https://gs1lvan.github.io/hondopaseo/ricote.html y https://gs1lvan.github.io/hondopaseo/murcia.html.

La primera publicación de Cartagena en ChatGPT Sites es una copia independiente y no se actualiza al cambiar este repositorio.

## Información turística y derechos

Información de Cartagena consultada el **2 de diciembre de 2026**. El anfiteatro se propone como parada exterior; no se confirma su acceso interior para ese fin de semana. Comprueba horarios, precios y eventos antes de otra visita.

Información del Valle de Ricote revisada el **3 de diciembre de 2026**, con enlaces al portal oficial de Turismo Región de Murcia y al Ayuntamiento de Ricote. Las actividades estacionales y las visitas con reserva se identifican en sus fichas. Las coordenadas del mapa sitúan localidades, no accesos a monumentos.

Las fotos históricas y las imágenes de contexto están identificadas en sus pies. Consulta [CREDITOS.md](CREDITOS.md) y los enlaces de cada fotografía. Las licencias de recursos de terceros se mantienen; no se ha asignado una licencia general al código propio.


## Apariencia

El menú HondoPaseo incluye **Apariencia**, con tres estilos completos:

- **Esencial:** sans serif ligera, títulos grandes y finos, contrastes suaves, iconos sintéticos y fotos limpias.
- **Cuaderno prestado:** diario ilustrado con portadas propias de Cartagena y Ricote, acuarelas suaves, recortes de guía, fotografías pegadas y letra manuscrita fina. El cuerpo de lectura conserva una serif clara. Las miniaturas compactas siguen cambiando la imagen en la misma ficha. No inventa experiencias de visitantes: adapta los rótulos, conservando los datos y recomendaciones de las fuentes.
- **Patrimonio:** diseño institucional limpio, grandes espacios en blanco, títulos serif finos en azul oscuro y cuerpo serif casi negro. Sustituye por completo cualquier propuesta anterior con dorados, marcos o adornos barrocos.

En la primera visita, el tema predeterminado es **Cuaderno prestado · Claro**, independientemente del tema del dispositivo. Se mantiene al recargar y cambiar de ruta hasta que el usuario elige otro estilo o modo en Apariencia. Las elecciones ya guardadas se respetan.

Cada tarjeta contiene una miniatura del estilo, un selector **Claro / Oscuro** y **Aplicar estilo**. Cambiar la versión de una tarjeta permite previsualizarla sin aplicar otro diseño; si es el estilo actual, el cambio es inmediato. Se recuerda la versión de cada diseño y la selección en este navegador, también al cambiar de ruta. Las preferencias de apariencia no guardan el progreso del paseo.

Los estilos afectan a portadas, fotografías, fichas, comentarios, menús, listas, créditos, controles, miniaturas y marcadores y líneas del mapa. La cartografía conserva sus colores originales. Los estilos anteriores migran a Esencial o Cuaderno prestado, manteniendo el modo elegido cuando existe; el catálogo solo muestra los tres estilos definitivos.

`appearance.js` restaura la elección antes de mostrar la página y comparte el catálogo, las paletas, los rótulos y las familias de iconos. `appearance.css` define las composiciones, controles y superficies de cada diseño. Las fuentes DM Sans, Cormorant Garamond, Source Serif 4 y Patrick Hand se alojan en `assets/fonts/`, con sus licencias OFL. Incluidas en la caché y en la exportación autónoma, permiten usar los estilos sin conexión tras la primera carga.

### Cuaderno ilustrado

Cuaderno prestado usa la fuente local Caveat (`HP Caveat`, peso 400, licencia OFL), tinta grafito y acentos de acuarela azul, coral, salvia y ocre, con paletas específicas clara y oscura. La portada de Cartagena muestra una única acuarela panorámica del puerto (`assets/watercolor/cartagena-1-0.webp`), sin rótulos ni recortes superpuestos. La portada del Valle de Ricote muestra una única acuarela del río Segura y su huerta (`assets/watercolor/ricote-4-0.webp`), también sin superposiciones. Los controles, menús, notas, fichas, marcadores y miniaturas comparten ese lenguaje. Las ilustraciones se identifican en los créditos; las fotografías de las paradas conservan sus fuentes originales. En oscuro la ilustración aparece como una lámina clara sobre el papel oscuro.

Las ilustraciones son decorativas y no añaden trazados o puntos al mapa de navegación. El esquema sobre las fotos sigue usando las coordenadas de las paradas. Cambiar a Esencial o Patrimonio restaura su composición y sus títulos. Se mantiene la preferencia del usuario, y las nuevas fuentes e ilustraciones se incluyen en la caché y la exportación autónoma.

### Acuarelas en Cuaderno prestado

Las 69 fotografías de las 23 paradas de Cartagena y Ricote tienen una adaptación en acuarela generada a partir del original. Se muestran únicamente en Cuaderno prestado (claro y oscuro), incluyendo destacados, lista, fotografía seleccionada y miniaturas. Cambiar de estilo conserva la vista seleccionada y recupera las fotografías originales en Esencial y Patrimonio. Las acuarelas y sus miniaturas se guardan para uso sin conexión. El exportador incluye ambas versiones.

Los pies de imagen identifican las acuarelas como interpretaciones y conservan la descripción del original, también en las imágenes de archivo. Cada versión mantiene la atribución y licencia de su fotografía de referencia, disponibles en las fuentes de la parada.

### Cabecera de las paradas

Todas las fichas muestran `PARADA N · Nombre`, el título y el botón de copiar en una cabecera situada antes de la fotografía y las miniaturas, tanto en paseos a pie como en rutas con coche. La tipografía y los detalles de cada estilo se conservan; al deslizar, la cabecera se anima junto con el cuerpo del texto mientras la foto mantiene su fundido. Las horas orientativas dejan de mostrarse en esa cabecera. Los kilómetros totales del paseo se mantienen en el inicio, la cabecera de la aplicación y los diálogos; no se repiten bajo el nombre de cada parada.


### Icono de la aplicación

La identidad de HondoPaseo es la acuarela del puerto de Cartagena elegida como logotipo. Se comparte en las dos rutas, el icono de menú de la cabecera y las vistas de Apariencia. El manifiesto incluye PNG de 192 y 512 px y una variante de 512 px con margen para iconos adaptables de Android. Se añaden favicon, icono de inicio de iOS y una alternativa SVG con la misma ilustración. Los recursos se incluyen en la caché y el exportador los integra en el HTML autónomo.

### Actualizar mi ubicación

Cada pulsación de «Mi ubicación» solicita una posición nueva, sin reutilizar una lectura anterior. El botón muestra «Recalculando…», con un indicador, y el mapa anuncia «Recalculando posición…». La primera consulta coloca el punto azul; las siguientes desplazan el mismo punto desde la última posición conocida hasta la nueva durante aproximadamente un segundo. Si ambas posiciones coinciden, no se simula movimiento. Se muestran ambas posiciones durante el desplazamiento y después se centra y amplía la nueva, aunque esté lejos de la ruta. «Ver toda la ruta» permite volver al recorrido. Se respeta Reducir movimiento. Un fallo conserva la última posición y permite reintentar. No hay seguimiento continuo ni cambios automáticos de parada.

### Dos formas de entrar

La bienvenida compartida permite elegir «Explorar la app» o «Empezar una ruta». La elección se conserva al navegar entre las páginas de la app; al recargar o abrirla de nuevo se pregunta otra vez, salvo que «No volver a preguntar» recuerde el modo en este dispositivo. El menú «Explorar o empezar una ruta» y la barra de modo permiten volver a elegir y quitar esa preferencia. La selección de entrada es independiente del permiso de ubicación y del progreso de las paradas.

Explorar da acceso a todo sin solicitar ubicación automáticamente. Empezar una ruta solicita el permiso de ubicación al elegirlo. Si el usuario lo concede, al iniciar las fichas del paseo se actualiza la posición mediante `watchPosition`; volver a la portada, cambiar a Explorar, salir de la página o ponerla en segundo plano detiene el seguimiento. Con el paseo activo, volver a la app lo reanuda. Una elección recordada no provoca solicitudes al entrar: se espera a «Iniciar ruta». Denegar el permiso permite continuar usando la guía. No se guardan coordenadas en almacenamiento persistente ni se envían a un servidor de HondoPaseo.

En modo ruta se muestra un aviso dentro de la app al acercarse a una parada: debe ser la parada más próxima, estar a no más de 60 metros y la lectura debe indicar una precisión de 60 metros o mejor. Cada parada avisa una sola vez durante esa instancia de la ruta. El aviso permite abrir la ficha o cerrarlo; nunca avanza automáticamente. La posición sigue actualizándose aunque el mapa esté cerrado; al abrirlo se muestra el punto azul. Los avisos también se presentan sobre el mapa. No son notificaciones del sistema ni avisos con la app cerrada.
