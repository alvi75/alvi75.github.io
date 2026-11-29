// Copy buttons for code blocks in blog posts (text diagrams are left alone).
(function () {
  'use strict';

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((resolve, reject) => {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      if (ok) resolve(); else reject(new Error('copy failed'));
    });
  }

  // if copying is blocked, select the code so the reader can copy it by hand
  function selectCode(code) {
    const range = document.createRange();
    range.selectNodeContents(code);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function addButton(pre) {
    const code = pre.querySelector('code');
    if (!code) return;
    const wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'code-copy';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy code to clipboard');
    wrap.appendChild(btn);
    let timer = null;
    const show = (label) => {
      btn.textContent = label;
      clearTimeout(timer);
      timer = setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
    };
    btn.addEventListener('click', () => {
      copyText(code.textContent)
        .then(() => show('Copied'))
        .catch(() => { selectCode(code); show('Selected'); });
    });
  }

  function init() {
    document.querySelectorAll('.article-body pre:not(.diagram)').forEach(addButton);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
