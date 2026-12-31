import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import SiteHeader from '../components/SiteHeader.js';
import { portfolioProducts } from '../components/homeData.js';
import { escapeHtml as esc, optimizedWebp } from './portfolioDirectory.js';
import { getProductHref } from './productPages.js';
import { sitePages, siteUrl } from './site.js';
import { blogTitle, posts } from './blog.js';

const works = new Map(portfolioProducts.map(work => [getProductHref(work), work]));
const indexDescription = '从约朋友吃饭的小程序，到 Mac 上查端口、整理浏览器标签和用 AI 改稿。这里收着赫什的开发手记和可以照着做的教程。';
const entries = [...posts, {
  path: '/making-of/', title: sitePages['/making-of/'], section: 'AI 编程实战',
  description: '从二七到家一周年的那桌饭说起，聊聊我怎么挑照片、补故事，把它们做成一本能翻的手账。',
}];

const groups = [...new Set(entries.map(entry => entry.section))].map(section => ({
  section, items: entries.filter(entry => entry.section === section),
}));

function cover(entry) {
  const work = works.get(entry.product);
  const src = work ? optimizedWebp(work.cover, 480) : '/life/feast-small.jpg';
  return `<img src="${esc(src)}" width="480" height="270" alt="">`;
}

function renderIndex() {
  return `<header class="notebook">
        <div><p class="byline">赫什的书桌</p><h1>${blogTitle}</h1>
        <p>有些问题，今天刚解决，过几个月又得查一遍。我把做小工具时遇到的麻烦和解决办法写在这里，留给下次的自己，也留给你。</p></div>
        <img src="/optimized/hresh-corgi-sit.png" width="150" height="150" alt="坐在书桌旁的二七">
      </header>
      ${groups.map(({ section, items }) => `<section><h2>${esc(section)}</h2>
        ${items.map(entry => `<a class="bookmark" href="${entry.path}">
          ${cover(entry)}<div><h3>${esc(entry.title)}</h3><p>${esc(entry.description)}</p></div><span aria-hidden="true">→</span>
        </a>`).join('\n')}
      </section>`).join('\n')}`;
}

function renderPost(post, work) {
  const body = post.body.replace(/<figure data-screen="([\d,]+)"><\/figure>/g, (_, indexes) => {
    const figures = indexes.split(',').map(index => {
      const [src, caption, width, height] = work.screens[index];
      return `<figure class="${width < height ? 'phone' : 'wide'}">
        <a href="${esc(src)}" aria-label="查看原图，${esc(caption)}"><img src="${esc(src)}" alt="${esc(caption)}" width="${width}" height="${height}" loading="lazy"></a>
        <figcaption>${esc(caption)}</figcaption>
      </figure>`;
    });
    return `<div class="examples">${figures.join('')}</div>`;
  });
  return `<article>
      <header class="notebook">
        <div><p class="byline">Hresh赫什 · ${esc(post.section)}</p><h1>${esc(post.title)}</h1></div>
        ${cover(post)}
      </header>
      <div class="prose">
        <p>${esc(post.intro)}</p>${body}
        <nav aria-label="继续阅读"><a href="/blog/">← 翻回手记目录</a>
          <a href="${post.product}">看看「${esc(work.name.split(' / ')[0])}」怎么用 →</a></nav>
      </div>
    </article>`;
}

export function renderBlog(post) {
  const work = post && works.get(post.product);
  const path = post?.path ?? '/blog/';
  const url = siteUrl + path;
  const title = sitePages[path];
  const description = post?.description ?? indexDescription;
  const image = siteUrl + (work ? work.cover : '/share/manuscripts.jpg');
  const ordered = groups.flatMap(group => group.items);
  const crumbs = ['/', '/blog/', ...(post ? [path] : [])];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': post ? 'BlogPosting' : 'CollectionPage',
        '@id': url + (post ? '#article' : '#webpage'),
        name: title, url, description, image, inLanguage: 'zh-CN',
        author: { '@type': 'Person', '@id': siteUrl + '/#hresh', name: 'Hresh赫什', url: siteUrl + '/' },
        isPartOf: { '@id': siteUrl + (post ? '/blog/#webpage' : '/#website') },
        ...(post ? {
          headline: title, articleSection: post.section, mainEntityOfPage: url,
          about: { '@id': siteUrl + post.product + '#app' },
        } : {
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: ordered.map((entry, i) => ({
              '@type': 'ListItem', position: i + 1, name: entry.title, url: siteUrl + entry.path,
            })),
          },
        }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((href, i) => ({
          '@type': 'ListItem', position: i + 1, name: href === '/' ? '首页' : sitePages[href], item: siteUrl + href,
        })),
      },
    ],
  };
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(title)}｜Hresh赫什</title>
    <meta name="description" content="${esc(description)}">
    <meta name="author" content="Hresh赫什">
    <meta name="theme-color" content="#fff9ec">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="${post ? 'article' : 'website'}">
    <meta property="og:site_name" content="Hresh赫什">
    <meta property="og:title" content="${esc(title)}｜Hresh赫什">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${esc(image)}">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
    <link rel="icon" type="image/png" href="/optimized/hresh-favicon.png">
    <link rel="stylesheet" href="/fonts/fonts.css?v=2">
    <link rel="stylesheet" href="/site-shell.css">
    <link rel="stylesheet" href="/seo/blog.css">
  </head>
  <body>
    ${renderToStaticMarkup(createElement(SiteHeader, { section: 'manuscripts' }))}
    <main>
      <nav class="crumbs" aria-label="面包屑">${crumbs.map((href, i) => i === crumbs.length - 1
        ? `<span aria-current="page">${esc(title)}</span>`
        : `<a href="${href}">${href === '/' ? '首页' : blogTitle}</a>`).join(' / ')}</nav>
      ${post ? renderPost(post, work) : renderIndex()}
    </main>
    <footer class="site-footer"><a href="/#journal">← 回到书桌与字迹</a><a href="/manuscripts/">看产品拆解和演示 →</a></footer>
  </body>
</html>`;
}
