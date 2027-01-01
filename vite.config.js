import { sitePages, siteUrl } from './src/seo/site.js';
import { shareHead, journalHead } from './src/seo/share.js';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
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
import { renderDiary } from './src/seo/diaryPages.js';

const privateMediaTypes = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

async function loadDevDiaryEntries() {
  const publicPath = resolve(process.cwd(), 'src/seo/diary.js');
  const privatePath = resolve(process.cwd(), 'src/seo/diary.private.js');
  const { diaryEntries } = await import(`${pathToFileURL(publicPath).href}?t=${statSync(publicPath).mtimeMs}`);
  const publicSlugs = new Set(diaryEntries.map((entry) => entry.slug));
  let privateEntries = [];
  if (existsSync(privatePath)) {
    const mod = await import(`${pathToFileURL(privatePath).href}?t=${statSync(privatePath).mtimeMs}`);
    privateEntries = (mod.privateDiaryEntries ?? []).map((entry) => {
      if (publicSlugs.has(entry.slug)) {
        throw new Error(`Private diary slug conflicts with public diary: ${entry.slug}`);
      }
      return { ...entry, visibility: 'private' };
    });
  }
  return [...diaryEntries, ...privateEntries];
}

function serveDevPrivateDiary(server) {
  const mediaRoot = resolve(process.cwd(), '.private-diary/media');
  server.middlewares.use(async (request, response, next) => {
    const url = request.url;
    if (!url || (request.method !== 'GET' && request.method !== 'HEAD')) return next();
    const pathname = url.split('?', 1)[0];

    if (pathname.startsWith('/private-diary/')) {
      const relative = decodeURIComponent(pathname.slice('/private-diary/'.length));
      const target = resolve(mediaRoot, relative);
      if (!target.startsWith(mediaRoot + sep) || !existsSync(target) || !statSync(target).isFile()) {
        response.statusCode = 404;
        response.end('Not Found');
        return;
      }
      const mime = privateMediaTypes[extname(target).toLowerCase()] || 'application/octet-stream';
      response.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' });
      if (request.method === 'GET') response.end(readFileSync(target));
      else response.end();
      return;
    }

    if (pathname === '/diary' || pathname === '/diary/' || /^\/diary\/[a-z0-9-]+\/?$/.test(pathname)) {
      try {
        const entries = await loadDevDiaryEntries();
        if (pathname === '/diary' || pathname === '/diary/') {
          const html = renderDiary(null, { entries, includePrivate: true });
          response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
          response.end(request.method === 'GET' ? html : undefined);
          return;
        }
        const slug = pathname.slice('/diary/'.length).replace(/\/$/, '');
        const matched = entries.find((item) => item.slug === slug);
        if (!matched) return next();
        const html = renderDiary(matched, { entries, includePrivate: true });
        response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
        response.end(request.method === 'GET' ? html : undefined);
        return;
      } catch (error) {
        return next(error);
      }
    }
    next();
  });
}

function staticDirectoryIndex() {
  const directories = new Set([...Object.keys(sitePages).filter(path => path !== '/' && path.endsWith('/')), ...productPages.map(page => page.path)]);
  function serveDirectoryIndex(server) {
    server.middlewares.use((request, response, next) => {
      const url = request.url;
      if (!url) return next();
      const pathname = url.split('?', 1)[0];
      const query = url.slice(pathname.length);
      const isHtmlProxy = new URLSearchParams(query).has('html-proxy');
      // Only redirect explicit requests. Keep Vite's internal html-proxy modules intact,
      // and recover browsers that cached an earlier 301 from /index.html?html-proxy.
      if (isHtmlProxy && (pathname === '/' || directories.has(pathname))) {
        request.url = `${pathname}index.html${query}`;
        return next();
      }
      if (!isHtmlProxy && (request.method === 'GET' || request.method === 'HEAD') && pathname.endsWith('/index.html')) {
        const target = pathname.slice(0, -'index.html'.length);
        if (target === '/' || directories.has(target)) {
          response.writeHead(301, { Location: target + query, 'Cache-Control': 'no-store' });
          response.end();
          return;
        }
      }
      const directory = pathname.endsWith('/') ? pathname : `${pathname}/`;
      if (directories.has(directory)) {
        request.url = `${directory}index.html${query}`;
      }
      next();
    });
  }

  return {
    name: 'static-directory-index',
    configureServer(server) {
      serveDevPrivateDiary(server);
      serveDirectoryIndex(server);
    },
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
          html = html.replace('<!-- site masthead -->', () => renderToStaticMarkup(createElement(SiteHeader, { section, sharePortrait: key })))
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
