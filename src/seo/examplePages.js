import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import SiteHeader from '../components/SiteHeader.js';
import { escapeHtml as esc } from './portfolioDirectory.js';
import { exampleDemos, examplesDescription, examplesTitle } from './examples.js';
import { sitePages, siteUrl } from './site.js';

function escapeJson(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

// Free images under the Unsplash License. Keep the photographer and source together.
const photos = {
  chestnut: ['konrad dobosz', 'https://unsplash.com/photos/a-smiling-shiba-inu-enjoys-the-outdoors-H1CbCGRhBvE'],
  beach: ['Marco Grosso', 'https://unsplash.com/photos/a-happy-shiba-inu-dog-sits-on-a-pebble-beach-En7pqRghArU'],
  walk: ['Anton Ryazanov', 'https://unsplash.com/photos/a-happy-shiba-inu-dog-sits-on-a-paved-path-Tt_MQVE3gnI'],
  home: ['Valeria Terekhina', 'https://unsplash.com/photos/a-cute-shiba-inu-puppy-is-lounging-around--ewj-kawYHg'],
  tide: ['Philipp Düsel', 'https://unsplash.com/photos/a-lone-surfer-rides-a-wave-in-the-ocean-dsh6rLZe7Hg'],
  peak: ['Mohamed Benziane', 'https://unsplash.com/photos/dramatic-black-and-white-mountain-peak-with-snow--Yu-lZ0oLAI'],
  rain: ['Marko Jovicic', 'https://unsplash.com/photos/a-person-walks-in-the-rain-with-an-umbrella-mnI-LlCZw6A'],
  dusk: ['Polina Kuzovkova', 'https://unsplash.com/photos/silhouette-of-man-standing-on-beach-during-sunset-0G7uu6hDgJs'],
  forest: ['Brad Fickeisen', 'https://unsplash.com/photos/a-foggy-forest-with-trees-dUdU1LZyuwU'],
};

function credit(name) {
  const [author, url] = photos[name];
  return `<a href="${url}" target="_blank" rel="noopener noreferrer">${esc(author)}</a>`;
}

function renderDesignerBody() {
  return `<header class="site-nav wrap" id="top">
      <h1><a class="brand" href="#top"><span class="spark" aria-hidden="true"></span>林屿 Lin Yu</a><small>品牌与界面设计师</small></h1>
      <nav aria-label="作品集"><a href="#cases">作品</a><a href="#process">合作</a><a href="#contact">联系</a></nav>
    </header>
    <main class="wrap" id="cases">
      <article class="project">
        <div class="print artwork" role="img" aria-label="北山烘焙的品牌样册和朱红色埃塞俄比亚咖啡豆包装，山峰黑白照片与大号产区编号">
          <div class="book" aria-hidden="true">
            <div>BEISHAN</div>
            <span>北山烘焙 <b>COFFEE ROASTERS</b></span>
            <img src="/examples/images/peak.webp" alt="" fetchpriority="high">
            <small>BRAND MANUAL &nbsp; / &nbsp; VOL. 01</small>
          </div>
          <div class="carton" aria-hidden="true">
            <strong>BEISHAN</strong>
            <b>01</b>
            <span>ETHIOPIA</span>
            <small>YIRGACHEFFE &nbsp; / &nbsp; 200 g</small>
          </div>
        </div>
        <div class="project-text">
          <small>01 / 03 <span>品牌识别 · 包装</span></small>
          <h2>北山烘焙</h2>
          <p>怎么一眼找到上次喝的咖啡豆？我给三个产区各选一种颜色，把编号放大到半个包装。</p>
          <a href="#reading">下一件作品 ↓</a>
        </div>
      </article>
      <article class="project" id="reading">
        <div class="artwork reader" role="img" aria-label="慢读笔记界面，选中摘录后保存，书名和页码自动跟随原文">
          <div aria-hidden="true" class="excerpt"><small>山间来信　 / 　随笔</small>
            <strong>穿过清晨的雾</strong>
            <p>我沿着石阶往下走。<mark>雾里没有路标，只有松针落在脚下的声音。</mark></p>
            <small>第 42 页</small>
          </div>
          <div class="saved" aria-hidden="true"><b>✓　已存入摘录</b><br>《山间来信》 · 第 42 页</div>
        </div>
        <div class="project-text">
          <small>02 / 03 <span>阅读工具 · 交互设计</span></small>
          <h2>慢读笔记</h2>
          <p>以前摘一句话，还得手抄书名和页码。现在选中文字，点「存入摘录」，出处也一起保存。</p>
          <a href="#kit">下一件作品 ↓</a>
        </div>
      </article>
      <article class="project" id="kit">
        <div class="artwork kit" role="img" aria-label="轻量组件库排版样本，字母、字号、按钮和色板">
          <div aria-hidden="true"><small>TYPE &amp; COLOUR　 /　01</small><strong>Aa</strong><span>Space Grotesk　 Medium</span></div>
          <div aria-hidden="true"><small>ACTIONS　 /　02</small><b>继续　→</b><b>✓　已完成</b><i></i></div>
        </div>
        <div class="project-text">
          <small>03 / 03 <span>设计系统 · 组件</span></small>
          <h2>轻量组件库</h2>
          <p>三个人画同一个按钮，交付时有三种高度。我把按钮、表单和字号整理成一套样本，每个状态都配上使用场景。</p>
          <a href="#process">看看怎么合作 ↓</a>
        </div>
      </article>
      <section id="process" class="block">
        <h2>怎么一起做设计</h2>
        <ol class="steps">
          <li><h3>带着问题来</h3>发来旧包装或页面截图，告诉我客人最常问的那句话。</li>
          <li><h3>先试一版</h3>选一件包装打样，或跑通一条操作路径，再一起定方向。</li>
          <li><h3>交到使用者手里</h3>给印厂备好印刷文件，给开发同学标清尺寸和交互状态。</li>
        </ol>
      </section>
      <section id="contact" class="block">
        <h2>联系林屿</h2>
        <p>来信请附上项目简介和期望上线时间。</p>
        <p class="address">hello@linyu-example.invalid（示例邮箱）</p>
      </section>
      <p class="credits">样册及界面配图来自 Unsplash · ${credit('peak')} / ${credit('forest')}</p>
    </main>`;
}

const frames = [
  ['dusk', '最后一束光', '海边人像', '落日把云层染成橘色，一个人站在海边的礁石上'],
  ['rain', '夜雨', '街头纪实', '透明雨伞下的人走过灯火通明的街道'],
  ['tide', '浪线', '海上俯拍', '俯瞰海面，白色浪花和冲浪者相遇'],
  ['forest', '雾起时', '山间风景', '山林间雾气漫过深色的树梢'],
];

function renderPhotographerBody() {
  return `<header id="top" class="site-nav wrap">
      <h1><a class="brand" href="#top">程野 <i>Cheng Ye</i></a></h1>
      <nav aria-label="摄影集"><a href="#works">影集</a><a href="#notes">拍摄</a><a href="#booking">预约</a></nav>
    </header>
    <main>
      <section id="works" class="film" aria-label="摄影作品，选择缩略图换片">
        ${frames.map(([id, title, type, alt], i) => `<input type="radio" name="photo" id="${id}" aria-label="第 ${i + 1} 张，${title}" ${i === 0 ? 'checked' : ''}>
        <figure>
          <img src="/examples/images/${id}.webp" alt="${alt}" fetchpriority="${i === 0 ? 'high' : 'low'}">
          <figcaption>
            <span>0${i + 1}　/　04　　 ${type}</span>
            <h2>${title}</h2>
            <small>示例摄影 · ${credit(id)} / Unsplash</small>
          </figcaption>
        </figure>
        <label for="${id}" title="${title}"><img src="/examples/images/${id}.webp" alt="${title}" fetchpriority="low"></label>`).join('\n        ')}
      </section>
      <section id="notes" class="wrap block split">
        <div><h2>和我出去走走</h2><p>我是程野，住在杭州，拍人像和日常。<br>选一条你熟悉的路，我们边走边拍。</p></div>
        <div>
          <details open><summary>面对镜头容易紧张，怎么办？</summary><p>先像平时一样逛街、喝咖啡。等你忘了镜头，我再按下快门。</p></details>
          <details><summary>多久能拿到照片？</summary><p>拍完 3 天内发初选图。选好后，7 到 10 天交付精修原图和手机版。</p></details>
          <details><summary>可以在家里拍吗？</summary><p>可以。挑窗边光线好的时候，拍你做饭、读书，或者和宠物一起晒太阳。</p></details>
        </div>
      </section>
      <section id="booking" class="wrap block">
        <h2>预约拍摄</h2><p>写下想拍的人、地点和日期，我会回信告诉你可选的时间和费用。</p>
        <p class="address">studio@chengye-example.invalid（示例邮箱）</p>
      </section>
    </main>`;
}
const memories = [
  ['home', '2023-10-14', '刚到家的小毛球', '桌上刚好放着一袋糖炒栗子。妈妈叫了声「栗子」，缩在纸箱边的小狗居然抬了头。', '小柴犬趴在室内台阶上'],
  ['walk', '2024-03-22', '第一次走完公园一整圈', '刚出门就坐下，一步也不肯走。等隔壁那只小白狗路过，它立马追了上去。', '散步的栗子坐下来回头看'],
  ['beach', '2025-11-09', '第一次听见海浪', '浪打过来，往后退三步。浪一走，又偷偷往前挪两步。它跟大海玩了一下午。', '栗子在海边的石滩上眯眼笑'],
  ['chestnut', '2026-08-01', '栗子，三岁啦！', '三岁的生日大餐是鸡胸肉拌南瓜。吃完陪它去草地上打滚，回家时我俩身上全是草。', '栗子在草地上开心地吐舌头'],
];

function renderPetOwnerBody() {
  return `<header class="site-nav wrap" id="top">
      <a class="brand" href="#top"><svg viewBox="0 0 36 36" width="31" fill="currentColor" aria-hidden="true"><ellipse cx="5" cy="15" rx="3.7" ry="5" transform="rotate(-25 5 15)"/><ellipse cx="13" cy="8" rx="4" ry="5.5"/><ellipse cx="23" cy="8" rx="4" ry="5.5"/><ellipse cx="31" cy="15" rx="3.7" ry="5" transform="rotate(25 31 15)"/><path d="M18 15C12 15 4 24 6 29S15 31 18 31 28 34 30 29 24 15 18 15Z"/></svg>小满和栗子</a>
      <nav aria-label="成长手账"><a href="#timeline">日记</a><a href="#profile">档案</a><a href="#care">照护</a></nav>
    </header>
    <main>
      <div class="album">
        <h1>我家有只<span>栗子</span></h1>
        <p>我是小满。这是我和一只小柴犬的三年。</p>
        <div class="prints">
          ${[0, 3, 2].map(i => {
            const [name,, title,, alt] = memories[i];
            return `<a href="#day-${name}"><img src="/examples/images/${name}.webp" alt="${alt}"><span>${title}</span></a>`;
          }).join('\n          ')}
        </div>
        <a class="diary-link" href="#timeline">从第一天读起 ↓</a>
      </div>
      <section id="timeline" class="wrap block">
        <h2>一起长大的日子</h2>
        ${memories.map(([name, date, title, story, alt]) => `<article class="memory" id="day-${name}">
          <img src="/examples/images/${name}.webp" alt="${alt}" loading="lazy">
          <div><time datetime="${date}">${date.replaceAll('-', ' / ')}</time><h3>${title}</h3><p>${story}</p></div>
        </article>`).join('\n        ')}
      </section>
      <div class="wrap block split">
        <section id="profile">
          <h2>栗子的小档案</h2>
          <dl>
            <dt>生日</dt><dd>2023 年 8 月 1 日</dd>
            <dt>体重</dt><dd>11.2 kg</dd>
            <dt>最爱</dt><dd>冻干鸡肉和蒸南瓜</dd>
            <dt>最怕</dt><dd>吹风机，一响就钻床底</dd>
          </dl>
        </section>
        <section id="care"><h2>小满的照护笔记</h2><p>每月一号翻翻驱虫记录，入秋记得带上疫苗本去复查。洗澡前先把两条大毛巾摊好，趁栗子还没甩水赶紧裹住它。</p></section>
      </div>
      <p class="wrap credits">柴犬配图来自 Unsplash，照片中的小狗各不相同。<br>${memories.map(([name]) => credit(name)).join(' / ')}</p>
    </main>`;
}

function renderFreelancerBody() {
  return `<header id="top" class="site-nav wrap">
      <a class="brand" href="#top">周清 <i>Zhou Qing</i></a>
      <nav aria-label="工作介绍"><a href="#cases">改稿</a><a href="#services">服务</a><a href="#faq">问答</a><a href="#contact">约聊</a></nav>
    </header>
    <main class="wrap">
      <section id="cases" class="desk">
        <div>
          <small>周清　/　独立文案与内容顾问</small>
          <h1>你的产品，<br>第一句怎么写？</h1>
          <p>我帮小团队写官网和产品介绍。改稿前，我会问你一个问题。用户上次打开你的产品，是为了做什么？</p>
          <a href="#services">服务与交付时间 ↓</a>
        </div>
        <div class="proofs" role="group" aria-label="选择改稿示例">
          ${[
            ['笔记应用', '一站式智能知识管理平台', '读到好句子，选中就存好。<br>书名、页码一起记下。', '读者想知道，下次怎么找到原文。'],
            ['摄影工作室', '用影像定格属于你的美好时光', '在家拍一张全家福，<br>把怕出门的猫也拍进去。', '写出「上门拍摄」对这一家人意味着什么。'],
          ].map(([title, from, to, why], i) => `<input id="draft-${i}" type="radio" name="draft" ${i === 0 ? 'checked' : ''}>
          <label for="draft-${i}">${title}</label>
          <article>
            <small>改稿手记　 /　 0${i+1}</small>
            <p><del>${from}</del></p>
            <h2>${to}</h2>
            <p>${why}</p>
          </article>`).join('\n          ')}
        </div>
      </section>
      <section id="services" class="block">
        <h2>服务与交付时间</h2>
        <dl class="services">
          <dt>官网文案</dt><dd>从首页第一句写到产品页，交付可上线的文案，含两轮修订。<strong>5 天</strong></dd>
          <dt>内容策划</dt><dd>从用户真实场景里选题，每月交付四篇可供发布的图文稿。<strong>按月合作</strong></dd>
          <dt>单次审稿</dt><dd>一起读一遍你的网页，逐段留下删改建议和改写示例。<strong>60 分钟</strong></dd>
        </dl>
      </section>
      <section id="faq" class="block split">
        <h2>合作前，常有人问</h2>
        <div>
          <details open><summary>什么时候适合来聊？</summary><p>有能演示的产品，正准备发布或重写官网时。带上一位用户的使用故事就更好了。</p></details>
          <details><summary>合作期间怎么沟通？</summary><p>开工前用一次通话定下范围和交付时间，之后在共享文档里集中批注和修订。</p></details>
          <details><summary>哪些需求不接？</summary><p>不写夸大效果、虚构数据的营销文案，也不代运营日更账号。</p></details>
        </div>
      </section>
      <section id="contact" class="block">
        <h2>聊聊你想改的那一页</h2>
        <p>来信请附上产品链接、问题和交付时间。</p>
        <p class="address">hi@zhouqing-example.invalid（示例邮箱）</p>
      </section>
    </main>`;
}

const demoRenderers = {
  designer: renderDesignerBody,
  photographer: renderPhotographerBody,
  'pet-owner': renderPetOwnerBody,
  freelancer: renderFreelancerBody,
};

export function renderExampleDemo(demo) {
  const url = siteUrl + demo.path;
  const body = demoRenderers[demo.slug]?.();
  if (!body) throw new Error(`Missing demo renderer: ${demo.slug}`);
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        name: demo.title,
        url,
        description: demo.description,
        inLanguage: 'zh-CN',
        isPartOf: { '@id': `${siteUrl}/examples/#webpage` },
        author: { '@type': 'Person', '@id': `${siteUrl}/#hresh`, name: 'Hresh赫什', url: `${siteUrl}/` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '首页', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: examplesTitle, item: `${siteUrl}/examples/` },
          { '@type': 'ListItem', position: 3, name: demo.title, item: url },
        ],
      },
    ],
  };

  return `<!doctype html>
<html lang="zh-CN" data-theme="${esc(demo.slug)}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(demo.title)}｜Hresh赫什</title>
    <meta name="description" content="${esc(demo.description)}">
    <meta name="author" content="Hresh赫什">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Hresh赫什">
    <meta property="og:title" content="${esc(demo.title)}｜Hresh赫什">
    <meta property="og:description" content="${esc(demo.description)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${siteUrl}/share/home.jpg">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${escapeJson(schema)}</script>
    <script defer src="/examples/demo-embed.js"></script>
    <link rel="icon" type="image/png" href="/optimized/hresh-favicon.png">
    <link rel="stylesheet" href="/fonts/fonts.css?v=2">
    <link rel="stylesheet" href="/examples/demos.css">
  </head>
  <body>
    <aside class="demo-ribbon" aria-label="示例说明">
      <span>${esc(demo.role)} · 虚构示例</span>
      <a href="/examples/#${esc(demo.slug)}">← 返回建站示例</a>
    </aside>
    ${body}
    <footer class="demo-foot">
      <div class="wrap">
        <span>Hresh赫什制作 · 人物、项目及联系方式均为虚构</span>
        <a href="/examples/#${esc(demo.slug)}">切换其他身份示例 →</a>
      </div>
    </footer>
  </body>
</html>`;
}

