(() => {
  const open = document.querySelector('.masthead-tools .share-entry');
  const dialog = document.createElement('dialog');
  const canonical = document.querySelector('link[rel=canonical]')?.href;
  const cover = document.querySelector('meta[property="og:image"]')?.content;
  if (!open || !dialog.showModal || !canonical || !cover) return;

  let url = canonical;
  const title = document.querySelector('meta[property="og:title"]')?.content || document.title;
  const key = new URL(url).pathname.split('/').filter(Boolean).pop() || 'home';
  const coverUrl = new URL(cover, canonical);
  const wide = coverUrl.origin === new URL(canonical).origin
    ? coverUrl.pathname + coverUrl.search : coverUrl.href;
  const portraitSrc = open.dataset.portrait;

  dialog.id = 'share-page';
  dialog.setAttribute('aria-labelledby', 'share-heading');
  dialog.innerHTML = `<form method="dialog"><h2 id="share-heading">分享这一页</h2>
      <button autofocus aria-label="关闭分享">×</button></form>
    <div role="group" aria-label="封面尺寸"${portraitSrc ? '' : ' hidden'}>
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
    img.hidden = false;
    download.hidden = new URL(download.href).origin !== location.origin;
    status.textContent = download.hidden ? '可以长按图片保存，或复制本页链接。' : '也可以长按图片保存，或复制本页链接。';
  }
  function display(vertical) {
    fallback.hidden = true;
    portrait.setAttribute('aria-pressed', String(vertical));
    landscape.setAttribute('aria-pressed', String(!vertical));
    img.alt = title + (vertical ? '竖版海报' : '分享封面');
    const src = vertical ? portraitSrc : wide;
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
  img.onerror = () => {
    img.hidden = true;
    status.textContent = '图片加载失败，可以先复制链接。';
  };
  download.onclick = () => { status.textContent = '已请求下载。如未保存，请长按图片。'; };
  let pressedBackdrop = false;
  open.onclick = () => {
    const target = document.getElementById(location.hash.slice(1));
    url = key === 'products' && target?.matches('.work-card, .directory-group')
      ? canonical + location.hash : canonical;
    fallback.value = url;
    display(Boolean(portraitSrc));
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
  open.hidden = false;
})();
