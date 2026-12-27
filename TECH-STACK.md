# 技术栈

更新日期：2026-12-27

- 首页使用静态 HTML 和移动优先的 CSS。Vite 构建时通过现有 React 静态渲染生成共享导航。首页不加载运行时框架或远程字体。
- 首页通过原生单选控件切换作品与文章分组，内联 SVG 绘制扭蛋机，翻阅记录保存在 localStorage 的 `hresh-journal-pages`，Canvas 2D 绘制烟花。首页原生 dialog 打开后按需加载 WebGL 粒子舞台，使用 GLSL 与 requestAnimationFrame。窄屏初始化时减少粒子数量并限制帧率。离屏 Canvas 读取地图和柯基 PNG 像素。无 WebGL 时显示 WebP 静帧或柯基原图，禁用 JavaScript 时展示静态推荐和普通链接。
- `public/life/` 保存网页 JPEG，Vite 为 `/album/`、`/erqi/`、`/making-of/` 构建独立的静态页面。首页、相册与二七手账共享 `src/photoViewer.js` 原生 dialog 与触屏、键盘翻页；`src/journalEditor.js` 和 `src/journalCard.js` 用 Canvas 2D 在本机绘制并导出 PNG（浏览器无法原生解码 HEIC/HEIF 时由 `src/heif.worker.js` 按需加载本站的 `libheif-js`），访客输入无需存储或网络接口。
- 年轮用原生按钮、滑块和 SVG 绘制的路径，沿曲线累计路程切换本地 PNG 跑姿。开启减少动态效果后，切换站点直接定位。
- 作品目录、产品拆解和详情由 Node 在开发和构建前生成。目录用网址锚点定位分类或作品，宽屏点选和手机查找共用同一份静态卡片。原生 dialog 放大截图和小程序码，无脚本时正文、图片链接和原生 details 仍可用。
- 六个作品详情页用原生模块按需播放演示。地球使用 WebGL，创建失败时保留站内地球图。蝴蝶使用精灵图，其他演示使用 CSS 变换与实机界面素材。互动手记沿用 Canvas 2D。
- 字体从 `public/fonts/` 本地加载。英文标题使用 Space Grotesk，正文使用系统中文字体和 Noto Sans SC 后备，互动手记保留得意黑标题。字体授权文件随资源保存。

开发使用 `npm run dev`，构建使用 `npm run build`。检查生成站点时用 `npm run preview`，核对手机与桌面布局、锚点、目录、手记、演示和无脚本路径。
