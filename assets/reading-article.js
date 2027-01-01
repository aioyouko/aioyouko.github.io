/* Charts of "Where Do MLLMs Struggle When Reading Scientific Plots?". Uses the helpers that
 * bench.js shares as window.BENCH. */
(() => {
  const { $, D, S, H, lin, mark, keyItem, width, rich, showTip, hideTip, reg } = window.BENCH;
  const zh = document.documentElement.lang.startsWith('zh');
  const tr = (en, cn) => (zh ? cn : en);

  /* ---------- this article writes model versions and effort levels in its own way ---------- */
  D.names = D.names.map((n) => n.replace(/ \((\d+)\)$/, ' $1'));
  const pick1 = $('axSel');
  [...pick1.options].forEach((o, i) => { o.textContent = D.names[i]; });
  pick1.dispatchEvent(new Event('change'));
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
  const GROUP = zh ? ['读对', '读错', '几乎完全相等且正确：可能是计算值', '几乎完全相等但错误：警报'] : ['Right', 'Wrong', 'Almost exact and right: possibly calculated', 'Almost exact but wrong: alert'];
  const KIND = {
    PF: { max: 14, step: 2, d: 2, u: ' μW cm⁻¹ K⁻²', x: tr('S²σ or S²/ρ', 'S²σ 或 S²/ρ'), y: 'PF' },
    zTp: { max: 1.2, step: 0.2, d: 3, u: '', x: 'PF·T/κ', y: 'zT' },
    zTs: { max: 1.2, step: 0.2, d: 3, u: '', x: 'S²σT/κ', y: 'zT' },
  };
  const dot = (x, y) => `M${x - 4.4} ${y}a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0-8.8 0`;
  const shape = [dot, dot, (x, y) => `M${x} ${y - 6}l6 6l-6 6l-6-6z`, (x, y) => `M${x - 4.4} ${y - 4.4}l8.8 8.8m0-8.8l-8.8 8.8`];
  // Transparent marks: where points overlap, the colour gets stronger.
  const look = (g, o = [0.38, 0.6, 0.75, 0.5][g]) => (g === 1 ? { fill: 'none', stroke: COLS[1], 'stroke-width': 1.3, opacity: o } : g === 3 ? { fill: 'none', stroke: COLS[3], 'stroke-width': 2.4, 'stroke-linecap': 'round', opacity: o } : { fill: COLS[g], opacity: o });
  const rows = (a) => { const o = []; for (let i = 0; i < a.length; i += 5) o.push(a.slice(i, i + 5)); return o; };
  const share = (p) => Math.round((100 * p.filter((q) => q[2] > 1).length) / p.length);

  function plot(box, key, pts) {
    const k = KIND[key], w = Math.max(250, Math.min(box.clientWidth || 340, 520)), L = 40, T = 26, B = 42, ht = w - L - 8 + T + B;
    const x = lin(0, k.max, L, w - 8), y = lin(0, k.max, ht - B, T), n = pts.filter((q) => q[2] > 1).length;
    const s = S('svg', { viewBox: `0 0 ${w} ${ht}`, role: 'img', 'aria-label': tr(`Returned ${k.y} against ${k.x}. ${n} of ${pts.length} points are almost exact.`, `模型返回的 ${k.y} 与 ${k.x} 对比。${pts.length} 个点中有 ${n} 个几乎完全相等。`) });
    for (let i = 0; i * k.step <= k.max + 1e-9; i++) {
      const v = i * k.step, t = k.step < 1 ? v.toFixed(1) : v;
      s.append(S('line', { x1: L, x2: w - 8, y1: y(v), y2: y(v), class: 'grid' }), S('line', { y1: T, y2: ht - B, x1: x(v), x2: x(v), class: 'grid' }), S('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end' }, t), S('text', { x: x(v), y: ht - B + 17, 'text-anchor': 'middle' }, t));
    }
    s.append(S('line', { x1: x(0), y1: y(0), x2: x(k.max), y2: y(k.max), stroke: 'var(--ink)', 'stroke-width': 1 }));
    s.append(S('text', { x: 0, y: 13, class: 't-ink' }, tr(`${k.y} returned${k.u && ' (μW cm⁻¹ K⁻²)'}`, `模型返回的 ${k.y}${k.u && ' (μW cm⁻¹ K⁻²)'}`)),
      S('text', { x: (L + w - 8) / 2, y: ht - 5, 'text-anchor': 'middle', class: 't-ink' }, tr(`${k.x} from its readings`, `用模型读数算出的 ${k.x}`)));
    for (const g of [1, 0, 2, 3]) {
      for (const q of pts) if (q[2] === g) s.append(S('path', { d: shape[g](+x(q[0]).toFixed(1), +y(q[1]).toFixed(1)), ...look(g) }));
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

  const cards = [['raCheck3', ['PF3', 'zTp3']], ['raCheck6', ['PF6', 'zTp6', 'zTs6']]].filter(([id]) => $(id));
  let model = 8; // DeepSeek V4.1 Flash (1214)
  function drawChecks() {
    for (const [id, keys] of cards) {
      const card = $(id), grid = card.querySelector('.ra-plots'), data = keys.map((k) => rows(window.RA_POINTS[model][k]));
      if (!grid.children.length) grid.append(...keys.map(() => H('div', {})));
      // Read every width before drawing, so the plots in a row keep the same size.
      data.forEach((p, i) => grid.children[i].replaceChildren(plot(grid.children[i], keys[i].slice(0, -1), p)));
      const all = id === 'raCheck3' ? data.flat() : data[0], count = [0, 1, 2, 3].map((g) => all.filter((q) => q[2] === g).length);
      card.querySelector('.legend').replaceChildren(...[0, 1, 2, 3].map((g) => keyItem(S('path', { d: shape[g](9, 8), ...look(g, 0.85) }), GROUP[g])), keyItem(S('line', { x1: 1, x2: 17, y1: 15, y2: 1, stroke: 'var(--ink)' }), 'y = x'));
      const name = D.names[model], sh = data.map(share);
      rich(card.querySelector('.say'), id === 'raCheck3'
        ? [[tr(`${name}: ${sh[0]}% of the PF values and ${sh[1]}% of the zT values are almost exact.`, `${name}：${sh[0]}% 的 PF 和 ${sh[1]}% 的 zT 几乎与计算值完全相等。`)], tr(` Of all ${all.length} points, ${count[0] + count[2]} are right. Red alerts: ${count[3]}.`, `全部 ${all.length} 个点中，红色警报有 ${count[3]} 个，读对的有 ${count[0] + count[2]} 个。`)]
        : [[tr(`${name}: ${sh[0]}% of the PF values are almost exact.`, `${name}：${sh[0]}% 的 PF 几乎与计算值完全相等。`)], tr(` For zT it is ${sh[1]}% with the returned PF, and ${sh[2]}% with S and σ.`, `zT 用模型返回的 PF 计算时为 ${sh[1]}%，用 S 和 σ 计算时为 ${sh[2]}%。`)]);
      card.querySelector('select').value = model;
    }
  }
  if (cards.length) {
    for (const [id] of cards) {
      const pick = $(id).querySelector('select');
      pick.append(...D.names.map((n, i) => H('option', { value: i }, n)));
      pick.addEventListener('change', (e) => { model = +e.target.value; drawChecks(); });
    }
    reg(drawChecks);
  }
})();
