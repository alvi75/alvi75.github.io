// Share links for blog posts: LinkedIn, X, Facebook, copy link (plain links, no third-party scripts).
(function () {
  'use strict';

  const header = document.querySelector('.article-header');
  const body = document.querySelector('.article-body');
  if (!header || !body) return;

  const canonical = document.querySelector('link[rel="canonical"]');
  const url = new URL(canonical ? canonical.getAttribute('href') : location.pathname, 'https://alvi75.github.io').href;
  const title = (document.querySelector('meta[property="og:title"]') || {}).content
    || header.querySelector('h1').textContent.trim();
  const enc = encodeURIComponent;

  const X_ICON = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" focusable="false">'
    + '<path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';

  const targets = [
    { name: 'LinkedIn', icon: '<i class="fab fa-linkedin-in" aria-hidden="true"></i>',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { name: 'X', icon: X_ICON, href: `https://twitter.com/intent/tweet?url=${enc(url)}&text=${enc(title)}` },
    { name: 'Facebook', icon: '<i class="fab fa-facebook-f" aria-hidden="true"></i>',
      href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
  ];

  function copyLink(btn) {
    const done = (label) => {
      btn.lastChild.textContent = label;
      setTimeout(() => { btn.lastChild.textContent = 'Copy link'; }, 1600);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(() => done('Copied'), () => done(url));
    } else {
      done(url);
    }
  }

  function bar(where) {
    const wrap = document.createElement('div');
    wrap.className = 'share-bar';
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Share this post');
    const label = document.createElement('span');
    label.className = 'share-label';
    label.textContent = where === 'end' ? 'Share this post' : 'Share';
    wrap.appendChild(label);
    targets.forEach((t) => {
      const a = document.createElement('a');
      a.className = 'share-btn';
      a.href = t.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', `Share on ${t.name}`);
      a.innerHTML = `${t.icon}<span>${t.name}</span>`;
      wrap.appendChild(a);
    });
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'share-btn';
    copy.innerHTML = '<i class="fas fa-link" aria-hidden="true"></i><span>Copy link</span>';
    copy.addEventListener('click', () => copyLink(copy));
    wrap.appendChild(copy);
    // phones and some browsers have their own share sheet
    if (navigator.share) {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'share-btn';
      more.innerHTML = '<i class="fas fa-share-alt" aria-hidden="true"></i><span>More</span>';
      more.addEventListener('click', () => navigator.share({ title, url }).catch(() => {}));
      wrap.appendChild(more);
    }
    return wrap;
  }

  header.appendChild(bar('top'));
  body.appendChild(bar('end'));
})();