export function renderExamplesIndex() {
  const first = exampleDemos[0];
  const path = '/examples/';
  const url = siteUrl + path;
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        name: examplesTitle,
        url,
        description: examplesDescription,
        image: `${siteUrl}/share/home.jpg`,
        inLanguage: 'zh-CN',
        author: { '@type': 'Person', '@id': `${siteUrl}/#hresh`, name: 'Hresh赫什', url: `${siteUrl}/` },
        isPartOf: { '@id': `${siteUrl}/#website` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: exampleDemos.map((demo, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: demo.title,
            url: siteUrl + demo.path,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: '首页', item: `${siteUrl}/` },
          { '@type': 'ListItem', position: 2, name: sitePages[path], item: url },
        ],
      },
    ],
  };

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(examplesTitle)}｜Hresh赫什</title>
    <meta name="description" content="${esc(examplesDescription)}">
    <meta name="author" content="Hresh赫什">
    <meta name="theme-color" content="#fff9ec">
    <link rel="canonical" href="${url}">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Hresh赫什">
    <meta property="og:title" content="${esc(examplesTitle)}｜Hresh赫什">
    <meta property="og:description" content="${esc(examplesDescription)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${siteUrl}/share/home.jpg">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${escapeJson(schema)}</script>
    <script id="examples-data" type="application/json">${escapeJson(exampleDemos)}</script>
    <script type="module" src="/examples-gallery.js"></script>
    <link rel="icon" type="image/png" href="/optimized/hresh-favicon.png">
    <link rel="stylesheet" href="/fonts/fonts.css?v=2">
    <link rel="stylesheet" href="/site-shell.css">
    <link rel="stylesheet" href="/seo/examples.css">
    <noscript><style>.toolbar-right, .stage-shell, .prep-strip { display: none; }</style></noscript>
  </head>
  <body>
    ${renderToStaticMarkup(createElement(SiteHeader, { section: 'examples' }))}
    <main>
      <nav class="crumbs" aria-label="面包屑"><a href="/">首页</a> / <span aria-current="page">${esc(examplesTitle)}</span></nav>
      <header class="gallery-head">
        <h1>个人网站，可以长什么样？</h1>
        <p>切换身份，看看四个虚构人物的个人网站。</p>
      </header>

      <div class="gallery-toolbar">
        <div class="segmented" role="group" aria-label="选择示例身份">
          ${exampleDemos.map(demo => `<a id="${esc(demo.slug)}" href="${demo.path}" data-demo-tab="${esc(demo.slug)}">${esc(demo.role)}</a>`).join('\n          ')}
        </div>
        <div class="toolbar-right">
          <div class="segmented viewport-toggle" role="group" aria-label="切换预览宽度">
            <button type="button" data-viewport="desktop" aria-pressed="true">桌面</button>
            <button type="button" data-viewport="mobile" aria-pressed="false">手机</button>
          </div>
          <a id="open-full-demo" aria-label="全屏浏览设计师示例" class="open-full" href="${first.path}">全屏浏览 ↗</a>
        </div>
      </div>

      <section class="stage-shell" aria-label="示例网站交互预览">
        <div id="stage-canvas" role="tabpanel" aria-labelledby="${first.slug}" class="stage-canvas">
          <iframe id="demo-frame" class="stage-frame" src="${first.path}?embed=1" title="${esc(first.title)}预览"></iframe>
        </div>
      </section>

      <section class="prep-strip" aria-labelledby="prep-heading">
        <div>
          <h2 id="prep-heading">${esc(first.role)}建站，只需准备这 3 样</h2>
          <p id="prep-tagline">${esc(first.tagline)}</p>
          <p class="fictional-note">邮箱仅供示例，照片署名见各页。</p>
        </div>
        <ol id="prep-list" class="prep-list">
          ${first.prepItems.map((item) => `<li>${esc(item)}</li>`).join('\n          ')}
        </ol>
      </section>

      <section class="demo-directory" aria-labelledby="all-demos-title">
        <h2 id="all-demos-title">直接打开示例网站</h2>
        <ul class="demo-links">
          ${exampleDemos.map((demo) => `<li>
            <a href="${demo.path}">
              <strong>${esc(demo.persona)} <span aria-hidden="true">↗</span></strong>
              <small>${esc(demo.tagline)}</small>
            </a>
          </li>`).join('\n          ')}
        </ul>
      </section>

      <section class="next-card" aria-labelledby="next-card-title">
        <div>
          <h2 id="next-card-title">想把自己的想法做成个人网站？</h2>
          <p>先选几张照片，写下想分享的故事。我的建站手记里记录了怎么用 AI 把它们做成网页。</p>
        </div>
        <div class="next-links">
          <a href="/making-of/">看看我怎么用 AI 搭站 →</a>
          <a href="/#contact">来微信聊聊 →</a>
        </div>
      </section>
    </main>
    <footer class="site-footer"><span>© Hresh赫什 · 赫什的人生小屋</span><div><a href="/#first-page">← 回到给路过的你</a> · <a href="/diary/">看看随记</a> · <a href="/products/">全部作品</a></div></footer>
  </body>
</html>`;
}
