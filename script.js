// ===== Mobile nav toggle =====
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
const navCta = document.querySelector('.nav__cta');

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navCta.classList.toggle('open', isOpen);
  navToggle.classList.toggle('active', isOpen);
  navToggle.setAttribute('aria-expanded', isOpen);
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navCta.classList.remove('open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// ===== Before / After reveal sliders =====
function initReveal(root) {
  const beforeWrap = root.querySelector('[data-before-wrap], #revealBeforeWrap');
  const line = root.querySelector('[data-line], #revealLine');
  const beforeImg = beforeWrap.querySelector('img');

  let dragging = false;

  function setPosition(percent) {
    percent = Math.max(2, Math.min(98, percent));
    beforeWrap.style.width = percent + '%';
    line.style.left = percent + '%';

    const rect = root.getBoundingClientRect();
    root.style.setProperty('--reveal-w', rect.width + 'px');
  }

  function moveFromEvent(e) {
    const rect = root.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const x = clientX - rect.left;
    const percent = (x / rect.width) * 100;
    setPosition(percent);
  }

  root.addEventListener('pointerdown', (e) => {
    dragging = true;
    moveFromEvent(e);
    root.setPointerCapture && root.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    moveFromEvent(e);
  });
  window.addEventListener('pointerup', () => { dragging = false; });

  // touch fallback
  root.addEventListener('touchstart', (e) => { dragging = true; moveFromEvent(e); }, {passive: true});
  root.addEventListener('touchmove', (e) => { if (dragging) moveFromEvent(e); }, {passive: true});
  root.addEventListener('touchend', () => { dragging = false; });

  // keyboard accessibility
  root.setAttribute('tabindex', '0');
  root.setAttribute('role', 'slider');
  root.setAttribute('aria-label', 'Before and after image comparison slider');
  root.addEventListener('keydown', (e) => {
    const current = parseFloat(beforeWrap.style.width) || 55;
    if (e.key === 'ArrowLeft') setPosition(current - 5);
    if (e.key === 'ArrowRight') setPosition(current + 5);
  });

  // initial state + resize correction
  const init = () => setPosition(parseFloat(beforeWrap.style.width) || 55);
  init();
  window.addEventListener('resize', init);
}

document.querySelectorAll('.reveal').forEach(initReveal);

// ===== Scroll-triggered reveal animations =====
const revealEls = document.querySelectorAll('.reveal-up');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealEls.forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 80 + 'ms';
  observer.observe(el);
});

// ===== Footer year =====
document.getElementById('year').textContent = new Date().getFullYear();

// ===== Autoplay video safeguard (muted, loop, never stops) =====
document.querySelectorAll('.video-card video').forEach(video => {
  video.muted = true;
  video.loop = true;
  video.playsInline = true;

  const tryPlay = () => video.play().catch(() => {});
  tryPlay();

  video.addEventListener('ended', tryPlay);
  video.addEventListener('pause', () => {
    // resume unless the user is dragging the seek bar deliberately
    tryPlay();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tryPlay();
  });
});
