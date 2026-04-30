/**
 * Carrusel Horizontal con Scroll Snap - Nivel Producción
 * - Detección real de slide activo basada en viewport
 * - Throttling con requestAnimationFrame para performance
 * - Gestión de estados visuales (active/inactive)
 * - Navegación: botones, teclado, scroll nativo, táctil
 * - Accesibilidad completa (ARIA, focus, keyboard)
 * - Lazy loading fallback para navegadores legacy
 */

(function () {
  'use strict';

  // ========== REFERENCIAS AL DOM ==========
  const track = document.getElementById('concert-list');
  if (!track) {
    console.error('[Carrusel] No se encontró el track (#concert-list)');
    return;
  }

  const carousel = track.closest('.carousel');
  if (!carousel) {
    console.error('[Carrusel] No se encontró el contenedor (.carousel)');
    return;
  }

  const slides = Array.from(track.querySelectorAll('.carousel__slide'));
  const prevBtn = carousel.querySelector('.carousel__btn.prev');
  const nextBtn = carousel.querySelector('.carousel__btn.next');
  const dotsContainer = carousel.querySelector('.carousel__dots');

  if (slides.length === 0) {
    console.error('[Carrusel] No se encontraron slides');
    return;
  }

  // ========== ESTADO ==========
  let currentIndex = 0;
  let isProgrammaticScroll = false; // Evita bucles en scroll programado
  let rafId = null; // Para cancelar rAF pendientes

  // ========== INICIALIZACIÓN DE DOTS ==========
  function createDots() {
    dotsContainer.innerHTML = '';
    slides.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.className = 'carousel__dot';
      dot.setAttribute('aria-label', `Ir a diapositiva ${index + 1}`);
      dot.dataset.index = index;
      dotsContainer.appendChild(dot);
    });
    // El primer dot debe marcarse activo
    const firstDot = dotsContainer.querySelector('.carousel__dot');
    if (firstDot) firstDot.classList.add('carousel__dot--active');
  }

  // ========== ACTUALIZACIÓN DE UI ==========
  /**
   * Actualiza dots e indicadores basado en el índice activo real.
   * @param {number} activeIndex - Índice del slide activo
   */
  function updateUI(activeIndex) {
    // 1. Actualizar dots
    const dots = dotsContainer.querySelectorAll('.carousel__dot');
    dots.forEach((dot, i) => {
      const isActive = i === activeIndex;
      dot.classList.toggle('carousel__dot--active', isActive);
      dot.setAttribute('aria-current', isActive ? 'true' : 'false');
    });

    // 2. Actualizar clases active en slides (UX visual)
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === activeIndex);
    });
  }

  /**
   * Detecta el slide activo basado en posición real en el viewport.
   * Usa el centro del track como referencia (consistente con scroll-snap-align).
   * @returns {number} Índice del slide más cercano al centro
   */
  function getActiveSlideIndex() {
    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;

    let closestIndex = 0;
    let minDistance = Infinity;

    slides.forEach((slide, index) => {
      const slideRect = slide.getBoundingClientRect();
      const slideCenter = slideRect.left + slideRect.width / 2;
      const distance = Math.abs(slideCenter - trackCenter);

      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = index;
      }
    });

    return closestIndex;
  }

  /**
   * Sincroniza el estado del carrusel con el scroll actual.
   * Optimizado con requestAnimationFrame para evitar cálculos excesivos.
   */
  function syncOnScroll() {
    if (isProgrammaticScroll) return;

    // Cancelar frame anterior si existe
    if (rafId) {
      cancelAnimationFrame(rafId);
    }

    rafId = requestAnimationFrame(() => {
      const newIndex = getActiveSlideIndex();
      if (newIndex !== currentIndex) {
        currentIndex = newIndex;
        updateUI(currentIndex);
      }
      rafId = null;
    });
  }

  // ========== NAVEGACIÓN ==========
  /**
   * Desplaza el track hasta el slide indicado usando scrollIntoView.
   * Compatible con scroll-snap y evita valores mágicos de scrollLeft.
   * @param {number} index - Índice del slide objetivo
   */
  function scrollToSlide(index) {
    if (index < 0 || index >= slides.length) return;

    isProgrammaticScroll = true;
    currentIndex = index;

    // scrollIntoView es más robusto y compatible con scroll-snap
    slides[index].scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
      inline: 'center' // Centrado para consistencia visual
    });

    updateUI(index);

    // Reactivar detección de scroll después de la animación
    setTimeout(() => {
      isProgrammaticScroll = false;
    }, 600); // Ligeramente superior al tiempo de animación
  }

  function goToPrev() {
    scrollToSlide(Math.max(0, currentIndex - 1));
  }

  function goToNext() {
    scrollToSlide(Math.min(slides.length - 1, currentIndex + 1));
  }

  // ========== LAZY LOADING ==========
  function setupLazyLoading() {
    // El atributo loading="lazy" nativo ya está presente
    // Solo hacer fallback para navegadores sin soporte
    if ('loading' in HTMLImageElement.prototype) return;

    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
            }
            imageObserver.unobserve(img);
          }
        });
      }, { root: track });

      track.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
      });
    }
  }

  // ========== EVENT LISTENERS ==========
  function setupEventListeners() {
    // Botones prev/next
    if (prevBtn) prevBtn.addEventListener('click', goToPrev);
    if (nextBtn) nextBtn.addEventListener('click', goToNext);

    // Teclado: flechas izquierda/derecha
    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToNext();
      }
    });

    // Scroll nativo: sincroniza estado (throttled con rAF)
    track.addEventListener('scroll', syncOnScroll, { passive: true });

    // Clic en dots
    dotsContainer.addEventListener('click', (e) => {
      const dot = e.target.closest('.carousel__dot');
      if (!dot) return;
      const index = parseInt(dot.dataset.index, 10);
      if (!isNaN(index)) scrollToSlide(index);
    });

    // Soporte táctil: detectar swipe
    let touchStartX = 0;

    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      const swipeThreshold = 50;

      if (Math.abs(diff) > swipeThreshold) {
        diff > 0 ? goToNext() : goToPrev();
      }
    }, { passive: true });

    // Observer para detectar cuando el carrusel entra en viewport
    // y marcar el slide inicial como activo
    const initObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          updateUI(currentIndex);
          initObserver.disconnect();
        }
      });
    }, { threshold: 0.1 });

    initObserver.observe(carousel);
  }

  // ========== INICIALIZACIÓN ==========
  function init() {
    createDots();
    setupEventListeners();
    setupLazyLoading();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
