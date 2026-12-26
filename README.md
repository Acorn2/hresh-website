# Hresh赫什个人网站

赫什的人生小屋。首页默认打开暖昼手账，可以摸摸柯基二七、随机翻阅人生碎片、体验三张互动卡，或按生活场景浏览作品。点击「夜间彩蛋」或打开 `/#night-exhibit` 进入秘密星河，看燕尾蝶、星轨地球、光之链环与星空柯基。点击夜空吹散星砂，横滑、左右方向键或底部按钮切换展品。前三件可进入详情。按 Esc 或开灯回到手账。沿着年轮可翻到 23 件小物与弯路、两组写作书签、生活相册和个人明信片。打开 `/#first-page`，可以用一句话和可选照片在本机生成手账 PNG。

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
- 首页保留精选照片。`src/life.js` 与 `src/life.css` 负责生活板块与本地手账导出。`album/index.html` 是独立生活相册入口，`src/seo/album.js` 维护照片、日期、分类、图注和脱敏请柬，`src/photoViewer.js` 负责两页共用的看图交互。
- 增加照片时将去除拍摄元数据的网页大图和预览图保存为 `public/life/<id>.jpg`、`public/life/<id>-preview.jpg`，在相册清单中登记一次。拍摄日期不明确时留空。二七的户外照归入「二七成长」，家常饭和朋友聚餐归入「赫什的厨房」。
- `src/workshop.js` 处理人物、柯基、扭蛋机和三张体验卡。`src/seo/lifeJournal.js` 维护文章书签和扭蛋选目。
- `src/homeMotion.js` 管理首页模态展厅，控制切换和暂停。`src/lib/particleForms.js` 定义四种造型，`src/lib/particleStage.js` 负责 WebGL 渲染。无 WebGL 时使用 `public/works/showcase/particles-*.webp` 静帧或 `public/optimized/hresh-corgi-sit.png` 原图。
- `public/works/covers/` 存放 16∶9 作品封面。每件作品的 `<名称>.jpg` 用于分享和图片回退，`<名称>-480.webp` 和 `<名称>-960.webp` 分别用于小图与大图。更新封面时同步检查 `homeData.js` 中的 `cover`、`pitch` 和 `visualCaption`，以及首页精选的 `srcset`。
- `src/seo/productShowcase.js`、`public/product-showcase.css` 与 `public/works/showcase/` 提供通辽宇宙、收链、DevNook、自然博物馆、ReadCover 和组局记的详情页演示。点「播放演示」后加载对应素材，可以暂停、重播或切回封面。
- `src/components/homeData.js` 与 `src/seo/portfolioDirectory.js`：产品信息和目录生成。
- `src/components/SiteHeader.js` 与 `public/site-shell.css`：站点导航与视觉基础。
- `src/seo/manuscripts.js` 与 `public/manuscripts/`：产品拆解与互动演示。
- `public/catalogue-preview.js`：宽屏目录随选预览。
- `desktop/index.html`：原桌面地址返回首页。
- `src/seo/productPages.js`: 独立产品页的 SEO 元数据与 FAQ 配置。
- `scripts/generate-product-pages.mjs`: 构建前生成静态产品页、作品目录和手稿目录。
- `public/`: 当前首页、作品集、独立产品页和 Skills 使用的静态资源。

## Updating The Homepage

产品信息集中维护在 `src/components/homeData.js`。更新首页精选时，在 `index.html` 同步检查作品链接、封面、短介绍以及手记入口。替换展品时要同步检查 `index.html` 中的展签、作品路径、粒子造型和静帧。公开链接仅在确认可访问后再补充，避免把未上线产品误导为公开服务。

## 致谢与二次开发说明

本网站的视觉设计语言、部分页面结构与交互思路参考了 [Esther Design System](https://github.com/esthersjw/esther-design-system)，并在此基础上结合 Hresh 赫什的品牌与产品内容进行了二次开发。网站中的 Hresh 品牌、头像、产品资料和新增业务代码不代表原作者制作、授权、合作或背书。

上游项目采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 发布。对参考或改编上游内容的分发，应保留来源署名、许可证链接并说明修改；该许可证包含非商业限制。当前网站包含 App Store 产品和其他产品展示，若网站用于商业推广或产生商业收益，应先取得原作者对相关使用范围的明确许可。
