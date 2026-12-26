const dialog = document.querySelector('#night-exhibit');
const entry = document.querySelector('.night-entry');
const exit = dialog.querySelector('.night-exit');
const canvas = dialog.querySelector('canvas');
const sculpture = dialog.querySelector('.sculpture');
const poster = sculpture.querySelector('img');
const tools = dialog.querySelector('.art-tools');
const toggle = tools.querySelector('.motion');
const items = [...dialog.querySelectorAll('.art-list button')];
const link = dialog.querySelector('.art-note a');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const background = document.querySelectorAll('.site-masthead, main, .site-footer');
const state = {
  from: 0, to: 0, progress: 1, time: 0, scatter: 0, force: 0,
  aim: { x: 0, y: 0 }, cursor: { x: 0, y: 0 },
};

let stage, loading, frame, last, press, opener, center, fade;
let selected = 0;
let radius = 1;
let paused = preference.matches;
let active = false;
let pulseTime = 0;
const visible = () => dialog.open && !dialog.classList.contains('closing') && !document.hidden;

function caption() {
  const current = items[selected];
  dialog.dataset.project = selected;
  items.forEach((item,i) => item.setAttribute('aria-pressed', i === selected));
  dialog.querySelector('h3 span').textContent = current.firstElementChild.textContent;
  dialog.querySelector('h3 strong').textContent = current.lastChild.textContent.trim();
  dialog.querySelector('.art-note span').textContent = current.dataset.note;
  link.hidden = !current.dataset.work;
  if (link.hidden) link.removeAttribute('href');
  else link.href = current.dataset.work;
}

function fallback() {
  cancelAnimationFrame(frame);
  stage = null;
  canvas.hidden = tools.hidden = true;
  poster.src = selected === 3 ? '/optimized/hresh-corgi-sit.png' : '/works/showcase/particles-' + selected + '.webp';
  poster.hidden = false;
}

function resize() {
  if (!visible() || !stage) return;
  const rect = canvas.getBoundingClientRect();
  const art = sculpture.getBoundingClientRect();
  center = { x: rect.width/2, y: art.top - rect.top + art.height/2 };
  radius = Math.min(art.width * .415, art.height * .535);
  stage.resize(rect,center,radius);
  stage.paint(state);
}

async function choose(index) {
  selected = (index + items.length) % items.length;
  const next = selected;
  caption();
  if (!stage) {
    if (canvas.hidden) fallback();
    return;
  }
  try {
    await stage.prepare(next);
  } catch {
    if (next === selected) fallback();
    return;
  }
  if (!stage || next !== selected) return;
  state.from = state.progress < .5 ? state.from : state.to;
  state.to = next;
  state.progress = paused || preference.matches || state.from === next ? 1 : 0;
  if (paused && visible()) stage.paint(state);
}

function tick(now) {
  const dt = last ? (now-last)/1000 : 0;
  const maxRate = canvas.clientWidth < 768 ? 30 : 60;
  if (last && dt < 1/maxRate-.002) {
    frame = requestAnimationFrame(tick);
    return;
  }
  last = now;
  if (!paused) {
    state.time += dt;
    state.progress = Math.min(1,state.progress + dt/1.35);
    if (state.progress === 1) state.from = state.to;
    state.force += (Number(active)-state.force)*Math.min(1,dt*8);
    for (const axis of ['x','y']) {
      const target = active ? Math.max(-1,Math.min(1,state.cursor[axis])) : 0;
      state.aim[axis] += (target-state.aim[axis])*Math.min(1,dt*4);
    }
  }
  pulseTime = Math.max(0,pulseTime-dt);
  state.scatter = Math.min(1,(1.6-pulseTime)*5) * (pulseTime/1.4)**2;
  stage.paint(state,dt);
  if (!paused || pulseTime) frame = requestAnimationFrame(tick);
}

function run() {
  cancelAnimationFrame(frame);
  last = 0;
  if (!stage || !visible()) return;
  toggle.textContent = paused ? '播放' : '暂停';
  dialog.classList.toggle('paused',paused);
  if (!paused || pulseTime) frame = requestAnimationFrame(tick);
  else stage.paint(state);
}

