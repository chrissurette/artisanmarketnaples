/* The Artisan Market of Naples — front-end behavior
   - staggered hero entrance
   - IntersectionObserver scroll reveals (slide in from left / right / below)
   - lazy images, lazy Google Maps embed
   - animated stat counters
   - admin-managed "current event" section
*/
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero entrance ---------- */
  // Anchor the choreography to the first PAINTED frame, not wall-clock timers.
  // On a cold cache the old load/900ms timers fired while render was still
  // blocked (fonts CSS), so the staggered entrance played invisibly and the
  // first visible frame "popped" fully-loaded. Double-rAF only resolves once
  // the browser is actually producing frames.
  const beginHero = () => {
    if (document.body.classList.contains('hero-in')) return;
    document.body.classList.add('hero-in');
    // Start the hero video one beat after the entrance begins, so the sign is
    // already flickering while the text settles in. (The old 2.2s delay guarded
    // against decoder spin-up freezing the choreography, but that stall was
    // root-caused to the blurred blobs — with those gradient-only, spin-up
    // measures ~100ms with no dropped frames on an iPhone.) The poster is
    // frame 0 of the loop, so the handoff is invisible whenever it lands.
    const v = document.querySelector('.hero__video');
    if (v && v.dataset.src) setTimeout(() => { v.src = v.dataset.src; }, 300);
  };
  const afterFirstPaint = (cb) => requestAnimationFrame(() => requestAnimationFrame(cb));
  // Wait for the REAL fonts before starting the entrance, so the font-swap
  // reflow can't freeze it mid-flight. document.fonts.ready alone is useless
  // here: with the fonts CSS loading async there are zero pending font loads
  // at script time, so it resolves instantly and the entrance starts too
  // early. Instead: wait for the fonts stylesheet to apply, then explicitly
  // load the faces we use — all capped so a fonts outage can't stall the page.
  const fontCss = document.querySelector('link[rel="stylesheet"][href*="fonts.googleapis"]');
  const fontCssReady = new Promise((resolve) => {
    if (!fontCss || fontCss.media === 'all') return resolve();
    fontCss.addEventListener('load', resolve, { once: true });
    fontCss.addEventListener('error', resolve, { once: true });
  });
  const fontsReady = fontCssReady.then(() => Promise.all([
    document.fonts.load('380 1rem "Fraunces"'),
    document.fonts.load('italic 380 1rem "Fraunces"'),
    document.fonts.load('400 1rem "Inter"'),
    document.fonts.load('600 1rem "Inter"'),
  ])).catch(() => {});
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1800))])
    .then(() => afterFirstPaint(beginHero));
  // absolute fallback — never leave the hero (or the boot curtain) stuck.
  // Paint-anchored like the main path: if first paint is still pending at
  // 2.5s the entrance must not start (and partially play out) invisibly.
  setTimeout(() => afterFirstPaint(beginHero), 2500);

  /* ---------- scroll reveals ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  revealEls.forEach((el) => {
    const delay = el.dataset.delay;
    if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);
  });

  if ('IntersectionObserver' in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target); // reveal once, stay in place
          }
        });
      },
      // threshold is a fraction of the ELEMENT — a high value stalls on blocks
      // taller than a phone screen (user scrolls into blank space waiting for
      // 18% to show). Fire as soon as a sliver clears the bottom edge instead.
      { threshold: 0.01, rootMargin: '0px 0px -8% 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* ---------- animated counters ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const runCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const dur = 1200;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reducedMotion) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          cio.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach((el) => (el.textContent = el.dataset.count));
  }

  /* ---------- lazy images (data-src) ---------- */
  const lazyImgs = document.querySelectorAll('img[data-src]');
  const loadImg = (img) => {
    img.src = img.dataset.src;
    img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
    img.addEventListener('error', () => img.remove(), { once: true }); // placeholder art stays
  };
  if ('IntersectionObserver' in window) {
    const lio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          loadImg(entry.target);
          lio.unobserve(entry.target);
        }
      });
    }, { rootMargin: '300px' });
    lazyImgs.forEach((img) => lio.observe(img));
  } else {
    lazyImgs.forEach(loadImg);
  }

  /* ---------- lazy Google Maps embed ---------- */
  const mapFrame = document.getElementById('mapFrame');
  if (mapFrame) {
    const injectMap = () => {
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.google.com/maps?q=8793+Tamiami+Trail+E,+Naples,+FL+34113&output=embed';
      iframe.title = 'Map to The Artisan Market of Naples — 8793 Tamiami Trail E';
      iframe.loading = 'lazy';
      iframe.referrerPolicy = 'no-referrer-when-downgrade';
      iframe.allowFullscreen = true;
      iframe.addEventListener('load', () => {
        const ph = mapFrame.querySelector('.visit__map-placeholder');
        if (ph) ph.remove();
      });
      mapFrame.appendChild(iframe);
    };
    if ('IntersectionObserver' in window) {
      const mio = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          injectMap();
          mio.disconnect();
        }
      }, { rootMargin: '400px' });
      mio.observe(mapFrame);
    } else {
      injectMap();
    }
  }

  /* ---------- nav ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 30);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  /* ---------- current event (admin-managed) ---------- */
  fetch('/api/current-event')
    .then((r) => r.json())
    .then((data) => {
      if (!data.exists) return;
      const section = document.getElementById('current');
      const img = document.getElementById('currentEventImg');
      const title = document.getElementById('currentEventTitle');
      const caption = document.getElementById('currentEventCaption');
      img.src = data.imageUrl;
      if (data.title) title.textContent = data.title;
      caption.textContent = data.caption || 'Happening now at The Artisan Market — come see what our makers are up to this week.';
      section.hidden = false;
    })
    .catch(() => { /* static hosting without the API — section stays hidden */ });

  /* ---------- footer year ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
