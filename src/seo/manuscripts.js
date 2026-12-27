// Briefs use existing product capabilities. Each row describes one concrete use, in reading order.
const briefs = [
  ['选礼助手 / Gift Compass', 'gift-compass', '挑一份生日礼物，做成礼物卡', '先看选物册推荐哪一件，什么时候该换备选', '打开详情核对出处，点爱心收藏喜欢的礼物', '进入分享预览，写上祝福，保存高清图片'],
  ['儿童 3D 自然博物馆', 'nature-museum', '陪孩子仔细看一件标本', '选一个好奇的物种', '转动模型，看清侧面和背面', '听旁白，再一起说说看到了什么'],
  ['读镜 / READFRAME', 'readframe', '找回视频里说过的一句话', '放入本地媒体或获授权的视频', '校对转写，把文字和时间对齐', '按时间回看片段，导出研究素材'],
  ['B站评论范围采集器', 'comment-spider', '把一段评论区带回本地研究', '打开目标视频，选热门或最新评论', '限定页数或条数，按需带上楼中楼', '在本地筛选后导出 CSV'],
  ['伪装阅读器 / ReadCover', 'readcover', '在熟悉的文档界面读几页书', '先用网页示例试读，或导入自己的 TXT、EPUB', '在文档式界面阅读，随时收起', '下次打开，接着上次的进度读'],
  ['亲友记 / KinKeep', 'kinkeep', '想起一个最近没联系的人', '记下这位亲友和最近联系的大致时间', '在提醒卡里看看上次聊了什么', '聊完点「刚联系过」，或记一句备注'],
  ['聚会约朋友报名', 'better-gathering', '让一次朋友聚会定下来', '发个链接让朋友们投票约时间', '限额报名、满员自动候补，还能免登录 AA 算账', '聚会后把现场合照收进回忆相册'],
  ['宠物照护助手', 'pets-care-assistant', '上次驱虫是哪天？', '打开宠物档案，查看最近一次驱虫记录', '沿用上次填写的内容，核对后保存', '安排下一次驱虫提醒'],
  ['标签页管家 / TabNest', 'tabnest', '明天接着用这一桌标签页', '按窗口或域名梳理当前标签', '把相关页面收进同一组资料', '恢复收藏的会话，继续原来的任务'],
  ['云上花火 / 云烟花', 'cloud-fireworks', '寄一封生日烟花信', '点「寄烟花信」，选生日祝福', '选好夜景，约定拆信时间', '把信封图或链接发给朋友'],
  ['本地开发助手 / DevNook', 'devnook', '找回一个项目并把服务跑起来', '扫描本地项目，找到工作目录', '启动对应服务，查看输出日志', '遇到端口占用时，回查进程和目录'],
  ['讲稿转视频 / FrameLoom', 'frame-loom', '把一篇讲稿变成一段样片', '把讲稿交给编程助手', '拆成分镜，在本地渲染预览', '按时间码修改镜头，再导出视频'],
  ['旅行规划助手 / Travel Planning', 'travel-planning', '做一本能带着走的旅行手账', '给出目的地和出行条件', '比较路线，核对每天的安排与出处', '把逐日手账分享给同行者或打印'],
  ['今日头条发稿工作台', 'toutiao-ops', '发稿前把图文再看一遍', '准备 Markdown 正文、配图和封面', '在 Mac 上校验格式并预览', '存进指定账号的草稿箱，重开核对'],
  ['中文母语编辑器', 'chinese-native-editor', '把一句拗口的旁白改顺', '放入原稿，说明是旁白还是文章', '查看诊断或对照修改后的表达', '逐项核对事实、观点和限定条件'],
  ['小红书与抖音图文封面', 'xhs-cover', '给同一篇内容做两种平台封面', '整理教程、测评或经验稿', '分别确定两平台的封面重点', '为正文选版式，对照样张调整'],
];
export const manuscriptBriefs = new Map(briefs.map(([name, slug, title, ...steps]) => [name, { slug, title, steps }]));

export function manuscriptHref(product) {
  if (product.name === '收链 / LinkBox') return '/manuscripts/demo.html#linkbox';
  if (product.name === '通辽宇宙知识库') return '/manuscripts/demo.html#tongliao';
  const brief = manuscriptBriefs.get(product.name);
  return brief ? '/manuscripts/#' + brief.slug : undefined;
}
