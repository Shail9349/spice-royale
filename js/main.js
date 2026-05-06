/* ============================================================
   SPICE ROYALE — main.js (ENHANCED)
   Features:
   - Navbar scroll effect + active link highlight
   - Hamburger mobile menu with backdrop & keyboard trap
   - Hero particles (paused when not visible)
   - Scroll reveal animations (IntersectionObserver)
   - Counter animation (stats)
   - Reservation form with honeypot & sessionStorage
   - Footer date/time + open/closed status
   - Back to top button
   - Image error fallback
   - Service Worker registration
   - Debounced scroll handlers
============================================================ */

'use strict';

/* ── SAFE EXECUTION WRAPPER ── */
function safeInit(fn, name) {
  try {
    fn();
  } catch (error) {
    console.error(`[Spice Royale] Error in ${name}:`, error);
  }
}

/* ── DOM READY ── */
document.addEventListener('DOMContentLoaded', () => {
  safeInit(initServiceWorker, 'ServiceWorker');
  safeInit(initNavbar, 'Navbar');
  safeInit(initHamburger, 'Hamburger');
  safeInit(initParticles, 'Particles');
  safeInit(initScrollReveal, 'ScrollReveal');
  safeInit(initCounters, 'Counters');
  safeInit(initReservationForm, 'ReservationForm');
  safeInit(initBackToTop, 'BackToTop');
  safeInit(initFooterClock, 'FooterClock');
  safeInit(initOpenStatus, 'OpenStatus');
  safeInit(setMinDate, 'MinDate');
  safeInit(initImageFallback, 'ImageFallback');
});

/* ══════════════════════════════════════════
   UTILITY: DEBOUNCE
══════════════════════════════════════════ */
function debounce(fn, delay = 16) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
}

/* ══════════════════════════════════════════
   0. SERVICE WORKER
══════════════════════════════════════════ */
function initServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Silently fail — non-critical enhancement
      });
    });
  }
}

/* ══════════════════════════════════════════
   1. NAVBAR
══════════════════════════════════════════ */
function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  if (!navbar) return;

  const onScroll = debounce(() => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    highlightActiveLink();
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function highlightActiveLink() {
    let current = '';
    sections.forEach(section => {
      const sectionTop    = section.offsetTop - 120;
      const sectionBottom = sectionTop + section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionBottom) {
        current = section.getAttribute('id');
      }
    });
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  // Smooth close mobile menu on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeMobileMenu();
    });
  });
}

/* ══════════════════════════════════════════
   2. HAMBURGER MENU (with keyboard trap & backdrop)
══════════════════════════════════════════ */
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const backdrop  = document.getElementById('navBackdrop');

  if (!hamburger || !navLinks) return;

  function openMobileMenu() {
    navLinks.classList.add('open');
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    if (backdrop) {
      backdrop.classList.add('active');
      backdrop.setAttribute('aria-hidden', 'false');
    }
    // Focus first link
    const firstLink = navLinks.querySelector('.nav-link');
    if (firstLink) firstLink.focus();
  }

  function closeMobileMenu() {
    navLinks.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (backdrop) {
      backdrop.classList.remove('active');
      backdrop.setAttribute('aria-hidden', 'true');
    }
    hamburger.focus();
  }

  window.closeMobileMenu = closeMobileMenu;

  hamburger.addEventListener('click', () => {
    if (navLinks.classList.contains('open')) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  // Backdrop click closes menu
  if (backdrop) {
    backdrop.addEventListener('click', closeMobileMenu);
  }

  // ESC key closes menu
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      closeMobileMenu();
    }
  });

  // Trap focus inside mobile menu
  navLinks.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !navLinks.classList.contains('open')) return;
    
    const focusable = navLinks.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

