/* Main-page motion (DESIGN.md §4). Animates the hooks listed in private/BUILD-CONTRACT.md.
   Hidden start states live in /css/motion.css under html.has-motion, which is only added here,
   so with JS off or the CDN down everything stays visible and static. */
(() => {
  const html = document.documentElement;
  const { gsap, ScrollTrigger, SplitText } = window;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mobile = matchMedia('(max-width: 768px)').matches;  // shortcut: read once, a resize across 768 keeps the old distances until reload
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const hero = document.querySelector('.hero');
  const inHero = el => !!hero && hero.contains(el);
  const num = (el, attr) => parseFloat(el.getAttribute(attr)) || 0;
  // chrome visor rectangle per face photo, as fractions of the image: x, y, w, h (visorBox)
  const VISORS = { hero__portrait: [0.26, 0.29, 0.4, 0.12], about__profile: [0, 0.35, 0.6, 0.115], footer__portrait: [0.36, 0.395, 0.28, 0.125] };

  initLoops();  // pausing applies in every mode
  if (reduced) { initTypewriters(); return; }  // reduced motion = the static page (DESIGN.md §4); the heading still gets its caret
  if (!gsap || !ScrollTrigger) { html.classList.remove('has-motion'); return; }  // (set before first paint by the inline script)

  gsap.registerPlugin(ScrollTrigger, ...(SplitText ? [SplitText] : []));
  html.classList.add('has-motion');
  const rise = parseFloat(getComputedStyle(html).getPropertyValue('--rise')) || 24;
  const once = (trigger, onEnter, start = 'top 82%') => ScrollTrigger.create({ trigger, start, once: true, onEnter });
  // end state = the element's own CSS: drop the hidden state and the inline tween values
  const settle = (els, props) => { for (const el of [].concat(els)) { el.classList.add('is-in'); if (props) gsap.set(el, { clearProps: props }); } };
  const stagger = n => n > 1 ? Math.min(0.06, 0.3 / (n - 1)) : 0;

  initLenis();
  initMarquee();
  initReveals();
  initTypewriters();
  const shine = initShine();
  initParallax();
  initAboutSlide();
  initFan();
  initHero();
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  addEventListener('load', refresh);
  document.addEventListener('intro:done', refresh);  // the intro track collapsed: every position moved up

  // ---- smooth scroll: only on the home page (html.intro-done, set by the intro script once it has
  //      collapsed or was skipped) and not while window.dsScroll is locked (menu overlay) ----
  function initLenis() {
    if (!window.Lenis) return;
    const on = () => html.classList.contains('intro-done') && !window.dsScroll?.locked;
    const lenis = new Lenis({
      lerp: 0.1, wheelMultiplier: 1, anchors: true, syncTouch: false, autoRaf: false,
      // while off, Lenis must not preventDefault: the intro's own wheel/touch handling stays untouched
      virtualScroll: () => on(),
    });
    if (window.dsScroll) dsScroll.lenis = lenis;
    lenis.stop();
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => { if (on()) lenis.start(); else lenis.stop(); lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  // ---- manifesto marquee: each row drifts one set per --loop-slow (right row 1.2x slower), opposite
  //      ways; scroll velocity adds to the speed (scrolling up reverses it), then decays back to the
  //      slow loop ~0.8s after the scroll stops. Paused off-screen by initLoops (.is-paused). ----
  function initMarquee() {
    const band = document.querySelector('[data-marquee]');
    if (!band) return;
    const loop = parseFloat(getComputedStyle(html).getPropertyValue('--loop-slow')) || 40;  // seconds
    const rows = $$('.marquee__track', band).map(track => {
      const right = track.parentElement.dataset.dir === 'right';
      return { track, dir: right ? 1 : -1, dur: loop * (right ? 1.2 : 1), x: 0, w: 0 };
    });
    // one set = 25% of the track (four identical sets), so wrapping by it is seamless
    const measure = () => rows.forEach(r => { r.w = r.track.firstElementChild?.offsetWidth || 0; });
    measure();
    ScrollTrigger.addEventListener('refresh', measure);
    let vel = 0;  // px/s from ScrollTrigger; Lenis smooths the scroll, so it ramps instead of jumping
    ScrollTrigger.create({ trigger: band, start: 'top bottom', end: 'bottom top', onUpdate: s => { vel = s.getVelocity(); } });
    gsap.ticker.add((t, dt) => {
      vel *= Math.exp(-dt / 250);
      if (band.classList.contains('is-paused')) return;
      const k = 1 + gsap.utils.clamp(-12, 12, vel / 250);  // 1 = the normal loop
      for (const r of rows) {
        if (!r.w) continue;
        r.x = gsap.utils.wrap(-r.w, 0, r.x + r.dir * k * r.w / r.dur * dt / 1000);
        r.track.style.transform = `translate3d(${r.x}px, 0, 0)`;
      }
    });
  }

  // ---- scroll reveals, groups, line masks, draws (hero ones play in the entrance instead) ----
  function riseIn(els, extra = {}) {
    return gsap.fromTo(els, { opacity: 0, y: rise }, {
      opacity: 1, y: 0, duration: 0.6, ease: 'expo.out', stagger: stagger([].concat(els).length),
      onComplete: () => settle(els, 'opacity,transform'), ...extra,
    });
  }
  function draw(els, extra = {}) {
    return gsap.fromTo(els, { scaleX: 0 }, {
      scaleX: 1, duration: 0.9, ease: 'expo.out', stagger: 0.06, ...extra,
      onComplete: () => {
        settle(els, 'transform');
        for (const el of [].concat(els)) if (el.matches('[data-shimmer]')) el.classList.add('is-shimmering');
      },
    });
  }
  function initReveals() {
    for (const el of $$('[data-reveal]')) if (!inHero(el)) once(el, () => riseIn(el));
    for (const g of $$('[data-reveal-group]')) {
      const items = $$('[data-reveal-item]', g);
      if (items.length && !inHero(g)) once(g, () => riseIn(items));
    }
    for (const el of $$('[data-mask]')) if (!inHero(el)) once(el, () => wipe(el));
    for (const el of $$('[data-draw]')) if (!inHero(el)) once(el, () => draw(el, { delay: 0.2 }));
    // shimmer without a draw: start when seen
    for (const el of $$('[data-shimmer]:not([data-draw])')) once(el, () => el.classList.add('is-shimmering'));
  }

  // box wipe per title line (the markup's .mask spans): a block in the text colour covers the line
  // from the left, the text appears under it, the block leaves to the right
  function wipe(el) {
    const tl = gsap.timeline({ onComplete: () => settle(el) });
    $$('.mask', el).forEach((line, i) => {
      const box = document.createElement('span');
      box.className = 'wipe'; box.setAttribute('aria-hidden', 'true');
      line.append(box);
      tl.fromTo(box, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.45, ease: 'power4.inOut' }, i * 0.1)
        .call(() => line.classList.add('is-in'))
        .set(box, { transformOrigin: '100% 50%' })
        .to(box, { scaleX: 0, duration: 0.45, ease: 'power4.inOut', onComplete: () => box.remove() });
    });
    return tl;
  }

  // ---- typewriter: the real text stays in the DOM for screen readers; the typed copy is
  //      aria-hidden and every character already takes its space, so nothing shifts ----
  function initTypewriters() {
    for (const el of $$('[data-typewriter]').filter(el => !inHero(el))) {  // the hero tagline just rises (user request)
      const sr = document.createElement('span');
      sr.className = 'visually-hidden';
      sr.textContent = el.textContent.trim();
      const shown = document.createElement('span');
      shown.className = 'tw'; shown.setAttribute('aria-hidden', 'true');
      shown.append(...el.childNodes);
      const chars = [], walker = document.createTreeWalker(shown, NodeFilter.SHOW_TEXT), nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        const frag = document.createDocumentFragment();
        for (const part of node.data.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.append(part); continue; }
          const word = document.createElement('span');  // words stay whole so line breaks match the plain text
          word.className = 'tw-word';
          for (const ch of part) {
            const c = document.createElement('span');
            c.className = 'tw-char'; c.textContent = ch;
            word.append(c); chars.push(c);
          }
          frag.append(word);
        }
        node.replaceWith(frag);
      }
      el.append(sr, shown);
      if (reduced) { chars.at(-1)?.classList.add('caret'); continue; }  // no typing; caret stays solid
      el._typing = typeTimeline(chars, shown);
      // eventCallback replaces the timeline's onComplete, so mark it done here too (caret starts blinking)
      el._typed = new Promise(r => el._typing.eventCallback('onComplete', () => { shown.classList.add('done'); r(); }));
      once(el, () => el._typing.play());
    }
  }
  function typeTimeline(chars, shown) {
    const tl = gsap.timeline({ paused: true, onComplete: () => shown.classList.add('done') });
    let t = 0, prev;
    for (const c of chars) {
      const p = prev;
      tl.call(() => { p?.classList.remove('caret'); c.classList.add('on', 'caret'); }, null, t);
      t += 0.035 + (c.textContent === ',' ? 0.22 : 0);
      prev = c;
    }
    return tl;
  }

  // ---- scroll parallax (scrubbed, outside the hero) and mouse parallax (fine pointer, hero only,
  //      after its entrance: heroDepth) ----
  function parallax(el) {
    const v = num(el, 'data-parallax') * (mobile ? 0.5 : 1), section = el.closest('section, footer') || el.parentElement;
    // layers travel into their designed spot, reached once the whole section is in view (and at the
    // page end for the footer), so bottom-anchored images never open a gap
    gsap.fromTo(el, { y: -v }, {
      y: 0, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom bottom', scrub: 1 },
    });
  }
  function initParallax() {
    for (const el of $$('[data-parallax]')) if (!inHero(el) && !el.matches('.about__profile')) parallax(el);
  }
  // the About face slides in from fully off-screen left, scrubbed, landing as the band is mostly in view
  function initAboutSlide() {
    const img = document.querySelector('.about__profile');
    if (!img) return;
    const off = () => -(img.getBoundingClientRect().right - gsap.getProperty(img, 'x'));
    gsap.fromTo([img, img._shine].filter(Boolean), { x: off }, {
      x: 0, ease: 'none',
      scrollTrigger: { trigger: '.about__band', start: 'top bottom', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true },
    });
  }
  // no scroll parallax in the hero (the portrait sits on the formula line and the δS=0 belongs to the
  // same composition), only the mouse depth
  function heroDepth() {
    const portrait = hero.querySelector('.hero__portrait');
    if (portrait) shine(portrait);
    if (!fine || mobile) return;
    const layers = $$('[data-mouse]', hero).map(el => {
      const p = { x: 0, y: 0 }, a = num(el, 'data-mouse');
      // the portrait stands on the formula line: sideways depth only, so no gap ever opens under it
      const ay = el.classList.contains('hero__portrait') ? 0 : a;
      // the CSS `translate` property, so it adds to the scroll parallax on `transform`
      const apply = () => { el.style.translate = `${p.x}px ${p.y}px`; if (el._shine) el._shine.style.translate = el.style.translate; };
      const opts = { duration: 0.8, ease: 'power3.out', onUpdate: apply };
      return { a, ay, x: gsap.quickTo(p, 'x', opts), y: gsap.quickTo(p, 'y', opts) };
    });
    if (layers.length) addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth * 2 - 1, ny = e.clientY / innerHeight * 2 - 1;
      for (const l of layers) { l.x(nx * l.a); l.y(ny * l.ay); }
    }, { passive: true });
  }

  // ---- people: cards fan out from a centre stack after the heading has typed, then arc ----
  function initFan() {
    for (const fan of $$('[data-fan]')) {
      const cards = $$('[data-fan-card]', fan);
      const heading = fan.closest('section')?.querySelector('[data-typewriter]');
      once(fan, () => (heading?._typed || Promise.resolve()).then(() => {
        const box = fan.getBoundingClientRect(), cx = box.left + box.width / 2, cy = box.top + box.height / 2;
        const off = cards.map(c => { const r = c.getBoundingClientRect(); return [cx - (r.left + r.width / 2), cy - (r.top + r.height / 2)]; });
        gsap.timeline({ onComplete: () => settle(fan) })
          .set(cards, { '--fan-x': i => off[i][0] + 'px', '--fan-y': i => off[i][1] + 'px', '--fan-k': 0 })
          .to(cards, { opacity: 1, duration: 0.25, ease: 'power3.out' }, 0)
          .to(cards, { '--fan-x': '0px', '--fan-y': '0px', '--fan-k': 1, duration: 0.9, ease: 'expo.out', stagger: { each: 0.06, from: 'center' } }, 0.15)
          .set(cards, { clearProps: 'opacity' });
      }), 'center 70%');  // the whole fan is on screen, not just its top edge
      const k = mobile ? 0.5 : 1;
      // arc: outer cards rise more, ending at their designed spot (cards are clipped below)
      gsap.fromTo(cards, { '--arc': (i, c) => Math.abs(parseFloat(getComputedStyle(c).getPropertyValue('--lift')) || 0) * k + 'px' }, {
        '--arc': '0px', ease: 'none', scrollTrigger: { trigger: fan, start: 'top bottom', end: 'bottom bottom', scrub: 1 },
      });
    }
  }

  // ---- hero entrance: plays once, as the intro's light finishes growing (intro:arrived; the hero fades
  //      in with it) or at once on a skipped load at the top. One overlapping cascade, done in ~1.2s:
  //      portrait rise + δS slide (0), wordmark slot (0.08), tagline / buttons / strip (0.25, 80ms
  //      apart), strip lines + visor glint as the last beat. Any input on the home page jumps to the end. ----
  function initHero() {
    if (!hero) return;
    const word = hero.querySelector('.hero__wordmark');
    const portrait = hero.querySelector('.hero__portrait'), vertical = hero.querySelector('.hero__vertical');
    const special = [word, portrait, vertical].filter(Boolean);
    portrait?.decode?.().catch(() => {});  // decoded while still hidden, so its first frame on screen isn't a stall
    let played = false;
    const play = () => {
      if (played) return;
      played = true;
      // starts once the hero's first frame has been painted, so a slow first paint can't eat its start
      const tl = gsap.timeline({ paused: true });
      requestAnimationFrame(() => requestAnimationFrame(() => tl.paused() && tl.play()));
      if (portrait) tl.add(riseFromLine(portrait), 0).add(glint(portrait), 0.5);
      if (vertical) tl.add(slideDown(vertical), 0.06);
      if (word) tl.add(slot(word), 0.08);
      // everything else by step, overlapping the wordmark
      const steps = new Map();
      for (const el of $$('[data-hero-step]', hero)) {
        if (special.includes(el)) continue;
        const n = num(el, 'data-hero-step');
        steps.set(n, [...(steps.get(n) || []), el]);
      }
      const lines = $$('[data-draw]', hero);
      let t = 0.25;
      for (const [, els] of [...steps].sort((a, b) => a[0] - b[0])) {
        tl.add(riseIn(els), t);
        for (const el of lines) if (els.some(s => s.contains(el))) tl.add(draw(el, { duration: 0.7 }), t + 0.1);
        t += 0.08;
      }
      for (const el of lines) if (!el.closest('[data-hero-step]')) tl.add(draw(el, { duration: 0.7 }), t + 0.1);
      // interruptible: once on the home page, a click, a key or scrolling the page on (past a little
      // drift, e.g. trackpad inertia from the intro) finishes it at once
      const evs = ['scroll', 'pointerdown', 'keydown'];
      const skip = e => { if (html.classList.contains('intro-done') && (e.type !== 'scroll' || scrollY > innerHeight / 5)) tl.progress(1); };
      evs.forEach(e => addEventListener(e, skip, { passive: true }));
      tl.eventCallback('onComplete', () => {
        evs.forEach(e => removeEventListener(e, skip));
        heroDepth();  // mouse parallax only once everything has settled
      });
    };
    const still = () => {  // restored mid-page: no entrance, just the end state
      if (played) return;
      played = true;
      settle($$('[data-hero-step], [data-draw]', hero));
      for (const el of $$('[data-shimmer]', hero)) el.classList.add('is-shimmering');
      heroDepth();
    };
    for (const el of $$('[data-reveal], [data-reveal-item], [data-mask]', hero)) settle(el);  // not expected in the hero
    addEventListener('pagehide', () => { try { sessionStorage.setItem('ds-y', Math.round(scrollY)); } catch {} });
    if (document.querySelector('.track') && !(parseFloat(html.style.getPropertyValue('--arrive')) > 0)) {
      document.addEventListener('intro:arrived', play, { once: true });
      return;
    }
    // no intro on this load: play at the top at once, but not when the browser is about to restore a
    // mid-page position (reload / back-forward): the position saved on pagehide tells, without waiting for load
    const nav = performance.getEntriesByType('navigation')[0]?.type;
    let y = scrollY;
    if (/reload|back_forward/.test(nav) && history.scrollRestoration !== 'manual') try { y = Math.max(y, +sessionStorage.getItem('ds-y') || 0); } catch {}
    y < innerHeight / 2 ? play() : still();
  }

  // slot machine per letter: SplitText chars (h1 gets aria-label, the letters aria-hidden); each
  // letter cell keeps the landed letter's width and spins a strip of random letters; they land left
  // to right by 0.85s and the h1 goes back to plain text. The cell widths need Nebula: if it isn't
  // loaded yet the name just fades in as plain text (no blank wordmark). Same without SplitText.
  function slot(h1) {
    const tl = gsap.timeline().call(() => settle(h1), null, 0)
      .fromTo(h1, { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'power3.out', clearProps: 'opacity' }, 0);
   
    if (!SplitText || !document.fonts.check(`1em ${getComputedStyle(h1).fontFamily}`)) return tl;
    const split = SplitText.create(h1, { type: 'chars', charsClass: 'slot' });
    const cells = split.chars.filter(c => c.textContent.trim()), n = cells.length;
    const widths = cells.map(c => c.getBoundingClientRect().width);
    // all reels on one tween that only writes (a tween per letter reads styles back after each DOM write)
    const spin = gsap.parseEase('expo.out'), fade = gsap.parseEase('power2.in');
    const reels = cells.map((c, i) => {
      const d = 0.45 + 0.4 * i / Math.max(1, n - 1), k = Math.round(d * 16);  // same spin speed for every reel
      const strip = document.createElement('span');
      strip.className = 'slot__strip';
      for (let j = 0; j <= k; j++) {
        const s = document.createElement('span');
        s.textContent = j < k ? String.fromCharCode(65 + Math.floor(Math.random() * 26)) : c.textContent;
        strip.append(s);
      }
      c.style.width = widths[i] + 'px';
      c.style.setProperty('--reel-fade', '30%');  // soft top/bottom edges while it spins fast (mask in motion.css)
      c.replaceChildren(strip);
      return { c, strip, d, end: -100 * k / (k + 1) };
    });
    tl.to({}, { duration: reels.at(-1)?.d || 0, ease: 'none', onUpdate() {
      const t = this.time();
      for (const r of reels) {
        const q = Math.min(1, t / r.d);
        r.strip.style.transform = `translateY(${r.end * spin(q)}%)`;
        r.c.style.setProperty('--reel-fade', 30 * (1 - fade(q)) + '%');
      }
    } }, 0);
    return tl.call(() => split.revert());
  }

  // portrait rises from behind the formula strip's top line (its own bottom edge sits on that line):
  // the clip's bottom inset follows the downward offset, so nothing ever shows below the line. It
  // travels on a slight arc (x settles slower than y) and its scale keeps settling after the rise has
  // landed (follow-through); nothing overshoots the line.
  function riseFromLine(img) {
    return gsap.timeline({ onStart: () => settle(img), onComplete: () => gsap.set(img, { clearProps: 'transform,transformOrigin,clipPath' }) })
      .set(img, { y: 40, x: -16, scale: 1.05, transformOrigin: '50% 100%', clipPath: 'inset(100% 0% 38.1px 0%)' }, 0)
      .to(img, { y: 0, clipPath: 'inset(0% 0% 0px 0%)', duration: 0.55, ease: 'expo.out' }, 0)
      .to(img, { x: 0, duration: 0.7, ease: 'power2.out' }, 0)
      .to(img, { scale: 1, duration: 0.8, ease: 'power3.out' }, 0);
  }
  // the vertical δS=0 slides down into its spot on a slight arc, clipped at its final top edge
  function slideDown(el) {
    return gsap.timeline({ onStart: () => settle(el), onComplete: () => gsap.set(el, { clearProps: 'transform,clipPath' }) })
      .set(el, { y: -60, x: 12, clipPath: 'inset(60px 0px 100% 0px)' }, 0)
      .to(el, { y: 0, clipPath: 'inset(0px 0px 0% 0px)', duration: 0.6, ease: 'expo.out' }, 0)
      .to(el, { x: 0, duration: 0.7, ease: 'power2.out' }, 0);
  }
  // one light glint across the hero visor as the portrait lands (with the strip lines: the last beat)
  function glint(img) {
    const box = visorBox(img);
    box.classList.add('hero__glint');
    return gsap.timeline({ onComplete: () => box.remove() })
      .call(() => { img.after(box); box.place(); })
      .fromTo(box.firstChild, { xPercent: -100 }, { xPercent: 100 / 3, duration: 0.65, ease: 'power2.inOut' });
  }

  // ---- visor shine: a light band over the chrome visor of each face photo, masked by the photo's
  //      own alpha, screen-blended. One clock: the header logo's CSS animation (logo-shine) is the
  //      master; each visor runs the same CSS timing (visor-shine) and copies the master's startTime
  //      whenever it (re)starts, so they never drift. Off-screen visors and hidden tabs pause. ----
  function visorBox(img) {
    const [fx, fy, fw, fh] = VISORS[img.classList[0]];
    const box = document.createElement('span');
    box.className = 'shine'; box.setAttribute('aria-hidden', 'true');
    box.append(document.createElement('span'));
    box.place = () => {
      const cs = getComputedStyle(img), W = img.offsetWidth, H = img.offsetHeight;
      let w = W, h = H, ox = 0, oy = 0;  // the drawn image: object-fit cover crops it on mobile
      if (cs.objectFit === 'cover' && img.naturalWidth) {
        const k = Math.max(W / img.naturalWidth, H / img.naturalHeight), [px, py] = cs.objectPosition.split(' ').map(parseFloat);
        w = img.naturalWidth * k; h = img.naturalHeight * k; ox = (W - w) * px / 100; oy = (H - h) * py / 100;
      }
      const l = Math.max(0, ox + w * fx), t = Math.max(0, oy + h * fy);
      const r = Math.min(W, ox + w * (fx + fw)), b = Math.min(H, oy + h * (fy + fh));
      // photo alpha x soft top/bottom edges (mask-composite: intersect in motion.css)
      const mask = { image: `url("${img.currentSrc || img.src}"), linear-gradient(transparent, black 30%, black 70%, transparent)`,
        size: `${w}px ${h}px, 100% 100%`, position: `${ox - l}px ${oy - t}px, 0 0` };
      Object.assign(box.style, { left: img.offsetLeft + l + 'px', top: img.offsetTop + t + 'px',
        width: Math.max(0, r - l) + 'px', height: Math.max(0, b - t) + 'px', zIndex: cs.zIndex });
      for (const k in mask) box.style.setProperty('mask-' + k, mask[k]), box.style.setProperty('-webkit-mask-' + k, mask[k]);
    };
    return box;
  }
  function initShine() {
    const items = [];
    const sync = () => {
      const m = document.getAnimations().find(a => a.animationName === 'logo-shine');
      if (m?.pending) return m.ready.then(sync);  // the logo just (re)started: its startTime is not set yet
      for (const it of items) {
        if (document.hidden || !it.seen) it.anim.pause();
        // half a 6s cycle after the logo, so logo and visors alternate instead of flashing together (user request)
        else if (m?.startTime != null) it.anim.startTime = m.startTime + 3000;
        else it.anim.play();
      }
    };
    const io = new IntersectionObserver(entries => {
      for (const e of entries) items.find(it => it.img === e.target).seen = e.isIntersecting;
      sync();
    });
    const add = img => {
      if (!img || img._shine) return;
      const box = img._shine = visorBox(img);
      box.classList.add('is-loop');
      img.after(box); box.place();
      const anim = box.firstChild.getAnimations()[0];
      if (!anim) return;
      anim.pause();
      items.push({ img, anim, seen: false });
      io.observe(img);
      img.addEventListener('load', box.place);
    };
    add(document.querySelector('.about__profile'));
    add(document.querySelector('.footer__portrait'));
    document.addEventListener('visibilitychange', sync);
    ScrollTrigger.addEventListener('refresh', () => items.forEach(it => it.img._shine.place()));
    return add;
  }

  // ---- loops pause off-screen and in hidden tabs; under reduced motion they never run ----
  function initLoops() {
    const loops = $$('[data-loop], [data-marquee], [data-shimmer]');
    if (!loops.length) return;
    if (reduced) { loops.forEach(el => el.classList.add('is-paused')); return; }
    const seen = new Map();
    const update = () => loops.forEach(el => el.classList.toggle('is-paused', document.hidden || !seen.get(el)));
    const io = new IntersectionObserver(entries => { entries.forEach(e => seen.set(e.target, e.isIntersecting)); update(); });
    loops.forEach(el => io.observe(el));
    document.addEventListener('visibilitychange', update);
  }
})();
