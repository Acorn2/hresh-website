import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { parse } from 'parse5';
import { portfolioProducts } from '../src/components/homeData.js';
import { productPages } from '../src/seo/productPages.js';
import { posts } from '../src/seo/blog.js';
import { diaryEntries, diaryPath } from '../src/seo/diary.js';
import { exampleDemos } from '../src/seo/examples.js';
import { sitePages, siteUrl } from '../src/seo/site.js';

const read = path => readFileSync('dist' + path, 'utf8');
const paths = [...Object.keys(sitePages), ...productPages.map(p => p.path)];
const absolute = path => siteUrl + path;
const errors = [];
function check(ok, message) {
  if (!ok) errors.push(message);
}
function sameItems(actual, expected, label) {
  try {
    assert.deepEqual([...actual].sort(), [...expected].sort());
  } catch (error) {
    errors.push(label + ': ' + error.message);
  }
}

const publicNames = portfolioProducts.filter(p => !p.directoryOnly).map(p => p.name);
sameItems(productPages.map(p => p.productName), publicNames, 'Public products');
check(new Set(paths).size === paths.length, 'Duplicate page path');
check(new Set(portfolioProducts.map(p => p.name)).size === portfolioProducts.length, 'Duplicate product name');
sameItems(readdirSync('dist/products', { recursive: true }).filter(f => f.endsWith('.html')),
  ['index.html', ...productPages.map(p => p.path.slice('/products/'.length) + 'index.html')], 'Unexpected or missing product HTML');
sameItems(readdirSync('dist/blog', { recursive: true }).filter(f => f.endsWith('.html')),
  ['index.html', ...posts.map(post => post.path.slice('/blog/'.length) + 'index.html')], 'Unexpected or missing blog HTML');
sameItems(readdirSync('dist/diary', { recursive: true }).filter(f => f.endsWith('.html')),
  ['index.html', ...diaryEntries.map(entry => entry.slug + '/index.html')], 'Unexpected or missing diary HTML');
sameItems(readdirSync('dist/examples', { recursive: true }).filter(f => f.endsWith('.html')),
  ['index.html', ...exampleDemos.map(demo => demo.slug + '/index.html')], 'Unexpected or missing examples HTML');
