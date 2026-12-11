const clamp = value => Math.max(0, Math.min(1, value));

function progress(position, start, end) {
  if (end <= start) return Number(position >= end);
  const t = clamp((position - start) / (end - start));
  return t * t * (3 - 2 * t);
}

function setNumber(element, name, value) {
  const next = value.toFixed(4);
  if (element.style.getPropertyValue(name) !== next) element.style.setProperty(name, next);
}

function setOpacity(element, value) {
  if (!element) return;
  const next = value.toFixed(3);
  if (element.style.opacity !== next) element.style.opacity = next;
}

function svgElement(tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  return el;
}

function createRoute(layer) {
  const path = svgElement('path', { pathLength: 1 });
  const tip = svgElement('circle', { r: 2.6, class: 'route-tip' });
  layer.append(path, tip);
  let length = 0;
  let previous;

  return {
    measure(shape) {
      path.setAttribute('d', shape);
      length = path.getTotalLength();
      previous = undefined;
    },
    draw(t) {
      if (previous === t) return;
      previous = t;
      path.style.strokeDashoffset = 1 - t;
      path.style.opacity = t === 0 ? 0 : .85 - .48 * t;
      tip.style.opacity = Math.min(1, t * 10, (1 - t) * 10);
      if (t > 0 && t < 1) {
        const point = path.getPointAtLength(length * t);
        tip.setAttribute('cx', point.x);
        tip.setAttribute('cy', point.y);
      }
    },
  };
}

