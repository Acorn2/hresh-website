import { siteUrl } from './site.js';
import { escapeHtml } from './portfolioDirectory.js';

export const viewer = `<dialog class="paper-dialog" id="viewer" aria-label="照片大图">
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
  <blockquote id="invitation-text">
    <p>亲爱的小伙伴们：</p>
    <p>在这春光明媚的日子里，为了促进我们之间的友谊，你们的朋友二七诚挚邀请你们携带家长于 2024 年 4 月 27 日中午到我家赴宴，庆祝我到家一周年，和我一起共享大餐。我们不见不散哦，期待你们的到来！</p>
    <p>PS：此条消息由我的家长代发，请你们的家长代收并通知你们。</p>
    <footer>你们的好朋友　二七<br>2024.04.26</footer>
    <small>节选 · 称呼和地址已隐去</small>
  </blockquote>
</details>`;

const kitchen = [
  ['feast', '2024.04.27', '二七请客，我掌勺', '二七到家一周年，我请朋友来家里吃饭，摆了满满一桌菜'],
  ['fried-rice', '2021.10.17', '炒饭配螃蟹', '蛋炒饭、螃蟹和两盘青菜摆在一起'],
  ['steam', '2021.09.25', '热气还没散', '双耳锅里冒着热气，旁边摆了三盘家常菜'],
  ['soup', '2021.09.19', '炖一锅藕汤', '一锅莲藕汤和一大盘配了青红椒的土豆烧鸡'],
  ['crab', '2021.09.13', '晚饭有螃蟹', '桌上摆着螃蟹、小龙虾、青菜和几碗米饭'],
  ['kitchen', '2021.09.13', '今天有小龙虾', '一大盘小龙虾，旁边是码得整整齐齐的春卷'],
  ['rice', '2021.09.11', '煲仔饭上桌', '一锅煲仔饭，旁边摆着炒饭、土豆丝和两碗汤'],
  ['rolls', '2021.09.05', '一盘春卷，一碗粥', '金黄的春卷、青菜粥和一大盘螃蟹'],
  ['skewers', '2021.09.05', '红油小串', '白色汤锅里泡着一把竹签串，勺子上沾着辣油'],
  ['noodles', '2021.08.29', '豆角焖面', '木桌上有一盘豆角焖面，还有番茄土豆炖肉'],
  ['sunday', '2021.08.15', '周日午饭', '小桌上摆着三盘家常菜和两碗白米饭'],
  ['porridge', '2021.08.14', '两碗粥', '两只蓝边碗里盛着粥，桌子中间是一盘切好的鸡肉'],
  ['clams', '2021.08.07', '边看剧边吃饭', '花甲、藕丁和番茄炒蛋，桌边的平板正放着电视剧'],
  ['lotus', '2021.08.06', '藕丁和土豆丝', '藕丁、炒虾、土豆丝，配两份白米饭'],
];

// No date means an undated print. Never infer the day from its place in the story.
const portraits = [
  ['claws', '2023.05.27', '小龙虾举起了钳子', '到家一个月，二七和一只举着钳子的小龙虾都在木地板上'],
  ['wink', '2023.06.27', '眨了一下眼', '到家两个月，二七坐在小风扇旁边，眯起了一只眼睛'],
  ['ears', '', '一对大耳朵', '草地上的二七竖着耳朵，伸着长长的舌头'],
  ['red-coat', '', '红衣服，白爪子', '二七穿着白边红衣服，在阳光下朝镜头吐着舌头'],
  ['snow', '2024.02.22', '雪地里的小脚印', '夜里二七站在围栏旁边，雪地上留着一串脚印'],
  ['smile', '', '回头看我', '二七穿着粉色胸背，站在草地上回头看'],
  ['bed', '', '在窝里回个头', '二七趴在灰色狗窝里回头看，身边露出一个条纹玩具'],
  ['sunlight', '2025.01.29', '影子也有尖耳朵', '穿红衣服的二七站在阳光下，影子落在脚边'],
  ['scooter', '2025.08.02', '专属座位', '二七坐在黄色电动车的踏板上，抬头看着镜头'],
  ['ball', '2026.04.25', '小黄帽，蓝皮球', '二七戴着小黄帽和粉色围脖，在草地上叼着一只蓝球'],
];

