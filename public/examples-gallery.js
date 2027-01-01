const dataNode = document.getElementById('examples-data');
const frame = document.getElementById('demo-frame');
const canvas = document.getElementById('stage-canvas');
const personaTitle = document.getElementById('stage-persona');
const styleLabel = document.getElementById('stage-style');
const openFull = document.getElementById('open-full-demo');
const prepHeading = document.getElementById('prep-heading');
const prepTagline = document.getElementById('prep-tagline');
const prepList = document.getElementById('prep-list');
const tabs = [...document.querySelectorAll('[data-demo-tab]')];
const viewportButtons = [...document.querySelectorAll('[data-viewport]')];

if (dataNode && frame && tabs.length) {
  const demos = JSON.parse(dataNode.textContent);
  const bySlug = new Map(demos.map((item) => [item.slug, item]));

  function selectDemo(slug, updateHash = true) {
    const demo = bySlug.get(slug) || demos[0];
    for (const tab of tabs) {
      const active = tab.dataset.demoTab === demo.slug;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    const embedSrc = `${demo.path}?embed=1`;
    if (frame.getAttribute('src') !== embedSrc) {
      frame.setAttribute('src', embedSrc);
    }
    frame.setAttribute('title', `${demo.title}预览`);
    personaTitle.textContent = demo.persona;
    styleLabel.textContent = demo.styleLabel;
    openFull.setAttribute('href', demo.path);
    openFull.textContent = `全屏逛${demo.role}示例 ↗`;
    prepHeading.textContent = `${demo.role}建站，只需准备这 3 样`;
    prepTagline.textContent = demo.tagline;
    prepList.replaceChildren(...demo.prepItems.map((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
    if (updateHash && location.hash !== `#${demo.slug}`) {
      history.replaceState(null, '', `#${demo.slug}`);
    }
  }

  for (const tab of tabs) {
    tab.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectDemo(tab.dataset.demoTab, true);
    });
    tab.addEventListener('keydown', (event) => {
      const current = tabs.indexOf(tab);
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        const next = tabs[(current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        next.focus();
        selectDemo(next.dataset.demoTab, true);
      }
    });
  }

  for (const button of viewportButtons) {
    button.addEventListener('click', () => {
      const mobile = button.dataset.viewport === 'mobile';
      canvas.classList.toggle('is-mobile', mobile);
      for (const item of viewportButtons) {
        item.setAttribute('aria-pressed', String(item === button));
      }
    });
  }

  const initial = location.hash.slice(1);
  if (bySlug.has(initial)) selectDemo(initial, false);
  window.addEventListener('hashchange', () => {
    const hash = location.hash.slice(1);
    if (bySlug.has(hash)) selectDemo(hash, false);
  });
}
