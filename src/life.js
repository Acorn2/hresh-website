import { enableViewer } from './photoViewer.js';
import './life.css';
import './journalEditor.js';
import { togetherDays } from './together.js';

document.querySelector('#together').textContent = '· 一起生活的第 ' + togetherDays + ' 天';

// Reopen a manually collapsed note even when the URL hash hasn't changed.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href="#invite"], a[href="#channel"]');
  if (link) document.querySelector(link.hash).open = true;
});

function openNote() {
  if (location.hash === '#erqi-book') {
    location.replace('/erqi/');
    return;
  }
  const note = document.getElementById(location.hash.slice(1));
  if (note?.matches('.scrapbook details')) note.open = true;
}
openNote();
window.addEventListener('hashchange', openNote);

enableViewer([...document.querySelectorAll('.print')].sort((a,b) => a.dataset.date.localeCompare(b.dataset.date)));

const railLinks = [...document.querySelectorAll('.home-rail a')];
if (railLinks.length) {
  const railSections = railLinks
    .map(link => [link, document.getElementById(link.hash.slice(1))])
    .filter(([, target]) => Boolean(target));
  let ticking = false;
  function syncHomeRail() {
    ticking = false;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 48;
    let active = railSections[0]?.[0];
    if (atBottom) {
      active = railSections[railSections.length - 1]?.[0];
    } else {
      const marker = window.innerHeight * 0.34;
      for (const [link, target] of railSections) {
        if (target.getBoundingClientRect().top <= marker) active = link;
      }
    }
    for (const [link] of railSections) {
      if (link === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(syncHomeRail);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  window.addEventListener('hashchange', syncHomeRail);
  syncHomeRail();
}
