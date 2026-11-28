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

  var DEFAULT_SPRING = {
    leadK: 340, leadC: 22,
    trailK: 190, trailC: 20,
    crossK: 250, crossC: 21
  };
  var SORT_SPRING = {
    leadK: 380, leadC: 30,
    trailK: 210, trailC: 25,
    crossK: 260, crossC: 24
  };

  function measureBox(container, el) {
    var cr = container.getBoundingClientRect();
    var er = el.getBoundingClientRect();
    var originLeft = cr.left + container.clientLeft;
    var originTop = cr.top + container.clientTop;
    return {
      left: er.left - originLeft,
      top: er.top - originTop,
      right: er.right - originLeft,
      bottom: er.bottom - originTop,
      width: Math.max(8, er.width),
      height: Math.max(8, er.height)
    };
  }

  // Pre-sample dual-spring liquid droplet trajectory into GPU transform-only keyframes
  function sampleLiquidKeyframes(from, to, springConfig, bounds) {
    var cfg = springConfig || DEFAULT_SPRING;
    var dy = to.top - from.top;
    var dx = to.left - from.left;
    var vertical = Math.abs(dy) >= Math.abs(dx);

    var leadK = cfg.leadK, leadC = cfg.leadC;
    var trailK = cfg.trailK, trailC = cfg.trailC;
    var crossK = cfg.crossK, crossC = cfg.crossC;

    var edges = {
      left: { p: from.left, v: 0, target: to.left, k: crossK, c: crossC },
      right: { p: from.right, v: 0, target: to.right, k: crossK, c: crossC },
      top: { p: from.top, v: 0, target: to.top, k: crossK, c: crossC },
      bottom: { p: from.bottom, v: 0, target: to.bottom, k: crossK, c: crossC }
    };

    if (vertical) {
      if (dy >= 0) {
        edges.bottom.k = leadK; edges.bottom.c = leadC;
        edges.top.k = trailK; edges.top.c = trailC;
      } else {
        edges.top.k = leadK; edges.top.c = leadC;
        edges.bottom.k = trailK; edges.bottom.c = trailC;
      }
    } else {
      if (dx >= 0) {
        edges.right.k = leadK; edges.right.c = leadC;
        edges.left.k = trailK; edges.left.c = trailC;
      } else {
        edges.left.k = leadK; edges.left.c = leadC;
        edges.right.k = trailK; edges.right.c = trailC;
      }
    }

    var edgeKeys = ['left', 'right', 'top', 'bottom'];
    var dt = 1 / 120;
    var maxSubSteps = 58; // 483ms max
    var keyframes = [];
    var invW = 1 / to.width;
    var invH = 1 / to.height;

    function pushFrame(rx, ry, rw, rh) {
      var fx = rx, fy = ry, fw = rw, fh = rh;
      if (bounds) {
        var x1 = Math.max(bounds.minX, fx);
        var y1 = Math.max(bounds.minY, fy);
        var x2 = Math.min(bounds.maxX, fx + fw);
        var y2 = Math.min(bounds.maxY, fy + fh);
        fx = x1;
        fy = y1;
        fw = Math.max(8, x2 - x1);
        fh = Math.max(8, y2 - y1);
      }
      keyframes.push({
        transform: 'translate3d(' + fx.toFixed(2) + 'px, ' + fy.toFixed(2) + 'px, 0) scale(' + (fw * invW).toFixed(4) + ', ' + (fh * invH).toFixed(4) + ')'
      });
    }

    pushFrame(from.left, from.top, from.width, from.height);

    var stepsTaken = 0;
    for (var step = 1; step <= maxSubSteps; step++) {
      for (var i = 0; i < 4; i++) {
        var e = edges[edgeKeys[i]];
        var force = (e.target - e.p) * e.k - e.v * e.c;
        e.v += force * dt;
        e.p += e.v * dt;
      }
      stepsTaken = step;

      var settled = true;
      for (var j = 0; j < 4; j++) {
        var edge = edges[edgeKeys[j]];
        if (Math.abs(edge.target - edge.p) >= 0.2 || Math.abs(edge.v) >= 1.2) {
          settled = false;
          break;
        }
      }

      if (settled) break;

      if (step % 2 === 0) {
        var w = Math.max(8, edges.right.p - edges.left.p);
        var h = Math.max(8, edges.bottom.p - edges.top.p);
        var excessY = Math.max(0, h - to.height);
        var excessX = Math.max(0, w - to.width);
        var pinchX = Math.min(w * 0.24, excessY * 0.28);
        var pinchY = Math.min(h * 0.24, excessX * 0.28);

        pushFrame(
          edges.left.p + pinchX * 0.5,
          edges.top.p + pinchY * 0.5,
          Math.max(8, w - pinchX),
          Math.max(8, h - pinchY)
        );
      }
    }

    keyframes.push({
      transform: 'translate3d(' + to.left.toFixed(2) + 'px, ' + to.top.toFixed(2) + 'px, 0) scale(1, 1)'
    });

    return {
      keyframes: keyframes,
      duration: Math.max(220, Math.round((stepsTaken / 120) * 1000))
    };
  }

  function createLiquidPill(opts) {
    var container = opts.container;
    var pillEl = opts.pill;
    var items = opts.items;
    var boxMap = new Map();
    var activeItem = opts.initialActive || items[0];
    var currentBox = null;
    var activeAnim = null;
    var destroyed = false;

    function refreshBoxes() {
      boxMap.clear();
      items.forEach(function (item) {
        boxMap.set(item, measureBox(container, item));
      });
    }

    function getBox(el) {
      return boxMap.get(el) || measureBox(container, el);
    }

    function applyRestBox(box) {
      currentBox = box;
      pillEl.style.width = box.width.toFixed(2) + 'px';
      pillEl.style.height = box.height.toFixed(2) + 'px';
      pillEl.style.transform = 'translate3d(' + box.left.toFixed(2) + 'px, ' + box.top.toFixed(2) + 'px, 0) scale(1, 1)';
    }

    function snapTo(el) {
      if (destroyed || !el) return;
      if (activeAnim) {
        activeAnim.cancel();
        activeAnim = null;
      }
      applyRestBox(getBox(el));
    }

    function animateTo(el) {
      if (destroyed || !el) return;
      activeItem = el;
      var to = getBox(el);

      if (prefersReducedMotion() || typeof pillEl.animate !== 'function') {
        snapTo(el);
        return;
      }

      var from;
      if (activeAnim && activeAnim.playState === 'running') {
        from = measureBox(container, pillEl);
        activeAnim.cancel();
        activeAnim = null;
      } else {
        from = currentBox || getBox(activeItem);
      }

      applyRestBox(to);

      if (Math.abs(to.left - from.left) < 0.5 && Math.abs(to.top - from.top) < 0.5 && Math.abs(to.width - from.width) < 0.5) {
        return;
      }

      var bounds = opts.clampToContainer
        ? { minX: 0, maxX: container.clientWidth, minY: 0, maxY: container.clientHeight }
        : null;
      var sampled = sampleLiquidKeyframes(from, to, opts.spring, bounds);
      var anim = pillEl.animate(sampled.keyframes, {
        duration: sampled.duration,
        easing: 'linear'
      });
      activeAnim = anim;
      anim.onfinish = function () {
        if (activeAnim === anim) activeAnim = null;
      };
      anim.oncancel = function () {
        if (activeAnim === anim) activeAnim = null;
      };
    }

    function onLayoutChange() {
      if (destroyed) return;
      refreshBoxes();
      if (!activeAnim) snapTo(activeItem);
    }

    refreshBoxes();
    snapTo(activeItem);
    if (opts.readyTarget) {
      opts.readyTarget.classList.add('has-liquid-pill');
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onLayoutChange);
    }

    var ro = null;
    if (window.ResizeObserver) {
      ro = new ResizeObserver(onLayoutChange);
      ro.observe(container);
    } else {
      window.addEventListener('resize', onLayoutChange);
    }

    return {
      animateTo: animateTo,
      snapTo: snapTo,
      refresh: onLayoutChange,
      destroy: function () {
        destroyed = true;
        if (activeAnim) {
          activeAnim.cancel();
          activeAnim = null;
        }
        if (ro) {
          ro.disconnect();
        } else {
          window.removeEventListener('resize', onLayoutChange);
        }
      }
    };
  }

  var activeLink = nav.querySelector('a[aria-current="page"]') || links[0];
  var railPill = createLiquidPill({
    container: nav,
    pill: pill,
    items: links,
    initialActive: activeLink,
    spring: DEFAULT_SPRING,
    clampToContainer: false,
    readyTarget: document.documentElement
  });

  // Prefetched same-origin PJAX page swap using pre-parsed DocumentFragments
  var cache = new Map();
  var inflight = new Map();

  function cloneChildrenToFragment(container) {
    var frag = document.createDocumentFragment();
    var child = container.firstChild;
    while (child) {
      frag.appendChild(document.importNode(child, true));
      child = child.nextSibling;
    }
    return frag;
  }

  cache.set(normalizePath(window.location.href), {
    fragment: cloneChildrenToFragment(main),
    title: document.title
  });

  var sortControllers = [];

  function initSortToggles(rootEl) {
    sortControllers.forEach(function (entry) {
      entry.destroy();
    });
    sortControllers = [];

    if (!rootEl) return;
    var groups = rootEl.querySelectorAll('.sort-toggle');
    groups.forEach(function (group) {
      var sortPill = group.querySelector('.sort-pill');
      var buttons = Array.prototype.slice.call(group.querySelectorAll('.sort-btn[data-sort]'));
      if (!sortPill || !buttons.length) return;

      group.classList.remove('has-liquid-pill');
      var initialActive = group.querySelector('.sort-btn[aria-pressed="true"]') || buttons[0];
      var ctrl = createLiquidPill({
        container: group,
        pill: sortPill,
        items: buttons,
        initialActive: initialActive,
        spring: SORT_SPRING,
        clampToContainer: true,
        readyTarget: group
      });

      function onSortChange(e) {
        if (e && e.detail && e.detail.button) {
          ctrl.animateTo(e.detail.button);
        }
      }

      group.addEventListener('sortchange', onSortChange);
      sortControllers.push({
        destroy: function () {
          group.removeEventListener('sortchange', onSortChange);
          ctrl.destroy();
        }
      });
    });
  }

  initSortToggles(main);

  function parsePage(htmlText) {
    var doc = new DOMParser().parseFromString(htmlText, 'text/html');
    var nextMain = doc.getElementById('main-content');
    if (!nextMain) return null;
    return {
      fragment: cloneChildrenToFragment(nextMain),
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

  // Eagerly prefetch & pre-parse remaining rail pages during browser idle time
  function scheduleIdlePrefetch() {
    if (navigator.connection && navigator.connection.saveData) return;
    var run = function () {
      links.forEach(function (link) {
        var path = normalizePath(link.href);
        if (!cache.has(path)) {
          prefetch(path).catch(function () {});
        }
      });
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run, { timeout: 1500 });
    } else {
      setTimeout(run, 350);
    }
  }
  scheduleIdlePrefetch();

  function setActiveLink(nextLink) {
    links.forEach(function (link) {
      if (link === nextLink) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    activeLink = nextLink;
    railPill.animateTo(nextLink);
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

        main.replaceChildren(data.fragment.cloneNode(true));
        document.title = data.title;
        initSortToggles(main);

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
