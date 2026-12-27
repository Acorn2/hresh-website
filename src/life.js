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
