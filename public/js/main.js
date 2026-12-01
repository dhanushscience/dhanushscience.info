/* Main page interactions. Vanilla JS, loaded with defer. Every feature no-ops if its markup is missing. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var darkQuery = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');

  function storageGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* private mode: ignore */ }
  }

  /* 1. Theme toggle */
  var toggle = document.getElementById('theme-toggle');
  var wipeRun = 0;

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    labelToggle(theme);
  }

  function labelToggle(theme) {
    if (!toggle) return;
    var dark = theme === 'dark';
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  }

  if (toggle) {
    applyTheme(root.getAttribute('data-theme') || (darkQuery && darkQuery.matches ? 'dark' : 'light'));
    toggle.addEventListener('click', function () {
      // the button state, not data-theme: that one only changes once the wipe has taken its first snapshot
      var next = toggle.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
      storageSet('ds-theme', next);
      if (!document.startViewTransition || (reduceMotion && reduceMotion.matches)) { applyTheme(next); return; }
      labelToggle(next);  // at once: the intro's own toggle copies the label right after this click
      root.classList.add('theme-wipe');
      var run = ++wipeRun;  // a second click skips the first wipe: only the last one cleans up
      var done = function () { if (run === wipeRun) root.classList.remove('theme-wipe'); };
      var wipe = document.startViewTransition(function () { root.setAttribute('data-theme', next); });
      wipe.ready.catch(function () {});  // a skipped wipe rejects `ready`; the theme still changes
      wipe.finished.then(done, done);
    });
  }

  // Follow system changes only while the user has not chosen a theme.
  if (darkQuery) {
    var onSystemChange = function (e) {
      if (storageGet('ds-theme')) return;
      applyTheme(e.matches ? 'dark' : 'light');
    };
    if (darkQuery.addEventListener) darkQuery.addEventListener('change', onSystemChange);
    else if (darkQuery.addListener) darkQuery.addListener(onSystemChange);
  }

  // Enable colour transitions only after the initial paint.
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { root.classList.add('theme-ready'); });
  });

  /* Reading progress: the iridescent line along the top follows the scroll position */
  var bar = document.createElement('div');
  bar.className = 'scroll-progress iridescent';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  function progress() {
    var max = root.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0) + ')';
  }
  window.addEventListener('scroll', progress, { passive: true });
  window.addEventListener('resize', progress);
  // page height changes without a scroll too (images, fonts, the intro collapsing)
  if (window.ResizeObserver) new ResizeObserver(progress).observe(document.body);
  progress();

  /* 2. Role chips -> question set */
  var SUBJECTS = {
    investor: 'Question from an investor',
    founder: 'Question from a founder',
    student: 'Question from a student',
    curious: 'Hey Dhanush'
  };
  var QUESTIONS = {
    investor: [
      'Who buys OASIS first, and why now for voice-first computing?',
      'What would you do with the next 12 months and the right backing?',
      'Which of your projects has the biggest market, in your view?',
      "If money weren't a constraint, what would you build?"
    ],
    founder: [
      'What problem would you build a company around today?',
      'How do you decide what to build next when everything looks interesting?',
      'Would you build hardware like OASIS with a small team, and what would you need?',
      "What's the hardest technical call you've made on a project so far?"
    ],
    student: [
      'How did you teach yourself hardware, firmware and software at the same time?',
      'Which project should I try first if I want to learn by building?',
      'How do you pick a project that\'s hard enough but still finishable?',
      'What habits or resources made the biggest difference for you?'
    ],
    curious: [
      'What are you working on right now?',
      'Which project are you proudest of, and why?',
      'What does δS=0 mean to you day to day?',
      'Where do your project ideas come from?'
    ]
  };
  var EMAIL = 'dhanushscience@proton.me';

  var questions = document.querySelector('[data-questions]');
  var chips = document.querySelectorAll('.roles .chip[data-role]');

  function renderQuestions(role) {
    if (!questions || !QUESTIONS[role]) return;
    var links = questions.querySelectorAll('a.question');
    for (var i = 0; i < links.length && i < QUESTIONS[role].length; i++) {
      var q = QUESTIONS[role][i];
      var text = links[i].querySelector('.question__text');
      if (text) text.textContent = q;
      links[i].href = 'mailto:' + EMAIL +
        '?subject=' + encodeURIComponent(SUBJECTS[role]) +
        '&body=' + encodeURIComponent(q + '\n\n');
    }
  }

  function selectRole(role) {
    for (var i = 0; i < chips.length; i++) {
      chips[i].setAttribute('aria-pressed', String(chips[i].getAttribute('data-role') === role));
    }
    if (!questions) return;
    if (reduceMotion && reduceMotion.matches) {
      renderQuestions(role);
      return;
    }
    questions.classList.add('is-out');
    setTimeout(function () {
      renderQuestions(role);
      questions.classList.remove('is-out');
    }, 120);
  }

  for (var c = 0; c < chips.length; c++) {
    chips[c].addEventListener('click', function (e) {
      selectRole(e.currentTarget.getAttribute('data-role'));
    });
  }

  /* 3. Demo dialog */
  var dialog = document.getElementById('demo-dialog');
  var frame = dialog && dialog.querySelector('.demo-dialog__frame');
  var closeBtn = dialog && dialog.querySelector('.demo-dialog__close');
  var opener = null;

  function openDemo(btn) {
    if (!dialog || !frame || typeof dialog.showModal !== 'function') return;
    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/INGq1PckhZ8?autoplay=1&rel=0';
    iframe.title = 'Project OASIS demo';
    iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
    iframe.setAttribute('allowfullscreen', '');
    frame.textContent = '';
    frame.appendChild(iframe);
    opener = btn;
    dialog.showModal();
  }

  var demoButtons = document.querySelectorAll('[data-demo]');
  for (var d = 0; d < demoButtons.length; d++) {
    demoButtons[d].addEventListener('click', function (e) {
      openDemo(e.currentTarget);
    });
  }

  if (dialog) {
    if (closeBtn) closeBtn.addEventListener('click', function () { dialog.close(); });
    // A click on the backdrop lands on the dialog itself, not on its content.
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', function () {
      if (frame) frame.textContent = ''; // stops the video
      if (opener && opener.focus) opener.focus();
      opener = null;
    });
  }
})();

