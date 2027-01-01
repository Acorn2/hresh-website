import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import SiteHeader from '../components/SiteHeader.js';
import { escapeHtml as esc } from './portfolioDirectory.js';
import { exampleDemos, examplesDescription, examplesTitle } from './examples.js';
import { sitePages, siteUrl } from './site.js';

function escapeJson(value) {
  return JSON.stringify(value).replaceAll('<', '\\u003c');
}

function renderDesignerBody() {
  return `<header class="site-nav">
      <a class="brand" href="#top">林屿 · LIN YU</a>
      <nav aria-label="站内导航">
        <a href="#cases">精选案例</a>
        <a href="#process">合作方式</a>
        <a href="#contact">联系</a>
      </nav>
    </header>
    <main id="top">
      <section class="hero-designer">
        <div class="wrap">
          <h1>让复杂的信息，一眼就能读懂。</h1>
          <div class="hero-row">
            <p>我是林屿，专注产品界面与品牌视觉设计。过去六年帮独立团队和消费品牌整理信息结构，让设计真正省掉解释成本。</p>
            <a class="cta" href="#cases">看三个代表案例 ↓</a>
          </div>
          <div class="hero-band" aria-hidden="true">
            <svg viewBox="0 0 1120 300" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="1120" height="300" fill="#efede7"/>
              <path d="M0 75H1120M0 150H1120M0 225H1120M280 0V300M560 0V300M840 0V300" stroke="#111318" stroke-opacity="0.1"/>
              <rect x="64" y="48" width="190" height="204" fill="#ffffff" stroke="#111318" stroke-width="1.5"/>
              <rect x="86" y="74" width="72" height="12" fill="#d9480f"/>
              <rect x="86" y="102" width="144" height="8" fill="#111318"/>
              <rect x="86" y="120" width="118" height="8" fill="#111318" fill-opacity="0.3"/>
              <rect x="86" y="156" width="144" height="72" fill="#f8f7f4" stroke="#111318" stroke-opacity="0.25"/>
              <circle cx="158" cy="192" r="22" fill="#111318"/>
              <circle cx="158" cy="192" r="9" fill="#d9480f"/>
              <rect x="320" y="48" width="460" height="204" fill="#111318"/>
              <rect x="356" y="84" width="180" height="18" fill="#f8f7f4"/>
              <rect x="356" y="114" width="260" height="10" fill="#f8f7f4" fill-opacity="0.45"/>
              <rect x="356" y="156" width="118" height="62" fill="#d9480f"/>
              <rect x="492" y="156" width="118" height="62" fill="#272b34"/>
              <rect x="628" y="156" width="118" height="62" fill="#272b34"/>
              <circle cx="950" cy="150" r="88" stroke="#111318" stroke-width="1.5"/>
              <circle cx="950" cy="150" r="46" fill="#d9480f"/>
              <path d="M840 150H1060M950 40V260" stroke="#111318" stroke-opacity="0.35"/>
            </svg>
          </div>
        </div>
      </section>

      <section id="cases">
        <div class="wrap">
          <h2>精选案例</h2>
          <div class="case-list">
            <article class="case-item">
              <div class="case-art">
                <svg viewBox="0 0 640 420" fill="none" role="img" aria-label="北山烘焙品牌包装与标识规范示意">
                  <rect width="640" height="420" fill="#e9e5dc"/>
                  <rect x="52" y="48" width="248" height="324" fill="#15181e"/>
                  <circle cx="176" cy="166" r="56" stroke="#f8f7f4" stroke-width="2"/>
                  <path d="M138 200L176 122L214 200H138Z" fill="#d9480f"/>
                  <rect x="92" y="258" width="168" height="10" fill="#f8f7f4"/>
                  <rect x="116" y="280" width="120" height="6" fill="#f8f7f4" fill-opacity="0.45"/>
                  <rect x="336" y="48" width="252" height="150" fill="#ffffff" stroke="#111318" stroke-opacity="0.18"/>
                  <rect x="364" y="80" width="60" height="60" fill="#d9480f"/>
                  <rect x="444" y="84" width="112" height="12" fill="#111318"/>
                  <rect x="444" y="108" width="90" height="8" fill="#111318" fill-opacity="0.35"/>
                  <rect x="444" y="126" width="102" height="8" fill="#111318" fill-opacity="0.2"/>
                  <rect x="336" y="222" width="252" height="150" fill="#f8f7f4" stroke="#111318" stroke-opacity="0.18"/>
                  <rect x="364" y="252" width="44" height="90" fill="#111318"/>
                  <rect x="424" y="252" width="44" height="90" fill="#d9480f"/>
                  <rect x="484" y="252" width="44" height="90" fill="#8b8f99"/>
                  <rect x="544" y="252" width="18" height="90" fill="#d7d2c6"/>
                </svg>
              </div>
              <div class="case-copy">
                <p class="case-meta">品牌视觉 · 包装系统</p>
                <h3>北山烘焙：让三种产区豆子在货架上一眼分清</h3>
                <p>原来的手写标签信息挤在一起，顾客拿起袋子往往找不到烘焙度和风味说明。</p>
                <p>我重新拆了信息层级：正面只保留产区色块、风味关键词和冲煮建议，背面收进详细参数，门店复购和线上点单都更顺手。</p>
              </div>
            </article>

            <article class="case-item">
              <div class="case-art">
                <svg viewBox="0 0 640 420" fill="none" role="img" aria-label="慢读 App 界面改版前后结构示意">
                  <rect width="640" height="420" fill="#eceae4"/>
                  <rect x="78" y="44" width="204" height="332" rx="22" fill="#ffffff" stroke="#111318" stroke-width="1.5"/>
                  <rect x="104" y="84" width="152" height="16" fill="#111318"/>
                  <rect x="104" y="114" width="152" height="90" rx="8" fill="#f2efe9"/>
                  <rect x="104" y="220" width="152" height="10" fill="#111318" fill-opacity="0.28"/>
                  <rect x="104" y="242" width="128" height="10" fill="#111318" fill-opacity="0.2"/>
                  <rect x="104" y="286" width="152" height="40" rx="6" fill="#d9480f"/>
                  <rect x="330" y="72" width="236" height="276" rx="12" fill="#181b21"/>
                  <rect x="356" y="106" width="110" height="12" fill="#f8f7f4"/>
                  <rect x="356" y="136" width="184" height="6" fill="#f8f7f4" fill-opacity="0.35"/>
                  <rect x="356" y="152" width="166" height="6" fill="#f8f7f4" fill-opacity="0.35"/>
                  <rect x="356" y="168" width="174" height="6" fill="#f8f7f4" fill-opacity="0.35"/>
                  <rect x="356" y="210" width="184" height="100" rx="6" fill="#252a34"/>
                  <rect x="376" y="232" width="64" height="56" fill="#d9480f"/>
                  <rect x="456" y="236" width="64" height="10" fill="#f8f7f4"/>
                  <rect x="456" y="256" width="52" height="8" fill="#f8f7f4" fill-opacity="0.4"/>
                </svg>
              </div>
              <div class="case-copy">
                <p class="case-meta">产品界面 · 移动端</p>
                <h3>慢读笔记：把 5 步收藏压成 1 步顺手记</h3>
                <p>旧版阅读工具把摘录、打标签和选笔记本全堆在弹窗里，读完一段总被打断思路。</p>
                <p>改版后默认划词即存，整理延后到周末统一回顾，界面元素减少近一半，整页更耐看。</p>
              </div>
            </article>

            <article class="case-item">
              <div class="case-art">
                <svg viewBox="0 0 640 420" fill="none" role="img" aria-label="设计组件与字号系统标本示意">
                  <rect width="640" height="420" fill="#f3f1eb"/>
                  <path d="M56 120H584M56 210H584M56 300H584" stroke="#111318" stroke-opacity="0.14"/>
                  <text x="56" y="102" fill="#111318" font-family="Space Grotesk, sans-serif" font-size="44" font-weight="700">Aa 48 / 1.1</text>
                  <text x="56" y="186" fill="#111318" font-family="Space Grotesk, sans-serif" font-size="28" font-weight="600">Heading 24 / 1.3</text>
                  <text x="56" y="274" fill="#525763" font-family="Inter, sans-serif" font-size="18">Body copy 16 / 1.7 with clear contrast</text>
                  <rect x="56" y="328" width="96" height="40" fill="#111318"/>
                  <rect x="168" y="328" width="96" height="40" fill="#d9480f"/>
                  <rect x="280" y="328" width="96" height="40" fill="#efede7" stroke="#111318" stroke-opacity="0.25"/>
                  <rect x="392" y="328" width="192" height="40" rx="4" stroke="#111318" stroke-width="1.5"/>
                </svg>
              </div>
              <div class="case-copy">
                <p class="case-meta">设计系统 · 网页规范</p>
                <h3>轻量组件库：让 3 人小团队不再反复抠间距</h3>
                <p>梳理字号、色值、按钮和表单状态，用一套简洁文档同步给前端开发，新页面从三天缩到半天对齐。</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="process">
        <div class="wrap">
          <h2>合作方式</h2>
          <div class="process-rows">
            <div>
              <h3>先聊目标再动稿</h3>
              <p>用半小时确认受众、核心页面和边界，不盲目堆视觉装饰。</p>
            </div>
            <div>
              <h3>先定结构后定风格</h3>
              <p>先对齐文案与信息顺序，再落颜色、字体和关键交互。</p>
            </div>
            <div>
              <h3>交付可直接落地</h3>
              <p>附带整理好的切图、色值变量与标注，方便开发者直接上线。</p>
            </div>
          </div>
        </div>
      </section>

      <section id="contact">
        <div class="wrap">
          <h2>聊聊你的下一个项目</h2>
          <p class="prose-copy muted">如果你正在准备产品改版、官网搭建或品牌视觉升级，可以发一封简短邮件，说明当前阶段和大概时间安排。</p>
          <p style="margin-top: 1.25rem;"><a class="cta" href="mailto:hello@linyu-example.invalid">hello@linyu-example.invalid（虚构示例）</a></p>
        </div>
      </section>
    </main>`;
}

