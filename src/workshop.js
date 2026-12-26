const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function flip(element) {
  if (!reduced.matches) element.animate([
    { opacity: .4, transform: 'perspective(320px) rotateX(-15deg) translateY(6px)' },
    { opacity: 1, transform: 'none' },
  ], { duration: 240, easing: 'ease-out' });
}

function gashapon() {
  const machine = document.querySelector('.gashapon');
  const dispenser = machine.querySelector('.dispenser');
  const crank = machine.querySelector('.crank');
  const result = machine.querySelector('.prize-card');
  const count = machine.querySelector('.discovered b');
  const cards = [...machine.querySelector('template').content.querySelectorAll('[data-fragment]')];
  const key = 'hresh-journal-pages';
  const name = card => card.dataset.fragment;
  const discovered = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) {
      for (const item of saved) {
        if (cards.some(card => name(card) === item)) discovered.add(item);
      }
    }
  } catch { /* Storage is optional. */ }

  function reveal(card) {
    const link = card.cloneNode(true);
    machine.querySelector('.invitation').hidden = true;
    result.replaceChildren(link);
    if (!reduced.matches) link.animate([
      { opacity: .35, transform: 'perspective(480px) translate(-30%,35%) rotateY(-78deg) scale(.45)' },
      { opacity: 1, transform: 'none' },
    ], { duration: 330, easing: 'cubic-bezier(.2,.8,.25,1)' });
    crank.querySelector('.turn span').textContent = '再扭一颗';
    // Keep the newest draw last so the next visit also avoids a repeat.
    discovered.delete(name(card));
    discovered.add(name(card));
    count.textContent = discovered.size;
    try { localStorage.setItem(key, JSON.stringify([...discovered])); } catch { /* Keep in memory. */ }
  }

  async function spin() {
    const timing = { duration: 440, easing: 'ease-in-out' };
    crank.querySelector('.knob').animate({ transform: ['rotate(0)', 'rotate(180deg)'] }, timing);
    crank.querySelector('.capsules').animate([
      { transform: 'none' }, { transform: 'translate(-4px,-7px) rotate(-4deg)' },
      { transform: 'translate(4px,1px)' }, { transform: 'translate(-2px,-4px) rotate(3deg)' },
      { transform: 'none' },
    ], timing);
    await crank.querySelector('.prize').animate([
      { transform: 'translate(171px,248px) scale(0)' },
      { transform: 'translate(204px,222px) rotate(55deg) scale(.95)', offset: .27 },
      { transform: 'translate(224px,283px) rotate(120deg)', offset: .57 },
      { transform: 'translate(239px,248px) rotate(170deg)', offset: .78 },
      { transform: 'translate(253px,281px) rotate(225deg) scale(.6)' },
    ], { duration: 480, delay: 290 }).finished;
  }

  crank.addEventListener('click', async () => {
    if (crank.hasAttribute('aria-disabled')) return;
    const last = [...discovered].at(-1);
    const pool = cards.filter(card => discovered.size < cards.length ? !discovered.has(name(card)) : name(card) !== last);
    const choices = discovered.size ? pool : pool.filter(card => card.dataset.kind === 'life');
    const card = choices[Math.floor(Math.random() * choices.length)] || cards[0];
    crank.setAttribute('aria-disabled', 'true');
    try {
      if (!reduced.matches && crank.animate) await spin();
    } finally {
      crank.removeAttribute('aria-disabled');
      reveal(card);
    }
  });
  count.textContent = discovered.size;
  machine.querySelector('.pick').hidden = true;
  dispenser.hidden = false;
}

function greet() {
  const friends = document.querySelector('.friends');
  const person = friends.querySelector('.person');
  const corgi = friends.querySelector('.corgi');
  const bubble = friends.querySelector('.bubble');
  const lines = ['汪！再摸一下嘛～', '我叫二七，四月二十七号到的家。', '点右上角的月亮，有秘密星河哦！', '我请客，赫什做饭！', '今天也要记得遛我呀。'];
  const frames = ['run-1', 'run-2', 'run-3', 'run-2', 'run-1', 'run-2', 'run-3', 'arrive'];
  const path = (who, pose) => `/optimized/hresh-${who}-${pose}.png`;
  let line = 0;
  let step;
  let reset;

  friends.disabled = false;
  for (const pose of new Set(frames)) new Image().src = path('corgi', pose);
  for (const pose of ['greet', 'wave']) new Image().src = path('person', pose);
  friends.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' && !reduced.matches && !bubble.textContent) person.src = path('person', 'greet');
  });
  friends.addEventListener('pointerleave', () => {
    if (!bubble.textContent) person.src = path('person', 'idle');
  });
  friends.addEventListener('click', () => {
    clearTimeout(step);
    clearTimeout(reset);
    friends.classList.add('talking');
    bubble.textContent = lines[line++ % lines.length];
    person.src = path('person', 'wave');
    let index = 0;
    function run() {
      if (reduced.matches || index === frames.length) {
        corgi.src = path('corgi', 'sit');
        return;
      }
      corgi.src = path('corgi', frames[index++]);
      step = setTimeout(run, index === frames.length ? 350 : 95);
    }
    run();
    reset = setTimeout(() => {
      friends.classList.remove('talking');
      bubble.textContent = '';
      person.src = path('person', 'idle');
    }, 2600);
  });
}

