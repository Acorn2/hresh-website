import { manuscriptHref } from './manuscripts.js';
import { portfolioProducts } from '../components/homeData.js';
import { getProductHref, getProductLinkLabel } from './productPages.js';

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
  const href = getProductHref(product);
  return !href || product.directoryGroup === 'detours' ? '/products/#' + coverId(product) : href;
}

function renderDirectoryItem(product) {
  const href = getProductHref(product);
  const internal = href?.startsWith('/');
  const status = product.status === '产品作品' ? '' : product.status;
  const rowContent = `<picture data-proof="${escapeHtml(optimizedWebp(product.cover))}" data-caption="${escapeHtml(product.visualCaption || product.category)}" data-desc="${escapeHtml(product.description)}"><source type="image/webp" srcset="${escapeHtml(optimizedWebp(product.cover, 480))}" /><img src="${escapeHtml(product.cover)}" alt="${escapeHtml(`${product.name} 作品封面`)}" width="96" height="54" loading="lazy" /></picture>
              <span class="directory-item-copy">
                <strong>${escapeHtml(product.name)}</strong>
                <span class="directory-item-meta">${escapeHtml(product.category)}</span>
                ${status ? `<span class="directory-item-status${status === '代表作品' ? ' is-featured' : ''}">${escapeHtml(status)}</span>` : ''}
              </span>`;
  if (internal) {
    return `<li><a class="directory-item directory-item-link" href="${escapeHtml(href)}">${rowContent}
              <span class="directory-item-action" aria-hidden="true">详情 →</span>
            </a></li>`;
  }

  const link = product.links?.[0];
  const story = manuscriptHref(product);
  const actions = [
    story && `<a href="${escapeHtml(story)}">看产品拆解 →</a>`,
    href && link && `<a href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${escapeHtml(getProductLinkLabel(link))} <span aria-hidden="true">↗</span></a>`,
  ].filter(Boolean);
  return `<li><details>
            <summary class="directory-item directory-item-expand">${rowContent}
              <span class="directory-item-action" aria-hidden="true"></span>
            </summary>
            <div class="directory-item-detail">
              <p id="${coverId(product)}">${escapeHtml(product.description)}</p>${actions.map(action => `\n              ${action}`).join('')}
            </div>
          </details></li>`;
}

export const sections = [
  { id: 'tools', label: '效率与开发' },
  { id: 'explore', label: '生活与探索' },
  { id: 'creation', label: 'AI 内容创作' },
  { id: 'cases', label: '实战案例' },
  { id: 'detours', label: '走过的弯路' },
].map(group => ({
  ...group,
  products: portfolioProducts.filter(product => product.directoryGroup === group.id),
}));

export const directoryNav = sections.map(({ id, label }, index) => `<a href="#${id}"${index === 0 ? ' class="is-active"' : ''}>${label}</a>`).join('');
export const directorySections = sections.map(({ id, label, products }) => `        <section class="directory-group" id="${id}" tabindex="-1" aria-labelledby="${id}-heading">
          <h2 id="${id}-heading">${label} <span>${products.length} 项</span></h2>
          <ul class="directory-list" role="list">
            ${products.map(renderDirectoryItem).join('\n            ')}
          </ul>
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
