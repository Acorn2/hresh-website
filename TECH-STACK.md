# 技术栈

更新日期：2026-12-12

- 首页使用静态 HTML 和移动优先的 CSS。Vite 构建时通过现有 React 静态渲染生成共享导航。首页不加载运行时框架或远程字体。
- 首屏使用原生 WebGL、GLSL 与 requestAnimationFrame。窄屏初始化时减少粒子数量并限制帧率。无 WebGL 时显示 WebP 静帧，禁用 JavaScript 时保留首张静帧和普通链接。
- 作品目录、产品拆解和详情由 Node 在开发和构建前生成。宽屏预览是渐进增强，正文、链接和原生 details 保持可用。
- 六个作品详情页用原生模块按需播放演示。地球使用 WebGL，创建失败时保留站内地球图。蝴蝶使用精灵图，其他演示使用 CSS 变换与实机界面素材。互动手记沿用 Canvas 2D。
- 字体从 `public/fonts/` 本地加载。英文标题使用 Space Grotesk，正文使用系统中文字体和 Noto Sans SC 后备，互动手记保留得意黑标题。字体授权文件随资源保存。

开发使用 `npm run dev`，构建使用 `npm run build`。检查生成站点时用 `npm run preview`，核对手机与桌面布局、锚点、目录、手记、演示和无脚本路径。
