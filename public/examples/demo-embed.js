if (new URLSearchParams(location.search).has('embed') || window.self !== window.top) {
  document.documentElement.dataset.embedded = 'true';
}
