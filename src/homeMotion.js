import { createStage } from './lib/particleStage.js';

const hero = document.querySelector('.intro');
const canvas = hero.querySelector('canvas');
const sculpture = hero.querySelector('.sculpture');
const cursor = sculpture.querySelector('.sculpture-cursor');
const poster = sculpture.querySelector('img');
const toggle = hero.querySelector('.motion');
const controls = hero.querySelector('.controls');
const exhibition = hero.querySelector('.exhibit');
const exhibit = exhibition.querySelector('.exhibit-text a');
const serial = hero.querySelector('.serial');
const meter = serial.querySelector('i');
const slideshowInterval = 12;
const hintKey = 'hresh-sculpture-hint';
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const cards = [...document.querySelectorAll('#selected .feature')];
const works = ['nature-museum', 'tongliao-universe', 'linkbox'].map(slug =>
  cards.find(card => card.pathname === '/products/' + slug + '/'));

const state = {
  from: 0, to: 0, progress: 1, time: 0, scatter: preference.matches ? 0 : .77, drift: 0, force: 0,
  aim: { x: 0, y: 0 }, cursor: { x: 0, y: 0 },
};
let stage;
let paused = preference.matches;
let visible = true;
let selected = 0;
let active = false;
let automatic = true;
let elapsed = 0;
let frame;
let last = 0;
let radius = 1;
let center;
let scroll = 0;
let press;
let swiped = false;
let hintTimer;
let hintSeen = false;

try {
  hintSeen = sessionStorage.getItem(hintKey) === '1';
} catch {
  // The hint still works when session storage is unavailable.
}

function dismissHint() {
  clearTimeout(hintTimer);
  hintTimer = undefined;
  hero.classList.remove('show-sculpture-hint');
}

function rememberHint() {
  hintSeen = true;
  try { sessionStorage.setItem(hintKey, '1'); } catch { /* Storage is optional. */ }
}

function offerHint() {
  if (hintSeen || hintTimer || document.hidden) return;
  hintTimer = setTimeout(() => {
    rememberHint();
    hero.classList.add('show-sculpture-hint');
    hintTimer = setTimeout(dismissHint, 4900);
  }, 1150);
}

function caption() {
  const current = works[selected];
  exhibit.href = current.href;
  exhibit.textContent = current.querySelector('h3').textContent;
  serial.firstChild.nodeValue = '0' + (selected+1) + ' ';
  hero.dataset.project = String(selected);
}

function fallback() {
  cancelAnimationFrame(frame);
  stage = null;
  canvas.hidden = toggle.hidden = true;
  hero.classList.remove('is-autoplaying', 'has-pointer');
  poster.src = '/works/showcase/particles-' + selected + '.webp';
  poster.hidden = false;
}

function resize() {
  if (!stage) return;
  const rect = canvas.getBoundingClientRect();
  const art = sculpture.getBoundingClientRect();
  center = { x: art.left + art.width/2 - rect.left, y: art.top + art.height*.535 - rect.top };
  radius = Math.min(art.width,art.height)*.415;
  stage.resize(rect,center,radius);
  stage.paint(state);
}

async function choose(direction, manual = true) {
  if (manual) {
    automatic = false;
    exhibit.parentElement.setAttribute('aria-live', 'polite');
    rememberHint();
    dismissHint();
    hero.classList.remove('is-autoplaying');
  }
  const next = (selected+direction+works.length) % works.length;
  selected = next;
  elapsed = 0;
  if (automatic) meter.style.setProperty('--elapsed', 0);
  if (!stage) {
    caption();
    fallback();
    return;
  }
  await stage.prepare(next);
  if (next !== selected || !stage) return;
  caption();
  state.from = state.progress < .5 ? state.from : state.to;
  state.to = next;
  state.progress = paused || state.from === next ? 1 : 0;
  if (paused) stage.paint(state);
}

