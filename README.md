# Hresh赫什个人网站

Hresh赫什的个人门户。首页用会振翅的蝴蝶、旋转的地球和交扣的链环展示三件作品。点击画面或左右滑动可以切换，点击作品名进入详情。下方保留作品集、开发手记与作者的公开账号。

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
- `src/homeMotion.js` 控制切换和暂停。`src/lib/particleForms.js` 定义三种造型，`src/lib/particleStage.js` 负责 WebGL 渲染。无 WebGL 时使用 `public/works/showcase/particles-*.webp` 静帧。
- `public/works/covers/` 存放 16∶9 作品封面。每件作品的 `<名称>.jpg` 用于分享和图片回退，`<名称>-480.webp` 和 `<名称>-960.webp` 分别用于小图与大图。更新封面时同步检查 `homeData.js` 中的 `cover` 和 `visualCaption`，以及首页精选的 `srcset`。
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

产品信息集中维护在 `src/components/homeData.js`。更新首页精选时，在 `index.html` 同步检查作品链接、封面、短介绍以及手记入口。首屏按作品路径读取精选标题，替换作品时要同步检查 `src/homeMotion.js` 的映射、首屏默认链接、粒子造型和静帧。公开链接仅在确认可访问后再补充，避免把未上线产品误导为公开服务。

## 致谢与二次开发说明

本网站的视觉设计语言、部分页面结构与交互思路参考了 [Esther Design System](https://github.com/esthersjw/esther-design-system)，并在此基础上结合 Hresh 赫什的品牌与产品内容进行了二次开发。网站中的 Hresh 品牌、头像、产品资料和新增业务代码不代表原作者制作、授权、合作或背书。

上游项目采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 发布。对参考或改编上游内容的分发，应保留来源署名、许可证链接并说明修改；该许可证包含非商业限制。当前网站包含 App Store 产品和其他产品展示，若网站用于商业推广或产生商业收益，应先取得原作者对相关使用范围的明确许可。
