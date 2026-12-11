import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { productPages } from './src/seo/productPages.js';

function staticDirectoryIndex() {
  const directories = new Set(['/products/', ...productPages.map((page) => page.path)]);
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
  plugins: [staticDirectoryIndex()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
      },
    },
  },
});