export function bindSectionTransitions(main) {
  const hero = main.querySelector('.intro');
  const introCopy = hero.querySelector('.intro-copy');
  const atlasSlot = hero.querySelector('.atlas-slot');
  const atlasPin = hero.querySelector('.place-pin');
  const processTarget = hero.querySelector('.process-target');
  const journal = main.querySelector('#journal');
  const caseDockImg = journal.querySelector('.case-dock img');
  const inboxSlip = journal.querySelector('.inbox-target .link-slip');
  const savedState = journal.querySelector('.saved-state');
  const logLine = journal.querySelector('.log-line');
  const works = main.querySelector('#selected');
  const grid = works.querySelector('.feature-grid');
  const cards = [...grid.querySelectorAll('.feature')];
  const specimenModel = cards[0]?.querySelector('.specimen-model');
  if (specimenModel) {
    const spriteLoader = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          specimenModel.classList.add('is-loaded');
          spriteLoader.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    spriteLoader.observe(works);
  }
  const cardVisuals = cards.map((card) => card.querySelector('.feature-visual'));
  const wire = svgElement('svg', { class: 'port-wire', 'aria-hidden': 'true', focusable: 'false' });
  hero.append(wire);
  const processWire = createRoute(wire);
  const logWire = createRoute(wire);
  let enabled = false;
  let pending = 0;
  let needsMeasure = true;
  let lastSpecimenFrame = -1;
  let scene, object, flight, cardRanges;

  function measurePortWire(source, destination) {
    const bounds = hero.getBoundingClientRect();
    const proc = processTarget.getBoundingClientRect();
    const sx = source.right - bounds.left, sy = source.top + source.height / 2 - bounds.top;
    const px = proc.left - bounds.left, py = proc.top + proc.height / 2 - bounds.top;
    const right = proc.right - bounds.left;
    const ex = destination.left + destination.width / 2 - bounds.left;
    const ey = destination.top + destination.height / 2 - bounds.top;
    const gutter = bounds.width - 5;
    processWire.measure(`M ${sx} ${sy} L ${px} ${py}`);
    logWire.measure(`M ${right} ${py} C ${gutter} ${py}, ${gutter} ${py}, ${gutter} ${py + 48}
      V ${ey - 42} Q ${gutter} ${ey}, ${ex} ${ey}`);
  }

  function measure() {
    scene = hero.querySelector('input:checked').id.slice('pick-'.length);
    const slot = hero.querySelector('.scene-' + scene + ' :is(.travel-slot,.port-source)');
    const note = journal.querySelector('[data-case="' + scene + '"]');
    const target = note.querySelector('.case-dock img,.inbox-target,.log-socket');
    const viewport = document.documentElement.clientHeight;
    const maxY = Math.max(0, document.documentElement.scrollHeight - viewport);
    const limit = y => Math.min(maxY, Math.max(0, y));
    const origin = slot.getBoundingClientRect();
    const dock = target.getBoundingClientRect();
    const oy = origin.top + origin.height / 2 + window.scrollY;
    const dy = dock.top + dock.height / 2 + window.scrollY;
    const ox = origin.left + origin.width / 2;
    const dx = dock.left + dock.width / 2;
    flight = {
      start: limit(oy - viewport * .53), end: limit(dy - viewport * .46),
      x: dx - ox, y: dy - oy, size: Math.min(dock.width / origin.width, dock.height / origin.height),
      arc: document.documentElement.clientWidth <= 580 ? -24 : Math.min(viewport * .11, document.documentElement.clientWidth * .075),
      ox, width: origin.width, viewportWidth: document.documentElement.clientWidth,
    };
    if (object) object.style.removeProperty('transform');
    object = slot.querySelector('.travel-object');
    if (scene === 'ports') measurePortWire(origin, dock);

    cardRanges = cards.map((card, i) => {
      const top = card.getBoundingClientRect().top + window.scrollY;
      const height = cardVisuals[i].offsetHeight;
      const first = limit(top + height * .45 - viewport * .90);
      const last = limit(top + height * .45 - viewport * .21);
      const order = card.offsetTop === cards[0].offsetTop ? i : 0;
      const stagger = (last - first) * .13;
      return { start: first + order * stagger, end: last - (2 - order) * stagger };
    });
    needsMeasure = false;
  }

  function moveObject(t) {
    if (!object) return;
    const lift = Math.sin(Math.PI * t);
    const isLink = scene === 'links';
    const scale = 1 + (flight.size - 1) * t + (isLink ? .12 : .32) * lift;
    const center = flight.ox + flight.x * t - flight.arc * lift * (isLink ? -.55 : 1);
    const margin = flight.width * scale / 2 + 5;
    const shift = Math.max(margin, Math.min(flight.viewportWidth - margin, center)) - flight.ox;
    object.style.transform = t > 0 && t < 1
      ? `translate3d(${shift.toFixed(1)}px,${(flight.y * t - 38 * lift).toFixed(1)}px,0) perspective(780px) rotateY(${(-21 * lift).toFixed(2)}deg) rotateZ(${(isLink ? -7 * lift : 0).toFixed(2)}deg) scale(${scale.toFixed(4)})`
      : '';
  }

  function render() {
    pending = 0;
    if (!enabled) return;
    if (needsMeasure) measure();
    const y = window.scrollY;
    const t = progress(y, flight.start, flight.end);
    const flying = t > 0 && t < 1;
    hero.toggleAttribute('data-flying', flying);

    if (introCopy) {
      introCopy.style.transform = t > 0 ? `perspective(900px) translateZ(${(-180 * t).toFixed(1)}px)` : '';
    }
    if (atlasSlot) setNumber(atlasSlot, '--exit', t);

    if (scene === 'ports') {
      processWire.draw(progress(t, 0, .28));
      logWire.draw(progress(t, .28, .84));
      if (processTarget) setNumber(processTarget, '--process-on', progress(t, .2, .3));
      if (logLine) setNumber(logLine, '--log-output', progress(t, .81, .97));
    } else {
      moveObject(t);
      setOpacity(atlasPin, 1 - progress(t, .02, .32));
      const landed = progress(t, scene === 'links' ? .95 : .86, 1);
      setOpacity(object, 1 - landed);
      if (scene === 'atlas') {
        setOpacity(caseDockImg, landed);
      } else {
        setOpacity(inboxSlip, landed);
        setOpacity(savedState, landed);
      }
    }

    cardRanges.forEach(({ start, end }, i) => {
      const reveal = progress(y, start, end);
      if (i === 0) {
        const frameIdx = Math.round(reveal * 35);
        if (specimenModel && frameIdx !== lastSpecimenFrame) {
          lastSpecimenFrame = frameIdx;
          specimenModel.style.backgroundPosition = `${(frameIdx % 6) * 20}% ${Math.floor(frameIdx / 6) * 20}%`;
        }
      } else {
        setNumber(cardVisuals[i], '--action', reveal);
      }
    });
  }

  function queue() {
    if (enabled && !pending) pending = requestAnimationFrame(render);
  }

  function onResize() {
    needsMeasure = true;
    queue();
  }

  const observer = new ResizeObserver(onResize);
  [main, hero, journal, grid, ...cards, ...main.querySelectorAll('.travel-slot,.case-dock,.flow-dock,.ports-slot')].forEach(el => observer.observe(el));
  hero.addEventListener('change', onResize);
  window.addEventListener('resize', onResize);
  window.addEventListener('pageshow', onResize);
  window.addEventListener('scroll', queue, { passive: true });
  return function setEnabled(next) {
    if (next === enabled) return;
    enabled = next;
    cancelAnimationFrame(pending);
    pending = 0;
    if (enabled) {
      needsMeasure = true;
      render();
    } else {
      object?.style.removeProperty('transform');
      object?.style.removeProperty('opacity');
      introCopy?.style.removeProperty('transform');
      atlasPin?.style.removeProperty('opacity');
      caseDockImg?.style.removeProperty('opacity');
      inboxSlip?.style.removeProperty('opacity');
      savedState?.style.removeProperty('opacity');
      hero.removeAttribute('data-flying');
    }
  };
}
