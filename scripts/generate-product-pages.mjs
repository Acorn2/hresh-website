import { posts } from '../src/seo/blog.js';
import { renderBlog } from '../src/seo/blogPages.js';
import { diaryEntries, diaryPath } from '../src/seo/diary.js';
import { renderDiary } from '../src/seo/diaryPages.js';
import { exampleDemos } from '../src/seo/examples.js';
import { renderExampleDemo, renderExamplesIndex } from '../src/seo/examplePages.js';
import { shareHead } from '../src/seo/share.js';
import { manuscriptHref } from '../src/seo/manuscripts.js';
import { renderManuscriptIndex } from '../src/seo/manuscriptIndex.js';
import { renderShowcase } from '../src/seo/productShowcase.js';
import { sections, directorySections, directoryNav, escapeHtml, getWebsite, optimizedWebp, previewHref, renderAccess, renderNote, renderWorkExample } from '../src/seo/portfolioDirectory.js';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import SiteHeader from '../src/components/SiteHeader.js';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { portfolioProducts } from '../src/components/homeData.js';
import { productPages } from '../src/seo/productPages.js';
import { sitePages, siteUrl } from '../src/seo/site.js';
import { llms, sitemap } from './search-files.mjs';

const outputRoot = resolve(process.cwd(), 'public', 'products');
const productByName = new Map(portfolioProducts.map((product) => [product.name, product]));
const pageNames = new Map([...Object.entries(sitePages), ...productPages.map(page => [page.path, page.productName])]);
// Match the data-cover keys on the three featured cards in index.html.
const featuredCovers = new Map([
  ['/products/tongliao-universe/', 'atlas'],
  ['/products/linkbox/', 'chain'],
  ['/products/nature-museum/', 'wings'],
]);

function escapeJson(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function pageUrl(path) {
  return `${siteUrl}${path}`;
}

function primaryLink({ links = [] }) {
  const entry = getWebsite(links) || links.find(link => link.type === 'store' || link.type === 'github') || links[0];
  return entry?.href.split('#')[0];
}

function renderProductHeading(name, breakBefore) {
  const split = breakBefore ? name.lastIndexOf(breakBefore) : -1;
  if (split <= 0) return escapeHtml(name);
  const first = name.slice(0, split).trimEnd();
  const space = name.slice(first.length, split);
  const last = name.slice(split);
  return `<span class="heading-phrase">${escapeHtml(first)}</span>${space}<wbr><span class="heading-phrase">${escapeHtml(last)}</span>`;
}

function renderProductsIndexPage() {
  const canonical = pageUrl('/products/');
  const title = '作品集｜Hresh赫什的 AI 工具与独立开发作品';
  const description = `浏览 Hresh赫什的 ${portfolioProducts.length} 件作品，按${sections.map(group => group.label).join('、')}整理。查看每件作品的用途、使用示例和可用入口。`;
  if (sections.flatMap(group => group.products).length !== portfolioProducts.length) {
    throw new Error('Unrecognized portfolio directory group');
  }

  const itemListElements = sections.flatMap((group) => group.products).map((product, index) => {
    return {
      '@type': 'ListItem',
      position: index + 1,
      name: product.name,
      url: new URL(previewHref(product), siteUrl).href,
    };
  });

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: title,
        description,
        inLanguage: 'zh-CN',
        isPartOf: { '@id': `${siteUrl}/#website` },
        mainEntity: { '@id': `${canonical}#itemlist` },
      },
      {
        '@type': 'ItemList',
        '@id': `${canonical}#itemlist`,
        name: 'Hresh赫什的作品集',
        numberOfItems: portfolioProducts.length,
        itemListElement: itemListElements,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '首页', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: '产品', item: canonical },
        ],
      },
    ],
  };

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />
    <meta name="author" content="Hresh赫什" />
    <meta name="theme-color" content="#fff9ec" />
    <link rel="canonical" href="${canonical}" />
    ${shareHead('products')}
    <script type="application/ld+json">${escapeJson(structuredData)}</script>
    <script type="module" src="/catalogue-preview.js"></script>
    <title>${escapeHtml(title)}</title>
    <link rel="icon" type="image/png" href="/optimized/hresh-favicon.png" />
    <link rel="stylesheet" href="/fonts/fonts.css?v=2" />
    <link rel="stylesheet" href="/site-shell.css" />
    <link rel="stylesheet" href="/seo/product-page.css" />
  </head>
  <body>
    ${renderToStaticMarkup(createElement(SiteHeader, { section: 'directory', sharePortrait: 'products' }))}
    <main>
      <header class="directory-header">
        <h1>作品集</h1>
        <p>${portfolioProducts.length} 件作品</p>
      </header>
      <nav class="directory-nav" aria-label="按用途浏览">${directoryNav}</nav>
      <div class="directory-groups">
${directorySections}
      </div>
    </main>
    <footer class="site-footer"><span>© Hresh赫什 · 赫什的人生小屋</span><div><a href="/">返回首页</a> · <a href="/#about">关于赫什</a> · <a href="/#contact">联系我</a> · <a href="/manuscripts/">产品拆解</a></div></footer>
  </body>