function readCover() {
  const button = document.querySelector('.disguise');
  const novel = document.querySelector('.novel');
  const report = document.querySelector('.report');
  button.hidden = false;
  button.addEventListener('click', () => {
    novel.hidden = !novel.hidden;
    report.hidden = !novel.hidden;
    button.textContent = novel.hidden ? '切回摸鱼' : '老板来了！';
    flip(novel.hidden ? report : novel);
  });
}

function drawClue() {
  // Same four name cards and source as public/manuscripts/archive.js.
  const clues = [
    ['莫罗尼', '科摩罗的首都'],
    ['阿卜杜拉', '科摩罗的首任总统'],
    ['印度洋', '科摩罗所在的海域'],
    ['乔哈尔', '曾任科摩罗总统'],
  ];
  const card = document.querySelector('.dossier');
  const draw = card.querySelector('.draw');
  let index = 0;
  draw.hidden = false;
  draw.addEventListener('click', () => {
    index = (index + 1) % clues.length;
    card.querySelector('small').textContent = `线索 0${index + 1} / 04`;
    card.querySelector('strong').textContent = clues[index][0];
    card.querySelector('p').textContent = clues[index][1];
    flip(card.querySelector('div'));
  });
}

function fireworks() {
  const sky = document.querySelector('.sky');
  const canvas = sky.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const colors = ['#ffd17c', '#ff8cab', '#73ceff', '#bf9dff', '#85ffdb'];
  let count = 0;
  let frame;
  let bursts = [];
  let width, height;

  function burst(x, y, r, color, progress, rays) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = ctx.shadowColor = color;
    ctx.shadowBlur = progress === 1 ? 3 : 0;
    ctx.lineCap = 'round';
    for (let i = 0; i < rays; i++) {
      ctx.rotate(2 * Math.PI / rays);
      const length = r * (.76 + .24 * Math.sin(i * 37)) * (1 - (1 - progress) ** 3);
      ctx.lineWidth = i % 3 === 0 ? 1.8 : 1.2;
      ctx.setLineDash([length * .28, 3, 1, 3, 1, 2]);
      ctx.beginPath();
      ctx.moveTo(0, length);
      ctx.lineTo(0, length * (progress === 1 ? .21 : .18 + progress * .7));
      ctx.stroke();
    }
    ctx.restore();
  }

  function paint(now) {
    ctx.clearRect(0, 0, width, height);
    bursts = bursts.filter(b => now - b.start < 1150);
    if (!bursts.length) {
      sky.querySelector('.sky-hint').hidden = false;
      burst(width * .32, height * .38, 57, colors[0], 1, 34);
      burst(width * .68, height * .48, 47, colors[1], 1, 29);
      burst(width * .49, height * .62, 24, colors[2], 1, 19);
      return;
    }
    for (const b of bursts) {
      const t = Math.max(0, now - b.start) / 1150;
      ctx.globalAlpha = Math.min(1, (1 - t) * 2);
      burst(b.x, b.y + 38 * t * t, b.size, b.color, t, 36);
    }
    ctx.globalAlpha = 1;
    if (bursts.length) frame = requestAnimationFrame(paint);
  }

  function resize() {
    const scale = Math.min(2, window.devicePixelRatio);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    cancelAnimationFrame(frame);
    bursts = [];
    paint(performance.now());
  }
  new ResizeObserver(resize).observe(sky);
  reduced.addEventListener('change', resize);
  sky.disabled = false;
  sky.addEventListener('click', event => {
    const rect = canvas.getBoundingClientRect();
    const x = event.detail ? event.clientX - rect.left : width / 2;
    const y = event.detail ? event.clientY - rect.top : height / 2;
    const color = colors[count++ % colors.length];
    sky.querySelector('.burst-count').textContent = count + ' 朵';
    sky.querySelector('.sky-hint').hidden = true;
    if (reduced.matches) {
      ctx.clearRect(0, 0, width, height);
      burst(x, y, 52, color, 1, 24);
      return;
    }
    bursts.push({ x, y, color, size: 48 + Math.random() * 42, start: performance.now() });
    if (bursts.length > 8) bursts.shift();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paint);
  });
}

gashapon();
greet();
readCover();
drawClue();
fireworks();
