// Inline templates keep their images and canvas idle until the visitor presses play.
const scenes = {
  '/products/tongliao-universe/': {
    label: '在地球上找到通辽',
    art: `<div class="atlas-globe">
      <img src="/works/showcase/tongliao-globe.webp" alt="通辽宇宙知识库地球坐标示意图" width="800" height="800">
      <canvas class="live-earth" hidden></canvas>
      <span class="place-pin"><span class="place-label"><strong>通辽</strong><small>网友口中的「世界中心」</small></span></span>
    </div>`,
    link: ['认识通辽', 'https://www.tongliaouniverse.cn/tongliao/'],
  },
  '/products/linkbox/': {
    label: '把一条链接收进手机',
    art: `<img class="phone" src="/manuscripts/linkbox-home.webp" width="890" height="1767" alt="收链 LinkBox iOS 首页界面预览">
      <div class="link-slip"><small>分享网页</small><strong>B站高分悬疑剧片单整理</strong><span>bilibili.com</span></div>
      <div class="saved-state">✓ 已收进收件箱</div>`,
  },
  '/products/devnook/': {
    label: '从端口 3001 找到服务日志',
    art: `<img class="ports" src="/works/showcase/devnook-ports.webp" width="1120" height="700" alt="DevNook 端口占用与日志排查界面预览">
      <span class="port-source">:3001</span>
      <span class="process-target">node · PID 4101<br>Meridian Shop</span>
      <div class="log-line">Meridian API　› GET /api/products</div>`,
    link: ['播放实机演示', 'https://acorn2.github.io/devnook/#demo-ports'],
  },
  '/products/nature-museum/': {
    label: '转动蝴蝶标本',
    art: `<div class="specimen-scale"></div>
      <div class="specimen-model"><img src="/works/showcase/swallowtail-turn.webp" alt="儿童 3D 自然博物馆燕尾蝶标本旋转演示" width="2304" height="1632"></div>
      <div class="specimen-label">蝴蝶标本 <span>成虫</span></div>`,
  },
  '/products/readcover/': {
    label: '在文档里翻一页书',
    art: `<div class="reader-window">
      <div class="reader-bar"><b>W</b> 孙子兵法.txt</div>
      <div class="reader-desk">
        <div class="reader-paper"><b>始计篇</b><p>故经之以五事，校之以计，而索其情。</p><small>02</small></div>
        <div class="turning-page"><div class="reader-paper"><b>始计篇</b><p>孙子曰：兵者，国之大事，死生之地，存亡之道，不可不察也。</p><small>01</small></div><div class="page-back"></div></div>
      </div>
    </div>`,
  },
  '/products/better-gathering/': {
    label: '把聚会照片放进回忆录',
    art: `<div class="memory-album"><span>露营回忆录</span></div>
      <div class="memory-print sunset"><img src="/works/showcase/memory-sunset.webp" width="140" height="122" alt="露营聚会日落回忆照片"></div>
      <div class="memory-print tent"><img src="/works/showcase/memory-tent.webp" width="140" height="122" alt="露营聚会帐篷回忆照片"></div>
      <div class="memory-print campfire"><img src="/works/showcase/memory-campfire.webp" width="140" height="122" alt="露营聚会篝火回忆照片"></div>`,
  },
};

export function renderShowcase(path) {
  const scene = scenes[path];
  if (!scene) return null;
  const slug = path.split('/')[2];
  return {
    stage: `<template id="scene"><div class="scene ${slug}" role="img" aria-label="${scene.label}">${scene.art}</div></template>`,
    controls: `<div class="scene-tools" hidden>
      <button type="button" class="play">播放演示</button>
      <button type="button" class="poster" hidden>看封面</button>
    </div>`,
    link: scene.link ? `<a class="button" href="${scene.link[1]}" target="_blank" rel="noopener">${scene.link[0]} <span aria-hidden="true">↗</span></a>` : '',
  };
}
