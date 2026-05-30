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

  /**
   * Inicializa un carrusel horizontal con Scroll Snap.
   * Totalmente independiente: cada llamada crea su propio closure con estado aislado.
   * @param {string} trackId - ID del elemento .carousel__track
   */
  function initCarousel(trackId) {
    // ========== REFERENCIAS AL DOM ==========
    const track = document.getElementById(trackId);
    if (!track) {
      console.warn('[Carrusel] No se encontró el track (#' + trackId + ')');
      return;
    }

    const carousel = track.closest('.carousel');
    if (!carousel) {
      console.warn('[Carrusel] No se encontró el contenedor (.carousel) para #' + trackId);
      return;
    }

    const slides = Array.from(track.querySelectorAll('.carousel__slide'));
    const prevBtn = carousel.querySelector('.carousel__btn.prev');
    const nextBtn = carousel.querySelector('.carousel__btn.next');
    const dotsContainer = carousel.querySelector('.carousel__dots');

    if (slides.length === 0) {
      console.warn('[Carrusel] No se encontraron slides en #' + trackId);
      return;
    }

    // ========== ESTADO (aislado por instancia) ==========
    let currentIndex = 0;
    let isProgrammaticScroll = false;
    let rafId = null;
    let touchStartX = 0;

    // ========== INICIALIZACIÓN DE DOTS ==========
    function createDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      slides.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.className = 'carousel__dot';
        dot.setAttribute('aria-label', `Ir a diapositiva ${index + 1}`);
        dot.dataset.index = index;
        dotsContainer.appendChild(dot);
      });
      const firstDot = dotsContainer.querySelector('.carousel__dot');
      if (firstDot) firstDot.classList.add('carousel__dot--active');
    }

    // ========== ACTUALIZACIÓN DE UI ==========
    function updateUI(activeIndex) {
      if (dotsContainer) {
        const dots = dotsContainer.querySelectorAll('.carousel__dot');
        dots.forEach((dot, i) => {
          const isActive = i === activeIndex;
          dot.classList.toggle('carousel__dot--active', isActive);
          dot.setAttribute('aria-current', isActive ? 'true' : 'false');
        });
      }

      slides.forEach((slide, i) => {
        slide.classList.toggle('active', i === activeIndex);
      });
    }

    /**
     * Detecta el slide activo según su centro relativo al centro del track.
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
     * Sincroniza estado con el scroll actual (throttled con rAF).
     */
    function syncOnScroll() {
      if (isProgrammaticScroll) return;
      if (rafId) cancelAnimationFrame(rafId);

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
    function scrollToSlide(index) {
      if (index < 0 || index >= slides.length) return;

      isProgrammaticScroll = true;
      currentIndex = index;

      slides[index].scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });

      updateUI(index);

      setTimeout(() => {
        isProgrammaticScroll = false;
      }, 600);
    }

    function goToPrev() {
      scrollToSlide(Math.max(0, currentIndex - 1));
    }

    function goToNext() {
      scrollToSlide(Math.min(slides.length - 1, currentIndex + 1));
    }

    // ========== LAZY LOADING FALLBACK ==========
    function setupLazyLoading() {
      if ('loading' in HTMLImageElement.prototype) return;
      if (!('IntersectionObserver' in window)) return;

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

    // ========== EVENT LISTENERS ==========
    function setupEventListeners() {
      if (prevBtn) prevBtn.addEventListener('click', goToPrev);
      if (nextBtn) nextBtn.addEventListener('click', goToNext);

      carousel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          goToPrev();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          goToNext();
        }
      });

      track.addEventListener('scroll', syncOnScroll, { passive: true });

      if (dotsContainer) {
        dotsContainer.addEventListener('click', (e) => {
          const dot = e.target.closest('.carousel__dot');
          if (!dot) return;
          const index = parseInt(dot.dataset.index, 10);
          if (!isNaN(index)) scrollToSlide(index);
        });
      }

      track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      track.addEventListener('touchend', (e) => {
        const touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
          diff > 0 ? goToNext() : goToPrev();
        }
      }, { passive: true });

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

    // ========== INICIALIZACIÓN DE LA INSTANCIA ==========
    createDots();
    setupEventListeners();
    setupLazyLoading();
  }

  // ========== INICIALIZACIÓN GLOBAL ==========
  function init() {
    // Auto-descubre todos los carruseles que tengan un carousel__track con ID
    document.querySelectorAll('.carousel__track[id]').forEach(function(track) {
      initCarousel(track.id);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