sameItems([...read('/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]), paths.map(absolute), 'Sitemap');
check(read('/robots.txt').includes('Sitemap: ' + absolute('/sitemap.xml')), 'robots.txt sitemap');
const llms = read('/llms.txt');
sameItems([...llms.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map(m => new URL(m[1]))
  .filter(url => url.origin === siteUrl && !url.hash).map(url => url.href), paths.map(absolute), 'llms.txt');

function text(node) {
  return node.value ?? node.childNodes.map(text).join('');
}
function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* elements(child);
}
const attr = (node, key) => node.attrs.find(a => a.name === key)?.value;
const hasClass = (node, name) => attr(node, 'class')?.split(/\s+/).includes(name);
const pages = new Map();
const titles = new Set();
const descriptions = new Set();
const recommended = new Set();
const assets = new Set();
const fragments = [];
const mainNav = ['/', '/products/', '/diary/', '/album/', '/blog/', '/examples/'];
for (const path of paths) {
  const html = read(path.endsWith('/') ? path + 'index.html' : path);
  const nodes = [...elements(parse(html, { scriptingEnabled: false }))];
  const tags = name => nodes.filter(n => n.tagName === name);
  const meta = name => tags('meta').find(n => (attr(n, 'name') || attr(n, 'property')) === name);
  const content = name => meta(name) && attr(meta(name), 'content');
  const title = tags('title').map(text).join('').trim();
  const desc = content('description');
  const url = absolute(path);
  check(tags('h1').length === 1 && tags('title').length === 1, path + ' needs one H1 and title');
  check(title && !titles.has(title), path + ' duplicate or missing title');
  check(desc && !descriptions.has(desc), path + ' duplicate or missing description');
  titles.add(title);
  descriptions.add(desc);
  check(!/noindex/i.test(content('robots')), path + ' marked noindex');
  sameItems(tags('link').filter(n => attr(n, 'rel') === 'canonical').map(n => attr(n, 'href')), [url], path + ' canonical');
  check(content('og:url') === url && content('og:image'), path + ' sharing metadata');
  const isStandalone = path === '/manuscripts/demo.html' || exampleDemos.some(demo => demo.path === path);
  if (!isStandalone) {
    const header = tags('header').find(node => hasClass(node, 'site-masthead'));
    const items = header ? [...elements(header)] : [];
    const nav = items.find(node => node.tagName === 'nav');
    const links = nav ? [...elements(nav)].filter(node => node.tagName === 'a') : [];
    check(links.map(node => attr(node, 'href')).join(' ') === mainNav.join(' '), path + ' main navigation order');
    const section = path === '/erqi/' ? '/album/'
      : ['/manuscripts/', '/making-of/'].includes(path) ? '/blog/'
      : mainNav.find(href => href !== '/' && path.startsWith(href)) ?? '/';
    sameItems(links.filter(node => attr(node, 'aria-current')).map(node => attr(node, 'href')), [section], path + ' current navigation item');
    check(items.filter(node => node.tagName === 'button' && hasClass(node, 'share-entry')).length === 1
      && tags('script').filter(node => attr(node, 'src') === '/share.js').length === 1, path + ' shared header controls');
  }
  const graph = tags('script').filter(n => attr(n, 'type') === 'application/ld+json').flatMap(n => {
    const json = JSON.parse(text(n));
    return json['@graph'] || [json];
  });
  check(graph.some(o => o.url === url), path + ' missing matching JSON-LD');
  const links = new Set();
  pages.set(path, { links, ids: new Set(nodes.map(n => attr(n, 'id')).filter(Boolean)) });
  function inspect(value, anchor = false) {
    if (!value) return;
    const target = new URL(value, url);
    if (target.origin !== siteUrl) return;
    const file = decodeURIComponent(target.pathname);
    if (paths.includes(file)) {
      if (anchor) links.add(file);
      if (target.hash) fragments.push([path, file, decodeURIComponent(target.hash.slice(1))]);
    } else {
      check(!file.endsWith('.html') && statSync('dist' + file, { throwIfNoEntry: false })?.isFile(), path + ' broken link or asset ' + value);
      assets.add(file);
    }
  }
  inspect(content('og:image'));
  for (const n of nodes) {
    if (n.tagName === 'a' || n.tagName === 'link') inspect(attr(n, 'href'), n.tagName === 'a');
    inspect(attr(n, 'src'));
    inspect(attr(n, 'poster'));
    if (hasClass(n, 'share-entry')) inspect(attr(n, 'data-portrait'));
    for (const item of attr(n, 'srcset')?.split(',') || []) inspect(item.trim().split(/\s+/)[0]);
  }
  for (const obj of graph) {
    for (const img of [obj.image, obj.screenshot].flat().filter(Boolean)) inspect(img.contentUrl ?? img);
  }
  if (path === '/' || path === '/products/') {
    check(html.includes(portfolioProducts.length + ' 件作品'), path + ' product count');
  }
  if (path === '/products/') {
    const cards = nodes.filter(n => hasClass(n, 'work-card'));
    sameItems(cards.map(n => text([...elements(n)].find(el => el.tagName === 'h3'))),
      portfolioProducts.map(p => p.name), 'Directory names');
    sameItems(graph.find(o => o['@type'] === 'ItemList').itemListElement.map(o => o.name),
      portfolioProducts.map(p => p.name), 'Directory schema');
  }
  if (path === '/blog/') {
    const list = graph.find(o => o['@type'] === 'CollectionPage')?.mainEntity?.itemListElement ?? [];
    const bookmarks = tags('a').filter(a => hasClass(a, 'bookmark'));
    sameItems(bookmarks.map(a => attr(a, 'href')), [...posts.map(p => p.path), '/making-of/'], 'Blog index');
    check(list.length === bookmarks.length && bookmarks.every((a, i) =>
      list[i].url === absolute(attr(a, 'href')) && list[i].position === i + 1 &&
      list[i].name === sitePages[attr(a, 'href')] && text(a).includes(list[i].name)), 'Blog list schema');
  }
  if (path === '/diary/') {
    const list = graph.find(o => o['@type'] === 'CollectionPage')?.mainEntity?.itemListElement ?? [];
    const cards = tags('a').filter(a => hasClass(a, 'diary-card'));
    sameItems(cards.map(a => attr(a, 'href')), diaryEntries.map(diaryPath), 'Diary index');
    check(list.length === cards.length && cards.every((a, i) =>
      list[i].url === absolute(attr(a, 'href')) && list[i].position === i + 1 &&
      list[i].name === sitePages[attr(a, 'href')] && text(a).includes(list[i].name)), 'Diary list schema');
  }
  const diaryEntry = diaryEntries.find(entry => diaryPath(entry) === path);
  if (diaryEntry) {
    const article = graph.find(o => o['@type'] === 'BlogPosting');
    check(article?.headline === diaryEntry.title && text(tags('h1')[0]) === diaryEntry.title &&
      article.mainEntityOfPage === url && article.description === desc && article.datePublished === diaryEntry.date,
      path + ' stale diary schema');
    check(links.has('/diary/'), path + ' missing diary index link');
  }
  const post = posts.find(p => p.path === path);
  if (post) {
    const article = graph.find(o => o['@type'] === 'BlogPosting');
    check(article?.headline === post.title && text(tags('h1')[0]) === post.title &&
      article.mainEntityOfPage === url && article.description === desc && article.about?.['@id'] === absolute(post.product) + '#app',
      path + ' stale article schema');
    check(tags('article').length === 1 && tags('figure').every(fig => !attr(fig, 'data-screen')),
      path + ' missing article or unresolved figure');
    check(links.has(post.product) && links.has('/blog/'), path + ' missing product or index link');
  }
  const page = productPages.find(p => p.path === path);
  if (!page) continue;
  const name = page.productName;
  const heading = page.headingIntro ? `${page.headingIntro} ${name}` : name;
  check(tags('h1').some(h => text(h).trim() === heading) && llms.includes(`[${name}](${url})`), path + ' mismatched product name');
  check(tags('h2').some(h => attr(h, 'id') === 'capabilities-heading' && text(h) === (page.usageHeading ?? '怎么用')),
    path + ' mismatched usage heading');
  const product = portfolioProducts.find(p => p.name === name);
  const app = graph.find(o => o['@id'] === url + '#app');
  check(app?.name === name.split(' / ')[0] && app?.description === product.description && desc === page.description,
    path + ' stale app metadata');
  if (page.isAccessibleForFree === true) {
    const offer = app?.offers;
    check(offer?.['@type'] === 'Offer' && offer.price === 0 && offer.description?.includes('免费') &&
      nodes.some(n => hasClass(n, 'work-note') && text(n).includes(offer.description)) &&
      offer.url && tags('a').some(a => attr(a, 'href') === offer.url), path + ' invalid or undisclosed free offer');
  } else {
    check(!app?.offers, path + ' unverified offer');
  }
  sameItems((app?.screenshot ?? []).map(img => img.contentUrl), tags('img')
    .filter(img => hasClass(img.parentNode, 'screen')).map(img => absolute(attr(img, 'src'))), path + ' screenshots');
  const questions = graph.find(o => o['@type'] === 'FAQPage')?.mainEntity ?? [];
  sameItems(questions.map(q => q.name + q.acceptedAnswer.text), tags('details').map(text), path + ' FAQ');
  for (const link of product.links ?? []) {
    check(tags('a').some(n => attr(n, 'href') === link.href), path + ' missing entry ' + link.href);
  }
  if (product.qr) {
    check(tags('a').some(n => attr(n, 'data-code') === product.qr.name && attr(n, 'href') === product.qr.src),
      path + ' missing mini program code');
  }
  const related = nodes.find(n => hasClass(n, 'related'));
  const targets = related ? [...elements(related)].filter(n => n.tagName === 'a').map(n => attr(n, 'href')) : [];
  check(targets.length && !targets.includes(path) && targets.length === new Set(targets).size, path + ' invalid recommendations');
  targets.forEach(target => recommended.add(target));
}
for (const [from, to, id] of fragments) {
  check(pages.get(to).ids.has(id), `${from} broken anchor ${to}#${id}`);
}
check(pages.get('/').links.has('/blog/'), 'Missing homepage link to blog');
check(pages.get('/').links.has('/diary/'), 'Missing homepage link to diary');
check(pages.get('/').links.has('/examples/'), 'Missing homepage link to examples');
for (const post of posts) {
  check(pages.get(post.product)?.links.has(post.path), post.product + ' missing tutorial link ' + post.path);
}
const reachable = new Set(['/']);
for (const path of reachable) pages.get(path).links.forEach(link => reachable.add(link));
for (const path of paths) check(reachable.has(path), path + ' unreachable from home');
for (const { path } of productPages) {
  check(pages.get('/products/').links.has(path), path + ' missing from directory');
  check(recommended.has(path), path + ' not recommended by another product');
}
if (errors.length) throw new Error([...new Set(errors)].join('\n'));
console.log(`SEO OK: ${paths.length} pages, ${productPages.length} products, ${assets.size} local assets, ${fragments.length} anchors`);
