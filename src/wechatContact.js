import './wechatContact.css';

const dialog = document.getElementById('wechat-contact');

if (dialog?.showModal) {
  let opener;
  for (const entry of document.querySelectorAll('.wechat-contact')) {
    entry.setAttribute('aria-haspopup', 'dialog');
    entry.setAttribute('aria-controls', dialog.id);
    entry.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      opener = entry;
      dialog.showModal();
      event.preventDefault();
    });
  }
  dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));

  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', event => { pressedBackdrop = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (pressedBackdrop && event.target === dialog) dialog.close();
    pressedBackdrop = false;
  });
}
