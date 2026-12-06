(function () {
  var content = document.getElementById('article-content');
  if (!content) return;

  var headings = content.querySelectorAll('h2, h3');
  var tocNav = document.getElementById('toc-nav');
  var tocWrap = document.getElementById('article-toc');

  if (headings.length >= 3 && tocNav && tocWrap) {
    tocWrap.hidden = false;
    headings.forEach(function (heading, index) {
      if (!heading.id) {
        heading.id = 'section-' + (index + 1);
      }
      var a = document.createElement('a');
      a.href = '#' + heading.id;
      a.textContent = heading.textContent;
      if (heading.tagName === 'H3') {
        a.className = 'toc-h3';
      }
      tocNav.appendChild(a);
    });
  }

  var pres = content.querySelectorAll('pre');
  pres.forEach(function (pre) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy';
    btn.textContent = 'Copy';
    btn.addEventListener('click', function () {
      var code = pre.querySelector('code');
      var text = code ? code.innerText : pre.innerText;
      navigator.clipboard.writeText(text).then(function () {
        btn.textContent = 'Copied';
        setTimeout(function () {
          btn.textContent = 'Copy';
        }, 1500);
      });
    });
    pre.appendChild(btn);
  });

  content.querySelectorAll('img').forEach(function (img) {
    if (!img.hasAttribute('loading')) {
      img.setAttribute('loading', 'lazy');
    }
  });
})();