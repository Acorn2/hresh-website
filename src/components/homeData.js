// 固定种子让每次加载保持同一片星空，同时避免规则网格感。
function createStarField(count, seed) {
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const points = [];
  const nextPoint = () => {
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const point = { x: 2 + random() * 96, y: 2 + random() * 94 };
      if (points.every((item) => Math.hypot(item.x - point.x, item.y - point.y) > 2.6)) return point;
    }
    return { x: 2 + random() * 96, y: 2 + random() * 94 };
  };
  return Array.from({ length: count }, () => {
    const point = nextPoint();
    points.push(point);
    const size = 5 + Math.pow(random(), 1.55) * 13;
    return {
      top: `${point.y.toFixed(2)}%`,
      left: `${point.x.toFixed(2)}%`,
      '--size': `${size.toFixed(1)}px`,
      '--op': (0.35 + random() * 0.5).toFixed(2),
      '--dur': `${(2.2 + random() * 1.9).toFixed(2)}s`,
      '--delay': `${(random() * 2.8).toFixed(2)}s`,
      '--depth': (0.35 + ((size - 5) / 13) * 0.75).toFixed(2),
    };
  });
}

// 金色入口星要避开姓名区、图标栏和两个角色，否则会被更高层元素挡住点击。
const entryStarExclusions = [
  [0, 0, 42, 38],
  [78, 0, 100, 78],
  [4, 50, 27, 100],
  [74, 66, 98, 100],
  [0, 94, 100, 100],
];

function isInsideExclusion(x, y) {
  return entryStarExclusions.some(([left, top, right, bottom]) => (
    x >= left && x <= right && y >= top && y <= bottom
  ));
}

function createEntryStars(count, seed, field) {
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const points = [];
  const nextPoint = () => {
    for (let attempt = 0; attempt < 400; attempt += 1) {
      const point = { x: 28 + random() * 50, y: 3 + random() * 90 };
      const clearOfEntries = points.every((item) => Math.hypot(item.x - point.x, item.y - point.y) > 8.5);
      const clearOfField = field.every((star) => (
        Math.hypot(parseFloat(star.left) - point.x, parseFloat(star.top) - point.y) > 4)
      );
      if (!isInsideExclusion(point.x, point.y) && clearOfEntries && clearOfField) return point;
    }
    return { x: 28 + random() * 50, y: 3 + random() * 90 };
  };
  return Array.from({ length: count }, () => {
    const point = nextPoint();
    points.push(point);
    const size = 8 + Math.pow(random(), 1.2) * 9;
    return {
      top: `${point.y.toFixed(2)}%`,
      left: `${point.x.toFixed(2)}%`,
      '--size': `${size.toFixed(1)}px`,
      '--op': (0.72 + random() * 0.28).toFixed(2),
      '--dur': `${(2.4 + random() * 1.6).toFixed(2)}s`,
      '--delay': `${(random() * 2.8).toFixed(2)}s`,
      '--depth': (0.55 + ((size - 8) / 9) * 0.55).toFixed(2),
    };
  });
}

export const wallpaperStars = createStarField(85, 0x5EED2026);

