# Proyecto Opak Management Site - Estructura de Archivos

## Raíz del proyecto
- PROMPS.md
- README.md
- PROJECT_MAP.md
- .git/
- *.html (todos los archivos HTML movidos desde public/)
- carousel-*.html (componentes de carrusel creados)

## Directorio público (public/)
### Archivos HTML (movidos a raíz)
- [Movidos a raíz] index.html
- [Movidos a raíz] artist.html
- [Movidos a raíz] blog.html
- [Movidos a raíz] canciones.html
- [Movidos a raíz] conciertos.html
- [Movidos a raíz] contact.html
- [Movidos a raíz] discografia.html
- [Movidos a raíz] galeria.html
- [Movidos a raíz] multimedia.html
- [Movidos a raíz] videos.html

### Nuevos componentes creados
- carousel-scroll-snap.html (Carrusel con Scroll Snap nativo)
- carousel-autoplay.html (Carrusel auto-play con @keyframes)
- carousel-autoplay-pure-css.html (Carrusel auto-play puro CSS)
- carousel-radio-inputs.html (Carrusel con radio inputs)
- carousel-combined-animations.html (Carrusel con animaciones combinadas)

### Directorio de assets (assets/)
#### CSS
- style.css

#### JavaScript
- main.js
- carrusel.js

#### Imágenes
- .gitkeep

### Directorio de datos (data/)
- blog-posts.json
- testimonials.json
- timeline.json

## Cambios realizados
1. Todos los archivos .html movidos de public/ a la raíz del proyecto
2. Rutas de CSS y JS actualizadas para apuntar a public/assets/
3. Implementados 5 tipos de carruseles según especificaciones:
   - Scroll Snap nativo (usado en multimedia.html y conciertos.html)
   - Auto-play con @keyframes (disponible como componente)
   - Radio inputs puro CSS (usado en multimedia.html para galería)
   - Animaciones combinadas (usado en artist.html para influencias)
   - Versión optimizada pure CSS (disponible como componente)