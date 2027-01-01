// 随记正文：记录生活中觉得有意思的时刻，或突然有感而发的几句话。
// 图片上传至七牛云 hresh 桶的 hresh-website/diary/ 目录（可用 scripts/upload-diary-image.mjs 处理并上传）。
// 每条字段约定：
// {
//   slug: '2027-01-01-example', // 唯一标识，决定网址 /diary/<slug>/（仅小写字母、数字和连字符）
//   date: '2027-01-01',         // 发生日期 YYYY-MM-DD（不编造未知日期）
//   title: '标题',
//   summary: '一句话摘要，用于列表和搜索描述',
//   body: ['第一段', '第二段'],   // 纯文本段落数组
//   photos: [                   // 可选，0 到多张
//     {
//       src: 'https://cdn.hreshhao.com/hresh-website/diary/.../01.webp',
//       preview: 'https://cdn.hreshhao.com/hresh-website/diary/.../01-preview.webp',
//       alt: '画面说明',
//       caption: '图注（可选）',
//       width: 1600,
//       height: 1200,
//     },
//   ],
// }
export const diaryTitle = '随记';
export const diaryDescription = '平时日子简单，碰到有意思的时刻，或者突然有感而发的几句话，就留在这里。';

export const diaryEntries = [
  {
    slug: 'first-pilaf-and-ride',
    date: '2027-01-01',
    title: '2027 年第一天：手抓饭、白萝卜汤和没赶上的太阳',
    summary: '头一回在家做羊肉手抓饭，肉焖饭、骨头炖汤，二七在旁边翘首以待。饭吃得晚，两点出门今年第一骑，太阳已经没了，顶着微凉的风骑了约 25 千米。',
    body: [
      '2027 年的第一天，给自己做了顿好吃的。头一回在家尝试羊肉手抓饭，买了两斤左右的羊腿肉，35.8 元一斤。回来把肉和骨头分开，肉用来做手抓饭，骨头炖了一锅羊肉白萝卜汤。',
      '第一次做手抓饭，觉得非常成功。吃完也顺手记个小经验：想自己试试的话，胡萝卜可以挑红萝卜和黄萝卜两种，口感完全不一样；家里要有鹰嘴豆和葡萄干，加进去就更好了。',
      '吃饭的时候，二七就在旁边翘首以待。我吃肉，它吃骨头，也给它弄了点汤喝。',
      '中午本来想趁着太阳好出去骑一会儿，当作今年第一次骑行正式开始。结果做饭花了点时间，一点多才吃上饭，等收拾好出门已经两点了，太阳没了。',
      '途中拍了几张湖边风景，天灰蒙蒙的，云层后面只透着一点淡光。说实话骑起来还是有点凉，穿着冲锋衣，总共骑了大概 25 千米，花了一个小时多一点。这就是 2027 年第一天想记下来的事。',
    ],
    photos: [
      {
        src: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/01.webp',
        preview: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/01-preview.webp',
        alt: '羊肉手抓饭、羊肉白萝卜汤和一碗蘸料摆在餐桌上',
        caption: '今天的午饭：手抓饭、白萝卜汤和一碗蘸料',
        width: 1200,
        height: 1600,
      },
      {
        src: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/02.webp',
        preview: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/02-preview.webp',
        alt: '青花碗里的羊肉手抓饭，能看见羊肉、红萝卜、黄萝卜和葱花',
        caption: '红萝卜和黄萝卜搭在一起，口感完全不一样',
        width: 1600,
        height: 1200,
      },
      {
        src: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/03.webp',
        preview: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/03-preview.webp',
        alt: '白碗里的羊肉白萝卜汤，浮着葱花和一把白勺',
        caption: '拆下来的骨头炖了锅羊肉白萝卜汤',
        width: 1600,
        height: 1200,
      },
      {
        src: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/04.webp',
        preview: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/04-preview.webp',
        alt: '三花柯基二七坐在餐桌旁抬头等待开饭',
        caption: '二七在旁边翘首以待',
        width: 1600,
        height: 1200,
      },
      {
        src: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/05.webp',
        preview: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/05-preview.webp',
        alt: '阴天里的湖面和横跨湖面的长桥',
        caption: '两点出门，太阳已经没了',
        width: 1600,
        height: 1200,
      },
      {
        src: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/06.webp',
        preview: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/06-preview.webp',
        alt: '从桥栏杆望向阴云笼罩的湖面和对岸楼群，云缝里透着一点微光',
        caption: '厚云后面还透着一点光',
        width: 1600,
        height: 1200,
      },
      {
        src: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/07.webp',
        preview: 'https://cdn.hreshhao.com/hresh-website/diary/2027/01/first-pilaf-and-ride/07-preview.webp',
        alt: '桥栏杆外平静的湖面、岸边白墙小屋和冬天的树木',
        caption: '骑行途中随手拍的湖边风景',
        width: 1600,
        height: 1200,
      },
    ],
  },
];

export function diaryPath(entry) {
  return `/diary/${entry.slug}/`;
}
