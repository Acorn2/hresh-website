import { createElement as h } from 'react';

export default function SiteHeader({ section }) {
  const nav = [
    ['/', '首页', section === 'home'],
    ['/products/', '作品集', section === 'directory' || section === 'product'],
    ['/diary/', '生活随记', section === 'diary'],
    ['/album/', '相册', section === 'album' || section === 'erqi'],
    ['/blog/', '开发手记', section === 'blog' || section === 'manuscripts' || section === 'making-of'],
    ['/examples/', '建站示例', section === 'examples'],
  ];
  return h('header', { className: 'site-masthead' }, h('div', { className: 'masthead-inner' },
    h('script', { src: '/erqi-top.js', defer: true }),
    h('a', { className: 'site-wordmark', href: '/', 'aria-label': 'Hresh赫什，返回首页' },
      h('img', { src: '/optimized/hresh-avatar-256.png', width: 42, height: 42, alt: 'Hresh赫什头像' }),
      'Hresh', h('span', { 'aria-hidden': true }, '.')),
    h('nav', { 'aria-label': '主导航' }, ...nav.map(([href,label,current]) =>
      h('a', { key: href, href, 'aria-current': current ? 'location' : undefined }, label))),
    h('div', { className: 'masthead-tools' },
      h('a', {
        className: 'source-link', href: 'https://github.com/Acorn2/hresh-website', target: '_blank', rel: 'noopener',
        'aria-label': '查看本站 GitHub 开源仓库', title: '查看本站开源源码',
      },
        'GitHub', h('span', { 'aria-hidden': true }, '↗')),
      section === 'home' && h('button', {
        type: 'button', className: 'night-entry', hidden: true, 'aria-label': '夜间彩蛋',
        'aria-haspopup': 'dialog', 'aria-controls': 'night-exhibit',
      },
        h('svg', { viewBox: '0 0 24 24', 'aria-hidden': true },
          h('path', { d: 'M10 2a10 10 0 1 0 12 12A9 9 0 0 1 10 2M18 1l1.2 3.8L23 6l-3.8 1.2L18 11l-1.2-3.8L13 6l3.8-1.2Z' })),
        h('span', null, '夜间彩蛋')))));
}
