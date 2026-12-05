for (const reader of document.querySelectorAll('.rd-lab')) {
  const manuscript = reader.querySelector('[data-rd-doc]');
  const before = manuscript.querySelector('[data-rd-layer="before"]');
  const after = manuscript.querySelector('[data-rd-layer="after"]');
  const modes = manuscript.querySelectorAll('[data-rd-mode]');
  const run = manuscript.querySelector('[data-rd-run]');
  const result = manuscript.querySelector('[data-rd-stat]');
  const log = reader.querySelector('[data-rd-log]');
  const findings = [...log.querySelectorAll('li')];
  const marks = [...before.querySelectorAll('mark')];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const countWords = node => (node.textContent.match(/[\p{L}\p{N}]+/gu) || []).length;
  const originalCount = countWords(before);
  const editedCount = countWords(after);
  const reduction = Math.round(100 * (originalCount - editedCount) / originalCount);
  let timers = [];

  log.removeAttribute('aria-live');
  result.setAttribute('role', 'status');
  result.setAttribute('aria-atomic', 'true');
  for (const icon of log.querySelectorAll('i')) icon.setAttribute('aria-hidden', 'true');

  function selectMode(mode) {
    manuscript.dataset.mode = mode;
    before.hidden = mode !== 'before';
    after.hidden = mode !== 'after';
    before.setAttribute('aria-hidden', String(before.hidden));
    after.setAttribute('aria-hidden', String(after.hidden));
    for (const button of modes) {
      const selected = button.dataset.rdMode === mode;
      button.classList.toggle('is-on', selected);
      button.setAttribute('aria-pressed', String(selected));
    }
  }

  function cancelRun() {
    timers.forEach(clearTimeout);
    timers = [];
    run.removeAttribute('aria-disabled');
  }

  function showResult() {
    cancelRun();
    selectMode('after');
    for (const mark of marks) mark.classList.add('is-hit');
    for (const finding of findings) finding.classList.add('is-on');
    for (const icon of log.querySelectorAll('i')) icon.textContent = '✓';
    result.textContent = `Слов: ${originalCount} → ${editedCount} · короче на ${reduction}%`;
    run.lastChild.textContent = ' Запустить ещё раз';
  }

  function startRun() {
    if (timers.length) return;
    selectMode('before');
    if (motion.matches) {
      showResult();
      return;
    }
    result.textContent = 'Отмечаем правки…';
    run.setAttribute('aria-disabled', 'true');
    for (const finding of findings) finding.classList.remove('is-on');
    for (const mark of marks) mark.classList.remove('is-hit');
    for (const icon of log.querySelectorAll('li:not(.is-final) i')) icon.textContent = '!';
    marks.forEach((mark, index) => {
      timers.push(setTimeout(() => {
        mark.classList.add('is-hit');
        findings[index]?.classList.add('is-on');
      }, 150 + 230 * index));
    });
    timers.push(setTimeout(showResult, 650 + 230 * marks.length));
  }

  selectMode('before');
  run.addEventListener('click', startRun);
  for (const button of modes) {
    button.addEventListener('click', () => {
      if (button.dataset.rdMode === 'after') {
        showResult();
      } else {
        const wasRunning = timers.length > 0;
        cancelRun();
        selectMode('before');
        if (wasRunning) result.textContent = '';
      }
    });
  }
  motion.addEventListener('change', () => {
    if (motion.matches && timers.length) showResult();
  });
}
