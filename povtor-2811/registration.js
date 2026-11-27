(() => {
  const dialog = document.getElementById('registration');
  const destination = new URL(dialog.querySelector('[data-widget-url]').href);
  const query = new URLSearchParams(location.search);
  for (const [name, value] of query) {
    if (name.startsWith('utm_')) destination.searchParams.set(name, value);
  }
  dialog.querySelector('[data-widget-url]').href = destination.href;
  const area = dialog.querySelector('.gc-registration');
  const scriptId = '7a135c4856f974647221095beb6fa847aacc6cf8';
  function openForm() {
    if (dialog.open) return;
    dialog.showModal();
    if (area.querySelector('iframe, script')) return;
    const loaded = new MutationObserver(() => {
      const frame = area.querySelector('iframe');
      if (frame) {
        frame.title = 'Регистрация на эфир Георгия Чистова';
        loaded.disconnect();
      }
    });
    loaded.observe(area, {childList:true, subtree:true});
    const embed = document.createElement('script');
    embed.id = scriptId;
    embed.src = 'https://getpublish.getcourse.ru/pl/lite/widget/script?id=1692174';
    embed.onload = () => {
      if (embed.isConnected) document.dispatchEvent(new Event('StartWidget' + scriptId));
    };
    embed.onerror = () => {
      embed.remove();
      loaded.disconnect();
    };
    area.append(embed);
  }
  for (const button of document.querySelectorAll('[data-open-registration]')) {
    button.href = destination.href;
    button.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
      event.preventDefault();
      openForm();
    });
  }
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  if (['#reg','#registration'].includes(location.hash) || query.get('reg') === '1') {
    if (typeof dialog.showModal === 'function') {
      if (document.readyState === 'complete') openForm();
      else window.addEventListener('DOMContentLoaded', openForm, {once:true});
    }
    else location.replace(destination.href);
  }
})();
