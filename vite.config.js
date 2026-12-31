import { sitePages, siteUrl } from './src/seo/site.js';
import { shareHead, journalHead } from './src/seo/share.js';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { journalPhotos, albumMarkup, erqiCover, erqiTimeline, invitation, viewer } from './src/seo/album.js';
import { wechatContact } from './src/seo/wechatContact.js';
import { journalEditor } from './src/seo/journalEditor.js';
import SiteHeader from './src/components/SiteHeader.js';
import { journalBookmarks, fragmentCards, pageCount } from './src/seo/lifeJournal.js';
import { sections, workshopPreview, workshopPick } from './src/seo/portfolioDirectory.js';
import { getProductHref, productPages } from './src/seo/productPages.js';

function staticDirectoryIndex() {
  const directories = new Set([...Object.keys(sitePages).filter(path => path !== '/' && path.endsWith('/')), ...productPages.map(page => page.path)]);
  function serveDirectoryIndex(server) {
    server.middlewares.use((request, response, next) => {
      const url = request.url;
      if (!url) return next();
      const pathname = url.split('?', 1)[0];
      // Only redirect explicit requests. The directory rewrite below must stay internal.
      if ((request.method === 'GET' || request.method === 'HEAD') && pathname.endsWith('/index.html')) {
        const target = pathname.slice(0, -'index.html'.length);
        if (target === '/' || directories.has(target)) {
          response.writeHead(301, { Location: target + url.slice(pathname.length) });
          response.end();
          return;
        }
      }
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
        handler(html, { path }) {
          if (!html.includes('<!-- site masthead -->')) return html;
          const album = html.includes('<!-- album photos -->');
          const erqi = html.includes('<!-- erqi timeline -->');
          const making = path.startsWith('/making-of/');
          const section = making ? 'making-of' : album || erqi ? 'album' : 'home';
          const key = erqi ? 'erqi' : section;
          const metadata = key === 'home' ? '' : journalHead(key, making ? undefined : journalPhotos(key));
          html = html.replace('<!-- site masthead -->', () => renderToStaticMarkup(createElement(SiteHeader, { section })))
            .replace('<!-- share head -->', () => shareHead(key) + metadata)
            .replace('<!-- party invitation -->', () => invitation)
            .replace('<!-- photo viewer -->', () => viewer)
            .replace('<!-- wechat contact -->', () => wechatContact)
            .replace('<!-- journal editor -->', () => journalEditor);
          if (making) return html;
          if (erqi) return html.replace('<!-- erqi cover -->', () => erqiCover)
            .replace('<!-- erqi timeline -->', () => erqiTimeline);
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
              url: href && new URL(href, siteUrl).href,
            };
          });
          return html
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
        makingOf: resolve(process.cwd(), 'making-of/index.html'),
        erqi: resolve(process.cwd(), 'erqi/index.html'),
        album: resolve(process.cwd(), 'album/index.html'),
        desktop: resolve(process.cwd(), 'desktop/index.html'),
      },
    },
  },
});
