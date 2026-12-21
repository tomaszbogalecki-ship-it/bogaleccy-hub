/* ==========================================================================
   BOGALECCY MOTION ENGINE v1.1
   Presety: hub, finanse, kindle, cytaty, dom, dzieci, zdjecia, warsztat
   ========================================================================== */
(function () {
  var state = {
    config: null,
    el: null,
    mountedAt: 0,
    dataReady: false,
    dismissed: false,
    minTimer: null,
    maxTimer: null
  };

  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildMouseSvg(app) {
    var enso = '<path class="bm-enso" pathLength="100" d="M 79 21 A 41 41 0 1 0 83.6 73.5" stroke="var(--brand-pine, #243B33)" stroke-width="3.8" stroke-linecap="round" />';

    var baseBody =
      '<g class="bm-body">' +
        '<path d="M 44 26 C 46 19, 55 19, 56 27" stroke="var(--brand-pine, #243B33)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />' +
        '<path d="M 49 38 C 39 39, 36 28, 43 24 C 49 21, 53 28, 51 35" stroke="var(--brand-pine, #243B33)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />' +
        '<path d="M 51 28 C 60 27, 68 30, 74 36 C 75.5 37.5, 74 40, 71 42 C 66 45, 61 46, 58 49" stroke="var(--brand-pine, #243B33)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />' +
        '<path d="M 45 38 C 43 46, 32 51, 28 62 C 25 71, 26 78, 28 84" stroke="var(--brand-pine, #243B33)" stroke-width="3.5" stroke-linecap="round" />' +
        '<path d="M 40 65 C 49 62, 56 68, 54 78" stroke="var(--brand-pine, #243B33)" stroke-width="3.5" stroke-linecap="round" />' +
        '<path d="M 49 82 C 53 81, 59 81, 63 83" stroke="var(--brand-pine, #243B33)" stroke-width="3.5" stroke-linecap="round" />' +
        '<circle cx="73.5" cy="36.8" r="1.8" fill="var(--brand-pine, #243B33)" />' +
      '</g>';

    var pawsNormal =
      '<g class="bm-body">' +
        '<path d="M 58 49 C 58 54, 62 56, 67 56" stroke="var(--brand-pine, #243B33)" stroke-width="3.3" stroke-linecap="round" />' +
        '<path d="M 51 58 C 54 62, 60 63, 68 62" stroke="var(--brand-pine, #243B33)" stroke-width="3.3" stroke-linecap="round" />' +
      '</g>';

    var pawsHub =
      '<g class="bm-body">' +
        '<path d="M 58 49 C 56 54, 59 58, 64 59" stroke="var(--brand-pine, #243B33)" stroke-width="3.3" stroke-linecap="round" />' +
        '<path d="M 50 58 C 53 62, 58 63, 63 61" stroke="var(--brand-pine, #243B33)" stroke-width="3.3" stroke-linecap="round" />' +
      '</g>';

    var eyeDot = '<circle class="bm-eye" cx="61.5" cy="35.5" r="2.7" fill="var(--accent-amber, #C89B7B)" />';
    var eyeClosed = '<path class="bm-eye" d="M 58.2 35.8 Q 61.5 38.4 64.8 35.8" stroke="var(--accent-amber, #C89B7B)" stroke-width="2.5" stroke-linecap="round" />';

    var defs = '';
    var prop = '';
    var eye = eyeDot;
    var paws = pawsNormal;

    if (app === 'hub') {
      eye = eyeClosed;
      paws = pawsHub;
      prop =
        '<g class="bm-prop bm-prop-hub">' +
          '<path d="M 75 43 C 76 34, 83 28, 90 28 C 90 36, 84 43, 75 43 Z" fill="var(--brand-sage, #7B9485)" fill-opacity="0.9" stroke="var(--brand-pine, #243B33)" stroke-width="2.2" stroke-linejoin="round" />' +
          '<path d="M 75 43 C 79 39, 83 35, 87 31" stroke="var(--brand-pine, #243B33)" stroke-width="1.6" stroke-linecap="round" />' +
        '</g>';
    } else if (app === 'finanse') {
      defs =
        '<defs>' +
          '<linearGradient id="bog-motion-fin-coin" x1="66" y1="51" x2="83" y2="68" gradientUnits="userSpaceOnUse">' +
            '<stop offset="0%" stop-color="var(--accent-rose, #D98A8C)" />' +
            '<stop offset="100%" stop-color="var(--accent-amber, #E8C690)" />' +
          '</linearGradient>' +
        '</defs>';
      prop =
        '<g class="bm-prop bm-prop-finanse">' +
          '<circle cx="74.5" cy="59.5" r="8" fill="url(#bog-motion-fin-coin)" stroke="var(--brand-pine, #243B33)" stroke-width="2.4" />' +
          '<circle cx="74.5" cy="59.5" r="4.2" stroke="var(--bg-surface-solid, #FFFFFF)" stroke-opacity="0.58" stroke-width="1.3" />' +
          '<circle class="bm-coin-sheen" cx="74.5" cy="59.5" r="10.5" stroke="var(--accent-amber, #E8C690)" stroke-width="1.4" />' +
        '</g>';
    } else if (app === 'kindle') {
      prop =
        '<g class="bm-prop bm-prop-kindle">' +
          '<g transform="rotate(-11 75 56)">' +
            '<rect x="66.5" y="45" width="17" height="22" rx="2.6" fill="var(--brand-sage, #7B9485)" fill-opacity="0.58" stroke="var(--brand-pine, #243B33)" stroke-width="2.2" />' +
            '<rect x="69" y="47.5" width="12" height="15.5" rx="1" fill="var(--bg-surface-solid, #FFFFFF)" stroke="var(--brand-pine, #243B33)" stroke-width="0.9" stroke-opacity="0.3" />' +
            '<path d="M 76.8 47.5 H 79.4 V 52.3 L 78.1 51.1 L 76.8 52.3 Z" fill="var(--accent-amber, #C89B7B)" />' +
            '<line x1="71.2" y1="53.6" x2="77.2" y2="53.6" stroke="var(--brand-moss, #5C7366)" stroke-width="1.35" stroke-linecap="round" />' +
            '<line x1="71.2" y1="56.5" x2="78.8" y2="56.5" stroke="var(--brand-moss, #5C7366)" stroke-width="1.35" stroke-linecap="round" />' +
            '<line x1="71.2" y1="59.4" x2="76.2" y2="59.4" stroke="var(--brand-moss, #5C7366)" stroke-width="1.35" stroke-linecap="round" />' +
          '</g>' +
        '</g>';
    } else if (app === 'cytaty') {
      prop =
        '<g class="bm-prop bm-prop-cytaty">' +
          '<rect x="66.5" y="46.5" width="16.5" height="17" rx="3.2" fill="var(--bg-surface-solid, #FFFFFF)" stroke="var(--brand-pine, #243B33)" stroke-width="2.2" />' +
          '<circle cx="71.6" cy="51.6" r="1.45" fill="var(--accent-amber, #C89B7B)" />' +
          '<path d="M 72.9 51.6 C 72.9 53.3, 71.8 54.4, 70.6 54.6" stroke="var(--accent-amber, #C89B7B)" stroke-width="1.35" stroke-linecap="round" />' +
          '<circle cx="75.8" cy="51.6" r="1.45" fill="var(--accent-amber, #C89B7B)" />' +
          '<path d="M 77.1 51.6 C 77.1 53.3, 76.0 54.4, 74.8 54.6" stroke="var(--accent-amber, #C89B7B)" stroke-width="1.35" stroke-linecap="round" />' +
          '<line x1="70.2" y1="57.6" x2="79.2" y2="57.6" stroke="var(--brand-sage, #7B9485)" stroke-width="1.45" stroke-linecap="round" />' +
          '<line x1="70.2" y1="60.4" x2="76.5" y2="60.4" stroke="var(--brand-sage, #7B9485)" stroke-width="1.45" stroke-linecap="round" />' +
        '</g>';
    } else if (app === 'dom') {
      prop =
        '<g class="bm-prop bm-prop-dom">' +
          '<path d="M 67 56 L 75 49 L 83 56 V 66 A 1.5 1.5 0 0 1 81.5 67.5 H 68.5 A 1.5 1.5 0 0 1 67 66 Z" fill="var(--brand-sage, #7B9485)" fill-opacity="0.9" stroke="var(--brand-pine, #243B33)" stroke-width="2.3" stroke-linejoin="round" />' +
          '<rect class="bm-window-glow" x="72.6" y="57.5" width="4.8" height="4.8" rx="1" fill="var(--accent-amber, #E8C690)" />' +
        '</g>';
    } else if (app === 'dzieci') {
      prop =
        '<g class="bm-prop bm-prop-dzieci">' +
          '<rect x="68" y="54" width="12.5" height="12.5" rx="2.4" fill="var(--accent-amber, #C89B7B)" fill-opacity="0.9" stroke="var(--brand-pine, #243B33)" stroke-width="2.2" />' +
          '<path d="M 81 47 V 38 L 86 36.5" stroke="var(--brand-pine, #243B33)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" />' +
          '<circle cx="79.2" cy="47.5" r="2.1" fill="var(--accent-amber, #C89B7B)" stroke="var(--brand-pine, #243B33)" stroke-width="1.6" />' +
        '</g>';
    } else if (app === 'zdjecia') {
      prop =
        '<g class="bm-prop bm-prop-zdjecia">' +
          '<rect x="67" y="49" width="15" height="18" rx="1.8" fill="var(--bg-surface-solid, #FFFFFF)" stroke="var(--brand-pine, #243B33)" stroke-width="2.2" />' +
          '<rect x="69.5" y="51.5" width="10" height="10" rx="0.8" fill="var(--accent-sky, #6B94A8)" />' +
          '<circle cx="72.5" cy="54.2" r="1.3" fill="var(--accent-amber, #E8C690)" />' +
        '</g>';
    } else if (app === 'warsztat') {
      prop =
        '<g class="bm-prop bm-prop-warsztat">' +
          '<path d="M 73.2 50.5 H 76.8 L 77.4 52.8 A 6.8 6.8 0 0 1 79.4 53.9 L 81.6 52.9 L 83.4 55.9 L 81.6 57.5 A 6.8 6.8 0 0 1 81.6 59.9 L 83.4 61.5 L 81.6 64.5 L 79.4 63.5 A 6.8 6.8 0 0 1 77.4 64.6 L 76.8 66.9 H 73.2 L 72.6 64.6 A 6.8 6.8 0 0 1 70.6 63.5 L 68.4 64.5 L 66.6 61.5 L 68.4 59.9 A 6.8 6.8 0 0 1 68.4 57.5 L 66.6 55.9 L 68.4 52.9 L 70.6 53.9 A 6.8 6.8 0 0 1 72.6 52.8 Z" fill="var(--accent-slate, #64748B)" fill-opacity="0.9" stroke="var(--brand-pine, #243B33)" stroke-width="2" stroke-linejoin="round" />' +
          '<circle cx="75" cy="58.7" r="2.6" fill="var(--accent-amber, #E8C690)" stroke="var(--brand-pine, #243B33)" stroke-width="1.6" />' +
        '</g>';
    }

    return '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true">' + defs + enso + baseBody + eye + prop + paws + '</svg>';
  }

  function finish() {
    if (state.dismissed) return;
    state.dismissed = true;
    clearTimeout(state.minTimer);
    clearTimeout(state.maxTimer);

    document.documentElement.classList.remove('bog-splash-active');
    document.documentElement.classList.add('bog-app-entered');

    if (state.el) {
      state.el.classList.add('is-leaving');
      var elToRemove = state.el;
      state.el = null;
      setTimeout(function () {
        if (elToRemove && elToRemove.parentNode) elToRemove.parentNode.removeChild(elToRemove);
      }, 440);
    }

    window.dispatchEvent(new CustomEvent('bog:splash-done'));
  }

  function tryFinish() {
    if (state.dismissed || !state.dataReady) return;
    var minDur = REDUCED ? 180 : (state.config.minDuration || 980);
    var elapsed = Date.now() - state.mountedAt;
    var wait = Math.max(0, minDur - elapsed);
    clearTimeout(state.minTimer);
    state.minTimer = setTimeout(finish, wait);
  }

  function mount(opts) {
    var cfg = Object.assign({
      app: 'hub',
      prefix: 'Bog',
      suffix: 'aleccy',
      subtitle: '',
      minDuration: 980,
      maxWait: 3800,
      mountId: 'bog-splash-mount'
    }, opts || {});

    state.config = cfg;
    state.mountedAt = Date.now();
    state.dataReady = false;
    state.dismissed = false;

    if (state.el && state.el.parentNode) {
      state.el.parentNode.removeChild(state.el);
    }

    var el = document.createElement('div');
    el.className = 'bog-splash';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-label', cfg.prefix + cfg.suffix);

    el.innerHTML =
      '<div class="bog-splash-inner">' +
        '<div class="bog-splash-lockup">' +
          '<div class="bog-splash-mark">' +
            '<div class="bog-splash-aura"></div>' +
            buildMouseSvg(cfg.app) +
          '</div>' +
          '<div class="bog-splash-brand">' +
            '<div class="bog-wordmark bog-splash-wordmark">' +
              '<span class="bog-prefix">' + cfg.prefix + '</span>' +
              '<span class="bog-suffix">' + cfg.suffix + '</span>' +
            '</div>' +
            (cfg.subtitle ? '<div class="bog-splash-sub">' + cfg.subtitle + '</div>' : '') +
          '</div>' +
        '</div>' +
        '<div class="bog-splash-wait" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
      '</div>';

    var host = document.getElementById(cfg.mountId);
    if (host) {
      host.hidden = false;
      host.innerHTML = '';
      host.appendChild(el);
    } else if (document.body) {
      document.body.insertBefore(el, document.body.firstChild);
    }

    state.el = el;
    document.documentElement.classList.remove('bog-app-entered');
    document.documentElement.classList.add('bog-splash-active');

    clearTimeout(state.maxTimer);
    state.maxTimer = setTimeout(function () {
      state.dataReady = true;
      finish();
    }, REDUCED ? 350 : cfg.maxWait);
  }

  function ready() {
    state.dataReady = true;
    tryFinish();
  }

  function replay() {
    if (!state.config) return;
    mount(state.config);
    ready();
  }

  window.BogMotion = { mount: mount, ready: ready, replay: replay };
})();
