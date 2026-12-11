const groups = document.querySelector('.directory-groups');
const wide = matchMedia('(min-width: 64rem)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function installCatalogue() {
  const layout = document.createElement('div');
  layout.className = 'catalogue-layout';
  groups.before(layout);
  const proof = document.createElement('figure');
  proof.className = 'catalogue-proof';
  proof.setAttribute('aria-hidden', 'true');
  proof.innerHTML = '<div class="proof-image"></div><figcaption><strong></strong><span></span></figcaption>';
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
    mount.style.setProperty('--cover-transition', picture.style.getPropertyValue('--cover-transition') || 'none');
    mount.replaceChildren(image);
    proof.querySelector('strong').textContent = row.querySelector('strong').textContent;
    proof.querySelector('figcaption span').textContent = picture.dataset.caption;
    if (!reduced.matches) image.animate([
      { transform: 'translateY(9px) rotate(.7deg)', opacity: .65 },
      { transform: 'none', opacity: 1 },
    ], { duration: 260, easing: 'cubic-bezier(.22,.75,.26,1)' });
  }

  for (const type of ['pointerover', 'focusin']) {
    groups.addEventListener(type, event => select(event.target.closest('.directory-item')));
  }
  // As the list travels past the stationary proof, follow the row at its centre.
  let pending = false;
  function sampleVisibleRow() {
    pending = false;
    if (!wide.matches) return;
    const rect = groups.getBoundingClientRect();
    const y = Math.min(innerHeight * .42, rect.bottom - 4);
    if (y < Math.max(0, rect.top)) return;
    const focused = document.activeElement?.closest('.directory-item');
    if (focused?.matches(':focus-visible')) return;
    const row = document.elementFromPoint(rect.left + rect.width / 2, y)?.closest('li')?.querySelector('.directory-item');
    if (row && groups.contains(row)) select(row);
  }
  function onScroll() {
    if (!pending && wide.matches) { pending = true; requestAnimationFrame(sampleVisibleRow); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  function resize() {
    if (wide.matches) select(selected || rows[0]);
    else requested = null;
  }
  wide.addEventListener('change', resize);
  resize();
}
if (groups) installCatalogue();
