/* ==========================================================================
   BOGALECCY — SYNCHRONIZACJA MOTYWU SPOKÓJ (calm) / PRO (pro) — ANTI-FOUC
   Ładuj synchronicznie w <head> przed stylami aplikacji.
   ZASADA: Brak auto-przełączania w Pro z prefers-color-scheme: dark.
   Domyślny stan przy braku zapisanego wyboru to zawsze "calm" (Spokój).
   ========================================================================== */
(function () {
  var COOKIE_NAME = 'bog_theme';

  function readCookie(name) {
    var match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
  }

  function normalize(val) {
    if (val === 'pro' || val === 'dark') return 'pro';
    return 'calm';
  }

  var saved = readCookie(COOKIE_NAME)
    || localStorage.getItem('fin_mode_v3')
    || localStorage.getItem('bog_theme');

  var theme = saved ? normalize(saved) : 'calm';

  document.documentElement.setAttribute('data-theme', theme);

  function syncThemeColor(t) {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'pro' ? '#111614' : '#F5F4F0');
  }
  syncThemeColor(theme);

  window.getBogTheme = function () {
    return document.documentElement.getAttribute('data-theme') || 'calm';
  };

  window.setBogTheme = function (next) {
    var t = normalize(next);
    document.documentElement.setAttribute('data-theme', t);
    try {
      localStorage.setItem('bog_theme', t);
      localStorage.setItem('fin_mode_v3', t);
    } catch (e) {}

    var parts = [
      COOKIE_NAME + '=' + t,
      'path=/',
      'max-age=31536000',
      'SameSite=Lax'
    ];
    if (location.hostname === 'bogaleccy.com' || location.hostname.endsWith('.bogaleccy.com')) {
      parts.push('domain=.bogaleccy.com');
    }
    if (location.protocol === 'https:') {
      parts.push('Secure');
    }
    document.cookie = parts.join('; ');

    syncThemeColor(t);
    window.dispatchEvent(new CustomEvent('bog:theme-change', { detail: { theme: t } }));
  };
})();
