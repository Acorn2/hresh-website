# Architecture

更新日期：2026-12-11

## SEO 静态产品页

### 取：访客与爬虫如何获得结果

1. 首页依次展示作者与产品体验、构建记录、其他作品和公开账号。首屏以原生单选控件切换通辽宇宙、LinkBox 和 DevNook，普通链接直接打开档案、商店或官网，旧桌面书签回到首页。首页动效由 `src/homeMotion.js` 管理，地球仅在可见、选中且启用动态时逐帧绘制。地球上下文不可用时保留地图图像。
2. `/products/` 展示作品目录。首页索引与目录共用产品入口，优先链接独立介绍页，其次使用已登记的公开链接。没有入口的作品只在目录展示介绍和状态。两个微信小程序的介绍页直接展示小程序码。
3. 搜索引擎从 `sitemap.xml` 发现静态页面，再沿页内产品关联链接继续抓取。

### 存：事实来源与构建产物

- `src/seo/portfolioDirectory.js` 同时供首页模板和产品目录生成器使用。
- `src/seo/manuscripts.js` 保存图文手稿的场景与步骤。生成器把它们合成 `/manuscripts/` 的可展开条目。`/manuscripts/demo.html` 用 Canvas 2D 按滚动进度显示链接归档和知识关系图。
- `src/components/homeData.js`：已有产品事实、公开链接、封面和能力清单。
- `src/seo/productPages.js`：仅保存产品 slug、搜索摘要、适用对象、应用类型与 FAQ。
- `scripts/generate-product-pages.mjs`：构建时将两层资料合成为 `public/products/**/index.html`。
- `public/seo/product-page.css`：独立页的无构建样式；`public/sitemap.xml`：已确认公开页的清单。

### 进：变更与失败处理

新增或下线产品时，先更新产品事实及 SEO 配置，再运行构建。每个独立页必须匹配已有作品及其公开链接或小程序码。回退时移除对应 sitemap 条目与 SEO 配置，再重新构建；不删除产品原始作品资料。
