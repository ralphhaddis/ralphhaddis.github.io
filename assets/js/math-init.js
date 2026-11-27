(function () {
  if (typeof renderMathInElement !== 'function') return;
  var root = document.querySelector('.prose') || document.getElementById('main-content');
  if (!root) return;
  renderMathInElement(root, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '\\[', right: '\\]', display: true },
      { left: '$', right: '$', display: false },
      { left: '\\(', right: '\\)', display: false }
    ],
    throwOnError: false
  });
})();
