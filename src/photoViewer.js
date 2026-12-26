export function enableViewer(prints) {
  const viewer = document.querySelector('#viewer');
  if (!viewer.showModal) return;
  const image = viewer.querySelector('img');
  const [prev, next] = viewer.querySelectorAll('.paging button');
  let album, index;

  function showPhoto(i) {
    index = (i + album.length) % album.length;
    const print = album[index];
    image.src = print.href;
    image.alt = print.querySelector('img').alt;
    viewer.querySelector('small').textContent = [print.dataset.date, (index + 1) + ' / ' + album.length].filter(Boolean).join(' · ');
    viewer.querySelector('strong').textContent = print.textContent.trim();
    prev.disabled = next.disabled = album.length === 1;
  }

  for (const print of prints) {
    print.setAttribute('aria-haspopup', 'dialog');
    print.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      // Use the current CSS filter, including browser-restored radio selections.
      album = prints.filter(item => item.getClientRects().length);
      showPhoto(album.indexOf(print));
      viewer.showModal();
    });
  }
  prev.onclick = () => showPhoto(index - 1);
  next.onclick = () => showPhoto(index + 1);
  enablePaging(viewer, image, prev, next);
}

export function enablePaging(viewer, surface, prev, next) {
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
