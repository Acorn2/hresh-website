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
  if (path.startsWith('/works/portfolio/')) {
    return path.replace('/works/portfolio/', '/works/portfolio/optimized/').replace(/\.png$/, `-${width}.webp`);
  }
  return path.replace('/works/', '/works/optimized/').replace(/\.png$/, '.webp');
}

function renderDirectoryItem(product) {
  const href = getProductHref(product);
  const internal = href?.startsWith('/');
  const status = product.status === '产品作品' ? '' : product.status;
  const coverStyle = internal ? ` style="--cover-transition: cover-${escapeHtml(href.split('/')[2])}"` : '';
  const rowContent = `<picture${coverStyle} data-proof="${escapeHtml(optimizedWebp(product.cover))}" data-caption="${escapeHtml(product.visualCaption || product.category)}" data-desc="${escapeHtml(product.description)}"><source type="image/webp" srcset="${escapeHtml(optimizedWebp(product.cover, 480))}" /><img src="${escapeHtml(product.cover)}" alt="" width="96" height="54" loading="lazy" /></picture>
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
  return `<li><details>
            <summary class="directory-item directory-item-expand">${rowContent}
              <span class="directory-item-action" aria-hidden="true"></span>
            </summary>
            <div class="directory-item-detail">
              <p>${escapeHtml(product.description)}</p>
              ${manuscriptHref(product) ? `<a href="${escapeHtml(manuscriptHref(product))}">看产品拆解 →</a>` : ''}
              ${href && link ? `<a href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${escapeHtml(getProductLinkLabel(link))} <span aria-hidden="true">↗</span></a>` : ''}
            </div>
          </details></li>`;
}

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
export const sections = groups.filter((group) => group.products.length);

export const directoryNav = sections.map(({ id, label }, index) => `<a href="#${id}"${index === 0 ? ' class="is-active"' : ''}>${label}</a>`).join('');
export const directorySections = sections.map(({ id, label, products }) => `        <section class="directory-group" id="${id}" tabindex="-1" aria-labelledby="${id}-heading">
          <h2 id="${id}-heading">${label} <span>${products.length} 项</span></h2>
          <ul class="directory-list" role="list">
            ${products.map(renderDirectoryItem).join('\n            ')}
          </ul>
        </section>`).join('\n');
