(() => {
  const dialog = document.querySelector('#registration');
  const links = document.querySelectorAll('[data-register]');
  if (!dialog || !links.length) return;

  const fallback = dialog.querySelector('.direct');
  const url = new URL(fallback.href);
  const query = new URLSearchParams(location.search);
  for (const [name, value] of query) {
    if (name.startsWith('utm_')) url.searchParams.set(name, value);
  }
  fallback.href = url.href;
  const frame = dialog.querySelector('iframe');
  const sticky = document.querySelector('.sticky');
  const end = document.querySelector('#reg');
  const hero = document.querySelector('#hero-reg');

  function updateSticky() {
    const show = hero.getBoundingClientRect().bottom < 0 && end.getBoundingClientRect().top > window.innerHeight;
    sticky.classList.toggle('show', show && !dialog.open);
  }
  function openForm() {
    if (typeof dialog.showModal !== 'function') { location.assign(url.href); return; }
    if (!dialog.open) dialog.showModal();
    updateSticky();
    if (!frame.hasAttribute('src')) {
      const embed = new URL(url);
      embed.searchParams.set('ref', document.referrer);
      embed.searchParams.set('loc', location.href);
      frame.src = embed.href;
    }
  }
  for (const link of links) {
    link.href = url.href;
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      openForm();
    });
  }
  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow || event.origin !== url.origin) return;
    const height = Number(event.data?.height);
    if (Number.isFinite(height) && height > 0) frame.style.height = Math.ceil(height) + 'px';
  });
  dialog.querySelector('.exit').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', updateSticky);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(updateSticky);
    observer.observe(hero);
    observer.observe(end);
  }
  if (query.get('reg') === '1' || location.hash === '#reg') openForm();
})();
