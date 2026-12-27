(() => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'erqi-top';
  button.setAttribute('aria-label', '返回顶部');
  button.innerHTML = `<span>返回顶部</span>
    <i class="erqi-pup" aria-hidden="true">
      <svg class="erqi-sign" viewBox="-160 0 800 585" fill="none" stroke="#39291d" stroke-linecap="round" stroke-linejoin="round">
        <path class="cord" d="M-55 342 122 229 107 342" stroke-width="16"/>
        <g transform="rotate(-5 26 444)">
          <path fill="#f4d758" stroke-width="16" d="M-77 331H129L150 352V534L129 555H-77L-98 534V352Z"/>
          <path stroke="#1d2433" stroke-width="29" d="M26 509V380m-64 63 64-63 64 63"/>
        </g>
      </svg>
    </i>`;

  const directory = document.querySelector('.directory-groups');
  const desktop = matchMedia('(min-width: 64rem)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pup = button.querySelector('.erqi-pup');
  const companion = directory && pup.cloneNode();
  if (companion) document.querySelector('.directory-nav').append(companion);
  let idleTimer, lastActivity, wagTimer;
  let nextWag = 0;
  let greeted = false;

  // Keep one timer even during continuous scrolling or mouse movement.
  function rest() {
    idleTimer = null;
    const remaining = 60000 - (performance.now() - lastActivity);
    if (remaining > 0) idleTimer = setTimeout(rest, remaining);
    else button.classList.add('napping');
  }

  function wake() {
    if (button.hidden || document.hidden) return;
    lastActivity = performance.now();
    if (idleTimer == null) {
      button.classList.remove('napping');
      idleTimer = setTimeout(rest, 60000);
    }
  }

  function update() {
    const mobileList = directory && !desktop.matches;
    const hidden = window.scrollY < (mobileList ? 120 : Math.min(420, window.innerHeight * .55));
    if (button.hidden !== hidden) button.hidden = hidden;
    if (companion && companion.hidden === hidden) companion.hidden = !hidden;
    if (hidden || document.hidden) {
      clearTimeout(idleTimer);
      idleTimer = null;
      button.classList.remove('napping', 'greeting');
      return;
    }
    wake();
    if (!greeted && !reduced.matches && !directory) button.classList.add('greeting');
    greeted = true;
  }

  button.addEventListener('animationend', event => {
    if (event.animationName === 'erqi-hop') button.classList.remove('greeting');
  });
  directory?.addEventListener('work-selected', () => {
    clearTimeout(wagTimer);
    if (reduced.matches || performance.now() < nextWag) return;
    // Let the catalogue finish scrolling before choosing the visible mascot.
    wagTimer = setTimeout(() => {
      if (document.hidden || reduced.matches) return;
      const visiblePup = button.hidden ? companion : pup;
      if (!visiblePup.offsetWidth) return;
      wake();
      nextWag = performance.now() + 12000;
      visiblePup.classList.add('wagging');
      setTimeout(() => visiblePup.classList.remove('wagging'), 1050);
    }, 550);
  });
  button.addEventListener('click', () => {
    document.querySelector('.site-wordmark').focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  });
  update();
  document.body.append(button);
  for (const event of ['pointermove', 'pointerdown', 'keydown']) {
    window.addEventListener(event, wake, { passive: true });
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', update);
})();
