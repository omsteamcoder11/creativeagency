// ─── PASTE THIS ENTIRE BLOCK INTO: src/utils/animations.js ───────────────────

export function initAnimations() {
  const cleanupFns = [];

  // ── 1. Scroll fade-up reveal ──────────────────────────────────────────────
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  // ── 2. Staggered section children (data-stagger attribute) ────────────────
  // FIX: Use data-stagger instead of hard-coded selector list
  // FIX: Add stagger classes BEFORE observing, and use the same observer correctly
  const staggerItems = document.querySelectorAll('[data-stagger]');
  staggerItems.forEach((el, i) => {
    el.classList.add('fade-up');
    el.style.transitionDelay = `${(i % 6) * 0.1}s`;
    observer.observe(el);
  });

  // Observe remaining fade-up elements (non-stagger)
  document.querySelectorAll('.fade-up:not([data-stagger])').forEach(el => {
    observer.observe(el);
  });

  cleanupFns.push(() => observer.disconnect());

  // ── 3. FAQ Accordion (with keyboard accessibility) ────────────────────────
  // FIX: Added keydown support for Enter/Space + aria-expanded for screen readers
  const faqQuestions = document.querySelectorAll('.faq-question');

  faqQuestions.forEach(question => {
    // Set initial ARIA state
    question.setAttribute('aria-expanded', 'false');
    question.setAttribute('tabindex', '0');

    const handleToggle = () => {
      const item = question.parentElement;
      const isOpen = item.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-question')?.setAttribute('aria-expanded', 'false');
      });

      // Toggle clicked
      if (!isOpen) {
        item.classList.add('open');
        question.setAttribute('aria-expanded', 'true');
      }
    };

    const handleKeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleToggle();
      }
    };

    question.addEventListener('click', handleToggle);
    question.addEventListener('keydown', handleKeydown);

    cleanupFns.push(() => {
      question.removeEventListener('click', handleToggle);
      question.removeEventListener('keydown', handleKeydown);
    });
  });

  // ── 4. Animated stat counters ─────────────────────────────────────────────
  // FIX: Use data-suffix for flexible suffix support (e.g. '+', '%', 'yrs')
  // FIX: Added radix to parseInt
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10); // FIX: radix added
        const suffix = el.dataset.suffix ?? '+';        // FIX: configurable suffix

        if (isNaN(target)) {
          if (process.env.NODE_ENV === 'development') {
            console.warn('[animations] Missing or invalid data-target on:', el);
          }
          return;
        }

        let current = 0;
        const increment = Math.ceil(target / 60);

        const timer = setInterval(() => {
          current += increment;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          el.textContent = current + suffix;
        }, 30);

        statObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.stat-num[data-target]').forEach(el => {
    statObserver.observe(el);
  });

  cleanupFns.push(() => statObserver.disconnect());

  // ── 5. Cleanup function (for React/Vue/Svelte unmount) ────────────────────
  // FIX: Return cleanup so callers can disconnect observers & remove listeners
  return function cleanup() {
    cleanupFns.forEach(fn => fn());
  };
}