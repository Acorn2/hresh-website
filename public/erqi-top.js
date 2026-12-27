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

  // Measure the fixed resting position, independent of the animated transform.
  // Only controls in the viewport participate in scroll-time hit testing.
  const controls = 'a[href], button, summary, input, select, textarea, [role="button"], .walk-controls, .screen-controls';
  const visible = new Set();
  let checkFrame, settleTimer, lift = 0;

  function checkSpace() {
    checkFrame = 0;
    if (button.hidden || document.hidden) return;
    const size = button.offsetWidth;
    const top = button.offsetTop;
    const left = button.offsetLeft - size * .35, right = button.offsetLeft + size; // Include the sign.
    const obstacles = [];
    for (const element of visible) {
      if (element.inert) continue;
      for (const rect of element.getClientRects()) {
        if (rect.right > left - 6 && rect.left < right + 6) obstacles.push(rect);
      }
    }
    const blocked = (y, gap) => obstacles.some(r => y < r.bottom + gap && y + size > r.top - gap);
    const overlap = blocked(button.getBoundingClientRect().top, 4);
    button.classList.toggle('yielding', overlap);

    // Release hit testing immediately. Wait for a quiet moment to move, and
    // require extra clearance before returning so tiny reversals don't bounce.
    clearTimeout(settleTimer);
    const tucked = button.classList.contains('tucked');
    // The footer already reserves a safe strip for the button on small screens.
    const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
    const homeFree = !blocked(top, !atBottom && (lift || tucked) ? 22 : 8);
    if (!tucked && homeFree && !lift) return;
    if (!tucked && !homeFree && lift && !blocked(top - lift, 8)) return;
    const step = size + 18;
    const next = homeFree ? 0 : [step, 2 * step].find(d => top - d > 64 && !blocked(top - d, 8));
    settleTimer = setTimeout(() => {
      button.classList.toggle('tucked', next === undefined);
      if (next !== undefined) {
        lift = next;
        button.style.transform = `translateY(${-lift}px)`;
        if (reduced.matches) button.classList.remove('yielding');
      }
    }, homeFree && !overlap ? 500 : 200);
  }

  function scheduleCheck() {
    if (!button.hidden && !checkFrame) checkFrame = requestAnimationFrame(checkSpace);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    scheduleCheck();
  });
  function observeControls(root) {
    if (root.matches(controls)) observer.observe(root);
    for (const element of root.querySelectorAll(controls)) observer.observe(element);
  }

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
      clearTimeout(settleTimer);
      idleTimer = null;
      lift = 0;
      button.style.removeProperty('transform');
      button.classList.remove('napping', 'greeting', 'yielding', 'tucked');
      return;
    }
    scheduleCheck();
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
  // The month grid and some catalogue controls are created on first use.
  observeControls(document.body);
  document.body.append(button);
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof HTMLElement) observeControls(node);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
  button.addEventListener('transitionend', event => {
    if (event.target === button && event.propertyName === 'transform') scheduleCheck();
  });
  new ResizeObserver(scheduleCheck).observe(document.body);
  document.addEventListener('toggle', scheduleCheck, true);
  for (const event of ['pointermove', 'pointerdown', 'keydown']) {
    window.addEventListener(event, wake, { passive: true });
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  document.addEventListener('visibilitychange', update);
})();
