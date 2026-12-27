(() => {
  const tools = document.querySelector('.masthead-tools');
  const dialog = document.createElement('dialog');
  if (!tools || !dialog.showModal) return;
  const canonical = document.querySelector('link[rel=canonical]').href;
  let url = canonical;
  const title = document.querySelector('meta[property="og:title"]').content;
  const key = new URL(url).pathname.split('/').filter(Boolean).pop() || 'home';
  const wide = new URL(document.querySelector('meta[property="og:image"]').content).pathname;
  const open = document.createElement('button');
  open.className = 'share-entry';
  open.type = 'button';
  open.title = '分享这一页';
  open.setAttribute('aria-label', open.title);
  open.setAttribute('aria-haspopup', 'dialog');
  open.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 15V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3"/></svg>`;
  tools.insertBefore(open, tools.querySelector('.night-entry'));
  dialog.id = 'share-page';
  dialog.setAttribute('aria-labelledby', 'share-heading');
  dialog.innerHTML = `<form method="dialog"><h2 id="share-heading">分享这一页</h2>
      <button autofocus aria-label="关闭分享">×</button></form>
    <div role="group" aria-label="封面尺寸">
      <button type="button" aria-pressed="true">竖版海报</button>
      <button type="button" aria-pressed="false">横版封面</button>
    </div>
    <img alt="">
    <div class="share-actions">
      <a download>保存图片 ↓</a>
      <button type="button">复制链接</button>
      <button type="button" hidden>系统分享</button>
    </div>
    <input aria-label="页面地址" readonly hidden>
    <p role="status"></p>`;
  document.body.append(dialog);
  const [portrait, landscape] = dialog.querySelectorAll('[aria-pressed]');
  const [copy, send] = dialog.querySelectorAll('.share-actions button');
  const img = dialog.querySelector('img');
  const download = dialog.querySelector('a');
  const fallback = dialog.querySelector('input');
  const status = dialog.querySelector('[role=status]');
  fallback.value = url;
  function ready() {
    download.hidden = false;
    status.textContent = '也可以长按图片保存，或复制本页链接。';
  }
  function display(vertical) {
    fallback.hidden = true;
    portrait.setAttribute('aria-pressed', String(vertical));
    landscape.setAttribute('aria-pressed', String(!vertical));
    img.alt = title + (vertical ? '竖版海报' : '横版封面');
    const src = vertical ? '/share/' + key + '-portrait.jpg' : wide;
    const ext = src.match(/\.[a-z0-9]+$/i)?.[0] || '.jpg';
    download.href = src;
    download.download = key + (vertical ? '-portrait' : '') + ext;
    if (img.getAttribute('src') === src && img.complete && img.naturalWidth > 0) {
      ready();
      return;
    }
    download.hidden = true;
    status.textContent = '正在加载图片…';
    img.src = src;
    if (img.complete && img.naturalWidth > 0) ready();
  }
  img.onload = ready;
  img.onerror = () => { status.textContent = '图片加载失败，可以先复制链接。'; };
  download.onclick = () => { status.textContent = '已请求下载。如未保存，请长按图片。'; };
  let pressedBackdrop = false;
  open.onclick = () => {
    const target = document.getElementById(location.hash.slice(1));
    url = key === 'products' && target?.matches('.work-card, .directory-group')
      ? canonical + location.hash : canonical;
    fallback.value = url;
    display(true);
    dialog.showModal();
  };
  dialog.addEventListener('close', () => open.focus({ preventScroll: true }));
  dialog.addEventListener('pointerdown', event => { pressedBackdrop = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (pressedBackdrop && event.target === dialog) dialog.close();
    pressedBackdrop = false;
  });
  portrait.onclick = () => display(true);
  landscape.onclick = () => display(false);
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = '链接已复制。';
    } catch {
      fallback.hidden = false;
      fallback.select();
      status.textContent = '请手动复制上面的地址。';
    }
  };
  send.hidden = !navigator.share;
  send.onclick = async () => {
    try {
      await navigator.share({ title, url });
    } catch (error) {
      if (error.name !== 'AbortError') status.textContent = '分享未完成，请复制链接。';
    }
  };
})();
