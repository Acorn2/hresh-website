import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { albumMarkup, erqiPages, invitation, viewer } from './src/seo/album.js';
import SiteHeader from './src/components/SiteHeader.js';
import { journalBookmarks, fragmentCards, pageCount } from './src/seo/lifeJournal.js';
import { sections, workshopPreview, workshopPick } from './src/seo/portfolioDirectory.js';
import { getProductHref, productPages } from './src/seo/productPages.js';

function staticDirectoryIndex() {
  const directories = new Set(['/album/', '/manuscripts/', '/products/', ...productPages.map((page) => page.path)]);
  function serveDirectoryIndex(server) {
    server.middlewares.use((request, _response, next) => {
      const url = request.url;
      if (!url) return next();
      const pathname = url.split('?', 1)[0];
      const directory = pathname.endsWith('/') ? pathname : `${pathname}/`;
      if (directories.has(directory)) {
        request.url = `${directory}index.html${url.slice(pathname.length)}`;
      }
      next();
    });
  }

  return {
    name: 'static-directory-index',
    configureServer: serveDirectoryIndex,
    configurePreviewServer: serveDirectoryIndex,
  };
}

export default defineConfig({
  server: {
    port: 5171,
  },
  plugins: [
    staticDirectoryIndex(),
    {
      name: 'static-home-portfolio',
      transformIndexHtml: {
        order: 'pre',
        handler(html) {
          if (!html.includes('<!-- site masthead -->')) return html;
          const album = html.includes('<!-- album photos -->');
          const section = album ? 'album' : 'home';
          html = html.replace('<!-- site masthead -->', () => renderToStaticMarkup(createElement(SiteHeader, { section })))
            .replace('<!-- party invitation -->', () => invitation)
            .replace('<!-- photo viewer -->', () => viewer);
          if (album) return html.replace('<!-- album photos -->', () => albumMarkup);
          const products = sections.flatMap(group => group.products);
          const featured = [...html.matchAll(/<a class="feature" href="([^"]+)"/g)].map(([, path]) => {
            const product = products.find(item => getProductHref(item) === path);
            if (!product) throw new Error(`Unknown featured product: ${path}`);
            return product;
          });
          const items = featured.map((product, index) => {
            const href = getProductHref(product);
            return {
              '@type': 'ListItem', position: index + 1, name: product.name,
              url: href && new URL(href, 'https://www.hreshhao.com').href,
            };
          });
          return html
            .replace('<!-- erqi pages -->', () => erqiPages)
            .replace('<!-- workshop pick -->', () => workshopPick)
            .replace('<!-- workshop preview -->', () => workshopPreview)
            .replace('<!-- journal bookmarks -->', () => journalBookmarks)
            .replace('<!-- fragment cards -->', () => fragmentCards)
            .replace('__PAGE_COUNT__', String(pageCount))
            .replaceAll('__PRODUCT_COUNT__', String(products.length))
            .replace('__FEATURE_COUNT__', String(items.length))
            .replace('__ITEM_LIST__', () => JSON.stringify(items).replaceAll('<', '\\u003c'));
        },
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        album: resolve(process.cwd(), 'album/index.html'),
        desktop: resolve(process.cwd(), 'desktop/index.html'),
      },
    },
  },
});
