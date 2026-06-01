(function () {
  'use strict';

  function enhanceMobileSubmenu() {
    var navLinks = document.querySelector('.nav-links');
    if (!navLinks) return;

    var dropdowns = navLinks.querySelectorAll('.nav-item.dropdown');
    if (!dropdowns.length) return;

    // Remove existing event listeners from nav-links by cloning
    var newNavLinks = navLinks.cloneNode(true);
    navLinks.parentNode.replaceChild(newNavLinks, navLinks);
    navLinks = newNavLinks;

    dropdowns = navLinks.querySelectorAll('.nav-item.dropdown');
    var hamburger = document.querySelector('.hamburger');

    // Fix hamburger toggle (initMobileMenu's handler toggles class on detached element)
    if (hamburger) {
      hamburger.addEventListener('click', function () {
        var isActive = this.classList.contains('active');
        navLinks.classList.toggle('active', isActive);
      });
    }

    // Close main nav on non-dropdown link clicks
    navLinks.querySelectorAll('a').forEach(function (link) {
      if (link.closest('.nav-item.dropdown')) return;
      link.addEventListener('click', closeNav);
    });

    // Initialize each dropdown
    dropdowns.forEach(function (dropdown) {
      var toggle = dropdown.querySelector('a');
      var submenu = dropdown.querySelector('.submenu');
      if (!toggle || !submenu) return;

      toggle.addEventListener('click', function (e) {
        if (window.innerWidth >= 993) return;
        e.preventDefault();
        var isOpen = submenu.classList.toggle('open');
        this.setAttribute('aria-expanded', isOpen);
      });

      submenu.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          closeSubmenu(submenu, toggle);
          closeNav();
        });
      });
    });

    // Close submenu on outside click
    document.addEventListener('click', function (e) {
      if (window.innerWidth >= 993) return;
      dropdowns.forEach(function (dropdown) {
        var submenu = dropdown.querySelector('.submenu');
        var toggle = dropdown.querySelector('a');
        if (!dropdown.contains(e.target) && submenu && submenu.classList.contains('open')) {
          closeSubmenu(submenu, toggle);
        }
      });
    });

    // Close submenu and main nav on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var anyOpen = false;
      if (window.innerWidth < 993) {
        dropdowns.forEach(function (dropdown) {
          var submenu = dropdown.querySelector('.submenu');
          var toggle = dropdown.querySelector('a');
          if (submenu && submenu.classList.contains('open')) {
            closeSubmenu(submenu, toggle);
            anyOpen = true;
          }
        });
      }
      if (navLinks.classList.contains('active')) {
        closeNav();
        anyOpen = true;
      }
      if (anyOpen && hamburger) hamburger.focus();
    });

    // Reset submenus when resizing from mobile to desktop
    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (window.innerWidth >= 993) {
          dropdowns.forEach(function (dropdown) {
            var submenu = dropdown.querySelector('.submenu');
            var toggle = dropdown.querySelector('a');
            closeSubmenu(submenu, toggle);
          });
        }
      }, 200);
    });

    function closeSubmenu(submenu, toggle) {
      if (!submenu) return;
      submenu.classList.remove('open');
      if (toggle) toggle.setAttribute('aria-expanded', 'false');
    }

    function closeNav() {
      if (hamburger) {
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
      }
      navLinks.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enhanceMobileSubmenu);
  } else {
    enhanceMobileSubmenu();
  }
})();