</html>`;
}

function renderStory(story) {
  if (!story) return '';
  return `
      <section id="story" class="content-block maker-story" aria-labelledby="story-heading">
        <div>
          <p class="eyebrow">赫什的开发手记</p>
          <h2 id="story-heading">${escapeHtml(story.title)}</h2>
          ${story.paragraphs.map(text => `<p>${escapeHtml(text)}</p>`).join('\n          ')}
          <a href="/products/#cases">看看实战案例 →</a>
        </div>
        <figure>
          <a href="${escapeHtml(story.image)}" data-expand aria-label="放大查看${escapeHtml(story.caption)}"><img src="${escapeHtml(story.image)}" width="1200" height="953" loading="lazy" alt="${escapeHtml(story.caption)}"></a>
          <figcaption>${escapeHtml(story.caption)}</figcaption>
        </figure>
      </section>`;
}

function renderProductPage(page, product) {
  const showcase = renderShowcase(page.path);
  const name = renderProductHeading(product.name, page.headingBreakBefore);
  const heading = page.headingIntro
    ? `<h1><span class="eyebrow">${escapeHtml(page.headingIntro)}</span> ${name}</h1>`
    : `<p class="eyebrow">${escapeHtml(product.category)}</p>
          <h1>${name}</h1>`;
  const coverKey = featuredCovers.get(page.path);
  const sharePortrait = coverKey ? page.path.split('/').at(-2) : undefined;
  const coverTransition = coverKey ? `
    <link rel="stylesheet" href="/cover-transition.css">
    <script async src="/cover-transition.js" blocking="render"></script>
    <link rel="expect" href="#work-cover" blocking="render">` : '';
  const canonical = pageUrl(page.path);
  const image = `${siteUrl}${product.cover}`;
  const manuscript = manuscriptHref(product);
  const reading = posts.filter(post => post.product === page.path).map(post =>
    `<a class="read-manuscript" href="${post.path}">${escapeHtml(post.title)} →</a>`
  ).join('');
  const stores = product.links?.filter(link => link.type === 'store').map(link => link.href);
  const app = {
    '@type': page.applicationType,
    '@id': `${canonical}#app`,
    name: product.name.split(' / ')[0],
    alternateName: product.name.split(' / ')[1],
    description: product.description,
    screenshot: product.screens?.map(([src, caption, width, height]) => ({
      '@type': 'ImageObject', contentUrl: pageUrl(src), caption, width, height,
    })),
    installUrl: stores?.length ? stores : undefined,
    applicationCategory: product.category,
    operatingSystem: page.operatingSystem,
    image,
    url: primaryLink(product) || canonical,
    isAccessibleForFree: page.isAccessibleForFree,
    offers: page.isAccessibleForFree === true ? {
      '@type': 'Offer', price: 0,
      url: stores?.[0] || product.links?.find(link => link.type === 'download')?.href || primaryLink(product),
      description: product.note?.[1],
    } : undefined,
    author: { '@id': `${siteUrl}/#hresh` },
    isBasedOn: product.links?.find((link) => link.type === 'upstream')?.href,
  };
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: page.title,
        description: page.description,
        inLanguage: 'zh-CN',
        isPartOf: { '@id': `${siteUrl}/#website` },
        mainEntity: { '@id': `${canonical}#app` },
      },
      app,
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '首页', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: '产品', item: `${siteUrl}/products/` },
          { '@type': 'ListItem', position: 3, name: product.name, item: canonical },
        ],
      },
      ...(page.faqs?.length ? [{
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        mainEntity: page.faqs.map(([question, answer]) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      }] : []),
    ],
  };
  const faqHtml = page.faqs.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('');
  const guide = page.guide ? `
        <p class="lede">第一次来，可以从<a href="${escapeHtml(page.guide.href)}">${escapeHtml(page.guide.label)}</a>开始。${escapeHtml(page.guide.prompt)}</p>` : '';
  const capabilities = product.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const related = page.related.map(([path, reason]) => {
    const name = pageNames.get(path);
    if (!name || path === page.path) throw new Error(`Invalid recommendation: ${page.path} → ${path}`);
    return `<a href="${path}"><strong>${escapeHtml(name.split(' / ')[0])}</strong><small>${escapeHtml(reason)}</small></a>`;
  }).join('');

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="${escapeHtml(page.description)}" />
    <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />
    <meta name="author" content="Hresh赫什" />
    <meta name="theme-color" content="#fff9ec" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="zh_CN" />
    <meta property="og:site_name" content="Hresh赫什" />
    <meta property="og:title" content="${escapeHtml(page.title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:alt" content="${escapeHtml(`${product.name} 作品封面`)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(page.title)}" />
    <meta name="twitter:description" content="${escapeHtml(page.description)}" />
    <meta name="twitter:image" content="${image}" />
    <script type="application/ld+json">${escapeJson(structuredData)}</script>
    <script type="module" src="/catalogue-preview.js"></script>
    <title>${escapeHtml(page.title)}</title>
    <link rel="icon" type="image/png" href="/optimized/hresh-favicon.png" />
    <link rel="stylesheet" href="/fonts/fonts.css?v=2" />
    <link rel="stylesheet" href="/site-shell.css" />
    <link rel="stylesheet" href="/seo/product-page.css" />${showcase ? '\n    <link rel="stylesheet" href="/product-showcase.css"><script type="module" src="/works/showcase/player.js"></script>' : ''}${coverTransition}
  </head>
  <body>
    ${renderToStaticMarkup(createElement(SiteHeader, { section: 'product', sharePortrait }))}
    <main>
      <nav class="breadcrumb" aria-label="面包屑"><a href="/">首页</a><span>/</span><a href="/products/">作品集</a><span>/</span><span aria-current="page">${escapeHtml(product.name)}</span></nav>
      <section class="hero">
        <div class="hero-copy">
          ${heading}
          <p class="lede">${escapeHtml(product.description)}</p>
          <p class="audience"><strong>适合谁：</strong>${escapeHtml(page.audience)}</p>
          ${product.noteBeforeAccess ? renderNote(product) + '\n          ' : ''}${renderAccess(product, showcase?.link)}${manuscript ? `
          <a class="read-manuscript" href="${escapeHtml(manuscript)}">看${escapeHtml(product.name.split(' / ')[0])}的${manuscript.includes('demo.html') ? '互动演示' : '使用步骤'} →</a>` : ''}
        </div>
        <figure${product.creativeSkill ? ' class="hero-cover-full"' : ''}>
          <div class="cover-art"><picture${coverKey ? ` id="work-cover" data-cover="${coverKey}"` : ''}><source type="image/webp" srcset="${escapeHtml(optimizedWebp(product.cover, 480))} 480w, ${escapeHtml(optimizedWebp(product.cover))} 960w" sizes="(min-width: 48rem) min(46vw, 38rem), 92vw" /><img src="${escapeHtml(product.cover)}" alt="${escapeHtml(`${product.name} 作品封面`)}" width="1200" height="675" fetchpriority="high" /></picture>${showcase?.stage || ''}</div>
          <figcaption><span class="cover-label">${escapeHtml(product.visualCaption || product.category)}</span>${showcase?.controls || ''}</figcaption>
        </figure>
      </section>
      <section class="content-block" aria-labelledby="capabilities-heading"><h2 id="capabilities-heading">${escapeHtml(page.usageHeading ?? '怎么用')}</h2>
        <ul class="capabilities">${capabilities}</ul>${guide}${reading}
        ${product.noteBeforeAccess ? '' : renderNote(product) + '\n        '}${renderWorkExample(product)}
      </section>${renderStory(page.story)}
      <section class="content-block faq" aria-labelledby="faq-heading"><p class="eyebrow">FAQ</p><h2 id="faq-heading">常见问题</h2>${faqHtml}</section>
      <section class="content-block related" aria-labelledby="related-heading"><p class="eyebrow">SEE ALSO</p><h2 id="related-heading">${escapeHtml(page.relatedHeading)}</h2><div>${related}</div></section>
    </main>
    <footer class="site-footer"><span>© Hresh赫什 · 赫什的人生小屋</span><div><a href="/">返回首页</a> · <a href="/#about">关于赫什</a> · <a href="/#contact">联系我</a> · <a href="/products/">全部作品</a></div></footer>
  </body>
