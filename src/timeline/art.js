import sit from '../assets/home/erqi-sit.webp';
import arrive from '../assets/home/erqi-arrive.webp';
import run1 from '../assets/home/erqi-run-1.webp';
import run2 from '../assets/home/erqi-run-2.webp';
import run3 from '../assets/home/erqi-run-3.webp';

export const poses = { sit, arrive, 'run-1': run1, 'run-2': run2, 'run-3': run3 };
const illustrations = { 'corgi-sit': sit, 'corgi-arrive': arrive };

const shapes = {
  paw: '<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.3" ry="3.4" transform="rotate(-23 4 10)"/><ellipse cx="9" cy="5.7" rx="2.4" ry="3.5"/><ellipse cx="15.3" cy="5.7" rx="2.4" ry="3.5"/><ellipse cx="20" cy="10" rx="2.3" ry="3.4" transform="rotate(23 20 10)"/><path d="M12 10C8 10 2 18 6 21Q8 22 12 20.5Q16 22 18 21C22 18 16 10 12 10"/></g>',
  wall: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10H21M8 3V7M16 3V7M8 14h.2m4 0h.2m4 0h.2M8 17h.2m4 0h.2m4 0h.2"/>',
  prev: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  play: '<path fill="currentColor" d="M6 4v16l14-8Z"/>',
  pause: '<path stroke-width="5" d="M8 5v14M16 5v14"/>',
  shine: '<path fill="currentColor" d="M10 4Q10 14 2 14Q10 14 10 23Q11 14 18 14Q10 13 10 4ZM19 1v8M15 5h8"/>',
};

export function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true">${shapes[name]}</svg>`;
}

const drawings = {
  cap: `<g transform="rotate(-7 80 68)">
    <path fill="#2b7fd8" d="M80 24 144 52 80 80 16 52Z"/>
    <path fill="#1f64b0" d="M41 64v27q39 20 78 0V64L80 81Z"/>
    <path stroke="#f4d758" stroke-width="4" d="M80 52q29 4 44 19v29"/>
    <circle cx="124" cy="103" r="6" fill="#f4d758"/>
    <path fill="#f4d758" d="M119 108h10l3 14h-16Z"/></g>`,
  ticket: `<g transform="rotate(-6 80 68)">
    <path fill="#fff3c4" d="M18 35h124v22a11 11 0 0 0 0 22v22H18V79a11 11 0 0 0 0-22Z"/>
    <path stroke="#d98b43" stroke-dasharray="5 5" d="M104 37v62"/>
    <path fill="#2b7fd8" d="M32 50h58v12H32Z"/>
    <path stroke="#2b7fd8" stroke-width="3.5" d="M36 78h46m-9-8 10 8-10 8"/>
    <circle cx="123" cy="68" r="10" fill="#f4d758"/></g>`,
  notes: `<g transform="rotate(-10 80 65)">
    <rect x="32" y="19" width="87" height="100" rx="6" fill="#316fc1"/>
    <rect x="31" y="13" width="85" height="101" rx="5" fill="#fffef1"/>
    <path stroke="#a5c4e5" stroke-width="1.6" d="M43 34H106M42 49H106M42 64H106M42 79H106M42 94H106"/>
    <path stroke="#df8873" stroke-width="1.5" d="M51 17v93"/>
    <path stroke-width="4" d="M26 28h12M25 44h13M26 61h12M26 78h12M26 95h12"/>
    <path stroke="#2469bc" d="M67 41l-9 8 9 6m14-17-8 20m15-16 9 7-10 6M60 72h27M61 87h15"/>
    <path fill="#f1a258" d="M59 113v14l8-5 6 6v-15Z"/></g>
    <g transform="rotate(31 119 71)"><path fill="#ffd654" d="M111 27h16v80l-8 17-8-17Z"/>
    <path fill="#fa886c" d="M111 30v-9q7-6 16 0v9Z"/><path fill="#ffe7c1" d="M111 106l8 18 8-18Z"/>
    <path d="M119 33v71M118 119h3"/></g>`,
  computer: `<g transform="rotate(6 80 60)"><rect x="18" y="19" width="125" height="83" rx="7" fill="#457cbd"/>
    <rect x="26" y="27" width="109" height="66" rx="3" fill="#fffef2"/>
    <path fill="#b9d6ec" d="M17 99 5 115Q1 120 11 121H149Q156 121 154 115L143 99Z"/>
    <path d="M63 116l5-10h24l5 10Z" fill="#fff"/>
    <path stroke-width="5" stroke="#317dc5" d="M43 47l12 10-12 10M66 69h23"/>
    <path stroke="#ffac45" d="M107 41h13M99 50h21M105 59h15"/></g>`,
  books: `<g transform="rotate(-6 80 60)">
    <path fill="#4c9ce4" d="M136 90V115H28Q10 100 28 86Z"/><path fill="#fffceb" d="M140 92H40q-11 8 0 18H140Z"/>
    <path fill="#eca45a" d="M30 88V59H138Q158 72 138 88Z"/><path fill="#fffceb" d="M26 65H125q9 8 0 17H26Z"/>
    <path fill="#ffd65a" d="M128 29V60H23Q4 42 24 29Z"/><path fill="#fffceb" d="M131 34H39Q26 42 38 54H131Z"/>
    <path fill="#ed7563" d="M91 43v28l7-8 7 6V43Z"/></g>`,
};

const photoSizes = { ball: [210, 280], feast: [262, 280], kitchen: [280, 210] };
const artSizes = { 'corgi-sit': [640, 640], 'corgi-arrive': [640, 585] };

export function picture(entry, { lazy = false } = {}) {
  const drawing = drawings[entry.art];
  const source = entry.photo ? `/life/${entry.photo}-small.jpg`
    : entry.cover ? `/works/covers/${entry.cover}-480.webp`
    : illustrations[entry.art] ?? `/optimized/hresh-${entry.art}.png`;
  const [width, height] = entry.photo ? photoSizes[entry.photo]
    : entry.cover ? [480, 270]
    : artSizes[entry.art] ?? [];
  const size = width && height ? ` width="${width}" height="${height}"` : '';
  const image = drawing ? `<svg viewBox="0 0 160 138" fill="none" stroke="#283142" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">
    <path fill="#ffdb50" d="M136 5q1 12 12 13-11 1-12 13-1-12-11-13 10-1 11-13"/>${drawing}</svg>` :
    `<img src="${source}"${size}${lazy ? ' loading="lazy" fetchpriority="low"' : ''} alt="" draggable="false" />`;
  return `<span aria-hidden="true" class="picture ${entry.photo || entry.cover ? 'cover' : entry.art}">${image}</span>`;
}
