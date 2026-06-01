(function () {
  'use strict';

  /* ============================================
     GALLERY DATA - Add new images here
     seed: unique string per image (picsum uses it
           to return the same photo at any size)
     ============================================ */
  var galleryData = [
    {
      seed: 'opak-concert-1',
      title: 'Escenario Principal',
      description: 'Momento épico en el concierto central del festival.'
    },
    {
      seed: 'opak-backstage-1',
      title: 'Backstage',
      description: 'Preparación íntima antes de salir al escenario.'
    },
    {
      seed: 'opak-live-1',
      title: 'En Vivo',
      description: 'Conexión directa con el público en cada presentación.'
    },
    {
      seed: 'opak-portrait-1',
      title: 'Retrato Urbano',
      description: 'Miradas que cuentan historias sin palabras.'
    },
    {
      seed: 'opak-studio-1',
      title: 'En el Estudio',
      description: 'Grabando el próximo hit, sesión nocturna.'
    },
    {
      seed: 'opak-fans-1',
      title: 'Encuentro con Fans',
      description: 'La familia Opak MNG crece cada día.'
    },
    {
      seed: 'opak-bts-1',
      title: 'Detrás de Cámaras',
      description: 'El making of del video musical más reciente.'
    },
    {
      seed: 'opak-city-1',
      title: 'Calles de Puerto Príncipe',
      description: 'De donde venimos, de donde somos.'
    },
    {
      seed: 'opak-festival-1',
      title: 'Festival Internacional',
      description: 'Llevando el rap haitiano al mundo.'
    },
    {
      seed: 'opak-studio-2',
      title: 'Producción Musical',
      description: 'Cada beat, cada letra, cada detalle.'
    },
    {
      seed: 'opak-concert-2',
      title: 'Gira Nacional',
      description: '20 ciudades, un mismo público, una misma energía.'
    },
    {
      seed: 'opak-portrait-2',
      title: 'Esencia',
      description: 'Opak MNG, autenticidad sin filtros.'
    }
  ];

  /* ============================================
     STATE
     ============================================ */
  var currentIndex = 0;
  var focusableElements = [];
  var previousActiveElement = null;

  /* ============================================
     DOM REFERENCES
     ============================================ */
  var grid;
  var lightboxEl;
  var lightboxImg;
  var lightboxTitle;
  var lightboxDesc;
  var lightboxCounter;
  var lightboxClose;
  var lightboxPrev;
  var lightboxNext;

  /* ============================================
     SVG ICONS
     ============================================ */
  var icons = {
    close: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    prev: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>',
    next: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M9 18l6-6-6-6"/></svg>',
    zoom: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>'
  };

  /* ============================================
     INIT
     ============================================ */
  function init() {
    grid = document.getElementById('gallery-grid');
    if (!grid) return;

    buildGrid();
    buildLightboxDOM();
    bindEvents();
  }

  /* ============================================
     BUILD GALLERY GRID
     ============================================ */
  function buildGrid() {
    var fragment = document.createDocumentFragment();

    galleryData.forEach(function (item, index) {
      var thumbUrl = 'https://picsum.photos/seed/' + item.seed + '/400/400';

      var anchor = document.createElement('a');
      anchor.className = 'gallery-lightbox__item';
      anchor.href = 'https://picsum.photos/seed/' + item.seed + '/1200/800';
      anchor.setAttribute('role', 'button');
      anchor.setAttribute('tabindex', '0');
      anchor.setAttribute('aria-label', 'Abrir imagen: ' + item.title);
      anchor.setAttribute('data-index', index);

      var img = document.createElement('img');
      img.src = thumbUrl;
      img.alt = item.title + ' - ' + item.description;
      img.loading = 'lazy';
      img.width = 400;
      img.height = 400;
      img.decoding = 'async';

      var overlay = document.createElement('div');
      overlay.className = 'gallery-lightbox__overlay';
      overlay.innerHTML =
        '<h3>' + escapeHTML(item.title) + '</h3>' +
        '<p>' + escapeHTML(item.description) + '</p>';

      var icon = document.createElement('span');
      icon.className = 'gallery-lightbox__icon';
      icon.innerHTML = icons.zoom;
      icon.setAttribute('aria-hidden', 'true');

      anchor.appendChild(img);
      anchor.appendChild(overlay);
      anchor.appendChild(icon);
      fragment.appendChild(anchor);
    });

    grid.appendChild(fragment);
  }

  /* ============================================
     BUILD LIGHTBOX DOM
     ============================================ */
  function buildLightboxDOM() {
    lightboxEl = document.createElement('div');
    lightboxEl.className = 'lightbox';
    lightboxEl.setAttribute('role', 'dialog');
    lightboxEl.setAttribute('aria-modal', 'true');
    lightboxEl.setAttribute('aria-label', 'Visor de imágenes');
    lightboxEl.setAttribute('tabindex', '-1');

    lightboxEl.innerHTML =
      '<div class="lightbox__bg"></div>' +
      '<div class="lightbox__container">' +
        '<div class="lightbox__loader" aria-hidden="true"></div>' +
        '<figure class="lightbox__figure">' +
          '<span class="lightbox__counter" aria-live="polite"></span>' +
          '<button class="lightbox__close" aria-label="Cerrar visor">' + icons.close + '</button>' +
          '<img class="lightbox__img" src="" alt="">' +
          '<figcaption class="lightbox__caption">' +
            '<h3></h3>' +
            '<p></p>' +
          '</figcaption>' +
        '</figure>' +
        '<button class="lightbox__nav lightbox__nav--prev" aria-label="Imagen anterior">' + icons.prev + '</button>' +
        '<button class="lightbox__nav lightbox__nav--next" aria-label="Imagen siguiente">' + icons.next + '</button>' +
      '</div>';

    document.body.appendChild(lightboxEl);

    lightboxImg = lightboxEl.querySelector('.lightbox__img');
    lightboxTitle = lightboxEl.querySelector('.lightbox__caption h3');
    lightboxDesc = lightboxEl.querySelector('.lightbox__caption p');
    lightboxCounter = lightboxEl.querySelector('.lightbox__counter');
    lightboxClose = lightboxEl.querySelector('.lightbox__close');
    lightboxPrev = lightboxEl.querySelector('.lightbox__nav--prev');
    lightboxNext = lightboxEl.querySelector('.lightbox__nav--next');

    focusableElements = [lightboxClose, lightboxPrev, lightboxNext];
  }

  /* ============================================
     BIND EVENTS
     ============================================ */
  function bindEvents() {
    // Click on grid items
    grid.addEventListener('click', function (e) {
      var item = e.target.closest('.gallery-lightbox__item');
      if (!item) return;
      e.preventDefault();
      var index = parseInt(item.getAttribute('data-index'), 10);
      open(index);
    });

    // Keyboard on grid items (Enter/Space)
    grid.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var item = e.target.closest('.gallery-lightbox__item');
      if (!item) return;
      e.preventDefault();
      var index = parseInt(item.getAttribute('data-index'), 10);
      open(index);
    });

    // Lightbox controls
    lightboxClose.addEventListener('click', close);
    lightboxPrev.addEventListener('click', function () { navigate(-1); });
    lightboxNext.addEventListener('click', function () { navigate(1); });

    // Background click to close
    lightboxEl.querySelector('.lightbox__bg').addEventListener('click', close);

    // Keyboard
    document.addEventListener('keydown', onKeyDown);
  }

  /* ============================================
     OPEN LIGHTBOX
     ============================================ */
  function open(index) {
    if (index < 0 || index >= galleryData.length) return;

    previousActiveElement = document.activeElement;
    currentIndex = index;
    updateLightbox();

    lightboxEl.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Focus first element after transition
    setTimeout(function () {
      lightboxClose.focus();
    }, 100);

    // Trap focus
    document.addEventListener('focus', trapFocus, true);
  }

  /* ============================================
     CLOSE LIGHTBOX
     ============================================ */
  function close() {
    lightboxEl.classList.remove('active');
    document.body.style.overflow = '';

    document.removeEventListener('focus', trapFocus, true);

    if (previousActiveElement) {
      previousActiveElement.focus();
      previousActiveElement = null;
    }
  }

  /* ============================================
     NAVIGATE
     ============================================ */
  function navigate(direction) {
    var newIndex = currentIndex + direction;
    if (newIndex < 0) newIndex = galleryData.length - 1;
    if (newIndex >= galleryData.length) newIndex = 0;

    currentIndex = newIndex;
    updateLightbox();
  }

  /* ============================================
     UPDATE LIGHTBOX CONTENT
     ============================================ */
  function updateLightbox() {
    var item = galleryData[currentIndex];
    var fullUrl = 'https://picsum.photos/seed/' + item.seed + '/1200/800';

    // Reset image while loading
    lightboxImg.style.opacity = '0';
    lightboxImg.style.transform = 'scale(0.92)';

    // Set new src
    lightboxImg.src = fullUrl;
    lightboxImg.alt = item.title + ' - ' + item.description;
    lightboxImg.onload = function () {
      lightboxImg.style.opacity = '';
      lightboxImg.style.transform = '';
    };

    lightboxTitle.textContent = item.title;
    lightboxDesc.textContent = item.description;
    lightboxCounter.textContent = (currentIndex + 1) + ' / ' + galleryData.length;

    // Update aria-label on container
    lightboxEl.setAttribute('aria-label', 'Imagen ' + (currentIndex + 1) + ' de ' + galleryData.length + ': ' + item.title);
  }

  /* ============================================
     KEYBOARD HANDLER
     ============================================ */
  function onKeyDown(e) {
    if (!lightboxEl.classList.contains('active')) return;

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        close();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        navigate(-1);
        break;
      case 'ArrowRight':
        e.preventDefault();
        navigate(1);
        break;
    }
  }

  /* ============================================
     FOCUS TRAP
     ============================================ */
  function trapFocus(e) {
    if (!lightboxEl.classList.contains('active')) return;

    var firstEl = focusableElements[0];
    var lastEl = focusableElements[focusableElements.length - 1];

    if (e.target === lightboxEl) {
      e.preventDefault();
      lightboxClose.focus();
      return;
    }

    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }
  }

  /* ============================================
     UTILITY
     ============================================ */
  function escapeHTML(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  /* ============================================
     BOOT
     ============================================ */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
