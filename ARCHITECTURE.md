# 个人工作室与作品目录

更新日期：2026-12-12

## 访问路径

1. 访客从首屏的粒子作品标题或下方精选封面进入详情，也可以从作品集按用途查找。独立页提供官网、商店、源码或小程序码。详情中的演示由访客主动播放，关闭后回到封面。
2. 读者从首页的开发手记进入互动文章、图文拆解或标明来源的站外内容。关于区保留作者的公开账号。旧桌面书签仍回到首页。
3. 搜索引擎从站点地图和可直接访问的静态链接发现内容。无脚本时目录和独立页仍可阅读。

## 内容与生成

- `src/components/homeData.js` 保存作品事实、公开入口和资源路径。`src/seo/productPages.js` 维护独立页地址、搜索摘要与 FAQ。
- `index.html` 维护个人介绍、精选顺序、手记与账号。`vite.config.js` 依据作品目录核对精选链接，并写入导航、作品总数和结构化数据。
- `src/homeMotion.js` 按链接匹配精选作品，管理自动切换、手势和播放状态。`src/lib/particleForms.js` 生成三维点位，地球按需读取本地地图。`src/lib/particleStage.js` 在顶点着色器内处理振翅、旋转、形变和指针响应。首屏离开视口或页面隐藏时暂停渲染，交互状态只保留在当前页面。
- `src/seo/portfolioDirectory.js` 按用途归类。`src/seo/manuscripts.js` 维护产品拆解，`src/seo/productShowcase.js` 将演示与指定作品配对。
- `scripts/generate-product-pages.mjs` 生成 `public/products/` 下的目录与独立页，以及 `public/manuscripts/index.html`。生成页由模板维护。

## 更新与回退

调整作品时先维护事实和公开链接，再按需更新独立页配置、精选和站点地图，重新构建。精选无法匹配、独立页缺少作品或公开入口时构建报错。回退使用先前的源资料及模板重新生成，保留原图和演示素材。
