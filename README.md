# Opak MNG - Sitio Web

Sitio web oficial del rapero haitiano **Opak MNG**. Música urbana auténtica de Puerto Príncipe al mundo.

## Estructura

```
opak-mng-site/
├── index.html               # Inicio
├── artist.html              # Biografía del artista
├── discografia.html         # Discografía completa
├── multimedia.html          # Música, videos y galería
├── conciertos.html          # Conciertos y booking
├── blog.html                # Noticias y novedades
├── contact.html             # Contacto y contrataciones
├── canciones.html           # (legacy) Listado de canciones
├── galeria.html             # (legacy) Galería de imágenes
├── videos.html              # (legacy) Videos
├── PROJECT_MAP.md           # Mapa detallado del proyecto
├── PROMPS.md                # Historial de prompts de desarrollo
├── README.md                # Este archivo
│
└── public/
    ├── assets/
    │   ├── css/
    │   │   └── style.css    # Estilos globales (variables, layout, componentes)
    │   ├── js/
    │   │   ├── main.js      # App principal (theme toggle, menú móvil, formularios)
    │   │   └── carrusel.js  # Carrusel con Scroll Snap + accesibilidad
    │   └── images/
    │       └── .gitkeep
    └── data/
        ├── blog-posts.json      # Artículos del blog
        ├── testimonials.json    # Testimonios de fans y colaboradores
        └── timeline.json        # Línea de tiempo del artista
```

## Tecnologías

- **HTML5** semántico y accesible (ARIA, roles, skip link)
- **CSS3** con variables personalizadas (design tokens), BEM, mobile-first
- **JavaScript Vanilla** (ES6+) con patrón modular `App`

## Páginas principales

| Página | Descripción |
|---|---|
| **index.html** | Landing page con hero, últimas canciones, videos, próximos conciertos, colaboraciones y CTA |
| **artist.html** | Biografía completa, historia, influencias musicales, línea de tiempo, misión y estadísticas |
| **discografia.html** | Todos los álbumes con tracklists detallados (AKÈ NOU, POV WE, MNBA EP) |
| **multimedia.html** | Reproductor musical, lista de canciones, carrusel de videos y galería de fotos |
| **conciertos.html** | Próximos shows (carrusel), shows pasados e información de booking |
| **blog.html** | Noticias actuales y formulario de suscripción al newsletter |
| **contact.html** | Formulario de contacto, métodos de contacto y sección para promotores |

## Funcionalidades

- **Tema oscuro/claro** con toggle y persistencia en localStorage
- **Menú hamburguesa** responsive con soporte para teclado (Escape)
- **Carruseles** con Scroll Snap nativo, navegación por botones, teclado, dots y swipe táctil
- **Navegación activa** resaltada según la página actual
- **Formularios** con validación básica
- **Diseño responsive** (mobile-first, breakpoints en 768px, 800px, 992px y 1024px)
- **Accesibilidad**: skip link, roles ARIA, atributos aria-label, focus visible

## Diseño

- **Paleta**: Fondo oscuro `#0A0A0A`, superficie `#141414`, acento `#FF3D00`
- **Tipografía**: Inter (Google Fonts)
- **Layout**: Contenedor máximo de 1200px, sistema grid con `auto-fit` y `minmax`

## Uso

Abrir cualquiera de los archivos `.html` en un navegador web. No requiere build tool ni servidor.