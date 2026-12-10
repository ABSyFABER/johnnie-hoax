/* ==========================================================================
   JOHNNIE HOAX — Interactive Behavior & Lazy SoundCloud Loading
   ========================================================================== */

(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navMobile = document.getElementById('nav-mobile');
  const navLinks = document.querySelectorAll('.nav-link');
  const musicSection = document.getElementById('music');
  const lazyIframes = document.querySelectorAll('iframe[data-src]');

  /* ------------------------------------------------------------------------
     1. Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  }

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function setMobileNav(open) {
    if (!navToggle || !navMobile) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    navMobile.classList.toggle('is-open', open);
    navMobile.setAttribute('aria-hidden', String(!open));
  }

  if (navToggle && navMobile) {
    navToggle.addEventListener('click', function () {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMobileNav(!isOpen);
    });

    navMobile.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileNav(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMobileNav(false);
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Lazy-Load SoundCloud Iframes When #music Enters Viewport
     ------------------------------------------------------------------------ */
  let playersLoaded = false;

  function loadSoundCloudPlayers() {
    if (playersLoaded) return;
    playersLoaded = true;

    lazyIframes.forEach(function (iframe) {
      const src = iframe.getAttribute('data-src');
      if (!src) return;

      const shell = iframe.closest('.player-shell');
      iframe.addEventListener(
        'load',
        function () {
          if (shell) shell.classList.add('is-loaded');
        },
        { once: true }
      );

      iframe.setAttribute('src', src);
      iframe.removeAttribute('data-src');
    });
  }

  // Manual trigger buttons inside placeholders (accessibility & immediate click)
  document.querySelectorAll('.player-load-btn').forEach(function (btn) {
    btn.addEventListener('click', loadSoundCloudPlayers);
  });

  // Trigger immediately if user clicks any anchor jumping to #music
  document.querySelectorAll('a[href="#music"]').forEach(function (anchor) {
    anchor.addEventListener('click', loadSoundCloudPlayers);
  });

  // Trigger automatically when the music section approaches the viewport
  if (musicSection && 'IntersectionObserver' in window) {
    const musicObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            loadSoundCloudPlayers();
            observer.disconnect();
          }
        });
      },
      { rootMargin: '180px 0px', threshold: 0.01 }
    );
    musicObserver.observe(musicSection);
  } else {
    loadSoundCloudPlayers();
  }

  // Also load immediately if URL hash already targets #music
  if (window.location.hash === '#music') {
    loadSoundCloudPlayers();
  }

  /* ------------------------------------------------------------------------
     4. Gentle Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('.reveal');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.08 }
    );

    revealItems.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     5. Active Section Highlight in Sticky Navigation
     ------------------------------------------------------------------------ */
  const trackedSections = Array.from(document.querySelectorAll('main section[id]'));

  if (trackedSections.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach(function (link) {
            const matches = link.getAttribute('href') === '#' + id;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );

    trackedSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }
})();
