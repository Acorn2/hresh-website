import { createElement as h } from 'react';

export default function SiteHeader({ section, share = true, sharePortrait }) {
  const nav = [
    ['/', '首页', section === 'home'],
    ['/products/', '作品集', section === 'directory' || section === 'product'],
    ['/diary/', '生活随记', section === 'diary'],
    ['/album/', '相册', section === 'album' || section === 'erqi'],
    ['/blog/', '开发手记', section === 'blog' || section === 'manuscripts' || section === 'making-of'],
    ['/examples/', '个人网站示例', section === 'examples'],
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
      share && h('button', {
        type: 'button', className: 'share-entry', hidden: true,
        title: '分享这一页', 'aria-label': '分享这一页',
        'aria-haspopup': 'dialog', 'aria-controls': 'share-page',
        'data-portrait': sharePortrait && `/share/${sharePortrait}-portrait.jpg`,
      },
        h('svg', {
          viewBox: '0 0 24 24', width: 22, height: 22, 'aria-hidden': true,
          fill: 'none', stroke: 'currentColor', strokeWidth: 1.9,
          strokeLinecap: 'round', strokeLinejoin: 'round',
        }, h('path', { d: 'M12 15V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3' }))),
      share && h('script', { src: '/share.js', defer: true }))));
}
