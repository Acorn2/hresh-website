# Architecture

更新日期：2026-12-10

## SEO 静态产品页

### 取：访客与爬虫如何获得结果

1. 首页的产品卡保留交互式“作品档案”，并新增指向产品独立页的普通链接。
2. `/products/` 展示作品目录。首页索引与目录共用产品入口，优先链接独立介绍页，其次使用已登记的公开链接。没有入口的作品只在目录展示介绍和状态。两个微信小程序的介绍页直接展示小程序码。
3. 搜索引擎从 `sitemap.xml` 发现静态页面，再沿页内产品关联链接继续抓取。

### 存：事实来源与构建产物

- `src/components/homeData.js`：已有产品事实、公开链接、封面和能力清单。
- `src/seo/productPages.js`：仅保存产品 slug、搜索摘要、适用对象、应用类型与 FAQ。
- `scripts/generate-product-pages.mjs`：构建时将两层资料合成为 `public/products/**/index.html`。
- `public/seo/product-page.css`：独立页的无构建样式；`public/sitemap.xml`：已确认公开页的清单。

### 进：变更与失败处理

新增或下线产品时，先更新产品事实及 SEO 配置，再运行构建。每个独立页必须匹配已有作品及其公开链接或小程序码。回退时移除对应 sitemap 条目与 SEO 配置，再重新构建；不删除产品原始作品资料。
