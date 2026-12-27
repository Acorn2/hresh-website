import { manuscriptHref } from './manuscripts.js';
import { portfolioProducts } from '../components/homeData.js';
import { getProductHref, getProductLinkLabel, getProductPage } from './productPages.js';

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function optimizedWebp(path, width = 960) {
  return path.replace(/\.jpg$/, `-${width}.webp`);
}

export function coverId(product) {
  return product.cover.split('/').pop().replace(/\.jpg$/, '');
}

export function previewHref(product) {
  return getProductHref(product) || '/products/#' + coverId(product);
}

function renderScreens(product) {
  const screens = product.screens;
  if (!screens?.length) return '';
  const photos = screens.map(([src, label, width, height]) => `<a class="screen" href="${escapeHtml(src)}" data-expand aria-label="放大查看${escapeHtml(label)}" style="--ratio: ${width} / ${height}">
        <img${height >= width * 2 ? ' class="phone-screen"' : ''} loading="lazy" decoding="async" src="${escapeHtml(src)}" alt="${escapeHtml(label)}" width="${width}" height="${height}">
      </a>`).join('');
  const gallery = screens.length > 1
    ? `<div class="screen-strip is-series" role="group" aria-label="${escapeHtml(product.name)}截图">
      <div class="screen-track">${photos}</div>
    </div>`
    : `<div class="screen-strip">${photos}</div>`;
  return `<figure class="work-screens">
    ${gallery}
    <figcaption><span>${escapeHtml(product.screenCaption || screens[0][1])}</span><a href="${escapeHtml(screens[0][0])}" data-expand>查看大图 ↗</a></figcaption>
  </figure>`;
}

export function renderWorkExample(product) {
  if (product.steps) {
    return `<ol class="work-steps">${product.steps.map(([title, text]) =>
      `<li><strong>${escapeHtml(title)}</strong>${escapeHtml(text)}</li>`).join('')}</ol>`;
  }
  const { video } = product;
  if (!video) return renderScreens(product);
  return `<figure class="work-screens">
    <div class="screen-strip"><video controls playsinline preload="none" width="960" height="540"
      aria-label="${escapeHtml(video.label)}" poster="${escapeHtml(video.poster)}" src="${escapeHtml(video.src)}"></video></div>
    <figcaption>${escapeHtml(video.label)}<a href="${escapeHtml(video.src)}">打开样片 ↗</a></figcaption>
  </figure>${renderScreens(product)}`;
}

export function renderNote(product) {
  const { note } = product;
  return note ? `<p class="work-note"><strong>${escapeHtml(note[0])}</strong>${escapeHtml(note[1])}</p>` : '';
}

export function getWebsite(links) {
  return links.find(link => link.type === 'website' && new URL(link.href).pathname === '/')
    || links.find(link => link.type === 'website');
}

// Keep the same destination, order and mini program code on the card and detail page.
export function renderAccess(product, extra = '') {
  const links = product.links || [];
  const website = getWebsite(links);
  const buttons = links.map(link => `<a class="button" href="${escapeHtml(link.href)}" target="_blank" rel="noreferrer">${escapeHtml(getProductLinkLabel(link))}<span aria-hidden="true">↗</span></a>`).join('');
  const address = website ? `<a class="website-address" href="${escapeHtml(website.href)}" target="_blank" rel="noreferrer">${escapeHtml(website.href.replace(/^https:\/\//, '').replace(/\/$/, ''))}</a>` : '';
  const code = product.qr ? `<div class="mini-program-entry">
    <a href="${escapeHtml(product.qr.src)}" data-expand data-code="${escapeHtml(product.qr.name)}" aria-label="查看${escapeHtml(product.qr.name)}微信小程序码">
      <img src="${escapeHtml(product.qr.src)}" alt="${escapeHtml(product.qr.name)}微信小程序码" loading="lazy" width="128" height="128">
      <span>微信小程序码</span>
    </a>
    <p><strong>${escapeHtml(product.qr.hint || '微信扫码打开')}</strong>微信搜索「${escapeHtml(product.qr.name)}」</p>
  </div>` : '';
  if (!buttons && !code) return '';
  return `<div class="work-access">${buttons ? `<div class="web-entry"><div class="actions">${buttons}${extra}</div>${address}</div>` : ''}${code}</div>`;
}

