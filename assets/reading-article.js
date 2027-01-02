/* Section links work without JavaScript. Track the visible section independently
 * of the URL so reading never adds history entries or moves keyboard focus. */
(() => {
  const nav = document.querySelector('.ra-nav');
  const header = document.querySelector('.header');
  const menu = nav.querySelector('.ra-menu');
  const links = [...nav.querySelectorAll('#ra-links a')];
  const targets = links.map(a => document.getElementById(a.hash.slice(1)));
  const language = document.querySelector('.language-switch');
  const ring = nav.querySelector('.ra-top');
  const mobile = matchMedia('(max-width: 63em)');
  const close = () => {
    if (menu.getAttribute('aria-expanded') === 'true') menu.setAttribute('aria-expanded', 'false');
  };
  menu.addEventListener('click', () => {
    if (menu.getAttribute('aria-expanded') === 'true') return close();
    menu.setAttribute('aria-expanded', 'true');
    const list = document.getElementById('ra-links');
    if (list.getBoundingClientRect().bottom > innerHeight) {
      window.scrollBy({ top: nav.getBoundingClientRect().top - header.offsetHeight, behavior: 'instant' });
    }
  });
  document.addEventListener('click', e => { if (!menu.contains(e.target)) close(); });
  document.addEventListener('focusin', e => { if (!nav.contains(e.target)) close(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      close();
      menu.focus();
    }
  });
  mobile.addEventListener('change', close);
  nav.classList.add('ready');

  let active;
  function track() {
    const end = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const barBottom = header.offsetHeight + nav.offsetHeight;
    const threshold = Math.max(barBottom + 20, innerHeight * 0.28);
    let index = 0;
    while (index + 1 < targets.length && targets[index + 1].getBoundingClientRect().top <= threshold) index++;
    // The closing section is shorter than a full viewport on large screens.
    if (scrollY >= end - 2) index = links.length - 1;
    const link = links[index];
    if (link !== active) {
      active?.removeAttribute('aria-current');
      link.setAttribute('aria-current', 'location');
      menu.querySelector('span').textContent = link.lastChild.textContent;
      active = link;
    }
    // Keep a direct link to a figure when it is still in view.
    const anchor = location.hash && document.getElementById(location.hash.slice(1));
    const bounds = anchor && anchor.closest('.ra-card')?.getBoundingClientRect();
    const hash = bounds && bounds.top < innerHeight && bounds.bottom > barBottom ? location.hash : index ? link.hash : '';
    if (language.hash !== hash) language.hash = hash;
    ring.style.setProperty('--progress', Math.min(1, Math.max(0, scrollY / end)).toFixed(4));
  }
  addEventListener('scroll', track, { passive: true });
  addEventListener('resize', track);
  addEventListener('hashchange', track);
  new ResizeObserver(track).observe(document.querySelector('main'));
  track();
})();

/* Charts of "Where Do MLLMs Struggle When Reading Scientific Plots?". Uses the helpers that
 * bench.js shares as window.BENCH. */
