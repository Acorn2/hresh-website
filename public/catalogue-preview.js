const groups = document.querySelector('.directory-groups');
const wide = matchMedia('(min-width: 64rem)');
document.querySelectorAll('.screen-track').forEach(installGallery);
if (groups) installDirectory(groups);
installViewer();

function installDirectory(root) {
  const categories = document.querySelector('.directory-nav');
  const sections = [...root.querySelectorAll('.directory-group')];
  const cards = [...root.querySelectorAll('.work-card')];
  const items = [...root.querySelectorAll('.directory-item')];
  const picker = document.createElement('select');
  picker.setAttribute('aria-label', '按名称找作品');
  picker.add(new Option('找作品', ''));
  for (const card of cards) picker.add(new Option(card.querySelector('h3').textContent, '#' + card.id));
  categories.append(picker);

  function mark(links, id) {
    for (const link of links) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
  }

  // The HTML contains every card. Filtering and the desktop picker are optional.
  function select({ scroll = false, focus = false } = {}) {
    renderedHash = location.hash;
    const target = document.getElementById(location.hash.slice(1));
    const section = target?.closest('.directory-group') || sections[0];
    const card = target?.closest('.work-card') || section.querySelector('.work-card');
    for (const group of sections) group.hidden = group !== section;
    for (const entry of cards) entry.hidden = wide.matches && entry !== card;
    mark(categories.querySelectorAll('a'), section.id);
    mark(items, card.id);
    root.classList.add('is-ready');

    if (wide.matches) {
      const list = section.querySelector('.directory-index');
      const current = list.querySelector('[aria-current]');
      if (current.offsetTop < list.scrollTop || current.offsetTop + current.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = current.offsetTop - (list.clientHeight - current.offsetHeight) / 2;
      }
    }
    if (scroll) {
      const top = categories.offsetHeight + 14;
      const offset = card.getBoundingClientRect().top - top;
      if (offset < -2 || !wide.matches || offset > innerHeight * .4) window.scrollBy(0, offset);
    }
    if (focus) card.querySelector('h3').focus({ preventScroll: true });
  }

  function goTo(hash, focus) {
    const previous = root.querySelector('.directory-item[aria-current]');
    if (location.hash !== hash) history.pushState(null, '', hash);
    select({ scroll: true, focus });
    if (!previous?.hasAttribute('aria-current')) root.dispatchEvent(new Event('work-selected'));
  }

  function navigate(event) {
    const link = event.target.closest('.directory-nav a, .directory-item');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    goTo(link.hash, event.detail === 0);
  }
  let renderedHash;
  function syncRoute() {
    if (renderedHash === location.hash) return;
    select({ scroll: Boolean(location.hash) });
  }
  picker.addEventListener('change', () => {
    if (picker.value) goTo(picker.value, true);
    picker.selectedIndex = 0;
  });
  categories.addEventListener('click', navigate);
  root.addEventListener('click', navigate);
  window.addEventListener('popstate', syncRoute);
  window.addEventListener('hashchange', syncRoute);
  wide.addEventListener('change', () => select({ scroll: Boolean(location.hash) }));
  select({ scroll: Boolean(location.hash) });
}

