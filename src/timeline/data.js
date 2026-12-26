export const categories = {
  life: '生活与二七', writing: '写字', web: 'Web 网站', app: '应用与小程序',
};

// 精选 2018–2026 真实人生节点与重点推广作品；早期节点配手绘插图，产品节点配作品封面。
export const entries = [
  {
    date: '2018-07', kind: 'life', title: '大学毕业，去上海开始工作', art: 'cap',
    text: '2018 年 7 月大学毕业，背上行李去了上海，正式开始程序员的职场生活。',
    link: '/#about', action: '认识赫什',
  },
  {
    date: '2019-05', kind: 'writing', title: '写下第一批技术笔记', art: 'notes',
    text: '从矩阵卷积、Python 写起，在 CSDN 和掘金记下学到的东西。后来，那篇 Spring Boot 拦截器详解有了 12.6 万多次阅读。',
    link: 'https://juejin.cn/post/6844904020675559432', action: '读拦截器详解',
  },
  {
    date: '2021-07', kind: 'life', title: '从上海回到武汉发展', art: 'ticket',
    text: '2021 年 7 月离开上海，回到家乡湖北的武汉。换了一座更熟悉踏实的城市，继续工作、写字和生活。',
    link: '/#about', action: '看看现在的我',
  },
  {
    date: '2022-04', kind: 'writing', title: '坚持写作，攒下 301 篇原创', art: 'books',
    text: '把 JVM 等工程笔记拆成一篇篇文章。回头数数，这几年在知乎、掘金和 CSDN 累计写了 301 篇原创，阅读合计超 120.7 万。',
    link: '/#journal', action: '翻写作书签',
  },
  {
    date: '2023-04', kind: 'life', title: '接回 3 个月大的「二七」', art: 'corgi-sit',
    text: '2023 年 4 月 27 日，把当时 3 个月大的三花柯基二七接回家。现在它快 4 岁了，也是《宠物照护助手》和这本手账的主角。',
    link: '/products/pets-care-assistant/', action: '看宠物照护助手',
  },
  {
    date: '2023-08', kind: 'writing', title: '换了工作，沉下来啃技术', art: 'computer',
    text: '2023 年换到一家小公司。2023 到 2024 这两年没什么大起伏，下班后照旧啃 MySQL 底层、写技术文章，把基本功慢慢攒厚。',
    link: 'https://juejin.cn/user/2664871918047063', action: '翻掘金文章',
  },
  {
    date: '2025-06', kind: 'web', title: '上线第一个产品《通辽宇宙》', cover: 'tongliao-universe',
    text: '2025 年 6 月上线《通辽宇宙知识库》第一版——这是我真正上线的第一个产品，同期还做了一个小程序，从写文章跨进了做产品。',
    link: '/products/tongliao-universe/', action: '逛通辽宇宙',
  },
  {
    date: '2025-09', kind: 'web', title: '做了款摸鱼阅读器《ReadCover》', cover: 'readcover',
    text: '把 TXT/EPUB 电子书藏进 Word 风格工作文档里，支持敲键盘显文、失焦自动模糊和一键老板键，纯本地离线免费使用。',
    link: '/products/readcover/', action: '体验 ReadCover',
  },
  {
    date: '2026-02', kind: 'web', title: '线上一起放烟花《云烟花》', cover: 'cloud-fireworks',
    text: '基于 Canvas 粒子引擎做了线上烟花平台，可以选花型、写祝福语、挑一座城市进入共享夜空，让远方朋友也能一起看烟花。',
    link: 'https://www.yunyanhua.top', action: '去放一朵烟花',
  },
  {
    date: '2026-03', kind: 'web', title: '完全重构《通辽宇宙》新版', cover: 'tongliao-universe',
    text: '持续迭代近三百次后把通辽宇宙彻底重构上线：只记得小约翰可汗的一句梗或一个人名，也能顺藤摸瓜找回原片与配乐出处。',
    link: '/products/tongliao-universe/', action: '翻新版档案',
  },
  {
    date: '2026-04', kind: 'app', title: '从请朋友吃饭做出《聚会约朋友报名》', cover: 'better-gathering',
    text: '每周请朋友来家里吃饭，于是做了微信熟人聚会小程序《聚会约朋友报名》：多人约时间、报名候补、AA 算账，再把合照收进回忆相册。',
    link: '/products/better-gathering/', action: '翻聚会约朋友报名',
  },
  {
    date: '2026-06', kind: 'app', title: '《收链 LinkBox》上架破零付费', cover: 'linkbox',
    text: '把手机网页收藏拆成“先一键收住、回头慢慢整理”，纯本地保存且支持隐私保护。上架 App Store 后迎来了第一批真实付费。',
    link: '/products/linkbox/', action: '看看收链',
  },
  {
    date: '2026-09', kind: 'app', title: '给二七做出《宠物照护助手》', cover: 'pets-care',
    text: '为家里的三花柯基二七做了全免费手账风微信小程序：驱虫疫苗提醒、体重与月度开销统计、主粮配料对比和成长日记。',
    link: '/products/pets-care-assistant/', action: '打开宠物照护助手',
  },
  {
    date: '2026-10', kind: 'web', title: '上线《儿童 3D 自然博物馆》', cover: 'nature-museum',
    text: '面向 3–10 岁孩子的 3D 自然观察绘本网站：59 个动植物 3D 主题、中英文部位观察与自然故事，安静探索，没有闯关打扰。',
    link: '/products/nature-museum/', action: '逛自然博物馆',
  },
  {
    date: '2026-11', kind: 'app', title: '上线《羊毛线报站》与《亲子活动雷达》', cover: 'bank-radar',
    text: '网站与微信小程序同步上线：《羊毛线报站》汇总银行立减金、返现与茶饮联名福利；《亲子活动雷达》整理 6 城周末官方亲子活动。',
    link: 'https://bank.readcover.cn', action: '逛羊毛线报站',
  },
  {
    date: '2026-12', kind: 'app', title: '开源 Mac 桌面端应用《DevNook》', cover: 'devnook',
    text: '一款开源 macOS 桌面端本地开发工作台：统一管理本地项目、一键启停前后端服务、按端口反查进程日志与 ⌘K 直达，已更新至 v0.1.14。',
    link: '/products/devnook/', action: '看看 DevNook',
  },
];