function renderPhotographerBody() {
  return `<div class="photo-hero-stage" id="top">
      <svg class="photo-hero-backdrop" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#19202a"/>
            <stop offset="48%" stop-color="#2c333f"/>
            <stop offset="72%" stop-color="#5d4d3e"/>
            <stop offset="100%" stop-color="#101215"/>
          </linearGradient>
          <radialGradient id="glow" cx="74%" cy="56%" r="32%">
            <stop offset="0%" stop-color="#e5c185" stop-opacity="0.72"/>
            <stop offset="45%" stop-color="#c8a46b" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#111214" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="1440" height="820" fill="url(#sky)"/>
        <rect width="1440" height="820" fill="url(#glow)"/>
        <circle cx="1062" cy="456" r="44" fill="#f3dcb2" fill-opacity="0.78"/>
        <path d="M0 538Q320 492 640 526T1440 508V820H0Z" fill="#14171c"/>
        <path d="M0 558H1440" stroke="#e5c185" stroke-opacity="0.28"/>
        <path d="M960 568H1164M995 590H1128M1022 614H1098M1044 640H1078" stroke="#e5c185" stroke-width="2" stroke-opacity="0.45"/>
        <path d="M770 524L838 490L918 524H770Z" fill="#0d0e11"/>
        <rect x="832" y="454" width="12" height="40" fill="#0d0e11"/>
        <circle cx="838" cy="454" r="4" fill="#f3dcb2"/>
      </svg>
      <header class="site-nav">
        <a class="brand" href="#top">程野 · CHENG YE</a>
        <nav aria-label="站内导航">
          <a href="#works">作品册</a>
          <a href="#notes">拍摄说明</a>
          <a href="#booking">预约</a>
        </nav>
      </header>
      <div class="photo-hero-inner">
        <h1>在光线落下来之前，多停一分钟。</h1>
        <p>独立纪实与自然光人像摄影，常驻杭州与周边城市。喜欢拍傍晚的街口、阴天的海边，和不用刻意摆拍的普通人。</p>
        <a class="cta" href="#works">翻看四组作品 ↓</a>
      </div>
    </div>

    <main>
      <section id="works">
        <div class="wrap">
          <h2>近期作品</h2>
          <div class="gallery-grid">
            <figure class="print-card">
              <div class="print-frame">
                <svg viewBox="0 0 720 460" fill="none" role="img" aria-label="黄昏渡口的长曝光水面与孤灯">
                  <defs>
                    <linearGradient id="p1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stop-color="#1b2432"/>
                      <stop offset="56%" stop-color="#4e4643"/>
                      <stop offset="100%" stop-color="#13161b"/>
                    </linearGradient>
                  </defs>
                  <rect width="720" height="460" fill="url(#p1)"/>
                  <rect x="0" y="274" width="720" height="186" fill="#131820"/>
                  <path d="M0 274H720" stroke="#c8a46b" stroke-opacity="0.45"/>
                  <path d="M84 274V242H260V274" fill="#0d1015"/>
                  <circle cx="242" cy="232" r="5" fill="#f6d899"/>
                  <path d="M242 284V368" stroke="#f6d899" stroke-width="3" stroke-opacity="0.45"/>
                  <path d="M470 264Q520 250 580 264L566 274H484Z" fill="#0a0c10"/>
                  <path d="M120 318H610M180 352H540M230 390H480" stroke="#f1efe9" stroke-opacity="0.12"/>
                </svg>
              </div>
              <figcaption><strong>舟山渡口 · 傍晚六点</strong><span>自然光纪实</span></figcaption>
            </figure>

            <figure class="print-card is-narrow">
              <div class="print-frame">
                <svg viewBox="0 0 500 560" fill="none" role="img" aria-label="雨夜玻璃窗外的暖色街灯光斑">
                  <rect width="500" height="560" fill="#15181f"/>
                  <circle cx="170" cy="186" r="68" fill="#c8a46b" fill-opacity="0.22"/>
                  <circle cx="170" cy="186" r="28" fill="#f2d29b" fill-opacity="0.55"/>
                  <circle cx="332" cy="244" r="54" fill="#7c98b3" fill-opacity="0.2"/>
                  <circle cx="310" cy="378" r="42" fill="#c8a46b" fill-opacity="0.18"/>
                  <path d="M110 40V490M196 10V520M284 70V540M390 25V470" stroke="#f1efe9" stroke-opacity="0.16" stroke-dasharray="14 26"/>
                  <rect x="34" y="34" width="432" height="492" stroke="#f1efe9" stroke-opacity="0.15"/>
                </svg>
              </div>
              <figcaption><strong>雨停前的窗玻璃</strong><span>城市夜色</span></figcaption>
            </figure>

            <figure class="print-card is-narrow">
              <div class="print-frame">
                <svg viewBox="0 0 500 560" fill="none" role="img" aria-label="午后老院子砖墙上的斜阳投影">
                  <rect width="500" height="560" fill="#2c2621"/>
                  <polygon points="0,0 385,0 135,560 0,560" fill="#b48458" fill-opacity="0.72"/>
                  <polygon points="240,0 500,0 500,560 110,560" fill="#141312" fill-opacity="0.76"/>
                  <rect x="136" y="168" width="110" height="176" fill="#1b1815" stroke="#e4cfa9" stroke-opacity="0.45"/>
                  <path d="M191 168V344M136 256H246" stroke="#e4cfa9" stroke-opacity="0.35"/>
                </svg>
              </div>
              <figcaption><strong>旧院子的三点钟</strong><span>建筑光影</span></figcaption>
            </figure>

            <figure class="print-card">
              <div class="print-frame">
                <svg viewBox="0 0 720 460" fill="none" role="img" aria-label="薄雾山脊与灰白色清晨天空">
                  <rect width="720" height="460" fill="#252930"/>
                  <path d="M0 240Q150 165 310 218T720 194V460H0Z" fill="#3a404a"/>
                  <path d="M0 296Q210 228 410 278T720 264V460H0Z" fill="#262b33"/>
                  <path d="M0 356Q240 318 480 350T720 336V460H0Z" fill="#16191e"/>
                  <circle cx="218" cy="112" r="24" fill="#f1efe9" fill-opacity="0.58"/>
                </svg>
              </div>
              <figcaption><strong>清晨山雾</strong><span>旅途随拍</span></figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section id="notes">
        <div class="wrap notes-split">
          <div>
            <h2>怎么拍，也提前讲清楚</h2>
            <p class="muted">不套流水线影楼模板。每次拍摄前先聊清楚你想留下的状态，再一起挑天气和光线合适的时间出门。</p>
          </div>
          <div>
            <details open>
              <summary>没有面对镜头的经验，会很尴尬吗？</summary>
              <p>大部分来找我拍的朋友平时都很少拍照。我们会边走边聊，多抓自然动作，不会让你一直盯着镜头比动作。</p>
            </details>
            <details>
              <summary>大概多久能拿到成片？</summary>
              <p>拍完 3 天内发一轮粗选图，确认偏好后 7 至 10 天交付精修成片与适合手机保存的网页副本。</p>
            </details>
            <details>
              <summary>外地或者室内居家可以拍吗？</summary>
              <p>杭州周边可当日往返，家里日常、宠物陪伴或咖啡馆工作照都可以用自然光完成。</p>
            </details>
          </div>
        </div>
      </section>

      <section id="booking">
        <div class="wrap">
          <h2>预约与联系</h2>
          <p class="prose-copy muted">发邮件告诉我大致时间、想拍的主题（单人肖像、情侣日常或空间记录），我会回信同步当月空档与费用明细。</p>
          <p style="margin-top: 1.25rem;"><a class="cta" href="mailto:studio@chengye-example.invalid">studio@chengye-example.invalid（虚构示例）</a></p>
        </div>
      </section>
    </main>`;
}

