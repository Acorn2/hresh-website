import { createGlobe } from './lib/showcaseGlobe.js';
import { bindSectionTransitions } from './lib/sectionTransitions.js';

const root = document.documentElement;
const showcase = document.querySelector('.product-showcase');
const canvas = showcase.querySelector('.live-earth');
const globe = canvas.parentElement;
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

function tick(now) {
  frame = 0;
  if (!paint || !enabled || !visible || document.hidden || !atlas.checked) return;
  if (!last || now-last >= 1000/30 - 1) {
    if (last) seconds += Math.min(now-last,100)/1000;
    last = now;
    easedX += (pointerX-easedX)*.12;
    easedY += (pointerY-easedY)*.12;
    paint(seconds,easedX,easedY);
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

function update() {
  root.dataset.motion = enabled ? 'on' : 'off';
  setSectionMotion(enabled);
  if (enabled) root.dataset.motionStarted = '';
  const running = enabled && visible && !document.hidden;
  showcase.dataset.running = String(running);
  toggle.setAttribute('aria-label', enabled ? '暂停首页动效' : '播放首页动效');
  toggle.querySelector('span').textContent = enabled ? '暂停' : '播放';
  cancelAnimationFrame(frame);
  last = 0;
  if (running && atlas.checked) {
    if (!requested) void loadGlobe();
    if (paint) frame = requestAnimationFrame(tick);
  }
}

function resetPointer() {
  pointerX = 0;
  pointerY = 0;
  showcase.style.setProperty('--lean-x','0deg');
  showcase.style.setProperty('--lean-y','0deg');
}
showcase.addEventListener('pointermove',event => {
  if (!enabled || event.pointerType !== 'mouse') return;
  const rect = showcase.getBoundingClientRect();
  pointerX = 2*(event.clientX-rect.left)/rect.width-1;
  pointerY = 2*(event.clientY-rect.top)/rect.height-1;
  showcase.style.setProperty('--lean-y',(pointerX*8).toFixed(2)+'deg');
  showcase.style.setProperty('--lean-x',(-pointerY*6).toFixed(2)+'deg');
});
showcase.addEventListener('pointerleave',resetPointer);
showcase.addEventListener('change',update);
toggle.hidden = false;
toggle.addEventListener('click',() => { enabled = !enabled; update(); });
preference.addEventListener('change',() => { enabled = !preference.matches; update(); });
document.addEventListener('visibilitychange',update);
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(showcase);
new ResizeObserver(([entry]) => {
  if (!entry.contentRect.width) return;
  const resolution = Math.round(entry.contentRect.width * Math.min(devicePixelRatio || 1,1.75));
  if (canvas.width !== resolution || canvas.height !== resolution) {
    canvas.width = canvas.height = resolution;
    if (paint) paint(seconds,easedX,easedY);
  }
}).observe(globe);
canvas.addEventListener('webglcontextlost',() => {
  paint = null;
  canvas.hidden = true;
  globe.classList.remove('has-renderer');
  globe.style.removeProperty('--pin-x');
  globe.style.removeProperty('--pin-y');
  update();
});

update();
