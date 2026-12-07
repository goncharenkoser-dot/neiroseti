(() => {
  const dialog = document.querySelector('#registration');
  const links = document.querySelectorAll('[data-register]');
  if (!dialog || !links.length) return;

  const form = dialog.querySelector('form');
  form.elements.namedItem('__gc__internal__form__helper').value = location.href;
  form.elements.namedItem('__gc__internal__form__helper_ref').value = document.referrer;
  const url = new URL(links[0].href);
  const query = new URLSearchParams(location.search);
  for (const [key, value] of query) {
    if (key.startsWith('utm_')) url.searchParams.set(key, value);
  }
  const sticky = document.querySelector('.sticky');
  const end = document.querySelector('#reg');
  const hero = document.querySelector('#hero-reg');
  let trigger;
  function updateSticky() {
    const show = hero.getBoundingClientRect().bottom < 0 && end.getBoundingClientRect().top > window.innerHeight;
    sticky.classList.toggle('show', show && !dialog.open);
  }
  function openForm(opener) {
    if (typeof dialog.showModal !== 'function') { location.assign(url.href); return; }
    trigger = opener || hero;
    if (!dialog.open) dialog.showModal();
    updateSticky();
  }
  for (const link of links) {
    link.href = url.href;
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openForm(link);
    });
  }
  dialog.querySelector('.exit').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    updateSticky();
    const target = trigger?.getClientRects().length ? trigger : hero;
    target.focus({preventScroll: true});
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(updateSticky);
    observer.observe(hero);
    observer.observe(end);
  }
  if (query.get('reg') === '1' || location.hash === '#reg') openForm();
})();