export const desktopIcons = [
  // 首页是精选入口；完整项目档案集中在“产品”页，避免两处重复陈列。
  { win: 'win-sayhi', kind: 'about', style: { top: '24px', right: '116px' }, artClassName: 'dicon-art profile-card', label: '关于 Hresh' },
  { href: 'https://www.zhihu.com/people/hao-an-kang', kind: 'zhihu', style: { top: '128px', right: '116px' }, artClassName: 'dicon-art platform platform-zhihu', label: '知乎主页', category: '公开写作 / 知乎', summary: '记录独立开发、产品冷启动和用 AI 做产品的真实过程。', actionLabel: '打开知乎主页' },
  { win: 'win-design-skill', kind: 'works', style: { top: '232px', right: '116px' }, artClassName: 'dicon-art archive-index', label: '作品索引' },
  { win: 'win-website-history', kind: 'log', style: { top: '336px', right: '116px' }, artClassName: 'dicon-art build-log', label: '构建日志' },
  { href: 'https://space.bilibili.com/58333954', kind: 'bilibili', style: { top: '440px', right: '116px' }, artClassName: 'dicon-art platform platform-bilibili', label: 'B站主页', category: '二创视频 / 通辽宇宙 / 小约翰可汗', summary: '目前主要围绕小约翰可汗制作二创内容：从视频里的国家、人物、历史与梗出发，做资料回查、脉络梳理和可继续探索的内容。也把这些线索延展为通辽宇宙知识库，方便从一个人物、一段历史或一句梗，回到对应的视频出处。', actionLabel: '打开 B 站主页' },
  { href: 'https://juejin.cn/user/2664871918047063', kind: 'juejin', style: { top: '440px', right: '24px' }, artClassName: 'dicon-art platform platform-juejin', label: '掘金技术博客', category: '2019—至今 / 技术写作 / AI 实操', summary: '从 2019 年开始在网上写技术博客，累计写下数百篇。早期主要记录 Java、后端与工程实践；AI 到来后，写作重心转向 AI 实操：用 AI 做产品、设计、开发和上线，也复盘真实项目里的取舍与踩坑。', actionLabel: '打开掘金主页' },
  { href: 'https://naturemuseum.top', featured: true, style: { top: '24px', right: '24px' }, artClassName: 'dicon-art app-nature', image: { src: '/nature-museum-icon.png', alt: '儿童3D自然博物馆 Logo' }, label: '儿童3D自然博物馆', category: '核心产品 / 在线体验', summary: '面向 3–10 岁儿童与陪伴者的自然观察网站，以 3D 模型、旁白与故事开启一场主动探索。', actionLabel: '打开自然博物馆' },
  { href: 'https://www.readcover.cn', style: { top: '128px', right: '24px' }, artClassName: 'dicon-art app-readcover', image: { src: '/readcover-icon.png', alt: 'ReadCover Logo' }, label: 'ReadCover', category: 'Web / 隐蔽阅读工具', summary: '把阅读伪装成一份随时可以收起的文档，支持本地阅读进度与离线使用。', actionLabel: '打开 ReadCover' },
  { win: 'win-tongliao', featured: true, style: { top: '232px', right: '24px' }, artClassName: 'dicon-art app-universe', image: { src: '/tongliao-universe-icon.png', alt: '通辽宇宙知识库 Logo' }, label: '通辽宇宙' },
  { win: 'win-design-skills', kind: 'design', style: { top: '336px', right: '24px' }, artClassName: 'dicon-art skill-library', label: '创作 Skills' },
  { href: '/products/devnook/', featured: true, style: { top: '24px', right: '208px' }, artClassName: 'dicon-art app-devnook', image: { src: '/devnook-icon.svg', alt: '' }, label: 'DevNook', category: 'macOS · 开发工具', summary: '找回本地代码项目，启动前后端服务，从占用的端口查到对应进程。', actionLabel: '查看 DevNook 与下载入口' },
];

export const workflowColumns = [
  { title: 'FIND THE PAIN', items: [['用户问题', '从真实生活里的重复麻烦出发，而不是先找一个热门赛道'], ['反向验证', '把产品功能翻译成用户听得懂、愿意搜索的问题'], ['小步试做', '先做能跑通的最小闭环，再根据反馈决定下一步']] },
  { title: 'BUILD & SHIP', items: [['独立开发', '用 AI 辅助完成产品定义、设计、编码与部署'], ['产品矩阵', 'iOS、网页、浏览器扩展和微信小程序并行实验'], ['内容记录', '把构建过程、取舍和失败变成可复用的公开案例']] },
  { title: 'DISTRIBUTE & LEARN', items: [['冷启动', '通过小红书、知乎、B站和公众号测试真实需求'], ['用户反馈', '观察使用、收集问题，再回到产品里修正假设'], ['持续迭代', 'build → document → distribute → feedback → rebuild']] },
];

