/* Quick-access floating menu. Builds its own markup; only active once the intro is done. */
(() => {
  const html = document.documentElement;
  const header = document.querySelector('.site-header');
  if (!header) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const LINKS = [['Project', '#project'], ['About', '#about'], ['People', '#people'], ['Start a conversation', '#conversation'], ['Blog', '/blog/']];
  const SOCIALS = [['GitHub', 'https://github.com/dhanushscience'], ['LinkedIn', 'https://www.linkedin.com/in/dhanushscience/'],
    ['YouTube', 'https://www.youtube.com/@dhanushscience'], ['Instagram', 'https://www.instagram.com/dhanushscience/']];

  const root = document.createElement('div');
  root.className = 'qmenu';
  root.innerHTML = `
    <button class="qmenu__btn" type="button" aria-expanded="false" aria-controls="qmenu-panel" aria-label="Open menu" tabindex="-1">
      <span class="qmenu__bar"></span><span class="qmenu__bar"></span>
    </button>
    <button class="qmenu__top" type="button" aria-label="Back to top"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 13V3M3 7l5-5 5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>Top</button>
    <div class="qmenu__panel" id="qmenu-panel" role="dialog" aria-modal="true" aria-label="Menu" hidden>
      <nav class="qmenu__nav" aria-label="Menu">${LINKS.map(([t, h], i) =>
        `<a href="${h}" style="--i:${i}">${t}</a>`).join('')}</nav>
      <div class="qmenu__foot">
        <ul class="qmenu__social">${SOCIALS.map(([t, h]) =>
          `<li><a href="${h}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>
        <a class="qmenu__legal" href="/legal/">Legal</a>
        <button class="qmenu__theme" type="button" aria-label="Switch theme"><svg class="qm-sun" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/></svg><svg class="qm-moon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.7 8.7 0 0 1 9.8 3.5a8.7 8.7 0 1 0 10.7 10.7z"/></svg></button>
      </div>
    </div>`;
  document.body.appendChild(root);
  const btn = root.querySelector('.qmenu__btn');
  const topBtn = root.querySelector('.qmenu__top');
  const panel = root.querySelector('.qmenu__panel');
  const themeBtn = root.querySelector('.qmenu__theme');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let open = false, headerOut = false, closeTimer;

  // pointer drift for the button group, -1..1 each axis (CSS scales it to px)
  const drift = (x, y) => { root.style.setProperty('--mx', x); root.style.setProperty('--my', y); };
  const ready = () => html.classList.contains('intro-done') || html.classList.contains('arrived') || !document.querySelector('.track');
  const sync = () => {
    const show = ready() && headerOut;
    root.classList.toggle('is-shown', show || open);
    btn.tabIndex = show || open ? 0 : -1;
    if (!show || open) drift(0, 0);
  };
  new IntersectionObserver(([e]) => { headerOut = !e.isIntersecting; sync(); }).observe(header);
  new MutationObserver(sync).observe(html, { attributes: true, attributeFilter: ['class'] });
  addEventListener('pointermove', e => {
    if (!fine.matches || reduce.matches || !root.classList.contains('is-shown') || open) return;
    drift(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
  });
  html.addEventListener('pointerleave', () => drift(0, 0));

  const others = () => [...document.body.children].filter(el => el !== root && !el.matches('script'));
  const focusables = () => [...root.querySelectorAll('a[href], button:not(.qmenu__top)')].filter(el => el.offsetParent !== null || el === btn);

  function setOpen(v, after) {
    open = v;
    clearTimeout(closeTimer);
    btn.setAttribute('aria-expanded', v);
    btn.setAttribute('aria-label', v ? 'Close menu' : 'Open menu');
    others().forEach(el => { el.inert = v; });
    if (window.dsScroll) (v ? dsScroll.stop() : dsScroll.start());
    else html.style.overflow = v ? 'hidden' : '';
    if (v) {
      panel.hidden = false;
      void panel.offsetWidth; // commit the closed state so the transition runs
      root.classList.add('is-open');
      panel.querySelector('a').focus({ preventScroll: true });
    } else {
      root.classList.remove('is-open');
      btn.focus({ preventScroll: true });
      closeTimer = setTimeout(() => { panel.hidden = true; after && after(); sync(); }, reduce.matches ? 0 : 380);
    }
    sync();
  }

  btn.addEventListener('click', () => setOpen(!open));
  topBtn.addEventListener('click', () => window.dsScroll ? dsScroll.to(0) : window.scrollTo({ top: 0, behavior: 'smooth' }));
  themeBtn.addEventListener('click', () => document.getElementById('theme-toggle')?.click());
  root.querySelector('.qmenu__nav').addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    const h = a.getAttribute('href');
    if (h[0] !== '#') return; // /blog/ navigates normally
    e.preventDefault();
    setOpen(false, () => window.dsScroll ? dsScroll.to(h) : document.querySelector(h)?.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth' }));
  });
  root.addEventListener('keydown', e => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
    if (e.key !== 'Tab') return;
    const f = focusables(), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // pause the logo shine while the tab is hidden
  const vis = () => html.classList.toggle('tab-hidden', document.hidden);
  document.addEventListener('visibilitychange', vis); vis();
})();
