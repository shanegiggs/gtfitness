/* GT-FITNESS — Earn it. */
gsap.registerPlugin(ScrollTrigger);

const mm = gsap.matchMedia();

/* ============================================================
   NAV — solid background after leaving the hero top
   ============================================================ */
const nav = document.getElementById('nav');
ScrollTrigger.create({
  start: 80,
  onUpdate: (self) => nav.classList.toggle('is-scrolled', self.scroll() > 80),
  onRefresh: (self) => nav.classList.toggle('is-scrolled', self.scroll() > 80),
});

/* ============================================================
   HERO — title punches in on load, video scrubs with scroll
   ============================================================ */
const heroVideo = document.getElementById('heroVideo');

// Buffer the whole clip as a blob so currentTime seeks are instant.
fetch(heroVideo.getAttribute('src'))
  .then((r) => (r.ok ? r.blob() : Promise.reject(new Error('hero video fetch failed'))))
  .then((blob) => {
    heroVideo.src = URL.createObjectURL(blob);
    heroVideo.load();
  })
  .catch(() => {}); // fall back to streaming src

// Entrance: industrial punch-in (only when landing near the top;
// on mid-page reloads just settle the final state instantly).
if (window.scrollY < window.innerHeight * 0.5) {
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .fromTo(
      '.hero__word',
      { yPercent: 110, scale: 1.35, opacity: 0, filter: 'blur(10px)' },
      { yPercent: 0, scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.9, stagger: 0.09, ease: 'expo.out' }
    )
    .fromTo('.hero__kicker', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.45')
    .fromTo('.hero__motto', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.3')
    .fromTo('.hero__actions', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.35');
} else {
  gsap.set('.hero__motto, .hero__actions', { opacity: 1 });
}

mm.add('(prefers-reduced-motion: no-preference)', () => {
  /* ---- Scroll-scrub the chalk cloud ---- */
  let scrubTarget = 0;

  const heroScrub = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: '+=280%',
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      onUpdate: (self) => {
        if (heroVideo.duration) {
          scrubTarget = self.progress * Math.max(heroVideo.duration - 0.08, 0);
        }
      },
    },
  });

  // Type reacts to the scrub: expands, drifts up, dissolves near the end.
  // Explicit fromTo values + immediateRender:false so recorded states never
  // depend on what the intro had (or hadn't) done at first render.
  heroScrub
    .fromTo('.hero__content', { yPercent: 0 }, { yPercent: -14, ease: 'none', duration: 0.62, immediateRender: false }, 0)
    .fromTo('.hero__hint', { opacity: 1 }, { opacity: 0, ease: 'none', duration: 0.1, immediateRender: false }, 0)
    .fromTo('.hero__actions', { opacity: 1, y: 0 }, { opacity: 0, y: -16, ease: 'none', duration: 0.18, immediateRender: false }, 0.42)
    .fromTo('.hero__kicker', { opacity: 1 }, { opacity: 0, ease: 'none', duration: 0.15, immediateRender: false }, 0.5)
    .fromTo('.hero__title', { scale: 1 }, { scale: 1.12, ease: 'none', duration: 0.38, immediateRender: false }, 0.62)
    .fromTo(['.hero__title', '.hero__motto'], { opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(6px)', ease: 'none', duration: 0.3, immediateRender: false }, 0.7);

  // Smooth the video head toward the scroll target every frame.
  // Skip issuing a new seek while one is in flight so slow decoders
  // don't build up a queue; convergence resumes on the next frame.
  const seekLerp = () => {
    if (!heroVideo.duration || heroVideo.readyState < 2 || heroVideo.seeking) return;
    const now = heroVideo.currentTime;
    const next = now + (scrubTarget - now) * 0.14;
    if (Math.abs(next - now) > 0.004) {
      heroVideo.currentTime = next;
    }
  };
  gsap.ticker.add(seekLerp);

  heroVideo.addEventListener('loadedmetadata', () => {
    heroVideo.pause();
    heroVideo.currentTime = 0.001;
  });

  /* ---- PHILOSOPHY — one line per scroll step ---- */
  const lines = gsap.utils.toArray('.phil-line');
  const philTl = gsap.timeline({
    scrollTrigger: {
      trigger: '.philosophy',
      start: 'top top',
      end: '+=260%',
      pin: true,
      scrub: 0.5,
      anticipatePin: 1,
    },
  });

  lines.forEach((line, i) => {
    const at = i * 3;
    philTl.fromTo(
      line,
      { opacity: 0, yPercent: 24, scale: 0.96, visibility: 'visible' },
      { opacity: 1, yPercent: 0, scale: 1, duration: 1, ease: 'power2.out' },
      at
    );
    if (i < lines.length - 1) {
      philTl.to(line, { opacity: 0, yPercent: -24, scale: 1.03, duration: 1, ease: 'power2.in' }, at + 2);
    } else {
      philTl.to(line, { scale: 1.04, duration: 1.6, ease: 'none' }, at + 1.2);
    }
  });

  /* ---- Section heads slide in ---- */
  gsap.utils.toArray('.section__head').forEach((head) => {
    gsap.from(head, {
      y: 60,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: head, start: 'top 82%' },
    });
  });

  /* ---- Cards rise in, batched ---- */
  gsap.set('.bento__card, .coach-card, .price-card', { y: 48, opacity: 0 });
  ScrollTrigger.batch('.bento__card, .coach-card, .price-card', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 0.85, stagger: 0.1, ease: 'power3.out', overwrite: true }),
  });

  return () => gsap.ticker.remove(seekLerp);
});