(() => {
  const { $, D, S, H, lin, mark, keyItem, width, rich, showTip, hideTip, reg } = window.BENCH;
  const zh = document.documentElement.lang.startsWith('zh');
  const tr = (en, cn) => (zh ? cn : en);

  /* Link directly to the scale comparison with the same five measured curves. */
  const preview = H('a', { class: 'ra-preview', href: '#axis-comparison' });
  const plotKey = S('svg', { viewBox: '0 0 320 172', 'aria-hidden': 'true' });
  const px = lin(290, 810, 28, 312), py = lin(0, Math.log10(300), 146, 18);
  for (const v of [1, 10, 100]) {
    const y = py(Math.log10(v));
    plotKey.append(S('path', { d: `M28 ${y}H312`, stroke: 'var(--line)' }), S('text', { x: 23, y: y + 4, 'text-anchor': 'end' }, v));
  }
  for (let t = 300; t <= 800; t += 100) {
    plotKey.append(S('path', { d: `M${px(t)} 18V146`, stroke: 'var(--line)', 'stroke-dasharray': '3 4' }), S('text', { x: px(t), y: 163, 'text-anchor': 'middle' }, t));
  }
  plotKey.append(S('text', { x: 28, y: 9 }, 'σ (S/cm)'), S('text', { x: 312, y: 9, 'text-anchor': 'end' }, 'T (K)'));
  D.axis.g.forEach((curve, i) => {
    const color = ['var(--deep)', 'var(--copper)', 'var(--ra-read)', 'var(--why)', 'var(--teal)'][i];
    const xy = curve.map(([t, v]) => [px(t).toFixed(1), py(Math.log10(v)).toFixed(1)]);
    plotKey.append(S('path', { d: 'M' + xy.join('L'), stroke: color, 'stroke-width': 1.6, fill: 'none' }));
    xy.forEach(([x, y]) => plotKey.append(mark(i, +x, +y, 2.8, color)));
  });
  preview.append(plotKey, H('span', {}, tr('Compare linear and log scales', '比较线性与对数坐标') + ' ↘'));
  document.querySelector('.blog-head').append(preview);

  /* ---------- this article writes model versions and effort levels in its own way ---------- */
  D.names = D.names.map((n) => n.replace(/ \((\d+)\)$/, ' $1'));
  const axisModel = $('axSel');
  [...axisModel.options].forEach((o, i) => { o.textContent = D.names[i]; });

  // The comparison rows and the narrow-screen select drive the same change handler.
  function modelRows(card, headings, percentages, controls) {
    const pick = card.querySelector('.ra-model');
    const bar = value => H('span', { class: 'mb' },
      H('u', { 'aria-hidden': 'true' }, H('i', { style: `width:${value}%` })), Math.round(value) + '%');
    const buttons = D.names.map((name, i) => {
      const values = percentages[i];
      const label = headings.map((h, j) => h + ' ' + Math.round(values[j]) + '%').join(', ');
      return H('button', { type: 'button', 'aria-label': name + ', ' + label, 'aria-controls': controls,
        on: { click: e => {
          pick.value = i;
          pick.dispatchEvent(new Event('change'));
          // Return to the plots after a tap below them, but leave keyboard focus in the list.
          if (e.detail && card.querySelector('#axScores, .ra-plots').getBoundingClientRect().top < document.querySelector('.ra-nav').getBoundingClientRect().bottom) {
            card.scrollIntoView({ block: 'start' });
          }
        } } }, H('span', {}, name), ...values.map(bar));
    });
    card.querySelector('.rows').append(H('div', { class: 'h', 'aria-hidden': 'true' },
      H('span', {}, tr('Model', '模型')), ...headings.map(h => H('span', {}, h))), ...buttons);
    return selected => {
      pick.value = selected;
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(selected === i)));
    };
  }

  /* Compare both scales using drawAxis's scoring flag and the same measured
   * denominator, even when a model omits points. */
  const total = D.axis.g.flat().length;
  const results = D.axis.m.map(pair => pair.map(curves => {
    const points = curves.flat();
    return { right: points.filter(p => p[2] === 2).length, returned: points.length };
  }));
  const scales = [tr('Linear', '线性'), tr('Log', '对数')];
  const percent = n => Math.round(n * 100 / total) + '%';
  const selectAxis = modelRows($('axis-comparison'), scales,
    results.map(pair => pair.map(({ right }) => right * 100 / total)), 'axPlot axScores');
  function updateScores() {
    const selected = +axisModel.value;
    selectAxis(selected);
    const pair = results[selected], [linear, log] = pair;
    const gain = log.right - linear.right;
    const change = gain > 0 ? tr('more', '多') : tr('fewer', '少');
    const summary = gain === 0 ? tr('Both scales give the same accuracy.', '两种刻度下读对的点数相同。')
      : tr(`The model reads ${Math.abs(gain)} ${change} points correctly on the log scale.`,
           `换成对数刻度后，读对的点${change}了 ${Math.abs(gain)} 个。`);
    const incomplete = pair.some(p => p.returned !== total);
    $('axDelta').textContent = summary + (incomplete
      ? tr(` It returned ${linear.returned} points on the linear scale and ${log.returned} on the log scale.`,
           `两种刻度下分别返回了 ${linear.returned} 个和 ${log.returned} 个点。`) : '');
    $('axScores').replaceChildren(...pair.map(({ right }, j) => H('div', { class: 'tile' },
      H('span', {}, scales[j] + tr(' scale', '坐标')),
      H('strong', { class: right > pair[1 - j].right ? 'higher' : '' }, `${right} / ${total}`),
      H('span', {}, tr(percent(right) + ' correct', '准确率 ' + percent(right))))));
  }
  axisModel.addEventListener('change', updateScores);
  updateScores();

  new MutationObserver(() => {
    const walk = document.createTreeWalker($('gameOut'), NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const s = n.data.replace(/DeepSeek ?[(（]1214[)）]/, 'DeepSeek V4.1 Flash 1214').replace('高推理强度下', '推理强度为 high 时');
      if (s !== n.data) n.data = s;
    }
  }).observe($('gameOut'), { childList: true, subtree: true });

  /* ---------- sample names that DeepSeek changed ---------- */
  const changed = [false, false, true, true, true];
  const names = [['… Cu0.76', '… Cu0.76'], ['Adding Bi0.02', 'Adding Bi0.02'], ['Cu0.76 …', 'Cu0.75 …'], ['Cu0.76 …', 'Cu0.75 …'], ['Cu0.76 …', 'Cu0.75 …']];
  const col = (i) => `var(--ra-${changed[i] ? 'alert' : 'read'})`;
  function drawNames() {
    const w = width('raNamePlot', 620), ht = w < 420 ? 290 : 330, x = lin(290, 810, 42, w - 8), y = lin(0, 700, ht - 42, 24);
    const s = S('svg', { viewBox: `0 0 ${w} ${ht}`, role: 'img', 'aria-label': tr('Seebeck coefficient of five samples. Samples 3, 4 and 5 were returned with a changed name.', '5 个样品的塞贝克系数。样品 3、4、5 的名称被改写。') });
    for (let v = 0; v <= 700; v += 100) s.append(S('line', { x1: 42, x2: w - 8, y1: y(v), y2: y(v), class: 'grid' }), S('text', { x: 35, y: y(v) + 4, 'text-anchor': 'end' }, v));
    for (let t = 300; t <= 800; t += 100) s.append(S('text', { x: x(t), y: ht - 24, 'text-anchor': 'middle' }, t));
    s.append(S('text', { x: 0, y: 12, class: 't-ink' }, tr('Seebeck coefficient (μV/K)', '塞贝克系数 (μV/K)')), S('text', { x: (42 + w) / 2, y: ht - 5, 'text-anchor': 'middle', class: 't-ink' }, tr('Temperature (K)', '温度 (K)')));
    D.g28[0].forEach((c, i) => {
      s.append(S('path', { d: c.map((q, n) => (n ? 'L' : 'M') + x(q[0]).toFixed(1) + ' ' + y(q[1]).toFixed(1)).join(''), fill: 'none', stroke: col(i), 'stroke-width': 1.3, opacity: 0.7 }));
      c.forEach((q) => s.append(mark(i, x(q[0]), y(q[1]), 3.8, col(i))));
    });
    $('raNamePlot').replaceChildren(s);
  }
  if ($('raNamePlot')) {
    const head = [tr('Sample', '样品'), tr('Printed', '图例'), tr('Returned', '模型返回')];
    $('raNameTable').append(H('table', {}, H('thead', {}, H('tr', {}, ...head.map((h) => H('th', { scope: 'col' }, h)))),
      H('tbody', {}, ...names.map((n, i) => H('tr', {}, H('th', { scope: 'row' }, keyItem(mark(i, 9, 8, 4.6, col(i)), String(i + 1))), H('td', {}, n[0]),
        H('td', { class: changed[i] ? 'is-changed' : '' }, n[1] + (changed[i] ? ' ✗' : ' ✓')))))));
    reg(drawNames);
  }

  /* ---------- y = x: returned values against values calculated from the model's own readings ---------- */
  const COLS = ['var(--ra-read)', 'var(--ra-off)', 'var(--ra-calc)', 'var(--ra-alert)'];
  const GROUP = zh ? ['读对', '读错', '与计算值几乎一致，读数正确', '与计算值几乎一致，读数错误'] : ['Right', 'Wrong', 'Almost exact and right: possibly calculated', 'Almost exact but wrong: alert'];
  const KIND = {
    PF: { max: 14, step: 2, d: 2, u: ' μW cm⁻¹ K⁻²', x: tr('S²σ or S²/ρ', 'S²σ 或 S²/ρ'), y: 'PF' },
    zTp: { max: 1.2, step: 0.2, d: 3, u: '', x: 'PF·T/κ', y: 'zT' },
    zTs: { max: 1.2, step: 0.2, d: 3, u: '', x: 'S²σT/κ', y: 'zT' },
  };
  const dot = (x, y) => `M${x - 4.4} ${y}a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0-8.8 0`;
  const shape = [dot, dot, (x, y) => `M${x} ${y - 6}l6 6l-6 6l-6-6z`, (x, y) => `M${x - 4.4} ${y - 4.4}l8.8 8.8m0-8.8l-8.8 8.8`];
  // Transparent marks: where points overlap, the colour gets stronger.
  const look = (g, o = [0.38, 0.6, 0.75, 0.5][g]) => (g === 1 ? { fill: 'none', stroke: COLS[1], 'stroke-width': 1.3, opacity: o } : g === 3 ? { fill: 'none', stroke: COLS[3], 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: o } : { fill: COLS[g], opacity: o });
  const groupKey = (label, g) => keyItem(S('path', { d: shape[g](9, 8), ...look(g, 0.85) }), label);
  document.querySelectorAll('.ra-colors tbody td:first-child').forEach((cell, g) => {
    cell.replaceChildren(groupKey(cell.textContent, g));
  });
  const rows = (a) => { const o = []; for (let i = 0; i < a.length; i += 5) o.push(a.slice(i, i + 5)); return o; };
  const share = (p) => Math.round((100 * p.filter((q) => q[2] > 1).length) / p.length);

  function plot(box, key, pts) {
    const k = KIND[key], w = Math.max(250, Math.min(box.clientWidth || 340, 520)), L = 40, T = 26, B = 42, ht = w - L - 8 + T + B;
    const x = lin(0, k.max, L, w - 8), y = lin(0, k.max, ht - B, T), n = pts.filter((q) => q[2] > 1).length;
    const s = S('svg', { viewBox: `0 0 ${w} ${ht}`, role: 'img', 'aria-label': tr(`Returned ${k.y} against ${k.x}. ${n} of ${pts.length} points are almost exact.`, `模型返回的 ${k.y} 与 ${k.x} 对比。${pts.length} 个点中有 ${n} 个与计算值几乎一致。`) });
    for (let i = 0; i * k.step <= k.max + 1e-9; i++) {
      const v = i * k.step, t = k.step < 1 ? v.toFixed(1) : v;
      s.append(S('line', { x1: L, x2: w - 8, y1: y(v), y2: y(v), class: 'grid' }), S('line', { y1: T, y2: ht - B, x1: x(v), x2: x(v), class: 'grid' }), S('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end' }, t), S('text', { x: x(v), y: ht - B + 17, 'text-anchor': 'middle' }, t));
    }
    s.append(S('line', { x1: x(0), y1: y(0), x2: x(k.max), y2: y(k.max), stroke: 'var(--ink)', 'stroke-width': 1 }));
    s.append(S('text', { x: 0, y: 13, class: 't-ink' }, tr(`${k.y} returned${k.u && ' (μW cm⁻¹ K⁻²)'}`, `模型返回的 ${k.y}${k.u && ' (μW cm⁻¹ K⁻²)'}`)),
      S('text', { x: (L + w - 8) / 2, y: ht - 5, 'text-anchor': 'middle', class: 't-ink' }, tr(`${k.x} from its readings`, `用模型读数算出的 ${k.x}`)));
    // Keep dense point clouds legible as the side-by-side plots get narrower.
    const scale = Math.min(1, w / 410);
    for (const g of [1, 0, 2, 3]) {
      const layer = S('g', { transform: `scale(${scale})` });
      for (const q of pts) if (q[2] === g) layer.append(S('path', { d: shape[g](+(x(q[0]) / scale).toFixed(1), +(y(q[1]) / scale).toFixed(1)), ...look(g) }));
      s.append(layer);
    }
    const ring = S('circle', { r: 9, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.6, visibility: 'hidden' });
    s.append(ring);
    const point = (e) => {
      const r = s.getBoundingClientRect(), f = w / r.width, px = (e.clientX - r.left) * f, py = (e.clientY - r.top) * f;
      let best = null, near = 18 * 18;
      for (const q of pts) { const a = (x(q[0]) - px) ** 2 + (y(q[1]) - py) ** 2; if (a < near) { near = a; best = q; } }
      if (!best) { ring.setAttribute('visibility', 'hidden'); hideTip(); return; }
      const gap = (100 * Math.abs(best[0] - best[1])) / best[1];
      ring.setAttribute('visibility', 'visible'); ring.setAttribute('cx', x(best[0])); ring.setAttribute('cy', y(best[1]));
      showTip(e, `${k.y} ${best[1].toFixed(k.d)}${k.u}`, [GROUP[best[2]], tr('Calculated: ', '计算值：') + best[0].toFixed(k.d) + k.u,
        tr('Gap: ', '偏差：') + (best[2] > 1 ? tr('0.1% or less', '不超过 0.1%') : gap.toFixed(1) + '%'), tr(`Sample ${best[4]}, ${best[3]} K`, `样品 ${best[4]}，${best[3]} K`)]);
    };
    s.addEventListener('pointermove', point); s.addEventListener('pointerdown', point);
    s.addEventListener('pointerleave', () => { ring.setAttribute('visibility', 'hidden'); hideTip(); });
    return s;
  }

  const cards = [
    { card: $('raCheck3'), keys: ['PF3', 'zTp3'], headings: ['PF', 'zT'] },
    { card: $('raCheck6'), keys: ['PF6', 'zTp6', 'zTs6'], headings: ['PF', 'zT (PF)', 'zT (S, σ)'] },
  ];
  let model = 8; // DeepSeek V4.1 Flash (1214)
  for (const check of cards) {
    const { card, keys, headings } = check;
    const pick = card.querySelector('[data-ra-model]');
    pick.append(...D.names.map((n, i) => H('option', { value: i }, n)));
    pick.addEventListener('change', () => { model = +pick.value; drawChecks(); });
    check.shares = window.RA_POINTS.map(series => keys.map(key => share(rows(series[key]))));
    check.select = modelRows(card, headings, check.shares, 'raFigure3 raFigure6');
    check.boxes = keys.map(() => H('div', {}));
    card.querySelector('.ra-plots').prepend(...check.boxes);
    card.querySelector('.legend').append(...GROUP.map(groupKey),
      keyItem(S('line', { x1: 1, x2: 17, y1: 15, y2: 1, stroke: 'var(--ink)' }), 'y = x'));
  }
  function drawChecks() {
    for (const { card, keys, boxes, shares, select } of cards) {
      select(model);
      const data = keys.map(k => rows(window.RA_POINTS[model][k]));
      data.forEach((p, i) => boxes[i].replaceChildren(plot(boxes[i], keys[i].slice(0, -1), p)));
      const all = data.flat(), count = GROUP.map((_, g) => all.filter(q => q[2] === g).length);
      const name = D.names[model], sh = shares[model];
      rich(card.querySelector('.say'), card.id === 'raCheck3'
        ? [[tr(`${name}: ${sh[0]}% of the PF values and ${sh[1]}% of the zT values are almost exact.`, `${name} 给出的 PF 中有 ${sh[0]}% 与计算值几乎一致，zT 中这一比例为 ${sh[1]}%。`)], tr(` Of all ${all.length} points, ${count[0] + count[2]} are right. Red alerts: ${count[3]}.`, `共 ${all.length} 个点，读对了 ${count[0] + count[2]} 个。图中有 ${count[3]} 个需要复核的红点。`)]
        : [[tr(`${name}: ${sh[0]}% of the PF values are almost exact.`, `${name} 给出的 PF 中有 ${sh[0]}% 与计算值几乎一致。`)], tr(` For zT it is ${sh[1]}% with the returned PF, and ${sh[2]}% with S and σ.`, `核对 zT 时，用模型给出的 PF 计算，这一比例为 ${sh[1]}%。改用 S 和 σ 计算，则为 ${sh[2]}%。`)]);
    }
  }
  reg(drawChecks);
})();
