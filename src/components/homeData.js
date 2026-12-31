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
  { href: 'https://naturemuseum.top', featured: true, artClassName: 'dicon-art app-nature', image: { src: '/nature-museum-icon.png', alt: '儿童3D自然博物馆 Logo' }, label: '儿童3D自然博物馆', category: '核心产品 / 在线体验', summary: '陪 2–10 岁孩子转动 3D 模型，数数三角龙的角，看看蝴蝶翅膀背面的花纹。', actionLabel: '打开自然博物馆' },
  { href: 'https://www.readcover.cn', artClassName: 'dicon-art app-readcover', image: { src: '/readcover-icon.png', alt: 'ReadCover Logo' }, label: '伪装阅读器 / ReadCover', category: 'Web / 隐蔽阅读工具', summary: '把阅读伪装成一份随时可以收起的文档，支持本地阅读进度与离线使用。', actionLabel: '打开伪装阅读器' },
  { win: 'win-tongliao', featured: true, artClassName: 'dicon-art app-universe', image: { src: '/tongliao-universe-icon.png', alt: '通辽宇宙知识库 Logo' }, label: '通辽宇宙' },
  { win: 'win-design-skills', kind: 'design', artClassName: 'dicon-art skill-library', label: '创作 Skills' },
  { href: '/products/devnook/', featured: true, artClassName: 'dicon-art app-devnook', image: { src: '/devnook-icon.svg', alt: '' }, label: '本地开发助手 / DevNook', category: 'macOS · 开发工具', summary: '找回本地代码项目，启动前后端服务，从占用的端口查到对应进程。', actionLabel: '查看 DevNook 与下载入口' },
];

export const workflowColumns = [
  { title: 'FIND THE PAIN', items: [['用户问题', '从真实生活里的重复麻烦出发，而不是先找一个热门赛道'], ['反向验证', '把产品功能翻译成用户听得懂、愿意搜索的问题'], ['小步试做', '先做能跑通的最小闭环，再根据反馈决定下一步']] },
  { title: 'BUILD & SHIP', items: [['独立开发', '用 AI 辅助完成产品定义、设计、编码与部署'], ['产品矩阵', 'iOS、网页、浏览器扩展和微信小程序并行实验'], ['内容记录', '把构建过程、取舍和失败变成可复用的公开案例']] },
  { title: 'DISTRIBUTE & LEARN', items: [['冷启动', '通过小红书、知乎、B站和公众号测试真实需求'], ['用户反馈', '观察使用、收集问题，再回到产品里修正假设'], ['持续迭代', 'build → document → distribute → feedback → rebuild']] },
];