</html>`;
}

const items = productPages.map((page) => {
  const product = productByName.get(page.productName);
  if (!product) throw new Error(`No portfolio product found for ${page.productName}`);
  if (!primaryLink(product) && !product.qr?.src) {
    throw new Error(`Missing public link or mini program code for ${page.productName}`);
  }
  return { page, product, entry: primaryLink(product) };
});

await mkdir(outputRoot, { recursive: true });
await Promise.all([
  writeFile(resolve('public/sitemap.xml'), sitemap([...pageNames.keys()])),
  writeFile(resolve('public/llms.txt'), llms(items)),
  writeFile(resolve(outputRoot, 'index.html'), renderProductsIndexPage()),
  writeFile(resolve('public/manuscripts/index.html'), renderManuscriptIndex()),
  ...[null, ...posts].map(async post => {
    const directory = resolve('public', (post?.path ?? '/blog/').slice(1));
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, 'index.html'), renderBlog(post));
  }),
  ...[null, ...diaryEntries].map(async entry => {
    const directory = resolve('public', (entry ? diaryPath(entry) : '/diary/').slice(1));
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, 'index.html'), renderDiary(entry));
  }),
  ...[null, ...exampleDemos].map(async demo => {
    const directory = resolve('public', (demo ? demo.path : '/examples/').slice(1));
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, 'index.html'), demo ? renderExampleDemo(demo) : renderExamplesIndex());
  }),
  ...items.map(async ({ page, product }) => {
    const directory = resolve(process.cwd(), 'public', page.path.replace(/^\//, ''));
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, 'index.html'), renderProductPage(page, product));
  }),
]);

console.log(`Generated directory, ${items.length} product pages, blog index, ${posts.length} posts, diary index, ${diaryEntries.length} diary entries and ${exampleDemos.length} persona examples.`);
