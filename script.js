document.getElementById('year').textContent = new Date().getFullYear();

// A quiet cursor accent; the native pointer remains available for precision.
(() => {
  const effectsAllowed = window.matchMedia(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
  );
  let cleanup;

  function configureCursor() {
    if (cleanup) cleanup();
    cleanup = null;
    if (!effectsAllowed.matches) return;

    const aura = document.createElement('div');
    aura.className = 'cursor-aura';
    aura.setAttribute('aria-hidden', 'true');
    const pulse = document.createElement('span');
    pulse.className = 'cursor-pulse';
    aura.append(pulse);
    document.body.append(aura);

    const listeners = new AbortController();
    const options = { signal: listeners.signal, passive: true };
    let frame = 0;
    let previousTime = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let visible = false;
    let ripple;

    function draw(time) {
      const elapsed = previousTime ? Math.min(time - previousTime, 64) : 16;
      previousTime = time;
      const ease = 1 - Math.exp(-elapsed / 55);
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      const settled = Math.abs(targetX - x) + Math.abs(targetY - y) < 0.1;
      if (settled) {
        x = targetX;
        y = targetY;
      }
      aura.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      frame = settled ? 0 : requestAnimationFrame(draw);
      if (settled) previousTime = 0;
    }

    function hide() {
      visible = false;
      aura.classList.remove('is-visible', 'is-interactive');
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
      if (ripple) ripple.cancel();
    }

    document.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') {
        hide();
        return;
      }
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        x = targetX;
        y = targetY;
        aura.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        visible = true;
        aura.classList.add('is-visible');
      }
      aura.classList.toggle('is-interactive', Boolean(
        event.target.closest('a[href], button:not(:disabled), input, textarea, select, summary')
      ));
      if (!frame) frame = requestAnimationFrame(draw);
    }, options);

    document.addEventListener('pointerdown', (event) => {
      if (!visible || event.pointerType !== 'mouse' || event.button !== 0) return;
      if (ripple) ripple.cancel();
      // Offset within the trailing halo so the ripple starts at the actual click.
      pulse.style.left = `${event.clientX - x}px`;
      pulse.style.top = `${event.clientY - y}px`;
      ripple = pulse.animate([
        { transform: 'translate(-50%, -50%) scale(.5)', opacity: 0.5 },
        { transform: 'translate(-50%, -50%) scale(2.4)', opacity: 0 }
      ], { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)' });
    }, options);

    document.documentElement.addEventListener('pointerleave', hide, options);
    window.addEventListener('blur', hide, options);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) hide();
    }, options);
    document.addEventListener('keydown', hide, options);

    cleanup = () => {
      hide();
      listeners.abort();
      aura.remove();
    };
  }

  effectsAllowed.addEventListener('change', configureCursor);
  configureCursor();
})();

const copyButton = document.querySelector('.copy-email');
const copyStatus = document.querySelector('.copy-status');
let statusTimeout;

copyButton.addEventListener('click', async () => {
  clearTimeout(statusTimeout);
  try {
    await navigator.clipboard.writeText('talhatak50@gmail.com');
    copyStatus.textContent = 'Email address copied.';
    copyButton.textContent = 'Copied!';
  } catch {
    copyStatus.textContent = 'Select and copy: talhatak50@gmail.com';
  }
  statusTimeout = setTimeout(() => {
    copyStatus.textContent = '';
    copyButton.textContent = 'Copy email';
  }, 4000);
});

const navLinks = [...document.querySelectorAll('nav a[href^="#"]')];
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const link = navLinks.find((item) => item.hash === `#${entry.target.id}`);
      if (!link) continue;
      if (entry.isIntersecting) {
        navLinks.forEach((item) => item.removeAttribute('aria-current'));
        link.setAttribute('aria-current', 'location');
      } else if (link.hasAttribute('aria-current')) {
        link.removeAttribute('aria-current');
      }
    }
  }, { rootMargin: '-10% 0px -55% 0px', threshold: 0 });
  navLinks.forEach((link) => {
    const section = document.querySelector(link.hash);
    if (section) sectionObserver.observe(section);
  });
}