// Logbook teaser (home page): four cards from /logbook.json (built from the blog posts, so the CMS drives them).
// "Coming soon" cards have no url and are not links. If the file cannot be read, the heading and "[ Read more ]" remain.
(async () => {
  const box = document.querySelector('[data-logbook]');
  if (!box) return;
  try {
    const res = await fetch('/logbook.json');
    if (!res.ok) return;
    const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text || '' });
    box.append(...(await res.json()).map(post => {
      const card = el(post.url ? 'a' : 'article', post.url ? 'post' : 'post post--soon');
      if (post.url) { card.href = post.url; card.dataset.cursor = 'Read'; }
      const pic = (src, cls) => {
        const img = Object.assign(el('img', cls), { alt: '', width: 1600, height: 1000, loading: 'lazy', decoding: 'async' });
        img.src = src;
        return img;
      };
      card.append(...(post.dark ? [pic(post.image, 'only-light'), pic(post.dark, 'only-dark')] : [pic(post.image, '')]));
      const date = post.date ? new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : 'Coming soon...!';
      const body = el('div', 'post__body');
      body.append(el('span', 'post__date', date), el('h3', 'post__title', post.title), el('p', 'post__text', post.description));
      if (post.url) body.append(el('span', 'post__more', 'Read the post →'));
      card.append(body);
      return card;
    }));
    window.ScrollTrigger?.refresh(); // the page grew: re-measure scroll animations below
  } catch (e) { /* keep the static heading and link */ }
})();
