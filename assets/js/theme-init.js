/* Runs in <head> before first paint: apply the saved (or system) colour scheme and flag JS support. */
(function () {
  var root = document.documentElement;
  var theme = null;
  try {
    theme = window.localStorage.getItem('theme');
  } catch (e) {
    /* storage can be blocked (private mode, file://); fall back to the system preference */
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  root.setAttribute('data-theme', theme);
  root.classList.add('js');
})();