function renderPetOwnerBody() {
  return `<header class="site-nav">
      <a class="brand" href="#top">小满和栗子</a>
      <nav aria-label="站内导航">
        <a href="#timeline">成长时间线</a>
        <a href="#profile">栗子档案</a>
        <a href="#care">照护笔记</a>
      </nav>
    </header>

    <main id="top">
      <section class="pet-hero">
        <div class="wrap">
          <h1>把栗子长大的每一年，都存进这一页。</h1>
          <p>我不是宠物博主，也没打算做账号。只是怕手机相册越积越满，想给家里的柴犬「栗子」留一本随时能翻的成长手账。</p>
          <a class="cta" href="#timeline">翻看栗子的故事 ↓</a>
          <div class="pet-stage">
            <svg viewBox="0 0 1080 420" fill="none" role="img" aria-label="坐在草坪阳光下的柴犬栗子插画">
              <rect width="1080" height="420" fill="#e6ece0"/>
              <circle cx="910" cy="88" r="46" fill="#f2cf78"/>
              <path d="M0 315Q270 268 540 296T1080 286V420H0Z" fill="#c7d8ba"/>
              <path d="M0 352Q360 324 720 348T1080 338V420H0Z" fill="#afc79f"/>
              <!-- Shiba Inu Lizi -->
              <g transform="translate(410 78)">
                <ellipse cx="132" cy="242" rx="94" ry="18" fill="#89a478" fill-opacity="0.45"/>
                <path d="M188 184C234 176 246 122 214 108C194 100 182 126 198 140" stroke="#c86d3b" stroke-width="22" stroke-linecap="round"/>
                <ellipse cx="128" cy="186" rx="68" ry="62" fill="#d4804a"/>
                <ellipse cx="122" cy="204" rx="44" ry="42" fill="#f9f3e7"/>
                <path d="M74 88L92 22L134 62Z" fill="#c86d3b" stroke="#1e2b22" stroke-width="4" stroke-linejoin="round"/>
                <path d="M184 88L166 22L124 62Z" fill="#c86d3b" stroke="#1e2b22" stroke-width="4" stroke-linejoin="round"/>
                <path d="M84 78L94 40L116 64Z" fill="#f3d6b8"/>
                <path d="M174 78L164 40L142 64Z" fill="#f3d6b8"/>
                <ellipse cx="129" cy="108" rx="66" ry="56" fill="#d4804a" stroke="#1e2b22" stroke-width="4"/>
                <path d="M74 122C94 106 112 114 129 124C146 114 164 106 184 122C174 150 154 164 129 164C104 164 84 150 74 122Z" fill="#f9f3e7"/>
                <circle cx="105" cy="94" r="6" fill="#f9f3e7"/>
                <circle cx="153" cy="94" r="6" fill="#f9f3e7"/>
                <circle cx="103" cy="110" r="6.5" fill="#1e2b22"/>
                <circle cx="155" cy="110" r="6.5" fill="#1e2b22"/>
                <ellipse cx="129" cy="126" rx="9" ry="6.5" fill="#1e2b22"/>
                <path d="M120 138Q129 146 138 138" stroke="#1e2b22" stroke-width="3.5" stroke-linecap="round"/>
                <rect x="82" y="156" width="94" height="14" rx="7" fill="#b8422b"/>
                <circle cx="129" cy="174" r="7" fill="#f2cf78" stroke="#1e2b22" stroke-width="2.5"/>
                <rect x="92" y="216" width="22" height="30" rx="11" fill="#f9f3e7" stroke="#1e2b22" stroke-width="3.5"/>
                <rect x="142" y="216" width="22" height="30" rx="11" fill="#f9f3e7" stroke="#1e2b22" stroke-width="3.5"/>
              </g>
              <circle cx="180" cy="340" r="6" fill="#ffffff"/>
              <circle cx="232" cy="356" r="5" fill="#f2cf78"/>
              <circle cx="842" cy="336" r="6" fill="#ffffff"/>
              <circle cx="894" cy="360" r="5" fill="#f2cf78"/>
            </svg>
          </div>
        </div>
      </section>

      <section id="timeline">
        <div class="wrap">
          <h2>一起长大的日子</h2>
          <ol class="milestone-list">
            <li>
              <time class="milestone-date" datetime="2023-10-14">2023.10.14</time>
              <div>
                <h3>刚到家那天，缩在纸箱边不敢出来</h3>
                <p>两个半月大，耳朵还没完全立起来。给它起名叫「栗子」，因为秋天刚买的糖炒栗子正好放在桌上。</p>
              </div>
              <div class="milestone-art" aria-hidden="true">
                <svg viewBox="0 0 280 180" fill="none">
                  <rect width="280" height="180" fill="#e6ece0"/>
                  <rect x="52" y="76" width="176" height="74" rx="8" fill="#d9b789" stroke="#1e2b22" stroke-width="2.5"/>
                  <circle cx="140" cy="76" r="32" fill="#d4804a" stroke="#1e2b22" stroke-width="2.5"/>
                  <circle cx="129" cy="74" r="3.5" fill="#1e2b22"/>
                  <circle cx="151" cy="74" r="3.5" fill="#1e2b22"/>
                </svg>
              </div>
            </li>
            <li>
              <time class="milestone-date" datetime="2024-03-22">2024.03.22</time>
              <div>
                <h3>第一次自己走完一整圈公园</h3>
                <p>打完最后一针疫苗正式落地。前十分钟死活不肯迈步，看到另一只小狗之后，拉都拉不住。</p>
              </div>
              <div class="milestone-art" aria-hidden="true">
                <svg viewBox="0 0 280 180" fill="none">
                  <rect width="280" height="180" fill="#e6ece0"/>
                  <path d="M0 132Q140 100 280 128V180H0Z" fill="#b4cc9f"/>
                  <circle cx="76" cy="54" r="22" fill="#f2cf78"/>
                  <path d="M126 126C148 96 184 96 206 126" stroke="#b85c2d" stroke-width="4" stroke-dasharray="6 8"/>
                </svg>
              </div>
            </li>
            <li>
              <time class="milestone-date" datetime="2025-11-09">2025.11.09</time>
              <div>
                <h3>银杏叶落满地，死活不肯回家</h3>
                <p>一屁股坐在树底下当起了「拒否柴」，最后靠半块冻干鸡肉才哄着走完剩下两百米。</p>
              </div>
              <div class="milestone-art" aria-hidden="true">
                <svg viewBox="0 0 280 180" fill="none">
                  <rect width="280" height="180" fill="#eef1e6"/>
                  <path d="M74 114C64 82 104 68 112 102Z" fill="#e4b84d"/>
                  <path d="M148 82C138 50 178 36 186 70Z" fill="#d9a13b"/>
                  <path d="M196 126C186 94 226 80 234 114Z" fill="#e4b84d"/>
                </svg>
              </div>
            </li>
            <li>
              <time class="milestone-date" datetime="2026-08-01">2026.08.01</time>
              <div>
                <h3>三岁生日，吃了碗鸡胸肉南瓜拌饭</h3>
                <p>从当年巴掌大的小毛球长成了十一公斤的小伙子，每天下班开门还是第一时间冲到门口。</p>
              </div>
              <div class="milestone-art" aria-hidden="true">
                <svg viewBox="0 0 280 180" fill="none">
                  <rect width="280" height="180" fill="#e6ece0"/>
                  <rect x="82" y="96" width="116" height="44" rx="14" fill="#ffffff" stroke="#1e2b22" stroke-width="2.5"/>
                  <path d="M104 96Q140 62 176 96Z" fill="#e4a94d"/>
                  <line x1="140" y1="54" x2="140" y2="74" stroke="#b85c2d" stroke-width="4"/>
                  <circle cx="140" cy="48" r="6" fill="#f2cf78"/>
                </svg>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section id="profile">
        <div class="wrap">
          <h2>栗子的小档案</h2>
          <dl class="pet-profile">
            <div><dt>品种与生日</dt><dd class="tabular">赤柴 · 2023 年 8 月 1 日</dd></div>
            <div><dt>当前体重</dt><dd class="tabular">11.2 kg（偶尔超重 0.3 kg）</dd></div>
            <div><dt>最爱的零食</dt><dd>冻干鸡胸肉、蒸南瓜、冰西瓜边</dd></div>
            <div><dt>固定习惯</dt><dd>下雨天绝不踩水坑，吹风机一响就躲床底</dd></div>
          </dl>
        </div>
      </section>

      <section id="care">
        <div class="wrap">
          <h2>顺手留下的照护备忘</h2>
          <p class="prose-copy muted">每月 1 号内外驱虫，每年秋季复查疫苗。这页不对外营业，只是以后换了手机，打开网址还能随时翻到它的照片和这些小事。</p>
        </div>
      </section>
    </main>`;
}

