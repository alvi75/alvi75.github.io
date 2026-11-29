// Figures for blog/harness-a-to-z.html.
// Labels are the words used in the post. Token counts are the post's made-up example (Parts 4 and 9).
(function () {
  'use strict';
  const V = window.PaperViz;
  if (!V) return;
  const { svg, html, REDUCED } = V;

  const COL = {
    amber: '#fbbf24', blue: '#3987e5', blueSoft: '#7fb0ee', green: '#199e70', orange: '#d95926',
    red: '#c43535', grey: '#5b5b58', line: 'rgba(255, 255, 255, 0.18)', text: '#f0efec',
    text2: '#c3c2b7', muted: '#898781', box: '#1d1d1c',
  };
  const NARROW = 620;
  const fmt = (n) => n.toLocaleString('en-US');

  /* shared pieces */

  function slot(fig, cls) {
    const node = html('div', cls);
    fig.insertBefore(node, fig.querySelector('figcaption'));
    return node;
  }

  // draws into one plot and redraws when the figure crosses the narrow breakpoint
  function responsive(fig, draw) {
    const plot = slot(fig, 'pv-plot pv-diagram');
    fig.classList.add('is-ready');
    let mode = null;
    const render = () => {
      const narrow = plot.clientWidth < NARROW;
      if (narrow === mode) return;
      mode = narrow;
      plot.textContent = '';
      draw(plot, narrow);
      const drawn = plot.querySelector('svg');
      if (drawn) drawn.classList.toggle('is-narrow', narrow);
    };
    render();
    window.addEventListener('resize', render);
  }

  function canvas(plot, w, h, label, markerId, markerColor) {
    const s = svg('svg', { viewBox: `0 0 ${w} ${h}`, class: 'hx-svg', role: 'img', 'aria-label': label }, plot);
    if (markerId) {
      const m = svg('marker', { id: markerId, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7,
        markerHeight: 7, orient: 'auto-start-reverse' }, svg('defs', {}, s));
      svg('path', { d: 'M0,0 L10,5 L0,10 z', fill: markerColor || COL.muted }, m);
    }
    return s;
  }

  function text(parent, x, y, str, o) {
    const opts = o || {};
    const t = svg('text', { x, y, 'text-anchor': opts.anchor || 'start', 'font-size': opts.size || 12,
      'font-weight': opts.weight || 400, fill: opts.fill || COL.text2 }, parent);
    if (opts.mono) t.setAttribute('font-family', 'Menlo, Consolas, monospace');
    t.textContent = str;
    return t;
  }

  // a box with a bold first line and plain lines under it; optional icon (above, or left when narrow) and step number
  function box(s, x, y, w, h, lines, o) {
    const opts = o || {};
    const g = svg('g', { class: 'hx-box' }, s);
    const rect = svg('rect', { x, y, width: w, height: h, rx: 6, fill: opts.fill || COL.box,
      stroke: opts.stroke || COL.line, 'stroke-width': 1.3 }, g);
    const lh = opts.lh || 17;
    let cx = x + w / 2;
    let top = y + (h - lh * lines.length) / 2 + 12;
    if (opts.icon) {
      const size = 24;
      let iy = y + (h - size) / 2;
      let ix = x + 12;
      if (opts.iconLeft) {
        cx = x + 44 + (w - 52) / 2;
      } else {
        const groupTop = y + (h - (size + 8 + lh * lines.length)) / 2;
        iy = groupTop;
        ix = cx - size / 2;
        top = groupTop + size + 8 + 12;
      }
      svg('image', { href: `/assets/img/icons/${opts.icon}.png`, x: ix, y: iy, width: size, height: size }, g);
    }
    lines.forEach((ln, i) => text(g, cx, top + i * lh, ln, { anchor: 'middle', size: i ? (opts.fs || 12) : (opts.fs0 || 13),
      weight: i ? 400 : 600, fill: i ? COL.text2 : COL.text }));
    if (opts.num) {
      const big = opts.iconLeft || opts.fs0 > 13;
      svg('circle', { cx: x + 2, cy: y + 2, r: big ? 11 : 10, fill: COL.box, stroke: COL.amber, 'stroke-width': 1.5 }, g);
      text(g, x + 2, y + (big ? 6.5 : 6), String(opts.num), { anchor: 'middle', size: big ? 13 : 11, weight: 700, fill: COL.amber });
    }
    return { g, rect };
  }

  // dark or light text, whichever reads better on the given background
  function ink(bg) {
    const lum = (hex) => {
      const c = hex.replace('#', '').match(/../g).map((v) => parseInt(v, 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const l = lum(bg);
    return (l + 0.05) / (lum('#10100f') + 0.05) > (lum('#f0efec') + 0.05) / (l + 0.05) ? '#10100f' : COL.text;
  }

  function arrow(s, d, id, o) {
    const opts = o || {};
    return svg('path', { d, fill: 'none', stroke: opts.color || COL.muted, 'stroke-width': 1.5,
      'marker-end': `url(#${id})`, class: opts.flow && !REDUCED ? 'pv-flow' : '' }, s);
  }

  function setPressed(buttons, i) {
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  }

  // steps through states while the figure is on screen, until the reader takes over
  function autoplay(fig, count, go, ms, loop, bar) {
    const state = { i: 0 };
    if (REDUCED || !('IntersectionObserver' in window)) return state;
    let timer = null;
    let stopped = false;
    let visible = false;
    const button = html('button', 'hx-play', bar, 'Pause');
    button.type = 'button';
    const pause = () => { clearInterval(timer); timer = null; };
    const start = () => { if (!stopped && visible && !timer) timer = setInterval(tick, ms); };
    const stop = () => { stopped = true; pause(); button.textContent = 'Play'; };
    function tick() {
      if (!loop && state.i >= count - 1) { stop(); button.textContent = 'Replay'; return; }
      state.i = (state.i + 1) % count;
      go(state.i);
    }
    button.addEventListener('click', () => {
      if (!stopped) { stop(); return; }
      if (button.textContent === 'Replay') { state.i = 0; go(0); }
      stopped = false;
      button.textContent = 'Pause';
      start();
    });
    new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        visible = e.isIntersecting;
        if (visible) start(); else pause();
      });
    }, { threshold: 0.35 }).observe(fig);
    state.stop = stop;
    return state;
  }

  /* Figure 1: the harness layers (Part 1) */

  function layers(fig) {
    let shown = false;
    responsive(fig, (plot, narrow) => {
      const W = narrow ? 320 : 700;
      const H = narrow ? 296 : 252;
      const s = canvas(plot, W, H, "Three nested boxes: your harness, then the tool's harness, then the model.");
      const spec = narrow ? [
        { x: 4, y: 4, w: 312, h: 288, c: COL.amber, f: 'rgba(251, 191, 36, 0.05)', dy: 24,
          lines: [['YOUR HARNESS'], ['(you build it for your project)'], ['rule files, settings, extra tools,'], ['tests, checks']] },
        { x: 16, y: 94, w: 288, h: 186, c: COL.blue, f: 'rgba(57, 135, 229, 0.08)', dy: 24,
          lines: [["THE TOOL'S HARNESS"], ["(built by the tool's makers)"], ['the loop, built-in instructions,'], ['built-in tools']] },
        { x: 28, y: 186, w: 264, h: 80, c: COL.text2, f: '#252524', dy: 34,
          lines: [['MODEL'], ['(built by the AI company)']] },
      ] : [
        { x: 6, y: 6, w: 688, h: 240, c: COL.amber, f: 'rgba(251, 191, 36, 0.05)', dy: 28,
          lines: [['YOUR HARNESS', '  (you build it for your project)'], ['rule files, settings, extra tools, tests, checks']] },
        { x: 46, y: 72, w: 608, h: 162, c: COL.blue, f: 'rgba(57, 135, 229, 0.08)', dy: 28,
          lines: [["THE TOOL'S HARNESS", "  (built by the tool's makers)"], ['the loop, built-in instructions, built-in tools']] },
        { x: 86, y: 142, w: 528, h: 78, c: COL.text2, f: '#252524', dy: 44,
          lines: [['MODEL', '  (built by the AI company)']] },
      ];
      const groups = spec.map((L) => {
        const g = svg('g', { class: 'pv-fade' }, s);
        svg('rect', { x: L.x, y: L.y, width: L.w, height: L.h, rx: 8, fill: L.f, stroke: L.c, 'stroke-width': 1.4 }, g);
        L.lines.forEach((runs, i) => {
          const t = text(g, L.x + 16, L.y + L.dy + i * (narrow ? 18 : 17), '', { size: narrow ? 13.5 : 12.5 });
          runs.forEach((run, k) => {
            const title = i === 0 && k === 0;
            const span = svg('tspan', { 'font-weight': title ? 700 : 400,
              fill: title ? L.c : (i === 0 ? COL.text2 : COL.muted) }, t);
            span.textContent = run;
          });
          if (narrow && i === 1) t.firstChild.setAttribute('fill', COL.text2);
        });
        return g;
      });
      if (shown || REDUCED) return;
      groups.forEach((g) => { g.style.opacity = 0; });
      V.onVisible(fig, () => {
        shown = true;
        groups.slice().reverse().forEach((g, i) => V.later(() => { g.style.opacity = 1; }, 120 + i * 260));
      });
    });
  }

  /* Figure 2: the agent loop (Part 2) */

  const LOOP = [
    ['Build the request', 'tools, instructions,', 'task, history'],
    ['Call the model', 'it asks for a tool,', 'or says it is done'],
    ['Check and run', 'safety check, then', 'run the tool'],
    ['Add the result', 'add it to the history'],
    ['Done?', 'no: go again', 'yes: hand in the fix'],
  ];
  const LOOP_ICONS = ['memo', 'robot', 'shield', 'scroll', 'check-mark-button'];

  function loop(fig) {
    let active = 0;
    let paused = false;
    let parts = null;
    const paint = () => {
      if (!parts) return;
      parts.boxes.forEach((b, i) => {
        const on = !REDUCED && i === active;
        b.rect.setAttribute('stroke', on ? COL.amber : COL.line);
        b.rect.setAttribute('fill', on ? 'rgba(251, 191, 36, 0.10)' : COL.box);
      });
      parts.arrows.forEach((a, i) => {
        const on = !REDUCED && i === active;
        a.setAttribute('stroke', on ? COL.amber : COL.muted);
        a.setAttribute('marker-end', `url(#${on ? 'loop-head-on' : 'loop-head'})`);
        a.classList.toggle('pv-flow', on);
      });
    };
    let button = null;
    if (!REDUCED) {
      const bar = slot(fig, 'pv-bar');
      button = html('button', 'hx-play', bar, 'Pause');
      button.type = 'button';
      button.addEventListener('click', () => {
        paused = !paused;
        button.textContent = paused ? 'Play' : 'Pause';
      });
    }
    responsive(fig, (plot, narrow) => {
      const W = narrow ? 320 : 700;
      const H = narrow ? 470 : 322;
      const s = canvas(plot, W, H, 'The agent loop: build the request, call the model, check and run, add the result, then done or go again.',
        'loop-head', COL.muted);
      const m = svg('marker', { id: 'loop-head-on', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7,
        markerHeight: 7, orient: 'auto-start-reverse' }, s.querySelector('defs'));
      svg('path', { d: 'M0,0 L10,5 L0,10 z', fill: COL.amber }, m);
      let pos;
      let paths;
      if (narrow) {
        pos = [8, 104, 200, 296, 392].map((y) => [72, y]);
        paths = ['M188,78 L188,100', 'M188,174 L188,196', 'M188,270 L188,292', 'M188,366 L188,388',
          'M72,427 L30,427 L30,43 L68,43'];
      } else {
        pos = [[8, 14], [252, 14], [496, 14], [496, 214], [8, 214]];
        paths = ['M204,64 L248,64', 'M448,64 L492,64', 'M594,114 L594,210', 'M496,264 L208,264', 'M106,214 L106,118'];
      }
      const bw = narrow ? 232 : 196;
      const bh = narrow ? 70 : 100;
      const arrows = paths.map((d) => arrow(s, d, 'loop-head'));
      const big = narrow ? { fs0: 14, fs: 13.5, lh: 18, iconLeft: true } : {};
      const boxes = LOOP.map((lines, i) => box(s, pos[i][0], pos[i][1], bw, bh, lines,
        { ...big, icon: LOOP_ICONS[i], num: i < 4 ? i + 1 : 0 }));
      parts = { boxes, arrows };
      paint();
    });
    if (REDUCED || !('IntersectionObserver' in window)) return;
    let timer = null;
    new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting && !timer) {
          timer = setInterval(() => {
            if (paused) return;
            active = (active + 1) % LOOP.length;
            paint();
          }, 1300);
        }
        if (!e.isIntersecting) { clearInterval(timer); timer = null; }
      });
    }, { threshold: 0.3 }).observe(fig);
  }

  /* Figure 3: the request grows (Part 4) */

  const SETUP = [
    { name: 'TOOLS', tokens: 21000, color: COL.blue,
      note: 'Descriptions of every tool the model may use. Built-in tools 6,000 + tools from outside servers 15,000.' },
    { name: 'INSTRUCTIONS + TASK', tokens: 13000, color: COL.blueSoft,
      note: "the harness's instructions 9,000 + a list of skills 1,500 + the project's rules file 2,000 + the bug report itself, only 500." },
  ];
  const STEPS = [['grep', 1150], ['open file', 9750], ['web search', 2450], ['edit', 400], ['tests', 2050]];
  function block(track, b, tip, scale) {
    const node = html('div', 'hx-block', track);
    node.style.width = (100 * b.tokens) / scale + '%';
    const lab = html('span', 'hx-label', node, b.name);
    V.bindTip(node, tip);
    node.removeAttribute('tabindex');
    return { node, lab };
  }

  function fitLabels(root) {
    root.querySelectorAll('.hx-block').forEach((n) => {
      const lab = n.querySelector('.hx-label');
      if (lab) lab.classList.toggle('is-hidden', lab.offsetWidth > n.clientWidth - 2);
    });
  }

  function request(fig) {
    const bar = slot(fig, 'pv-bar');
    const legend = slot(fig, 'pv-legend');
    const rowsNode = slot(fig, 'hx-rows');
    const totals = slot(fig, 'hx-totals');
    fig.classList.add('is-ready');
    V.legend(legend, [
      { name: 'TOOLS', color: COL.blue, shape: 'bar' },
      { name: 'INSTRUCTIONS + TASK', color: COL.blueSoft, shape: 'bar' },
      { name: 'earlier steps, sent again', color: COL.grey, shape: 'bar' },
      { name: 'new this call', color: COL.amber, shape: 'bar' },
    ]);
    const calls = [];
    for (let c = 1; c <= 6; c++) {
      const row = html('div', 'hx-row', rowsNode);
      html('div', '', row, `Call ${c}`);
      const track = html('div', 'hx-track', row);
      let total = 0;
      SETUP.forEach((b) => {
        const { node } = block(track, b, () => ({ title: b.name, rows: [{ value: fmt(b.tokens), label: 'tokens' }], note: b.note }), 50000);
        node.style.backgroundColor = b.color;
        total += b.tokens;
      });
      STEPS.slice(0, c - 1).forEach(([name, tokens], i) => {
        const fresh = i === c - 2;
        const { node } = block(track, { name, tokens }, () => ({ title: name,
          rows: [{ value: fmt(tokens), label: 'tokens' }], note: fresh ? 'New this call.' : 'Sent again.' }), 50000);
        node.style.backgroundColor = fresh ? COL.amber : COL.grey;
        if (!fresh) node.style.color = COL.text;
        total += tokens;
      });
      html('div', 'hx-num', row, `= ${fmt(total)}`);
      calls.push({ row, total });
    }
    const read = html('span', '', totals, 'The model has read');
    const readNum = html('strong', '', read);
    const exist = html('span', '', totals, 'Text that exists');
    const existNum = html('strong', '', exist);
    html('span', 'hx-seg-label', bar, 'Call');
    const seg = V.segmented(bar, calls.map((_, i) => String(i + 1)), '1', (name) => {
      if (play.stop) play.stop();
      show(Number(name) - 1);
    }, 'Show the request up to this call');
    function show(k) {
      calls.forEach((c, i) => c.row.classList.toggle('is-off', i > k));
      readNum.textContent = fmt(calls.slice(0, k + 1).reduce((a, c) => a + c.total, 0));
      existNum.textContent = fmt(calls[k].total);
      setPressed(seg.buttons, k);
    }
    const play = autoplay(fig, 6, show, 1500, false, bar);
    show(REDUCED ? 5 : 0);
    if (REDUCED) setPressed(seg.buttons, 5);
    fitLabels(rowsNode);
    window.addEventListener('resize', () => fitLabels(rowsNode));
  }

  /* Figure 4: tool search (Part 6) */

  function toolSearch(fig) {
    let step = 0;
    let parts = null;
    const bar = slot(fig, 'pv-bar');
    const names = ['Step 1', 'Step 2', 'Step 3', 'Step 4'];
    const seg = V.segmented(bar, names, names[0], (n) => {
      if (play.stop) play.stop();
      step = names.indexOf(n);
      paint(true);
    }, 'Tool search steps');

    function paint(animate) {
      setPressed(seg.buttons, step);
      if (!parts) return;
      const p = parts;
      p.target.setAttribute('fill', step >= 2 ? COL.amber : COL.grey);
      p.targetLabel.style.opacity = step === 2 ? 1 : 0;
      p.ask.style.opacity = step === 1 || step === 3 ? 1 : 0;
      p.askText.textContent = step === 3 ? 'web_search' : 'tool_search("search the web")';
      p.endLabel.style.opacity = step >= 2 ? 1 : 0;
      p.searchBlock.setAttribute('stroke', step === 1 ? COL.amber : 'none');
      p.newBlock.querySelector('rect').setAttribute('fill', step === 3 ? COL.amber : '#8a6a1a');
      clearTimeout(p.timer);
      const home = `translate(${p.from[0]}px, ${p.from[1]}px)`;
      p.mover.style.transition = 'none';
      p.mover.style.transform = home;
      p.mover.style.opacity = 0;
      if (step < 2) { p.newBlock.style.opacity = 0; return; }
      if (step > 2 || !animate || REDUCED) { p.newBlock.style.opacity = 1; return; }
      // the found tool's description travels to the end of the request
      p.newBlock.style.opacity = 0;
      p.mover.getBoundingClientRect();
      p.mover.style.transition = '';
      p.mover.style.opacity = 1;
      p.mover.style.transform = 'translate(0px, 0px)';
      p.timer = setTimeout(() => {
        p.mover.style.opacity = 0;
        p.newBlock.style.opacity = 1;
      }, 750);
    }

    responsive(fig, (plot, narrow) => {
      const W = narrow ? 320 : 700;
      const H = narrow ? 296 : 214;
      const s = canvas(plot, W, H, 'Tool search: the model asks tool_search for a tool, and its description is added at the end of the history.');
      // on phones the request wraps onto a second row so the labels can stay large
      const L = narrow
        ? { cat: [10, 26, 300, 74], cols: 20, cell: 10, gap: 4, reqLabel: [10, 126], rowY: 134, rowH: 30, fs: 12.5, label: 13,
          blocks: [[10, 46, 'bash'], [60, 42, 'edit'], [106, 104, 'tool_search'], [10, 150, 'history', 172]],
          end: [166, 112, 172], toolsAt: [262, 154], endLabel: [278, 220], ask: [10, 236, 300, 54] }
        : { cat: [8, 26, 190, 150], cols: 10, cell: 12, gap: 4, reqLabel: [240, 16], rowY: 26, rowH: 34, fs: 11.5, label: 12,
          blocks: [[240, 52, 'bash'], [298, 48, 'edit'], [352, 96, 'tool_search'], [460, 150, 'history']],
          end: [616, 78, 26], toolsAt: [344, 76], endLabel: [694, 92], ask: [240, 112, 454, 52] };
      text(s, L.cat[0], L.cat[1] - 9, 'The harness knows all 58 tools', { size: L.label });
      svg('rect', { x: L.cat[0], y: L.cat[1], width: L.cat[2], height: L.cat[3], rx: 6, fill: COL.box, stroke: COL.line }, s);
      const step0 = L.cell + L.gap;
      const gridW = L.cols * step0 - L.gap;
      const x0 = L.cat[0] + (L.cat[2] - gridW) / 2;
      const y0 = L.cat[1] + 12;
      let target = null;
      for (let i = 0; i < 58; i++) {
        const r = svg('rect', { x: x0 + (i % L.cols) * step0, y: y0 + Math.floor(i / L.cols) * step0,
          width: L.cell, height: L.cell, rx: 2, fill: COL.grey }, s);
        if (i === 23) target = r;
      }
      const tx = +target.getAttribute('x');
      const ty = +target.getAttribute('y');
      const targetLabel = text(s, L.cat[0] + L.cat[2] / 2, L.cat[1] + L.cat[3] - 8, 'web_search',
        { anchor: 'middle', size: L.fs, fill: COL.amber, mono: true });
      targetLabel.classList.add('pv-fade');

      text(s, L.reqLabel[0], L.reqLabel[1], 'The request', { size: L.label });
      let searchBlock = null;
      L.blocks.forEach(([x, w, name, y = L.rowY], i) => {
        const isHistory = i === 3;
        const r = svg('rect', { x, y, width: w, height: L.rowH, rx: 4,
          fill: isHistory ? '#2c2c2a' : COL.blue, stroke: 'none', 'stroke-width': 2 }, s);
        if (name === 'tool_search') searchBlock = r;
        text(s, x + w / 2, y + L.rowH / 2 + 4, name, { anchor: 'middle', size: L.fs,
          fill: isHistory ? COL.text2 : '#0e1a2b', mono: !isHistory, weight: isHistory ? 400 : 600 });
      });
      text(s, L.toolsAt[0], L.toolsAt[1], 'TOOLS', { anchor: 'middle', size: L.label, fill: COL.muted, weight: 600 });

      const [ex, ew, ey] = L.end;
      const newBlock = svg('g', { class: 'pv-fade' }, s);
      svg('rect', { x: ex, y: ey, width: ew, height: L.rowH, rx: 4, fill: '#c99a2a' }, newBlock);
      text(newBlock, ex + ew / 2, ey + L.rowH / 2 + 4, 'web_search',
        { anchor: 'middle', size: L.fs, fill: '#1b1404', mono: true, weight: 600 });
      const endLabel = text(s, L.endLabel[0], L.endLabel[1], 'at the end of the history',
        { anchor: 'end', size: L.label - 0.5, fill: COL.amber });
      endLabel.classList.add('pv-fade');

      const mx = ex + ew / 2 - L.cell / 2;
      const my = ey + L.rowH / 2 - L.cell / 2;
      const mover = svg('rect', { x: mx, y: my, width: L.cell, height: L.cell, rx: 2, fill: COL.amber, class: 'hx-move' }, s);
      const from = [tx - mx, ty - my];

      const ask = svg('g', { class: 'pv-fade' }, s);
      svg('rect', { x: L.ask[0], y: L.ask[1], width: L.ask[2], height: L.ask[3], rx: 6,
        fill: 'rgba(251, 191, 36, 0.08)', stroke: 'rgba(251, 191, 36, 0.35)' }, ask);
      text(ask, L.ask[0] + 12, L.ask[1] + 20, 'model asks:', { size: L.label - 0.5, fill: COL.muted });
      const askText = text(ask, L.ask[0] + 12, L.ask[1] + 40, '', { size: 12.5, fill: COL.text, mono: true });
      parts = { target, targetLabel, ask, askText, endLabel, searchBlock, mover, from, newBlock };
      paint(false);
    });
    const play = autoplay(fig, 4, (i) => { step = i; paint(true); }, 2400, true, bar);
  }

  /* Figure 5: the prompt cache, call by call (Part 9) */

  const CACHE_STEPS = [['grep', 1150], ['open file', 9750], ['web search', 2450], ['edit', 400], ['tests', 2050]];
  const NEW_TOOL = 3000;
  const CACHE_SCALE = 53000; // the longest call is 52,800 tokens
  const NOTE = 290; // one hidden block: the model's short request plus the note; makes the table's totals add up
  const SCENARIOS = [
    '1. Normal', '2. New tool added at the start', '3. Same new tool added at the end', '4. Old outputs hidden',
  ];
  const STATE = {
    cheap: { name: 'cheap', color: COL.green },
    fresh: { name: 'NEW (full price)', color: COL.orange },
    again: { name: 'paid again', color: COL.orange },
    changed: { name: 'CHANGED', color: COL.red },
  };

  function callBlocks(n, call) {
    const blocks = [{ id: 'T', name: 'TOOLS', tokens: 21000 }, { id: 'I', name: 'INSTRUCTIONS', tokens: 13000 }];
    if (n === 2 && call >= 4) blocks[0] = { id: 'T+', name: 'TOOLS + new tool', tokens: 21000 + NEW_TOOL };
    CACHE_STEPS.slice(0, call - 1).forEach(([name, tokens], i) => {
      if (n === 4 && call >= 4 && i < call - 3) blocks.push({ id: `note:${name}`, name: '[old output hidden]', tokens: NOTE,
        note: "The model's short request plus a short note in place of the output." });
      else blocks.push({ id: name, name, tokens });
      if (n === 3 && call >= 4 && i === 2) blocks.push({ id: 'new tool', name: 'new tool', tokens: NEW_TOOL });
    });
    return blocks;
  }

  // compares each call with the one before, from the start, block by block
  function cacheRows(n) {
    const rows = [];
    let prev = [];
    for (let call = 1; call <= 6; call++) {
      const blocks = callBlocks(n, call);
      let match = 0;
      while (match < blocks.length && match < prev.length && blocks[match].id === prev[match].id) match++;
      const seen = new Set(prev.map((b) => b.id));
      blocks.forEach((b, i) => {
        if (i < match) b.state = 'cheap';
        else if (i === match && match < prev.length) b.state = 'changed';
        else b.state = seen.has(b.id) ? 'again' : 'fresh';
      });
      const full = blocks.filter((b) => b.state !== 'cheap').reduce((a, b) => a + b.tokens, 0);
      const cheap = blocks.filter((b) => b.state === 'cheap').reduce((a, b) => a + b.tokens, 0);
      rows.push({ call, blocks, full, cheap });
      prev = blocks;
    }
    const read = rows.reduce((a, r) => a + r.full + r.cheap, 0);
    const bill = rows.reduce((a, r) => a + r.full + r.cheap / 10, 0);
    return { rows, read, bill };
  }

  function cache(fig) {
    const bar = slot(fig, 'pv-bar');
    const legend = slot(fig, 'pv-legend');
    const rowsNode = slot(fig, 'hx-rows');
    const totals = slot(fig, 'hx-totals');
    fig.classList.add('is-ready');
    legend.hidden = false;
    Object.keys(STATE).forEach((k) => {
      const span = html('span', '', legend);
      const key = html('i', `pv-key is-bar hx-key is-${k}`, span);
      key.style.backgroundColor = STATE[k].color;
      span.appendChild(document.createTextNode(STATE[k].name));
    });
    let current = 0;
    const seg = V.segmented(bar, SCENARIOS, SCENARIOS[0], (name) => {
      if (play.stop) play.stop();
      show(SCENARIOS.indexOf(name), true);
    }, 'Scenario');

    function show(n, animate) {
      current = n;
      setPressed(seg.buttons, n);
      const data = cacheRows(n + 1);
      rowsNode.textContent = '';
      const head = html('div', 'hx-row hx-row-head', rowsNode);
      html('div', '', head, '');
      html('div', '', head, 'blocks sent, from the start');
      html('div', 'hx-num', head, 'full price');
      const painted = [];
      data.rows.forEach((r, ri) => {
        const row = html('div', 'hx-row', rowsNode);
        html('div', '', row, `Call ${r.call}`);
        const track = html('div', 'hx-track', row);
        r.blocks.forEach((b, bi) => {
          const st = STATE[b.state];
          const { node } = block(track, b, () => ({ title: b.name,
            rows: [{ value: fmt(b.tokens), label: 'tokens', color: st.color }],
            note: b.note ? `${st.name}. ${b.note}` : st.name }), CACHE_SCALE);
          node.classList.toggle('is-again', b.state === 'again');
          node.classList.toggle('is-changed', b.state === 'changed');
          node.style.color = ink(st.color);
          node.style.transitionDelay = animate && !REDUCED ? `${ri * 70 + bi * 45}ms` : '0ms';
          painted.push([node, st.color]);
        });
        const num = html('div', 'hx-num', row);
        html('span', 'hx-unit', num, 'full price ');
        num.appendChild(document.createTextNode(fmt(r.full)));
      });
      const apply = () => painted.forEach(([node, color]) => { node.style.backgroundColor = color; });
      if (animate && !REDUCED) V.later(apply, 30); else apply();
      totals.textContent = '';
      const a = html('span', '', totals, 'Tokens read');
      html('strong', '', a, fmt(data.read));
      const b = html('span', '', totals, 'Bill');
      html('strong', '', b, fmt(Math.round(data.bill)));
      fitLabels(rowsNode);
    }
    const play = autoplay(fig, SCENARIOS.length, (i) => show(i, true), 5200, true, bar);
    show(0, false);
    window.addEventListener('resize', () => fitLabels(rowsNode));
    return () => current;
  }

  /* Figures 6 and 7: three boxes in a loop */

  function flowLoop(fig, spec) {
    responsive(fig, (plot, narrow) => {
      const W = narrow ? 320 : 700;
      const H = narrow ? 466 : 226;
      const id = `${fig.id}-head`;
      const on = `${fig.id}-head-on`;
      const s = canvas(plot, W, H, spec.label, id, COL.muted);
      const m = svg('marker', { id: on, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7,
        markerHeight: 7, orient: 'auto-start-reverse' }, s.querySelector('defs'));
      svg('path', { d: 'M0,0 L10,5 L0,10 z', fill: COL.amber }, m);
      const step = { flow: true, color: COL.amber };
      // the steering loop is a person, not a step, so it keeps the grey arrow
      const back = spec.fork ? { flow: true } : step;
      const backId = spec.fork ? id : on;
      const pos = narrow ? [[60, 8], [60, 150], [60, 292]] : [[8, 14], [252, 14], [496, 14]];
      const bw = narrow ? 240 : 196;
      const bh = narrow ? 112 : 118;
      if (narrow) {
        arrow(s, 'M180,120 L180,146', on, step);
        arrow(s, 'M180,262 L180,288', on, step);
        if (spec.fork) {
          // the steering loop feeds both guides and sensors
          arrow(s, 'M60,428 L24,428 L24,64 L56,64', backId, back);
          arrow(s, 'M24,348 L56,348', backId, back);
        } else {
          arrow(s, 'M60,348 L24,348 L24,64 L56,64', backId, back);
        }
      } else {
        arrow(s, 'M204,73 L248,73', on, step);
        arrow(s, 'M448,73 L492,73', on, step);
        if (spec.fork) {
          arrow(s, 'M350,178 L350,160 L106,160 L106,136', backId, back);
          arrow(s, 'M350,160 L594,160 L594,136', backId, back);
        } else {
          arrow(s, 'M594,132 L594,166 L106,166 L106,136', backId, back);
        }
      }
      (spec.arrowLabels || []).forEach((lab, i) => {
        if (narrow) text(s, 190, i ? 280 : 138, lab, { size: 13, fill: COL.muted });
        else text(s, i ? 470 : 226, 65, lab, { anchor: 'middle', size: 12, fill: COL.muted });
      });
      const big = narrow ? { fs0: 14, fs: 13.5, lh: 19 } : {};
      spec.boxes.forEach((b, i) => box(s, pos[i][0], pos[i][1], bw, bh, b.lines,
        { stroke: b.color, ...big, icon: b.icon, num: i + 1 }));
      if (spec.loop) {
        const ly = narrow ? 434 : 192;
        const lx = narrow ? 160 : 350;
        text(s, lx, ly, spec.loop[0], { anchor: 'middle', size: narrow ? 14 : 12.5, weight: 600, fill: COL.text });
        if (spec.loop[1]) text(s, lx, ly + (narrow ? 20 : 18), spec.loop[1], { anchor: 'middle', size: narrow ? 13 : 11.5, fill: COL.text2 });
      }
    });
  }

  const run = (id, fn, arg) => {
    const fig = document.getElementById(id);
    if (!fig) return;
    try { fn(fig, arg); } catch (err) { console.error(`figure ${id} failed`, err); }
  };

  function init() {
    run('fig-layers', layers);
    run('fig-loop', loop);
    run('fig-request', request);
    run('fig-toolsearch', toolSearch);
    run('fig-cache', cache);
    run('fig-guides', flowLoop, {
      label: 'Guides steer the agent before it acts; sensors check the work after it acts; the steering loop improves both.',
      arrowLabels: ['before', 'after'],
      fork: true,
      boxes: [
        { lines: ['Guides', 'steer the agent before it acts', 'the rules file, skills,', 'a project template'], color: COL.blue, icon: 'memo' },
        { lines: ['The agent acts'], color: COL.amber, icon: 'robot' },
        { lines: ['Sensors', 'check the work after it acts', 'tests, a linter,', 'a code review'], color: COL.green, icon: 'test-tube' },
      ],
      loop: ['The steering loop', 'a person adds or improves a guide or sensor'],
    });
    run('fig-evolve', flowLoop, {
      label: 'Another AI or a search method edits the harness, runs it, and keeps what helps; the model stays the same.',
      boxes: [
        { lines: ['Edits the harness', 'another AI', '(or a search method)'], color: COL.blue, icon: 'pencil' },
        { lines: ['Runs it', 'on a set of tasks'], color: COL.amber, icon: 'test-tube' },
        { lines: ['Keeps what helps', 'drops what does not'], color: COL.green, icon: 'check-mark-button' },
      ],
      loop: ['The model stays the same'],
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.HarnessFigures = { cacheRows };
})();
