import './style.css';
import { categories, entries } from './data.js';
import { icon, picture } from './art.js';
import { createWalk } from './walk.js';

const root = document.querySelector('#timeline');
const $ = selector => root.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const last = entries.length - 1;
const pad = n => String(n).padStart(2, '0');
const startYear = 2018;
const months = Array.from({ length: 108 }, () => []);
const slots = entries.map(({ date }, i) => {
  const [year, month] = date.split('-').map(Number);
  const slot = (year - startYear) * 12 + month - 1;
  months[slot].push(i);
  return slot;
});

const stage = document.createElement('div');
stage.className = 'timeline-stage';
stage.innerHTML = `<div id="walk"></div>
  <div id="wall" hidden></div>`;
const walkPanel = stage.querySelector('#walk'), wallPanel = stage.querySelector('#wall');
let buttons = [], filters = [];
let activeIndex = -1, wall = false, playing = false, filter = '';
let timer, hoverTimer, cursor = 0, part = 0;
const walk = createWalk(walkPanel, { select, stop, reduced, label });

$('.section-head').insertAdjacentHTML('beforeend', `
  <div class="timeline-views" role="group" aria-label="年轮视角">
    <button aria-controls="walk">${icon('paw')}跟着二七散步</button>
    <button aria-controls="wall">${icon('wall')}108 个月点阵</button>
  </div>
  <button class="timeline-play"></button>`);
const play = $('.timeline-play');
const views = [...root.querySelectorAll('.timeline-views button')];
$('.years-list').replaceWith(stage);
$('.section-head').id = 'erqi';

function visible(slot) {
  return months[slot].filter(i => !filter || entries[i].kind === filter);
}

function paintMonths() {
  filters.forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.kind === filter));
  buttons.forEach((btn, slot) => {
    const ids = visible(slot);
    btn.disabled = !ids.length;
    btn.className = 'month' + (ids.length ? ' lit ' + entries[ids[0]].kind : '') + (ids.length > 1 ? ' split' : '');
    btn.textContent = ids.length ? '★' : '';
    btn.setAttribute('aria-label', `${startYear + Math.floor(slot/12)} 年 ${slot%12 + 1} 月 ${ids.map(k => entries[k].title).join('、')}`);
  });
}

function select(i, force = false) {
  if (!force && activeIndex === i) return;
  activeIndex = i;
  const item = entries[i];
  const ids = visible(slots[i]);
  const card = wall ? $('#wall .memory') : $('#walk .memory');
  if (wall) buttons.forEach((btn,k) => btn.setAttribute('aria-current', slots[i] === k));
  else walk.highlight(i);
  const external = item.link.startsWith('https:');
  card.innerHTML = `<div>${picture(item)}
    <div class="story">
      <div class="meta ${item.kind}"><time datetime="${item.date}">${item.date.replace('-', '.')}</time><span>${categories[item.kind]}</span></div>
      <h3>${item.title}</h3><p>${item.text}</p>
      ${wall && ids.length > 1 ? '<div class="twins">' + ids.map(k =>
        `<button data-index="${k}" aria-pressed="${k === i}">${entries[k].short}</button>`).join('') + '</div>' : ''}
      <a href="${item.link}" ${external ? 'target="_blank" rel="noopener"' : ''}>${item.action} ${external ? '↗' : '→'}</a>
    </div></div>`;
}

function label(waiting = false) {
  play.innerHTML = waiting ? icon('pause') + '准备散步…' : playing ? icon('pause') + '暂停' :
    wall ? icon('shine') + '依次点亮这 8 年' : icon('play') + '自动散步';
  if (waiting) play.setAttribute('aria-label', '准备散步中，点击取消');
  else play.removeAttribute('aria-label');
  play.setAttribute('aria-pressed', playing);
}

function stop() {
  walk.cancel();
  clearTimeout(timer);
  clearTimeout(hoverTimer);
  if (playing) {
    playing = false;
    label();
  }
  if (cursor || part) {
    cursor = part = 0;
    buttons.forEach(btn => btn.classList.remove('waiting', 'pulse'));
  }
}

function switchView(showWall, index) {
  const nextIndex = index ?? (wall ? activeIndex : walk.target());
  stop();
  wall = showWall;
  views.forEach((btn,i) => btn.setAttribute('aria-pressed', Boolean(i) === wall));
  walkPanel.hidden = wall;
  wallPanel.hidden = !wall;
  if (wall) {
    if (!buttons.length) initWall();
    filter = '';
    paintMonths();
  }
  select(nextIndex, true);
  walk.jump(nextIndex);
  label();
}

