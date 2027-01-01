import { blogTitle, posts } from './blog.js';
import { diaryEntries, diaryPath, diaryTitle } from './diary.js';
import { exampleDemos, examplesTitle } from './examples.js';

export const siteUrl = 'https://www.hreshhao.com';
export const sitePages = {
  '/': '赫什的人生小屋',
  '/making-of/': '我怎么用 AI 把生活手账做成个人网站',
  '/examples/': examplesTitle,
  ...Object.fromEntries(exampleDemos.map(demo => [demo.path, demo.title])),
  '/blog/': blogTitle,
  ...Object.fromEntries(posts.map(post => [post.path, post.title])),
  '/diary/': diaryTitle,
  ...Object.fromEntries(diaryEntries.map(entry => [diaryPath(entry), entry.title])),
  '/erqi/': '二七的成长手账',
  '/album/': '生活相册 · 赫什的厨房',
  '/products/': '全部作品',
  '/manuscripts/': '产品拆解与使用步骤',
  '/manuscripts/demo.html': '收链与通辽宇宙知识库互动手记',
};
