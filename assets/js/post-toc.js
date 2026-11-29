// One contents list per blog post: a sticky side list on wide screens, a fold-out box on phones.
// Built from the article's headings; replaces the hand-written contents box when it runs.
(function () {
  'use strict';

  const body = document.querySelector('.article-body');
  const container = document.querySelector('.article-container');
  if (!body || !container) return;

  // chapters (h2.chapter) hold parts (h2) and papers (h3.paper); posts without chapters list their h2s
  const all = Array.from(body.querySelectorAll('h2[id], h3.paper[id]'))
    .filter((h) => !h.closest('.toc') && h.id !== 'contents');
  if (all.length < 2) return;
  const chaptered = all.some((h) => h.classList.contains('chapter'));
  const items = [];
  all.forEach((h) => {
    const top = chaptered ? (h.classList.contains('chapter') || 'tocTop' in h.dataset) : true;
    if (top) items.push({ head: h, kids: [] });
    else if (items.length) items[items.length - 1].kids.push({ head: h });
  });

  const label = (h) => (h.dataset.tocLabel || h.textContent).trim();

  function list(cls) {
    const ol = document.createElement('ol');
    ol.className = cls;
    items.forEach((it) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${it.head.id}`;
      a.textContent = label(it.head);
      li.appendChild(a);
      if (it.kids.length) {
        const sub = document.createElement('ol');
        it.kids.forEach((k) => {
          const kli = document.createElement('li');
          const ka = document.createElement('a');
          ka.href = `#${k.head.id}`;
          ka.textContent = label(k.head);
          kli.appendChild(ka);
          sub.appendChild(kli);
        });
        li.appendChild(sub);
      }
      ol.appendChild(li);
    });
    return ol;
  }

  // wide screens: side list next to the article
  const layout = document.createElement('div');
  layout.className = 'post-layout';
  container.parentNode.insertBefore(layout, container);
  const aside = document.createElement('aside');
  aside.className = 'side-toc';
  aside.setAttribute('aria-label', 'On this page');
  const title = document.createElement('div');
  title.className = 'side-toc-title';
  title.textContent = 'On this page';
  aside.appendChild(title);
  const sideList = list('side-toc-list');
  aside.appendChild(sideList);
  layout.appendChild(aside);
  layout.appendChild(container);

  // phones: one fold-out box under the header
  const details = document.createElement('details');
  details.className = 'toc-mobile';
  const summary = document.createElement('summary');
  summary.textContent = 'Contents';
  details.appendChild(summary);
  details.appendChild(list('toc-mobile-list'));
  const header = container.querySelector('.article-header');
  if (header) header.insertAdjacentElement('afterend', details);
  details.addEventListener('click', (e) => { if (e.target.closest('a')) details.open = false; });

  document.body.classList.add('has-js-toc');

  // mark the section being read; open only the current chapter in the side list
  const flat = [];
  sideList.querySelectorAll(':scope > li').forEach((li, i) => {
    flat.push({ a: li.querySelector('a'), head: items[i].head, li, top: true });
    li.querySelectorAll(':scope > ol a').forEach((a, k) => flat.push({ a, head: items[i].kids[k].head, li, top: false }));
  });
  let queued = false;
  function mark() {
    queued = false;
    const line = window.innerHeight * 0.3;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let cur = -1;
    flat.forEach((f, i) => { if (f.head.getBoundingClientRect().top < line) cur = i; });
    if (atEnd) cur = flat.length - 1;
    const curLi = cur >= 0 ? flat[cur].li : null;
    flat.forEach((f, i) => f.a.classList.toggle('is-current', i === cur));
    sideList.querySelectorAll(':scope > li').forEach((li) => li.classList.toggle('is-open', li === curLi));
    const link = cur >= 0 ? flat[cur].a : null;
    if (link && aside.offsetParent) {
      const box = aside.getBoundingClientRect();
      const r = link.getBoundingClientRect();
      if (r.top < box.top + 40 || r.bottom > box.bottom - 16) aside.scrollTop += r.top - box.top - box.height / 3;
    }
  }
  window.addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(mark); }
  }, { passive: true });
  window.addEventListener('resize', mark);
  mark();
})();
