(() => {
  let clearCover;

  function animateCover(transition, activation, outgoing) {
    clearCover?.();
    if (!transition) return;
    // Navigation can skip the animation when either snapshot is unavailable.
    transition.ready.catch(() => {});

    const from = activation?.from?.url && new URL(activation.from.url).pathname;
    const to = activation?.entry?.url && new URL(activation.entry.url).pathname;
    const currentPath = outgoing ? from : to;
    const otherPath = outgoing ? to : from;
    let cover;
    if (currentPath === '/' && otherPath?.startsWith('/products/')) {
      const card = [...document.querySelectorAll('.feature')].find(link => link.pathname === otherPath);
      cover = card?.querySelector('picture[data-cover]');
    } else if (currentPath?.startsWith('/products/') && otherPath === '/') {
      cover = document.getElementById('work-cover');
    }
    // An ordinary Home link goes to the hero. History restores the matching card.
    if (!cover || (to === '/' && activation.navigationType !== 'traverse')) {
      transition.skipTransition();
      return;
    }
    const { top, bottom, width } = cover.getBoundingClientRect();
    if (!width || bottom <= 0 || top >= innerHeight || getComputedStyle(cover).visibility === 'hidden') {
      transition.skipTransition();
      return;
    }

    cover.setAttribute('data-transition-cover', '');
    const cleanup = () => {
      if (clearCover !== cleanup) return;
      cover.removeAttribute('data-transition-cover');
      clearCover = undefined;
    };
    clearCover = cleanup;
    transition.finished.then(cleanup, cleanup);
  }

  addEventListener('pageswap', ({ activation, viewTransition }) => {
    animateCover(viewTransition, activation, true);
  });
  addEventListener('pagereveal', ({ viewTransition }) => {
    animateCover(viewTransition, window.navigation?.activation, false);
  });
})();