/* ══════════════════════════════════════════
   3. HERO PARTICLES (with visibility pause)
══════════════════════════════════════════ */
function initParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  const count = window.innerWidth < 768 ? 20 : 45;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    const size     = Math.random() * 3 + 1;
    const left     = Math.random() * 100;
    const delay    = Math.random() * 12;
    const duration = Math.random() * 10 + 8;

    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      bottom: ${Math.random() * 20}%;
      animation-delay: ${delay}s;
      animation-duration: ${duration}s;
      opacity: 0;
    `;
    container.appendChild(p);
  }

  // Pause animation when hero not visible
  if ('IntersectionObserver' in window) {
    const heroSection = document.getElementById('home');
    if (heroSection) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            const particles = container.querySelectorAll('.particle');
            particles.forEach(p => {
              p.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
            });
          });
        },
        { threshold: 0.1 }
      );
      observer.observe(heroSection);
    }
  }
}

/* ══════════════════════════════════════════
   4. SCROLL REVEAL
══════════════════════════════════════════ */
function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right'
  );

  if (!targets.length) return;

  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    targets.forEach(el => el.classList.add('revealed'));
    return;
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    targets.forEach(el => observer.observe(el));
  } else {
    // Fallback for older browsers
    targets.forEach(el => el.classList.add('revealed'));
  }
}

/* ══════════════════════════════════════════
   5. COUNTER ANIMATION
══════════════════════════════════════════ */
function initCounters() {
  const counters = document.querySelectorAll('.stat-num[data-target]');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target   = parseInt(el.getAttribute('data-target'), 10);
    const duration = 2000;
    const start    = performance.now();

    const update = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString('en-IN');
      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = target.toLocaleString('en-IN');
    };

    requestAnimationFrame(update);
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach(el => observer.observe(el));
  } else {
    counters.forEach(el => animateCounter(el));
  }
}

/* ══════════════════════════════════════════
   6. RESERVATION FORM (with honeypot + sessionStorage)
══════════════════════════════════════════ */
function initReservationForm() {
  const form       = document.getElementById('reservationForm');
  const successBox = document.getElementById('formSuccess');
  const submitBtn  = document.getElementById('submitBtn');
  if (!form) return;

  // Fields config
  const fields = [
    {
      id:        'resName',
      errorId:   'nameError',
      validate:  v => v.trim().length >= 3,
      message:   'Please enter your full name (min. 3 characters).',
    },
    {
      id:        'resEmail',
      errorId:   'emailError',
      validate:  v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message:   'Please enter a valid email address.',
    },
    {
      id:        'resPhone',
      errorId:   'phoneError',
      validate:  v => /^[+\d\s\-()]{8,15}$/.test(v.trim()),
      message:   'Please enter a valid phone number (8-15 digits).',
    },
    {
      id:        'resGuests',
      errorId:   'guestsError',
      validate:  v => v !== '',
      message:   'Please select number of guests.',
    },
    {
      id:        'resDate',
      errorId:   'dateError',
      validate:  v => {
        if (!v) return false;
        const selected = new Date(v + 'T00:00:00');
        const today    = new Date();
        today.setHours(0, 0, 0, 0);
        return selected >= today;
      },
      message:   'Please select a valid future date.',
    },
    {
      id:        'resTime',
      errorId:   'timeError',
      validate:  v => v !== '',
      message:   'Please select a preferred time.',
    },
  ];

  // --- Restore form data from sessionStorage ---
  restoreFormData();

  // --- Live validation on blur ---
  fields.forEach(({ id, errorId, validate, message }) => {
    const input = document.getElementById(id);
    const error = document.getElementById(errorId);
    if (!input || !error) return;

    input.addEventListener('blur', () => {
      if (input.value && !validate(input.value)) {
        showError(input, error, message);
      } else {
        clearError(input, error);
      }
    });

    input.addEventListener('input', () => {
      if (validate(input.value)) {
        clearError(input, error);
      }
      saveFormData();
    });

    input.addEventListener('change', saveFormData);
  });

  // --- Character counter for textarea ---
  const textarea  = document.getElementById('resRequest');
  const charCount = document.getElementById('charCount');
  if (textarea && charCount) {
    textarea.addEventListener('input', () => {
      const len = textarea.value.length;
      charCount.textContent = `${len}/500`;
      if (len > 450) charCount.style.color = '#E05050';
      else charCount.style.color = '';
      saveFormData();
    });
  }

  // --- Submit ---
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Honeypot check
    const honeypot = document.getElementById('honeypot');
    if (honeypot && honeypot.value) {
      // Silently reject — bot detected
      console.log('Spam submission blocked');
      return;
    }

    let isValid = true;

    fields.forEach(({ id, errorId, validate, message }) => {
      const input = document.getElementById(id);
      const error = document.getElementById(errorId);
      if (!input || !error) return;

      if (!validate(input.value)) {
        showError(input, error, message);
        isValid = false;
      } else {
        clearError(input, error);
      }
    });

    if (!isValid) {
      const firstError = form.querySelector('.error');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError.focus();
      }
      return;
    }

    // Simulate submit with loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Confirming…';

    // Track submission (analytics hook)
    trackEvent('reservation', 'submit', 'form_submitted');

    setTimeout(() => {
      form.style.display        = 'none';
      successBox.classList.add('active');
      successBox.style.display  = 'block';
      successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Clear saved form data
      clearFormData();
    }, 1500);
  });

  function showError(input, errorEl, message) {
    input.classList.add('error');
    errorEl.textContent = message;
  }

  function clearError(input, errorEl) {
    input.classList.remove('error');
    errorEl.textContent = '';
  }

  // --- SessionStorage helpers ---
  function saveFormData() {
    try {
      const data = {
        name:    document.getElementById('resName')?.value || '',
        email:   document.getElementById('resEmail')?.value || '',
        phone:   document.getElementById('resPhone')?.value || '',
        guests:  document.getElementById('resGuests')?.value || '',
        date:    document.getElementById('resDate')?.value || '',
        time:    document.getElementById('resTime')?.value || '',
        request: document.getElementById('resRequest')?.value || '',
      };
      sessionStorage.setItem('spiceRoyale_form', JSON.stringify(data));
    } catch (e) {
      // Storage full or unavailable — ignore
    }
  }

  function restoreFormData() {
    try {
      const saved = sessionStorage.getItem('spiceRoyale_form');
      if (!saved) return;
      const data = JSON.parse(saved);
      if (data.name)    document.getElementById('resName').value    = data.name;
      if (data.email)   document.getElementById('resEmail').value   = data.email;
      if (data.phone)   document.getElementById('resPhone').value   = data.phone;
      if (data.guests)  document.getElementById('resGuests').value  = data.guests;
      if (data.date)    document.getElementById('resDate').value    = data.date;
      if (data.time)    document.getElementById('resTime').value    = data.time;
      if (data.request) {
        document.getElementById('resRequest').value = data.request;
        const cc = document.getElementById('charCount');
        if (cc) cc.textContent = `${data.request.length}/500`;
      }
    } catch (e) {
      // Ignore parse errors
    }
  }

  function clearFormData() {
    try {
      sessionStorage.removeItem('spiceRoyale_form');
    } catch (e) {
      // Ignore
    }
  }
}

/* ══════════════════════════════════════════
   7. BACK TO TOP
══════════════════════════════════════════ */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  const toggleBtn = debounce(() => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });

  window.addEventListener('scroll', toggleBtn, { passive: true });

  btn.addEventListener('click', () => {
    // Fallback for browsers without smooth scroll
    if ('scrollBehavior' in document.documentElement.style) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo(0, 0);
    }
  });
}

/* ══════════════════════════════════════════
   8. FOOTER CLOCK
══════════════════════════════════════════ */
function initFooterClock() {
  const dateTimeEl = document.getElementById('footerDateTime');
  const yearEl     = document.getElementById('footerYear');

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function updateClock() {
    if (!dateTimeEl) return;
    const now = new Date();
    const options = {
      weekday: 'long',
      year:    'numeric',
      month:   'long',
      day:     'numeric',
      hour:    '2-digit',
      minute:  '2-digit',
      second:  '2-digit',
      hour12:  true,
      timeZone: 'Asia/Kolkata',
    };
    dateTimeEl.textContent = now.toLocaleString('en-IN', options) + ' IST';
  }

  updateClock();
  setInterval(updateClock, 1000);
}

/* ══════════════════════════════════════════
   9. OPEN / CLOSED STATUS
══════════════════════════════════════════ */
function initOpenStatus() {
  const badge    = document.getElementById('openNowBadge');
  const statusEl = document.getElementById('openStatus');
  if (!badge || !statusEl) return;

  function checkStatus() {
    const now   = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
    const day   = now.getDay(); // 0=Sun, 6=Sat
    const hours = now.getHours();
    const mins  = now.getMinutes();
    const time  = hours * 60 + mins;

    // Saturday/Sunday: 11:00 AM (660) – 11:30 PM (1410)
    // Mon-Fri: 12:00 PM (720) – 11:30 PM (1410)
    const isWeekend = (day === 0 || day === 6);
    const openTime  = isWeekend ? (11 * 60) : (12 * 60);
    const closeTime = 23 * 60 + 30; // 1410

    if (time >= openTime && time < closeTime) {
      badge.classList.remove('closed');
      const minsLeft = closeTime - time;
      if (minsLeft <= 60) {
        statusEl.textContent = `Closing in ${minsLeft} min`;
      } else {
        statusEl.textContent = 'Open Now';
      }
    } else {
      badge.classList.add('closed');
      if (time < openTime) {
        const minsUntilOpen = openTime - time;
        const h = Math.floor(minsUntilOpen / 60);
        const m = minsUntilOpen % 60;
        statusEl.textContent = h > 0
          ? `Opens in ${h}h ${m}m`
          : `Opens in ${m} min`;
      } else {
        const nextOpen = isWeekend ? '11:00 AM' : '12:00 PM';
        statusEl.textContent = `Opens at ${nextOpen}`;
      }
    }
  }

  checkStatus();
  setInterval(checkStatus, 60 * 1000);
}

/* ══════════════════════════════════════════
   10. MIN DATE FOR RESERVATION
══════════════════════════════════════════ */
function setMinDate() {
  const dateInput = document.getElementById('resDate');
  if (!dateInput) return;
  const today = new Date();
  const yyyy  = today.getFullYear();
  const mm    = String(today.getMonth() + 1).padStart(2, '0');
  const dd    = String(today.getDate()).padStart(2, '0');
  dateInput.setAttribute('min', `${yyyy}-${mm}-${dd}`);
}

/* ══════════════════════════════════════════
   11. IMAGE FALLBACK
══════════════════════════════════════════ */
function initImageFallback() {
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => {
      // Add a fallback background
      img.style.background = 'var(--dark-3)';
      img.style.minHeight  = '200px';
      img.style.display    = 'flex';
      img.style.alignItems = 'center';
      img.style.justifyContent = 'center';
      
      // Try to show a relevant icon
      const parent = img.closest('.menu-card-img, .about-img-main, .gallery-item');
      if (parent) {
        img.style.opacity = '0.3';
      }
    });
  });
}

/* ══════════════════════════════════════════
   12. ANALYTICS HOOK
══════════════════════════════════════════ */
function trackEvent(category, action, label) {
  // Google Analytics 4 / gtag hook
  if (typeof gtag === 'function') {
    gtag('event', action, {
      event_category: category,
      event_label: label,
    });
  }
  // Also dispatch custom event for other listeners
  window.dispatchEvent(new CustomEvent('spiceRoyale:track', {
    detail: { category, action, label },
  }));
}