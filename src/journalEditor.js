import decoderUrl from 'libheif-js/libheif/libheif.js?url';
import './journalEditor.css';
import { paintCard } from './journalCard.js';

const editor = document.querySelector('#editor');
const draft = editor.querySelector('#draft');
const { day, story, photo, theme, pet, credit } = draft.elements;
const remove = editor.querySelector('#remove-photo');
const photoRow = draft.querySelector('.photo-row');
const thumb = draft.querySelector('#photo-thumb');
const photoAction = draft.querySelector('#photo-action');
const photoDetail = draft.querySelector('#photo-detail');
const formats = photoDetail.textContent;
const storyCount = draft.querySelector('#story-count');
const status = draft.querySelector('[role=status]');
const preview = draft.querySelector('[type=submit]');
const ctx = editor.querySelector('.editor-grid > canvas').getContext('2d');
const grid = editor.querySelector('.editor-grid');
const result = editor.querySelector('.finished');
const output = result.querySelector('img');
const message = result.querySelector('[role=status]');
const download = result.querySelector('a');
const send = result.querySelector('#send-card');
let picture, shareFile, pending, revision = 0;

function localDay() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
}

function paint() {
  const today = localDay();
  const isPet = theme.value === 'pet';
  storyCount.textContent = `${story.value.length} / ${story.maxLength}`;
  editor.querySelector('#pet-field').hidden = !isPet;
  editor.querySelector('#day-label').textContent = isPet ? '到家那天' : '哪一天？';
  if (isPet) day.max = today;
  else day.removeAttribute('max');
  story.placeholder = {
    day: '那天，朋友们来家里吃饭。', pet: '第一次接它回家时……', milestone: '那天，我做出了第一个产品。',
  }[theme.value];
  paintCard(ctx, {
    theme: theme.value, day: day.validity.valid ? day.value : today, today,
    pet: pet.value.trim(), story: story.value.trim().replace(/\s+/gu, ' '), picture, credit: credit.checked,
  });
}

// Start a worker only if native decoding failed for a HEIF file.
function decodeHeif(file) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./heif.worker.js', import.meta.url));
    function finish(pixels) {
      worker.terminate();
      clearTimeout(timer);
      pending = null;
      if (pixels) resolve(createImageBitmap(pixels));
      else reject(new Error('HEIF decode failed'));
    }
    const timer = setTimeout(() => finish(null), 45000);
    pending = () => finish(null);
    worker.onmessage = event => finish(event.data);
    worker.onerror = pending;
    worker.postMessage({ file, decoderUrl });
  });
}

function setPhoto(image, name) {
  const thumbnail = thumb.getContext('2d');
  thumbnail.clearRect(0, 0, thumb.width, thumb.height);
  if (image) {
    const side = Math.min(image.width, image.height);
    thumbnail.drawImage(image, (image.width - side) / 2, (image.height - side) / 2,
      side, side, 0, 0, thumb.width, thumb.height);
  }
  picture?.close?.();
  picture = image;
  photoRow.classList.toggle('has-photo', Boolean(image));
  thumb.hidden = !image;
  photoAction.textContent = image ? '更换照片' : '添加照片';
  photoDetail.textContent = name || formats;
  status.textContent = '';
  paint();
}

function setReading(reading) {
  preview.disabled = reading;
  remove.hidden = !reading && !picture;
  remove.textContent = reading ? '取消' : '移除';
  remove.setAttribute('aria-label', reading ? '取消读取照片' : '移除照片');
}

async function loadPhoto() {
  const file = photo.files[0];
  if (!file) return;
  const id = ++revision;
  pending?.();
  setReading(true);
  status.textContent = '正在本机读取照片…';
  const url = URL.createObjectURL(file);
  try {
    const heif = /^image\/hei[cf]$/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
    const supported = ['image/png', 'image/jpeg', 'image/webp'].includes(file.type)
      || /\.(?:jpe?g|png|webp)$/i.test(file.name);
    if (!heif && !supported) throw new Error();
    let image = new Image();
    image.src = url;
    try {
      await image.decode();
    } catch {
      if (!heif || id !== revision) throw new Error();
      status.textContent = '正在本机转换 HEIC 照片，请稍候…';
      image = await decodeHeif(file);
    }
    if (id !== revision) return image.close?.();
    setPhoto(image, file.name);
  } catch {
    if (id !== revision) return;
    photo.value = '';
    status.textContent = picture ? '新照片打不开，已保留原来的照片。' : '这张照片打不开，请换一张照片或只保存文字。';
  } finally {
    URL.revokeObjectURL(url);
    if (id === revision) setReading(false);
  }
}

photo.onchange = loadPhoto;
remove.onclick = () => {
  ++revision;
  pending?.();
  photo.value = '';
  if (preview.disabled) status.textContent = '';
  else setPhoto(null);
  setReading(false);
  photo.focus();
};
draft.oninput = event => {
  if (event.target === photo) return;
  story.setCustomValidity('');
  paint();
};

function showResult(ready) {
  grid.hidden = ready;
  result.hidden = !ready;
  editor.classList.toggle('previewing', ready);
  editor.querySelector('#editor-title span').textContent = ready ? '我的纪念卡' : '我的第一页';
  editor.scrollTop = 0;
  (ready ? download : preview).focus({ preventScroll: true });
}

draft.onsubmit = event => {
  event.preventDefault();
  if (!story.value.trim()) {
    story.setCustomValidity('请写下一句话。');
    story.reportValidity();
    return;
  }
  if (preview.disabled) return;
  paint();
  const name = day.value + '-我的纪念卡.png';
  const id = revision;
  ctx.canvas.toBlob(blob => {
    if (!editor.open || id !== revision) return;
    if (!blob) {
      status.textContent = '无法生成，请换张照片再试。';
      return;
    }
    if (shareFile) URL.revokeObjectURL(output.src);
    shareFile = new File([blob], name, { type: blob.type });
    output.src = download.href = URL.createObjectURL(blob);
    download.download = name;
    send.hidden = !navigator.share || !navigator.canShare?.({ files: [shareFile] });
    message.textContent = matchMedia('(pointer: coarse)').matches
      ? '也可以长按卡片，保存到相册。'
      : `PNG 图片 · ${ctx.canvas.width} × ${ctx.canvas.height} 像素`;
    showResult(true);
  });
};
download.onclick = () => {
  message.textContent = matchMedia('(pointer: coarse)').matches
    ? '若未下载，请长按卡片保存。'
    : '已请求下载，请查看浏览器下载记录。';
};
send.onclick = async () => {
  try {
    await navigator.share({ files: [shareFile] });
  } catch (error) {
    if (error.name !== 'AbortError') message.textContent = '分享未完成，请先保存图片。';
  }
};
editor.querySelector('#edit-again').onclick = () => showResult(false);

day.value = localDay();
if (document.querySelector('#memories')) theme.value = 'pet';
if (ctx && editor.showModal) {
  let opener;
  for (const launch of document.querySelectorAll('#write-page, [data-write]')) {
    launch.hidden = false;
    launch.setAttribute('aria-haspopup', 'dialog');
    launch.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = launch;
      if (editor.classList.contains('previewing')) {
        grid.hidden = false;
        result.hidden = true;
        editor.classList.remove('previewing');
        editor.querySelector('#editor-title span').textContent = '我的第一页';
      }
      paint();
      editor.showModal();
    };
  }
  editor.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}
