# Tech Stack

更新日期：2026-12-11

| 组件 | 选择 | 原因 | 最简单替代 / 放弃条件 |
|---|---|---|---|
| 个人首页 | 静态 HTML、CSS 3D、原生 WebGL | 原生单选控件切换产品，WebGL 渲染地球表面与地理投影 | 无 WebGL 时使用站内地球图；减少动态偏好默认静止，支持手动播放 |
| SEO 产品页 | Node 构建脚本 + Vite public 静态文件 | 基于现有 React/Vite 输出多 URL HTML，不引入 SSR 服务或框架迁移 | 只有文章规模、动态内容或多语言需求明确出现时，再评估静态站点生成器或 SSR |

首页通过 Vite 的 HTML 转换在构建时写入导航、作品总数与代表作品的结构化数据。图文手稿使用原生 HTML details，滚动手稿使用 Canvas 2D。

站点从 `public/fonts/` 加载字体。英文品牌字使用 Space Grotesk，中文大标题使用得意黑的站点子集，正文使用 Noto Sans SC，端口和日志使用 Fira Code。新增汉字若超出子集，由后备字体显示。字体授权文件随资源保存在同一目录。

## 验证命令

```bash
npm run build
```
