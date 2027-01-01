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
  const controls = 'a[href], button, summary, input, label, select, textarea, [role="button"], .walk-controls, .screen-controls';
  const prose = 'p, li, h1, h2, h3, h4, h5, h6, figcaption, blockquote, dt, dd, td, th, pre';
  const visible = new Set(), textBlocks = new Set();
  let observedSelector = controls;
  let checkFrame, settleTimer, lift = 0;

  function measureControls() {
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
    return { size, top, left, right, obstacles, blocked, tucked: button.classList.contains('tucked') };
  }

  function checkSpace() {
    checkFrame = 0;
    if (button.hidden || document.hidden) return;
    const { blocked, tucked } = measureControls();
    const overlap = blocked(button.getBoundingClientRect().top, 1);
    button.classList.toggle('yielding', overlap);

    // Release hit testing immediately. Wait for a quiet moment to move, and
    // require extra clearance before returning so tiny reversals don't bounce.
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if (button.hidden || document.hidden) return;
      const { size, top, left, right, obstacles, blocked, tucked } = measureControls();
      // Only measure lines after scrolling stops. A short last line often
      // leaves room for the pup even though the paragraph spans the screen.
      const limit = Math.max(64, top - 2 * (size + 18));
      const range = document.createRange();
      function collectLines() {
        for (const rect of range.getClientRects()) {
          if (rect.width && rect.height && rect.right > left - 6 && rect.left < right + 6) obstacles.push(rect);
        }
      }
      for (const block of textBlocks) {
        const box = block.getBoundingClientRect();
        if (box.right < left - 6 || box.bottom < limit - 8 || box.top > top + size + 22) continue;
        if (block.querySelector(prose)) {
          // Nested blocks are measured separately, without their full-width boxes.
          for (const child of block.childNodes) {
            if (child.nodeType === Node.ELEMENT_NODE) {
              if (child.matches(prose) || child.querySelector(prose) || !getComputedStyle(child).display.startsWith('inline')) continue;
            } else if (child.nodeType !== Node.TEXT_NODE) continue;
            range.selectNode(child);
            collectLines();
          }
        } else {
          range.selectNodeContents(block);
          collectLines();
        }
      }

      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
      const homeFree = !blocked(top, !atBottom && (lift || tucked) ? 22 : 8);
      // Keep the last safe spot through small reversals (7px to park, 2px to stay).
      if (!homeFree && !tucked && lift && !blocked(top - lift, 2)) return;
      if (!homeFree && tucked && !blocked(top, 8)) return;

      // Move only as far as needed to clear the controls and text above them.
      let y = top;
      if (!homeFree) {
        for (const rect of obstacles.sort((a, b) => b.top - a.top)) {
          if (y < rect.bottom + 7 && y + size > rect.top - 7) y = Math.floor(rect.top - size - 7);
        }
      }
      button.classList.toggle('tucked', y < limit);
      if (y < limit) return;
      if (tucked || reduced.matches) button.classList.remove('yielding');
      if (lift === top - y) return;
      // When reappearing, fade in at the destination instead of crossing text.
      button.classList.toggle('shifting', !tucked);
      lift = top - y;
      button.style.transform = `translateY(${-lift}px)`;
    }, (lift || tucked) && !overlap ? 500 : 200);
  }

  function scheduleCheck() {
    if (!button.hidden && !checkFrame) checkFrame = requestAnimationFrame(checkSpace);
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const items = entry.target.matches(controls) ? visible : textBlocks;
      if (entry.isIntersecting) items.add(entry.target);
      else items.delete(entry.target);
    }
    scheduleCheck();
  });
  function observeObstacles(root, selector = observedSelector) {
    if (button.contains(root)) return;
    if (root.matches(selector)) observer.observe(root);
    for (const element of root.querySelectorAll(selector)) {
      if (!button.contains(element)) observer.observe(element);
    }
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
      button.classList.remove('napping', 'greeting', 'yielding', 'tucked', 'shifting');
      return;
    }
    // Keep text observation off the initial render path while the pup is hidden.
    if (observedSelector === controls) {
      observedSelector = `${controls}, ${prose}`;
      observeObstacles(document.body, prose);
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
  document.body.append(button);
  observeObstacles(document.body);
  update();
  // The month grid and some catalogue controls are created on first use.
  new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof HTMLElement) observeObstacles(node);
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
