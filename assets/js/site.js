(function () {
  var root = document.documentElement;
  var liveStatus = document.getElementById('live-status');

  function announce(msg) {
    if (!liveStatus) return;
    liveStatus.textContent = '';
    setTimeout(function () {
      liveStatus.textContent = msg;
    }, 30);
  }

  // Theme Toggle
  var toggle = document.getElementById('theme-toggle');
  if (toggle) {
    var label = toggle.querySelector('.theme-toggle-label');
    var mq = window.matchMedia('(prefers-color-scheme: dark)');

    function currentTheme() {
      var explicit = root.getAttribute('data-theme');
      if (explicit === 'dark' || explicit === 'light') return explicit;
      return mq.matches ? 'dark' : 'light';
    }

    function syncButton() {
      var isDark = currentTheme() === 'dark';
      toggle.setAttribute('aria-pressed', String(isDark));
      if (label) label.textContent = isDark ? 'Light mode' : 'Dark mode';
    }

    syncButton();
    if (mq.addEventListener) {
      mq.addEventListener('change', syncButton);
    }

    toggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem('theme', next);
      } catch (e) {
        // Ignore storage errors.
      }
      syncButton();
      announce('Switched to ' + next + ' mode');
    });
  }

  // Sync PNG favicon with OS tab chrome theme
  var faviconEl = document.getElementById('site-favicon');
  if (faviconEl && window.matchMedia) {
    var systemDarkMQ = window.matchMedia('(prefers-color-scheme: dark)');
    var syncFavicon = function () {
      faviconEl.setAttribute(
        'href',
        systemDarkMQ.matches
          ? '/assets/img/favicon-dark-32.png?v=4'
          : '/assets/img/favicon-light-32.png?v=4'
      );
    };
    syncFavicon();
    if (systemDarkMQ.addEventListener) {
      systemDarkMQ.addEventListener('change', syncFavicon);
    }
  }

  // Zero-Shift Email Copy (with scraper-resistant data-* assembly)
  var copyButtons = document.querySelectorAll('.copy-email');
  copyButtons.forEach(function (btn) {
    var labelEl = btn.querySelector('.copy-label');
    var resetTimer = null;

    btn.addEventListener('click', function () {
      var user = btn.getAttribute('data-u');
      var domain = btn.getAttribute('data-d');
      if (!user || !domain) return;
      var email = user + '@' + domain;

      function markCopied() {
        clearTimeout(resetTimer);
        btn.classList.add('is-copied');
        if (labelEl) labelEl.textContent = 'Copied \u2713';
        announce('Email address copied to clipboard');
        resetTimer = setTimeout(function () {
          btn.classList.remove('is-copied');
          if (labelEl) labelEl.textContent = 'Email';
        }, 1800);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(markCopied).catch(function () {
          if (labelEl) labelEl.textContent = email;
          announce('Email address: ' + email);
        });
      } else {
        if (labelEl) labelEl.textContent = email;
        announce('Email address: ' + email);
      }
    });
  });

  // Delegated sort toggle for Writing page (survives PJAX swaps)
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.sort-btn[data-sort]') : null;
    if (!btn) return;
    if (btn.getAttribute('aria-pressed') === 'true') return;

    var mode = btn.getAttribute('data-sort');
    var group = btn.closest('.sort-toggle');
    var section = btn.closest('section');
    var list = section && section.querySelector('.post-list');
    if (!group || !list) return;

    group.querySelectorAll('.sort-btn[data-sort]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b === btn));
    });

    var sortEvent;
    if (typeof window.CustomEvent === 'function') {
      sortEvent = new CustomEvent('sortchange', { detail: { button: btn } });
    } else {
      sortEvent = document.createEvent('CustomEvent');
      sortEvent.initCustomEvent('sortchange', false, false, { button: btn });
    }
    group.dispatchEvent(sortEvent);

    var currentItems = Array.prototype.slice.call(list.querySelectorAll('.post-item'));
    var items = currentItems.slice().sort(function (a, b) {
      if (mode === 'recent') {
        return Number(b.getAttribute('data-timestamp') || 0) - Number(a.getAttribute('data-timestamp') || 0);
      }
      return Number(a.getAttribute('data-rank-popular') || 0) - Number(b.getAttribute('data-rank-popular') || 0);
    });

    var orderChanged = items.some(function (item, idx) {
      return item !== currentItems[idx];
    });

    list.__sortSeq = (list.__sortSeq || 0) + 1;
    var seq = list.__sortSeq;
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!orderChanged || reducedMotion) {
      list.classList.remove('is-swapping');
      if (orderChanged) {
        items.forEach(function (item) {
          list.appendChild(item);
        });
      }
    } else {
      list.classList.add('is-swapping');
      setTimeout(function () {
        if (list.__sortSeq !== seq) return;
        items.forEach(function (item) {
          list.appendChild(item);
        });
        requestAnimationFrame(function () {
          if (list.__sortSeq === seq) {
            list.classList.remove('is-swapping');
          }
        });
      }, 90);
    }

    announce('Sorted writing by ' + mode);
  });
})();