export function journalPhotos(key) {
  const images = key === 'album' ? kitchen : [...portraits, kitchen[0]];
  return images.map(([id, date, name, caption]) => ({
    '@type': 'ImageObject', contentUrl: `${siteUrl}/life/${id}.jpg`, name, caption,
    dateCreated: date ? date.replaceAll('.', '-') : undefined,
  }));
}

const previewSizes = {
  ball: [525, 700], bed: [525, 700], clams: [700, 393], claws: [526, 700],
  crab: [700, 525], ears: [700, 527], feast: [654, 700], 'fried-rice': [525, 700],
  kitchen: [700, 525], lotus: [700, 393], noodles: [700, 525], porridge: [700, 526],
  'red-coat': [525, 700], rice: [700, 525], rolls: [700, 525], scooter: [526, 700],
  skewers: [525, 700], smile: [613, 700], snow: [526, 700], soup: [700, 525],
  steam: [700, 525], sunday: [700, 526], sunlight: [526, 700], wink: [526, 700],
};

function previewSize(id) {
  const [width, height] = previewSizes[id];
  return `width="${width}" height="${height}"`;
}

export const albumMarkup = `<div class="photo-wall">${kitchen.map(([id, date, title, alt], i) =>
  `<article class="snapshot">
    <a href="/life/${id}.jpg" data-date="${date}" aria-label="放大照片，${escapeHtml(title)}">
      <img src="/life/${id}-preview.jpg" ${previewSize(id)} alt="${escapeHtml(alt)}"${i ? ' loading="lazy"' : ''}>
      <span class="caption">${escapeHtml(title)}</span>
    </a>
    <time datetime="${date.replaceAll('.', '-')}">${date}</time>
  </article>`).join('')}</div>`;

// Pair the undated prints by subject. The anniversary dinner is also in the kitchen.
const memories = [
  [['claws'], '到家刚好一个月', '翻相册才发现，二七到家满一个月那天，我给它和一只小龙虾拍了张合照。二七都扭过头去了，小龙虾还举着钳子。'],
  [['wink'], '又过了一个月', '还是那块木地板。这回二七坐在小风扇旁边。我按下快门，刚好赶上它眨了一下眼。'],
  [['snow'], '雪地里那串脚印', '那天夜里，二七站在围栏边上。照片右下角有一串浅浅的小脚印，一路通到它脚边。'],
  [['feast'], '二七请客，我掌勺', '二七到家一周年，我喊朋友们来家里吃饭。前一天，我用二七的口吻，给它的小伙伴们发了封请柬。记得看最后那句附言。'],
  [['smile', 'bed'], '在外面，在家里', '把这两张照片放在一起，才发现它在草地上和在窝里回头看我的时候，笑得一模一样。'],
  [['sunlight', 'red-coat'], '影子也有尖耳朵', '小时候那两只大耳朵，现在连影子里都看得清清楚楚。'],
  [['scooter'], '二七的专属座位', '往小黄车的踏板上一坐，刚刚好。我一低头，正好和它对上眼。'],
  [['ball'], '再过两天，就三年了', '从小风扇旁边眯着眼的小狗，翻到草地上这个戴着小黄帽、叼着蓝皮球的家伙，一晃就快满三年了。'],
];

const photos = new Map([...portraits, ...kitchen].map(([id, ...fields]) => [id, fields]));

function print(id) {
  const [date, title, alt] = photos.get(id);
  return `<a class="keepsake" href="/life/${id}.jpg" data-date="${date}" aria-label="放大照片，${escapeHtml(title)}">
    <img src="/life/${id}-preview.jpg" ${previewSize(id)} alt="${escapeHtml(alt)}" ${id === 'ears' ? 'fetchpriority="high"' : 'loading="lazy"'}>
    <span>${escapeHtml(title)}</span>
  </a>`;
}

export const erqiCover = print('ears');
export const erqiTimeline = memories.map(([ids, title, text]) => {
  const id = ids[0];
  const [date] = photos.get(id);
  return `<li id="${id}" class="memory">
    <svg aria-hidden="true"><use href="#paw"/></svg>
    <div class="prints">${ids.map(print).join('')}</div>
    <div class="story">
      ${date ? `<time datetime="${date.replaceAll('.', '-')}">${date}</time>` : '<small>随手拍</small>'}
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(text)}</p>
      ${id === 'feast' ? invitation : ''}
    </div>
  </li>`;
}).join('');