// 每个作品按实际交付方式维护入口：网站、源码、商店与小程序码可以并存；未确认的地址不写入数据。
export const portfolioProducts = [
  { name: '儿童 3D 自然博物馆', directoryGroup: 'explore', category: 'Web · 亲子自然探索', description: '面向 3–10 岁儿童与陪伴者的自然观察网站：选一个主题，旋转观察 3D 模型，主动听旁白或读故事，发现细节后再与大人讨论。没有闯关、排行或强制学习路径。', status: '产品作品', cover: '/works/portfolio/nature-museum-cover.png', visualCaption: '旋转观察 · 主动聆听 · 一起发现', highlights: ['3D 主题与生命阶段', '主动旁白与自然故事', '观察问题与亲子讨论'], links: [{ type: 'website', href: 'https://naturemuseum.top' }] },
  { name: '读镜 / READFRAME', directoryGroup: 'creation', category: '桌面端 · 视频研究工作台', description: '把本地媒体或已授权的公开视频，转成可校对、可导出、可研究的结构化素材：覆盖转写、字幕翻译、配乐识别、内容研究与带时间证据的报告。产品已完成，暂未公开上线。', status: '已完成 · 暂未上线', cover: '/works/portfolio/readframe-cover.png', visualCaption: '转写 · 配乐 · 研究证据', highlights: ['本地 / 云端转写校对', '配乐识别与时间回查', '内容研究与多格式导出'] },
  { name: 'B站评论范围采集器', directoryGroup: 'creation', category: 'Chrome 扩展 · 评论研究', description: '在当前打开的 B站视频页，按数量或页数边界采集热门/最新评论，并可选择楼中楼；完整扫描数据仅保存在浏览器本地，再按研究规则筛选、离线搜索和导出 CSV。', status: '开源工具', cover: '/works/portfolio/comment-spider-cover.png', visualCaption: '有范围地取样 · 本地检索 · 导出线索', highlights: ['热门 / 最新与范围采集', '可选楼中楼与研究筛选', 'IndexedDB 本地检索与 CSV 导出'], links: [{ type: 'github', href: 'https://github.com/Acorn2/bilibili-comment-spider' }] },
  { name: '收链 / LinkBox', directoryGroup: 'tools', category: 'iOS · 本地链接收纳工具', description: '把网页收藏拆成“先保存、后整理”：从 Safari、Chrome 等分享面板一键收链，再用多标签、搜索、状态检测、重复识别和整理中心慢慢处理；敏感内容可在隐私模式下隐藏，数据默认保存在本机。', status: '已上架', cover: '/works/portfolio/linkbox-cover.png', visualCaption: '先收住 · 后整理 · 本地保存', highlights: ['分享面板一键收链', '多标签、检测与去重整理', '本机保存与隐私模式'], links: [{ type: 'store', href: 'https://apps.apple.com/cn/app/%E6%94%B6%E9%93%BE-%E7%BD%91%E5%9D%80%E6%94%B6%E7%BA%B3/id6770172058' }] },
  { name: '云锦人物志', directoryGroup: 'creation', category: 'Web · 小说衣着描写工作台', description: '上传 TXT 小说后，识别衣着、妆容、配饰与发型等原文片段，结合人物档案完成主语归因；经人工审核和智能抽取，沉淀为带原文证据、可筛选复核的结构化衣着数据。产品已完成，暂未公开上线。', status: '已完成 · 暂未上线', cover: '/works/portfolio/yunjin-cover.png', visualCaption: '原文识别 · 人物归因 · 衣着资产', highlights: ['TXT 小说与衣着片段识别', '人物档案、别名与主语审核', '结构化衣着字段与证据复核'], links: [{ type: 'article', href: 'https://zhuanlan.zhihu.com/p/2053590182176225236' }] },
  { name: 'ReadCover / 阅读掩护', directoryGroup: 'tools', category: 'Web/PWA · 隐蔽阅读工具', description: '为办公或公共环境设计的本地隐蔽阅读工具：支持 TXT/EPUB、阅读进度和离线 PWA；以 Word 风格界面、打字显文、失焦保护与老板键，让阅读能随时回到安全状态。', status: '产品作品', cover: '/works/portfolio/readcover-cover.png', visualCaption: '伪装阅读 · 失焦保护 · 一键切换', highlights: ['TXT / EPUB 与本地进度', 'Word 式伪装与打字显文', '失焦保护与老板键'], links: [{ type: 'website', href: 'https://www.readcover.cn' }] },
  { name: '通辽宇宙知识库', directoryGroup: 'explore', category: 'Web · 视频内容档案库', description: '把小约翰可汗视频中分散的国家、人物、历史、组织、梗、视频、配乐与观众热评重新串成可回查的内容档案；支持从地图、人物、语录或视频入口顺藤摸瓜，找到出处与关联线索。', status: '代表作品', cover: '/works/portfolio/tongliao-universe-cover.png', visualCaption: '一条线索 · 一卷档案 · 一路回查', highlights: ['地图 / 列表与关联探索', '人物档案、视频与配乐回查', '梗库、热评与反馈共建'], links: [{ type: 'website', href: 'https://www.tongliaouniverse.cn' }] },
  { name: '亲友记 / KinKeep', directoryGroup: 'explore', category: 'iOS · 本地关系提醒', description: '为少量重要的朋友、家人和其他关系留一个低压力提醒：以模糊时间标记联系状态，每次聚焦一位联系人；支持生日、联系历史和本地通知，所有数据默认留在本机，不读取通讯录或聊天内容。', status: '已上架', cover: '/works/portfolio/kinkeep-cover.png', visualCaption: '今天，只想起这一位', highlights: ['模糊联系时间与单人提醒', '生日、联系历史与本地通知', '本机保存 · 不读通讯录与聊天'], links: [{ type: 'store', href: 'https://apps.apple.com/us/app/kinkeep-contact-reminder/id6767982105' }] },
  { name: '组局记 / Better Gathering', directoryGroup: 'explore', category: '微信小程序 · 熟人聚会协作', description: '为熟人小群设计的轻协作与共同记忆工具：从发起聚会、提名投票、任务认领和共识封单，到现场照片视频策展、回忆归档与个人聚会洞察，完整留下每次相聚。', status: '产品作品', cover: '/works/portfolio/better-gathering-cover.png', visualCaption: '一起决定 · 一起留下', highlights: ['提名 · 投票 · 认领 · 封单', '现场上传与回忆录策展', '回忆墙、月报与聚会搭子'], qr: { src: '/better-gathering-qr.jpg', searchHint: '微信搜索「组局记」' } },
  { name: '宠物照护助手', directoryGroup: 'explore', category: '微信小程序 · 长期照护', description: '以宠物为中心的长期照护账本：记录饮食、健康、洗护、花费与成长日记，用关键待办和微信提醒避免遗漏，支持家人共同照护与趋势复盘；并规划宠物友好地点地图和生日邀请函等轻量服务。', status: '产品作品', cover: '/works/portfolio/pets-care-cover.png', visualCaption: '记录 · 提醒 · 一起照护', highlights: ['记录 · 提醒 · 趋势复盘', '多人共养与宠物小伙伴', '地点地图与生日邀请函（规划）'], qr: { src: '/pets-care-assistant-qr.jpg', searchHint: '微信扫码打开小程序' } },
  { name: 'TabNest', directoryGroup: 'tools', category: 'Chrome 扩展 · 浏览器工作台', description: '把 Chrome 新标签页变成本地优先的浏览器工作台：按域名或窗口管理正在打开的标签，将阶段书签、可重复启动的资料组合、长期常用入口和可恢复工作会话分层安放。', status: '已上架', cover: '/works/portfolio/tabnest-cover.png', visualCaption: '从当前标签，到可复用工作现场', highlights: ['标签按域名 / 窗口管理', '书签工作台与资料组合', '会话收纳恢复 · 全部本地保存'], links: [{ type: 'website', href: 'https://www.hreshhao.org/tabnest/' }, { type: 'store', href: 'https://chromewebstore.google.com/detail/tabnest/oghchmagammlcniikanbgcebphcdogjf' }, { type: 'github', href: 'https://github.com/Acorn2/tab-next' }] },
  { name: '云上花火 / 云烟花', directoryGroup: 'explore', category: 'Web · 互动烟花体验', description: '基于 Canvas 粒子引擎的线上烟花互动平台：可定制花型、颜色、大小与祝福文字，在城市地图中选择地点进入共享夜空，并通过热度和实时互动感受全国各地同时点亮的节日仪式感。', status: '产品作品', cover: '/works/portfolio/cloud-fireworks-cover.png', visualCaption: '点亮一座城，共享一片夜空', highlights: ['多花型粒子烟花与自定义祝福', '城市热度与共享夜空', '移动端适配与性能分级'], links: [{ type: 'website', href: 'https://www.yunyanhua.top' }] },
  {
    name: 'DevNook', directoryGroup: 'tools', category: '桌面端 · macOS 开发工具', status: '已发布',
    description: '在 Mac 上找到本地代码项目，用常用编辑器打开，或直接启动它的前后端服务。遇到端口被占用时，可以查到对应进程和项目目录，再打开日志排查。',
    cover: '/works/portfolio/devnook-cover.png', visualCaption: 'DevNook 的服务管理界面',
    highlights: ['扫描并导入本地项目', '启动服务与查看日志', '从端口查找进程和目录'],
    links: [
      { type: 'website', href: 'https://acorn2.github.io/devnook/' },
      { type: 'download', label: '下载 Mac 版', href: 'https://github.com/Acorn2/devnook/releases/latest' },
      { type: 'github', href: 'https://github.com/Acorn2/devnook' },
    ],
  },
  {
    name: 'FrameLoom', directoryGroup: 'creation', category: 'Coding Agent · 视频制作 Skill', status: '开源工具',
    creativeSkill: '把一份讲稿拆成分镜，在本机生成讲解视频，按时间码审片修改。',
    description: '把文章、讲稿或产品资料交给 Coding Agent，逐场整理讲稿与分镜，用 Remotion 在本机渲染视频。审片时可以标出时间码，先确认改动的镜头，再导出整片。',
    cover: '/works/portfolio/frame-loom-cover.png', visualCaption: 'FrameLoom 编辑讲解样片画面',
    highlights: ['从文稿拆出分镜', '按时间码审片和修改', '本地渲染并导出视频'],
    links: [
      { type: 'demo', label: '观看样片', href: 'https://acorn2.github.io/frame-loom/' },
      { type: 'github', href: 'https://github.com/Acorn2/frame-loom' },
    ],
  },
  {
    name: 'Travel Planning', directoryGroup: 'explore', category: 'Codex 插件 · 旅行规划', status: '公开二次开发',
    description: '输入出发地、日期和同行偏好，先比较路线，再把交通、每日安排和资料来源整理成可分享、可打印的旅行手账。Hresh赫什基于 mater1996/travel-planning 持续开发，宜昌五日自驾手账可直接翻阅。',
    cover: '/works/portfolio/travel-planning-cover.png', visualCaption: '宜昌峡江慢游 · 武汉纯电自驾五日手账',
    highlights: ['比较旅行路线', '逐日查看安排与来源', '分享或打印行程手账'],
    links: [
      { type: 'demo', label: '翻阅宜昌手账', href: 'https://merry-sunshine-eaa71d.netlify.app/trips/yichang-2026-10-15/' },
      { type: 'github', href: 'https://github.com/Acorn2/travel-planning' },
      { type: 'upstream', label: '查看上游项目', href: 'https://github.com/mater1996/travel-planning' },
    ],
  },
  {
    name: '今日头条发稿工作台', directoryGroup: 'creation', category: '创作 Skill · 今日头条存稿', status: '公开二次开发',
    creativeSkill: '把 Markdown 图文稿存到指定头条号的草稿箱，再重开核对正文、配图和封面。',
    description: '在 Mac 上预览 Markdown 图文稿，选定头条号后存入草稿箱，再打开草稿核对正文、配图和封面。写作工具也能通过 CLI 交稿，按任务编号回查状态。本版本基于 mf-yang/toutiao-ops 开发。',
    cover: '/works/portfolio/toutiao-ops-cover.png', visualCaption: '从 Markdown 预览到草稿回查',
    highlights: ['本地校验与排版预览', '向指定账号存草稿', '重开草稿核对图文与封面'],
    links: [
      { type: 'github', href: 'https://github.com/Acorn2/toutiao-ops' },
      { type: 'article', label: '查看本地预览说明', href: 'https://github.com/Acorn2/toutiao-ops/blob/main/docs/ARTICLE_PUBLISHER_V1.md' },
      { type: 'upstream', label: '查看上游项目', href: 'https://github.com/mf-yang/toutiao-ops' },
    ],
  },
  {
    name: '中文母语编辑器', directoryGroup: 'creation', category: '创作 Skill · 中文编辑', status: '公开 Skill',
    creativeSkill: '按旁白、文章或技术文档的用途改稿，保留原稿事实、观点和说话方式。',
    description: '把已有中文稿件和用途交给 Codex，按旁白、公众号文章、小红书正文或技术文档的文体编辑。它会处理翻译腔、重复和生硬衔接，改完再对照原稿，保留事实、观点和限定条件。',
    cover: '/works/portfolio/chinese-native-editor-cover.png', visualCaption: '仓库里的旁白改稿前后对照',
    highlights: ['按稿件用途选择文体', '提供诊断、改稿或复核', '核对事实、观点和限定条件'],
    links: [
      { type: 'github', href: 'https://github.com/Acorn2/chinese-native-editor' },
      { type: 'demo', label: '查看改稿对照', href: 'https://github.com/Acorn2/chinese-native-editor/blob/main/examples/before-after.md' },
    ],
  },
  {
    name: '小红书与抖音图文封面', directoryGroup: 'creation', category: '创作 Skill · 封面与正文图', status: '公开二次开发',
    creativeSkill: '为小红书和抖音图文分别设计封面，也能把正文拆成清单、步骤或图解。',
    description: '把教程、测评或经验稿拆成封面和正文图，按小红书或抖音图文分别设计。可以只做封面，也可以按步骤、清单或图解制作整组正文图。本版本基于 panggungunvibe/atutun-xhs-cover 扩展。',
    cover: '/works/portfolio/xhs-cover-cover.png', visualCaption: 'Hresh 封面效果参考与正文图样张',
    highlights: ['按两平台分别设计封面', '为正文独立选择风格与版式', '查看八种正文风格样张'],
    links: [
      { type: 'github', href: 'https://github.com/Acorn2/xhs-cover' },
      { type: 'demo', label: '查看正文样张', href: 'https://github.com/Acorn2/xhs-cover/tree/main/examples/body-styles-set-01' },
      { type: 'upstream', label: '查看上游项目', href: 'https://github.com/panggungunvibe/atutun-xhs-cover' },
    ],
  },
];

// 一颗金星对应一份作品档案，数量随产品列表自动同步。
export const wallpaperEntryStars = createEntryStars(portfolioProducts.length, 0x60D5A7, wallpaperStars);
