const groups = document.querySelector('.directory-groups');
const wide = matchMedia('(min-width: 64rem)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function installScrollSpy() {
  const navLinks = [...document.querySelectorAll('.directory-nav a[href^="#"]')];
  const sections = navLinks
    .map((link) => document.getElementById(link.getAttribute('href').slice(1)))
    .filter(Boolean);
  if (!sections.length) return;

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  const nav = document.querySelector('.directory-nav');
  let current;
  function update() {
    // Two short groups can share the same scroll position at the bottom.
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const target = document.querySelector(':target')?.closest('.directory-group');
    const line = nav.offsetHeight + 24;
    const active = atEnd
      ? (target && target.getBoundingClientRect().top >= 0 ? target : sections.at(-1))
      : sections.findLast(section => section.getBoundingClientRect().top <= line) || sections[0];
    if (current !== active) {
      current = active;
      setActive(active.id);
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('hashchange', update);
  window.addEventListener('resize', update);
  update();
}

function installCatalogue() {
  const layout = document.createElement('div');
  layout.className = 'catalogue-layout';
  groups.before(layout);
  const proof = document.createElement('figure');
  proof.className = 'catalogue-proof';
  proof.setAttribute('aria-hidden', 'true');
  proof.innerHTML = '<div class="proof-image"></div><figcaption><strong></strong><span class="proof-caption"></span><p class="proof-desc"></p></figcaption>';
  layout.append(proof, groups);
  const mount = proof.firstElementChild;
  const rows = [...groups.querySelectorAll('.directory-item')];
  let selected;
  let requested;

  async function select(row) {
    if (!wide.matches || !row || !row.isConnected || row === requested) return;
    requested = row;
    const picture = row.querySelector('picture');
    const image = new Image();
    image.alt = '';
    image.src = picture.dataset.proof;
    try {
      await image.decode();
    } catch {
      if (requested === row) requested = null;
      return;
    }
    if (row !== requested || !wide.matches) return;
    selected?.classList.remove('showing-proof');
    row.classList.add('showing-proof');
    selected = row;
    mount.replaceChildren(image);
    proof.querySelector('strong').textContent = row.querySelector('strong').textContent;
    proof.querySelector('.proof-caption').textContent = picture.dataset.caption || '';
    proof.querySelector('.proof-desc').textContent = picture.dataset.desc || '';
    if (!reduced.matches) image.animate([
      { transform: 'translateY(9px) rotate(.7deg)', opacity: .65 },
      { transform: 'none', opacity: 1 },
    ], { duration: 260, easing: 'cubic-bezier(.22,.75,.26,1)' });
  }

  for (const type of ['pointerover', 'focusin']) {
    groups.addEventListener(type, event => select(event.target.closest('.directory-item')));
  }

  // Zero-layout scroll tracking via IntersectionObserver instead of elementFromPoint.
  const rowObserver = new IntersectionObserver(
    (entries) => {
      if (!wide.matches) return;
      const focused = document.activeElement?.closest('.directory-item');
      if (focused?.matches(':focus-visible')) return;
      const hit = entries.find((entry) => entry.isIntersecting);
      if (hit) select(hit.target);
    },
    { rootMargin: '-38% 0px -48% 0px', threshold: 0 },
  );
  rows.forEach((row) => rowObserver.observe(row));

  function resize() {
    if (wide.matches) select(selected || rows[0]);
    else requested = null;
  }
  wide.addEventListener('change', resize);
  resize();
}
if (groups) {
  installCatalogue();
  installScrollSpy();
}
