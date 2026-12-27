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
    text: '那时我边学边做，顺手把心得写在 CSDN 和掘金上。从矩阵卷积、Python 写起，还想着以后能当个技术博主。',
    link: 'https://juejin.cn/post/6844904020675559432', action: '读拦截器详解',
  },
  {
    date: '2021-07', kind: 'life', title: '从上海回到武汉', art: 'ticket',
    text: '上海的工作机会确实更好。我当时更想跟女朋友在一起，就回了武汉。也是从那以后，我才开始自己做饭。',
    link: '#kitchen', action: '看看我家的饭桌',
  },
  {
    date: '2021-09', kind: 'life', title: '回武汉后，自己开火了', photo: 'kitchen',
    text: '这张照片拍在九月。小龙虾、春卷、青菜，摆满一桌。后来还试着拍过一阵美食视频。',
    link: '#channel', action: '翻翻我的厨房笔记',
  },
  {
    date: '2022-04', kind: 'writing', title: '技术笔记还在写', art: 'books',
    text: '学 JVM，就把学到的东西拆开来，一篇篇写。回头看，技术博主没做起来，写博客的习惯倒是一直留了下来。',
    link: '/#journal', action: '翻写作书签',
  },
  {
    date: '2023-04', kind: 'life', title: '接回 3 个月大的「二七」', art: 'corgi-sit',
    text: '四月二十七号，帮朋友照顾一只小柯基，就用这天给它取了名。养着养着，二七成了自家的狗。',
    link: '/erqi/', action: '翻开二七的成长手账',
  },
  {
    date: '2023-05', kind: 'life', title: '二七和小龙虾碰面了', art: 'corgi-arrive',
    text: '5 月 27 日，二七到家刚好一个月。照片里，它跟一只举着钳子的小龙虾，面对面待在地板上。',
    link: '/erqi/#claws', action: '看它俩的合照',
  },
  {
    date: '2023-08', kind: 'writing', title: '换了工作，沉下来啃技术', art: 'computer',
    text: '2023 年换到一家小公司。2023 到 2024 这两年没什么大起伏，下班后照旧啃 MySQL 底层、写技术文章，把基本功慢慢攒厚。',
    link: 'https://juejin.cn/user/2664871918047063', action: '翻掘金文章',
  },
  {
    date: '2024-04', kind: 'life', title: '二七请客，我掌勺', photo: 'feast',
    text: '到家一周年，二七邀请小伙伴来家里吃饭，特意在请柬上写了句「请你们的家长代收并通知你们」。',
    link: '/erqi/#invite', action: '拆开二七的邀请函',
  },
  {
    date: '2025-06', kind: 'web', title: '第一个产品上线了', cover: 'tongliao-universe',
    text: '学着用 AI，我把脑子里的想法做成了《通辽宇宙知识库》。做这个公益项目全凭兴趣，看到那么多人喜欢，真挺开心的。',
    link: '/products/tongliao-universe/', action: '逛通辽宇宙',
  },
  {
    date: '2025-09', kind: 'web', title: '做了款伪装阅读器 ReadCover', cover: 'readcover',
    text: '把 TXT/EPUB 电子书藏进 Word 风格工作文档里，支持敲键盘显文、失焦自动模糊和一键老板键，纯本地离线免费使用。',
    link: '/products/readcover/', action: '体验伪装阅读器',
  },
  {
    date: '2026-02', kind: 'web', title: '线上一起放烟花《云烟花》', cover: 'cloud-fireworks',
    text: '基于 Canvas 粒子引擎做了线上烟花平台，可以选花型、写祝福语、挑一座城市进入共享夜空，让远方朋友也能一起看烟花。',
    link: '/products/cloud-fireworks/', action: '逛云上花火',
  },
  {
    date: '2026-03', kind: 'web', title: '完全重构《通辽宇宙》新版', cover: 'tongliao-universe',
    text: '持续迭代近三百次后把通辽宇宙彻底重构上线：只记得小约翰可汗的一句梗或一个人名，也能顺藤摸瓜找回原片与配乐出处。',
    link: '/products/tongliao-universe/', action: '翻新版档案',
  },
  {
    date: '2026-04', kind: 'life', short: '二七叼球', title: '戴着小黄帽去玩球', photo: 'ball',
    text: '四月二十五号，离二七到家三周年还有两天。草地上，小黄帽、粉围脖，嘴里还叼了个蓝球。',
    link: '/erqi/#ball', action: '去看照片',
  },
  {
    date: '2026-04', kind: 'app', short: '朋友聚会', title: '每周请朋友来家里吃饭', cover: 'better-gathering',
    text: '朋友点菜，我做。在家吃饭更自在，也更亲近。后来做了个小程序，方便大家约时间、算饭钱、留合照。',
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
    text: '陪 2–10 岁孩子转动 3D 模型，观察史前动物、今天的动物和植物。孩子可以自己选展品，想听时再点开讲解。',
    link: '/products/nature-museum/', action: '逛自然博物馆',
  },
  {
    date: '2026-11', kind: 'app', title: '上线《羊毛线报站》与《亲子活动雷达》', cover: 'bank-radar',
    text: '网站与微信小程序同步上线：《羊毛线报站》汇总银行立减金、返现与茶饮联名福利；《亲子活动雷达》整理 6 城周末官方亲子活动。',
    link: '/products/bank-radar/', action: '逛羊毛线报站',
  },
  {
    date: '2026-12', kind: 'app', title: '开源 Mac 本地开发助手 DevNook', cover: 'devnook',
    text: '一款开源 macOS 桌面端本地开发工作台：统一管理本地项目、一键启停前后端服务、按端口反查进程日志与 ⌘K 直达，已更新至 v0.1.14。',
    link: '/products/devnook/', action: '看看本地开发助手',
  },
];
