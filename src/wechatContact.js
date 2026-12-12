const entry = document.querySelector('.wechat-contact');
const dialog = document.getElementById('wechat-contact');

if (entry && dialog?.showModal) {
  entry.setAttribute('aria-haspopup', 'dialog');
  entry.setAttribute('aria-controls', dialog.id);
  entry.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    dialog.showModal();
    event.preventDefault();
  });
  dialog.addEventListener('close', () => entry.focus({ preventScroll: true }));

  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', event => { pressedBackdrop = event.target === dialog; });
  dialog.addEventListener('click', event => {
    if (pressedBackdrop && event.target === dialog) dialog.close();
    pressedBackdrop = false;
  });
}
