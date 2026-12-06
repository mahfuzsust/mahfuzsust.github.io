(function () {
  var content = document.getElementById('article-content');
  if (!content) return;

  var headings = content.querySelectorAll('h2, h3');
  var tocNav = document.getElementById('toc-nav');
  var tocWrap = document.getElementById('article-toc');

  var layout = tocWrap && tocWrap.closest('.article-layout');

  if (headings.length >= 3 && tocNav && tocWrap) {
    tocWrap.hidden = false;
    if (layout) layout.classList.add('article-layout--with-toc');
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

  function attachCopyButton(container, getText) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy';
    btn.textContent = 'Copy';
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(getText()).then(function () {
        btn.textContent = 'Copied';
        setTimeout(function () {
          btn.textContent = 'Copy';
        }, 1500);
      });
    });
    container.appendChild(btn);
  }

  content.querySelectorAll('figure.highlight').forEach(function (figure) {
    attachCopyButton(figure, function () {
      var codePre = figure.querySelector('td.code pre');
      return codePre ? codePre.innerText : figure.innerText;
    });
  });

  content.querySelectorAll('pre').forEach(function (pre) {
    if (pre.closest('figure.highlight') || pre.closest('td.gutter')) {
      return;
    }
    attachCopyButton(pre, function () {
      return pre.innerText;
    });
  });

  content.querySelectorAll('img').forEach(function (img) {
    if (!img.hasAttribute('loading')) {
      img.setAttribute('loading', 'lazy');
    }
  });
})();