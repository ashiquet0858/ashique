/*
 * Core behaviours for the portfolio.
 * Everything here is progressive enhancement: the page must stay fully usable if this file never runs.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }
  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }
  var prefersReducedMotion =
    !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme toggle ---------- */
  var themeButton = $('#theme-toggle');
  var themeMeta = $('meta[name="theme-color"]');

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function syncThemeUi() {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    if (themeButton) {
      themeButton.setAttribute('aria-label', 'Switch to ' + next + ' theme');
      themeButton.setAttribute('title', 'Switch to ' + next + ' theme');
    }
    if (themeMeta) {
      var background = window.getComputedStyle(document.body).backgroundColor;
      if (background && background !== 'rgba(0, 0, 0, 0)') themeMeta.setAttribute('content', background);
    }
  }

  function setTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) {
      try {
        window.localStorage.setItem('theme', theme);
      } catch (e) {
        /* storage unavailable: the choice simply lasts for this page view */
      }
    }
    syncThemeUi();
  }

  if (themeButton) {
    themeButton.addEventListener('click', function () {
      setTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    });
  }

  // Follow the system preference live, but only until the visitor makes an explicit choice.
  if (window.matchMedia) {
    var scheme = window.matchMedia('(prefers-color-scheme: dark)');
    var onSchemeChange = function (event) {
      var stored = null;
      try {
        stored = window.localStorage.getItem('theme');
      } catch (e) {
        /* ignore */
      }
      if (stored !== 'light' && stored !== 'dark') setTheme(event.matches ? 'dark' : 'light', false);
    };
    if (scheme.addEventListener) scheme.addEventListener('change', onSchemeChange);
    else if (scheme.addListener) scheme.addListener(onSchemeChange);
  }
  syncThemeUi();

  /* ---------- Mobile navigation ---------- */
  var navButton = $('#nav-toggle');
  var nav = $('#site-nav');

  if (navButton && nav) {
    var isOpen = function () {
      return navButton.getAttribute('aria-expanded') === 'true';
    };
    var setNav = function (open, restoreFocus) {
      navButton.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
      if (!open && restoreFocus) navButton.focus();
    };

    navButton.addEventListener('click', function () {
      setNav(!isOpen());
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest && event.target.closest('a')) setNav(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isOpen()) setNav(false, true);
    });
    document.addEventListener('click', function (event) {
      if (isOpen() && !nav.contains(event.target) && !navButton.contains(event.target)) setNav(false);
    });
    // If the layout changes so the toggle disappears (e.g. rotating a tablet), reset the open state.
    window.addEventListener('resize', function () {
      if (isOpen() && window.getComputedStyle(navButton).display === 'none') setNav(false);
    });
  }

  /* ---------- Current-section highlighting (aria-current on nav links) ---------- */
  var navLinks = $$('#site-nav a[href^="#"]').filter(function (link) {
    return link.getAttribute('href').length > 1;
  });
  var sections = navLinks.map(function (link) {
    try {
      return document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)));
    } catch (e) {
      return null;
    }
  });

  if (navLinks.length) {
    var ticking = false;
    var updateCurrent = function () {
      ticking = false;
      var readingLine = window.innerHeight * 0.3;
      var active = -1;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i] && sections[i].getBoundingClientRect().top <= readingLine) active = i;
      }
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) active = sections.length - 1;
      navLinks.forEach(function (link, index) {
        if (index === active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };
    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateCurrent);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', updateCurrent);
    updateCurrent();
  }

  /* ---------- Reveal on scroll ----------
   * CSS may only hide [data-reveal] elements under `html.reveal-on`, which is added here and nowhere else.
   * If this script fails, or the visitor prefers reduced motion, everything simply stays visible. */
  var revealTargets = $$('[data-reveal]');
  if (revealTargets.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    root.classList.add('reveal-on');
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
    );
    revealTargets.forEach(function (element) {
      observer.observe(element);
    });
    window.addEventListener('beforeprint', function () {
      revealTargets.forEach(function (element) {
        element.classList.add('is-visible');
      });
    });
  }

  /* ---------- Dynamic facts ---------- */
  // <span data-years-since="2020-03">6</span>  -> whole years elapsed since that month
  $$('[data-years-since]').forEach(function (element) {
    var parts = element.getAttribute('data-years-since').split('-');
    var start = new Date(Number(parts[0]), (Number(parts[1]) || 1) - 1, 1);
    var years = Math.floor((Date.now() - start.getTime()) / 31557600000);
    if (years > 0) element.textContent = String(years);
  });
  // <span data-current-year>2026</span>
  $$('[data-current-year]').forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });

  /* ---------- Copy to clipboard ----------
   * <button type="button" data-copy="text"><span data-copy-label>Copy email</span></button>
   * <span class="sr-only" role="status" data-copy-status></span> */
  var copyStatus = $('[data-copy-status]');

  function announce(message) {
    if (!copyStatus) return;
    copyStatus.textContent = '';
    window.setTimeout(function () {
      copyStatus.textContent = message;
    }, 30);
  }

  function legacyCopy(text) {
    var field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.top = '-1000px';
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(field);
    return ok;
  }

  $$('[data-copy]').forEach(function (button) {
    button.addEventListener('click', function () {
      var text = button.getAttribute('data-copy');
      var label = $('[data-copy-label]', button);
      var original = label ? label.textContent : '';
      var finish = function (ok) {
        announce(ok ? 'Copied to clipboard' : 'Copy failed. Please copy it manually.');
        if (label) {
          label.textContent = ok ? 'Copied' : 'Copy failed';
          window.setTimeout(function () {
            label.textContent = original;
          }, 2000);
        }
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () {
            finish(true);
          },
          function () {
            finish(legacyCopy(text));
          }
        );
      } else {
        finish(legacyCopy(text));
      }
    });
  });
})();