function installGallery(track) {
  const gallery = track.parentElement;
  const slides = [...track.querySelectorAll('.screen')];
  const portraits = slides.map(slide => {
    const img = slide.querySelector('img');
    return Number(img.getAttribute('height')) > Number(img.getAttribute('width'));
  });
  const expand = gallery.closest('figure').querySelector('figcaption a');
  const caption = expand.previousElementSibling;
  const controls = document.createElement('div');
  controls.className = 'screen-controls';
  controls.innerHTML = `<button type="button"><span aria-hidden="true">←</span> 上一张</button>
    <span aria-live="polite" aria-atomic="true"></span>
    <button type="button">下一张 <span aria-hidden="true">→</span></button>`;
  const [prev, counter, next] = controls.children;
  gallery.prepend(controls);
  let pages, current, width;
  let active = 0;

  function select(page, index = page.first) {
    const focused = slides.indexOf(document.activeElement);
    current = page;
    active = index;
    slides.forEach((slide, i) => { slide.inert = i < page.first || i > page.last; });
    if (slides[focused]?.inert) slides[index].focus({ preventScroll: true });
    prev.setAttribute('aria-disabled', page === pages[0]);
    next.setAttribute('aria-disabled', page === pages[pages.length - 1]);
    const range = page.first === page.last ? page.first + 1 : `${page.first + 1}–${page.last + 1}`;
    counter.textContent = `${range} / ${slides.length}`;
    expand.href = slides[index].href;
    caption.textContent = slides.slice(page.first, page.last + 1)
      .map(slide => slide.querySelector('img').alt).join('　');
  }

  function align() {
    track.scrollTo({ left: current.offset * track.clientWidth, behavior: 'instant' });
  }

  function layout() {
    // Use half-width steps for consecutive portraits: [1, 2, 3] has stops at 1–2 and 2–3.
    const pairs = portraits.map((portrait, i) => wide.matches && portrait && portraits[i + 1]);
    pages = [];
    let offset = 0;
    slides.forEach((slide, i) => {
      const paired = pairs[i] || pairs[i - 1];
      slide.classList.toggle('is-paired', Boolean(paired));
      if (!paired || pairs[i]) pages.push({ first: i, last: pairs[i] ? i + 1 : i, offset });
      offset += paired ? .5 : 1;
    });
    controls.hidden = pages.length === 1;
    select(pages.find(page => page.last >= active), active);
    align();
  }

  function move(step) {
    const page = pages[pages.indexOf(current) + step];
    if (page) track.scrollTo({ left: page.offset * track.clientWidth });
  }

  layout();
  wide.addEventListener('change', layout);
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  gallery.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  track.addEventListener('previewclose', event => {
    const index = slides.indexOf(event.target);
    const page = event.target.inert ? pages.find(item => item.last >= index) : current;
    select(page, index);
    align();
  });
  new ResizeObserver(() => {
    if (width === track.clientWidth) return;
    width = track.clientWidth;
    if (width) align();
  }).observe(track);
  track.addEventListener('scroll', () => {
    if (!width || width !== track.clientWidth) return;
    const offset = track.scrollLeft / width;
    const nearest = pages.reduce((a, b) => Math.abs(a.offset - offset) <= Math.abs(b.offset - offset) ? a : b);
    if (nearest !== current) select(nearest);
  });
}

function installViewer() {
  const dialog = document.createElement('dialog');
  if (!dialog.showModal) return;
  dialog.className = 'work-viewer';
  dialog.setAttribute('aria-labelledby', 'viewer-title');
  dialog.innerHTML = `<form method="dialog"><strong id="viewer-title"></strong>
    <button autofocus aria-label="关闭大图">×</button></form>
    <img alt="">
    <p></p>
    <footer><button type="button">上一张</button><a target="_blank" rel="noopener">查看原图 ↗</a><button type="button">下一张</button></footer>`;
  document.body.append(dialog);
  const image = dialog.querySelector('img');
  const original = dialog.querySelector('a');
  const [prev, next] = dialog.querySelectorAll('footer button');
  let slides, current;

  function show(index) {
    current = (index + slides.length) % slides.length;
    const link = slides[current];
    const code = link.dataset.code;
    const source = link.querySelector('img');
    image.src = original.href = link.href;
    image.alt = source.alt;
    image.classList.toggle('phone-screen', source.classList.contains('phone-screen'));
    dialog.querySelector('strong').textContent = image.alt;
    dialog.classList.toggle('is-code', Boolean(code));
    dialog.querySelector('p').textContent = code ? '用微信扫一扫，或在微信中长按识别。也可以保存图片，再从扫一扫的相册中选择。' : '';
    prev.hidden = next.hidden = slides.length < 2;
    original.textContent = code ? '保存小程序码 ↓' : '查看原图 ↗';
    if (code) original.download = code + '.jpg';
    else original.removeAttribute('download');
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-expand]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const group = (link.closest('.diary-photos') || link.closest('figure'))?.querySelectorAll('.screen');
    slides = group?.length ? [...group] : [link];
    const index = slides.findIndex(slide => slide.href === link.href);
    show(index < 0 ? 0 : index);
    dialog.showModal();
  });
  prev.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  let start;
  image.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  image.addEventListener('touchend', event => {
    if (!start || slides.length < 2) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(44, Math.abs(dy) * 1.5)) show(current + (dx < 0 ? 1 : -1));
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') prev.click();
    if (event.key === 'ArrowRight') next.click();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (slides.length < 2) return;
    slides[current].dispatchEvent(new Event('previewclose', { bubbles: true }));
  });
}
