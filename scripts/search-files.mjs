import { sitePages, siteUrl } from '../src/seo/site.js';

export function sitemap(paths) {
  // Omit lastmod when we don't have a verified editorial date. Never use the build time.
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `  <url><loc>${siteUrl}${path}</loc></url>`).join('\n')}
</urlset>
`;
}

export function llms(items) {
  const pages = Object.entries(sitePages).map(([path, name]) => `- [${name}](${siteUrl}${path})`);
  const products = items.map(({ product, page, entry }) => {
    const access = [
      entry && `[${entry.includes('github.com/') ? '项目仓库' : entry.includes('apps.apple.com/') ? 'App Store' : '打开网站'}](${entry})`,
      product.qr && `微信搜索「${product.qr.name}」`,
      page.guide && `[${page.guide.label}](${page.guide.href})`,
    ].filter(Boolean);
    return `- [${product.name}](${siteUrl}${page.path})（${product.category}）${page.description} ${access.join(' · ')}`;
  });
  return `# Hresh赫什（赫什的人生小屋）

> 我是赫什，住在武汉的独立开发者。这里记录我用 AI 做的产品、写过的文章，还有我和三花柯基二七的生活。

${pages.join('\n')}

## 关于作者

- 称呼：Hresh赫什（Hresh / 赫什）
- 身份：独立开发者，2018 年 7 月毕业后赴上海从事开发工作，2021 年 7 月回到武汉，2023 年 4 月 27 日领养三花柯基「二七」。
- 写作与公开账号：
  - 知乎：https://www.zhihu.com/people/hao-an-kang
  - 掘金：https://juejin.cn/user/2664871918047063
  - CSDN：https://blog.csdn.net/Herishwater
  - 哔哩哔哩：https://space.bilibili.com/58333954
  - GitHub：https://github.com/Acorn2

## 公开作品

${products.join('\n')}

## 联系与引用

- [联系赫什](${siteUrl}/#contact)
- 引用产品功能时，请链接到对应的作品详情页。截图中的示例记录、费用和日期只用于演示。
`;
}
