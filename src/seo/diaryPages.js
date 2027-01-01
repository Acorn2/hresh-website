import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import SiteHeader from '../components/SiteHeader.js';
import { escapeHtml as esc } from './portfolioDirectory.js';
import { diaryDescription, diaryEntries, diaryPath, diaryTitle } from './diary.js';
import { sitePages, siteUrl } from './site.js';

function sortEntries(entries) {
  return [...entries].sort((a, b) => b.date.localeCompare(a.date));
}

function formatDate(date) {
  return date.replaceAll('-', '.');
}

function validateEntry(entry) {
  if (!/^[a-z0-9-]+$/.test(entry.slug)) {
    throw new Error(`Invalid diary slug: ${entry.slug}`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
    throw new Error(`Invalid diary date for ${entry.slug}: ${entry.date}`);
  }
  if (!entry.title || !entry.summary || !Array.isArray(entry.body) || !entry.body.length) {
    throw new Error(`Incomplete diary entry: ${entry.slug}`);
  }
}

function renderPhotos(photos = []) {
  if (!photos.length) return '';
  const items = photos.map((photo) => {
    const caption = photo.caption ? `<figcaption>${esc(photo.caption)}</figcaption>` : '';
    const orientation = photo.width < photo.height ? ' portrait' : '';
    const preview = photo.preview || photo.src;
    return `<figure class="diary-photo${orientation}">
      <a class="screen" data-expand href="${esc(photo.src)}" aria-label="放大查看，${esc(photo.alt)}">
        <img src="${esc(preview)}" alt="${esc(photo.alt)}" width="${photo.width}" height="${photo.height}" loading="lazy"${photo.width < photo.height ? ' class="phone-screen"' : ''}>
      </a>
      ${caption}
    </figure>`;
  });
  const hasLeadPortrait = photos.length > 1 && photos[0].width < photos[0].height && photos.slice(1).every(p => p.width >= p.height);
  return `<div class="diary-photos${photos.length === 1 ? ' is-single' : ''}${hasLeadPortrait ? ' has-lead-portrait' : ''}">${items.join('\n')}</div>`;
}

function renderIndex(sortedEntries, includePrivate) {
  const privateCount = sortedEntries.filter((entry) => entry.visibility === 'private').length;
  const localNotice = includePrivate && privateCount
    ? `<p class="diary-local-notice">当前为本地预览，包含 ${privateCount} 篇仅自己可见的私密随记；执行线上构建时会自动排除。</p>`
    : '';
  const list = sortedEntries.length
    ? `<ol class="diary-list">
        ${sortedEntries.map((entry) => {
          const thumb = entry.photos?.[0];
          const href = diaryPath(entry);
          const isPrivate = entry.visibility === 'private';
          return `<li>
            <a class="diary-card${thumb ? ' has-photo' : ''}${isPrivate ? ' is-private' : ''}" href="${href}">
              <div class="diary-card-copy">
                <div class="diary-meta">
                  <time datetime="${esc(entry.date)}">${esc(formatDate(entry.date))}</time>${isPrivate ? '<span class="diary-badge">私密</span>' : ''}
                </div>
                <h2>${esc(entry.title)}</h2>
                <p>${esc(entry.summary)}</p>
              </div>
              ${thumb ? `<img src="${esc(thumb.preview || thumb.src)}" alt="${esc(thumb.alt)}" width="${thumb.width}" height="${thumb.height}" loading="lazy">` : ''}
              <span class="diary-arrow" aria-hidden="true">→</span>
            </a>
          </li>`;
        }).join('\n')}
      </ol>`
    : `<section class="diary-empty" aria-label="暂无随记">
        <img src="/optimized/hresh-corgi-nap.png" width="288" height="192" alt="趴着打盹的二七">
        <h2>第一篇还没落笔</h2>
        <p>这里先空着，等哪天碰到一件有点意思的小事，或者突然冒出几句话，就记在这里。</p>
        <div class="diary-empty-links">
          <a href="/blog/">先翻翻教程与开发手记 →</a>
          <a href="/album/">看看生活相册 →</a>
        </div>
      </section>`;

  return `<header class="notebook">
        <div>
          <p class="byline">赫什的书桌 · 随记</p>
          <h1>${esc(diaryTitle)}</h1>
          <p>${esc(diaryDescription)}</p>
        </div>
        <img src="/optimized/hresh-corgi-sit.png" width="150" height="150" alt="坐在书桌旁的二七">
      </header>
      ${localNotice}
      ${list}`;
}

function renderEntry(entry, sortedEntries) {
  const index = sortedEntries.findIndex((item) => item.slug === entry.slug);
  const newer = index > 0 ? sortedEntries[index - 1] : null;
  const older = index >= 0 && index < sortedEntries.length - 1 ? sortedEntries[index + 1] : null;
  const isPrivate = entry.visibility === 'private';
  const paragraphs = entry.body.map((text) => `<p>${esc(text)}</p>`).join('\n        ');
  return `<article class="diary-article${isPrivate ? ' is-private' : ''}">
      <header class="notebook diary-head">
        <div>
          <p class="byline"><time datetime="${esc(entry.date)}">${esc(formatDate(entry.date))}</time> · ${esc(diaryTitle)}${isPrivate ? ' <span class="diary-badge">私密 · 仅本机可见</span>' : ''}</p>
          <h1>${esc(entry.title)}</h1>
          <p class="diary-summary">${esc(entry.summary)}</p>
        </div>
      </header>
      <div class="prose">
        ${paragraphs}
        ${renderPhotos(entry.photos)}
        <nav class="diary-nav" aria-label="继续阅读">
          <a href="/diary/">← 翻回随记目录</a>
          ${older ? `<a href="${diaryPath(older)}">上一篇：${esc(older.title)} →</a>` : newer ? `<a href="${diaryPath(newer)}">下一篇：${esc(newer.title)} →</a>` : '<a href="/blog/">看看教程与开发手记 →</a>'}
        </nav>
      </div>
    </article>`;
}

export function renderDiary(entry = null, options = {}) {
  const { entries = diaryEntries, includePrivate = false } = options;
  const visibleEntries = includePrivate ? entries : entries.filter((item) => item.visibility !== 'private');
  const sortedEntries = sortEntries(visibleEntries);
  if (entry) validateEntry(entry);
  const isPrivate = entry?.visibility === 'private';
  const path = entry ? diaryPath(entry) : '/diary/';
  const url = siteUrl + path;
  const title = entry ? entry.title : diaryTitle;
  const description = entry ? entry.summary : diaryDescription;
  const image = entry?.photos?.[0]?.src || `${siteUrl}/share/manuscripts.jpg`;
  const hasPhotos = Boolean(entry?.photos?.length);
  const crumbs = ['/', '/diary/', ...(entry ? [path] : [])];
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': entry ? 'BlogPosting' : 'CollectionPage',
        '@id': url + (entry ? '#article' : '#webpage'),
        name: title,
        url,
        description,
        image,
        inLanguage: 'zh-CN',
        author: { '@type': 'Person', '@id': `${siteUrl}/#hresh`, name: 'Hresh赫什', url: `${siteUrl}/` },
        isPartOf: { '@id': `${siteUrl}${entry ? '/diary/#webpage' : '/#website'}` },
        ...(entry ? {
          headline: entry.title,
          datePublished: entry.date,
          articleSection: diaryTitle,
          mainEntityOfPage: url,
        } : {
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: sortedEntries.map((item, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: item.title,
              url: siteUrl + diaryPath(item),
            })),
          },
        }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((href, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: href === '/' ? '首页' : (sitePages[href] ?? entry?.title ?? diaryTitle),
          item: siteUrl + href,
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
    <meta name="description" content="${esc(description)}">${isPrivate ? '\n    <meta name="robots" content="noindex,nofollow">' : ''}
    <meta name="author" content="Hresh赫什">
    <meta name="theme-color" content="#fff9ec">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="${entry ? 'article' : 'website'}">
    <meta property="og:site_name" content="Hresh赫什">
    <meta property="og:title" content="${esc(title)}｜Hresh赫什">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${esc(image)}">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>${hasPhotos ? '\n    <script type="module" src="/catalogue-preview.js"></script>' : ''}
    <link rel="icon" type="image/png" href="/optimized/hresh-favicon.png">
    <link rel="stylesheet" href="/fonts/fonts.css?v=2">
    <link rel="stylesheet" href="/site-shell.css">
    <link rel="stylesheet" href="/seo/blog.css">
    <link rel="stylesheet" href="/seo/diary.css">
  </head>
  <body>
    ${renderToStaticMarkup(createElement(SiteHeader, { section: 'diary', share: !isPrivate }))}
    <main>
      <nav class="crumbs" aria-label="面包屑">${crumbs.map((href, i) => i === crumbs.length - 1
        ? `<span aria-current="page">${esc(title)}</span>`
        : `<a href="${href}">${href === '/' ? '首页' : diaryTitle}</a>`).join(' / ')}</nav>
      ${entry ? renderEntry(entry, sortedEntries) : renderIndex(sortedEntries, includePrivate)}
    </main>
    <footer class="site-footer"><a href="/#journal">← 回到书桌与字迹</a><a href="/blog/">翻翻教程与开发手记 →</a></footer>
  </body>
</html>`;
}
