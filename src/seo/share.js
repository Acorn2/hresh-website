import { sitePages, siteUrl } from './site.js';
import { escapeHtml } from './portfolioDirectory.js';

export const shareControls = `<link rel="stylesheet" href="/share.css">
    <script defer src="/share.js"></script>`;

const pages = {
  home: ['每个人的一生，都值得拥有一个网站｜Hresh赫什', '我是赫什，在武汉写程序、做饭、遛二七。来看看我做的小工具，翻翻我的生活手账。', '赫什和柯基二七的人生小屋'],
  'making-of': ['我怎么用 AI 把生活手账做成个人网站｜Hresh赫什', '一张没有二七的照片，为什么进了二七的成长手账？从那桌周年饭聊起。', '二七请客那天的餐桌和建站手记'],
  erqi: ['我给我家柯基做了一本成长手账｜Hresh赫什', '本来只是帮朋友照顾一只小柯基。养着养着，就舍不得了。', '二七小时候竖着耳朵坐在草地上'],
  album: ['回武汉以后，我开始学着做饭｜赫什的生活相册', '两个人的家常饭，朋友们来家里吃的一桌菜，还有二七到家一周年的聚餐。', '赫什在武汉的家常饭'],
  products: ['作品集｜Hresh赫什的独立开发之路', '从通辽宇宙知识库到收链，看看这些工具能帮你做什么、怎么用。', '赫什的作品集'],
  manuscripts: ['产品拆解与开发手记｜Hresh赫什', '跟着演示收藏一条链接、找回一期视频，或者翻翻其他工具的使用步骤和我的建站手记。', '赫什的产品拆解与开发手记'],
};

export function shareHead(key) {
  const [title, description, alt] = pages[key].map(escapeHtml);
  const origin = siteUrl;
  const image = `${origin}/share/${key}.jpg`;
  return `<meta property="og:type" content="${key === 'making-of' ? 'article' : 'website'}">
    <meta property="og:locale" content="zh_CN">
    <meta property="og:site_name" content="Hresh赫什">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${origin}/${key === 'home' ? '' : key + '/'}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${alt}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${image}">
    <meta name="twitter:image:alt" content="${alt}">
    ${shareControls}`;
}

export function journalHead(key, photos) {
  const path = `/${key}/`;
  const url = siteUrl + path;
  const article = key === 'making-of';
  const data = {
    '@context': 'https://schema.org',
    '@type': article ? 'Article' : key === 'album' ? 'ImageGallery' : 'WebPage',
    '@id': url + (article ? '#article' : '#webpage'),
    url, name: sitePages[path], inLanguage: 'zh-CN',
    description: pages[key][1],
    author: { '@type': 'Person', '@id': siteUrl + '/#hresh', name: 'Hresh赫什', url: siteUrl + '/' },
    isPartOf: { '@id': siteUrl + '/#website' },
    ...(article ? {
      headline: sitePages[path], dateCreated: '2026-12', image: siteUrl + '/life/feast.jpg',
      mainEntityOfPage: url,
    } : { image: photos }),
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;
}
