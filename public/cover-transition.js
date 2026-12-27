(() => {
  const storageKey = 'hresh-cover-vt';
  let clearCover, savedCard;

  // Older WebKit exposes activation on pageswap but not on pagereveal.
  function revealActivation() {
    const activation = window.navigation?.activation;
    try {
      const raw = !activation && sessionStorage.getItem(storageKey);
      sessionStorage.removeItem(storageKey);
      if (raw) {
        const { from, to, navigationType, ts } = JSON.parse(raw);
        const age = Date.now() - ts;
        if (typeof from === 'string' && to === location.pathname && age >= 0 && age <= 5000) {
          return {
            from: { url: new URL(from, location.origin).href },
            entry: { url: new URL(to, location.origin).href },
            navigationType,
          };
        }
      }
    } catch { /* Storage may be unavailable. */ }
    return activation;
  }

  function animateCover(transition, activation, outgoing) {
    const restore = !outgoing && savedCard;
    savedCard = undefined;
    clearCover?.();
    const from = activation?.from?.url && new URL(activation.from.url).pathname;
    const to = activation?.entry?.url && new URL(activation.entry.url).pathname;
    if (outgoing) {
      try {
        if (transition && from && to) {
          sessionStorage.setItem(storageKey, JSON.stringify({ from, to, navigationType: activation.navigationType, ts: Date.now() }));
        } else sessionStorage.removeItem(storageKey);
      } catch { /* Keep native transitions working without storage. */ }
    }
    if (!transition) return;
    // Navigation can skip the animation when either snapshot is unavailable.
    transition.ready.catch(() => {});
    function skip() {
      if (outgoing) {
        try { sessionStorage.removeItem(storageKey); } catch {}
      }
      transition.skipTransition();
    }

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
    const returning = to === '/' && activation.navigationType === 'traverse';
    if (!cover || (to === '/' && !returning)) {
      skip();
      return;
    }
    // Safari can reveal a cached homepage at the top, before restoring its scroll
    // position. Put the original card in place before the new snapshot is taken.
    if (returning && restore?.cover === cover && scrollY === 0) {
      scrollTo({ top: restore.y, behavior: 'instant' });
    }
    const { top, bottom, width } = cover.getBoundingClientRect();
    if (!width || bottom <= 0 || top >= innerHeight || getComputedStyle(cover).visibility === 'hidden') {
      // No outgoing image on short screens. Let the homepage cover fade in alone.
      if (!(returning && outgoing)) skip();
      return;
    }
    if (outgoing && from === '/') savedCard = { cover, y: scrollY };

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
    animateCover(viewTransition, revealActivation(), false);
  });
})();
