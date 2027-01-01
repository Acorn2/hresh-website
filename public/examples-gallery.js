const dataNode = document.getElementById('examples-data');
let frame = document.getElementById('demo-frame');
const canvas = document.getElementById('stage-canvas');
const openFull = document.getElementById('open-full-demo');
const prepHeading = document.getElementById('prep-heading');
const prepTagline = document.getElementById('prep-tagline');
const prepList = document.getElementById('prep-list');
const tabs = [...document.querySelectorAll('[data-demo-tab]')];
const viewportButtons = [...document.querySelectorAll('[data-viewport]')];

if (dataNode && frame && tabs.length) {
  const demos = JSON.parse(dataNode.textContent);
  const bySlug = new Map(demos.map((item) => [item.slug, item]));

  tabs[0].parentElement.setAttribute('role', 'tablist');
  for (const tab of tabs) {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', canvas.id);
  }

  function selectDemo(slug, updateHash = true) {
    const demo = bySlug.get(slug) || demos[0];
    for (const tab of tabs) {
      const active = tab.dataset.demoTab === demo.slug;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    }
    if (updateHash && location.hash !== `#${demo.slug}`) {
      history.pushState(null, '', `#${demo.slug}`);
    }

    const embedSrc = `${demo.path}?embed=1`;
    if (frame.getAttribute('src') !== embedSrc) {
      // A new browsing context keeps iframe navigation out of the gallery's Back stack.
      const nextFrame = frame.cloneNode(false);
      nextFrame.setAttribute('src', embedSrc);
      frame.replaceWith(nextFrame);
      frame = nextFrame;
    }
    frame.setAttribute('title', `${demo.title}预览`);
    canvas.setAttribute('aria-labelledby', demo.slug);
    openFull.setAttribute('href', demo.path);
    openFull.setAttribute('aria-label', `全屏浏览${demo.role}示例`);
    prepHeading.textContent = `${demo.role}建站，只需准备这 3 样`;
    prepTagline.textContent = demo.tagline;
    prepList.replaceChildren(...demo.prepItems.map((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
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

  const syncFromHash = () => selectDemo(location.hash.slice(1), false);
  syncFromHash();
  window.addEventListener('hashchange', syncFromHash);
}
