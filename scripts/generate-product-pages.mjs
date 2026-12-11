import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { portfolioProducts } from '../src/components/homeData.js';
import { getProductHref, getProductLinkLabel, productPages } from '../src/seo/productPages.js';

const siteUrl = 'https://www.hreshhao.com';
const outputRoot = resolve(process.cwd(), 'public', 'products');
const productByName = new Map(portfolioProducts.map((product) => [product.name, product]));

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function escapeJson(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function pageUrl(path) {
  return `${siteUrl}${path}`;
}

function primaryLink(product) {
  return product.links?.[0]?.href;
}

function optimizedWebp(path, width = 960) {
  if (path.startsWith('/works/portfolio/')) {
    return path.replace('/works/portfolio/', '/works/portfolio/optimized/').replace(/\.png$/, `-${width}.webp`);
  }
  return path.replace('/works/', '/works/optimized/').replace(/\.png$/, '.webp');
}

function renderDirectoryItem(product) {
  const href = getProductHref(product);
  const internal = href?.startsWith('/');
  const status = product.status === '产品作品' ? '' : product.status;
  const rowContent = `<picture><source type="image/webp" srcset="${escapeHtml(optimizedWebp(product.cover, 480))}" /><img src="${escapeHtml(product.cover)}" alt="" width="96" height="54" loading="lazy" /></picture>
              <span class="directory-item-copy">
                <strong>${escapeHtml(product.name)}</strong>
                <span class="directory-item-meta">${escapeHtml(product.category)}</span>
                ${status ? `<span class="directory-item-status">${escapeHtml(status)}</span>` : ''}
              </span>`;
  if (internal) {
    return `<li><a class="directory-item" href="${escapeHtml(href)}">${rowContent}
              <span class="directory-item-arrow" aria-hidden="true">→</span>
            </a></li>`;
  }

  const link = product.links?.[0];
  return `<li><details>
            <summary class="directory-item">${rowContent}
              <span class="directory-item-arrow" aria-hidden="true"></span>
            </summary>
            <div class="directory-item-detail">
              <p>${escapeHtml(product.description)}</p>
              ${href && link ? `<a href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${escapeHtml(getProductLinkLabel(link))} <span aria-hidden="true">↗</span></a>` : ''}
            </div>
          </details></li>`;
}

function renderProductsIndexPage() {
  const canonical = pageUrl('/products/');
  const title = '产品作品集｜Hresh赫什';
  const description = '浏览 Hresh赫什的独立产品与公开开发项目，包括网页应用、移动工具、桌面软件和 AI 创作与旅行插件。';
  const image = `${siteUrl}/optimized/hresh-avatar-256.png`;

  const groups = [
    { id: 'tools', label: '效率与开发' },
    { id: 'creation', label: '内容创作' },
    { id: 'explore', label: '生活与探索' },
  ].map((group) => ({
    ...group,
    products: portfolioProducts.filter((product) => product.directoryGroup === group.id),
  }));
  const listedProducts = new Set(groups.flatMap((group) => group.products));
  groups.push({
    id: 'other',
    label: '其他作品',
    products: portfolioProducts.filter((product) => !listedProducts.has(product)),
  });
  const sections = groups.filter((group) => group.products.length);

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
        name: 'Hresh赫什独立产品作品集',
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

  const directoryNav = sections.map(({ id, label }) => `<a href="#${id}">${label}</a>`).join('');
  const directorySections = sections.map(({ id, label, products }) => `        <section class="directory-group" id="${id}" tabindex="-1" aria-labelledby="${id}-heading">
          <h2 id="${id}-heading">${label} <span>${products.length} 项</span></h2>
          <ul class="directory-list" role="list">
            ${products.map(renderDirectoryItem).join('\n            ')}
          </ul>
        </section>`).join('\n');

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />
    <meta name="author" content="Hresh赫什" />
    <meta name="theme-color" content="#101115" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="zh-CN" href="${canonical}" />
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
    <title>${escapeHtml(title)}</title>
    <link rel="icon" type="image/png" href="/optimized/hresh-favicon.png" />
    <link rel="stylesheet" href="/fonts/fonts.css" />
    <link rel="stylesheet" href="/seo/product-page.css" />
  </head>
  <body>
    <header class="site-header directory-topbar">
      <span class="brand">Hresh<span>赫什</span></span>
      <a class="directory-back" href="/#desktop"><span aria-hidden="true">←</span> 返回星空桌面</a>
    </header>
    <main>
      <header class="directory-header">
        <h1>独立产品作品集</h1>
        <p>${portfolioProducts.length} 个作品</p>
      </header>
      <nav class="directory-nav" aria-label="按用途浏览">${directoryNav}</nav>
      <div class="directory-groups">
${directorySections}
      </div>
    </main>
  </body>
</html>`;
}

function renderProductPage(page, product) {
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
    ],
  };
  const links = (product.links || []).map((link) => `<a class="button button-secondary" href="${escapeHtml(link.href)}" target="_blank" rel="noreferrer">${escapeHtml(getProductLinkLabel(link))} <span aria-hidden="true">↗</span></a>`).join('');
  const faqHtml = page.faqs.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('');
  const qr = product.qr?.src ? `<div class="mini-program-entry">
            <img src="${escapeHtml(product.qr.src)}" alt="${escapeHtml(product.name)}微信小程序码" width="160" height="160" />
            <p>${escapeHtml(product.qr.searchHint || '微信扫码打开小程序')}</p>
          </div>` : '';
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
    <meta name="theme-color" content="#101115" />
    <link rel="canonical" href="${canonical}" />
    <link rel="alternate" hreflang="zh-CN" href="${canonical}" />
    <meta property="og:type" content="website" />
    <meta property="og:locale" content="zh_CN" />
    <meta property="og:site_name" content="Hresh赫什" />
    <meta property="og:title" content="${escapeHtml(page.title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:alt" content="${escapeHtml(`${product.name} 功能插图`)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(page.title)}" />
    <meta name="twitter:description" content="${escapeHtml(page.description)}" />
    <meta name="twitter:image" content="${image}" />
    <script type="application/ld+json">${escapeJson(structuredData)}</script>
    <title>${escapeHtml(page.title)}</title>
    <link rel="icon" type="image/png" href="/optimized/hresh-favicon.png" />
    <link rel="stylesheet" href="/fonts/fonts.css" />
    <link rel="stylesheet" href="/seo/product-page.css" />
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="/">Hresh<span>赫什</span></a>
      <nav aria-label="主要导航"><a href="/">首页</a><a href="/products/">产品</a></nav>
    </header>
    <main>
      <nav class="breadcrumb" aria-label="面包屑"><a href="/">首页</a><span>/</span><a href="/products/">产品</a><span>/</span><span aria-current="page">${escapeHtml(product.name)}</span></nav>
      <section class="hero">
        <div class="hero-copy">
          <p class="eyebrow">${escapeHtml(product.category)}</p>
          <h1>${escapeHtml(product.name)}</h1>
          <p class="lede">${escapeHtml(product.description)}</p>
          <p class="audience"><strong>适合谁：</strong>${escapeHtml(page.audience)}</p>
          ${links ? `<div class="actions">${links}</div>` : ''}${qr}
        </div>
        <figure${product.creativeSkill ? ' class="hero-cover-full"' : ''}><picture><source type="image/webp" srcset="${escapeHtml(optimizedWebp(product.cover))}" /><img src="${escapeHtml(product.cover)}" alt="${escapeHtml(`${product.name} 功能插图`)}" width="1200" height="675" fetchpriority="high" /></picture><figcaption>${escapeHtml(product.visualCaption || product.category)}</figcaption></figure>
      </section>
      <section class="content-block" aria-labelledby="capabilities-heading"><p class="eyebrow">CORE CAPABILITIES</p><h2 id="capabilities-heading">这个产品如何工作</h2><ul class="capabilities">${capabilities}</ul></section>
      <section class="content-block faq" aria-labelledby="faq-heading"><p class="eyebrow">FAQ</p><h2 id="faq-heading">常见问题</h2>${faqHtml}</section>
      <section class="content-block related" aria-labelledby="related-heading"><p class="eyebrow">MORE PRODUCTS</p><h2 id="related-heading">继续探索</h2><div>${related}</div></section>
    </main>
    <footer>Hresh赫什 · 用 AI 把想法做成产品</footer>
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
  ...items.map(async ({ page, product }) => {
    const directory = resolve(process.cwd(), 'public', page.path.replace(/^\//, ''));
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, 'index.html'), renderProductPage(page, product));
  }),
]);

console.log(`Generated products index + ${items.length} product pages.`);
