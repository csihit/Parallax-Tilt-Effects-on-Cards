(function tiltCards() {
  const supportsHover = window.matchMedia('(hover: hover)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX_TILT = 14;     // degrees
  const PERSPECTIVE = 900; // px
  const SCALE = 1.04;      // zoom on hover

  const map = (n, a, b, c, d) => ((n - a) * (d - c) / (b - a)) + c;

  function getRelativePos(e, el) {
    const rect = el.getBoundingClientRect();
    const clientX = (e.touches ? e.touches[0].clientX : e.clientX);
    const clientY = (e.touches ? e.touches[0].clientY : e.clientY);
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    return { x, y, w: rect.width, h: rect.height };
  }

  function applyTransforms(card, pos) {
    const { x, y, w, h } = pos;
    const px = map(x, 0, w, -1, 1);
    const py = map(y, 0, h, -1, 1);

    const rotY = px * MAX_TILT;
    const rotX = -py * MAX_TILT;

    card.style.transform = `perspective(${PERSPECTIVE}px) 
    rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${SCALE})`;

    const glare = card.querySelector('.glare');
    if (glare) {
      const gx = map(px, -1, 1, 0, 100);
      const gy = map(py, -1, 1, 0, 100);
      glare.style.background = `radial-gradient(220px 220px at ${gx}% ${gy}%, rgba(255,255,255,.28), rgba(255,255,255,0) 60%)`;
      glare.style.opacity = 1;
    }

    const bg = card.querySelector('.card-bg');
    if (bg) {
      const tx = map(px, -1, 1, 12, -12);
      const ty = map(py, -1, 1, 12, -12);
      bg.style.transform = `translate(${tx}px, ${ty}px) translateZ(-60px) scale(1.25)`;
    }
  }

  function resetCard(card) {
    card.style.transform = reduceMotion ? '' : `perspective(${PERSPECTIVE}px) rotateX(0deg) rotateY(0deg) scale(1)`;
    const glare = card.querySelector('.glare');
    if (glare) glare.style.background = '';
    const bg = card.querySelector('.card-bg');
    if (bg) bg.style.transform = 'translateZ(-60px) scale(1.2)';
  }

  document.querySelectorAll('.tilt-card').forEach(card => {
    card.style.transform = `perspective(${PERSPECTIVE}px)`;

    const onMove = (e) => {
      const pos = getRelativePos(e, card);
      applyTransforms(card, pos);
    };

    const onEnter = () => {
      if (!reduceMotion) card.style.transition = 'transform 120ms ease';
    };

    const onLeave = () => {
      card.style.transition = reduceMotion ? '' : 'transform 250ms ease';
      resetCard(card);
    };

    card.addEventListener('mouseenter', onEnter);
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);

    card.addEventListener('touchstart', (e) => { onEnter(); onMove(e); }, { passive: true });
    card.addEventListener('touchmove', (e) => onMove(e), { passive: true });
    card.addEventListener('touchend', onLeave);
    card.addEventListener('touchcancel', onLeave);

    card.addEventListener('focus', () => {
      if (!supportsHover) return;
      card.style.transform = `perspective(${PERSPECTIVE}px) scale(1.02)`;
    });
    card.addEventListener('blur', () => resetCard(card));
  });
})();