/* ═══════════════════════════════════════════════════════
   GRAPILLON — script.js
   ═══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  gsap.registerPlugin(ScrollTrigger);

  /* ─── Header dark/light ─────────────────────────────── */
  /* Les sections avec [data-header-dark] activent le logo
     blanc, celles avec [data-menu-dark] le bouton menu blanc.
     Deux Sets distincts car sur vin-bio.html le premier écran
     est coupé en deux (photo sombre à gauche sous le logo,
     texte clair à droite sous le bouton menu) : les deux coins
     du header n'ont pas toujours le même fond en dessous.     */
  const header = document.getElementById('js-header');
  const darkSections = new Set();
  const menuDarkSections = new Set();

  function updateHeaderMode() {
    if (header) {
      const isOverDark = darkSections.size > 0;
      const isMenuOverDark = menuDarkSections.size > 0;
      header.classList.toggle('header--over-dark', isOverDark);
      header.classList.toggle('header--menu-dark', isMenuOverDark);
      header.dataset.cursor = isOverDark ? 'dark' : 'light';
    }
  }

  document.querySelectorAll('[data-header-dark]').forEach(function (section) {
    new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          entry.isIntersecting
            ? darkSections.add(section)
            : darkSections.delete(section);
          updateHeaderMode();
        });
      },
      { threshold: 0.1 }
    ).observe(section);
  });

  document.querySelectorAll('[data-menu-dark]').forEach(function (section) {
    new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          entry.isIntersecting
            ? menuDarkSections.add(section)
            : menuDarkSections.delete(section);
          updateHeaderMode();
        });
      },
      { threshold: 0.1 }
    ).observe(section);
  });

  /* ─── Menu ──────────────────────────────────────────── */
  const menuBtn     = document.getElementById('js-menu-btn');
  const menuClose   = document.getElementById('js-menu-close');
  const menuOverlay = document.getElementById('js-menu-overlay');

  let menuTl = null;

  function buildMenuTimeline() {
    const tl = gsap.timeline({ paused: true });
    tl.set(menuOverlay, { visibility: 'visible', pointerEvents: 'all' })
      .from(menuOverlay, { opacity: 0, duration: 0.35, ease: 'power2.out' })
      .from(
        '.menu-overlay__nav li',
        { y: 36, opacity: 0, stagger: 0.065, duration: 0.55, ease: 'power3.out' },
        '-=0.1'
      )
      .from(
        '.menu-overlay__secondary li',
        { y: 12, opacity: 0, stagger: 0.05, duration: 0.4, ease: 'power2.out' },
        '-=0.3'
      );
    return tl;
  }

  function openMenu() {
    if (!menuTl) menuTl = buildMenuTimeline();
    menuOverlay.classList.add('is-open');
    menuTl.play(0);
    document.body.style.overflow = 'hidden';
    menuBtn.setAttribute('aria-expanded', 'true');
    if (menuClose) menuClose.focus();
  }

  function closeMenu() {
    if (!menuTl) return;
    document.body.style.overflow = '';
    menuBtn.setAttribute('aria-expanded', 'false');
    menuTl.reverse().then(function () {
      menuOverlay.classList.remove('is-open');
      gsap.set(menuOverlay, { visibility: 'hidden', pointerEvents: 'none' });
      if (menuBtn) menuBtn.focus();
    });
  }

  if (menuBtn)   menuBtn.addEventListener('click', openMenu);
  if (menuClose) menuClose.addEventListener('click', closeMenu);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOverlay && menuOverlay.classList.contains('is-open')) {
      closeMenu();
    }
  });

  /* ─── Reveal au scroll ──────────────────────────────── */
  document.querySelectorAll('[data-reveal]').forEach(function (el) {
    gsap.set(el, { opacity: 0, y: 30 });
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: function () {
        gsap.to(el, { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' });
      },
    });
  });

  /* ─── Parallax — plein cadre ────────────────────────── */
  const fullframeBg = document.querySelector('.vinbio-fullframe__bg');
  if (fullframeBg) {
    gsap.to(fullframeBg, {
      yPercent: -10,
      ease: 'none',
      scrollTrigger: {
        trigger: '.vinbio-fullframe',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  }

  /* Parallax discret sur les conteneurs [data-parallax].
     On anime l'<img> enfant (overflow:hidden sur le parent)
     et on pré-scale pour éviter les gaps en bord.         */
  document.querySelectorAll('[data-parallax]').forEach(function (el) {
    const img = el.querySelector('img') || el;
    gsap.set(img, { scale: 1.1, transformOrigin: 'center center' });
    gsap.to(img, {
      yPercent: -7,
      ease: 'none',
      scrollTrigger: {
        trigger: el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    });
  });

  /* ─── Lianes — entrée depuis la droite ──────────────── */
  const lianes = document.getElementById('js-lianes');
  if (lianes) {
    gsap.set(lianes, { opacity: 0, x: 52 });
    ScrollTrigger.create({
      trigger: '.vinbio-intro',
      start: 'top 45%',
      once: true,
      onEnter: function () {
        gsap.to(lianes, { opacity: 1, x: 0, duration: 1.1, ease: 'power3.out' });
      },
    });
  }

  /* ─── Hero — animation d'entrée ────────────────────── */
  const heroEyebrow = document.querySelector('.hero__eyebrow');
  const heroTitle   = document.querySelector('.hero__title');

  if (heroTitle) {
    gsap.set([heroEyebrow, heroTitle], { opacity: 0, y: 20 });
    const introTl = gsap.timeline({ delay: 0.4 });
    introTl
      .to(heroEyebrow, { opacity: 1, y: 0, duration: 0.7,  ease: 'power2.out' })
      .to(heroTitle,   { opacity: 1, y: 0, duration: 0.95, ease: 'power3.out' }, '-=0.45');
  }

  /* ─── Curseur custom (deux états fixes noir/blanc) ──── */
  /* Le hotspot (3, 0) correspond à la pointe du motif dans
     cursor-32.png : on décale le div pour que ce point suive
     exactement la position réelle de la souris.
     La couleur est déterminée par le plus proche ancêtre
     [data-cursor] sous le pointeur (elementFromPoint), pas
     par un blend mode : noir sur "light", blanc sur "dark".  */
  const cursorEl = document.getElementById('js-cursor');
  if (cursorEl && window.matchMedia('(pointer: fine)').matches) {
    const HOTSPOT_X = 3;
    const HOTSPOT_Y = 0;
    let mouseX = 0;
    let mouseY = 0;
    let rafId = null;
    let hasMoved = false;
    let isLight = null;

    function renderCursor() {
      cursorEl.style.transform =
        'translate3d(' + (mouseX - HOTSPOT_X) + 'px, ' + (mouseY - HOTSPOT_Y) + 'px, 0)';

      const target = document.elementFromPoint(mouseX, mouseY);
      const zone = target && target.closest('[data-cursor]');
      const shouldBeLight = (zone ? zone.dataset.cursor : 'light') === 'light';
      if (shouldBeLight !== isLight) {
        isLight = shouldBeLight;
        cursorEl.classList.toggle('is-light', isLight);
      }

      rafId = null;
    }

    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!hasMoved) {
        hasMoved = true;
        cursorEl.classList.add('is-visible');
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(renderCursor);
      }
    });

    document.addEventListener('mouseleave', function () {
      cursorEl.classList.remove('is-visible');
    });

    document.addEventListener('mouseenter', function () {
      if (hasMoved) cursorEl.classList.add('is-visible');
    });
  }

})();
