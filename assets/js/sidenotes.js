(function () {
  var refs = document.querySelectorAll('.prose sup a.footnote');
  if (!refs.length) return;

  var created = 0;

  refs.forEach(function (link) {
    var href = link.getAttribute('href');
    if (!href || href.charAt(0) !== '#') return;

    var target = document.getElementById(href.slice(1));
    if (!target) return;

    var clone = target.cloneNode(true);
    clone.querySelectorAll('.reversefootnote').forEach(function (el) {
      el.remove();
    });

    var aside = document.createElement('aside');
    aside.className = 'sidenote';
    aside.setAttribute('role', 'note');

    var num = document.createElement('span');
    num.className = 'sidenote-number';
    num.textContent = link.textContent.trim();

    aside.appendChild(num);
    while (clone.firstChild) {
      if (clone.firstChild.nodeType === 1 && clone.firstChild.tagName === 'P') {
        while (clone.firstChild.firstChild) {
          aside.appendChild(clone.firstChild.firstChild);
        }
        clone.removeChild(clone.firstChild);
      } else {
        aside.appendChild(clone.firstChild);
      }
    }

    var block = link.closest('p, li, blockquote');
    if (block && block.parentNode) {
      block.parentNode.insertBefore(aside, block.nextSibling);
      created += 1;
    }
  });

  if (created > 0) {
    document.documentElement.classList.add('has-sidenotes');
  }
})();
