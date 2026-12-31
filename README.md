# Hresh赫什个人网站

赫什的人生小屋。首页默认打开暖昼手账，可以点开柯基二七的成长手账、随机翻阅人生碎片、体验三张互动卡，或按生活场景浏览作品。点击「夜间彩蛋」或打开 `/#night-exhibit` 进入秘密星河，看燕尾蝶、星轨地球、光之链环与星空柯基。点击夜空吹散星砂，横滑、左右方向键或底部按钮切换展品。前三件可进入详情。按 Esc 或开灯回到手账。沿着年轮可翻到 22 件作品、两组写作书签、生活相册和个人明信片。点击首页的「我也想记录」或二七手账里的「做张陪伴卡」，可以选择日常一刻、宠物陪伴或人生节点，预览后保存 1080 × 1350 的 PNG。照片和文字仅在当前页面处理，站点署名默认关闭。

## Development

```bash
npm install
npm run dev
```

构建并在本机预览静态站点：

```bash
npm run build
npm run preview
```

## Project Structure

- `index.html` 与 `public/studio.css` 维护首页，`vite.config.js` 在开发和构建时写入导航、作品总数和精选作品的结构化数据。
- `src/timeline/` 维护首页「我的年轮」。拖动长卷、进度条或点站牌可以跟着二七散步，切到 108 个月点阵可按类别翻看同一组回忆。
- 首页保留精选照片。`album/index.html` 展示厨房与聚餐照片，并链接到 `erqi/index.html` 的二七成长手账。手账按时间线串起二七的照片和到家一周年的请柬。三页共用 `src/photoViewer.js` 看大图，首页、二七手账和建站手记共用 `src/journalEditor.js` 在本机导出 PNG。
- 首页「最近在忙什么」在 `index.html` 的 `#now`，有新近况时手动同步月份和内容。`making-of/index.html` 是建站手记，首页和手记共用 `src/seo/wechatContact.js` 的微信弹窗。
- 首页「书桌与字迹」链接到 `/blog/`。原创文章在 `src/seo/blog.js` 维护，`product` 关联作品详情地址，正文里的 `data-screen` 填该作品 `screens` 的下标，从 0 起算。目录复用原建站手记地址。修改后运行 `npm run build`，由 `src/seo/blogPages.js` 配合生成脚本输出 `public/blog/`、作品页回链、站点地图和阅读索引。
- 应用的免费入口需先核对发布情况。在作品介绍的 `note` 写明免费范围和付费条件，再在 `src/seo/productPages.js` 标记 `isAccessibleForFree: true`，构建时会生成对应的零价 Offer。没有核实的价格和评分留空。
- 精选作品的开发手记写在 `src/seo/productPages.js` 的 `story`。修改后运行 `npm run build` 重新生成页面。
- `src/seo/journalEditor.js` 提供纪念卡表单，`src/journalCard.js` 绘制卡片。到家当天算第 1 天。浏览器无法直接读取 HEIC 或 HEIF 时，`src/heif.worker.js` 按需加载本站的 libheif-js。更新依赖时同步核对 `public/libheif-license.txt` 和构建版解码。
- `src/seo/share.js`、`public/share.js` 和 `public/share.css` 负责分享预览和页头入口。首页、二七、相册、建站手记、作品目录与产品拆解的 6 张横图与 9 张竖图（含 3 件精选作品竖图）存放在 `public/share/`，三件精选作品的横图沿用 `public/works/covers/`。在开发站打开 `/scripts/share-covers.html?page=erqi`，用 `home`、`erqi`、`album`、`making-of`、`products`、`manuscripts` 替换页名，加 `&portrait` 可查看竖版，竖版还支持精选作品的路径末段。按 1 倍像素密度将 main 元素导出为 JPEG，横图为 `<页名>.jpg`（1200 × 630），竖图为 `<页名>-portrait.jpg`（1080 × 1440）。
- 增加照片时将去除拍摄元数据的网页大图和预览图保存为 `public/life/<id>.jpg`、`public/life/<id>-preview.jpg`，在 `src/seo/album.js` 的 `kitchen` 或 `portraits` 清单中登记。拍摄日期不明确时留空。手账的故事顺序由 `memories` 决定，可按照片 ID 引用两份清单中的照片。
- `src/workshop.js` 处理人生碎片扭蛋机和三张客厅体验卡。`src/seo/lifeJournal.js` 维护文章书签和扭蛋选目。
- `src/homeMotion.js` 管理首页模态展厅，控制切换和暂停。`src/lib/particleForms.js` 定义四种造型，`src/lib/particleStage.js` 负责 WebGL 渲染。无 WebGL 时使用 `public/works/showcase/particles-*.webp` 静帧或 `public/optimized/hresh-corgi-sit.png` 原图。
- `public/works/covers/` 存放 16∶9 作品封面。每件作品的 `<名称>.jpg` 用于分享和图片回退，`<名称>-480.webp` 和 `<名称>-960.webp` 分别用于小图与大图。更新封面时同步检查 `homeData.js` 中的 `cover`、`pitch` 和 `visualCaption`，以及首页精选的 `srcset`。
- `src/seo/productShowcase.js`、`public/product-showcase.css` 与 `public/works/showcase/` 提供通辽宇宙、收链、DevNook、自然博物馆、ReadCover 和组局记的详情页演示。点「播放演示」后加载对应素材，可以暂停、重播或切回封面。
- `src/components/homeData.js` 维护每件作品的用途、使用条件、公开链接及微信小程序码。目录和详情共用 `src/seo/portfolioDirectory.js` 的入口与示例。小程序码直接使用项目提供的正式图片。
- `public/works/screens/` 存放作品截图和示例。每条 `screens` 记录依次填写图片路径、说明、原图宽度和高度。设计稿与示例数据在图注中标明，更新素材时同步尺寸，避免加载时页面跳动。
- `src/components/SiteHeader.js` 与 `public/site-shell.css`：站点导航与视觉基础。
- `src/seo/manuscripts.js` 与 `public/manuscripts/`：产品拆解与互动演示。
- `public/catalogue-preview.js` 处理宽屏点选、手机跨分类查找、链接定位、图片放大和小程序码保存。目录和详情页在桌面端将连续的竖图两张并排，横图单独展示。手机端每次展示一张。可通过左右滑动、翻页按钮或方向键切换。无脚本时完整展示各分类和全部截图，图片链接直接打开原图。
- `desktop/index.html`：原桌面地址返回首页。
- `src/seo/productPages.js` 维护详情页摘要、常见问题和下一步推荐。`related` 按使用场景填写站内路径和一句推荐理由，可以链接到生活手账。仅供展示的作品在 `homeData.js` 标注 `directoryOnly: true`。
- `src/seo/site.js` 维护站点域名与非产品页面清单。`scripts/search-files.mjs` 根据页面清单和公开产品生成站点地图及 AI 阅读索引。没有可靠修改日期时省略 `lastmod`。
- `npm run build` 完成后自动运行 `npm run check:seo`，也可以单独检查现有 `dist/` 的页面元数据、结构化数据、内链、锚点、图片、作品入口与推荐覆盖。此检查不请求外部网站。
- `scripts/generate-product-pages.mjs`: 构建前生成静态产品页、作品目录和手稿目录。
- `public/`: 当前首页、作品集、独立产品页和 Skills 使用的静态资源。

## Updating The Homepage

产品信息集中维护在 `src/components/homeData.js`。更新首页精选时，在 `index.html` 同步检查作品链接、封面、短介绍以及手记入口。替换展品时要同步检查 `index.html` 中的展签、作品路径、粒子造型和静帧。公开链接仅在确认可访问后再补充，避免把未上线产品误导为公开服务。

## 致谢与二次开发说明

本网站的视觉设计语言、部分页面结构与交互思路参考了 [Esther Design System](https://github.com/esthersjw/esther-design-system)，并在此基础上结合 Hresh 赫什的品牌与产品内容进行了二次开发。网站中的 Hresh 品牌、头像、产品资料和新增业务代码不代表原作者制作、授权、合作或背书。

上游项目采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 发布。对参考或改编上游内容的分发，应保留来源署名、许可证链接并说明修改；该许可证包含非商业限制。当前网站包含 App Store 产品和其他产品展示，若网站用于商业推广或产生商业收益，应先取得原作者对相关使用范围的明确许可。
