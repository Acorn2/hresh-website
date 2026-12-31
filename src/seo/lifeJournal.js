import { portfolioProducts } from '../components/homeData.js';
import { coverId, escapeHtml, optimizedWebp, previewHref } from './portfolioDirectory.js';

const stories = [
  ['2026-12 · 建站手记', '我怎么用 AI 把生活手账做成个人网站', '/making-of/'],
  ['2026-10 · 知乎', '我用 AI 帮阿姨做海报，差点把自己做成了“人肉接口”', 'https://zhuanlan.zhihu.com/p/2095568413053694567'],
  ['手记拆解', '只记得一个人名，怎么找回那期视频？', '/manuscripts/demo.html#tongliao'],
  ['2026-10 · 知乎', '给孩子做自然科普网站，我为什么没让它一打开就讲解？', 'https://zhuanlan.zhihu.com/p/2091561829629805726'],
  ['2026-09 · 知乎', '除了《通辽宇宙》，我还做了 11 个产品', 'https://zhuanlan.zhihu.com/p/2084700685862429136'],
  ['手记拆解', '为什么把收藏和整理分开？（收链 LinkBox）', '/manuscripts/demo.html#linkbox'],
];
const notes = [
  ['2019 · 掘金/CSDN · 12.6 万+ 阅读', 'Spring Boot 拦截器 (Interceptor) 详解', 'https://juejin.cn/post/6844904020675559432'],
  ['2019–2023 · CSDN · 8.5 万阅读', 'Python 判断素数（质数）的方法讲解', 'https://blog.csdn.net/Herishwater/article/details/93740177'],
  ['2019–2023 · 掘金/CSDN · 7.0 万+ 阅读', 'CentOS 7.7 安装及配置教程', 'https://juejin.cn/post/6844904101583519752'],
];

function bookmarks(entries, id) {
  return `<div class="note-list" id="${id}">${entries.map(([meta, title, href]) =>
    `<a href="${escapeHtml(href)}"${href.startsWith('/') ? '' : ' target="_blank" rel="noopener"'}>
      <small>${escapeHtml(meta)}</small><strong>${escapeHtml(title)}</strong><span aria-hidden="true">${href.startsWith('/') ? '→' : '↗'}</span>
    </a>`).join('')}</div>`;
}

export const journalBookmarks = bookmarks(stories, 'stories') + bookmarks(notes, 'notes');

const products = new Map(portfolioProducts.map(product => [coverId(product), product]));
function fragments(kind, ids) {
  return ids.map(id => {
    const product = products.get(id);
    const trip = id === 'travel-planning';
    return {
      kind, id, title: trip ? '宜昌五日自驾手账' : product.name,
      href: trip ? product.links.find(link => link.type === 'demo').href : previewHref(product),
      image: optimizedWebp(product.cover, 480),
      caption: kind === 'cases' ? product.status : product.pitch,
    };
  });
}

const labels = { tools: '实用小物', writing: '一篇旧字', life: '生活与二七', open: '开源工具' };
const pages = [
  ...fragments('tools', ['bank-radar', 'city-fun-radar', 'linkbox', 'readcover', 'pets-care', 'better-gathering', 'tabnest']),
  ...[...stories, ...notes].map(([caption, title, href]) => ({ kind: 'writing', id: href, caption, title, href })),
  { kind: 'life', id: 'erqi', title: '三花柯基「二七」', caption: '名字就藏在到家那天的日期里。', href: '/erqi/', image: '/src/assets/home/erqi-sit.webp' },
  { kind: 'life', id: 'feast', title: '二七的邀请函', caption: '请小伙伴们携带家长赴宴。', href: '/erqi/#invite', image: '/life/feast-small.jpg' },
  { kind: 'life', id: 'kitchen', title: '我的美食视频号', caption: '视频停了，饭还在做。', href: '#channel', image: '/life/kitchen-small.jpg' },
  { kind: 'life', id: 'ball', title: '二七的小黄帽', caption: '还有一只蓝皮球。', href: '/erqi/#ball', image: '/life/ball-small.jpg' },
  { kind: 'life', id: 'ride', title: '骑车去东湖', caption: '朋友买了辆车，我也跟着入了坑。', href: '#east-lake' },
  ...fragments('life', ['travel-planning']),
  ...fragments('tools', ['nature-museum', 'tongliao-universe', 'cloud-fireworks']),
  ...fragments('open', ['devnook', 'frame-loom', 'chinese-native-editor', 'xhs-cover']),
];

export const pageCount = pages.length;
export const fragmentCards = pages.map(({ kind, id, title, caption, image, href }) =>
  `<a data-fragment="${escapeHtml(id)}" data-kind="${kind}" href="${escapeHtml(href)}">
    <small>${labels[kind]}</small>
    ${image ? `<img src="${image}" width="480" height="270" alt="${escapeHtml(`${title} — ${caption}`)}">` : ''}
    <strong>${escapeHtml(title)}</strong>
    <span>${escapeHtml(caption)} ${href.startsWith('http') ? '↗' : '→'}</span>
  </a>`).join('');