function tick(now) {
  // run() resets the clock on resume. A slow frame must not stretch the intro.
  const dt = last ? (now-last)/1000 : 0;
  const maxRate = document.documentElement.clientWidth < 768 ? 30 : 60;
  if (last && dt < 1/maxRate-.002) {
    frame = requestAnimationFrame(tick);
    return;
  }
  last = now;
  const focus = document.activeElement;
  if (automatic && !active && !exhibition.matches(':hover') &&
      !(hero.contains(focus) && focus.matches(':focus-visible'))) {
    elapsed += dt;
    meter.style.setProperty('--elapsed', Math.min(elapsed / slideshowInterval, 1));
    if (elapsed >= slideshowInterval) void choose(1, false);
  }
  state.time += dt;
  state.progress = Math.min(1,state.progress + dt/1.45);
  if (state.progress === 1) state.from = state.to;
  state.scatter = .77 * Math.max(0,1-state.time/1.55)**3;
  state.drift += (scroll-state.drift)*Math.min(1,dt*6);
  state.force += (Number(active)-state.force)*Math.min(1,dt*8);
  for (const axis of ['x','y']) {
    const target = active ? Math.max(-1,Math.min(1,state.cursor[axis])) : 0;
    state.aim[axis] += (target-state.aim[axis])*Math.min(1,dt*4);
  }
  stage.paint(state, dt);
  frame = requestAnimationFrame(tick);
}

function run() {
  cancelAnimationFrame(frame);
  last = 0;
  if (!stage) return;
  const label = paused ? '播放动效' : '暂停动效';
  toggle.setAttribute('aria-label',label);
  toggle.title = label;
  hero.classList.toggle('paused',paused);
  if (paused) {
    hero.classList.remove('has-pointer');
    state.time = Math.max(state.time, 1.55);
    state.from = state.to;
    state.progress = 1;
    state.scatter = state.drift = state.force = 0;
    stage.paint(state);
  } else if (visible && !document.hidden) {
    frame = requestAnimationFrame(tick);
  }
}

function point(event) {
  if (!stage || paused || !center) return;
  const rect = canvas.getBoundingClientRect();
  state.cursor.x = (event.clientX-rect.left-center.x)/radius;
  state.cursor.y = (center.y+rect.top-event.clientY)/radius;
  active = true;
  if (event.pointerType === 'mouse') {
    const bounds = sculpture.getBoundingClientRect();
    cursor.style.transform = `translate(${event.clientX - bounds.left}px, ${event.clientY - bounds.top}px)`;
    hero.classList.add('has-pointer');
  }
}

function leaveSculpture() {
  active = false;
  hero.classList.remove('has-pointer');
}

controls.hidden = false;
sculpture.querySelector('button').hidden = false;
hero.querySelector('.previous').addEventListener('click', () => choose(-1));
hero.querySelector('.next').addEventListener('click', () => choose(1));
sculpture.addEventListener('pointermove',point);
sculpture.addEventListener('pointerdown', event => {
  swiped = false;
  press = event.clientX;
  point(event);
});
sculpture.addEventListener('pointerleave', leaveSculpture);
sculpture.addEventListener('pointercancel', () => { leaveSculpture(); press = undefined; });
sculpture.addEventListener('pointerup', event => {
  if (event.pointerType !== 'mouse') active = false;
  const delta = event.clientX - press;
  press = undefined;
  if (Math.abs(delta) > 36) {
    swiped = true;
    void choose(delta > 0 ? -1 : 1);
  }
});
sculpture.addEventListener('click', event => {
  if (!swiped || !event.detail) void choose(1);
});
sculpture.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    void choose(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
toggle.addEventListener('click', () => { paused = !paused; run(); });
preference.addEventListener('change', () => { paused = preference.matches; run(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) dismissHint();
  run();
});
canvas.addEventListener('webglcontextlost',fallback);
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting !== visible) {
    visible = entry.isIntersecting;
    run();
  }
  if (entry.intersectionRatio >= .5) offerHint();
  else dismissHint();
}, { threshold: [0, .5] }).observe(hero);
new ResizeObserver(resize).observe(hero);
window.addEventListener('scroll', () => {
  scroll = Math.min(.9, Math.max(0,window.scrollY/hero.offsetHeight-.08));
}, {passive:true});

try {
  stage = createStage(canvas);
  if (stage) {
    resize();
    poster.hidden = true;
    toggle.hidden = false;
    hero.classList.add('is-autoplaying');
    run();
  } else fallback();
} catch (error) {
  console.warn('使用静态作品预览',error);
  fallback();
}
