/* =====================================================
   DEEP KAUR PORTFOLIO — script.js
   ===================================================== */

(function () {
  'use strict';

  // ── NAVBAR ──
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('nav-hamburger');
  const navLinks = document.getElementById('nav-links');
  const allNavLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    highlightNav();
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
  });

  // Close mobile nav on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
    });
  });

  // Active nav highlight
  const sections = document.querySelectorAll('section[id]');
  function highlightNav() {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.id;
    });
    allNavLinks.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }

  // ── INTERSECTION OBSERVER for animations ──
  const observerOpts = { threshold: 0.12, rootMargin: '0px 0px -60px 0px' };

  function observe(selector, visibleClass = 'visible') {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add(visibleClass);
        }
      });
    }, observerOpts);
    document.querySelectorAll(selector).forEach(el => io.observe(el));
  }

  // About photo
  observe('#about-photo-wrap');

  // Mission/Vision cards
  document.querySelectorAll('.mv-card').forEach((card, i) => {
    card.style.setProperty('--flip-delay', (i * 0.2) + 's');
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, observerOpts);
    io.observe(card);
  });

  // Work experience cards
  observe('.exp-card');
  // Stagger bullet items within each visible card
  const expObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const items = e.target.querySelectorAll('.exp-item');
        items.forEach((item, i) => {
          item.style.transitionDelay = (0.15 + i * 0.12) + 's';
        });
      }
    });
  }, observerOpts);
  document.querySelectorAll('.exp-card').forEach(c => expObserver.observe(c));

  // Education cards
  observe('.edu-card');

  // Project cards
  const projectObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        // Start gallery auto-advance for fair share
        const gallery = e.target.querySelector('.project-gallery');
        if (gallery) initGallery(gallery);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.project-card').forEach(c => projectObserver.observe(c));

  // Skills
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        // Animate skill bars
        e.target.querySelectorAll('.skill-bar').forEach(bar => {
          const pct = bar.dataset.pct;
          bar.style.width = pct + '%';
        });
        // Count up percentages
        e.target.querySelectorAll('.skill-pct').forEach(pct => {
          countUp(pct, parseInt(pct.dataset.target), 1200);
        });
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.skill-category-card').forEach(c => {
    skillObserver.observe(c);
  });

  // Certifications
  observe('.cert-card');

  // Contact panels
  observe('.contact-form-panel');
  observe('.contact-info-panel');

  // ── SKILL BAR COUNTER ──
  function countUp(el, target, duration) {
    let start = 0;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      el.textContent = Math.round(eased * target) + '%';
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ── IMAGE GALLERY ──
  const galleries = {};

  function initGallery(container) {
    const galleryId = container.id;
    if (galleries[galleryId]) return; // already init

    const track = container.querySelector('.gallery-track');
    const dots = container.querySelectorAll('.gallery-dot');
    const prevBtn = container.querySelector('.gallery-prev');
    const nextBtn = container.querySelector('.gallery-next');
    const imgCount = container.querySelectorAll('.gallery-img').length;

    if (!track || imgCount < 2) return;

    let current = 0;
    let autoTimer;

    function goTo(idx) {
      current = (idx + imgCount) % imgCount;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    function startAuto() {
      stopAuto();
      autoTimer = setInterval(() => goTo(current + 1), 3500);
    }
    function stopAuto() { clearInterval(autoTimer); }

    dots.forEach(dot => {
      dot.addEventListener('click', () => {
        goTo(parseInt(dot.dataset.idx));
        stopAuto(); startAuto();
      });
    });
    if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); stopAuto(); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); stopAuto(); startAuto(); });

    container.addEventListener('mouseenter', stopAuto);
    container.addEventListener('mouseleave', startAuto);

    // Touch support
    let touchStartX = 0;
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 40) goTo(current + (diff > 0 ? 1 : -1));
    });

    galleries[galleryId] = true;
    startAuto();
  }

  // ── CERTIFICATE MODAL ──
  const modal = document.getElementById('cert-modal');
  const modalImg = document.getElementById('cert-modal-img');
  const modalClose = document.getElementById('cert-modal-close');
  const modalBackdrop = document.getElementById('cert-modal-backdrop');

  document.querySelectorAll('.cert-card').forEach(card => {
    card.addEventListener('click', () => {
      const img = card.querySelector('.cert-img');
      if (img) {
        modalImg.src = img.src;
        modalImg.alt = img.alt;
        modal.removeAttribute('hidden');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  function closeModal() {
    modal.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  // ── CERT CARD TILT ──
  document.querySelectorAll('.cert-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.querySelector('.cert-card-inner').style.transform =
        `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.querySelector('.cert-card-inner').style.transform = '';
    });
  });

  // ── CONTACT FORM ──
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('input-name').value.trim();
      const email = document.getElementById('input-email').value.trim();
      const subject = document.getElementById('input-subject').value.trim();
      const message = document.getElementById('input-message').value.trim();

      if (!name || !email || !subject || !message) {
        showToast('Please fill in all fields.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Please enter a valid email address.');
        return;
      }

      // Open mailto
      const mailto = `mailto:deepk7148@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;
      window.open(mailto);
      form.reset();
      showToast('Opening your email client... 🚀');
    });
  }

  // ── TOAST ──
  function showToast(msg, duration = 3500) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.removeAttribute('hidden');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.setAttribute('hidden', ''), duration);
  }

  // ── SMOOTH SCROLL OFFSET for fixed navbar ──
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ── ABOUT WORK BTNS STAGGER ──
  const workBtns = document.querySelectorAll('.work-btn');
  const workBtnObserver = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        workBtns.forEach((btn, i) => {
          btn.style.opacity = '0';
          btn.style.transform = 'translateY(20px)';
          btn.style.transition = `opacity 0.4s ${0.1 + i * 0.08}s ease, transform 0.4s ${0.1 + i * 0.08}s ease`;
          requestAnimationFrame(() => {
            btn.style.opacity = '1';
            btn.style.transform = 'translateY(0)';
          });
        });
        workBtnObserver.disconnect();
      }
    });
  }, { threshold: 0.3 });
  const workBtnContainer = document.getElementById('about-work-btns');
  if (workBtnContainer) workBtnObserver.observe(workBtnContainer);

})();
