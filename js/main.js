(() => {
  'use strict';

  // Nav scroll
  const nav = document.getElementById('nav');
  let lastY = 0;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('is-scrolled', scrollY > 24);
    lastY = scrollY;
  }, { passive: true });

  // Mobile menu
  const burger = document.getElementById('burger');
  const mm = document.getElementById('mobileMenu');
  if (burger && mm) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('is-open');
      mm.classList.toggle('is-open');
      document.body.style.overflow = mm.classList.contains('is-open') ? 'hidden' : '';
    });
    mm.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.classList.remove('is-open');
      mm.classList.remove('is-open');
      document.body.style.overflow = '';
    }));
  }

  // Scroll reveal with stagger
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.06, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll(
    '.hero-text, .hero-media, .hero-proof, ' +
    '.story-col-img, .story-col-text, ' +
    '.fullquote blockquote, ' +
    '.menu-top, .mcard, ' +
    '.ingr-text, .ingr-img, ' +
    '.rev-header, .rev-featured, .rev-small, ' +
    '.besuch-info, .besuch-form-wrap'
  ).forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 6) * 90}ms`;
    obs.observe(el);
  });

  // Smooth anchor scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const t = document.querySelector(href);
      if (t) {
        e.preventDefault();
        const offset = nav.offsetHeight + 20;
        const y = t.getBoundingClientRect().top + scrollY - offset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });

  // Parallax-lite on hero images
  const heroMain = document.querySelector('.hero-img-main');
  const heroAccent = document.querySelector('.hero-img-accent');
  if (heroMain && window.innerWidth > 860) {
    window.addEventListener('scroll', () => {
      const s = scrollY * 0.08;
      heroMain.style.transform = `translateY(${s}px)`;
      if (heroAccent) heroAccent.style.transform = `translateY(${s * 1.4}px)`;
    }, { passive: true });
  }

  // Contact form (Netlify fallback for local dev)
  const form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', e => {
      if (!window.location.hostname.includes('netlify')) {
        e.preventDefault();
        const btn = form.querySelector('button');
        btn.textContent = '✓ Nachricht gesendet!';
        btn.style.background = '#2d8f85';
        form.reset();
        setTimeout(() => { btn.textContent = 'Nachricht senden'; btn.style.background = ''; }, 3000);
      }
    });
  }
})();
