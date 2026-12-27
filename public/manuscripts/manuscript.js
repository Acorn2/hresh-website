const clamp = v => Math.max(0, Math.min(1, v));
const canvas = document.querySelector('#drawing');
let paint;
const sheet = document.querySelector('.sheet');
const track = document.querySelector('.scroll-track');
const captions = [...document.querySelectorAll('.caption')];
const buttons = [...document.querySelectorAll('[data-frame]')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const pages = ['链接', '归入列表', '真实界面', '散落的名签', '科摩罗关系图', '视频出处'];
const descriptions = [
  '来自哔哩哔哩、微博和小红书的三张待归档链接',
  '链接沿对位线汇入手机的最近打开列表',
  'LinkBox 真实 iOS 首页，显示最近打开与最近保存的链接',
  '四张名签散在纸面上：印度洋、莫罗尼、阿卜杜拉和乔哈尔',
  '科摩罗位于印度洋，首都是莫罗尼。阿卜杜拉是首任总统，乔哈尔曾任总统。',
  '科摩罗国家档案连接四张名签，视频出处为小约翰可汗《奇葩小国》第三集。',
];
const chapterLinks = [...document.querySelectorAll('.folio a')];
const turnStart = .43, turnEnd = .55;
const stops = [0, turnStart*.52, turnStart, turnEnd, turnEnd+(1-turnEnd)*.65, 1];
let pending = false, active = -1;
function render() {
  pending=false;
  const distance=track.offsetHeight-sheet.offsetHeight;
  const p=distance>0?clamp(-track.getBoundingClientRect().top/distance):0;
  const archive = p >= (turnStart+turnEnd)/2;
  const linkProgress=clamp(p/turnStart);
  const archiveProgress=clamp((p-turnEnd)/(1-turnEnd));
  const stage=archive
    ? (archiveProgress<.28 ? 3 : archiveProgress<.82 ? 4 : 5)
    : (linkProgress<.27 ? 0 : linkProgress<.82 ? 1 : 2);
  if(active!==stage){
    active=stage;
    sheet.dataset.act=archive?'archive':'linkbox';
    document.querySelector('#project-entry').href=archive?'/products/tongliao-universe/':'/products/linkbox/';
    captions.forEach((c,i)=>{c.classList.toggle('current',i===stage);c.inert=i!==stage;c.setAttribute('aria-hidden',String(i!==stage));});
    buttons.forEach((b,i)=>{
      b.hidden=(i>=3)!==archive;
      if(i===stage)b.setAttribute('aria-current','step');
      else b.removeAttribute('aria-current');
    });
    chapterLinks.forEach((a,i)=>{
      if(i===Number(archive))a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
    document.querySelector('#folio').textContent='FIG. 0'+(stage+1);
    document.querySelector('#stage-name').textContent=pages[stage];
    document.querySelector('#hint').textContent=stage===5?'向上回看':stage===2?'下滑看第二幕':'滚动查看';
    document.querySelector('.scroll-arrow').textContent=stage===5?'↑':'↓';
    canvas.setAttribute('aria-label',descriptions[stage]);
  }
  sheet.style.setProperty('--progress',p);
  const reduced = reducedMotion.matches;
  paint?.({
    linkProgress: reduced ? stops[stage]/turnStart : linkProgress,
    archiveProgress: reduced ? clamp((stops[stage]-turnEnd)/(1-turnEnd)) : archiveProgress,
    turnProgress: reduced ? Number(archive) : (p-turnStart)/(turnEnd-turnStart),
  });
}
function requestRender(){if(!pending){pending=true;requestAnimationFrame(render);}}
function goToFrame(i, instant=false) {
  const start=window.scrollY+track.getBoundingClientRect().top;
  window.scrollTo({top:start+stops[i]*(track.offsetHeight-sheet.offsetHeight),behavior:instant||reducedMotion.matches?'instant':'smooth'});
}
buttons.forEach((button,i)=>{
  button.addEventListener('click',()=>goToFrame(i));
  button.disabled=false;
});
function followChapter(instant) {
  const chapterStart = { '#tongliao': 3, '#linkbox': 0 }[location.hash];
  if (chapterStart === undefined) return;
  const frame = Number(new URLSearchParams(location.search).get('frame'));
  const offset = instant && [1, 2, 3].includes(frame) ? frame - 1 : 0;
  goToFrame(chapterStart + offset, instant);
}
chapterLinks.forEach(link=>link.addEventListener('click',event=>{
  if(location.hash===link.hash && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey){
    event.preventDefault();
    followChapter(false);
  }
}));
addEventListener('hashchange',()=>followChapter(false));
followChapter(true);
addEventListener('scroll',requestRender,{passive:true});
new ResizeObserver(requestRender).observe(canvas);
reducedMotion.addEventListener('change',requestRender);
document.fonts.ready.then(requestRender);
requestRender();

// The controls and captions work even while the canvas modules are loading.
import('./drawings.js').then(({ createManuscriptDrawing })=>{
  paint=createManuscriptDrawing(canvas, requestRender);
  requestRender();
}).catch(()=>{
  // Keep the captions and navigation usable without the drawing.
});
