# Hresh赫什个人网站

这是 Hresh赫什的个人产品网站：用 AI 把想法做成产品。首页从作者和三件可体验的作品开始，接着是构建记录、另外三件作品与公开账号。访客可以直接进入完整目录或产品拆解。

## Development

```bash
npm install
npm run dev
```

Create a production deployment with:

```bash
npm run build
```

## Project Structure

- `index.html`、`src/homeMotion.js`、`public/studio.css` 与 `public/product-showcase.css`：个人首页、响应式布局和首屏可切换的产品体验。通辽宇宙的地球用知识库地图纹理实时投影，同一组视角参数定位科摩罗和连线端点。收链与 DevNook 使用真实产品界面做分层动效。原生滚动把地球送入通辽宇宙的记录，把网页存进收链的收件箱，并沿 DevNook 的端口与进程追到服务日志。作品区用滚动位置驱动蝴蝶标本翻面、ReadCover 翻页和组局记照片入册。路径和进度计算在 `src/lib/sectionTransitions.js`。
- `src/components/homeData.js` 与 `src/seo/portfolioDirectory.js`：产品信息和目录生成。
- `src/components/SiteHeader.js` 与 `public/site-shell.css`：站点导航与视觉基础。
- `src/seo/manuscripts.js` 与 `public/manuscripts/`：产品拆解与互动演示。
- `public/catalogue-preview.js`：宽屏目录随选预览。
- `desktop/index.html`：原桌面地址返回首页。
- `src/seo/productPages.js`: 独立产品页的 SEO 元数据与 FAQ 配置。
- `scripts/generate-product-pages.mjs`: 构建前生成静态产品页、作品目录和手稿目录。
- `public/`: 当前首页、作品集、独立产品页和 Skills 使用的静态资源。

## Updating The Homepage

产品信息集中维护在 `src/components/homeData.js`。公开链接仅在确认可访问后再补充，避免把未上线产品误导为公开服务。

## 致谢与二次开发说明

本网站的视觉设计语言、部分页面结构与交互思路参考了 [Esther Design System](https://github.com/esthersjw/esther-design-system)，并在此基础上结合 Hresh 赫什的品牌与产品内容进行了二次开发。网站中的 Hresh 品牌、头像、产品资料和新增业务代码不代表原作者制作、授权、合作或背书。

上游项目采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 发布。对参考或改编上游内容的分发，应保留来源署名、许可证链接并说明修改；该许可证包含非商业限制。当前网站包含 App Store 产品和其他产品展示，若网站用于商业推广或产生商业收益，应先取得原作者对相关使用范围的明确许可。
