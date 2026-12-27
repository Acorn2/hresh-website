export function enableViewer(album) {
  const viewer = document.querySelector('#viewer');
  if (!viewer.showModal) return;
  const image = viewer.querySelector('img');
  const [prev, next] = viewer.querySelectorAll('.paging button');
  let index, opener, pressedBackdrop = false;

  function showPhoto(i) {
    index = (i + album.length) % album.length;
    const print = album[index];
    image.src = print.href;
    image.alt = print.querySelector('img').alt;
    viewer.querySelector('small').textContent = [print.dataset.date, (index + 1) + ' / ' + album.length].filter(Boolean).join(' · ');
    viewer.querySelector('strong').textContent = print.textContent.trim();
    prev.disabled = next.disabled = album.length === 1;
  }

  for (const print of album) {
    print.setAttribute('aria-haspopup', 'dialog');
    print.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = print;
      showPhoto(album.indexOf(print));
      viewer.showModal();
    });
  }
  viewer.addEventListener('close', () => opener?.focus({ preventScroll: true }));
  viewer.addEventListener('pointerdown', event => { pressedBackdrop = event.target === viewer; });
  viewer.addEventListener('click', event => {
    if (pressedBackdrop && event.target === viewer) viewer.close();
    pressedBackdrop = false;
  });
  prev.onclick = () => showPhoto(index - 1);
  next.onclick = () => showPhoto(index + 1);
  enablePaging(viewer, image, prev, next);
}

function enablePaging(viewer, surface, prev, next) {
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') prev.click();
    if (event.key === 'ArrowRight') next.click();
  });

  let start;
  surface.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  surface.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) next.click();
      else prev.click();
    }
  });
}
