const template = document.getElementById('scene');
const figure = template.closest('figure');
const scene = template.content.firstElementChild;
const canvas = scene.querySelector('canvas');
const sprite = scene.querySelector('.specimen-model img');
const play = figure.querySelector('.play');
const poster = figure.querySelector('.poster');
const picture = figure.querySelector('picture');
const label = figure.querySelector('.cover-label');
const caption = label.textContent;
const duration = canvas ? 10000 : 4500;
let elapsed = 0;
let previous = 0;
let frame = 0;
let visible = false;
let playing = false;
let prepared = false;
let paint;
let size = 0;

function draw() {
  const time = elapsed / duration;
  const t = Math.max(0, Math.min(1, (time - .12) / .76));
  const progress = t * t * (3 - 2 * t);
  if (sprite) {
    const index = Math.round(progress * 35);
    sprite.style.transform = `translate(${-(index % 6) * 100 / 6}%, ${-Math.floor(index / 6) * 100 / 6}%)`;
  } else if (paint) {
    paint(elapsed / 1000, 0, 0, size);
  } else {
    scene.style.setProperty('--p', progress);
  }
}

function tick(now) {
  if (previous) elapsed = Math.min(duration, elapsed + now - previous);
  previous = now;
  draw();
  if (elapsed < duration) frame = requestAnimationFrame(tick);
  else {
    playing = false;
    update();
  }
}

function update() {
  cancelAnimationFrame(frame);
  previous = 0;
  if (!prepared) return;
  if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
  play.textContent = playing ? '暂停' : scene.hidden ? '播放演示' : elapsed === duration ? '重播演示' : '继续播放';
}

async function prepareGlobe() {
  try {
    const { createGlobe } = await import('./globe.js');
    paint = await createGlobe(canvas);
  } catch {
    // The aligned earth image is also the fallback if WebGL or its texture is unavailable.
    return;
  }
  if (!paint) return;
  const globe = canvas.parentElement;
  const resize = new ResizeObserver(([entry]) => {
    size = entry.contentRect.width;
    if (!size) return;
    canvas.width = canvas.height = Math.round(size * Math.min(devicePixelRatio, 1.25));
    draw();
  });
  resize.observe(globe);
  globe.classList.add('has-renderer');
  canvas.hidden = false;
  canvas.addEventListener('webglcontextlost', () => {
    resize.disconnect();
    paint = null;
    globe.classList.remove('has-renderer');
    canvas.hidden = true;
    globe.querySelector('.place-pin').style.removeProperty('transform');
  });
}

play.addEventListener('click', async () => {
  if (play.hasAttribute('aria-disabled')) return;
  if (!prepared) {
    if (!scene.isConnected) {
      template.replaceWith(scene);
    } else {
      // Decoding a broken image again does not initiate another request.
      for (const img of scene.querySelectorAll('img')) {
        if (img.complete && !img.naturalWidth) img.src = img.src;
      }
    }
    play.setAttribute('aria-disabled', 'true');
    play.textContent = '载入中…';
    try {
      await Promise.all([...scene.querySelectorAll('img')].map(img => img.decode()));
    } catch {
      label.textContent = '暂时无法加载演示，可以重试。';
      play.textContent = '重新加载';
      play.removeAttribute('aria-disabled');
      return;
    }
    if (canvas) await prepareGlobe();
    play.removeAttribute('aria-disabled');
    prepared = true;
  }
  if (elapsed === duration) elapsed = 0;
  scene.hidden = poster.hidden = false;
  label.textContent = scene.getAttribute('aria-label');
  figure.classList.add('show-demo');
  picture.setAttribute('aria-hidden', 'true');
  playing = !playing;
  update();
});
poster.addEventListener('click', () => {
  playing = false;
  elapsed = 0;
  scene.hidden = poster.hidden = true;
  figure.classList.remove('show-demo');
  picture.removeAttribute('aria-hidden');
  label.textContent = caption;
  update();
  play.focus({ preventScroll: true });
});
document.addEventListener('visibilitychange', update);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  update();
}).observe(figure);

scene.hidden = true;
label.setAttribute('aria-live', 'polite');
figure.querySelector('.scene-tools').hidden = false;
