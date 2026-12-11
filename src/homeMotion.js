import { createGlobe } from './lib/showcaseGlobe.js';
import { bindSectionTransitions } from './lib/sectionTransitions.js';

const root = document.documentElement;
const showcase = document.querySelector('.product-showcase');
const canvas = showcase.querySelector('.live-earth');
const globe = canvas.parentElement;
const pin = globe.querySelector('.place-pin');
const atlas = showcase.querySelector('#pick-atlas');
const toggle = showcase.querySelector('.motion-switch');
const setSectionMotion = bindSectionTransitions(document.querySelector('main'));
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let enabled = !preference.matches;
let visible = false;
let requested = false;
let paint = null;
let frame = 0;
let last = 0;
let seconds = 0;
let pointerX = 0, pointerY = 0;
let easedX = 0, easedY = 0;
let idleTimer = 0;
let globeSize = globe.clientWidth;

function tick(now) {
  frame = 0;
  if (!paint || !enabled || !visible || document.hidden || !atlas.checked) return;
  if (!last || now - last >= 1000 / 24 - 1) {
    if (last) seconds += Math.min(now - last, 100) / 1000;
    last = now;
    easedX += (pointerX - easedX) * 0.12;
    easedY += (pointerY - easedY) * 0.12;
    paint(seconds, easedX, easedY, globeSize);
    canvas.hidden = false;
    globe.classList.add('has-renderer');
  }
  frame = requestAnimationFrame(tick);
}

async function loadGlobe() {
  requested = true;
  try {
    paint = await createGlobe(canvas);
  } catch {
    // The geographically aligned poster also supports the CSS depth animation.
    paint = null;
  }
  if (paint) update();
}

function scheduleGlobeLoad() {
  if (requested || idleTimer) return;
  if ('requestIdleCallback' in window) {
    idleTimer = requestIdleCallback(() => {
      idleTimer = 0;
      if (enabled && visible && !document.hidden && atlas.checked && !requested) void loadGlobe();
    }, { timeout: 600 });
  } else {
    idleTimer = setTimeout(() => {
      idleTimer = 0;
      if (enabled && visible && !document.hidden && atlas.checked && !requested) void loadGlobe();
    }, 250);
  }
}

function update() {
  root.dataset.motion = enabled ? 'on' : 'off';
  setSectionMotion(enabled);
  if (enabled) root.dataset.motionStarted = '';
  const running = enabled && visible && !document.hidden;
  showcase.dataset.running = String(running);
  const toggleLabel = enabled ? '暂停首页动效' : '播放首页动效';
  toggle.setAttribute('aria-label', toggleLabel);
  toggle.title = toggleLabel;
  toggle.querySelector('span').textContent = enabled ? '暂停' : '播放';
  cancelAnimationFrame(frame);
  last = 0;
  if (running && atlas.checked) {
    if (!requested) scheduleGlobeLoad();
    if (paint) frame = requestAnimationFrame(tick);
  }
}

function resetPointer() {
  pointerX = 0;
  pointerY = 0;
  showcase.style.setProperty('--lean-x', '0deg');
  showcase.style.setProperty('--lean-y', '0deg');
}
showcase.addEventListener('pointermove', (event) => {
  if (!enabled || event.pointerType !== 'mouse') return;
  const rect = showcase.getBoundingClientRect();
  pointerX = 2 * (event.clientX - rect.left) / rect.width - 1;
  pointerY = 2 * (event.clientY - rect.top) / rect.height - 1;
  showcase.style.setProperty('--lean-y', (pointerX * 8).toFixed(2) + 'deg');
  showcase.style.setProperty('--lean-x', (-pointerY * 6).toFixed(2) + 'deg');
});
showcase.addEventListener('pointerleave', resetPointer);
showcase.addEventListener('change', update);
toggle.hidden = false;
toggle.addEventListener('click', () => { enabled = !enabled; update(); });
preference.addEventListener('change', () => { enabled = !preference.matches; update(); });
document.addEventListener('visibilitychange', update);
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(showcase);
new ResizeObserver(([entry]) => {
  const { width } = entry.contentRect;
  if (!width) return;
  globeSize = width;
  const resolution = Math.round(width * Math.min(devicePixelRatio || 1, 1.25));
  if (canvas.width !== resolution || canvas.height !== resolution) {
    canvas.width = canvas.height = resolution;
  }
  if (paint) paint(seconds, easedX, easedY, globeSize);
}).observe(globe);
canvas.addEventListener('webglcontextlost', () => {
  paint = null;
  canvas.hidden = true;
  globe.classList.remove('has-renderer');
  if (pin) pin.style.removeProperty('transform');
  update();
});

update();
