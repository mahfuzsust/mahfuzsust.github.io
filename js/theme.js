(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var themeBtn = document.getElementById('theme-toggle');

  if (toggle && header) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function applyTheme(mode) {
    if (mode === 'light' || mode === 'dark') {
      document.documentElement.setAttribute('data-theme', mode);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  function cycleTheme() {
    var current = document.documentElement.getAttribute('data-theme');
    var next = current === 'light' ? 'dark' : current === 'dark' ? '' : 'light';
    if (next) {
      localStorage.setItem('theme', next);
    } else {
      localStorage.removeItem('theme');
    }
    applyTheme(next);
  }

  var saved = localStorage.getItem('theme');
  if (saved) applyTheme(saved);

  if (themeBtn) {
    themeBtn.addEventListener('click', cycleTheme);
  }

  if (nav) {
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A' && header.classList.contains('is-open')) {
        header.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }
})();