function renderFreelancerBody() {
  return `<div class="consult-top" id="top">
      <header class="site-nav">
        <a class="brand" href="#top">周清 · 内容顾问</a>
        <nav aria-label="站内导航">
          <a href="#services">服务范围</a>
          <a href="#cases">项目复盘</a>
          <a href="#faq">常见问题</a>
          <a href="#contact">约聊</a>
        </nav>
      </header>
      <section class="consult-hero">
        <div class="wrap">
          <h1>帮小团队把产品故事讲清楚，让好东西少走弯路。</h1>
          <p>我是周清，独立品牌文案与内容顾问。合作过十余支 2 到 15 人的产品团队，把官网首页、产品介绍和冷启动文章梳理成用户一眼看懂的人话。</p>
          <a class="cta" href="#services">看服务与收费方式 ↓</a>
        </div>
      </section>
    </div>

    <main>
      <section id="services">
        <div class="wrap">
          <h2>我能帮你做什么</h2>
          <div class="service-table">
            <div class="service-row">
              <h3>官网首屏与核心页重写</h3>
              <p class="muted">梳理目标用户、价值主张与页面结构，交付可直接上线的首页与产品页定稿文案（含 2 轮修订）。</p>
              <p class="service-price">示例参考 · 5 天交付</p>
            </div>
            <div class="service-row">
              <h3>冷启动内容选题与母稿</h3>
              <p class="muted">围绕真实使用场景规划 4 篇长文或图文母稿，避免写成自嗨功能清单，可直接同步公众号与知乎。</p>
              <p class="service-price">示例参考 · 按月合作</p>
            </div>
            <div class="service-row">
              <h3>单次文案与页面诊断</h3>
              <p class="muted">针对现有官网、商店介绍或宣传页做 1 小时逐段批注，直接给可落地的删改建议。</p>
              <p class="service-price">示例参考 · 1 次 60 分钟</p>
            </div>
          </div>
          <p class="sm" style="margin-top: 1rem;">注：以上周期与服务项均为虚构示例，真实建站时按你自己的业务填写即可。</p>
        </div>
      </section>

      <section id="cases">
        <div class="wrap">
          <h2>两个脱敏复盘</h2>
          <div class="work-reviews">
            <article>
              <h3>工具类 App 上线前官网重写</h3>
              <p>原首页堆了 12 个功能名词，访客看完还是不知道它比系统自带备忘录省了哪一步。</p>
              <p>重写后把首屏缩成「一个常见痛点 + 三步动图说明 + 明确免费范围」，上线首周下载转化更清晰，客服重复提问明显减少。</p>
            </article>
            <article>
              <h3>独立工作室年度服务页梳理</h3>
              <p>团队之前每次接单都要在微信里重新发报价、案例和流程，沟通成本很高。</p>
              <p>把常见项目、交付边界和 5 个高频问题整理到单页网站后，新客户发来咨询时大多已经对准需求。</p>
            </article>
          </div>
        </div>
      </section>

      <section id="faq">
        <div class="wrap">
          <h2>合作前常问的三件事</h2>
          <details open>
            <summary>什么阶段适合来聊？</summary>
            <p>产品已经做出能跑的版本、准备对外发布，或者老页面转化偏低想重写时最合适。如果还停留在模糊想法阶段，更建议先做一次诊断聊透定位。</p>
          </details>
          <details>
            <summary>合作期间怎么沟通？</summary>
            <p>以共享文档和语音会议为主，不拉冗长群聊。开工前明确交付物清单和时间节点，每轮修订集中反馈。</p>
          </details>
          <details>
            <summary>不接哪些类型的需求？</summary>
            <p>不接夸大效果、虚构数据或需要硬造焦虑的营销文案，也不代运营日更号。</p>
          </details>
        </div>
      </section>

      <section id="contact">
        <div class="wrap">
          <div class="contact-band">
            <div>
              <h2>把你的产品链接发我看看</h2>
              <p class="muted">来信附上产品地址、当前卡点和期望时间，通常 24 小时内回复。</p>
            </div>
            <a class="cta" href="mailto:hi@zhouqing-example.invalid">hi@zhouqing-example.invalid（虚构示例）</a>
          </div>
        </div>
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
      <span>虚构示例 · ${esc(demo.role)}个人网站样板（人物、作品与邮箱均为虚构）</span>
      <a href="/examples/#${esc(demo.slug)}">← 返回示例展厅</a>
    </aside>
    ${body}
    <footer class="demo-foot">
      <div class="wrap">
        <span>虚构示例页面 · 由 Hresh赫什制作，展示不同身份的个人网站形态</span>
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
  </head>
  <body>
    ${renderToStaticMarkup(createElement(SiteHeader, { section: 'examples' }))}
    <main>
      <nav class="crumbs" aria-label="面包屑"><a href="/">首页</a> / <span aria-current="page">${esc(examplesTitle)}</span></nav>
      <header class="gallery-head">
        <h1>不同身份的个人网站，可以长成什么样？</h1>
        <p>我是程序员，所以首页聊代码和产品多一些。换成别的职业或生活重心，个人网站完全可以是另一副样子。点下面四个身份直接翻看，每个样板都支持全屏打开体验。</p>
      </header>

      <div class="gallery-toolbar">
        <div class="segmented" role="tablist" aria-label="选择示例身份">
          ${exampleDemos.map((demo, i) => `<a id="${esc(demo.slug)}" role="tab" href="${demo.path}" data-demo-tab="${esc(demo.slug)}" aria-selected="${i === 0 ? 'true' : 'false'}" tabindex="${i === 0 ? '0' : '-1'}">${esc(demo.role)}</a>`).join('\n          ')}
        </div>
        <div class="toolbar-right">
          <div class="segmented viewport-toggle" role="group" aria-label="切换预览宽度">
            <button type="button" data-viewport="desktop" aria-pressed="true">桌面</button>
            <button type="button" data-viewport="mobile" aria-pressed="false">手机</button>
          </div>
          <a id="open-full-demo" class="open-full" href="${first.path}">全屏逛${esc(first.role)}示例 ↗</a>
        </div>
      </div>

      <section class="stage-shell" aria-label="示例网站交互预览">
        <div class="stage-bar">
          <strong id="stage-persona">${esc(first.persona)}</strong>
          <span id="stage-style">${esc(first.styleLabel)}</span>
        </div>
        <div id="stage-canvas" class="stage-canvas">
          <iframe id="demo-frame" class="stage-frame" src="${first.path}?embed=1" title="${esc(first.title)}预览"></iframe>
        </div>
      </section>

      <section class="prep-strip" aria-labelledby="prep-heading">
        <div>
          <h2 id="prep-heading">${esc(first.role)}建站，只需准备这 3 样</h2>
          <p id="prep-tagline">${esc(first.tagline)}</p>
          <p class="fictional-note">提示：4 个示例中的人物、经历、作品与邮箱均为虚构，仅作风格与结构参考。</p>
        </div>
        <ol id="prep-list" class="prep-list">
          ${first.prepItems.map((item) => `<li>${esc(item)}</li>`).join('\n          ')}
        </ol>
      </section>

      <section class="demo-directory" aria-labelledby="all-demos-title">
        <h2 id="all-demos-title">4 个独立样板直达</h2>
        <ul class="demo-links">
          ${exampleDemos.map((demo) => `<li>
            <a href="${demo.path}">
              <strong>${esc(demo.role)} · ${esc(demo.persona)} <span aria-hidden="true">↗</span></strong>
              <small>${esc(demo.tagline)}</small>
            </a>
          </li>`).join('\n          ')}
        </ul>
      </section>

      <section class="next-card" aria-labelledby="next-card-title">
        <div>
          <h2 id="next-card-title">想把自己的想法做成个人网站？</h2>
          <p>不用会写代码，也不必攒够几十件作品。先挑几张照片和几段话，跟着 AI 就能做出属于你的第一版。</p>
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