/* Reduced motion: show everything statically. */
mm.add('(prefers-reduced-motion: reduce)', () => {
  gsap.set('.hero__word, .hero__kicker, .hero__motto, .hero__actions', { clearProps: 'all', opacity: 1 });
});

/* ============================================================
   BENTO VIDEOS — play only while on screen
   ============================================================ */
const cardVideos = document.querySelectorAll('.bento__video');
const videoObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        target.play().catch(() => {});
      } else {
        target.pause();
      }
    });
  },
  { threshold: 0.15 }
);
cardVideos.forEach((v) => videoObserver.observe(v));
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) cardVideos.forEach((v) => v.play().catch(() => {}));
});

/* ============================================================
   RESULTS — stat counters
   ============================================================ */
gsap.utils.toArray('.stat__num').forEach((el) => {
  const target = parseInt(el.dataset.count, 10);
  const counter = { val: 0 };
  gsap.to(counter, {
    val: target,
    duration: 1.8,
    ease: 'power2.out',
    snap: { val: 1 },
    scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    onUpdate: () => { el.textContent = Math.round(counter.val); },
  });
});

/* ============================================================
   PROGRAMS — carousel dots on mobile
   ============================================================ */
const bento = document.getElementById('bentoGrid');
const dotsWrap = document.getElementById('bentoDots');
const cards = Array.from(bento.querySelectorAll('.bento__card'));

cards.forEach((_, i) => {
  const dot = document.createElement('span');
  if (i === 0) dot.classList.add('is-active');
  dotsWrap.appendChild(dot);
});
const dots = Array.from(dotsWrap.children);

const dotObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const idx = cards.indexOf(entry.target);
        dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
      }
    });
  },
  { root: bento, threshold: 0.6 }
);
cards.forEach((c) => dotObserver.observe(c));

/* ============================================================
   FOOTER — newsletter signup
   ============================================================ */
const form = document.getElementById('signupForm');
const msg = document.getElementById('signupMsg');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = document.getElementById('signupEmail');
  if (!email.value || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
    msg.textContent = 'That email needs more work. Try again.';
    msg.style.color = '#ff6b6b';
    return;
  }
  msg.style.color = '';
  msg.textContent = "You're in. First letter lands next month — earn it.";
  form.reset();
});

/* Recalculate trigger positions once media dimensions settle. */
window.addEventListener('load', () => ScrollTrigger.refresh());
