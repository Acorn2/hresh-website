// SEO direction approved on 2026-09-14: retain the interactive homepage while
// giving the highest-intent public products permanent, crawlable static URLs.
export const productPages = [
  {
    productName: '儿童 3D 自然博物馆',
    headingBreakBefore: '自然博物馆',
    path: '/products/nature-museum/',
    title: '儿童 3D 自然博物馆｜陪 2–10 岁孩子转动模型、观察自然｜Hresh赫什',
    description: '陪 2–10 岁孩子逛儿童 3D 自然博物馆，从九种恐龙的 3D 图鉴出发，转动三角龙、剑龙和霸王龙，观察蝴蝶与向日葵。34 个展品免费开放，无需注册。',
    audience: '2–10 岁的孩子和愿意一起观察、提问的家长或老师。',
    guide: {
      href: 'https://naturemuseum.top/zh-CN/guides/dinosaurs-for-kids/',
      label: '九种恐龙的 3D 图鉴',
      prompt: '数完三角龙的角，再找找剑龙背上的骨板。最后把霸王龙转到侧面，看看前肢和后腿哪一对更短。',
    },
    applicationType: 'WebApplication',
    operatingSystem: 'Web',
    isAccessibleForFree: true,
    faqs: [
      ['适合多大的孩子？', '面向 2–10 岁孩子和陪伴者。小一点的孩子可以指给大人看，大一点的孩子可以自己描述线索，让大人猜。'],
      ['需要注册或付费吗？', '59 个展品中，34 个可以直接在浏览器里免费观察，另外 25 个模型需要家庭会员。三角龙、剑龙和霸王龙都能免注册体验。'],
      ['能用英文看吗？', '页面支持简体中文和英文，自然故事目前仅提供中文。'],
      ['有固定的学习顺序吗？', '孩子可以自由挑选展品，想听时再点开讲解。网站没有闯关和排行榜。'],
      ['这个博物馆是怎么来的？', '我基于 Leon Made This 的「史前动物博物馆」独立改造了这个网站，在史前动物之外，还加入了今天的动物和植物。'],
    ],
  },
  {
    productName: '收链 / LinkBox',
    path: '/products/linkbox/',
    title: '收链 LinkBox｜iOS 本地网页链接收藏与稍后整理工具｜Hresh赫什',
    description: '收链 LinkBox 是一款 iOS 本地网页链接收纳与书签收藏工具：从分享面板快速保存网页，再用多标签、搜索、失效检测和去重慢慢整理。',
    audience: '适合收藏很多链接、却不想在保存当下就完成分类的人。',
    applicationType: 'MobileApplication',
    operatingSystem: 'iOS',
    isAccessibleForFree: true,
    faqs: [
      ['LinkBox 如何保存链接？', '可以从 Safari、Chrome 等应用的系统分享面板一键收链，再回到应用内慢慢整理。'],
      ['数据保存在哪里？', '产品资料说明中，链接数据默认保存在本机；敏感内容可在隐私模式下隐藏。'],
    ],
  },
  {
    productName: 'ReadCover / 阅读掩护',
    path: '/products/readcover/',
    title: 'ReadCover 阅读掩护｜摸鱼阅读器与本地离线隐蔽阅读工具｜Hresh赫什',
    description: 'ReadCover（阅读掩护）是一款本地优先的上班摸鱼阅读器与离线隐蔽阅读工具，支持 TXT、EPUB、离线阅读进度、Word 风格伪装界面、失焦保护与老板键。',
    audience: '适合在办公室、通勤或公共环境中，希望随时安全收起阅读内容的人。',
    applicationType: 'WebApplication',
    operatingSystem: 'Web',
    isAccessibleForFree: true,
    faqs: [
      ['ReadCover 支持哪些文件？', '当前产品支持 TXT 与 EPUB 阅读，并保存本地阅读进度。'],
      ['ReadCover 能离线使用吗？', '产品以本地阅读与离线 PWA 为设计方向，适合在网络不稳定的场景继续阅读。'],
    ],
  },
  {
    productName: '通辽宇宙知识库',
    path: '/products/tongliao-universe/',
    title: '通辽宇宙知识库｜小约翰可汗视频回查、奇葩小国与梗库档案｜Hresh赫什',
    description: '通辽宇宙知识库把小约翰可汗《奇葩小国》《硬核狠人》视频中分散的国家、人物、历史、组织、梗、配乐和热评，整理为可按地图与线索回查的内容档案。',
    audience: '适合想从一句梗、一个人物或一段历史回查视频出处，并继续了解关联线索的观众。',
    applicationType: 'WebApplication',
    operatingSystem: 'Web',
    isAccessibleForFree: true,
    faqs: [
      ['通辽宇宙知识库能查什么？', '可以从地图、人物、历史、组织、语录或视频入口回查内容，并沿关联线索继续探索。'],
      ['它和视频本身是什么关系？', '这是面向视频内容的资料回查与关联探索工具，不替代原始视频及其创作者的表达。'],
    ],
  },
  {
    productName: 'TabNest',
    path: '/products/tabnest/',
    title: 'TabNest｜本地优先的 Chrome 新标签页工作台｜Hresh赫什',
    description: 'TabNest 将 Chrome 新标签页变为本地优先的工作台，可按域名或窗口管理标签、组织书签资料组合并恢复工作会话。',
    audience: '适合经常在浏览器里切换多个任务，希望保留当前工作现场的人。',
    applicationType: 'SoftwareApplication',
    operatingSystem: 'Chrome',
    isAccessibleForFree: true,
    faqs: [
      ['TabNest 解决什么问题？', '它将当前标签、阶段性书签、可重复启动的资料组合和长期入口分层安放，减少在多个任务间来回找资料。'],
      ['TabNest 的数据在哪里？', '产品按本地优先设计，资料说明中列出的标签、书签与会话信息均保存在浏览器本地。'],
    ],
  },
  {
    productName: '聚会约朋友报名',
    path: '/products/better-gathering/',
    title: '聚会约朋友报名｜熟人聚会约时间、报名接龙与 AA 算账小程序｜Hresh赫什',
    description: '用微信小程序一起约聚会时间投票、限额报名候补与游客免登录 AA 算账，聚餐、打球、桌游和露营后把照片与回忆留在一起。',
    audience: '适合经常一起聚餐、打球、桌游或露营，需要约时间、报名和 AA 算账的熟人小群。',
    applicationType: 'MobileApplication',
    operatingSystem: '微信',
    faqs: [
      ['怎么打开聚会约朋友报名？', '用微信扫描本页的小程序码，或在微信中搜索「聚会约朋友报名」。'],
      ['聚会结束后还能做什么？', '参与者可以快速 AA 算账，并把现场照片收纳进聚会回忆相册。'],
    ],
  },
  {
    productName: '宠物照护助手',
    path: '/products/pets-care-assistant/',
    title: '宠物照护助手｜免费养宠记录、驱虫疫苗提醒小程序｜Hresh赫什',
    description: '全免费的手账风家庭养宠照护小程序：记录猫狗饮食、驱虫疫苗微信提醒、体重曲线、日常花费与主粮配料对比，支持家人共养协作。',
    audience: '适合需要长期记录宠物情况、与家人分工照护的养宠家庭。',
    applicationType: 'MobileApplication',
    operatingSystem: '微信',
    faqs: [
      ['怎么打开宠物照护助手？', '用微信扫描本页的小程序码即可打开。'],
      ['家人可以一起记录吗？', '支持多人共养，家人可以共同维护宠物的照护记录。'],
    ],
  },
  {
    productName: 'DevNook',
    path: '/products/devnook/',
    title: 'DevNook｜macOS 本地项目、开发服务与端口占用管理器｜Hresh赫什',
    description: '用 macOS 菜单栏开发工具 DevNook 查找本地代码项目、一键启停前后端服务、查看日志并秒查占用端口的进程。',
    audience: '同时维护多个项目，经常要找启动命令、查端口的 Mac 开发者。',
    applicationType: 'SoftwareApplication',
    operatingSystem: 'macOS',
    faqs: [
      ['我的 Mac 应该下载哪个版本？', '在苹果菜单的「关于本机」里查看芯片。Apple 芯片选 Apple Silicon 安装包，Intel 处理器选 Intel 安装包。'],
      ['可以先看看它是怎么用的吗？', '官网有实操短片，演示如何导入本地项目、管理服务，以及从占用的端口追到请求日志。'],
    ],
  },
  {
    productName: 'FrameLoom',
    path: '/products/frame-loom/',
    title: 'FrameLoom｜把文档做成视频的本地制作 Skill｜Hresh赫什',
    description: '给 Coding Agent 一份讲稿或产品资料，用 FrameLoom 拆分镜、渲染预览并按时间码改片。页面提供样片和安装说明入口。',
    audience: '手头已有文章、教程或产品材料，想把它做成讲解视频的创作者。',
    applicationType: 'SoftwareApplication',
    operatingSystem: '支持 Node.js 和 Remotion 的本地环境',
    faqs: [
      ['从哪里看成片效果？', '点「观看样片」，可以按用途浏览编辑讲解、机制图解和产品实演等视频风格。'],
      ['看完预览后怎么改？', '记下要修改的时间码和画面，交给 Coding Agent 调整对应分镜，确认局部预览后再渲染整片。'],
    ],
  },
  {
    productName: 'Travel Planning',
    path: '/products/travel-planning/',
    title: 'Travel Planning｜把出行计划做成旅行手账｜Hresh赫什',
    description: '在 Codex 中比较路线、整理每日安排与出处，生成可以分享或打印的旅行手账。查看武汉到宜昌的五日自驾示例和项目来源。',
    audience: '需要和同行者一起比较路线、查看每日安排，或想打印一份行程随身携带的人。',
    applicationType: 'SoftwareApplication',
    operatingSystem: 'Codex 插件环境',
    faqs: [
      ['同行者如何查看行程？', '打开分享的手账网页即可阅读。宜昌示例里可以切换全程概览、每日安排和出发准备。'],
      ['这个版本与上游有什么关系？', '这是 Hresh赫什基于 mater1996/travel-planning 持续开发的版本。本页分别提供当前仓库和上游项目入口。'],
    ],
  },
  {
    productName: '今日头条发稿工作台',
    headingBreakBefore: '发稿工作台',
    path: '/products/toutiao-ops/',
    title: '今日头条发稿工作台｜Markdown 图文存稿与回查｜Hresh赫什',
    description: '在 Mac 上预览 Markdown 图文，把稿件保存到指定头条号草稿箱，再打开核对正文、配图和封面。',
    audience: '经常用 Markdown 准备头条长文，需要核对稿件排版或管理多个头条号的创作者。',
    applicationType: 'SoftwareApplication',
    operatingSystem: 'macOS',
    faqs: [
      ['可以先在本地预览吗？', '可以用 CLI 校验 Markdown，或导出离线 HTML 预览排版和配图。'],
      ['存入头条草稿箱需要什么？', '需要本机运行 Ego Lite，并登录及绑定目标头条号。保存后可以重开同一篇草稿核对正文、配图和封面。'],
    ],
  },
  {
    productName: '中文母语编辑器',
    path: '/products/chinese-native-editor/',
    title: '中文母语编辑器｜按用途修改中文稿件的 Codex Skill｜Hresh赫什',
    description: '用 Codex 编辑已有中文稿件，按旁白、文章或技术文档调整表达，并核对事实、观点和限制。',
    audience: '手上已有一份中文初稿，希望改得更顺，同时保留本意和表达习惯的人。',
    applicationType: 'SoftwareApplication',
    operatingSystem: 'Codex Skill 环境',
    faqs: [
      ['交给它什么材料就能开始？', '提供原稿和用途即可。也可以补充目标读者、语气，以及必须保留的术语或表述。'],
      ['可以只看修改建议吗？', '可以。你可以指定只诊断问题、查看局部修改对照，或复核已经改过的稿件。'],
    ],
  },
  {
    productName: '小红书与抖音图文封面',
    headingBreakBefore: '图文封面',
    path: '/products/xhs-cover/',
    title: '小红书与抖音图文封面｜封面和正文图策划 Skill｜Hresh赫什',
    description: '从教程、测评或经验稿出发，为小红书与抖音图文分别设计封面和正文图。页面附有可浏览的正文风格样张。',
    audience: '已有选题或稿件，正在准备小红书或抖音图文的创作者。',
    applicationType: 'SoftwareApplication',
    operatingSystem: '支持 Skill 的创作环境',
    faqs: [
      ['可以只做封面吗？', '可以选择只做封面、只做正文图，或一起制作。'],
      ['两平台的图文怎么准备？', '两边都使用竖版图文预设，并分别考虑标题、视觉主体和信息密度。正文图可以根据内容选步骤、清单或对比等布局。'],
    ],
  },
];

export const productPageByName = new Map(productPages.map((page) => [page.productName, page]));

export function getProductPage(productName) {
  return productPageByName.get(productName);
}

export function getProductHref(product) {
  return getProductPage(product.name)?.path || product.links?.[0]?.href;
}

const linkLabels = {
  website: '访问网站',
  store: '前往商店',
  github: '查看源码',
  article: '阅读介绍',
};

export function getProductLinkLabel(link) {
  return link.label || linkLabels[link.type] || '访问入口';
}
