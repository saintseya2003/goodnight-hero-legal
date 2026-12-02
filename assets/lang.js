/* Goodnight Hero — Minimal client-side language switcher (?lang=fr|en|es) & mailto helper.
   Zero cookies, zero storage tracking, zero third-party requests. */
(function () {
  var SUPPORTED = ['fr', 'en', 'es'];

  function normalizeLang(value) {
    if (!value) return null;
    var shortCode = String(value).toLowerCase().trim().slice(0, 2);
    return SUPPORTED.indexOf(shortCode) !== -1 ? shortCode : null;
  }

  function detectInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var fromQuery = normalizeLang(params.get('lang'));
      if (fromQuery) return fromQuery;
    } catch (_) {
      // Ignore URLSearchParams errors on older browsers
    }
    var navLangs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    for (var i = 0; i < navLangs.length; i++) {
      var detected = normalizeLang(navLangs[i]);
      if (detected) return detected;
    }
    return 'fr';
  }

  function buildSupportHref(lang) {
    var user = ['allantirloy', 'goodnighthero'].join('+');
    var host = ['gmail', 'com'].join('.');
    var subjects = {
      fr: 'Goodnight Hero — Support',
      en: 'Goodnight Hero — Support',
      es: 'Goodnight Hero — Soporte',
    };
    var bodies = {
      fr: 'Bonjour,\n\nMa question concerne Goodnight Hero :\n\n(Indiquez si besoin votre modèle d’appareil et la version iOS.)\n',
      en: 'Hello,\n\nMy question about Goodnight Hero:\n\n(If helpful, include your device model and iOS version.)\n',
      es: 'Hola,\n\nMi consulta sobre Goodnight Hero:\n\n(Si es útil, indica tu modelo de dispositivo y versión de iOS.)\n',
    };
    var subject = encodeURIComponent(subjects[lang] || subjects.fr);
    var body = encodeURIComponent(bodies[lang] || bodies.fr);
    return 'mailto:' + user + '@' + host + '?subject=' + subject + '&body=' + body;
  }

  function applyLang(lang, updateUrl) {
    var active = normalizeLang(lang) || 'fr';
    document.documentElement.lang = active;

    var titleMeta = document.body.getAttribute('data-title-' + active);
    if (titleMeta) {
      document.title = titleMeta;
    }

    var blocks = document.querySelectorAll('[data-lang]');
    for (var i = 0; i < blocks.length; i++) {
      var el = blocks[i];
      el.hidden = el.getAttribute('data-lang') !== active;
    }

    var buttons = document.querySelectorAll('[data-set-lang]');
    for (var j = 0; j < buttons.length; j++) {
      var btn = buttons[j];
      var isCurrent = btn.getAttribute('data-set-lang') === active;
      btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
    }

    var internalLinks = document.querySelectorAll('a[data-keep-lang]');
    for (var k = 0; k < internalLinks.length; k++) {
      var link = internalLinks[k];
      var baseHref = link.getAttribute('data-base-href') || link.getAttribute('href').split('?')[0];
      link.setAttribute('data-base-href', baseHref);
      link.setAttribute('href', baseHref + '?lang=' + active);
    }

    var contactLinks = document.querySelectorAll('[data-support-contact]');
    for (var m = 0; m < contactLinks.length; m++) {
      contactLinks[m].setAttribute('href', buildSupportHref(active));
    }

    if (updateUrl && window.history && window.history.replaceState) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('lang', active);
        window.history.replaceState(null, '', url.toString());
      } catch (_) {
        // Ignore history errors on file://
      }
    }
  }

  function init() {
    var initial = detectInitialLang();
    applyLang(initial, false);

    var buttons = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function (event) {
        var chosen = event.currentTarget.getAttribute('data-set-lang');
        applyLang(chosen, true);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
