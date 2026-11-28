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
          ? '/assets/img/favicon-dark-32.png?v=3'
          : '/assets/img/favicon-light-32.png?v=3'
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
})();
