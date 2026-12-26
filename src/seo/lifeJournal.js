import { portfolioProducts } from '../components/homeData.js';
import { coverId, escapeHtml, optimizedWebp, previewHref } from './portfolioDirectory.js';

const stories = [
  ['2026-10 · 知乎', '我用 AI 帮阿姨做海报，差点把自己做成了“人肉接口”', 'https://zhuanlan.zhihu.com/p/2095568413053694567'],
  ['2026-04 · 知乎', '我每周都请朋友来家里吃饭，后来做了个小程序把这些聚会留下来', 'https://zhuanlan.zhihu.com/p/2027010871646327849'],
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
      caption: ['cases', 'detours'].includes(kind) ? product.status : product.pitch,
    };
  });
}

const labels = { tools: '实用小物', writing: '一篇旧字', life: '生活与二七', open: '开源工具' };
const pages = [
  ...fragments('tools', ['bank-radar', 'city-fun-radar', 'linkbox', 'readcover', 'pets-care', 'better-gathering', 'tabnest']),
  ...[...stories, ...notes].map(([caption, title, href]) => ({ kind: 'writing', id: href, caption, title, href })),
  { kind: 'life', id: 'erqi', title: '三花柯基「二七」', caption: '2023 年 4 月接回家，快 4 岁啦。', href: '#erqi', image: '/optimized/hresh-corgi-sit.png' },
  ...fragments('life', ['travel-planning', 'nature-museum', 'tongliao-universe', 'cloud-fireworks']),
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
