(() => {
  const dialog = document.querySelector('#registration');
  const links = document.querySelectorAll('[data-register]');
  if (!dialog || !links.length) return;

  const frame = dialog.querySelector('iframe');
  const url = new URL(links[0].href);
  const query = new URLSearchParams(location.search);
  for (const [key, value] of query) {
    if (key.startsWith('utm_')) url.searchParams.set(key, value);
  }
  const sticky = document.querySelector('.sticky');
  const end = document.querySelector('#reg');
  const hero = document.querySelector('#hero-reg');
  let trigger;
  let ready = frame.dataset.loaded === '1';
  let pending;
  let previousLabel;

  function updateSticky() {
    const show = hero.getBoundingClientRect().bottom < 0 && end.getBoundingClientRect().top > window.innerHeight;
    sticky.classList.toggle('show', show && !dialog.open);
  }
  function openForm(opener) {
    if (typeof dialog.showModal !== 'function') { location.assign(url.href); return; }
    if (!ready) {
      if (!pending) {
        pending = opener || hero;
        previousLabel = pending.textContent;
        pending.textContent = 'Открываем форму…';
        pending.setAttribute('aria-busy', 'true');
      }
      return;
    }
    trigger = opener || hero;
    if (!dialog.open) dialog.showModal();
    updateSticky();
  }
  function formLoaded() {
    ready = true;
    if (pending) {
      const opener = pending;
      pending = null;
      opener.textContent = previousLabel;
      opener.removeAttribute('aria-busy');
      openForm(opener);
    }
  }
  frame.addEventListener('load', formLoaded);
  for (const link of links) {
    link.href = url.href;
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openForm(link);
    });
  }
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.origin !== url.origin) return;
    const height = Number(event.data?.height);
    if (Number.isFinite(height) && height > 0) {
      frame.style.height = Math.ceil(height) + 'px';
      formLoaded();
    }
  });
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