// 每个作品按实际交付方式维护入口：网站、源码、商店与小程序码可以并存；未确认的地址不写入数据。
export const portfolioProducts = [
  {
    name: '羊毛线报站', directoryGroup: 'explore', category: '网站 / 微信小程序', status: '已上线',
    description: '买咖啡前，选一下手里的银行卡和付款方式，看看有没有立减。点开优惠就能核对满多少钱能减、哪些地区能用、需不需要先领券。',
    pitch: '用哪张卡付款更省？查满减、返现和领券条件。',
    note: [ '参与方式', '按活动指引去银行或支付平台参加，优惠和剩余名额以官方说明为准。' ],
    cover: '/works/covers/bank-radar.jpg',
    visualCaption: '银行立减金 · 信用卡返现 · 茶饮联名',
    highlights: [ '选银行和支付方式，筛出相关优惠', '核对卡种、消费门槛和参与次数', '查看官方说明和参与步骤' ],
    links: [ { type: 'website', label: '查消费优惠', href: 'https://bank.siftday.cn/' } ],
    qr: { name: '羊毛线报站', src: '/bank-radar-qr.jpg' },
    screenCaption: '优惠列表和参与条件示例，活动以官方说明为准。',
    screens: [
      [ '/works/screens/bank-mini.webp', '按银行、地区和消费场景找优惠，图中活动仅作示例', 804, 1748 ],
      [ '/works/screens/bank-detail.webp', '活动示例，先看卡种和期限，再看怎么参加', 804, 1748 ],
      [ '/works/screens/bank-radar.webp', '按银行和消费场景查优惠，图中活动仅作示例', 1440, 900 ],
    ],
  },
  {
    name: '亲子活动雷达', directoryGroup: 'explore', category: '网站 / 微信小程序', status: '已上线',
    description: '选好城市和孩子年龄，看看本周末有哪些免费活动。下雨天可以只看室内场次，点开就能查时间、地点和报名方式。',
    pitch: '周末带孩子去哪儿？按城市、年龄和费用找活动。',
    note: [ '覆盖城市', '北京、上海、广州、深圳、杭州、成都。按主办方的说明报名。' ],
    cover: '/works/covers/city-fun-radar.jpg',
    visualCaption: '6 城周末亲子活动',
    highlights: [ '选择城市，查看周末场次', '按年龄、费用或室内外筛选', '核对报名时间，按主办方指引预约' ],
    links: [
      { type: 'website', label: '看本周末活动', href: 'https://city.siftday.cn/topics/weekend.html' },
      { type: 'website', label: '全部活动', href: 'https://city.siftday.cn/' },
    ],
    qr: { name: '亲子活动雷达', src: '/city-fun-radar-qr.jpg' },
    screenCaption: '以上海的图书馆活动为例，查看适合年龄、地点和报名指引。',
    screens: [
      [ '/works/screens/city-fun-detail.webp', '活动示例，先看孩子年龄是否合适，再查地点和报名方式', 804, 1748 ],
      [ '/works/screens/city-fun-mini.webp', '上海亲子活动示例，按日期查看场次', 804, 1748 ],
      [ '/works/screens/city-fun-radar.webp', '筛选本周末的活动，查看年龄和报名要求。图中排期仅作示例', 1440, 900 ],
    ],
  },
  {
    name: '十堰家长手册', directoryGroup: 'cases', category: '本地资讯网站', status: '已上线',
    description: '要把学校通知发到家长群？打开「今日分享」，选一条消息，保存海报、复制配套文案就能发。家长也可以按学段查本地资讯。',
    pitch: '查十堰教育消息，把重点做成家长群海报。',
    note: [ '怎么来的', '最初我帮托管班阿姨做每日餐食海报，后来把查资料和准备家长群分享的步骤也做进了网站。' ],
    cover: '/works/covers/shiyan-parents.jpg',
    visualCaption: '本地家长资讯与海报',
    highlights: [ '按主题选文章，查看内容和出处', '打开「今日分享」，挑一张海报', '保存图片，复制配套文案和文章链接' ],
    links: [
      { type: 'website', label: '挑一张分享海报', href: 'https://shiyan.readcover.cn/share' },
      { type: 'website', label: '看家长手册', href: 'https://shiyan.readcover.cn/' },
    ],
    screens: [
      [ '/works/screens/shiyan-card.webp', '单条消息海报示例，列出适合的学段和消息来源', 850, 1128 ],
      [ '/works/screens/shiyan-week.webp', '一周消息合成一张海报，方便转发给家长', 850, 1203 ],
      [ '/works/screens/shiyan.webp', '按学段查十堰本地资讯，图中内容仅作示例', 1440, 900 ],
    ],
  },
  {
    name: 'AI 自动内容流水线', directoryOnly: true, directoryGroup: 'cases', category: '写稿流程案例', status: '自用案例',
    description: '读完一份报名通知，家长最关心谁能报、什么时候截止、去哪儿办。我用这套流程把答案写进短稿，每一条都能回到原文核对。',
    pitch: '把一份通知整理成家长看得懂、能查原文的短稿。',
    note: [ '自用案例', '下面用虚构的活动通知演示写稿过程。没有在线代写服务。' ],
    steps: [
      ['原文示例', '本次自然课面向一至三年级学生，报名截至周五 18 时，请通过场馆公众号预约。'],
      ['提取要点', '对象是一至三年级学生。周五 18 时是报名截止时间，活动时间还要另查。'],
      ['草稿示例', '一至三年级的孩子可以报自然课了。请在周五下午 6 点前，打开场馆公众号预约。'],
    ],
    related: { label: '查看发稿工作台', href: '/products/toutiao-ops/' },
    noteBeforeAccess: true,
    cover: '/works/covers/content-pipeline.jpg',
    visualCaption: '从报名通知到家长群短稿',
  },
  {
    name: '儿童 3D 自然博物馆', directoryGroup: 'explore', category: '在线博物馆', status: '产品作品',
    description: '蝴蝶的翅膀看起来只有两片？打开网页，用手指拖动模型，看看前翅和后翅怎样叠在一起。还可以切换到毛毛虫阶段，听听讲解。',
    pitch: '转动蝴蝶模型，和孩子一起数数它有几片翅膀。',
    note: [ '免费体验', '三角龙、剑龙等展品可免费观察，部分展品需要家庭会员。' ],
    noteBeforeAccess: true,
    cover: '/works/covers/nature-museum.jpg',
    visualCaption: '旋转观察 · 主动聆听 · 一起发现',
    highlights: [ '挑一件孩子好奇的展品', '转动模型，看清侧面和背面', '听旁白，和孩子聊聊发现了什么' ],
    links: [ { type: 'website', label: '进入博物馆', href: 'https://naturemuseum.top/' } ],
    screens: [
      [ '/works/screens/museum-butterfly.webp', '拖动成蝶模型，看看前翅和后翅叠在哪里。', 820, 1680 ],
      [ '/works/screens/museum-larva.webp', '切换到「幼虫」，找找毛毛虫的胸足。', 820, 1680 ],
      [ '/works/screens/museum-triceratops.webp', '还可以转动三角龙，看看角和颈盾的位置。', 820, 1680 ],
      [ '/works/screens/museum-wings.webp', '拖动蝴蝶，找出前翅和后翅。下方可以切换生命阶段。', 1440, 900 ],
    ],
  },
  {
    name: '读镜 / READFRAME', directoryOnly: true, directoryGroup: 'creation', category: '桌面应用', status: '已完成 · 暂未上线',
    description: '想找采访里的一句原话？导入音频或视频，在转好的文字稿里搜关键词。点中那句话就能回听，改好错字后可以导出文稿或字幕。',
    pitch: '在文字稿里找一句话，点一下就能回听原声。',
    note: [ '使用范围', '目前仅供自用，暂未开放下载。' ],
    cover: '/works/covers/readframe.jpg',
    visualCaption: '点一句话，回到那几秒',
    highlights: [ '导入本地音视频', '搜索一句话，跳到对应时间回听', '改好错字，导出文字稿或字幕' ],
    screens: [
      [ '/works/screens/readframe-review.webp', '读镜校对界面，使用博物馆样片和示例文稿演示分段回听。', 1320, 820 ],
    ],
  },
  {
    name: 'B站评论范围采集器', directoryOnly: true, directoryGroup: 'creation', category: 'Chrome 扩展', status: '自用 · 未公开',
    description: '记得有人在视频评论里补过出处，却翻不到了？先保存选定范围的热门或最新评论，以后可以在本地反复搜关键词，把命中的评论导出成表格。',
    pitch: '在保存的 B 站评论里搜出处、找纠错。',
    note: [ '使用范围', '目前仅供自用，未开放安装。评论只是查找线索的起点，引用前还要核对原始资料。' ],
    cover: '/works/covers/comment-spider.jpg',
    visualCaption: '查评论里的出处和纠错',
    highlights: [ '选好要保存的评论范围', '按关键词查找线索', '导出命中结果，再核对原始出处' ],
    screens: [
      [ '/works/screens/spider-search.webp', '扩展测试页，搜索「出处」找到两条示例评论，可单独导出。', 850, 977 ],
      [ '/works/screens/spider.webp', '测试视频页上的评论范围选择面板', 1260, 1050 ],
    ],
  },
  {
    name: '收链 / LinkBox', directoryGroup: 'tools', category: 'iPhone 应用', status: '已上架',
    description: '看到想留的文章，在 Safari 或 Chrome 点「分享」，选「收链」再点「保存」。网址会自动带过来，标题和标签都可以晚点再补。聊天里收到的链接可以复制后粘贴，浏览器里的旧书签也能批量导入。',
    pitch: '从浏览器分享收藏，聊天里的链接也能粘贴保存。',
    note: [ '使用条件', '链接默认保存在本机。免费下载，部分功能需在 App 内购买。能否下载取决于你的 App Store 账号所在地区。' ],
    screenCaption: '浏览器里可以直接分享给「收链」。首次打开收链，也可以点「粘贴网址」或「导入浏览器书签」。',
    noteBeforeAccess: true,
    cover: '/works/covers/linkbox.jpg',
    visualCaption: '分享网页 · 粘贴网址 · 导入书签',
    highlights: [ '正在看网页？点「分享」→「收链」→「保存」。', '已经复制了链接？在收链首页点加号，选「粘贴」后保存。', '想一次搬过来？从浏览器导出书签，再用收链导入 HTML 文件。' ],
    links: [ { type: 'store', label: '在美区 App Store 查看', href: 'https://apps.apple.com/us/app/linkbox-bookmark-manager/id6770172058' } ],
    screens: [
      [ '/works/screens/linkbox-share-guide.webp', '收链应用内的收藏指南，演示在浏览器点分享、选择收链并确认保存', 804, 1748 ],
      [ '/works/screens/linkbox-quick-save.webp', '首次打开收链时的「粘贴网址」和「导入浏览器书签」入口', 804, 1748 ],
    ],
  },
  {
    name: '伪装阅读器 / ReadCover', directoryGroup: 'tools', category: '网页阅读器', status: '产品作品',
    description: '在电脑浏览器里打开示例，按空格就能在 Word 界面里往下读。也可以换成代码分屏，或导入自己的 TXT、EPUB 电子书。',
    pitch: '在文档界面读小说，按空格往下看，随时收起。',
    note: [ '阅读进度', '可免费阅读自己的电子书，切换时用快捷键收起正文。自己的书和进度保存在当前浏览器。' ],
    screenCaption: '在首页试读，再切换到 VS Code 分屏阅读',
    cover: '/works/covers/readcover.jpg',
    visualCaption: '先试读，再导入自己的书',
    highlights: [ '打开示例，或导入自己的 TXT、EPUB', '选好界面，敲空格键往下读', '在设置里选好切换窗口时的隐藏方式' ],
    links: [ { type: 'website', label: '打开网页试读', href: 'https://www.readcover.cn/' } ],
    screens: [
      [ '/works/screens/readcover-word.webp', 'ReadCover 首页的 Word 打字试读', 1440, 930 ],
      [ '/works/screens/readcover.webp', 'VS Code 分屏模式，左侧是示例代码，右侧是阅读正文', 1440, 900 ],
    ],
  },
  {
    name: '通辽宇宙知识库', directoryGroup: 'explore', category: '资料查询网站', status: '代表作品',
    description: '只记得「诺顿一世」，想不起是哪一期？搜「诺顿」就能找到人物资料和《旧金山的传奇人物》，点进视频还能查配乐。',
    pitch: '记得一个人名或一句梗，找回小约翰可汗的那期视频。',
    note: [ '资料来源', '这是观众整理的非官方资料库，可以免费查阅。引用时可以回到对应视频核对原话。' ],
    cover: '/works/covers/tongliao-universe.jpg',
    visualCaption: '从人名找到那期视频',
    highlights: [ '搜人名、地名或记得的一句梗', '打开档案，查看相关视频和配乐', '回到对应视频，核对原话' ],
    links: [ { type: 'website', label: '查找视频出处', href: 'https://www.tongliaouniverse.cn/' } ],
    screens: [
      [ '/works/screens/tongliao-search.webp', '搜「诺顿」，人物和相关视频一起出现。', 390, 844 ],
      [ '/works/screens/tongliao-episode.webp', '打开《旧金山的传奇人物》，回到 B 站看原片。', 390, 844 ],
      [ '/works/screens/tongliao.webp', '还可以从首页进入国家档案、视频配乐等栏目', 1440, 900 ],
    ],
  },
  {
    name: '亲友记 / KinKeep', directoryGroup: 'explore', category: 'iPhone 应用', status: '已上架',
    description: '想给老朋友发消息，又忘了上次聊到哪儿？先加一两位想常联系的人。提醒时能看到上次留下的备注，聊完点「刚联系过」就能更新。',
    pitch: '提醒你该问候谁，也帮你想起上次聊了什么。',
    note: [ '隐私', '亲友由你手动添加，不读取通讯录或聊天内容。记录默认保存在手机上。' ],
    screenCaption: '示例联系人小林的提醒卡和更新后的联系记录。',
    cover: '/works/covers/kinkeep.jpg',
    visualCaption: '今天，只想起这一位',
    highlights: [ '先记下亲友的称呼和上次联系的大概时间', '收到提醒，看看上次聊了什么', '聊完点「刚联系过」，也可以用快捷指令记一句话' ],
    links: [ { type: 'store', href: 'https://apps.apple.com/cn/app/id6767982105' } ],
    screens: [
      [ '/works/screens/kinkeep-note.webp', '提醒卡里能看到上次的备注，想想这次聊什么。', 300, 650 ],
      [ '/works/screens/kinkeep-log.webp', '点「刚联系过」，联系时间就更新了。', 300, 650 ],
    ],
  },
  {
    name: '聚会约朋友报名', directoryGroup: 'explore', category: '微信小程序', status: '产品作品',
    description: '周末约球，哪天人最齐？把邀请发到微信群，朋友点一下就能报名，还能投票选时间。人满了可以排候补。场地费和球钱分头垫付，打完球也能算清谁该转给谁。',
    pitch: '群里约不齐时间？让朋友投票、报名，聚完算 AA。',
    note: [ '怎么试', '下图用模拟数据演示一场六人羽毛球局。只想算账，可以免登录在首页点「快速 AA 算账」，不用先建局。' ],
    screenCaption: '六人羽毛球局示例，从报名、选时间到分摊球费。',
    cover: '/works/covers/better-gathering.jpg',
    visualCaption: '约时间 · 报名候补 · AA 算账',
    highlights: [ '发起聚会，列出几个备选时间', '发到微信群，让大家投票和报名', '聚会后算 AA，把照片放进回忆相册' ],
    qr: { name: '聚会约朋友报名', hint: '扫码试一场羽毛球局', src: '/better-gathering-qr.jpg' },
    screens: [
      [ '/works/screens/gathering-six-invite.webp', '还差一人，朋友打开邀请点「我来！」就能报名。', 804, 1748 ],
      [ '/works/screens/gathering-six-votes.webp', '周六有 6 人能来，周日有 4 人，发起人可以直接选定时间。', 804, 1748 ],
      [ '/works/screens/gathering-six-list.webp', '6 个名额已满，小周排在候补第一位。', 804, 1748 ],
      [ '/works/screens/gathering-six-bill.webp', '小林垫了 180 元场地费，阿禾买球花了 60 元，6 人平摊每人 40 元。', 804, 1748 ],
      [ '/works/screens/gathering-six-pay.webp', '转账清单列出每笔钱该给谁，乐乐分别转给小林和阿禾各 20 元。', 804, 1748 ],
      [ '/works/screens/gathering-six-memory.webp', '想再约一次？在聚会回忆里点「按这次再来一局」。', 804, 1748 ],
    ],
  },
  {
    name: '宠物照护助手', directoryGroup: 'explore', category: '微信小程序', status: '产品作品',
    description: '上次驱虫是哪天？打开「记录」就能查，下一次什么时候做也能设提醒。每天记饮食，点「复制上次」再改分量就行。想知道最近胖了多少、这个月花了多少钱，还能直接看图表。',
    pitch: '查上次驱虫时间，顺手设好下一次提醒。',
    note: [ '怎么试', '游客可以先看内置示例，登录后就能给自家宠物记一笔。下图用二七的照片和模拟照护数据演示。' ],
    screenCaption: '二七的模拟照护记录，查看待办、日常饮食、体重和花费。',
    noteBeforeAccess: true,
    cover: '/works/covers/pets-care.jpg',
    visualCaption: '驱虫提醒 · 体重花费 · 主粮对比',
    highlights: [ '选一只宠物，查上次驱虫或打疫苗的时间', '重复记录可以复制上次的填写内容', '保存后安排下次提醒，回看体重和花费' ],
    qr: { name: '宠物照护助手', hint: '扫码体验照护记录', src: '/pets-care-assistant-qr.jpg' },
    screens: [
      [ '/works/screens/pets-erqi-home.webp', '打开首页就能看到，二七今晚 8 点有一次体外驱虫待办。', 804, 1748 ],
      [ '/works/screens/pets-erqi-records.webp', '不用翻聊天记录，二七上次体内驱虫是 12 月 15 日。', 804, 1748 ],
      [ '/works/screens/pets-erqi-quick.webp', '点「复制上次」带入上顿吃的食物和分量，改好再提交。', 804, 1748 ],
      [ '/works/screens/pets-erqi-plans.webp', '按日期查看待办，12 月 30 日洗澡，1 月 18 日接种疫苗。', 804, 1748 ],
      [ '/works/screens/pets-erqi-curve.webp', '本季称了 8 次，二七从 12.1 公斤长到 12.6 公斤。', 804, 1748 ],
      [ '/works/screens/pets-erqi-cost.webp', '本月花了 528.60 元，主粮占了一半，洗护花了 120 元。', 804, 1748 ],
    ],
  },
  {
    name: '标签页管家 / TabNest', directoryGroup: 'tools', category: 'Chrome / Firefox 扩展', status: '已上架',
    description: '查资料开了几十个网页？打开新标签页，按网站找出重复页面。把这次要用的一组存起来，关掉窗口，下次从「已保存」一起打开。',
    pitch: '把一组网页存起来，下次接着查资料。',
    note: [ '安装前', '扩展免费，会替换浏览器的新标签页。无需注册，分组和收藏保存在当前浏览器。' ],
    noteBeforeAccess: true,
    cover: '/works/covers/tabnest.jpg',
    visualCaption: '存下一组网页，下次一起打开',
    screenCaption: '标签分组示例。按网站找出重复标签，在「已保存」里找回整组网页。',
    highlights: [ '打开新标签页，点右侧的「收纳」。', '选当前窗口或全部窗口，核对页面后点「保存并关闭」。', '下次打开「已保存」，找到这次会话，恢复整组网页。' ],
    links: [
      { type: 'store', label: '安装 Chrome 版', href: 'https://chromewebstore.google.com/detail/tabnest/oghchmagammlcniikanbgcebphcdogjf' },
      { type: 'store', label: '安装 Firefox 版', href: 'https://addons.mozilla.org/zh-CN/firefox/addon/tabnest-local-tab-organizer/' },
      { type: 'website', href: 'https://www.hreshhao.org/tabnest/' },
      { type: 'github', href: 'https://github.com/Acorn2/tab-nest' },
    ],
    screens: [
      [ '/works/screens/tabnest.webp', '新标签页里按网站分组的网页和重复标签', 1280, 800 ],
      [ '/works/screens/tabnest-saved.webp', '在「已保存」中查看和恢复整组网页', 1280, 800 ],
    ],
  },
  {
    name: '云上花火 / 云烟花', directoryGroup: 'explore', category: '互动网站', status: '产品作品',
    description: '点按或拖动夜空就能放烟花。想给朋友庆生，点「寄烟花信」，写一句祝福，选好拆信时间，把信封图或链接发给对方。',
    pitch: '点一下夜空放烟花，给朋友寄一封定时打开的信。',
    note: [ '玩法', '可以免费放烟花，手机轻点或电脑点击即可。也可以打开自动燃放，慢慢看。' ],
    cover: '/works/covers/cloud-fireworks.jpg',
    visualCaption: '把生日祝福藏进烟花里',
    highlights: [ '点「换个地方」挑一处夜景', '在烟花小铺挑花型，点按或拖动燃放', '点相机，再点「保存此刻」留张纪念' ],
    links: [ { type: 'website', label: '去放烟花', href: 'https://www.yunyanhua.top/' } ],
    screens: [
      [ '/works/screens/firework-touch.webp', '在雪夜小镇点按夜空，放几束烟花。', 830, 1734 ],
      [ '/works/screens/firework-birthday.webp', '烟花信示例，选好场景和预约时间，预览生日祝福。', 830, 1734 ],
      [ '/works/screens/firework.webp', '在「樱花之约」里点按夜空，让几束烟花一起绽放', 1440, 900 ],
    ],
  },
  {
    name: '本地开发助手 / DevNook', directoryGroup: 'tools', category: 'macOS 应用', status: '已发布',
    description: '启动项目时提示端口被占用？在 Mac 上输入端口号，找到对应的进程和项目目录。还可以从菜单栏启动、停止服务，查看运行日志。',
    pitch: '项目启动不了？查查哪个进程占了端口。',
    note: [ '选安装包', '在苹果菜单的「关于本机」里查看芯片，再免费下载对应的 Apple Silicon 或 Intel 版本。' ],
    cover: '/works/covers/devnook.jpg',
    visualCaption: '启动本地服务，追查端口占用',
    screenCaption: '示例项目，查找占用 3001 端口的进程，再看服务日志。',
    highlights: [ '在 DevNook 主窗口按 ⌘K，输入报错里的端口号，比如 3001。', '查看进程和项目目录，确认是不是上次启动的服务。', '如果服务由 DevNook 启动，打开运行记录，查看报错前后的日志。' ],
    links: [
      { type: 'download', label: '下载 Mac 版', href: 'https://github.com/Acorn2/devnook/releases/latest' },
      { type: 'website', href: 'https://acorn2.github.io/devnook/' },
      { type: 'github', href: 'https://github.com/Acorn2/devnook' },
    ],
    screens: [
      [ '/works/screens/devnook-ports.webp', '查看 3001 端口对应的进程和项目目录', 1280, 800 ],
      [ '/works/screens/devnook-services.webp', '在 DevNook 中查看示例项目的服务和运行日志', 1280, 800 ],
    ],
  },
  {
    name: '讲稿转视频 / FrameLoom', directoryGroup: 'creation', category: '视频制作 Skill', status: '开源工具',
    description: '一段讲蝴蝶的稿子，怎样变成孩子看得懂的视频？先看 10 秒样片。自己制作时，安装技能后，把讲稿和素材交给编程助手，逐段配画面，看片时按时间点修改。',
    pitch: '把讲稿做成讲解视频，哪几秒不合适就改哪一段。',
    note: [ '使用条件', '可以先在网页上看镜头示例。自己制作需要安装 Skill 和本地视频渲染环境。' ],
    cover: '/works/covers/frame-loom.jpg',
    video: { src: '/works/screens/frame-loom-sample.mp4', poster: '/works/screens/frame-loom-still.webp', label: '从卵到蝴蝶，10 秒无声样片节选' },
    visualCaption: '把讲稿拆成分镜，按时间码修改',
    highlights: [ '从文稿拆出分镜', '按时间码审片和修改', '本地渲染并导出视频' ],
    creativeSkill: '把一份讲稿拆成分镜，在本机生成讲解视频，按时间码审片修改。',
    links: [
      { type: 'demo', label: '浏览更多镜头', href: 'https://acorn2.github.io/frame-loom/' },
      { type: 'github', label: '源码与安装说明', href: 'https://github.com/Acorn2/frame-loom#快速开始' },
    ],
    screens: [
      [ '/works/portfolio/optimized/frame-loom-cover-960.webp', '样片画面，用柱状图讲解同一组数据', 960, 540 ],
    ],
  },
  {
    name: '选礼助手 / Gift Compass', directoryGroup: 'explore', category: 'AI 选礼工具', status: '开源工具',
    description: '女朋友过生日，预算 1500 元，送什么好？翻开选礼示例，先看为什么推荐积木玫瑰，再看什么情况下相框音箱或项链更合适。',
    pitch: '送花、音箱还是项链？按预算和对方的喜好选一件。',
    note: [ '自己制作', '示例可直接看。生成自己的选物册需要 Python 3.10 或更高版本和能运行本地命令的 AI 工具，如 Codex 或 Claude Code。' ],
    cover: '/works/covers/gift-compass.jpg',
    visualCaption: '生日选礼示例 · 积木玫瑰配 12 张约会卡',
    highlights: [ '打开示例，看首选和两个备选各适合什么情况', '在灵感墙挑一件礼物，查看参考价和资料出处', '收藏 1 到 4 件，写一句祝福，把礼物卡保存为图片' ],
    links: [
      { type: 'website', label: '翻阅生日选礼示例', href: 'https://acorn2.github.io/gift-compass/' },
      { type: 'download', label: '下载离线示例', href: 'https://acorn2.github.io/gift-compass/download.html' },
      { type: 'github', label: '自己做一本（GitHub）', href: 'https://github.com/Acorn2/gift-compass#快速开始' },
    ],
    screens: [
      [ '/works/screens/gift-pick.webp', '生日选礼示例，看看为什么首选积木玫瑰。', 820, 1680 ],
      [ '/works/screens/gift-card.webp', '选入礼物卡，写好祝福就能保存图片。', 820, 1680 ],
      [ '/works/screens/gift-compass-recommendation.jpg', '比较积木玫瑰、相框音箱和链坠，看哪些偏好会改变推荐', 1440, 1000 ],
      [ '/works/screens/gift-compass-gallery.jpg', '在灵感墙浏览 12 件礼物，点爱心收藏喜欢的款式', 1440, 1642 ],
    ],
  },
  {
    name: '旅行规划助手 / Travel Planning', directoryGroup: 'explore', category: 'Codex 插件', status: '公开二次开发',
    description: '带爸妈去宜昌玩五天，怎么走、几点出发、哪些地方要预约？打开手账按天查，转给同行人也能直接看，不用装插件。',
    pitch: '出发前比较路线，路上用手机翻每天的行程。',
    note: [ '自己规划', '制作新手账需要安装 Codex 插件，告诉它目的地、日期和同行偏好。' ],
    cover: '/works/covers/travel-planning.jpg',
    visualCaption: '从路线比较到逐日旅行手账',
    screenCaption: '宜昌自驾示例，按天查行程、备选路线和预约待办。',
    highlights: [ '比较旅行路线', '逐日查看安排与来源', '分享或打印行程手账' ],
    links: [
      { type: 'demo', label: '翻阅宜昌手账', href: 'https://merry-sunshine-eaa71d.netlify.app/trips/yichang-2026-10-15/' },
      { type: 'github', label: '源码与安装说明', href: 'https://github.com/Acorn2/travel-planning#快速安装' },
      { type: 'upstream', label: '查看上游项目', href: 'https://github.com/mater1996/travel-planning' },
    ],
    screens: [
      [ '/works/screens/travel-day.webp', '手机上查看第三天的游览安排和备选路线', 805, 1748 ],
      [ '/works/screens/travel-prepare.webp', '手机上查看酒店确认和预约待办', 780, 1714 ],
      [ '/works/screens/travel.webp', '武汉出发的宜昌五日自驾手账首页', 1160, 760 ],
    ],
  },
  {
    name: '今日头条发稿工作台', directoryGroup: 'creation', category: 'Mac 发稿工具', status: '公开二次开发',
    description: '写完 Markdown 文章，在 Mac 上先看标题、段落和图片怎么排。选好头条号后存入草稿箱，重新打开核对，最后由你决定何时发布。',
    pitch: '发头条前先看图文排版，存进草稿箱再核对。',
    note: [ '使用条件', '本地预览可单独使用。存草稿需要运行 Ego Lite，并登录、绑定对应的头条号。' ],
    noteBeforeAccess: true,
    cover: '/works/covers/toutiao-ops.jpg',
    visualCaption: '预览图文，存入草稿箱后再核对',
    highlights: [ '本地校验与排版预览', '向指定账号存草稿', '重开草稿核对图文与封面' ],
    creativeSkill: '把 Markdown 图文稿存到指定头条号的草稿箱，再重开核对正文、配图和封面。',
    links: [
      { type: 'github', label: '源码与安装说明', href: 'https://github.com/Acorn2/toutiao-ops#快速开始' },
      { type: 'article', label: '本地预览说明', href: 'https://github.com/Acorn2/toutiao-ops/blob/main/docs/ARTICLE_PUBLISHER_V1.md' },
      { type: 'upstream', label: '查看上游项目', href: 'https://github.com/mf-yang/toutiao-ops' },
    ],
    screens: [
      [ '/works/screens/toutiao-preview.webp', '用一篇示例稿生成的离线排版预览，最终样式以头条草稿为准。', 970, 875 ],
      [ '/works/screens/toutiao.webp', '发稿工作台示例，在本地队列里查看哪些草稿还需要核对', 1440, 870 ],
    ],
  },
  {
    name: '中文母语编辑器', directoryGroup: 'creation', category: 'Codex Skill', status: '公开 Skill',
    description: '「本工具具备将本地笔记按照标签进行整理的能力」读着绕？换成「本地笔记多了不好找，可以用标签整理」。还可以让 Codex 只标出拗口的地方，自己决定怎么改。',
    pitch: '文章读着绕？对照原句改，也能把旁白改得顺口。',
    note: [ '自己改稿', '可以直接看对照示例。编辑自己的稿件需要在 Codex 里安装这项技能。' ],
    cover: '/works/covers/chinese-native-editor.jpg',
    visualCaption: '调整中文表达，复核原意和事实',
    highlights: [ '按稿件用途选择文体', '提供诊断、改稿或复核', '核对事实、观点和限定条件' ],
    creativeSkill: '按旁白、文章或技术文档的用途改稿，保留原稿事实、观点和说话方式。',
    links: [
      { type: 'demo', label: '查看改稿对照', href: 'https://github.com/Acorn2/chinese-native-editor/blob/main/examples/before-after.md' },
      { type: 'github', label: '源码与安装说明', href: 'https://github.com/Acorn2/chinese-native-editor#快速上手' },
    ],
    screens: [
      [ '/works/portfolio/optimized/chinese-native-editor-cover-960.webp', '旁白原稿和改稿对照', 960, 540 ],
    ],
  },
  {
    name: '小红书与抖音图文封面', directoryGroup: 'creation', category: '图文设计 Skill', status: '公开二次开发',
    description: '想把一篇教程发到两个平台？给出原稿，分别为小红书和抖音选标题、排封面。正文还可以拆成步骤图，或做成一张方便收藏的清单。',
    pitch: '同一篇稿子，分别做小红书和抖音封面。',
    note: [ '使用条件', '样张可直接浏览。制作新图需要支持 Skill 的工具和相应的生图能力。' ],
    screenCaption: '先看两个平台的封面，再看同一份清单的两种排版。',
    cover: '/works/covers/xhs-cover.jpg',
    visualCaption: '为不同平台设计封面和正文配图',
    highlights: [ '按两平台分别设计封面', '为正文独立选择风格与版式', '查看八种正文风格样张' ],
    creativeSkill: '为小红书和抖音图文分别设计封面，也能把正文拆成清单、步骤或图解。',
    links: [
      { type: 'demo', label: '查看正文样张', href: 'https://github.com/Acorn2/xhs-cover/tree/main/examples/body-styles-set-01' },
      { type: 'github', label: '源码与安装说明', href: 'https://github.com/Acorn2/xhs-cover#快速开始' },
      { type: 'upstream', label: '查看上游项目', href: 'https://github.com/panggungunvibe/atutun-xhs-cover' },
    ],
    screens: [
      [ '/works/screens/xhs-title.webp', '小红书封面样张，用大标题突出 AI 工具的用途。', 850, 1133 ],
      [ '/works/screens/douyin-title.webp', '抖音封面样张，同一主题换成提问式标题。', 850, 1133 ],
      [ '/works/screens/xhs-clean.webp', '清单样张 · 简洁排版', 530, 707 ],
      [ '/works/screens/xhs-crayon.webp', '同一份清单 · 手绘排版', 530, 707 ],
    ],
  },
];

// 一颗金星对应一份作品档案，数量随产品列表自动同步。
export const wallpaperEntryStars = createEntryStars(portfolioProducts.length, 0x60D5A7, wallpaperStars);
