import { entries } from './data.js';
import { icon, picture } from './art.js';

const last = entries.length - 1;
const beats = ['run-1', 'run-2', 'run-3', 'run-2'];
const clamp = x => Math.max(0, Math.min(last, x));
const smooth = t => t * t * (3 - 2 * t);
const ease = t => t < .2 ? 2.5*t*t : t > .8 ? .8 - 2.5*(1-t)**2 : t - .1;
// The SVG uses one station per horizontal unit and CSS pixels vertically.
const level = i => i % 2 ? 0 : 44;
const curve = 'M-3 0' + Array.from({ length: last + 6 }, (_, k) => {
  const i = k - 3;
  return ` C${i + 1/3} ${level(i)} ${i + 2/3} ${level(i+1)} ${i+1} ${level(i+1)}`;
}).join('');

export function createWalk(panel, { select, stop, reduced }) {
  panel.innerHTML = `<div class="scene">
    <div class="hills"></div>
    <div class="road">
      <svg viewBox="-3 0 ${last + 6} 44" preserveAspectRatio="none" aria-hidden="true">
        ${['edge','sand','chalk','dash'].map(cls => `<path class="${cls}" vector-effect="non-scaling-stroke" d="${curve}"/>`).join('')}
      </svg>
      ${entries.map((item,i) => `<button class="sign" tabindex="-1" aria-label="${item.date} ${item.title}"
        style="--station:${i};left:${(i+3)/(last+6)*100}%;top:${level(i)}px">
        ${picture(item)}<span>${item.date.slice(0,4)}<small>.${item.date.slice(-2)}</small></span></button>`).join('')}
    </div>
    <div class="dog" data-pose="sit" role="img" aria-label="二七">
      <div class="shadow"></div><div class="body">
        ${['sit','arrive','run-1','run-2','run-3'].map(pose =>
          `<img class="${pose}" alt="" draggable="false" src="/optimized/hresh-corgi-${pose}.png">`).join('')}
        <img class="tail" alt="" draggable="false" src="/optimized/hresh-corgi-arrive.png">
        <i></i><i></i><i></i>
      </div>
    </div>
    <article class="memory" aria-live="polite"></article>
  </div>
  <div class="walk-controls">
    <button class="prev" aria-label="上一站">${icon('prev')}</button>2018
    <label class="slider">
      ${entries.map((_, i) => `<i style="left:${i/last*100}%"></i>`).join('')}
      <span>${icon('paw')}</span>
      <input type="range" min="0" max="${last}" step="0.001" value="0" aria-label="散步进度">
    </label>2026<button class="next" aria-label="下一站">${icon('next')}</button>
    <span class="count"><b></b> / ${entries.length}</span>
  </div>`;
  const $ = selector => panel.querySelector(selector);
  const scene = $('.scene'), road = $('.road'), hills = $('.hills'), dog = $('.dog');
  const signs = [...road.querySelectorAll('button')], range = $('input');
  let width, step, position = 0, target = 0, strideDist = 0, lastBeat = 0;
  let frame, sitTimer, wheelTimer, drag;

  function rest(pose = 'sit') {
    clearTimeout(sitTimer);
    dog.dataset.pose = pose;
    dog.style.removeProperty('--slope');
    dog.style.removeProperty('--lift');
    dog.style.removeProperty('--press');
    strideDist = 0;
    if (pose === 'arrive') sitTimer = setTimeout(() => rest(), 650);
  }

  function move(x, running = true) {
    const left = width < 720 ? width * .51 : width * (.25 + .5 * x / last);
    const i = Math.floor(x), t = x - i, rise = level(i + 1) - level(i);
    const y = level(i) + rise * smooth(t);
    road.style.transform = `translateX(${left - (x + 3) * step}px)`;
    road.style.setProperty('--position', x);
    hills.style.transform = `translateX(${-x * step * .23}px)`;
    scene.style.setProperty('--anchor', left + 'px');
    dog.style.setProperty('--y', y + 'px');
    range.value = x;
    range.parentElement.style.setProperty('--progress', x / last * 100 + '%');

    const dx = (x - position) * step;
    position = x;
    if (running && dx && !reduced.matches) {
      clearTimeout(sitTimer);
      const slope = rise * 6 * t * (1 - t) / step;
      const angle = Math.atan(slope) * 180 / Math.PI;
      // Integrate arc length. Coalesce large pointer jumps to avoid flashing through poses.
      const stride = width < 600 ? 24 : 30;
      const now = performance.now();
      const beat = Math.round(strideDist / stride);
      if (!dog.dataset.pose.startsWith('run')) lastBeat = now;
      const limit = now - lastBeat < 46 ? beat + .499 : beat + 1;
      strideDist = Math.min(limit * stride, strideDist + Math.abs(dx) * Math.hypot(1, slope));
      const phase = strideDist / stride;
      if (Math.round(phase) !== beat) lastBeat = now;
      const lift = (1 - Math.cos(Math.PI * phase)) / 2;
      dog.dataset.pose = beats[Math.round(phase) % beats.length];
      dog.style.setProperty('--face', dx > 0 ? -1 : 1);
      dog.style.setProperty('--slope', Math.max(-8, Math.min(8, angle)) + 'deg');
      dog.style.setProperty('--lift', lift);
      dog.style.setProperty('--dust', -(phase % 4) / 4 + 's');
      dog.style.setProperty('--press', Math.max(0, 1 - lift * 3));
    }
    select(Math.round(x));
  }

  function resize() {
    if (!scene.clientWidth) return;
    width = scene.clientWidth;
    step = width < 600 ? Math.max(177, Math.min(260, width * .56)) : Math.max(270, width * .35);
    if (width >= 930) step = Math.max(step, 405);
    // Posts stand to the left of their stop. Extend them to the local road height.
    const offset = parseFloat(getComputedStyle(scene).getPropertyValue('--post-offset'));
    const depth = 44 * smooth(offset / step);
    signs.forEach((sign,i) => sign.style.setProperty('--depth', (i % 2 ? depth : -depth) + 'px'));
    road.style.width = step * (last + 6) + 'px';
    move(position, false);
  }
  new ResizeObserver(resize).observe(scene);

  function cancel() {
    cancelAnimationFrame(frame);
    clearTimeout(wheelTimer);
    drag = null;
  }

  function jump(i) {
    cancel();
    rest();
    dog.style.setProperty('--face', i === last ? 1 : -1);
    position = target = clamp(i);
    resize();
  }

  function travel(to, done) {
    cancel();
    const start = position, dest = clamp(to), delta = dest - start;
    target = dest;
    const distance = Math.abs(delta) * step;
    const duration = reduced.matches ? 0 : Math.min(2600, 1050 * Math.sqrt(distance / 375));
    const begin = performance.now();
    function tick(now) {
      const t = duration ? Math.min(1, Math.max(0, (now - begin) / duration)) : 1;
      // Short ease-in and ease-out, constant speed across the middle 60%.
      move(t === 1 ? dest : start + delta * ease(t) / .8);
      if (t < 1) frame = requestAnimationFrame(tick);
      else {
        if (!reduced.matches && dog.dataset.pose.startsWith('run')) rest('arrive');
        done?.();
      }
    }
    tick(begin);
  }

  function go(i) {
    stop();
    travel(i);
  }

  function highlight(i) {
    signs.forEach((sign,k) => sign.setAttribute('aria-current', i === k));
    range.setAttribute('aria-valuetext', entries[i].date + ' ' + entries[i].title);
    $('.count b').textContent = String(i + 1).padStart(2, '0');
    $('.prev').disabled = i === 0;
    $('.next').disabled = i === last;
  }
  signs.forEach((sign,i) => sign.onclick = () => go(i));
  $('.prev').onclick = () => go(target - 1);
  $('.next').onclick = () => go(target + 1);
  range.oninput = () => { stop(); target = Math.round(+range.value); move(+range.value); };
  range.onchange = () => go(Math.round(+range.value));
  range.onpointercancel = () => go(Math.round(position));

  scene.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('a')) return;
    drag = { id: event.pointerId, left: event.clientX };
  };
  scene.onpointermove = event => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.left;
    if (!drag.moved) {
      if (Math.abs(dx) < 5) return;
      const current = { ...drag, start: position, moved: true };
      stop();
      drag = current;
      scene.setPointerCapture(event.pointerId);
    }
    const next = clamp(drag.start - dx / step);
    target = Math.round(next);
    move(next);
  };
  function release(event) {
    if (event.pointerId !== drag?.id) return;
    if (drag.moved) go(Math.round(position));
    drag = null;
  }
  window.addEventListener('pointerup', release);
  scene.onpointercancel = release;
  // Keep normal vertical scrolling available on the long home page.
  scene.addEventListener('wheel', event => {
    if (event.ctrlKey || (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY))) return;
    const delta = event.deltaX || event.deltaY;
    const next = clamp(position + delta * (event.deltaMode ? 16 : 1) / step);
    if (next === position) return;
    event.preventDefault();
    stop();
    target = Math.round(next);
    move(next);
    wheelTimer = setTimeout(() => go(Math.round(position)), 180);
  }, { passive: false });

  return { jump, travel, highlight, cancel, target: () => target };
}