function pause(value) {
  paused = value;
  pulseTime = state.scatter = state.force = 0;
  state.progress = 1;
  run();
}

function scatter() {
  if (!stage || !visible()) return;
  if (preference.matches) {
    canvas.animate([{ opacity: .76 }, { opacity: 1 }], 300);
    return;
  }
  pulseTime = 1.6;
  run();
}

async function openGallery() {
  if (dialog.open && !dialog.classList.contains('closing')) return;
  if (!dialog.open) {
    opener = document.activeElement === document.body ? entry : document.activeElement;
    dialog.showModal();
    background.forEach(element => { element.inert = true; });
  }
  dialog.classList.remove('closing');
  fade?.cancel();
  exit.focus({ preventScroll: true });
  if (!preference.matches) fade = dialog.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1 }], 360);
  caption();
  if (!loading) {
    loading = import('./lib/particleStage.js').then(({ createStage }) => {
      stage = createStage(canvas);
      if (!stage) fallback();
    }).catch(fallback);
  }
  await loading;
  if (!stage) return;
  tools.hidden = false;
  if (!visible()) return;
  resize();
  if (state.to !== selected) await choose(selected);
  run();
}

async function closeGallery() {
  if (!dialog.open || dialog.classList.contains('closing')) return;
  dialog.classList.add('closing');
  cancelAnimationFrame(frame);
  active = false;
  press = null;
  pulseTime = state.scatter = state.force = 0;
  state.progress = 1;
  if (location.hash === '#night-exhibit') {
    history.replaceState(history.state,'',location.pathname + location.search);
  }
  if (!preference.matches) {
    fade = dialog.animate([{ opacity: getComputedStyle(dialog).opacity }, { opacity: 0, offset: .6 }, { opacity: 0 }], 240);
    await fade.finished.catch(() => {});
    if (!dialog.classList.contains('closing')) return;
  }
  background.forEach(element => { element.inert = false; });
  dialog.close();
  opener?.focus({ preventScroll: true });
  dialog.classList.remove('closing');
}

function point(event) {
  if (!stage || paused || !center || event.target.closest('button,a')) {
    active = false;
    return;
  }
  state.cursor.x = (event.clientX-center.x)/radius;
  state.cursor.y = (center.y-event.clientY)/radius;
  active = true;
}

dialog.addEventListener('pointermove',point);
dialog.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('button,a')) return;
  press = event;
  dialog.setPointerCapture(event.pointerId);
  point(event);
});
dialog.addEventListener('pointerleave', () => { active = false; });
dialog.addEventListener('pointercancel', () => { active = false; press = null; });
dialog.addEventListener('pointerup', event => {
  if (event.pointerId !== press?.pointerId) return;
  if (event.pointerType !== 'mouse') active = false;
  const dx = event.clientX - press.clientX;
  const dy = event.clientY - press.clientY;
  press = null;
  if (Math.abs(dx) > Math.max(36,Math.abs(dy))) choose(selected + (dx > 0 ? -1 : 1));
  else if (Math.hypot(dx,dy) < 10) scatter();
});
dialog.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  choose(selected + (event.key === 'ArrowLeft' ? -1 : 1));
  items[selected].focus({ preventScroll: true });
});
items.forEach((item,i) => item.addEventListener('click',() => choose(i)));
tools.querySelector('.scatter').addEventListener('click',scatter);
toggle.addEventListener('click', () => pause(!paused));
preference.addEventListener('change', () => pause(preference.matches));
canvas.addEventListener('webglcontextlost',fallback);
new ResizeObserver(resize).observe(sculpture);
document.addEventListener('visibilitychange', () => { resize(); run(); });
entry.addEventListener('click', openGallery);
exit.addEventListener('click', closeGallery);
dialog.addEventListener('cancel', event => { event.preventDefault(); closeGallery(); });
window.addEventListener('hashchange', () => {
  if (location.hash === '#night-exhibit') openGallery();
  else closeGallery();
});
entry.hidden = false;
if (location.hash === '#night-exhibit') openGallery();
