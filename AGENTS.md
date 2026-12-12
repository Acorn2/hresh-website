# Hresh赫什个人网站

- 首页入口是 `index.html`。Vite 在 `vite.config.js` 里按首页的 `a.feature` 提取精选链接并写入结构化数据。旧桌面入口只负责返回首页。
- 作品事实与公开入口在 `src/components/homeData.js`，详情页配置在 `src/seo/productPages.js`。未公开的作品可以出现在目录中，不生成独立页或站点地图条目。
- `public/products/**/index.html` 与 `public/manuscripts/index.html` 由 `scripts/generate-product-pages.mjs` 生成。在模板或数据源修改，运行 `npm run build` 后核对生成差异。互动手记 `public/manuscripts/demo.html` 是手写页面。
- `npm run dev` 启动开发站，`npm run preview` 预览构建产物。改导航或共享样式后，在桌面和手机宽度检查首页、目录、手记和详情，确认无脚本时仍能访问作品及公开入口。
