(() => {
  const dialog = document.getElementById('registration');
  const destination = new URL(dialog.querySelector('[data-widget-url]').href);
  const query = new URLSearchParams(location.search);
  for (const [name, value] of query) {
    if (name.startsWith('utm_')) destination.searchParams.set(name, value);
  }
  dialog.querySelector('[data-widget-url]').href = destination.href;
  const inlineFrame = document.getElementById('inline-widget');
  const dialogFrame = dialog.querySelector('iframe');
  const widgetUrl = new URL(destination);
  widgetUrl.search = location.search;
  widgetUrl.searchParams.set('id', destination.searchParams.get('id'));
  widgetUrl.searchParams.set('ref', document.referrer);
  widgetUrl.searchParams.set('loc', location.href);
  const widgetKey = '7a135c4856f974647221095beb6fa847aacc6cf8';

  window.addEventListener('message', event => {
    const data = event.data;
    if (event.origin !== widgetUrl.origin || data?.uniqName !== widgetKey) return;
    const frame = [inlineFrame, dialogFrame].find(frame => frame.contentWindow === event.source);
    const height = Number(data.height);
    if (frame && Number.isFinite(height) && height > 0) {
      frame.style.height = Math.ceil(height) + 'px';
    }
  });
  document.querySelector('[data-inline-form-url]').href = destination.href;
  inlineFrame.src = widgetUrl.href;

  function openForm() {
    if (dialog.open) return;
    dialog.showModal();
    if (!dialogFrame.hasAttribute('src')) dialogFrame.src = widgetUrl.href;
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
