import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import SiteHeader from '../components/SiteHeader.js';
import { escapeHtml, sections, optimizedWebp } from './portfolioDirectory.js';
import { getProductHref, getProductLinkLabel } from './productPages.js';
import { manuscriptBriefs, manuscriptHref } from './manuscripts.js';

function renderEntry(product, openByDefault = false) {
  const brief = manuscriptBriefs.get(product.name);
  const name = escapeHtml(product.name);
  const href = getProductHref(product);
  if (!brief) {
    const story = manuscriptHref(product);
    if (!story) return '';
    return `<li class="animated-entry"><a href="${escapeHtml(story)}"><div><small>INTERACTIVE DEMO</small><strong>${name}</strong></div><span>互动演示 →</span></a></li>`;
  }
  const internal = href?.startsWith('/');
  const label = internal ? '作品详情' : product.links?.[0] && getProductLinkLabel(product.links[0]);
  return `<li><details id="${brief.slug}"${openByDefault ? ' open' : ''}>
    <summary><strong>${name}</strong><span aria-hidden="true"></span></summary>
    <div class="brief-spread">
      <div><h3>${escapeHtml(brief.title)}</h3>
        <ol>${brief.steps.map(step => `<li>${escapeHtml(step)}</li>`).join('')}</ol>
        <p class="brief-access">${href ? `<a href="${escapeHtml(href)}"${internal ? '' : ' target="_blank" rel="noopener"'}>${escapeHtml(label)} →</a>` : ''}<small>${escapeHtml(product.status)}</small></p>
      </div>
      <figure><img loading="lazy" src="${escapeHtml(optimizedWebp(product.cover,480))}" width="480" height="270" alt="${name}的作品封面"><figcaption>${escapeHtml(product.visualCaption)}</figcaption></figure>
    </div>
  </details></li>`;
}

export function renderManuscriptIndex() {
  let openedFirst = false;
  const groups = sections.filter(group => group.products.some(manuscriptHref)).map(group => `<section class="brief-group"><h2>${escapeHtml(group.label)}</h2>
    <ul>${group.products.map(product => {
      const hasBrief = manuscriptBriefs.has(product.name);
      const shouldOpen = hasBrief && !openedFirst;
      if (shouldOpen) openedFirst = true;
      return renderEntry(product, shouldOpen);
    }).join('')}</ul></section>`).join('');
  return `<!doctype html>
<html lang="zh-CN"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#fff9ec" />
  <title>产品拆解 · Hresh赫什</title><meta name="description" content="浏览 Hresh 的产品拆解，从使用场景看到具体结果。">
  <link rel="canonical" href="https://www.hreshhao.com/manuscripts/">
  <link rel="icon" href="/optimized/hresh-favicon.png"><link rel="stylesheet" href="/fonts/fonts.css">
  <link rel="stylesheet" href="/site-shell.css"><link rel="stylesheet" href="/seo/product-page.css">
  <link rel="stylesheet" href="/manuscripts/index.css">
</head><body>
  ${renderToStaticMarkup(createElement(SiteHeader,{section:'manuscripts'}))}
  <main class="brief-index"><header><h1>产品拆解</h1><a href="/products/">直接看作品集 →</a></header>${groups}</main>
  <footer class="site-footer"><span>© Hresh赫什 · 用 AI 把想法做成产品</span><div><a href="/">返回首页</a> · <a href="/products/">作品集</a></div></footer>
  <script src="/manuscripts/index-navigation.js"></script>
</body></html>`;
}
