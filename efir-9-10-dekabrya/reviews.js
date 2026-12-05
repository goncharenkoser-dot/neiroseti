for (const carousel of document.querySelectorAll('[data-review-carousel]')) {
  const track = carousel.querySelector('.rzc-track');
  const cards = [...track.querySelectorAll('.rzc-card')];
  const previous = carousel.querySelector('.rzc-prev');
  const next = carousel.querySelector('.rzc-next');
  const status = carousel.querySelector('.rzc-status');
  const video = carousel.querySelector('video');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const tolerance = 3;
  let settleTimer;

  function positions() {
    const end = track.scrollWidth - track.clientWidth;
    const leftEdges = cards.map(card => card.offsetLeft - cards[0].offsetLeft);
    return [...leftEdges.filter(left => left < end - tolerance), end];
  }

  function navigate(action) {
    const stops = positions();
    const end = stops.at(-1);
    let target;
    switch (action) {
      case 'Home': target = 0; break;
      case 'End': target = end; break;
      case 'ArrowLeft': target = stops.filter(left => left < track.scrollLeft - tolerance).at(-1) ?? end; break;
      case 'ArrowRight': target = stops.find(left => left > track.scrollLeft + tolerance) ?? 0; break;
      default: return;
    }
    track.scrollTo({ left: target, behavior: motion.matches ? 'instant' : 'smooth' });
  }

  function updateStatus() {
    const frame = track.getBoundingClientRect();
    const visible = cards.filter(card => {
      const bounds = card.getBoundingClientRect();
      const overlap = Math.min(bounds.right, frame.right) - Math.max(bounds.left, frame.left);
      return overlap >= bounds.width / 2;
    });
    if (!visible.length) return;
    const start = cards.indexOf(visible[0]) + 1;
    const end = cards.indexOf(visible.at(-1)) + 1;
    const label = start === end ? `Отзыв ${start}` : `Отзывы ${start}–${end}`;
    const message = `${label} из ${cards.length}`;
    if (status.textContent !== message) status.textContent = message;
    if (video && !video.paused) {
      const bounds = video.getBoundingClientRect();
      if (bounds.right <= frame.left || bounds.left >= frame.right) video.pause();
    }
  }

  function onResize() {
    previous.hidden = next.hidden = track.scrollWidth <= track.clientWidth + tolerance;
    updateStatus();
  }

  previous.addEventListener('click', () => navigate('ArrowLeft'));
  next.addEventListener('click', () => navigate('ArrowRight'));
  track.setAttribute('role', 'group');
  track.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight Home End');
  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    navigate(event.key);
  });
  track.addEventListener('scroll', () => {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(updateStatus, 140);
  }, { passive: true });
  new ResizeObserver(onResize).observe(track);
  onResize();
}