function visit(i) {
  stop();
  select(i, true);
}
// The walkthrough is the default view. Build and bind the 108 cells only once.
function initWall() {
  wallPanel.innerHTML = `
    <div class="filters" role="group" aria-label="筛选回忆">
      <button data-kind="">全部 108 个月</button>
      ${Object.entries(categories).map(([kind,name]) => `<button class="${kind}" data-kind="${kind}">${name}</button>`).join('')}
    </div>
    <div class="wall-content">
      <div class="months">
        <span></span>${months.slice(0,12).map((_,i) => `<small>${pad(i+1)}</small>`).join('')}
        ${months.map((_,i) => `${i%12 ? '' : '<b>' + (startYear + i/12) + '</b>'}<button class="month"></button>`).join('')}
      </div>
      <article class="memory" aria-live="polite"></article>
    </div>`;
  buttons = [...wallPanel.querySelectorAll('.month')];
  filters = [...wallPanel.querySelectorAll('.filters button')];
  filters.forEach(btn => btn.onclick = () => {
    filter = btn.dataset.kind;
    paintMonths();
    visit(visible(slots[activeIndex]).includes(activeIndex) ? activeIndex : entries.findIndex(item => item.kind === filter));
  });
  buttons.forEach((btn,slot) => {
    btn.onpointerenter = event => {
      if (event.pointerType !== 'mouse' || btn.disabled || playing || cursor || slots[activeIndex] === slot) return;
      // Moving across other stars to reach the card must not replace its link.
      hoverTimer = setTimeout(() => visit(visible(slot)[0]), 160);
    };
    btn.onpointerleave = () => clearTimeout(hoverTimer);
    btn.onclick = () => visit(visible(slot)[0]);
  });
}

wallPanel.addEventListener('click', event => {
  const button = event.target.closest('[data-index]');
  if (!button) return;
  visit(Number(button.dataset.index));
  $('.twins [aria-pressed=true]').focus({ preventScroll: true });
});

function light() {
  buttons[cursor-1]?.classList.remove('pulse');
  if (cursor === months.length) return stop();
  const ids = months[cursor];
  buttons[cursor].classList.remove('waiting');
  if (!reduced.matches) buttons[cursor].classList.add('pulse');
  if (ids.length) select(ids[part]);
  if (++part >= ids.length) { cursor++; part = 0; }
  timer = setTimeout(light, ids.length ? 1050 : 55);
}

function advance() {
  if (activeIndex === last) return stop();
  walk.travel(activeIndex + 1, () => { timer = setTimeout(advance, 2200); });
}

play.onclick = () => {
  clearTimeout(hoverTimer);
  if (playing) {
    clearTimeout(timer);
    playing = false;
    label();
    if (!wall) walk.travel(activeIndex);
    return;
  }
  playing = true;
  label();
  if (wall) {
    if (!cursor) {
      filter = '';
      paintMonths();
      buttons.forEach(btn => btn.classList.add('waiting'));
      select(0, true);
    }
    light();
  } else {
    if (activeIndex === last) walk.jump(0);
    advance();
  }
};

views.forEach((btn,i) => btn.onclick = () => {
  if (Boolean(i) !== wall) switchView(Boolean(i));
});
root.addEventListener('keydown', event => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.key === 'Escape') {
    stop();
    if (!wall) walk.travel(activeIndex);
    return;
  }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  const delta = ['ArrowRight','ArrowUp'].includes(event.key) ? 1 : -1;
  let i = (wall ? activeIndex : walk.target()) + delta;
  while (entries[i] && wall && filter && entries[i].kind !== filter) i += delta;
  if (!entries[i]) return;
  stop();
  if (wall) {
    select(i);
    buttons[slots[i]].focus({ preventScroll: true });
  } else walk.travel(i);
});

const erqi = entries.findIndex(item => item.date === '2023-04');
switchView(false, location.hash === '#erqi' ? erqi : 0);
window.addEventListener('hashchange', () => {
  if (location.hash === '#erqi') switchView(false, erqi);
});
root.addEventListener('click', event => {
  if (event.target.closest('.memory a')) stop();
});
document.addEventListener('click', event => {
  if (location.hash === '#erqi' && event.target.closest('a[href="#erqi"]')) switchView(false, erqi);
});
reduced.addEventListener('change', () => switchView(wall));
