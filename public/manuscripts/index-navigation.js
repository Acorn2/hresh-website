function revealPage() {
  const slug = location.hash.slice(1);
  if (slug === 'linkbox' || slug === 'tongliao') {
    location.replace('/manuscripts/demo.html#' + slug);
    return;
  }
  const detail = document.getElementById(slug);
  if (detail instanceof HTMLDetailsElement) {
    detail.open = true;
    detail.scrollIntoView({ block: 'start' });
  }
}
window.addEventListener('hashchange', revealPage);
revealPage();
