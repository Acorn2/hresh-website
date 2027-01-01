# 赫什的人生小屋

[![Hresh赫什和柯基二七的手账封面，点击进入个人网站](public/share/home.jpg)](https://www.hreshhao.com/)

嗨，我是赫什。这是我独立开发的个人网站。我住在武汉，写技术博客，也用 AI 做些自己用得上的小工具。下班后做饭、遛二七，偶尔骑车去东湖。

在我家柯基[二七的成长手账](https://www.hreshhao.com/erqi/)里，有一张照片连狗都没拍到，只有一桌菜。整理照片时，我以为那天是给它过生日，翻出[当年的请柬](https://www.hreshhao.com/erqi/#invite)才想起来，那天是它到家一周年。二七请客，我掌勺。

这张照片也收进了[厨房相册](https://www.hreshhao.com/album/)。过几年再翻，我想记得那天做了什么菜，也想记得为什么请大家来吃这顿饭。这就是我给自己做这个网站的原因。

**[翻看我的年轮](https://www.hreshhao.com/#timeline) · [看看我的作品](https://www.hreshhao.com/#selected) · [读建站手记](https://www.hreshhao.com/making-of/)**

## 逛逛小屋

从「翻看我的年轮」出发，可以跟着二七散步，点路牌读一段经历，也可以切到月份点阵按类别翻阅。想先看我做了什么，点「看看我的作品」就能找到这三件代表作。

| 作品 | 可以试试 |
| --- | --- |
| [通辽宇宙知识库](https://www.hreshhao.com/products/tongliao-universe/) | 输入还记得的一句梗，找回那期视频。 |
| [收链 / LinkBox](https://www.hreshhao.com/products/linkbox/) | 在 iPhone 浏览器里分享网页给收链，先保存，回头再整理。 |
| [儿童 3D 自然博物馆](https://www.hreshhao.com/products/nature-museum/) | 和孩子一起转动蝴蝶标本，换个角度看翅膀。 |

想找其他工具，可以去[作品集](https://www.hreshhao.com/products/)按用途挑选，或打开[产品拆解](https://www.hreshhao.com/manuscripts/)跟着示例操作。

- **随手翻一页**，试试首页的扭蛋机，看看会抽到一张老照片、一篇旧文章，还是一个小工具。去[客厅](https://www.hreshhao.com/#works)还能试试阅读伪装、放烟花、抽通辽宇宙线索。
- **想读点近况**，可以翻翻[生活随记](https://www.hreshhao.com/diary/)和[开发手记](https://www.hreshhao.com/blog/)。前者写日常见闻，后者记录做产品的过程和工具用法。[关于我](https://www.hreshhao.com/#about)里有最近在忙的事和公开账号。
- **在首页页脚点开[夜间彩蛋](https://www.hreshhao.com/#night-exhibit)**，左右滑动或按方向键，在燕尾蝶、星轨地球、光之链环和星空柯基之间切换。触摸夜空可以吹散星砂，按 Esc 或点「开灯回手账」回到原来的位置。
- **想给自己留一页**，在[首页底部](https://www.hreshhao.com/#first-page)点「写下我的第一页」，或在二七手账里点「做张陪伴卡」。选好日期、写几句话，可以再加一张照片，预览后保存为 1080 × 1350 的 PNG。制卡在浏览器内完成，默认不附网站署名。

如果你也在做个人网站，可以看看[个人网站示例](https://www.hreshhao.com/examples/)。设计师、摄影师、养宠人和自由职业者各有一份虚构样例，可以切换预览，也可以全屏打开。

## 在本地运行

建议使用 Node.js 22.12 或更高版本和 npm。在项目根目录按[锁文件](package-lock.json)安装依赖并启动开发站。

```bash
npm ci
npm run dev
```

开发站默认使用 `http://localhost:5171/`，实际地址以 Vite 的终端输出为准。浏览和构建公开页面无需配置七牛云。

### 构建与检查

```bash
npm run build
npm run check:redirects
npm run preview
```

- `npm run build` 生成静态页面、构建 `dist/`，最后自动执行 `npm run check:seo`。单独运行后者只检查已有构建中的页面、结构化数据、内链、锚点和本地资源，不验证外站是否可用。
- `npm run check:redirects` 默认临时启动本地预览，检查 `index.html` 到目录网址的 301 跳转、查询参数保留、规范网址和旧路径。
- `npm run preview` 用于核对最近一次构建。部署时只需提供 `dist/` 中的静态文件，详见[阿里云部署说明](docs/deploy-alicloud.md)。

## 改网站时从哪里开始

首页入口是根目录的 [index.html](index.html)。[Vite 配置](vite.config.js)在开发和构建时注入共享导航、手账内容和精选作品的结构化数据。共享导航由 React 渲染成静态 HTML，浏览器端交互由各页的 JavaScript 模块处理。

**修改生成页请从源文件入手。** `npm run dev` 和 `npm run build` 启动前都会运行[页面生成脚本](scripts/generate-product-pages.mjs)。开发服务已经启动时，修改生成页的数据或模板后，可执行 `node scripts/generate-product-pages.mjs` 并刷新页面。

| 要修改的内容 | 编辑位置 |
| --- | --- |
| 首页问候、简介、代表作、近况和联系方式 | [index.html](index.html) 与 [public/studio.css](public/studio.css)。更新 `#now` 时一起改月份和内容 |
| 全站导航、首页章节高亮、二七返回顶部 | [SiteHeader.js](src/components/SiteHeader.js)、[site-shell.css](public/site-shell.css)、[life.js](src/life.js)、[erqi-top.js](public/erqi-top.js) |
| 年轮、散步路线与月份点阵 | [时间线数据](src/timeline/data.js)与[交互实现](src/timeline/)。新增年份时核对月份范围和首页无脚本时间线 |
| 人生碎片、书桌书签与客厅玩具 | [lifeJournal.js](src/seo/lifeJournal.js) 与 [workshop.js](src/workshop.js) |
| 夜间彩蛋 | [展厅控制](src/homeMotion.js)、[粒子造型](src/lib/particleForms.js)和[渲染](src/lib/particleStage.js)。替换展品时一起核对首页展签、详情链接和静帧 |
| 生活相册与二七手账 | [相册](album/index.html)、[成长手账](erqi/index.html)、[照片与故事](src/seo/album.js)和[大图浏览](src/photoViewer.js) |
| 纪念卡 | [表单](src/seo/journalEditor.js)、[编辑与导出](src/journalEditor.js)、[卡片绘制](src/journalCard.js)和 [HEIC 解码](src/heif.worker.js) |
| 建站手记与示例 | [建站手记](making-of/index.html)、[示例数据](src/seo/examples.js)、[页面模板](src/seo/examplePages.js)、[预览切换](public/examples-gallery.js)、[展厅样式](public/seo/examples.css)与[示例样式](public/examples/demos.css) |
| 产品拆解与互动演示 | [拆解数据](src/seo/manuscripts.js)和[目录模板](src/seo/manuscriptIndex.js)。[互动演示页](public/manuscripts/demo.html)为手写页面 |

[建站示例配图](public/examples/images/)以 WebP 保存在本地。替换照片时，在[页面模板](src/seo/examplePages.js)的 `photos` 中同步摄影者和 Unsplash 原图链接，并检查桌面和手机上的取景。

生成脚本会写入 `public/products/`、`public/blog/`、`public/diary/`、`public/examples/` 下的页面及 `public/manuscripts/index.html`。新增非产品页面时核对[站点清单](src/seo/site.js)。[搜索文件脚本](scripts/search-files.mjs)生成 `public/sitemap.xml` 和 `public/llms.txt`，无需手改。改名或下架后要检查旧静态页是否仍然存在。

### 新增或更新作品

1. 在[作品数据](src/components/homeData.js)填写用途、使用条件、公开入口、封面和截图。仅在目录展示的作品设为 `directoryOnly: true`，不生成独立详情页。
2. 有独立页的作品在[详情页配置](src/seo/productPages.js)中按名称关联，填写摘要、真实问答、`relatedHeading` 和 `related`。开发故事写在 `story`。核实免费范围并写明付费条件后，再决定是否设为 `isAccessibleForFree: true`。
3. 首页精选在 [index.html](index.html) 的 `#selected` 中维护。保留 `a.feature` 的标记和有效详情路径，核对封面 `srcset`、`data-cover` 与生成脚本的 `featuredCovers`。首页分类和完整目录共用[目录配置](src/seo/portfolioDirectory.js)。
4. 构建后检查目录、详情页、相关文章和站点地图。用桌面和手机分别试一次切图、放大、返回和主要使用入口。没有 JavaScript 时也应能打开作品及公开链接。

<details>
<summary>封面、截图和分享图规格</summary>

- [作品封面](public/works/covers/)使用 16∶9，保留 `<名称>.jpg`、`<名称>-480.webp` 和 `<名称>-960.webp`。同步检查 `cover`、`pitch` 和 `visualCaption`。
- [作品截图](public/works/screens/)优先使用真实界面的 WebP。每项 `screens` 依次填路径、画面说明、实际像素宽度和高度。示例数据在图注中标明。桌面端连续竖图两张并排，横图单张，手机端一次一张。交互见 [catalogue-preview.js](public/catalogue-preview.js)。
- 详情页演示由 [productShowcase.js](src/seo/productShowcase.js)配置，素材在 [public/works/showcase/](public/works/showcase/)。访客点击「播放演示」后加载。
- 分享信息见 [share.js](src/seo/share.js)，前端入口见 [public/share.js](public/share.js)。开发站打开 `/scripts/share-covers.html?page=erqi` 预览，追加 `&portrait` 切换竖版。按 1 倍像素密度将 `main` 导出到 [public/share/](public/share/)，横图为 `<页名>.jpg`（1200 × 630），竖图为 `<页名>-portrait.jpg`（1080 × 1440）。精选作品的横图沿用作品封面。

</details>

### 写文章、随记与照片说明

- **开发手记**写在 [blog.js](src/seo/blog.js)，由 [blogPages.js](src/seo/blogPages.js)生成。用 `product` 关联作品详情路径，正文中的 `data-screen` 填作品 `screens` 的下标，从 0 开始。
- **公开随记**写在 [diary.js](src/seo/diary.js) 的 `diaryEntries` 中，按文件开头的字段说明填写。每篇有独立的 `/diary/<slug>/` 路径，可只写文字。列表和正文模板见 [diaryPages.js](src/seo/diaryPages.js)。
- **相册与成长手账**使用 [public/life/](public/life/) 中已清除拍摄元数据的 `<id>.jpg` 和 `<id>-preview.jpg`。在 [album.js](src/seo/album.js) 的 `kitchen` 或 `portraits` 登记照片，在 `previewSizes` 填预览图实际宽高。日期不明就留空，`memories` 决定成长故事的顺序。

<details>
<summary>私密随记与图片处理</summary>

私密条目放在 `src/seo/diary.private.js`，导出数组 `privateDiaryEntries`。使用与公开随记相同的字段，`slug` 不能与公开条目重复。开发站会合并展示并标注「私密」。**含私密内容时只在本机访问开发站**，对外演示请使用公开构建的预览。

[图片处理脚本](scripts/upload-diary-image.mjs)需要 Python 3 和 Pillow。以下示例只在本机试处理图片，替换日期、标识和图片路径后运行。

```bash
node scripts/upload-diary-image.mjs --private --dry-run --date 2027-01-01 --slug example ./photo.jpg
```

- 保留 `--private` 并去掉 `--dry-run`，图片会保存到 `.private-diary/media/`。私密文件和媒体目录均由 Git 忽略，公开构建只读取公开随记。
- **去掉 `--private` 会切换到七牛云模式**。脚本从 `.env.local` 读取 `QINIU_*` 配置，公开模式下即使试运行也需要这些配置。确认照片可以公开后再执行实际上传。
- 正式处理后，将输出的图片信息填入随记的 `photos`，补写 `alt` 和必要的图注。脚本不会自动修改随记正文。

</details>

## 维护检查

- 修改导航或共享样式后，在桌面和手机宽度检查首页、作品集、手记与详情页。核对「翻看我的年轮」到 `#timeline`、「看看我的作品」到 `#selected`，以及顶部「作品集」到 `/products/`。
- 修改公开简介、经历或作品资料后，按 [AGENTS.md](AGENTS.md) 中的同步流程更新本地工作台。独立运行网站不依赖工作台。
- 页面入口、命令或内容来源发生变化时，同步更新本页对应段落。作品总数以作品集为准，近期动态在首页维护。

## 第三方依赖与字体

项目使用的开发工具和运行库见 [package.json](package.json)。自托管字体的许可文件保存在 [public/fonts/](public/fonts/)，HEIC 图片解码库的许可见 [libheif-license.txt](public/libheif-license.txt)。
