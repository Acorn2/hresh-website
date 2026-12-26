import { escapeHtml } from './portfolioDirectory.js';

export const viewer = `<dialog class="paper-dialog" id="viewer" aria-label="生活相册">
      <form method="dialog"><button aria-label="关闭相册" autofocus>×</button></form>
      <img alt="">
      <div class="paging">
        <button type="button" aria-label="上一张">←</button>
        <div aria-live="polite"><small></small><strong></strong></div>
        <button type="button" aria-label="下一张">→</button>
      </div>
    </dialog>`;

export const invitation = `<details id="invite">
  <summary><svg aria-hidden="true" viewBox="0 0 32 24"><rect x="1" y="1" width="30" height="22" rx="3" fill="#ffe599"/><path d="M2 3l14 11L30 3M2 21l10-10m8 0 10 10" fill="none"/></svg>拆开二七的邀请函</summary>
  <blockquote>
    <p>亲爱的小伙伴们：</p>
    <p>在这春光明媚的日子里，为了促进我们之间的友谊，你们的朋友二七诚挚邀请你们携带家长于 2024 年 4 月 27 日中午到我家赴宴，庆祝我到家一周年，和我一起共享大餐。我们不见不散哦，期待你们的到来！</p>
    <p>PS：此条消息由我的家长代发，请你们的家长代收并通知你们。</p>
    <footer>你们的好朋友　二七<br>2024.04.26</footer>
    <small>节选 · 称呼和地址已隐去</small>
  </blockquote>
</details>`;

const groups = {
  all: '全部',
  erqi: '二七成长',
  kitchen: '赫什的厨房',
};

const erqi = ['erqi'];
const kitchen = ['kitchen'];
const photos = [
  // 二七按成长顺序排列，缺少拍摄日期的照片只估排位置。
  ['claws', '2023.05.27', erqi, '小龙虾举起了钳子', '到家一个月，二七和一只举着钳子的小龙虾都在木地板上'],
  ['wink', '2023.06.27', erqi, '眨了一下眼', '到家两个月，二七坐在小风扇旁边，眯起了一只眼睛'],
  ['ears', '', erqi, '一对大耳朵', '草地上的二七竖着耳朵，伸着长长的舌头'],
  ['red-coat', '', erqi, '红衣服，白爪子', '二七穿着白边红衣服，在阳光下朝镜头吐着舌头'],
  ['snow', '2024.02.22', erqi, '雪地里的小脚印', '夜里二七站在围栏旁边，雪地上留着一串脚印'],
  ['smile', '', erqi, '回头看我', '二七穿着粉色胸背，站在草地上回头看'],
  ['bed', '', erqi, '在窝里回个头', '二七趴在灰色狗窝里回头看，身边露出一个条纹玩具'],
  ['sunlight', '2025.01.29', erqi, '影子也有尖耳朵', '穿红衣服的二七站在阳光下，影子落在脚边'],
  ['scooter', '2025.08.02', erqi, '专属座位', '二七坐在黄色电动车的踏板上，抬头看着镜头'],
  ['ball', '2026.04.25', erqi, '小黄帽，蓝皮球', '二七戴着小黄帽和粉色围脖，在草地上叼着一只蓝球'],

  ['feast', '2024.04.27', kitchen, '二七请客，我掌勺', '二七到家一周年，我请朋友来家里吃饭，摆了满满一桌菜'],
  ['fried-rice', '2021.10.17', kitchen, '炒饭配螃蟹', '蛋炒饭、螃蟹和两盘青菜摆在一起'],
  ['steam', '2021.09.25', kitchen, '热气还没散', '双耳锅里冒着热气，旁边摆了三盘家常菜'],
  ['soup', '2021.09.19', kitchen, '炖一锅藕汤', '一锅莲藕汤和一大盘配了青红椒的土豆烧鸡'],
  ['crab', '2021.09.13', kitchen, '晚饭有螃蟹', '桌上摆着螃蟹、小龙虾、青菜和几碗米饭'],
  ['kitchen', '2021.09.13', kitchen, '今天有小龙虾', '一大盘小龙虾，旁边是码得整整齐齐的春卷'],
  ['rice', '2021.09.11', kitchen, '煲仔饭上桌', '一锅煲仔饭，旁边摆着炒饭、土豆丝和两碗汤'],
  ['rolls', '2021.09.05', kitchen, '一盘春卷，一碗粥', '金黄的春卷、青菜粥和一大盘螃蟹'],
  ['skewers', '2021.09.05', kitchen, '红油小串', '白色汤锅里泡着一把竹签串，勺子上沾着辣油'],
  ['noodles', '2021.08.29', kitchen, '豆角焖面', '木桌上有一盘豆角焖面，还有番茄土豆炖肉'],
  ['sunday', '2021.08.15', kitchen, '周日午饭', '小桌上摆着三盘家常菜和两碗白米饭'],
  ['porridge', '2021.08.14', kitchen, '两碗粥', '两只蓝边碗里盛着粥，桌子中间是一盘切好的鸡肉'],
  ['clams', '2021.08.07', kitchen, '边看剧边吃饭', '花甲、藕丁和番茄炒蛋，桌边的平板正放着电视剧'],
  ['lotus', '2021.08.06', kitchen, '藕丁和土豆丝', '藕丁、炒虾、土豆丝，配两份白米饭'],
];

