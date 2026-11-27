(() => {
const dialog = document.querySelector('#review-dialog');
const original = dialog.querySelector('.original');
const photo = document.querySelector('#review-full');
const links = document.querySelectorAll('.review-link');
let opener;

if (typeof dialog.showModal === 'function') {
  links.forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = link;
    photo.src = link.href;
    photo.alt = link.querySelector('img').alt;
    original.href = link.href;
    dialog.showModal();
  }));
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => opener?.focus({preventScroll:true}));
}

for (const carousel of document.querySelectorAll('[data-review-carousel]')) {
  const track = carousel.querySelector('.rzc-track');
  const cards = [...track.querySelectorAll('.rzc-card')];
  const previous = carousel.querySelector('.rzc-prev');
  const next = carousel.querySelector('.rzc-next');
  const status = carousel.querySelector('.rzc-status');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const getStart = card => card.offsetLeft - cards[0].offsetLeft;
  const getIndex = () => {
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 3) return cards.length - 1;
    return cards.reduce((best, card, index) => (
      Math.abs(getStart(card) - track.scrollLeft) < Math.abs(getStart(cards[best]) - track.scrollLeft) ? index : best
    ), 0);
  };
  const go = direction => {
    const atStart = track.scrollLeft < 3;
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 3;
    const pageEnd = track.scrollWidth - track.clientWidth;
    const starts = cards.map(getStart).filter(left => left < pageEnd - 3);
    starts.push(pageEnd);
    const left = direction > 0
      ? (atEnd ? 0 : starts.find(left => left > track.scrollLeft + 3))
      : (atStart ? pageEnd : starts.filter(left => left < track.scrollLeft - 3).at(-1));
    track.scrollTo({left, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
  };
  previous.hidden = false;
  next.hidden = false;
  previous.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));
  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    go(event.key === 'ArrowLeft' ? -1 : 1);
  });
  let scrollTimer;
  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      status.textContent = 'Отзыв ' + (getIndex() + 1) + ' из ' + cards.length;
      const video = carousel.querySelector('video');
      if (video && !video.paused) {
        const bounds = video.getBoundingClientRect();
        const frame = track.getBoundingClientRect();
        if (bounds.right < frame.left || bounds.left > frame.right) video.pause();
      }
    }, 160);
  }, {passive: true});
}

(() => {
  function init() {
    const reader = document.getElementById('reader');
    if (!reader || reader.dataset.readerReady) return;
    reader.dataset.readerReady = 'true';
    const doc = reader.querySelector('[data-rd-doc]');
    const before = doc.querySelector('[data-rd-layer="before"]');
    const after = doc.querySelector('[data-rd-layer="after"]');
    const changes = Array.from(before.querySelectorAll('mark'));
    const findings = Array.from(reader.querySelectorAll('[data-rd-log] li'));
    const modes = Array.from(doc.querySelectorAll('[data-rd-mode]'));
    const run = doc.querySelector('[data-rd-run]');
    const label = run.querySelector('[data-rd-label]');
    const stat = doc.querySelector('[data-rd-stat]');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const words = (el) => (el.textContent.match(/[A-Za-zА-Яа-яЁё0-9]+/g) || []).length;
    const originalWords = words(before);
    const editedWords = words(after);
    const saving = Math.round(100 * (1 - editedWords / originalWords));
    let automatic;
    let acted = false;
    let timers = [];

    function setMode(mode) {
      doc.dataset.mode = mode;
      before.setAttribute('aria-hidden', String(mode !== 'before'));
      after.setAttribute('aria-hidden', String(mode !== 'after'));
      modes.forEach((button) => {
        const selected = button.dataset.rdMode === mode;
        button.classList.toggle('is-on', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
    }
    function clear() {
      timers.forEach(clearTimeout);
      timers = [];
      if (automatic) automatic.disconnect();
      doc.classList.remove('is-scanning');
    }
    function findingsState(count, reviewed) {
      changes.forEach((mark, index) => mark.classList.toggle('is-hit', index < count));
      findings.forEach((row, index) => {
        row.classList.toggle('is-on', index < count || reviewed);
        row.classList.toggle('is-fixed', reviewed);
        row.querySelector('i').textContent = reviewed || row.classList.contains('is-final') ? '✓' : '!';
      });
    }
    function show(mode) {
      clear();
      setMode(mode);
      findingsState(changes.length, mode === 'after');
      run.disabled = false;
      run.classList.remove('is-hint');
      label.textContent = 'Запустить ещё раз';
      stat.replaceChildren('Слов: ');
      const counts = document.createElement('b');
      counts.textContent = originalWords + ' → ' + editedWords;
      const percentage = document.createElement('b');
      percentage.textContent = saving + '%';
      stat.append(counts, ' · короче на ', percentage);
    }
    function start() {
      if (run.disabled) return;
      acted = true;
      clear();
      setMode('before');
      run.classList.remove('is-hint');
      if (motion.matches) { show('after'); return; }
      findingsState(0, false);
      run.disabled = true;
      stat.textContent = 'Агент читает абзац…';
      doc.style.setProperty('--rd-scan-end', doc.querySelector('.rd-page').offsetHeight + 'px');
      void doc.offsetWidth;
      doc.classList.add('is-scanning');
      changes.forEach((mark, index) => {
        timers.push(setTimeout(() => findingsState(index + 1, false), 350 + 1700 * index / changes.length));
      });
      timers.push(setTimeout(() => show('after'), 2500));
    }

    run.addEventListener('click', start);
    modes.forEach((button) => button.addEventListener('click', () => {
      acted = true;
      show(button.dataset.rdMode);
    }));
    motion.addEventListener('change', () => {
      if (motion.matches && run.disabled) show('after');
    });
    stat.textContent = 'Слов в исходном тексте: ' + originalWords;
    run.classList.add('is-hint');
    if ('IntersectionObserver' in window && !motion.matches) {
      automatic = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || acted) return;
        automatic.disconnect();
        timers.push(setTimeout(() => { if (!acted) start(); }, 700));
      }, {threshold: 0.6});
      automatic.observe(doc);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();

})();
