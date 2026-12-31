import assert from 'node:assert/strict';
import { preview } from 'vite';
import { productPages } from '../src/seo/productPages.js';
import { sitePages, siteUrl } from '../src/seo/site.js';

const directories = [...Object.keys(sitePages), ...productPages.map(page => page.path)]
  .filter(path => path.endsWith('/'));
const query = '?utm_source=redirect-check&ref=%2Findex.html&tag=a+b&tag=2';
const server = process.argv[2] ? null : await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });

try {
  const origin = server ? `http://127.0.0.1:${server.httpServer.address().port}` : new URL(process.argv[2]).origin;
  const request = (path, method = 'GET') => fetch(origin + path, {
    method, redirect: 'manual', signal: AbortSignal.timeout(10000),
  });
  for (const path of directories) {
    for (const [method, suffix] of [['HEAD', ''], ['GET', query]]) {
      const alias = path + 'index.html' + suffix;
      const response = await request(alias, method);
      await response.body?.cancel();
      assert.equal(response.status, 301, method + ' ' + alias);
      const location = response.headers.get('location');
      assert.ok(location, 'Missing Location for ' + alias);
      assert.equal(new URL(location, origin).href, origin + path + suffix, alias);
    }
    const target = await request(path + query);
    assert.equal(target.status, 200, 'Unexpected second redirect or error at ' + path);
    assert.ok((await target.text()).includes(`rel="canonical" href="${siteUrl}${path}"`), 'Wrong page at ' + path);
  }
  for (const path of [
    '/manuscripts/demo.html', '/desktop/index.html',
    '/prototypes/linkbox-manuscript/index.html', '/prototypes/linkbox-manuscript/redirect.js',
  ]) {
    const response = await request(path + query, 'HEAD');
    assert.equal(response.status, 200, 'Changed legacy or standalone page ' + path);
  }
  for (const path of ['/products/not-a-real-product/index.html', '/blog/not-a-real-post/index.html']) {
    const response = await request(path, 'HEAD');
    // Vite's development fallback can return the homepage. It must not issue a permanent redirect.
    assert.ok(![301, 308].includes(response.status), 'Redirected a missing page ' + path);
  }
  console.log(`Redirects OK: ${directories.length} directories, GET/HEAD, query strings, canonical targets and legacy paths`);
} finally {
  await server?.close();
}