function filter([id, title]) {
  const count = photos.filter(([, , tags]) => id === 'all' || tags.includes(id)).length;
  return `<label><input type="radio" name="group" value="${id}"${id === 'all' ? ' checked' : ''}>
    <span>${title} <b>${count}</b></span></label>`;
}

function renderPhoto([id, date, tags, title, alt], i) {
  const src = `/life/${id}.jpg`;
  return `<article class="snapshot" data-tags="${tags.join(' ')}">
    <a href="${src}" data-date="${escapeHtml(date)}" aria-label="放大照片，${escapeHtml(title)}">
      <img src="/life/${id}-preview.jpg" alt="${escapeHtml(alt)}"${i ? ' loading="lazy"' : ''}>
      <span class="caption">${escapeHtml(title)}</span>
    </a>
    <div class="photo-meta"><span>${groups[tags[0]]}</span><small>${escapeHtml(date || '随手拍')}</small></div>
    ${id === 'feast' ? '<a class="see-invite" href="#invite">看二七写的请柬 ↓</a>' : ''}
  </article>`;
}

export const albumMarkup = `<fieldset class="photo-filters">
  <legend>按主题筛选照片</legend>
  ${Object.entries(groups).map(filter).join('')}
</fieldset>
<div class="photo-wall">${photos.map(renderPhoto).join('')}</div>`;

// Story order is separate from the gallery. The invitation belongs to the
// kitchen there, and the opening portrait has no known capture date.
const memories = [
  ['ears', '为什么叫二七？', '本来只是帮朋友照顾一只三个月大的柯基。接回家那天是 2023 年 4 月 27 日，我就叫它二七。养着养着，就舍不得了。'],
  ['claws', '到家刚好一个月', '翻相册才发现，二七到家满一个月那天，我给它和一只小龙虾拍了张合照。二七都扭过头去了，小龙虾还举着钳子。'],
  ['wink', '又过了一个月', '还是那块木地板。这回二七坐在小风扇旁边。我按下快门，刚好赶上它眨了一下眼。'],
  ['snow', '雪地里那串脚印', '那天夜里，二七站在围栏边上。照片右下角有一串浅浅的小脚印，一路通到它脚边。'],
  ['feast', '二七请客，我掌勺', '到家一周年，我喊朋友们来家里吃饭。前一天，我用二七的口吻发了封请柬。最后还特意加了一句「请你们的家长代收并通知你们」。'],
  ['ball', '再过两天，就三年了', '从小风扇旁边眯着眼的小狗，翻到草地上这个戴着小黄帽、叼着蓝皮球的家伙，一晃就快满三年了。'],
];

export const erqiPages = memories.map(([id, heading, text], i) => {
  const [, date, , caption, alt] = photos.find(([key]) => key === id);
  return `<article class="book-spread"${i ? ' hidden' : ''}>
    <figure>
      <div class="book-photo"><img src="/life/${id}-preview.jpg" alt="${escapeHtml(alt)}" loading="lazy"></div>
      <figcaption>${escapeHtml(caption)}</figcaption>
    </figure>
    <div class="book-page">
      <small>二七的成长手账　${i + 1} / ${memories.length}</small>
      <h2>${escapeHtml(heading)}</h2>
      <p>${escapeHtml(text)}</p>
      <span>${date || '小时候的二七'}</span>
    </div>
  </article>`;
}).join('');
