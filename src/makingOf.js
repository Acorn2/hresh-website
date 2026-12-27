for (const quote of document.querySelectorAll('.pages blockquote')) {
  const bar = document.createElement('div');
  bar.className = 'prompt-bar';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy-prompt';
  button.textContent = '复制提示词';
  const status = document.createElement('span');
  status.className = 'copy-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  let timer;

  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) throw new Error('copy failed');
  }

  button.addEventListener('click', async () => {
    clearTimeout(timer);
    const text = quote.textContent.trim();
    try {
      await copyText(text);
      button.textContent = '已复制 ✓';
      button.dataset.copied = 'true';
      status.textContent = '提示词已复制到剪贴板';
      timer = setTimeout(() => {
        button.textContent = '复制提示词';
        delete button.dataset.copied;
        status.textContent = '';
      }, 2000);
    } catch {
      status.textContent = '复制失败，请手动选中复制';
    }
  });

  bar.append(button, status);
  quote.after(bar);
}
