/* ==========================================================================
   BOGALECCY HUB — KONCENTRYCZNY UKŁAD, SVG INLINE, ACCESS LOCK, PAGINACJA > 3
   ========================================================================== */
(function () {
  var PAGE_SIZE = 3;
  var DESKTOP_BP = 960;

  var state = {
    data: null,
    pages: {},
    svgCache: {},
    firstRenderDone: false
  };

  var stageEl = document.getElementById('hub-stage');
  var svgCanvas = document.getElementById('concentric-canvas');
  var ringsLayer = document.getElementById('rings-layer');
  var statusText = document.getElementById('status-text');
  var quoteEl = document.getElementById('hub-quote');
  var medallionBtn = document.getElementById('hero-medallion');

  if (medallionBtn) {
    medallionBtn.addEventListener('click', function () {
      medallionBtn.classList.remove('is-breeze');
      void medallionBtn.offsetWidth;
      medallionBtn.classList.add('is-breeze');
    });
    medallionBtn.addEventListener('dblclick', function () {
      if (window.BogMotion) window.BogMotion.replay();
    });
  }

  function syncToggleButtons(theme) {
    document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-set-theme') === theme ? 'true' : 'false');
    });
  }

  document.querySelectorAll('[data-set-theme]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = btn.getAttribute('data-set-theme');
      if (window.setBogTheme) window.setBogTheme(next);
    });
  });

  window.addEventListener('bog:theme-change', function (e) {
    syncToggleButtons(e.detail.theme);
  });
  syncToggleButtons(window.getBogTheme ? window.getBogTheme() : 'calm');

  function loadSvg(name) {
    if (state.svgCache[name]) return Promise.resolve(state.svgCache[name]);
    return fetch('/brand/assets/' + name + '.svg')
      .then(function (r) {
        if (!r.ok) throw new Error('SVG not found: ' + name);
        return r.text();
      })
      .then(function (txt) {
        state.svgCache[name] = txt;
        return txt;
      })
      .catch(function () {
        return '';
      });
  }

  function hydrateStaticSvgs() {
    var nodes = document.querySelectorAll('[data-svg]');
    var jobs = [];
    nodes.forEach(function (el) {
      var name = el.getAttribute('data-svg');
      jobs.push(loadSvg(name).then(function (markup) {
        if (markup) el.innerHTML = markup;
      }));
    });
    return Promise.all(jobs);
  }

  function lockBadgeHtml() {
    return (
      '<span class="app-access-lock" title="Strefa prywatna (wymaga logowania)" aria-label="Wymaga logowania">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
          '<rect x="4" y="11" width="16" height="10" rx="2.5"></rect>' +
          '<path d="M8 11V7a4 4 0 0 1 8 0v4"></path>' +
        '</svg>' +
      '</span>'
    );
  }

  function createAppTile(app) {
    var isActive = app.status === 'active' && Boolean(app.url);
    var isPrivate = app.access === 'private';
    var el = document.createElement(isActive ? 'a' : 'div');
    el.className = 'app-tile ' + (isActive ? 'is-active' : 'is-planned');
    if (isActive) {
      el.href = app.url;
      el.setAttribute(
        'aria-label',
        app.prefix + app.suffix + ' — ' + app.description + (isPrivate ? ' (strefa prywatna)' : ' (dostęp otwarty)')
      );
    }

    var badgeHtml = '';
    if (isActive) {
      badgeHtml = isPrivate
        ? lockBadgeHtml()
        : '<span class="app-tile-badge" title="Dostęp otwarty" aria-label="Dostęp otwarty"></span>';
    }

    var metaText = isActive ? app.description : (app.description === 'wkrótce link' ? 'wkrótce link' : 'w planach');
    var prefixHtml = app.prefix ? '<span class="bog-prefix">' + app.prefix + '</span>' : '';

    el.innerHTML =
      badgeHtml +
      '<div class="app-tile-icon">' + (state.svgCache[app.icon] || '') + '</div>' +
      '<div class="bog-wordmark app-tile-name">' +
        prefixHtml +
        '<span class="bog-suffix">' + app.suffix + '</span>' +
      '</div>' +
      '<div class="app-tile-meta">' + metaText + '</div>';

    return el;
  }

  function createPeekMouseButton() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'peek-mouse-btn';
    btn.title = 'A kuku!';
    btn.setAttribute('aria-label', 'Zaglądająca myszka');
    btn.innerHTML =
      '<svg viewBox="0 0 60 36" fill="none">' +
        '<circle cx="18" cy="14" r="8" fill="var(--bg-surface-solid)" stroke="var(--brand-pine)" stroke-width="2.6"/>' +
        '<circle cx="42" cy="14" r="8" fill="var(--bg-surface-solid)" stroke="var(--brand-pine)" stroke-width="2.6"/>' +
        '<path d="M 14 34 C 14 19, 46 19, 46 34" fill="var(--bg-surface-solid)" stroke="var(--brand-pine)" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="24" cy="27" r="2.2" fill="var(--accent-amber)"/>' +
        '<circle cx="36" cy="27" r="2.2" fill="var(--accent-amber)"/>' +
      '</svg>';

    btn.addEventListener('click', function () {
      if (btn.classList.contains('is-hiding')) return;
      btn.classList.add('is-hiding');
      setTimeout(function () {
        btn.classList.remove('is-hiding');
      }, 1500);
    });
    return btn;
  }

  function chevronSvg(dir) {
    var d = {
      left: 'M 14 6 L 8 12 L 14 18',
      right: 'M 10 6 L 16 12 L 10 18',
      up: 'M 6 14 L 12 8 L 18 14',
      down: 'M 6 10 L 12 16 L 18 10'
    }[dir];
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="' + d + '" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function stepPage(groupId, delta, totalPages) {
    var cur = state.pages[groupId] || 0;
    var next = Math.max(0, Math.min(totalPages - 1, cur + delta));
    if (next !== cur) {
      state.pages[groupId] = next;
      render();
    }
  }

  function attachSwipe(el, groupId, totalPages) {
    if (totalPages <= 1) return;
    var startX = 0;
    var startY = 0;
    el.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    el.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        stepPage(groupId, dx < 0 ? 1 : -1, totalPages);
      }
    }, { passive: true });
  }

  function renderDesktop(groups) {
    var rect = stageEl.getBoundingClientRect();
    var W = rect.width;
    var H = rect.height;

    svgCanvas.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svgCanvas.innerHTML = '';
    ringsLayer.innerHTML = '';

    var heroRight = Math.min(480, Math.max(390, W * 0.34));
    var availRight = Math.max(460, W - heroRight - 44);
    var bandWidth = Math.min(220, availRight / groups.length);
    var cx = -Math.max(70, W * 0.08);
    var cy = H * 0.50;
    var rStart = heroRight - cx;

    var ns = 'http://www.w3.org/2000/svg';
    var defs = document.createElementNS(ns, 'defs');
    svgCanvas.appendChild(defs);

    var toneFill = {
      dom: 'var(--ring-dom-bg)',
      kids: 'var(--ring-kids-bg)',
      tomasz: 'var(--ring-tomasz-bg)'
    };
    var toneStroke = {
      dom: 'var(--ring-dom-border)',
      kids: 'var(--ring-kids-border)',
      tomasz: 'var(--ring-tomasz-border)'
    };

    for (var i = groups.length - 1; i >= 0; i--) {
      var g = groups[i];
      var rOuter = rStart + (i + 1) * bandWidth;
      var circle = document.createElementNS(ns, 'circle');
      circle.setAttribute('class', 'concentric-ring-shape');
      circle.style.setProperty('--ring-delay', (70 + i * 75) + 'ms');
      circle.setAttribute('cx', cx);
      circle.setAttribute('cy', cy);
      circle.setAttribute('r', rOuter);
      circle.setAttribute('fill', toneFill[g.tone] || 'var(--bg-glass)');
      circle.setAttribute('stroke', toneStroke[g.tone] || 'var(--border-subtle)');
      circle.setAttribute('stroke-width', '1.25');
      svgCanvas.appendChild(circle);
    }

    var coreCircle = document.createElementNS(ns, 'circle');
    coreCircle.setAttribute('class', 'concentric-ring-shape');
    coreCircle.style.setProperty('--ring-delay', '0ms');
    coreCircle.setAttribute('cx', cx);
    coreCircle.setAttribute('cy', cy);
    coreCircle.setAttribute('r', rStart);
    coreCircle.setAttribute('fill', 'var(--bg-canvas)');
    coreCircle.setAttribute('fill-opacity', '0.88');
    coreCircle.setAttribute('stroke', 'var(--border-subtle)');
    coreCircle.setAttribute('stroke-width', '1.25');
    svgCanvas.appendChild(coreCircle);

    var topPad = Math.max(76, H * 0.095);

    groups.forEach(function (group, idx) {
      var rMid = rStart + (idx + 0.5) * bandWidth;
      var rLabel = rStart + idx * bandWidth + 24;

      var sinTop = Math.max(-0.82, -(cy - topPad) / rLabel);
      var a1 = Math.asin(sinTop);
      var arcSpan = Math.min(0.52, 260 / rLabel);
      var a2 = a1 + arcSpan;

      var lx1 = cx + rLabel * Math.cos(a1);
      var ly1 = cy + rLabel * Math.sin(a1);
      var lx2 = cx + rLabel * Math.cos(a2);
      var ly2 = cy + rLabel * Math.sin(a2);

      var pathId = 'arc-label-' + group.id;
      var p = document.createElementNS(ns, 'path');
      p.setAttribute('id', pathId);
      p.setAttribute('d', 'M ' + lx1 + ' ' + ly1 + ' A ' + rLabel + ' ' + rLabel + ' 0 0 1 ' + lx2 + ' ' + ly2);
      defs.appendChild(p);

      var text = document.createElementNS(ns, 'text');
      text.setAttribute('class', 'concentric-arc-label');
      var tp = document.createElementNS(ns, 'textPath');
      tp.setAttribute('href', '#' + pathId);
      tp.setAttribute('startOffset', '3%');
      tp.textContent = group.label;
      text.appendChild(tp);
      svgCanvas.appendChild(text);

      var totalPages = Math.max(1, Math.ceil(group.apps.length / PAGE_SIZE));
      var page = Math.min(state.pages[group.id] || 0, totalPages - 1);
      state.pages[group.id] = page;
      var slice = group.apps.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

      var maxSpanRad = Math.asin(Math.min(0.80, (H * 0.265) / rMid));
      var maxDeg = Math.min(21, (maxSpanRad * 180) / Math.PI);
      var angles = [];
      if (slice.length === 1) angles = [0];
      else if (slice.length === 2) angles = [-maxDeg * 0.55, maxDeg * 0.55];
      else angles = [-maxDeg, 0, maxDeg];

      slice.forEach(function (app, sIdx) {
        var rad = (angles[sIdx] * Math.PI) / 180;
        var tile = createAppTile(app);
        tile.classList.add('desktop-arc-item');
        tile.style.setProperty('--tile-delay', (110 + idx * 70 + sIdx * 45) + 'ms');
        tile.style.left = (cx + rMid * Math.cos(rad)) + 'px';
        tile.style.top = (cy + rMid * Math.sin(rad)) + 'px';
        ringsLayer.appendChild(tile);
      });

      if (totalPages > 1) {
        var navOffsetDeg = maxDeg + Math.min(13, (102 / rMid) * (180 / Math.PI));
        var prevRad = (-navOffsetDeg * Math.PI) / 180;
        var nextRad = (navOffsetDeg * Math.PI) / 180;

        var prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'ring-nav-btn desktop-nav desktop-arc-item';
        prevBtn.disabled = page === 0;
        prevBtn.setAttribute('aria-label', 'Poprzednie w ' + group.label);
        prevBtn.innerHTML = chevronSvg('up');
        prevBtn.style.left = (cx + rMid * Math.cos(prevRad)) + 'px';
        prevBtn.style.top = Math.max(82, cy + rMid * Math.sin(prevRad)) + 'px';
        prevBtn.addEventListener('click', function () { stepPage(group.id, -1, totalPages); });
        ringsLayer.appendChild(prevBtn);

        var nextX = cx + rMid * Math.cos(nextRad);
        var nextY = Math.min(H - 86, cy + rMid * Math.sin(nextRad));

        var nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'ring-nav-btn desktop-nav desktop-arc-item';
        nextBtn.disabled = page >= totalPages - 1;
        nextBtn.setAttribute('aria-label', 'Następne w ' + group.label);
        nextBtn.innerHTML = chevronSvg('down');
        nextBtn.style.left = nextX + 'px';
        nextBtn.style.top = nextY + 'px';
        nextBtn.addEventListener('click', function () { stepPage(group.id, 1, totalPages); });
        ringsLayer.appendChild(nextBtn);

        var dots = document.createElement('div');
        dots.className = 'desktop-dots';
        if (H < 820) {
          dots.style.left = (nextX + 46) + 'px';
          dots.style.top = nextY + 'px';
        } else {
          dots.style.left = nextX + 'px';
          dots.style.top = (nextY + 30) + 'px';
        }
        for (var d = 0; d < totalPages; d++) {
          var dot = document.createElement('span');
          dot.className = 'ring-dot' + (d === page ? ' is-current' : '');
          dots.appendChild(dot);
        }
        ringsLayer.appendChild(dots);
      }
    });
  }

  function renderMobile(groups) {
    svgCanvas.innerHTML = '';
    ringsLayer.innerHTML = '';

    groups.forEach(function (group, idx) {
      var band = document.createElement('section');
      band.className = 'ring-band bog-reveal';
      band.style.setProperty('--reveal-delay', (80 + idx * 75) + 'ms');
      band.setAttribute('data-tone', group.tone);

      if (group.easterEgg === 'peek-mouse') {
        band.appendChild(createPeekMouseButton());
      }

      var header = document.createElement('div');
      header.className = 'ring-band-header';
      header.innerHTML = '<h2 class="bog-section-title" style="margin:0">' + group.label + '</h2>';
      band.appendChild(header);

      var totalPages = Math.max(1, Math.ceil(group.apps.length / PAGE_SIZE));
      var page = Math.min(state.pages[group.id] || 0, totalPages - 1);
      state.pages[group.id] = page;
      var slice = group.apps.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

      var carousel = document.createElement('div');
      carousel.className = 'ring-carousel';

      if (totalPages > 1) {
        var prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'ring-nav-btn';
        prevBtn.disabled = page === 0;
        prevBtn.setAttribute('aria-label', 'Poprzednie w ' + group.label);
        prevBtn.innerHTML = chevronSvg('left');
        prevBtn.addEventListener('click', function () { stepPage(group.id, -1, totalPages); });
        carousel.appendChild(prevBtn);
      }

      var track = document.createElement('div');
      track.className = 'ring-cards-track';
      slice.forEach(function (app) {
        track.appendChild(createAppTile(app));
      });
      carousel.appendChild(track);

      if (totalPages > 1) {
        var nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'ring-nav-btn';
        nextBtn.disabled = page >= totalPages - 1;
        nextBtn.setAttribute('aria-label', 'Następne w ' + group.label);
        nextBtn.innerHTML = chevronSvg('right');
        nextBtn.addEventListener('click', function () { stepPage(group.id, 1, totalPages); });
        carousel.appendChild(nextBtn);
      }

      band.appendChild(carousel);

      if (totalPages > 1) {
        var dots = document.createElement('div');
        dots.className = 'ring-dots';
        for (var d = 0; d < totalPages; d++) {
          var dot = document.createElement('span');
          dot.className = 'ring-dot' + (d === page ? ' is-current' : '');
          dots.appendChild(dot);
        }
        band.appendChild(dots);
        attachSwipe(band, group.id, totalPages);
      }

      ringsLayer.appendChild(band);
    });
  }

  function pluralActive(n) {
    if (n === 1) return 'aktywna';
    var mod10 = n % 10;
    var mod100 = n % 100;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'aktywne';
    return 'aktywnych';
  }

  function updateStatusPill(groups) {
    var active = 0;
    var planned = 0;
    groups.forEach(function (g) {
      g.apps.forEach(function (a) {
        if (a.status === 'active' && a.url) active++;
        else planned++;
      });
    });
    statusText.textContent = active + ' ' + pluralActive(active) + ' · ' + planned + ' w planach';
  }

  function render() {
    if (!state.data) return;
    if (window.innerWidth >= DESKTOP_BP) {
      renderDesktop(state.data.groups);
    } else {
      renderMobile(state.data.groups);
    }
  }

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 80);
  });

  Promise.all([
    fetch('/apps.json').then(function (r) { return r.json(); }),
    hydrateStaticSvgs()
  ]).then(function (results) {
    var data = results[0];
    state.data = data;

    if (data.quotes && data.quotes.length && quoteEl) {
      var dayIdx = Math.floor(Date.now() / 86400000) % data.quotes.length;
      quoteEl.textContent = data.quotes[dayIdx];
    }

    var iconNames = [];
    data.groups.forEach(function (g) {
      g.apps.forEach(function (a) {
        if (a.icon && iconNames.indexOf(a.icon) === -1) iconNames.push(a.icon);
      });
    });

    return Promise.all(iconNames.map(loadSvg)).then(function () {
      updateStatusPill(data.groups);
      render();
      state.firstRenderDone = true;
      if (window.BogMotion) window.BogMotion.ready();
    });
  }).catch(function () {
    statusText.textContent = 'Chwilowo nie udało się wczytać listy aplikacji';
    if (window.BogMotion) window.BogMotion.ready();
  });
})();
