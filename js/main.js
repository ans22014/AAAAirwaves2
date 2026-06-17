/**
 * AAA Airwaves HVAC — Main JavaScript
 * ====================================
 * Vanilla JS · No dependencies
 * Features: Hero slider, sticky header, mobile menu, smooth scroll,
 *           scroll animations, dropdown nav, brand carousel, back-to-top,
 *           phone-click tracking.
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  /* ---------------------------------------------------------------
   * 0. Globals & Utilities
   * ------------------------------------------------------------- */
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const HEADER_OFFSET = 80; // px — sticky header height for scroll offset

  /**
   * Debounce helper — limits how often `fn` fires.
   */
  function debounce(fn, delay = 100) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  /* ---------------------------------------------------------------
   * 1. Hero Image Slider
   * ------------------------------------------------------------- */
  (() => {
    const slider = document.getElementById('hero-slider');
    if (!slider) return;

    const slides = slider.querySelectorAll('.hero__slide');
    const pagination = document.querySelector('.hero__dots');
    if (!slides.length) return;

    let currentIndex = 0;
    let autoPlayTimer = null;
    const INTERVAL = 4000; // ms between slides
    let isPaused = false;

    // --- Build dot pagination ---------------------------------
    if (pagination) {
      pagination.innerHTML = '';
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.classList.add('hero__dot');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goToSlide(i));
        pagination.appendChild(dot);
      });
    }

    const dots = pagination ? pagination.querySelectorAll('.hero__dot') : [];

    /** Activate a specific slide by index. */
    function goToSlide(index) {
      if (index === currentIndex) return;

      slides[currentIndex].classList.remove('active');
      if (dots[currentIndex]) dots[currentIndex].classList.remove('active');

      currentIndex = (index + slides.length) % slides.length;

      slides[currentIndex].classList.add('active');
      if (dots[currentIndex]) dots[currentIndex].classList.add('active');

      resetAutoPlay();
    }

    /** Advance to the next slide. */
    function nextSlide() {
      goToSlide(currentIndex + 1);
    }

    /** Go to the previous slide. */
    function prevSlide() {
      goToSlide(currentIndex - 1);
    }

    /** Start auto-play interval. */
    function startAutoPlay() {
      if (prefersReducedMotion) return;
      stopAutoPlay();
      autoPlayTimer = setInterval(() => {
        if (!isPaused) nextSlide();
      }, INTERVAL);
    }

    /** Stop auto-play interval. */
    function stopAutoPlay() {
      if (autoPlayTimer) {
        clearInterval(autoPlayTimer);
        autoPlayTimer = null;
      }
    }

    /** Reset auto-play (restart timer from now). */
    function resetAutoPlay() {
      stopAutoPlay();
      startAutoPlay();
    }

    // --- Pause on hover ----------------------------------------
    slider.addEventListener('mouseenter', () => { isPaused = true; });
    slider.addEventListener('mouseleave', () => { isPaused = false; });

    // --- Touch / swipe support ---------------------------------
    let touchStartX = 0;
    let touchEndX = 0;
    const SWIPE_THRESHOLD = 50; // px

    slider.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
      isPaused = true;
    }, { passive: true });

    slider.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
      isPaused = false;
    }, { passive: true });

    function handleSwipe() {
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) < SWIPE_THRESHOLD) return;
      diff > 0 ? nextSlide() : prevSlide();
    }

    // --- Keyboard arrows (when slider is focused) ---------------
    slider.setAttribute('tabindex', '0');
    slider.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    });

    // --- Initialize first slide & auto-play --------------------
    slides[0].classList.add('active');
    startAutoPlay();
  })();

  /* ---------------------------------------------------------------
   * 2. Sticky Header
   * ------------------------------------------------------------- */
  (() => {
    const header = document.querySelector('header');
    if (!header) return;

    const SCROLL_THRESHOLD = 100;

    function handleScroll() {
      if (window.scrollY > SCROLL_THRESHOLD) {
        header.classList.add('header-scrolled');
      } else {
        header.classList.remove('header-scrolled');
      }
    }

    // Use passive listener for performance
    window.addEventListener('scroll', handleScroll, { passive: true });
    // Run once on load in case user refreshed mid-page
    handleScroll();
  })();
  /* ---------------------------------------------------------------
   * 3. Mobile Hamburger Menu
   * ------------------------------------------------------------- */
  (() => {
    const hamburger = document.querySelector('.hamburger, .hamburger-btn, .menu-toggle, [data-menu-toggle]');
    const mobileMenu = document.querySelector('.mobile-menu');
    const overlay = document.querySelector('.mobile-menu-overlay');
    const closeBtn = document.querySelector('.mobile-menu__close, .menu-close, [data-menu-close]');
    const body = document.body;

    /** Open the mobile menu. */
    function openMenu() {
      body.classList.add('menu-open');
      if (mobileMenu) mobileMenu.classList.add('active');
      if (overlay) overlay.classList.add('active');
      if (hamburger) hamburger.classList.add('active');
      body.style.overflow = 'hidden';
    }

    /** Close the mobile menu. */
    function closeMenu() {
      body.classList.remove('menu-open');
      if (mobileMenu) mobileMenu.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
      if (hamburger) hamburger.classList.remove('active');
      body.style.overflow = '';
    }

    if (hamburger) {
      hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        body.classList.contains('menu-open') ? closeMenu() : openMenu();
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeMenu);
    }

    // Close on overlay / backdrop click
    if (overlay) {
      overlay.addEventListener('click', closeMenu);
    }

    // ESC key closes menu
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && body.classList.contains('menu-open')) {
        closeMenu();
      }
    });

    // Close menu when a nav link inside the mobile panel is clicked
    document.querySelectorAll('.mobile-menu a, .mobile-menu__link').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  })();

  /* ---------------------------------------------------------------
   * 4. Smooth Scroll for Anchor Links
   * ------------------------------------------------------------- */
  (() => {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link) return;

      const targetId = link.getAttribute('href');
      if (targetId === '#' || targetId === '#!') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const topPosition = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;

      window.scrollTo({
        top: topPosition,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });

      // Update URL hash without jumping
      history.pushState(null, '', targetId);
    });
  })();

  /* ---------------------------------------------------------------
   * 5. Scroll-Triggered Fade-In Animations
   * ------------------------------------------------------------- */
  (() => {
    if (prefersReducedMotion) {
      // If the user prefers reduced motion, make everything visible immediately
      document.querySelectorAll('.fade-in').forEach((el) => el.classList.add('visible'));
      return;
    }

    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.15,
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target); // Only trigger once
        }
      });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach((el) => observer.observe(el));
  })();

  /* ---------------------------------------------------------------
   * 6. Navigation Dropdown (Desktop Hover)
   * ------------------------------------------------------------- */
  (() => {
    const dropdowns = document.querySelectorAll('.has-dropdown, .nav-dropdown, [data-dropdown]');
    const DELAY = 200; // ms hover-out delay

    dropdowns.forEach((item) => {
      let closeTimer = null;
      const submenu = item.querySelector('.dropdown-menu, .submenu, [data-submenu]');
      if (!submenu) return;

      /** Show the submenu. */
      function showDropdown() {
        clearTimeout(closeTimer);
        item.classList.add('dropdown-open');
        submenu.setAttribute('aria-hidden', 'false');
      }

      /** Hide the submenu after the delay. */
      function hideDropdown() {
        closeTimer = setTimeout(() => {
          item.classList.remove('dropdown-open');
          submenu.setAttribute('aria-hidden', 'true');
        }, DELAY);
      }

      // Desktop: mouse events
      item.addEventListener('mouseenter', showDropdown);
      item.addEventListener('mouseleave', hideDropdown);

      // Keyboard accessibility — toggle with Enter / Space
      const trigger = item.querySelector('a, button');
      if (trigger) {
        trigger.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            item.classList.contains('dropdown-open') ? hideDropdown() : showDropdown();
          }
        });
      }

      // Close when focus leaves the dropdown entirely
      item.addEventListener('focusout', (e) => {
        if (!item.contains(e.relatedTarget)) {
          item.classList.remove('dropdown-open');
          submenu.setAttribute('aria-hidden', 'true');
        }
      });
    });
  })();

  /* ---------------------------------------------------------------
   * 7. Brand Logo Carousel — Pause on Hover
   * ------------------------------------------------------------- */
  (() => {
    const carousel = document.querySelector('.brand-carousel, .logo-carousel, [data-logo-carousel]');
    if (!carousel) return;

    const track = carousel.querySelector('.carousel-track, .logo-track, [data-carousel-track]');
    if (!track) return;

    carousel.addEventListener('mouseenter', () => {
      track.style.animationPlayState = 'paused';
    });

    carousel.addEventListener('mouseleave', () => {
      track.style.animationPlayState = 'running';
    });
  })();

  /* ---------------------------------------------------------------
   * 8. Back to Top Button
   * ------------------------------------------------------------- */
  (() => {
    const btn = document.querySelector('.back-to-top, #back-to-top, [data-back-to-top]');
    if (!btn) return;

    const SHOW_AFTER = 500; // px

    function toggleVisibility() {
      if (window.scrollY > SHOW_AFTER) {
        btn.classList.add('visible');
        btn.setAttribute('aria-hidden', 'false');
      } else {
        btn.classList.remove('visible');
        btn.setAttribute('aria-hidden', 'true');
      }
    }

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    toggleVisibility(); // initial check

    btn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  })();

  /* ---------------------------------------------------------------
   * 9. Phone Number Click Tracking
   * ------------------------------------------------------------- */
  (() => {
    // Use event delegation on the document for all tel: links
    document.addEventListener('click', (e) => {
      const telLink = e.target.closest('a[href^="tel:"]');
      if (!telLink) return;

      const phoneNumber = telLink.getAttribute('href').replace('tel:', '');
      console.log(`[AAA Airwaves] Phone click tracked: ${phoneNumber}`);

      // Future analytics hook — e.g.:
      // if (typeof gtag === 'function') {
      //   gtag('event', 'phone_click', {
      //     event_category: 'contact',
      //     event_label: phoneNumber,
      //   });
      // }
    });
  })();

  /* ---------------------------------------------------------------
   * 10. Utility: Active Nav Link Highlighting on Scroll
   * ------------------------------------------------------------- */
  (() => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('nav a[href^="#"]');
    if (!sections.length || !navLinks.length) return;

    function highlightNav() {
      const scrollPos = window.scrollY + HEADER_OFFSET + 1;

      sections.forEach((section) => {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');

        if (scrollPos >= top && scrollPos < top + height) {
          navLinks.forEach((link) => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
            }
          });
        }
      });
    }

    window.addEventListener('scroll', debounce(highlightNav, 50), { passive: true });
    highlightNav(); // initial run
  })();
  /* ---------------------------------------------------------------
   * 11. Financing Modal
   * ------------------------------------------------------------- */
  (() => {
    const openBtn = document.getElementById('open-finance-modal');
    const closeBtn = document.getElementById('close-finance-modal');
    const modalOverlay = document.getElementById('finance-modal');
    const getStartedBtn = document.getElementById('finance-modal-cta');

    if (!openBtn || !modalOverlay) return;

    function openModal() {
      modalOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modalOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }

    openBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (getStartedBtn) getStartedBtn.addEventListener('click', closeModal);

    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
        closeModal();
      }
    });
  })();
});
