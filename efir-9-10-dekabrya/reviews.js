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
