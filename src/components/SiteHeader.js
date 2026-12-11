import { createElement as h } from 'react';

export default function SiteHeader({ section }) {
  const nav = [
    ['/products/', '作品', section === 'directory' || section === 'product'],
    ['/manuscripts/', '产品拆解', section === 'manuscripts'],
    [section === 'home' ? '#journal' : '/#journal', '构建记录', false],
  ];
  return h('header', { className: 'site-masthead' }, h('div', { className: 'masthead-inner' },
    h('a', { className: 'site-wordmark', href: '/', 'aria-label': 'Hresh赫什，返回首页' },
      h('i', { 'aria-hidden': true }), 'Hresh', h('span', null, '赫什')),
    h('nav', { 'aria-label': '主导航' }, ...nav.map(([href,label,current]) =>
      h('a', { key: href, href, 'aria-current': current ? 'location' : undefined }, label))),
    h('a', { target: '_blank', rel: 'noopener', className: 'source-link', href: 'https://github.com/Acorn2' }, 'GitHub ↗')));
}
