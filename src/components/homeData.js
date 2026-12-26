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
  { win: 'win-sayhi', kind: 'about', artClassName: 'dicon-art profile-card', label: '关于 Hresh' },
  { href: 'https://www.zhihu.com/people/hao-an-kang', kind: 'zhihu', artClassName: 'dicon-art platform platform-zhihu', label: '知乎主页', category: '公开写作 / 知乎', summary: '记录独立开发、产品冷启动和用 AI 做产品的真实过程。', actionLabel: '打开知乎主页' },
  { win: 'win-design-skill', kind: 'works', artClassName: 'dicon-art archive-index', label: '作品索引' },
  { win: 'win-website-history', kind: 'log', artClassName: 'dicon-art build-log', label: '构建日志' },
  { href: 'https://space.bilibili.com/58333954', kind: 'bilibili', artClassName: 'dicon-art platform platform-bilibili', label: 'B站主页', category: '二创视频 / 通辽宇宙 / 小约翰可汗', summary: '目前主要围绕小约翰可汗制作二创内容：从视频里的国家、人物、历史与梗出发，做资料回查、脉络梳理和可继续探索的内容。也把这些线索延展为通辽宇宙知识库，方便从一个人物、一段历史或一句梗，回到对应的视频出处。', actionLabel: '打开 B 站主页' },
  { href: 'https://juejin.cn/user/2664871918047063', kind: 'juejin', artClassName: 'dicon-art platform platform-juejin', label: '掘金技术博客', category: '2019—至今 / 技术写作 / AI 实操', summary: '从 2019 年开始在网上写技术博客，累计写下数百篇。早期主要记录 Java、后端与工程实践；AI 到来后，写作重心转向 AI 实操：用 AI 做产品、设计、开发和上线，也复盘真实项目里的取舍与踩坑。', actionLabel: '打开掘金主页' },
  { href: 'https://naturemuseum.top', featured: true, artClassName: 'dicon-art app-nature', image: { src: '/nature-museum-icon.png', alt: '儿童3D自然博物馆 Logo' }, label: '儿童3D自然博物馆', category: '核心产品 / 在线体验', summary: '面向 3–10 岁儿童与陪伴者的自然观察网站，以 3D 模型、旁白与故事开启一场主动探索。', actionLabel: '打开自然博物馆' },
  { href: 'https://www.readcover.cn', artClassName: 'dicon-art app-readcover', image: { src: '/readcover-icon.png', alt: 'ReadCover Logo' }, label: 'ReadCover', category: 'Web / 隐蔽阅读工具', summary: '把阅读伪装成一份随时可以收起的文档，支持本地阅读进度与离线使用。', actionLabel: '打开 ReadCover' },
  { win: 'win-tongliao', featured: true, artClassName: 'dicon-art app-universe', image: { src: '/tongliao-universe-icon.png', alt: '通辽宇宙知识库 Logo' }, label: '通辽宇宙' },
  { win: 'win-design-skills', kind: 'design', artClassName: 'dicon-art skill-library', label: '创作 Skills' },
  { href: '/products/devnook/', featured: true, artClassName: 'dicon-art app-devnook', image: { src: '/devnook-icon.svg', alt: '' }, label: 'DevNook', category: 'macOS · 开发工具', summary: '找回本地代码项目，启动前后端服务，从占用的端口查到对应进程。', actionLabel: '查看 DevNook 与下载入口' },
];

export const workflowColumns = [
  { title: 'FIND THE PAIN', items: [['用户问题', '从真实生活里的重复麻烦出发，而不是先找一个热门赛道'], ['反向验证', '把产品功能翻译成用户听得懂、愿意搜索的问题'], ['小步试做', '先做能跑通的最小闭环，再根据反馈决定下一步']] },
  { title: 'BUILD & SHIP', items: [['独立开发', '用 AI 辅助完成产品定义、设计、编码与部署'], ['产品矩阵', 'iOS、网页、浏览器扩展和微信小程序并行实验'], ['内容记录', '把构建过程、取舍和失败变成可复用的公开案例']] },
  { title: 'DISTRIBUTE & LEARN', items: [['冷启动', '通过小红书、知乎、B站和公众号测试真实需求'], ['用户反馈', '观察使用、收集问题，再回到产品里修正假设'], ['持续迭代', 'build → document → distribute → feedback → rebuild']] },
];

