/* ══════════════════════════════════════════
   script.js — Gushwork Assignment
   Features:
     1. Sticky header (appears after hero fold)
     2. Image carousel with prev/next + dots
     3. Mobile nav toggle
══════════════════════════════════════════ */

(function () {
  'use strict';

  /* ────────────────────────────────────────
     1. STICKY HEADER
     Shows header when user scrolls past
     the first fold (100vh). Hides when
     they scroll back to the top.
  ──────────────────────────────────────── */
  const stickyHeader = document.getElementById('stickyHeader');
  const hero         = document.getElementById('hero');

  let lastScrollY    = 0;
  let ticking        = false;

  function updateStickyHeader() {
    const heroBottom = hero.getBoundingClientRect().bottom;

    if (heroBottom <= 0) {
      // User has scrolled past the first fold → show sticky header
      stickyHeader.classList.add('is-visible');
    } else {
      // Still in hero zone → hide sticky header
      stickyHeader.classList.remove('is-visible');
    }

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    lastScrollY = window.scrollY;

    if (!ticking) {
      // Use requestAnimationFrame for performance
      window.requestAnimationFrame(updateStickyHeader);
      ticking = true;
    }
  }, { passive: true });


  /* ────────────────────────────────────────
     2. IMAGE CAROUSEL
     - Slide by one card at a time
     - Wraps around (infinite-feel)
     - Dots update on slide change
     - Touch / swipe support
  ──────────────────────────────────────── */
  const track      = document.getElementById('carouselTrack');
  const prevBtn    = document.getElementById('prevBtn');
  const nextBtn    = document.getElementById('nextBtn');
  const dotsWrap   = document.getElementById('carouselDots');
  const items      = Array.from(track.querySelectorAll('.carousel__item'));
  const totalItems = items.length;

  let currentIndex = 0;
  let itemWidth    = 0;
  let gap          = 24; // must match CSS gap
  let visibleCount = 1;

  /* Calculate how many items fit in the viewport */
  function calcLayout() {
    const carouselEl = document.getElementById('carousel');
    const trackPadH  = 96; // 48px left + 48px right (CSS padding)
    const availW     = carouselEl.offsetWidth - trackPadH;

    // Item widths at breakpoints
    const rawItemW = window.innerWidth <= 600 ? 300 : 360;

    itemWidth    = rawItemW;
    visibleCount = Math.max(1, Math.floor((availW + gap) / (rawItemW + gap)));

    // Clamp currentIndex
    const maxIndex = Math.max(0, totalItems - visibleCount);
    if (currentIndex > maxIndex) currentIndex = maxIndex;

    renderDots();
    applyTransform(false); // no animation on resize
  }

  /* Move the track */
  function applyTransform(animate = true) {
    const offset = currentIndex * (itemWidth + gap);
    track.style.transition = animate
      ? 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
      : 'none';
    track.style.transform = `translateX(-${offset}px)`;
    updateDots();
  }

  /* Create dots */
  function renderDots() {
    dotsWrap.innerHTML = '';
    const numDots = Math.max(1, totalItems - visibleCount + 1);

    for (let i = 0; i < numDots; i++) {
      const dot = document.createElement('button');
      dot.className = 'carousel__dot' + (i === currentIndex ? ' is-active' : '');
      dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
      dot.addEventListener('click', () => {
        currentIndex = i;
        applyTransform();
      });
      dotsWrap.appendChild(dot);
    }
  }

  /* Highlight active dot */
  function updateDots() {
    const dots = dotsWrap.querySelectorAll('.carousel__dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === currentIndex);
    });
  }

  /* Previous */
  prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
      currentIndex--;
    } else {
      currentIndex = Math.max(0, totalItems - visibleCount);
    }
    applyTransform();
  });

  /* Next */
  nextBtn.addEventListener('click', () => {
    const maxIndex = Math.max(0, totalItems - visibleCount);
    if (currentIndex < maxIndex) {
      currentIndex++;
    } else {
      currentIndex = 0;
    }
    applyTransform();
  });

  /* Touch / swipe support */
  let touchStartX = 0;
  let touchEndX   = 0;

  track.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        nextBtn.click(); // swipe left → next
      } else {
        prevBtn.click(); // swipe right → prev
      }
    }
  }, { passive: true });

  /* Auto-play (optional, pauses on hover) */
  let autoPlayInterval = setInterval(() => nextBtn.click(), 4500);

  const carouselEl = document.getElementById('carousel');
  carouselEl.addEventListener('mouseenter', () => clearInterval(autoPlayInterval));
  carouselEl.addEventListener('mouseleave', () => {
    autoPlayInterval = setInterval(() => nextBtn.click(), 4500);
  });

  /* Init & resize */
  calcLayout();
  window.addEventListener('resize', calcLayout, { passive: true });


  /* ────────────────────────────────────────
     3. MOBILE NAV TOGGLE
  ──────────────────────────────────────── */
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav  = document.getElementById('mobileNav');

  menuToggle.addEventListener('click', () => {
    const isOpen = mobileNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', isOpen);
  });

  /* Close mobile nav when a link is clicked */
  mobileNav.querySelectorAll('.mobile-nav__link').forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });


  /* ────────────────────────────────────────
     4. SCROLL ANIMATIONS (Intersection Observer)
     Fade-in sections as they enter viewport
  ──────────────────────────────────────── */
  const animTargets = document.querySelectorAll(
    '.stat-card, .service-card, .carousel__item, .about__text, .about__stats'
  );

  // Initial state
  animTargets.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        // Stagger delay for sibling cards
        const siblings = Array.from(entry.target.parentElement.children);
        const delay = siblings.indexOf(entry.target) * 80;

        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, delay);

        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  animTargets.forEach(el => observer.observe(el));

})();
