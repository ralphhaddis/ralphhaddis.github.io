(function () {
  var nav = document.querySelector('.rail-nav');
  var pill = nav && nav.querySelector('.nav-pill');
  var main = document.getElementById('main-content');
  var links = nav ? Array.prototype.slice.call(nav.querySelectorAll('a[data-rail-link]')) : [];

  if (!nav || !pill || !main || !links.length) return;

  var reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  function prefersReducedMotion() {
    return reducedMotionMQ.matches;
  }

  function normalizePath(href) {
    try {
      return new URL(href, window.location.origin).pathname;
    } catch (e) {
      return href;
    }
  }

  function getBox(el) {
    var nr = nav.getBoundingClientRect();
    var er = el.getBoundingClientRect();
    return {
      left: er.left - nr.left,
      top: er.top - nr.top,
      right: er.right - nr.left,
      bottom: er.bottom - nr.top,
      width: er.width,
      height: er.height
    };
  }

  // Dual-spring edge model for fluid droplet stretching and settling
  var edges = {
    left: { p: 0, v: 0, target: 0, k: 250, c: 21 },
    right: { p: 0, v: 0, target: 0, k: 250, c: 21 },
    top: { p: 0, v: 0, target: 0, k: 250, c: 21 },
    bottom: { p: 0, v: 0, target: 0, k: 250, c: 21 }
  };
  var edgeKeys = ['left', 'right', 'top', 'bottom'];
  var targetW = 0;
  var targetH = 0;
  var rafId = 0;
  var lastTime = 0;
  var activeLink = nav.querySelector('a[aria-current="page"]') || links[0];

  function render(x, y, w, h, radius) {
    pill.style.transform = 'translate3d(' + x.toFixed(2) + 'px, ' + y.toFixed(2) + 'px, 0)';
    pill.style.width = w.toFixed(2) + 'px';
    pill.style.height = h.toFixed(2) + 'px';
    pill.style.borderRadius = radius.toFixed(2) + 'px';
  }

  function snapTo(el) {
    if (!el) return;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    var box = getBox(el);
    targetW = box.width;
    targetH = box.height;
    edgeKeys.forEach(function (k) {
      edges[k].p = box[k];
      edges[k].target = box[k];
      edges[k].v = 0;
    });
    render(box.left, box.top, box.width, box.height, 8);
  }

  function step(now) {
    var dt = lastTime ? Math.min(0.032, (now - lastTime) / 1000) : 0.016;
    lastTime = now;

    // 2 sub-steps keep spring integration stable across 60Hz and 120Hz displays
    var subDt = dt / 2;
    for (var s = 0; s < 2; s++) {
      for (var i = 0; i < edgeKeys.length; i++) {
        var edge = edges[edgeKeys[i]];
        var force = (edge.target - edge.p) * edge.k - edge.v * edge.c;
        edge.v += force * subDt;
        edge.p += edge.v * subDt;
      }
    }

    var settled = true;
    for (var j = 0; j < edgeKeys.length; j++) {
      var e = edges[edgeKeys[j]];
      if (Math.abs(e.target - e.p) >= 0.15 || Math.abs(e.v) >= 0.5) {
        settled = false;
        break;
      }
    }

    if (settled) {
      edgeKeys.forEach(function (k) {
        edges[k].p = edges[k].target;
        edges[k].v = 0;
      });
      render(
        edges.left.p,
        edges.top.p,
        Math.max(8, edges.right.p - edges.left.p),
        Math.max(8, edges.bottom.p - edges.top.p),
        8
      );
      rafId = 0;
      return;
    }

    var w = Math.max(8, edges.right.p - edges.left.p);
    var h = Math.max(8, edges.bottom.p - edges.top.p);
    var excessY = Math.max(0, h - targetH);
    var excessX = Math.max(0, w - targetW);

    // Subtle volume-conserving droplet pinch & corner rounding during flight
    var pinchX = Math.min(w * 0.24, excessY * 0.28);
    var pinchY = Math.min(h * 0.24, excessX * 0.28);
    var renderX = edges.left.p + pinchX * 0.5;
    var renderY = edges.top.p + pinchY * 0.5;
    var renderW = Math.max(8, w - pinchX);
    var renderH = Math.max(8, h - pinchY);
    var radius = Math.min(20, 8 + Math.max(excessY, excessX) * 0.32);

    render(renderX, renderY, renderW, renderH, radius);
    rafId = requestAnimationFrame(step);
  }

  function animateTo(el) {
    if (!el) return;
    if (prefersReducedMotion()) {
      snapTo(el);
      return;
    }

    var box = getBox(el);
    var dy = box.top - edges.top.p;
    var dx = box.left - edges.left.p;
    var vertical = Math.abs(dy) >= Math.abs(dx);

    targetW = box.width;
    targetH = box.height;
    edgeKeys.forEach(function (k) {
      edges[k].target = box[k];
    });

    var leadK = 340, leadC = 22;
    var trailK = 190, trailC = 20;
    var crossK = 250, crossC = 21;

    if (vertical) {
      edges.left.k = crossK;
      edges.left.c = crossC;
      edges.right.k = crossK;
      edges.right.c = crossC;
      if (dy >= 0) {
        edges.bottom.k = leadK;
        edges.bottom.c = leadC;
        edges.top.k = trailK;
        edges.top.c = trailC;
      } else {
        edges.top.k = leadK;
        edges.top.c = leadC;
        edges.bottom.k = trailK;
        edges.bottom.c = trailC;
      }
    } else {
      edges.top.k = crossK;
      edges.top.c = crossC;
      edges.bottom.k = crossK;
      edges.bottom.c = crossC;
      if (dx >= 0) {
        edges.right.k = leadK;
        edges.right.c = leadC;
        edges.left.k = trailK;
        edges.left.c = trailC;
      } else {
        edges.left.k = leadK;
        edges.left.c = leadC;
        edges.right.k = trailK;
        edges.right.c = trailC;
      }
    }

    if (!rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(step);
    }
  }

  // Initial placement before revealing JS pill so there is zero flash
  snapTo(activeLink);
  document.documentElement.classList.add('has-liquid-pill');

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (!rafId) snapTo(activeLink);
    });
  }

  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () {
      if (!rafId) snapTo(activeLink);
    });
    ro.observe(nav);
  } else {
    window.addEventListener('resize', function () {
      if (!rafId) snapTo(activeLink);
    });
  }

  // Prefetched same-origin PJAX page swap
  var cache = new Map();
  var inflight = new Map();
  var currentPath = normalizePath(window.location.href);
  cache.set(currentPath, {
    html: main.innerHTML,
    title: document.title
  });

  function parsePage(htmlText) {
    var doc = new DOMParser().parseFromString(htmlText, 'text/html');
    var nextMain = doc.getElementById('main-content');
    if (!nextMain) return null;
    return {
      html: nextMain.innerHTML,
      title: doc.title || document.title
    };
  }

  function prefetch(href) {
    var path = normalizePath(href);
    if (cache.has(path)) return Promise.resolve(cache.get(path));
    if (inflight.has(path)) return inflight.get(path);

    var req = fetch(path, { credentials: 'same-origin' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then(function (text) {
        var parsed = parsePage(text);
        if (!parsed) throw new Error('Missing main-content');
        cache.set(path, parsed);
        inflight.delete(path);
        return parsed;
      })
      .catch(function (err) {
        inflight.delete(path);
        throw err;
      });

    inflight.set(path, req);
    return req;
  }

  function setActiveLink(nextLink) {
    links.forEach(function (link) {
      if (link === nextLink) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    activeLink = nextLink;
    animateTo(nextLink);
  }

  function findLinkForPath(path) {
    for (var i = 0; i < links.length; i++) {
      if (normalizePath(links[i].href) === path) return links[i];
    }
    return null;
  }

  var navSeq = 0;

  function navigateTo(href, pushHistory) {
    var targetPath = normalizePath(href);
    var targetLink = findLinkForPath(targetPath);
    if (!targetLink) {
      window.location.href = href;
      return;
    }

    var seq = ++navSeq;
    setActiveLink(targetLink);

    var pagePromise = prefetch(targetPath);
    var fadeDelay = prefersReducedMotion() ? 0 : 90;

    if (fadeDelay > 0) {
      main.classList.add('is-swapping');
    }

    var delayPromise = fadeDelay > 0
      ? new Promise(function (resolve) { setTimeout(resolve, fadeDelay); })
      : Promise.resolve();

    Promise.all([pagePromise, delayPromise])
      .then(function (results) {
        if (seq !== navSeq) return;
        var data = results[0];

        main.innerHTML = data.html;
        document.title = data.title;

        if (pushHistory) {
          history.pushState({ path: targetPath }, '', targetPath);
        }

        if (window.scrollY > 120) {
          window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion() ? 'auto' : 'smooth'
          });
        }

        requestAnimationFrame(function () {
          main.classList.remove('is-swapping');
        });
      })
      .catch(function () {
        if (seq !== navSeq) return;
        window.location.href = href;
      });
  }

  function getRailAnchor(target) {
    var a = target && target.closest ? target.closest('a[href]') : null;
    if (!a) return null;
    if (a.target && a.target !== '_self') return null;
    if (a.hasAttribute('download')) return null;
    if (a.origin !== window.location.origin) return null;
    return findLinkForPath(normalizePath(a.href)) ? a : null;
  }

  document.addEventListener('pointerover', function (e) {
    var a = getRailAnchor(e.target);
    if (a) prefetch(a.href).catch(function () {});
  });

  document.addEventListener('focusin', function (e) {
    var a = getRailAnchor(e.target);
    if (a) prefetch(a.href).catch(function () {});
  });

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    var a = getRailAnchor(e.target);
    if (!a) return;
    var targetPath = normalizePath(a.href);
    if (targetPath === normalizePath(window.location.href)) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    navigateTo(a.href, true);
  });

  window.addEventListener('popstate', function () {
    var path = normalizePath(window.location.href);
    var matchingLink = findLinkForPath(path);
    if (!matchingLink) {
      window.location.reload();
      return;
    }
    navigateTo(window.location.href, false);
  });
})();