// 每个作品按实际交付方式维护入口：网站、源码、商店与小程序码可以并存；未确认的地址不写入数据。
export const portfolioProducts = [
  {
    name: '羊毛线报站', directoryGroup: 'explore', category: 'Web / 小程序 · 银行优惠与吃喝联名', status: '已上线',
    description: '汇总全国及港澳银行的微信立减金、信用卡返现、云闪付满减与 63+ 连锁茶饮咖啡联名福利，配套网站与微信小程序均已上线，出门前随手查一查省点钱。',
    cover: '/works/covers/bank-radar.jpg', pitch: '出门前，先查查银行立减金和茶饮联名。', visualCaption: '银行立减金 · 信用卡返现 · 茶饮联名',
    links: [{ type: 'website', href: 'https://bank.readcover.cn' }],
  },
  {
    name: '亲子活动雷达', directoryGroup: 'explore', category: 'Web / 小程序 · 6 城遛娃雷达', status: '已上线',
    description: '整理北京、上海、深圳、成都、杭州、广州 6 城官方场馆与官微亲子活动，网站与微信小程序均已上线，帮家长周末少翻半小时群聊。',
    cover: '/works/covers/city-fun-radar.jpg', pitch: '周末带孩子去哪儿？翻翻 6 城的场馆活动。', visualCaption: '6 城周末亲子活动',
    links: [{ type: 'website', href: 'https://city.readcover.cn' }],
  },
  {
    name: '十堰家长手册', directoryGroup: 'cases', category: 'Web H5 · 本地家长资讯与海报', status: '已上线 · 实战案例',
    description: '起初帮托管班阿姨用 AI 做每日餐食海报，后来索性搭了一套自动整理本地资讯与一键出图的轻量工具。',
    cover: '/works/covers/shiyan-parents.jpg', pitch: '从帮托管班阿姨做餐食海报，到整理本地资讯。', visualCaption: '本地家长资讯与海报',
    links: [{ type: 'website', href: 'https://shiyan.readcover.cn' }],
  },
  {
    name: 'AI 自动内容流水线', directoryGroup: 'cases', category: '自动化工作流 · 采集与审校', status: '每日实跑 · 系统案例',
    description: '串联官方信源采集、原文证据留存、AI 审校写稿与草稿箱存稿，每天在「办事有谱」「家庭避坑笔记」与「信源台」实跑验证。',
    cover: '/works/covers/content-pipeline.jpg', pitch: '从官方信源到草稿箱，每天跑一遍采集与审校。', visualCaption: '采集 · 存证 · 审校 · 存稿',
  },
  {
    name: '听好停车', directoryGroup: 'detours', category: '微信小程序 · 停车计时提醒', status: '已下架 · 止损复盘',
    description: '花了一周赶着上线，发帖后才发现支付宝早就自带停车计时提醒。几乎没人用，我主动下架了小程序。下次开工前，先查查现成方案。',
    cover: '/works/covers/tinghao-parking.jpg', pitch: '做了一周，发帖才知道支付宝早就有了。', visualCaption: '动手之前，先查现成方案',
  },
  { name: '儿童 3D 自然博物馆', directoryGroup: 'explore', category: 'Web · 亲子自然探索', description: '面向 3–10 岁儿童与陪伴者的自然观察网站：选一个主题，旋转观察 3D 模型，主动听旁白或读故事，发现细节后再与大人讨论。没有闯关、排行或强制学习路径。', status: '产品作品', cover: '/works/covers/nature-museum.jpg', pitch: '和孩子转一转蝴蝶，看看翅膀背面的花纹。', visualCaption: '旋转观察 · 主动聆听 · 一起发现', highlights: ['3D 主题与生命阶段', '主动旁白与自然故事', '观察问题与亲子讨论'], links: [{ type: 'website', href: 'https://naturemuseum.top' }] },
  { name: '读镜 / READFRAME', directoryGroup: 'creation', category: '桌面端 · 视频研究工作台', description: '把本地媒体或已授权的公开视频，转成可校对、可导出、可研究的结构化素材：覆盖转写、字幕翻译、配乐识别、内容研究与带时间证据的报告。产品已完成，暂未公开上线。', status: '已完成 · 暂未上线', cover: '/works/covers/readframe.jpg', pitch: '从转写稿跳回视频，核对那句话的出处。', visualCaption: '转写 · 配乐 · 研究证据', highlights: ['本地 / 云端转写校对', '配乐识别与时间回查', '内容研究与多格式导出'] },
  { name: 'B站评论范围采集器', directoryGroup: 'creation', category: 'Chrome 扩展 · 评论研究', description: '在当前打开的 B站视频页，按数量或页数边界采集热门/最新评论，并可选择楼中楼；完整扫描数据仅保存在浏览器本地，再按研究规则筛选、离线搜索和导出 CSV。', status: '开源工具', cover: '/works/covers/comment-spider.jpg', pitch: '把 B 站评论存到本地，随时搜回那条线索。', visualCaption: '有范围地取样 · 本地检索 · 导出线索', highlights: ['热门 / 最新与范围采集', '可选楼中楼与研究筛选', 'IndexedDB 本地检索与 CSV 导出'], links: [{ type: 'github', href: 'https://github.com/Acorn2/bilibili-comment-spider' }] },
  { name: '收链 / LinkBox', directoryGroup: 'tools', category: 'iOS · 本地链接收纳工具', description: '把网页收藏拆成“先保存、后整理”：从 Safari、Chrome 等分享面板一键收链，再用多标签、搜索、状态检测、重复识别和整理中心慢慢处理；敏感内容可在隐私模式下隐藏，数据默认保存在本机。', status: '已上架', cover: '/works/covers/linkbox.jpg', pitch: '网页来不及整理？先一键存进手机。', visualCaption: '先收住 · 后整理 · 本地保存', highlights: ['分享面板一键收链', '多标签、检测与去重整理', '本机保存与隐私模式'], links: [{ type: 'store', href: 'https://apps.apple.com/cn/app/%E6%94%B6%E9%93%BE-%E7%BD%91%E5%9D%80%E6%94%B6%E7%BA%B3/id6770172058' }] },
  {
    name: '云锦人物志', directoryGroup: 'detours', category: 'Web · 小说衣着描写工作台', status: '已止损 · 复盘案例',
    description: '我用一部 70 万字的长篇小说跑通了实测，能从原文里找出人物的衣着、妆容和配饰。但愿意用的人不多，成本又高，我决定停下来，留作一次试错记录。',
    cover: '/works/covers/yunjin.jpg', pitch: '70 万字的小说跑通了，使用意愿和成本却没过关。', visualCaption: '技术跑通之后，再看需求与成本',
    highlights: ['TXT 小说与衣着片段识别', '人物档案、别名与主语审核', '结构化衣着字段与证据复核'],
    links: [{ type: 'article', href: 'https://zhuanlan.zhihu.com/p/2053590182176225236' }],
  },
  { name: 'ReadCover / 阅读掩护', directoryGroup: 'tools', category: 'Web/PWA · 隐蔽阅读工具', description: '为办公或公共环境设计的本地隐蔽阅读工具：支持 TXT/EPUB、阅读进度和离线 PWA；以 Word 风格界面、打字显文、失焦保护与老板键，让阅读能随时回到安全状态。', status: '产品作品', cover: '/works/covers/readcover.jpg', pitch: '在文档里读小说，一键收起阅读页。', visualCaption: '伪装阅读 · 失焦保护 · 一键切换', highlights: ['TXT / EPUB 与本地进度', 'Word 式伪装与打字显文', '失焦保护与老板键'], links: [{ type: 'website', href: 'https://www.readcover.cn' }] },
  { name: '通辽宇宙知识库', directoryGroup: 'explore', category: 'Web · 视频内容档案库', description: '把小约翰可汗视频中分散的国家、人物、历史、组织、梗、视频、配乐与观众热评重新串成可回查的内容档案；支持从地图、人物、语录或视频入口顺藤摸瓜，找到出处与关联线索。', status: '代表作品', cover: '/works/covers/tongliao-universe.jpg', pitch: '只记得一句梗，也能找回那期视频。', visualCaption: '一条线索 · 一卷档案 · 一路回查', highlights: ['地图 / 列表与关联探索', '人物档案、视频与配乐回查', '梗库、热评与反馈共建'], links: [{ type: 'website', href: 'https://www.tongliaouniverse.cn' }] },
  { name: '亲友记 / KinKeep', directoryGroup: 'explore', category: 'iOS · 本地关系提醒', description: '为少量重要的朋友、家人和其他关系留一个低压力提醒：以模糊时间标记联系状态，每次聚焦一位联系人；支持生日、联系历史和本地通知，所有数据默认留在本机，不读取通讯录或聊天内容。', status: '已上架', cover: '/works/covers/kinkeep.jpg', pitch: '忙起来忘了联系？看看今天可以问候谁。', visualCaption: '今天，只想起这一位', highlights: ['模糊联系时间与单人提醒', '生日、联系历史与本地通知', '本机保存 · 不读通讯录与聊天'], links: [{ type: 'store', href: 'https://apps.apple.com/us/app/kinkeep-contact-reminder/id6767982105' }] },
  { name: '聚会约朋友报名', directoryGroup: 'explore', category: '微信小程序 · 熟人聚会约时间', description: '为熟人小群设计的轻协作聚会小程序：聚焦多人约时间投票、限额报名与候补递补、游客免登录快速 AA 算账，并把每次聚餐、桌游、露营的照片收进回忆相册。', status: '产品作品', cover: '/works/covers/better-gathering.jpg', pitch: '聚会约时间、报名和 AA 算账，一个小程序搞定。', visualCaption: '约时间 · 报名候补 · AA 算账', highlights: ['多人约时间与报名候补', '免登录快速 AA 算账', '聚会回忆相册归档'], qr: { src: '/better-gathering-qr.jpg', searchHint: '微信搜索「聚会约朋友报名」' } },
  { name: '宠物照护助手', directoryGroup: 'explore', category: '微信小程序 · 养宠照护账本', description: '全免费的手账风养宠照护小程序：记录猫狗驱虫、疫苗与日常照护并微信周期提醒，支持体重曲线、月度日均花费、过敏史、主粮配料对比、就医速览卡与成长日记。', status: '产品作品', cover: '/works/covers/pets-care.jpg', pitch: '驱虫疫苗提醒、花费记录与主粮配料对比，全免费。', visualCaption: '驱虫提醒 · 体重花费 · 主粮对比', highlights: ['驱虫疫苗与微信周期提醒', '体重曲线与月度花费统计', '主粮配料对比与成长日记'], qr: { src: '/pets-care-assistant-qr.jpg', searchHint: '微信扫码打开小程序' } },
  { name: 'TabNest', directoryGroup: 'tools', category: 'Chrome 扩展 · 浏览器工作台', description: '把 Chrome 新标签页变成本地优先的浏览器工作台：按域名或窗口管理正在打开的标签，将阶段书签、可重复启动的资料组合、长期常用入口和可恢复工作会话分层安放。', status: '已上架', cover: '/works/covers/tabnest.jpg', pitch: '收好一桌标签页，下次接着看。', visualCaption: '从当前标签，到可复用工作现场', highlights: ['标签按域名 / 窗口管理', '书签工作台与资料组合', '会话收纳恢复 · 全部本地保存'], links: [{ type: 'website', href: 'https://www.hreshhao.org/tabnest/' }, { type: 'store', href: 'https://chromewebstore.google.com/detail/tabnest/oghchmagammlcniikanbgcebphcdogjf' }, { type: 'github', href: 'https://github.com/Acorn2/tab-next' }] },
  { name: '云上花火 / 云烟花', directoryGroup: 'explore', category: 'Web · 互动烟花体验', description: '基于 Canvas 粒子引擎的线上烟花互动平台：可定制花型、颜色、大小与祝福文字，在城市地图中选择地点进入共享夜空，并通过热度和实时互动感受全国各地同时点亮的节日仪式感。', status: '产品作品', cover: '/works/covers/cloud-fireworks.jpg', pitch: '隔得再远，也能在同一座城放烟花。', visualCaption: '点亮一座城，共享一片夜空', highlights: ['多花型粒子烟花与自定义祝福', '城市热度与共享夜空', '移动端适配与性能分级'], links: [{ type: 'website', href: 'https://www.yunyanhua.top' }] },
  {
    name: 'DevNook', directoryGroup: 'tools', category: '桌面端 · macOS 开发工具', status: '已发布',
    description: '在 Mac 菜单栏统一管理本地代码项目：按最近使用排序、一键启停前后端服务、遇端口占用时秒查对应进程与日志，并支持 ⌘K 直达项目仓库与部署主页。',
    cover: '/works/covers/devnook.jpg', pitch: '端口被占了？顺着端口找到对应的项目。', visualCaption: '启动本地服务，追查端口占用',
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
    cover: '/works/covers/frame-loom.jpg', pitch: '把讲稿拆成分镜，按时间码修改视频。', visualCaption: '把讲稿拆成分镜，按时间码修改',
    highlights: ['从文稿拆出分镜', '按时间码审片和修改', '本地渲染并导出视频'],
    links: [
      { type: 'demo', label: '观看样片', href: 'https://acorn2.github.io/frame-loom/' },
      { type: 'github', href: 'https://github.com/Acorn2/frame-loom' },
    ],
  },
  {
    name: 'Travel Planning', directoryGroup: 'explore', category: 'Codex 插件 · 旅行规划', status: '公开二次开发',
    description: '输入出发地、日期和同行偏好，先比较路线，再把交通、每日安排和资料来源整理成可分享、可打印的旅行手账。Hresh赫什基于 mater1996/travel-planning 持续开发，宜昌五日自驾手账可直接翻阅。',
    cover: '/works/covers/travel-planning.jpg', pitch: '把散落的路线和日程装进一本旅行手账。', visualCaption: '从路线比较到逐日旅行手账',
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
    cover: '/works/covers/toutiao-ops.jpg', pitch: '把图文存进头条草稿箱，再核对一次排版。', visualCaption: '预览图文，存入草稿箱后再核对',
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
    cover: '/works/covers/chinese-native-editor.jpg', pitch: '改掉翻译腔，保留你自己的说话方式。', visualCaption: '调整中文表达，复核原意和事实',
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
    cover: '/works/covers/xhs-cover.jpg', pitch: '同一篇稿子，分别做小红书和抖音封面。', visualCaption: '为不同平台设计封面和正文配图',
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
