import { createElement as h } from 'react';

export default function SiteHeader({ section }) {
  const home = section === 'home' ? '' : '/';
  const nav = [
    ['/products/', '作品', section === 'directory' || section === 'product'],
    [home + '#journal', '手记', section === 'manuscripts'],
    [home + '#about', '关于我', false],
  ];
  return h('header', { className: 'site-masthead' }, h('div', { className: 'masthead-inner' },
    h('a', { className: 'site-wordmark', href: '/', 'aria-label': 'Hresh赫什，返回首页' },
      h('svg', { viewBox: '0 0 42 34', width: 36, height: 30, 'aria-hidden': true },
        h('path', { fill: 'currentColor', d: 'M10 2h8L7 32H0zm23 0h8L30 32h-8z' }),
        h('path', { fill: 'var(--accent)', d: 'M17 13h12l-4 8H13z' })),
      'Hresh'),
    h('nav', { 'aria-label': '主导航' }, ...nav.map(([href,label,current]) =>
      h('a', { key: href, href, 'aria-current': current ? 'location' : undefined }, label))),
    h('a', { className: 'source-link', href: 'https://github.com/Acorn2', target: '_blank', rel: 'noopener' },
      'GitHub', h('span', { 'aria-hidden': true }, '↗'))));
}
