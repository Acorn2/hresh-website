import { enablePaging, enableViewer } from './photoViewer.js';
import './life.css';

const since = Date.parse('2023-04-27T00:00:00+08:00');
const days = Math.floor((Date.now() - since) / 86400000) + 1;
document.querySelector('#together').textContent = '· 一起生活的第 ' + days + ' 天';

// Reopen a manually collapsed note even when the URL hash hasn't changed.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href="#invite"], a[href="#channel"]');
  if (link) document.querySelector(link.hash).open = true;
});

function openNote() {
  const note = document.getElementById(location.hash.slice(1));
  if (note?.matches('.scrapbook details')) note.open = true;
}
openNote();
window.addEventListener('hashchange', openNote);

enableViewer([...document.querySelectorAll('.print')].sort((a,b) => a.dataset.date.localeCompare(b.dataset.date)));

const editor = document.querySelector('#editor');
const launch = document.querySelector('#write-page');
const draft = document.querySelector('#draft');
const { day, story, photo } = draft.elements;
const remove = document.querySelector('#remove-photo');
const status = draft.querySelector('[role=status]');
const save = draft.querySelector('[type=submit]');
const canvas = editor.querySelector('canvas');
const ctx = canvas.getContext('2d');
const now = new Date();
day.value = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');

function paint() {
  status.textContent = '';
  ctx.fillStyle = '#fff9e9';
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = '#1d3050';
  ctx.font = 'bold 50px sans-serif';
  ctx.fillText(day.value.replaceAll('-', ' . '), 80, 118);
  ctx.fillStyle = '#f4ce4d';
  ctx.fillRect(80, 145, 350, 10);
  ctx.fillStyle = '#2367a8';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('我的第一页', 830, 116);
  if (picture) {
    const scale = Math.min(920 / picture.width, 710 / picture.height);
    const w = picture.width * scale, h = picture.height * scale;
    ctx.fillStyle = '#fff';
    ctx.fillRect(528 - w/2, 543 - h/2, w + 24, h + 24);
    ctx.drawImage(picture, 540 - w/2, 555 - h/2, w, h);
    ctx.fillStyle = '#ffda65c9';
    ctx.fillRect(430, 555 - h/2 - 25, 220, 46);
  }
  const text = story.value.trim().replace(/\s+/gu, ' ') || '想把这一天记下来。';
  const size = picture ? 43 : 64;
  ctx.font = size + 'px sans-serif';
  // Balance short captions without splitting emoji or leaving punctuation on its own.
  const chars = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter('zh-CN').segment(text), part => part.segment)
    : Array.from(text);
  const lines = [];
  while (chars.length) {
    const width = ctx.measureText(chars.join('')).width;
    const target = width / Math.max(1, Math.ceil(width / 914));
    let line = chars.shift();
    while (chars.length) {
      const nextWidth = ctx.measureText(line + chars[0]).width;
      if (nextWidth > 914 || (nextWidth > target + size / 2 && !/^[，。？！、…」]/u.test(chars[0]))) break;
      line += chars.shift();
    }
    lines.push(line);
  }
  const spacing = Math.min(size * 1.7, (picture ? 300 : 970) / lines.length);
  const y = (picture ? 1120 : 708) - spacing * (lines.length - 1) / 2;
  lines.forEach((line, i) => {
    const baseline = y + i * spacing;
    ctx.fillStyle = '#b4c9db';
    ctx.fillRect(80, baseline + 20, 920, 2);
    ctx.fillStyle = '#233653';
    ctx.fillText(line, picture ? 80 : (1080 - ctx.measureText(line).width) / 2, baseline);
  });
}

let picture;
let revision = 0;
async function loadPhoto() {
  const current = ++revision;
  const file = photo.files[0];
  picture = null;
  paint();
  remove.hidden = !file;
  save.disabled = Boolean(file);
  if (!file) return;
  const url = URL.createObjectURL(file);
  try {
    if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw new Error();
    const image = new Image();
    image.src = url;
    await image.decode();
    if (revision !== current) return;
    picture = image;
    paint();
  } catch {
    if (revision !== current) return;
    photo.value = '';
    remove.hidden = true;
    status.textContent = '这张照片打不开，请换一张 JPG、PNG 或 WebP，也可以只保存文字。';
  } finally {
    URL.revokeObjectURL(url);
    if (revision === current) save.disabled = false;
  }
}

photo.onchange = loadPhoto;
remove.onclick = () => {
  photo.value = '';
  loadPhoto();
  photo.focus();
};
day.oninput = paint;
story.oninput = () => {
  story.setCustomValidity('');
  paint();
};
draft.onsubmit = event => {
  event.preventDefault();
  if (!story.value.trim()) {
    story.setCustomValidity('请写下一句话。');
    story.reportValidity();
    return;
  }
  if (save.disabled) return;
  paint();
  const name = day.value + '-我的第一页.png';
  canvas.toBlob(blob => {
    if (!blob) {
      status.textContent = '无法导出，请换张照片再试。';
      return;
    }
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  });
};
launch.hidden = !ctx;
launch.onclick = () => {
  paint();
  editor.showModal();
};

function erqiBook() {
  const entry = document.querySelector('.friends');
  const book = document.querySelector('#erqi-book');
  if (!book.showModal) return;
  const pages = [...book.querySelectorAll('.book-spread')];
  const [prev, write, next] = book.querySelectorAll('.book-actions button');
  const gallery = book.querySelector('.book-actions a');
  const last = pages.length - 1;
  let current = 0;

  function turn(index) {
    const focused = document.activeElement;
    pages[current].hidden = true;
    current = index;
    pages[current].hidden = false;
    prev.disabled = index === 0;
    next.disabled = index === last;
    gallery.hidden = index === last && !launch.hidden;
    write.hidden = !gallery.hidden;
    if (next.disabled && (focused === next || focused === gallery)) (write.hidden ? gallery : write).focus();
    if ((prev.disabled && focused === prev) || (write.hidden && focused === write)) next.focus();
  }

  entry.href = '#erqi-book';
  entry.setAttribute('aria-haspopup', 'dialog');
  function openBook() {
    if (location.hash === entry.hash) {
      turn(0);
      book.showModal();
    } else if (book.open) book.close();
  }
  window.addEventListener('hashchange', openBook);
  book.addEventListener('close', () => {
    if (location.hash === entry.hash) history.replaceState(history.state, '', location.pathname + location.search);
  });
  prev.onclick = () => turn(current - 1);
  next.onclick = () => turn(current + 1);
  write.onclick = () => {
    book.close();
    launch.click();
  };
  enablePaging(book, book.querySelector('.book-pages'), prev, next);
  openBook();
}

erqiBook();
