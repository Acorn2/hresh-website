import { manuscriptHref } from '../src/seo/manuscripts.js';
import { renderManuscriptIndex } from '../src/seo/manuscriptIndex.js';
import { renderShowcase } from '../src/seo/productShowcase.js';
import { sections, directorySections, directoryNav, escapeHtml, optimizedWebp } from '../src/seo/portfolioDirectory.js';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import SiteHeader from '../src/components/SiteHeader.js';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { portfolioProducts } from '../src/components/homeData.js';
import { getProductHref, getProductLinkLabel, productPages } from '../src/seo/productPages.js';

const siteUrl = 'https://www.hreshhao.com';
const outputRoot = resolve(process.cwd(), 'public', 'products');
const productByName = new Map(portfolioProducts.map((product) => [product.name, product]));
const featuredCoverPaths = new Set(['/products/tongliao-universe/', '/products/linkbox/', '/products/nature-museum/']);

function escapeJson(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function pageUrl(path) {
  return `${siteUrl}${path}`;
}

function primaryLink(product) {
  return product.links?.[0]?.href;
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
  const title = '作品与弯路｜Hresh赫什 AI 工具与独立开发作品集';
  const description = `Hresh赫什折腾过的 ${portfolioProducts.length} 件 AI 工具、效率软件、小程序与复盘案例，按${sections.map(group => group.label).join('、')}整理。`;
  if (sections.flatMap(group => group.products).length !== portfolioProducts.length) {
    throw new Error('Unrecognized portfolio directory group');
  }
  const image = `${siteUrl}/optimized/hresh-avatar-256.png`;

  const itemListElements = sections.flatMap((group) => group.products).map((product, index) => {
    const href = getProductHref(product);
    return {
      '@type': 'ListItem',
      position: index + 1,
      name: product.name,
      url: href && new URL(href, siteUrl).href,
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
        name: 'Hresh赫什的作品与弯路',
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
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="zh_CN" />
    <meta property="og:site_name" content="Hresh赫什" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:alt" content="Hresh赫什产品作品集" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${image}" />
    <script type="application/ld+json">${escapeJson(structuredData)}</script>
    <script type="module" src="/catalogue-preview.js"></script>
    <title>${escapeHtml(title)}</title>
    <link rel="icon" type="image/png" href="/optimized/hresh-favicon.png" />
    <link rel="stylesheet" href="/fonts/fonts.css" />
    <link rel="stylesheet" href="/site-shell.css" />
    <link rel="stylesheet" href="/seo/product-page.css" />
  </head>
  <body>
    ${renderToStaticMarkup(createElement(SiteHeader, { section: 'directory' }))}
    <main>
      <header class="directory-header">
        <h1>作品与弯路</h1>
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

function renderProductPage(page, product) {
  const showcase = renderShowcase(page.path);
  const coverTransition = featuredCoverPaths.has(page.path) ? `
    <link rel="stylesheet" href="/cover-transition.css">
    <script async src="/cover-transition.js" blocking="render"></script>
    <link rel="expect" href="#work-cover" blocking="render">` : '';
  const canonical = pageUrl(page.path);
  const image = `${siteUrl}${product.cover}`;
  const app = {
    '@type': page.applicationType,
    '@id': `${canonical}#app`,
    name: product.name,
    description: product.description,
    applicationCategory: product.category,
    operatingSystem: page.operatingSystem,
    image,
    url: primaryLink(product) || canonical,
    isAccessibleForFree: page.isAccessibleForFree,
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
        about: { '@id': `${canonical}#app` },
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
  const links = (product.links || []).map((link) => `<a class="button button-secondary" href="${escapeHtml(link.href)}" target="_blank" rel="noreferrer">${escapeHtml(getProductLinkLabel(link))} <span aria-hidden="true">↗</span></a>`).join('');
  const faqHtml = page.faqs.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('');
  const qr = product.qr?.src ? `<div class="mini-program-entry">
            <img src="${escapeHtml(product.qr.src)}" alt="${escapeHtml(product.name)}微信小程序码" width="160" height="160" />
            <p>${escapeHtml(product.qr.searchHint || '微信扫码打开小程序')}</p>
          </div>` : '';
  const guide = page.guide ? `
        <p class="lede">第一次来，可以从<a href="${escapeHtml(page.guide.href)}">${escapeHtml(page.guide.label)}</a>开始。${escapeHtml(page.guide.prompt)}</p>` : '';
  const capabilities = product.highlights.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const related = productPages.filter((item) => item.path !== page.path).map((item) => `<a href="${item.path}">${escapeHtml(item.productName)} <span aria-hidden="true">→</span></a>`).join('');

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
    <title>${escapeHtml(page.title)}</title>
    <link rel="icon" type="image/png" href="/optimized/hresh-favicon.png" />
    <link rel="stylesheet" href="/fonts/fonts.css" />
    <link rel="stylesheet" href="/site-shell.css" />
    <link rel="stylesheet" href="/seo/product-page.css" />${showcase ? '\n    <link rel="stylesheet" href="/product-showcase.css"><script type="module" src="/works/showcase/player.js"></script>' : ''}${coverTransition}
  </head>
  <body>
    ${renderToStaticMarkup(createElement(SiteHeader, { section: 'product' }))}
    <main>
      <nav class="breadcrumb" aria-label="面包屑"><a href="/">首页</a><span>/</span><a href="/products/">作品集</a><span>/</span><span aria-current="page">${escapeHtml(product.name)}</span></nav>
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">${escapeHtml(product.category)}</p>
          <h1>${renderProductHeading(product.name, page.headingBreakBefore)}</h1>
          <p class="lede">${escapeHtml(product.description)}</p>
          <p class="audience"><strong>适合谁：</strong>${escapeHtml(page.audience)}</p>
          ${links ? `<div class="actions">${links}${showcase?.link || ''}</div>` : ''}${qr}
          ${manuscriptHref(product) ? `<a class="read-manuscript" href="${escapeHtml(manuscriptHref(product))}">看这件作品的拆解 →</a>` : ''}
        </div>
        <figure${product.creativeSkill ? ' class="hero-cover-full"' : ''}>
          <div class="cover-art"><picture${coverTransition ? ' id="work-cover"' : ''}><source type="image/webp" srcset="${escapeHtml(optimizedWebp(product.cover))}" /><img src="${escapeHtml(product.cover)}" alt="${escapeHtml(`${product.name} 作品封面`)}" width="1200" height="675" fetchpriority="high" /></picture>${showcase?.stage || ''}</div>
          <figcaption><span class="cover-label">${escapeHtml(product.visualCaption || product.category)}</span>${showcase?.controls || ''}</figcaption>
        </figure>
      </section>
      <section class="content-block" aria-labelledby="capabilities-heading"><p class="eyebrow">CORE CAPABILITIES</p><h2 id="capabilities-heading">这个产品如何工作</h2>${guide}<ul class="capabilities">${capabilities}</ul></section>
      <section class="content-block faq" aria-labelledby="faq-heading"><p class="eyebrow">FAQ</p><h2 id="faq-heading">常见问题</h2>${faqHtml}</section>
      <section class="content-block related" aria-labelledby="related-heading"><p class="eyebrow">MORE PRODUCTS</p><h2 id="related-heading">继续探索</h2><div>${related}</div></section>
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
  return { page, product };
});

await mkdir(outputRoot, { recursive: true });
await Promise.all([
  writeFile(resolve(outputRoot, 'index.html'), renderProductsIndexPage()),
  writeFile(resolve('public/manuscripts/index.html'), renderManuscriptIndex()),
  ...items.map(async ({ page, product }) => {
    const directory = resolve(process.cwd(), 'public', page.path.replace(/^\//, ''));
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, 'index.html'), renderProductPage(page, product));
  }),
]);

console.log(`Generated products index + ${items.length} product pages.`);