function renderItem(product) {
  const id = coverId(product);
  const title = escapeHtml(product.name);
  const shortName = escapeHtml(product.name.split(' / ')[0]);
  const story = manuscriptHref(product);
  const page = getProductPage(product.name);
  const status = product.status === '产品作品' ? '' : `<span class="work-status">${escapeHtml(product.status)}</span>`;
  // Keep the demo or installation action in reach; group supporting links below the example.
  const links = product.links || [];
  const secondary = links.filter((link, i) => i > 0 && ['github', 'upstream', 'download'].includes(link.type));
  const more = [
    page && `<a href="${page.path}">了解${shortName} →</a>`,
    ...secondary.map(link => `<a href="${escapeHtml(link.href)}" target="_blank" rel="noreferrer">${escapeHtml(getProductLinkLabel(link))} ↗</a>`),
    story && `<a href="${story}">${story.includes('demo.html') ? shortName + '互动演示' : shortName + '使用步骤'} →</a>`,
    page?.story && `<a href="${page.path}#story">${escapeHtml(page.story.title)} →</a>`,
    product.related && `<a href="${escapeHtml(product.related.href)}">${escapeHtml(product.related.label)} →</a>`,
  ].filter(Boolean);
  const content = [
    product.noteBeforeAccess && renderNote(product),
    renderAccess({ ...product, links: links.filter(link => !secondary.includes(link)) }),
    renderWorkExample(product),
    !product.noteBeforeAccess && renderNote(product),
    more.length && `<footer class="work-more">${more.join('')}</footer>`,
  ].filter(Boolean).join('\n    ');
  return `<article class="work-card" id="${id}" aria-labelledby="${id}-name">
    <header class="work-heading">
      <img class="work-stamp" src="${optimizedWebp(product.cover, 480)}" width="96" height="54" loading="lazy" alt="">
      <div><h3 tabindex="-1" id="${id}-name">${page ? `<a href="${page.path}">${title}</a>` : title}</h3>
        <div class="work-meta">${escapeHtml(product.category)}${status}</div>
      </div>
    </header>
    <p class="work-description">${escapeHtml(product.description)}</p>
    ${content}
  </article>`;
}

function renderIndexLink(product) {
  return `<a class="directory-item" href="#${coverId(product)}">
    <img src="${optimizedWebp(product.cover, 480)}" alt="" loading="lazy" width="96" height="54">
    <span><strong>${escapeHtml(product.name)}</strong>${escapeHtml(product.pitch)}</span>
  </a>`;
}

export const sections = [
  { id: 'tools', label: '效率与开发' },
  { id: 'explore', label: '生活与探索' },
  { id: 'creation', label: 'AI 内容创作' },
  { id: 'cases', label: '实战案例' },
].map(group => ({
  ...group,
  products: portfolioProducts.filter(product => product.directoryGroup === group.id),
}));

export const directoryNav = sections.map(({ id, label, products }) =>
  `<a href="#${id}">${label}<small>${products.length}</small></a>`).join('');

export const directorySections = sections.map(({ id, label, products }) => `
  <section class="directory-group" id="${id}" aria-labelledby="${id}-heading">
    <h2 id="${id}-heading">${label}</h2>
    <nav class="directory-index" aria-label="${label}作品">${products.map(renderIndexLink).join('')}</nav>
    <div class="work-sheets">${products.map(renderItem).join('\n')}</div>
  </section>`).join('\n');

function previewCard(product) {
  const destination = previewHref(product);
  const caption = getProductHref(product) ? product.visualCaption : product.status;
  return `<a href="${escapeHtml(destination)}">
    <img src="${escapeHtml(optimizedWebp(product.cover, 480))}" width="480" height="270" loading="lazy" alt="${escapeHtml(`${product.name} — ${caption}`)}">
    <strong>${escapeHtml(product.name)}</strong>
    <span>${escapeHtml(caption)}</span>
  </a>`;
}

export const workshopPick = previewCard(portfolioProducts.find(product => getProductHref(product)?.startsWith('/')));

const dailyPicks = ['bank-radar', 'city-fun-radar', 'better-gathering', 'pets-care', 'cloud-fireworks', 'travel-planning'];
const scenes = ['explore', 'tools', 'creation'].map(id => {
  const group = sections.find(group => group.id === id);
  if (id !== 'explore') return group;
  const rank = product => {
    const index = dailyPicks.indexOf(coverId(product));
    return index < 0 ? dailyPicks.length : index;
  };
  return { ...group, label: '生活与日常', products: [...group.products].sort((a, b) => rank(a) - rank(b)) };
});

function previewGrid({ id, products }) {
  const cards = products.map(previewCard);
  const rest = cards.slice(4);
  // Keep overflow links outside the closed disclosure so desktop keyboards can reach them.
  const more = rest.length ? `
      <details class="scene-more">
        <summary aria-controls="more-${id}"><span>展开其余 ${rest.length} 件 ▾</span><span>收起 ▴</span></summary>
      </details>
      <div id="more-${id}" class="scene-extra">${rest.join('')}</div>` : '';
  return `<div class="scene-preview" data-scene="${id}">
    <div class="thumbnails">${cards.slice(0, 4).join('')}${more}</div>
  </div>`;
}

export const workshopPreview = `<fieldset class="scenes">
  <legend>按生活场景浏览作品</legend>
  ${scenes.map(({ id, label, products }, index) => `<input type="radio" name="scene" id="scene-${id}" ${index === 0 ? 'checked' : ''}>
  <label for="scene-${id}">${label}<small>${products.length}</small></label>`).join('')}
  ${scenes.map(previewGrid).join('')}
</fieldset>`;
