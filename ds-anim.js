/* Data Science animations: small interactive SVG scenes, one per topic.
   window.DSAnim[name](el) draws into el and returns { destroy }. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 600, H = 300;
  const S = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const C = { v: '#7c3aed', g: '#16a34a', o: '#f97316', b: '#2563eb', r: '#dc2626', m: '#0d9488', line: 'var(--line)', mute: 'var(--muted)' };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const REDUCED = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  // shared frame: svg + optional controls row + caption line
  function frame(el, h = H) {
    el.innerHTML = '';
    el.classList.add('dsa');
    const svg = S('svg', { viewBox: `0 0 ${W} ${h}`, class: 'dsa__svg', role: 'img' }, el);
    const ctrl = document.createElement('div'); ctrl.className = 'dsa__ctrl'; el.appendChild(ctrl);
    let alive = true, raf = 0, last = performance.now();
    const loop = (fn) => {
      const tick = (t) => { if (!alive) return; const dt = Math.max(0, Math.min(0.05, (t - last) / 1000)); last = t; if (el.isConnected) fn(dt, t / 1000); raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    };
    const slider = (label, min, max, step, val, on) => {
      const w = document.createElement('label');
      w.innerHTML = `<span>${label}: <b></b></span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" />`;
      const inp = w.querySelector('input'), b = w.querySelector('b');
      const upd = () => { b.textContent = (+inp.value).toString(); on(+inp.value); };
      inp.oninput = upd; ctrl.appendChild(w); b.textContent = val;
      return inp;
    };
    const button = (label, on) => { const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = label; bt.onclick = on; ctrl.appendChild(bt); return bt; };
    const seg = (items, cur, on) => {
      const g = document.createElement('div'); g.className = 'dsa__seg';
      items.forEach((it) => { const bt = document.createElement('button'); bt.type = 'button'; bt.textContent = it; bt.className = it === cur ? 'is-on' : ''; bt.onclick = () => { g.querySelectorAll('button').forEach((x) => x.classList.toggle('is-on', x === bt)); on(it); }; g.appendChild(bt); });
      ctrl.appendChild(g);
    };
    const readout = () => { const r = document.createElement('span'); r.className = 'dsa__read'; ctrl.appendChild(r); return r; };
    const text = (x, y, str, attrs = {}, parent = svg) => { const t = S('text', { x, y, class: 'dsa__t', ...attrs }, parent); t.textContent = str; return t; };
    const axes = (x0, y0, x1, y1, g = svg) => { S('line', { x1: x0, y1: y1, x2: x1, y2: y1, class: 'dsa__axis' }, g); S('line', { x1: x0, y1: y0, x2: x0, y2: y1, class: 'dsa__axis' }, g); };
    return { svg, ctrl, loop, slider, button, seg, readout, text, axes, stop: () => { alive = false; cancelAnimationFrame(raf); } };
  }

  const A = {};

  // ---------- pipeline (intro): data flows through the DS workflow ----------
  A.pipeline = (el) => {
    const f = frame(el, 220);
    const steps = ['Collect', 'Clean', 'Explore', 'Model', 'Evaluate', 'Deploy'];
    const cols = [C.b, C.o, C.g, C.v, C.r, C.m];
    const xs = steps.map((_, i) => 55 + i * 98);
    S('line', { x1: xs[0], y1: 110, x2: xs[5], y2: 110, class: 'dsa__axis' }, f.svg);
    const boxes = steps.map((s, i) => {
      const g = S('g', {}, f.svg);
      const r = S('rect', { x: xs[i] - 42, y: 82, width: 84, height: 56, rx: 12, style: `fill:${cols[i]};opacity:.35`, class: 'dsa__box' }, g);
      f.text(xs[i], 115, s, { 'text-anchor': 'middle', class: 'dsa__t dsa__t--b' }, g);
      return r;
    });
    const dots = Array.from({ length: 7 }, (_, i) => ({ p: i / 7, n: S('circle', { r: 6, style: `fill:${C.v}` }, f.svg) }));
    const cap = f.text(300, 190, '', { 'text-anchor': 'middle', class: 'dsa__t dsa__t--m' });
    const TIPS = ['Gather raw data from apps, logs, surveys, sensors', 'Fix missing values, duplicates and wrong types', 'Plot and summarise to find patterns', 'Train a model on the prepared data', 'Measure it on data it has never seen', 'Ship it and monitor it in production'];
    f.loop((dt, t) => {
      dots.forEach((d) => { d.p = (d.p + dt * 0.12) % 1; const x = xs[0] + d.p * (xs[5] - xs[0]); d.n.setAttribute('cx', x); d.n.setAttribute('cy', 110 + Math.sin(d.p * 30) * 3); });
      const k = Math.floor(t / 2) % 6;
      boxes.forEach((b, i) => b.setAttribute('style', `fill:${cols[i]};opacity:${i === k ? 0.95 : 0.3}`));
      cap.textContent = `${steps[k]}: ${TIPS[k]}`;
    });
    return { destroy: f.stop };
  };

  // ---------- table (datasets): a DataFrame fills in, columns typed ----------
  A.table = (el) => {
    const f = frame(el, 260);
    const head = [['age', 'number', C.b], ['city', 'category', C.o], ['signup', 'date', C.g], ['plan', 'category', C.o], ['spend', 'number', C.b], ['churned', 'label', C.r]];
    const rows = [[34, 'Pune', '2024-03-02', 'Pro', 120.5, 'no'], [27, 'Delhi', '2023-11-19', 'Free', 0, 'yes'], [45, 'Mumbai', '2022-07-08', 'Team', 890, 'no'], [31, 'Pune', '2024-01-27', 'Pro', 99.9, 'no'], [52, 'Chennai', '2021-05-14', 'Free', 0, 'yes'], [23, 'Delhi', '2024-06-01', 'Pro', 45, 'no']];
    const cw = 96, x0 = 12, y0 = 20;
    head.forEach(([h, t, c], i) => {
      S('rect', { x: x0 + i * cw, y: y0, width: cw - 4, height: 40, rx: 8, style: `fill:${c};opacity:.35` }, f.svg);
      f.text(x0 + i * cw + 10, y0 + 18, h, { class: 'dsa__t dsa__t--b' }); f.text(x0 + i * cw + 10, y0 + 33, t, { class: 'dsa__t dsa__t--s' });
    });
    const cells = rows.map((r, ri) => r.map((v, ci) => f.text(x0 + ci * cw + 10, y0 + 66 + ri * 30, String(v), { class: 'dsa__t dsa__t--mono', opacity: 0 })));
    const read = f.readout();
    let t0 = 0;
    f.loop((dt) => {
      t0 += dt; const n = Math.floor(t0 * 6) % (rows.length * 6 + 12);
      cells.flat().forEach((c, i) => c.setAttribute('opacity', i < n ? 1 : 0));
      const shown = Math.min(rows.length, Math.floor(n / 6));
      read.textContent = `rows: ${shown} · columns: 6 · features: 5 · target: churned`;
    });
    return { destroy: f.stop };
  };

  // ---------- histogram (EDA): samples fall into bins ----------
  A.histogram = (el) => {
    const f = frame(el);
    let dist = 'Normal', counts = new Array(24).fill(0), falling = [], total = 0;
    const g = S('g', {}, f.svg); f.axes(40, 20, 580, 260);
    const bars = counts.map((_, i) => S('rect', { x: 42 + i * 22.4, y: 260, width: 20, height: 0, rx: 3, style: `fill:${C.v};opacity:.8` }, g));
    const meanL = S('line', { y1: 20, y2: 260, class: 'dsa__mark' }, f.svg);
    const draw = { Normal: () => 0.5 + gauss() * 0.15, Skewed: () => Math.min(0.999, -Math.log(1 - Math.random()) * 0.18), Uniform: () => Math.random(), Bimodal: () => (Math.random() < 0.5 ? 0.3 : 0.7) + gauss() * 0.07 };
    const read = f.readout();
    f.seg(Object.keys(draw), dist, (d) => { dist = d; counts.fill(0); total = 0; falling = []; });
    let acc = 0, sum = 0, sum2 = 0, vals = [];
    f.loop((dt) => {
      acc += dt * 40;
      while (acc > 1) { acc--; const v = clamp(draw[dist](), 0, 0.999); falling.push({ v, y: 20, n: S('circle', { r: 3.5, style: `fill:${C.o}` }, f.svg) }); }
      falling = falling.filter((p) => {
        p.y += dt * 420; const b = Math.floor(p.v * 24);
        p.n.setAttribute('cx', 52 + b * 22.4); p.n.setAttribute('cy', p.y);
        if (p.y >= 260 - counts[b] * 2.2) { p.n.remove(); counts[b]++; total++; vals.push(p.v); return false; }
        return true;
      });
      if (total > 420) { counts.fill(0); total = 0; vals = []; }
      const mx = Math.max(...counts, 1), sc = Math.min(2.2, 200 / mx);
      bars.forEach((r, i) => { r.setAttribute('height', counts[i] * sc); r.setAttribute('y', 260 - counts[i] * sc); });
      if (vals.length) {
        const mean = vals.reduce((a, b) => a + b, 0) / vals.length, sorted = [...vals].sort((a, b) => a - b), med = sorted[sorted.length >> 1];
        const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);
        meanL.setAttribute('x1', 42 + mean * 537.6); meanL.setAttribute('x2', 42 + mean * 537.6);
        read.textContent = `n = ${vals.length} · mean ${mean.toFixed(2)} · median ${med.toFixed(2)} · std ${sd.toFixed(2)}`;
      }
    });
    return { destroy: f.stop };
  };

  // ---------- normal (statistics): bell curve, sigma bands ----------
  A.normal = (el) => {
    const f = frame(el);
    let mu = 0, sd = 1;
    f.axes(30, 20, 580, 260);
    const band2 = S('path', { style: `fill:${C.b};opacity:.18` }, f.svg), band1 = S('path', { style: `fill:${C.v};opacity:.3` }, f.svg);
    const curve = S('path', { class: 'dsa__curve', style: `stroke:${C.v}` }, f.svg);
    const lbl = f.text(0, 0, '68%', { class: 'dsa__t dsa__t--b', 'text-anchor': 'middle' }), lbl2 = f.text(0, 0, '95%', { class: 'dsa__t dsa__t--s', 'text-anchor': 'middle' });
    const dot = S('circle', { r: 6, style: `fill:${C.o}` }, f.svg);
    const X = (x) => 305 + x * 55, pdf = (x) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
    const Y = (p) => 260 - p * 420;
    const path = (a, b, closed) => { let d = ''; for (let x = a; x <= b + 1e-9; x += 0.05) d += `${d ? 'L' : 'M'}${X(x).toFixed(1)},${Y(pdf(x)).toFixed(1)}`; return closed ? `M${X(a)},260${d.replace('M', 'L')}L${X(b)},260Z` : d; };
    const draw = () => { curve.setAttribute('d', path(-5, 5)); band1.setAttribute('d', path(mu - sd, mu + sd, true)); band2.setAttribute('d', path(mu - 2 * sd, mu + 2 * sd, true)); lbl.setAttribute('x', X(mu)); lbl.setAttribute('y', Y(pdf(mu)) + 40); lbl2.setAttribute('x', X(mu + 1.5 * sd)); lbl2.setAttribute('y', 252); };
    f.slider('Mean (μ)', -2, 2, 0.1, 0, (v) => { mu = v; draw(); });
    f.slider('Std dev (σ)', 0.4, 2, 0.1, 1, (v) => { sd = v; draw(); });
    draw();
    f.loop((dt, t) => { const x = mu + Math.sin(t * 0.9) * 2.6 * sd; dot.setAttribute('cx', X(x)); dot.setAttribute('cy', Y(pdf(x))); });
    return { destroy: f.stop };
  };

  // ---------- cleaning: missing cells fill, duplicates and outliers removed ----------
  A.cleaning = (el) => {
    const f = frame(el, 250);
    const R = 6, Cn = 8, cells = [];
    const kinds = ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'missing', 'outlier'];
    for (let r = 0; r < R; r++) for (let c = 0; c < Cn; c++) {
      const k = r === 4 ? 'dup' : kinds[Math.floor(Math.random() * kinds.length)];
      cells.push({ r, c, k, n: S('rect', { x: 40 + c * 66, y: 20 + r * 34, width: 60, height: 28, rx: 6 }, f.svg) });
    }
    const legend = [['ok', C.g, 'valid'], ['missing', C.o, 'missing → filled'], ['outlier', C.r, 'outlier → capped'], ['dup', C.b, 'duplicate row → dropped']];
    legend.forEach(([, c, l], i) => { S('rect', { x: 40 + i * 140, y: 228, width: 12, height: 12, rx: 3, style: `fill:${c}` }, f.svg); f.text(58 + i * 140, 238, l, { class: 'dsa__t dsa__t--s' }); });
    let t0 = 0;
    f.loop((dt) => {
      t0 = (t0 + dt) % 9; const phase = t0 < 3 ? 0 : t0 < 6 ? 1 : 2;
      cells.forEach((x) => {
        let col = C.g, op = 0.55;
        if (x.k === 'missing') { col = phase ? C.g : C.o; op = phase ? 0.55 : 0.9; }
        if (x.k === 'outlier') { col = phase ? C.g : C.r; op = phase ? 0.55 : 0.9; }
        if (x.k === 'dup') { col = C.b; op = phase === 2 ? 0.08 : 0.8; }
        x.n.setAttribute('style', `fill:${col};opacity:${op};transition:all .4s`);
      });
    });
    return { destroy: f.stop };
  };

  // ---------- mltypes: supervised vs unsupervised ----------
  A.mltypes = (el) => {
    const f = frame(el);
    f.text(150, 22, 'Supervised: learn from labels', { 'text-anchor': 'middle', class: 'dsa__t dsa__t--b' });
    f.text(450, 22, 'Unsupervised: find structure', { 'text-anchor': 'middle', class: 'dsa__t dsa__t--b' });
    S('line', { x1: 300, y1: 10, x2: 300, y2: 290, class: 'dsa__axis' }, f.svg);
    const pts = Array.from({ length: 40 }, (_, i) => { const a = i % 2; return { x: (a ? 190 : 100) + gauss() * 25, y: (a ? 110 : 200) + gauss() * 25, a }; });
    pts.forEach((p) => S('circle', { cx: p.x, cy: p.y, r: 6, style: `fill:${p.a ? C.v : C.o}` }, f.svg));
    const bound = S('line', { x1: 60, y1: 80, x2: 250, y2: 260, class: 'dsa__mark' }, f.svg);
    const groups = [[380, 90], [520, 120], [450, 230]];
    const up = Array.from({ length: 45 }, (_, i) => { const g = groups[i % 3]; return { x: g[0] + gauss() * 22, y: g[1] + gauss() * 22, g: i % 3, n: S('circle', { r: 6 }, f.svg) }; });
    const rings = groups.map(([x, y]) => S('circle', { cx: x, cy: y, r: 0, style: 'fill:none;stroke:var(--muted);stroke-dasharray:5 4' }, f.svg));
    f.loop((dt, t) => {
      const s = (Math.sin(t * 0.8) + 1) / 2;
      bound.setAttribute('x2', 230 + s * 40);
      const k = Math.min(1, (t % 6) / 3);
      up.forEach((p) => { p.n.setAttribute('cx', p.x); p.n.setAttribute('cy', p.y); p.n.setAttribute('style', `fill:${k > 0.6 ? [C.g, C.b, C.r][p.g] : C.mute};opacity:.85`); });
      rings.forEach((r) => r.setAttribute('r', k * 55));
    });
    return { destroy: f.stop };
  };

  // ---------- regression: gradient descent fits a line ----------
  A.regression = (el) => {
    const f = frame(el);
    f.axes(40, 15, 585, 270);
    const truth = (x) => 0.6 * x + 0.2;
    let pts, w, b, lr = 0.5, step;
    const P = (x, y) => [40 + x * 540, 270 - y * 250];
    const g = S('g', {}, f.svg);
    const line = S('line', { class: 'dsa__curve', style: `stroke:${C.v}` }, f.svg);
    const res = S('g', {}, f.svg);
    const read = f.readout();
    const reset = () => {
      g.innerHTML = ''; pts = Array.from({ length: 30 }, () => { const x = Math.random(); return [x, clamp(truth(x) + gauss() * 0.06, 0.02, 0.98)]; });
      pts.forEach(([x, y]) => { const [px, py] = P(x, y); S('circle', { cx: px, cy: py, r: 5, style: `fill:${C.o}` }, g); });
      w = -0.4; b = 0.8; step = 0;
    };
    f.slider('Learning rate', 0.05, 1.5, 0.05, lr, (v) => { lr = v; });
    f.button('Restart', reset);
    reset();
    let acc = 0;
    f.loop((dt) => {
      acc += dt; if (acc < 0.08) return; acc = 0;
      let gw = 0, gb = 0, loss = 0;
      pts.forEach(([x, y]) => { const e = w * x + b - y; gw += e * x; gb += e; loss += e * e; });
      const n = pts.length; loss /= n;
      if (step < 400) { w -= lr * 2 * gw / n; b -= lr * 2 * gb / n; step++; }
      const [x1, y1] = P(0, b), [x2, y2] = P(1, w + b);
      line.setAttribute('x1', x1); line.setAttribute('y1', y1); line.setAttribute('x2', x2); line.setAttribute('y2', y2);
      res.innerHTML = '';
      pts.forEach(([x, y]) => { const [px, py] = P(x, y); S('line', { x1: px, y1: py, x2: px, y2: P(x, w * x + b)[1], style: `stroke:${C.r};opacity:.35` }, res); });
      read.textContent = `step ${step} · y = ${w.toFixed(2)}x + ${b.toFixed(2)} · MSE ${loss.toFixed(4)}${step >= 400 ? ' · done' : ''}`;
    });
    return { destroy: f.stop };
  };

  // ---------- logistic: classification boundary ----------
  A.logistic = (el) => {
    const f = frame(el);
    const P = (x, y) => [30 + x * 270, 280 - y * 260];
    let pts, w1, w2, b, step;
    const g = S('g', {}, f.svg), line = S('line', { class: 'dsa__curve', style: `stroke:${C.v}` }, f.svg);
    // sigmoid panel
    S('rect', { x: 330, y: 20, width: 250, height: 260, rx: 10, style: 'fill:var(--sheet)' }, f.svg);
    f.text(455, 40, 'sigmoid(z) = 1 / (1 + e^-z)', { 'text-anchor': 'middle', class: 'dsa__t dsa__t--s' });
    let d = ''; for (let z = -6; z <= 6; z += 0.1) d += `${d ? 'L' : 'M'}${455 + z * 18},${260 - 200 / (1 + Math.exp(-z))}`;
    S('path', { d, class: 'dsa__curve', style: `stroke:${C.g}` }, f.svg);
    S('line', { x1: 345, y1: 160, x2: 565, y2: 160, class: 'dsa__axis', 'stroke-dasharray': '4 4' }, f.svg);
    f.text(570, 164, '0.5', { class: 'dsa__t dsa__t--s' });
    const probe = S('circle', { r: 7, style: `fill:${C.o}` }, f.svg);
    const read = f.readout();
    const reset = () => {
      g.innerHTML = '';
      pts = Array.from({ length: 50 }, (_, i) => { const c = i % 2; return [clamp((c ? 0.65 : 0.35) + gauss() * 0.13, 0.02, 0.98), clamp((c ? 0.62 : 0.38) + gauss() * 0.13, 0.02, 0.98), c]; });
      pts.forEach((p) => { const [x, y] = P(p[0], p[1]); p.n = S('circle', { cx: x, cy: y, r: 5.5 }, g); });
      w1 = 0.5; w2 = -2; b = 0.3; step = 0;
    };
    f.button('Restart', reset); reset();
    let acc = 0;
    f.loop((dt, t) => {
      acc += dt;
      if (acc > 0.05 && step < 500) {
        acc = 0; let g1 = 0, g2 = 0, gb = 0, ok = 0;
        pts.forEach((p) => { const z = w1 * (p[0] - 0.5) * 6 + w2 * (p[1] - 0.5) * 6 + b, s = 1 / (1 + Math.exp(-z)), e = s - p[2]; g1 += e * (p[0] - 0.5) * 6; g2 += e * (p[1] - 0.5) * 6; gb += e; if ((s > 0.5) === !!p[2]) ok++; p.n.setAttribute('style', `fill:${p[2] ? C.v : C.o};stroke:${(s > 0.5) === !!p[2] ? 'none' : C.r};stroke-width:3`); });
        const n = pts.length; w1 -= 0.3 * g1 / n; w2 -= 0.3 * g2 / n; b -= 0.3 * gb / n; step++;
        read.textContent = `step ${step} · accuracy ${Math.round((ok / n) * 100)}% (red ring = misclassified)`;
      }
      // boundary: w1*(x-.5)*6 + w2*(y-.5)*6 + b = 0
      const yAt = (x) => 0.5 - (w1 * (x - 0.5) * 6 + b) / (6 * (w2 || 1e-6));
      const [x1, y1] = P(0, yAt(0)), [x2, y2] = P(1, yAt(1));
      line.setAttribute('x1', x1); line.setAttribute('y1', clamp(y1, 0, 300)); line.setAttribute('x2', x2); line.setAttribute('y2', clamp(y2, 0, 300));
      const z = Math.sin(t) * 5; probe.setAttribute('cx', 455 + z * 18); probe.setAttribute('cy', 260 - 200 / (1 + Math.exp(-z)));
    });
    return { destroy: f.stop };
  };

  // ---------- tree: axis-aligned splits partition the plane ----------
  A.tree = (el) => {
    const f = frame(el);
    const P = (x, y) => [20 + x * 300, 280 - y * 260];
    const lab = (x, y) => (x < 0.45 ? (y > 0.6 ? 1 : 0) : (y < 0.35 ? 1 : 0));
    const pts = Array.from({ length: 70 }, () => { const x = Math.random(), y = Math.random(); return [x, y, lab(x, y)]; });
    const regions = S('g', {}, f.svg), splits = S('g', {}, f.svg);
    pts.forEach(([x, y, c]) => { const [px, py] = P(x, y); S('circle', { cx: px, cy: py, r: 5, style: `fill:${c ? C.v : C.o}` }, f.svg); });
    const treeG = S('g', {}, f.svg);
    const node = (x, y, t, on) => { S('rect', { x: x - 48, y: y - 14, width: 96, height: 28, rx: 8, style: `fill:${on ? 'var(--card)' : 'var(--sheet)'};stroke:var(--line)` }, treeG); f.text(x, y + 4, t, { 'text-anchor': 'middle', class: 'dsa__t dsa__t--s' }, treeG); };
    const edge = (x1, y1, x2, y2) => S('line', { x1, y1, x2, y2, class: 'dsa__axis' }, treeG);
    const STAGES = [
      () => { node(465, 40, 'all points', 1); },
      () => { const [x] = P(0.45, 0); S('line', { x1: x, y1: 20, x2: x, y2: 280, class: 'dsa__mark' }, splits); node(465, 40, 'x < 0.45 ?', 1); edge(465, 54, 400, 106); edge(465, 54, 530, 106); node(400, 120, 'left', 0); node(530, 120, 'right', 0); },
      () => { const [x1] = P(0, 0), [x2, y] = P(0.45, 0.6); S('line', { x1, y1: y, x2, y2: y, class: 'dsa__mark' }, splits); node(400, 120, 'y > 0.6 ?', 1); edge(400, 134, 360, 186); edge(400, 134, 440, 186); node(360, 200, 'purple', 0); node(440, 200, 'orange', 0); },
      () => { const [x1, y] = P(0.45, 0.35), [x2] = P(1, 0); S('line', { x1, y1: y, x2, y2: y, class: 'dsa__mark' }, splits); node(530, 120, 'y < 0.35 ?', 1); edge(530, 134, 500, 246); edge(530, 134, 570, 246); node(500, 260, 'purple', 0); node(570, 260, 'orange', 0); },
    ];
    const fill = (a, b, c, d, col) => { const [x1, y1] = P(a, d), [x2, y2] = P(b, c); S('rect', { x: x1, y: y1, width: x2 - x1, height: y2 - y1, style: `fill:${col};opacity:.14` }, regions); };
    let k = -1, t0 = 0;
    f.loop((dt) => {
      t0 += dt; const want = Math.floor(t0 / 1.8) % 6;
      if (want === k) return; k = want;
      if (k === 0) { regions.innerHTML = ''; splits.innerHTML = ''; treeG.innerHTML = ''; }
      if (k < 4) STAGES[k]();
      if (k === 4) { fill(0, 0.45, 0.6, 1, C.v); fill(0, 0.45, 0, 0.6, C.o); fill(0.45, 1, 0, 0.35, C.v); fill(0.45, 1, 0.35, 1, C.o); }
    });
    return { destroy: f.stop };
  };

  // ---------- k-means ----------
  A.kmeans = (el) => {
    const f = frame(el);
    let K = 3, pts, cents, iter;
    const COLS = [C.v, C.o, C.g, C.b, C.r, C.m];
    const g = S('g', {}, f.svg), cg = S('g', {}, f.svg);
    const read = f.readout();
    const reset = () => {
      const centers = Array.from({ length: 4 }, () => [rnd(80, 520), rnd(50, 250)]);
      pts = Array.from({ length: 120 }, (_, i) => { const c = centers[i % 4]; return { x: c[0] + gauss() * 32, y: c[1] + gauss() * 32, k: 0 }; });
      g.innerHTML = ''; pts.forEach((p) => (p.n = S('circle', { cx: p.x, cy: p.y, r: 4.5 }, g)));
      cents = Array.from({ length: K }, () => ({ x: rnd(60, 540), y: rnd(40, 260) }));
      cg.innerHTML = ''; cents.forEach((c, i) => (c.n = S('path', { d: 'M-9,0L0,-9L9,0L0,9Z', style: `fill:${COLS[i]};stroke:var(--edge, #222);stroke-width:2` }, cg)));
      iter = 0;
    };
    f.slider('Clusters (k)', 2, 6, 1, K, (v) => { K = v; reset(); });
    f.button('New data', reset); reset();
    let t0 = 0;
    f.loop((dt) => {
      t0 += dt;
      if (t0 > 0.9) {
        t0 = 0;
        if (iter > 12) { reset(); return; }
        pts.forEach((p) => { let best = 0, bd = 1e9; cents.forEach((c, i) => { const d = (c.x - p.x) ** 2 + (c.y - p.y) ** 2; if (d < bd) { bd = d; best = i; } }); p.k = best; p.n.setAttribute('style', `fill:${COLS[best]};opacity:.8`); });
        cents.forEach((c, i) => { const mine = pts.filter((p) => p.k === i); if (mine.length) { c.tx = mine.reduce((a, p) => a + p.x, 0) / mine.length; c.ty = mine.reduce((a, p) => a + p.y, 0) / mine.length; } });
        iter++;
        const inertia = pts.reduce((a, p) => a + (cents[p.k].x - p.x) ** 2 + (cents[p.k].y - p.y) ** 2, 0);
        read.textContent = `iteration ${iter} · inertia ${Math.round(inertia / 100)}`;
      }
      cents.forEach((c) => { if (c.tx != null) { c.x += (c.tx - c.x) * Math.min(1, dt * 5); c.y += (c.ty - c.y) * Math.min(1, dt * 5); } c.n.setAttribute('transform', `translate(${c.x},${c.y})`); });
    });
    return { destroy: f.stop };
  };

  // ---------- overfit: polynomial degree vs train/test error ----------
  A.overfit = (el) => {
    const f = frame(el);
    const fn = (x) => Math.sin(x * Math.PI);
    const mk = (n) => Array.from({ length: n }, () => { const x = rnd(-1, 1); return [x, fn(x) + gauss() * 0.18]; });
    const train = mk(14), test = mk(40);
    const P = (x, y) => [40 + (x + 1) * 270, 150 - y * 100];
    f.axes(40, 20, 580, 280);
    test.forEach(([x, y]) => { const [a, b] = P(x, y); S('circle', { cx: a, cy: b, r: 3.5, style: `fill:${C.b};opacity:.45` }, f.svg); });
    train.forEach(([x, y]) => { const [a, b] = P(x, y); S('circle', { cx: a, cy: b, r: 5.5, style: `fill:${C.o}` }, f.svg); });
    const curve = S('path', { class: 'dsa__curve', style: `stroke:${C.v}` }, f.svg);
    f.text(50, 296, '● train  ', { class: 'dsa__t dsa__t--s', style: `fill:${C.o}` }); f.text(110, 296, '● test', { class: 'dsa__t dsa__t--s', style: `fill:${C.b}` });
    const fit = (deg) => { // least squares via normal equations (small, well-scaled)
      const n = deg + 1, A2 = Array.from({ length: n }, () => new Array(n + 1).fill(0));
      train.forEach(([x, y]) => { const p = Array.from({ length: n }, (_, i) => x ** i); for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A2[i][j] += p[i] * p[j]; A2[i][n] += p[i] * y; } });
      for (let i = 0; i < n; i++) A2[i][i] += 1e-9;
      for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A2[r][i]) > Math.abs(A2[m][i])) m = r; [A2[i], A2[m]] = [A2[m], A2[i]]; for (let r = 0; r < n; r++) if (r !== i) { const c = A2[r][i] / A2[i][i]; for (let k = i; k <= n; k++) A2[r][k] -= c * A2[i][k]; } }
      return A2.map((row, i) => row[n] / row[i]);
    };
    const ev = (c, x) => c.reduce((a, k, i) => a + k * x ** i, 0);
    const mse = (c, d) => d.reduce((a, [x, y]) => a + (ev(c, x) - y) ** 2, 0) / d.length;
    let cur = null, target = null, deg = 3;
    const read = f.readout();
    const set = (d) => { deg = d; target = fit(d); if (!cur) cur = target.slice(); while (cur.length < target.length) cur.push(0); const tr = mse(target, train), te = mse(target, test); read.textContent = `degree ${d} · train error ${tr.toFixed(3)} · test error ${te.toFixed(3)} · ${d <= 1 ? 'underfitting' : te > tr * 2.5 && d > 5 ? 'overfitting!' : 'good fit'}`; };
    f.slider('Polynomial degree', 1, 12, 1, deg, set); set(deg);
    f.loop((dt) => {
      const n = Math.max(cur.length, target.length);
      for (let i = 0; i < n; i++) { const tv = target[i] || 0; cur[i] = (cur[i] || 0) + (tv - (cur[i] || 0)) * Math.min(1, dt * 6); }
      let d = ''; for (let x = -1; x <= 1.0001; x += 0.01) { const [a, b] = P(x, clamp(ev(cur, x), -1.3, 1.3)); d += `${d ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`; }
      curve.setAttribute('d', d);
    });
    return { destroy: f.stop };
  };

  // ---------- metrics: threshold sweeps, confusion matrix updates ----------
  A.metrics = (el) => {
    const f = frame(el);
    const items = Array.from({ length: 60 }, (_, i) => { const pos = i % 3 === 0; return { pos, s: clamp((pos ? 0.68 : 0.36) + gauss() * 0.16, 0.01, 0.99) }; });
    S('line', { x1: 20, y1: 120, x2: 320, y2: 120, class: 'dsa__axis' }, f.svg);
    f.text(20, 145, '0  ← model score →  1', { class: 'dsa__t dsa__t--s' });
    items.forEach((it, i) => S('circle', { cx: 20 + it.s * 300, cy: 105 - (i % 6) * 13 + (it.pos ? 0 : 0), r: 5, style: `fill:${it.pos ? C.v : C.o}` }, f.svg));
    const th = S('line', { y1: 20, y2: 130, class: 'dsa__mark' }, f.svg);
    f.text(20, 175, '● positive (e.g. fraud)', { class: 'dsa__t dsa__t--s', style: `fill:${C.v}` });
    f.text(20, 195, '● negative', { class: 'dsa__t dsa__t--s', style: `fill:${C.o}` });
    const cm = [[0, 0], [0, 0]].map((r, i) => r.map((_, j) => { const x = 380 + j * 100, y = 40 + i * 80; S('rect', { x, y, width: 94, height: 74, rx: 10, style: `fill:${i === j ? C.g : C.r};opacity:.25` }, f.svg); f.text(x + 47, y + 20, [['TP', 'FN'], ['FP', 'TN']][i][j], { 'text-anchor': 'middle', class: 'dsa__t dsa__t--s' }); return f.text(x + 47, y + 52, '0', { 'text-anchor': 'middle', class: 'dsa__t dsa__t--big' }); }));
    f.text(477, 30, 'predicted + / −', { 'text-anchor': 'middle', class: 'dsa__t dsa__t--s' });
    const met = f.text(380, 225, '', { class: 'dsa__t dsa__t--b' }), met2 = f.text(380, 248, '', { class: 'dsa__t dsa__t--b' });
    let t = 0.5, auto = true;
    const inp = f.slider('Threshold', 0.05, 0.95, 0.01, 0.5, (v) => { t = v; auto = false; });
    f.button('Auto sweep', () => (auto = true));
    f.loop((dt, time) => {
      if (auto) { t = 0.5 + Math.sin(time * 0.6) * 0.4; inp.value = t.toFixed(2); inp.previousElementSibling.querySelector('b').textContent = t.toFixed(2); }
      th.setAttribute('x1', 20 + t * 300); th.setAttribute('x2', 20 + t * 300);
      let tp = 0, fn = 0, fp = 0, tn = 0;
      items.forEach((it) => { const p = it.s >= t; if (it.pos && p) tp++; else if (it.pos) fn++; else if (p) fp++; else tn++; });
      [[tp, fn], [fp, tn]].forEach((r, i) => r.forEach((v, j) => (cm[i][j].textContent = v)));
      const prec = tp / (tp + fp || 1), rec = tp / (tp + fn || 1);
      met.textContent = `Precision ${(prec * 100).toFixed(0)}%   Recall ${(rec * 100).toFixed(0)}%`;
      met2.textContent = `F1 ${((2 * prec * rec) / (prec + rec || 1) * 100).toFixed(0)}%   Accuracy ${(((tp + tn) / items.length) * 100).toFixed(0)}%`;
    });
    return { destroy: f.stop };
  };

  // ---------- gradient descent on a 1D loss ----------
  A.gradient = (el) => {
    const f = frame(el);
    const L = (x) => 0.5 * x * x + 0.6 * Math.sin(2.2 * x) + 1.2, dL = (x) => x + 1.32 * Math.cos(2.2 * x);
    const P = (x, y) => [300 + x * 70, 270 - y * 45];
    let d = ''; for (let x = -4; x <= 4; x += 0.05) { const [a, b] = P(x, L(x)); d += `${d ? 'L' : 'M'}${a},${b}`; }
    S('path', { d, class: 'dsa__curve', style: `stroke:${C.b}` }, f.svg);
    const trail = S('g', {}, f.svg), ball = S('circle', { r: 9, style: `fill:${C.o}` }, f.svg);
    let x = -3.6, lr = 0.3, n = 0, acc = 0;
    const read = f.readout();
    const restart = () => { x = rnd(-3.8, 3.8); n = 0; trail.innerHTML = ''; };
    f.slider('Learning rate', 0.02, 2.2, 0.02, lr, (v) => { lr = v; restart(); });
    f.button('Random start', restart);
    f.loop((dt) => {
      acc += dt; if (acc < 0.35) return; acc = 0;
      if (n > 30 || !(Math.abs(x) <= 6)) { restart(); return; }
      const [a, b] = P(x, L(x)); S('circle', { cx: a, cy: b, r: 3, style: `fill:${C.r};opacity:.6` }, trail);
      x -= lr * dL(x); n++;
      const [px, py] = P(clamp(x, -4.2, 4.2), L(clamp(x, -4.2, 4.2))); ball.setAttribute('cx', px); ball.setAttribute('cy', py);
      read.textContent = `step ${n} · x = ${x.toFixed(2)} · loss ${L(x).toFixed(3)} · ${lr > 1.4 ? 'too big: bouncing / diverging' : lr < 0.08 ? 'too small: very slow' : 'converging'}`;
    });
    return { destroy: f.stop };
  };

  // ---------- neural network forward pass ----------
  function net(f, layers, opts = {}) {
    const xs = layers.map((_, i) => 70 + (i * 460) / (layers.length - 1));
    const nodes = layers.map((n, li) => Array.from({ length: n }, (_, k) => ({ x: xs[li], y: 150 + (k - (n - 1) / 2) * (opts.gap || 46), a: 0 })));
    const eg = S('g', {}, f.svg), ng = S('g', {}, f.svg), pg = S('g', {}, f.svg);
    const edges = [];
    for (let l = 0; l < layers.length - 1; l++) for (const a of nodes[l]) for (const b of nodes[l + 1]) { const w = rnd(-1, 1); edges.push({ l, a, b, w, n: S('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, style: `stroke:${w > 0 ? C.b : C.r};stroke-width:${0.5 + Math.abs(w) * 2};opacity:.3` }, eg) }); }
    nodes.flat().forEach((nd) => (nd.n = S('circle', { cx: nd.x, cy: nd.y, r: 15, class: 'dsa__node' }, ng)));
    (opts.labels || []).forEach((t, i) => f.text(xs[i], 285, t, { 'text-anchor': 'middle', class: 'dsa__t dsa__t--s' }));
    return { nodes, edges, pg, xs };
  }
  A.neuralnet = (el) => {
    const f = frame(el);
    const N = net(f, [3, 5, 5, 2], { labels: ['input', 'hidden 1', 'hidden 2', 'output'] });
    let ph = 0;
    const pulses = [];
    f.loop((dt) => {
      ph += dt * 0.7; const layer = Math.floor(ph) % 4, frac = ph % 1;
      if (frac < dt * 0.7 + 1e-3 && layer < 3) N.edges.filter((e) => e.l === layer).forEach((e) => pulses.push({ e, t: 0, n: S('circle', { r: 3.5, style: `fill:${e.w > 0 ? C.b : C.r}` }, N.pg) }));
      if (layer === 0 && frac < 0.05) N.nodes.flat().forEach((nd) => (nd.a = 0));
      if (layer === 0) N.nodes[0].forEach((nd) => (nd.a = 1));
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]; p.t += dt * 1.6;
        p.n.setAttribute('cx', p.e.a.x + (p.e.b.x - p.e.a.x) * p.t); p.n.setAttribute('cy', p.e.a.y + (p.e.b.y - p.e.a.y) * p.t);
        if (p.t >= 1) { p.e.b.a = clamp(p.e.b.a + 0.25 * Math.abs(p.e.w), 0, 1); p.n.remove(); pulses.splice(i, 1); }
      }
      N.nodes.flat().forEach((nd) => nd.n.setAttribute('style', `fill:color-mix(in srgb, ${C.v} ${Math.round(nd.a * 85)}%, var(--card))`));
    });
    return { destroy: f.stop };
  };

  // ---------- activation functions ----------
  A.activations = (el) => {
    const f = frame(el);
    const FN = { ReLU: (x) => Math.max(0, x), Sigmoid: (x) => 1 / (1 + Math.exp(-x)), Tanh: Math.tanh, GELU: (x) => 0.5 * x * (1 + Math.tanh(0.7978845608 * (x + 0.044715 * x ** 3))) };
    const P = (x, y) => [300 + x * 55, 170 - y * 60];
    S('line', { x1: 20, y1: 170, x2: 580, y2: 170, class: 'dsa__axis' }, f.svg); S('line', { x1: 300, y1: 10, x2: 300, y2: 290, class: 'dsa__axis' }, f.svg);
    const ghost = S('g', {}, f.svg), curve = S('path', { class: 'dsa__curve', style: `stroke:${C.v};stroke-width:4` }, f.svg), dot = S('circle', { r: 7, style: `fill:${C.o}` }, f.svg);
    const lbl = f.text(310, 30, '', { class: 'dsa__t dsa__t--b' });
    let cur = 'ReLU';
    const draw = () => {
      ghost.innerHTML = '';
      Object.entries(FN).forEach(([k, fn]) => { let d = ''; for (let x = -5; x <= 5; x += 0.05) { const [a, b] = P(x, fn(x)); d += `${d ? 'L' : 'M'}${a},${b}`; } if (k !== cur) S('path', { d, style: 'fill:none;stroke:var(--muted);opacity:.25;stroke-width:2' }, ghost); else curve.setAttribute('d', d); });
    };
    f.seg(Object.keys(FN), cur, (k) => { cur = k; draw(); });
    draw();
    f.loop((dt, t) => { const x = Math.sin(t * 0.7) * 4.6, y = FN[cur](x); const [a, b] = P(x, y); dot.setAttribute('cx', a); dot.setAttribute('cy', b); lbl.textContent = `${cur}(${x.toFixed(2)}) = ${y.toFixed(2)}`; });
    return { destroy: f.stop };
  };

  // ---------- backprop: forward (blue) then backward (orange) waves, loss falls ----------
  A.backprop = (el) => {
    const f = frame(el);
    const N = net(f, [3, 4, 4, 1], { labels: ['input', 'hidden', 'hidden', 'loss'], gap: 50 });
    const chart = S('path', { style: `fill:none;stroke:${C.g};stroke-width:2.5` }, f.svg);
    S('rect', { x: 430, y: 14, width: 160, height: 70, rx: 8, style: 'fill:var(--sheet);opacity:.9' }, f.svg);
    f.text(438, 28, 'loss per epoch', { class: 'dsa__t dsa__t--s' });
    f.svg.appendChild(chart);
    const losses = []; let epoch = 0, ph = 0;
    const read = f.readout();
    f.loop((dt) => {
      ph += dt * 0.55; const stage = Math.floor(ph) % 6; // 0-2 forward, 3-5 backward
      N.edges.forEach((e) => {
        const fwd = stage < 3 && e.l === stage, bwd = stage >= 3 && e.l === 5 - stage;
        e.n.setAttribute('style', `stroke:${fwd ? C.b : bwd ? C.o : 'var(--muted)'};stroke-width:${fwd || bwd ? 2.5 : 1};opacity:${fwd || bwd ? 0.9 : 0.2}`);
      });
      N.nodes.flat().forEach((nd, i) => nd.n.setAttribute('style', `fill:${stage < 3 ? 'var(--card)' : `color-mix(in srgb, ${C.o} 35%, var(--card))`}`));
      if (stage === 5 && ph % 1 > 0.97) { /* noop */ }
      const ep = Math.floor(ph / 6);
      if (ep !== epoch) { epoch = ep; losses.push(1.2 * Math.exp(-epoch / 5) + 0.08 + Math.random() * 0.03); if (losses.length > 24) losses.length = 0; }
      chart.setAttribute('d', losses.map((l, i) => `${i ? 'L' : 'M'}${440 + i * 6},${78 - l * 40}`).join(''));
      read.textContent = `epoch ${epoch} · ${stage < 3 ? 'forward pass: compute predictions and loss' : 'backward pass: send gradients back, update weights'}`;
    });
    return { destroy: f.stop };
  };

  // ---------- CNN: kernel slides over image, builds feature map ----------
  A.cnn = (el) => {
    const f = frame(el);
    const img = ['00000000', '00111100', '01100110', '01100110', '01111110', '01100110', '01100110', '00000000'].map((r) => [...r].map(Number));
    const K = [[-1, -1, -1], [2, 2, 2], [-1, -1, -1]]; // horizontal edge detector
    const s = 26, ix = 30, iy = 40, ox = 370, oy = 66;
    img.forEach((r, y) => r.forEach((v, x) => S('rect', { x: ix + x * s, y: iy + y * s, width: s - 2, height: s - 2, rx: 3, style: `fill:${v ? C.v : 'var(--sheet)'}` }, f.svg)));
    f.text(ix, 30, 'input image 8×8', { class: 'dsa__t dsa__t--s' }); f.text(ox, 56, 'feature map 6×6', { class: 'dsa__t dsa__t--s' });
    f.text(260, 268, 'kernel: horizontal edges', { 'text-anchor': 'middle', class: 'dsa__t dsa__t--s' });
    const win = S('rect', { width: s * 3 - 2, height: s * 3 - 2, rx: 4, style: `fill:none;stroke:${C.o};stroke-width:3` }, f.svg);
    const outs = Array.from({ length: 36 }, (_, i) => S('rect', { x: ox + (i % 6) * s, y: oy + Math.floor(i / 6) * s, width: s - 2, height: s - 2, rx: 3, style: 'fill:var(--sheet)' }, f.svg));
    const link = S('line', { class: 'dsa__mark' }, f.svg);
    const read = f.readout();
    let i = 0, acc = 0;
    f.loop((dt) => {
      acc += dt; if (acc < 0.22) return; acc = 0;
      if (i === 36) { outs.forEach((o) => o.setAttribute('style', 'fill:var(--sheet)')); i = 0; return; }
      const x = i % 6, y = Math.floor(i / 6);
      let v = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) v += img[y + a][x + b] * K[a][b];
      win.setAttribute('x', ix + x * s); win.setAttribute('y', iy + y * s);
      const p = clamp(Math.abs(v) / 4, 0, 1);
      outs[i].setAttribute('style', `fill:color-mix(in srgb, ${v > 0 ? C.g : C.r} ${Math.round(p * 90)}%, var(--sheet))`);
      link.setAttribute('x1', ix + x * s + s * 3); link.setAttribute('y1', iy + y * s + s * 1.5); link.setAttribute('x2', ox + x * s); link.setAttribute('y2', oy + y * s + s / 2);
      read.textContent = `position (${x}, ${y}) · sum of (pixels × kernel) = ${v}`;
      i++;
    });
    return { destroy: f.stop };
  };

  // ---------- RNN: hidden state flows through time ----------
  A.rnn = (el) => {
    const f = frame(el);
    const words = ['I', 'love', 'deep', 'learning', '!'];
    const xs = words.map((_, i) => 70 + i * 115);
    const cells = xs.map((x, i) => { S('line', { x1: x, y1: 250, x2: x, y2: 172, class: 'dsa__axis' }, f.svg); S('line', { x1: x, y1: 128, x2: x, y2: 60, class: 'dsa__axis' }, f.svg); if (i) S('line', { x1: xs[i - 1] + 30, y1: 150, x2: x - 30, y2: 150, class: 'dsa__axis' }, f.svg); f.text(x, 272, words[i], { 'text-anchor': 'middle', class: 'dsa__t dsa__t--b' }); f.text(x, 48, `y${i + 1}`, { 'text-anchor': 'middle', class: 'dsa__t dsa__t--s' }); const r = S('rect', { x: x - 30, y: 128, width: 60, height: 44, rx: 10, class: 'dsa__node' }, f.svg); f.text(x, 155, `h${i + 1}`, { 'text-anchor': 'middle', class: 'dsa__t dsa__t--s' }); return r; });
    const mem = S('circle', { r: 8, style: `fill:${C.o}` }, f.svg), inp = S('circle', { r: 6, style: `fill:${C.b}` }, f.svg);
    const read = f.readout();
    let t0 = 0;
    f.loop((dt) => {
      t0 = (t0 + dt * 0.7) % words.length; const k = Math.floor(t0), fr = t0 % 1;
      cells.forEach((c, i) => c.setAttribute('style', `fill:${i === k ? `color-mix(in srgb, ${C.v} 60%, var(--card))` : i < k ? `color-mix(in srgb, ${C.v} 20%, var(--card))` : 'var(--card)'}`));
      inp.setAttribute('cx', xs[k]); inp.setAttribute('cy', 250 - Math.min(1, fr * 2) * 90);
      if (k < words.length - 1) { mem.setAttribute('cx', xs[k] + fr * 115); mem.setAttribute('cy', 150); }
      read.textContent = `step ${k + 1}: reads "${words[k]}" and updates its memory h${k + 1} = f(h${k}, "${words[k]}")`;
    });
    return { destroy: f.stop };
  };

  // ---------- attention: every token looks at every other token ----------
  A.attention = (el) => {
    const f = frame(el);
    const toks = ['The', 'cat', 'sat', 'on', 'the', 'mat', 'because', 'it', 'was', 'warm'];
    const xs = toks.map((_, i) => 40 + i * 58);
    const W2 = { 7: { 1: 0.55, 5: 0.25, 9: 0.08 }, 2: { 1: 0.6, 5: 0.2 }, 5: { 4: 0.4, 2: 0.3, 3: 0.2 }, 9: { 7: 0.5, 5: 0.25, 8: 0.15 }, 1: { 0: 0.4, 2: 0.4 } };
    const lines = S('g', {}, f.svg);
    const top = toks.map((t, i) => { const r = S('rect', { x: xs[i] - 26, y: 30, width: 52, height: 28, rx: 7, class: 'dsa__node' }, f.svg); f.text(xs[i], 49, t, { 'text-anchor': 'middle', class: 'dsa__t dsa__t--s' }); return r; });
    toks.forEach((t, i) => { S('rect', { x: xs[i] - 26, y: 230, width: 52, height: 28, rx: 7, class: 'dsa__node' }, f.svg); f.text(xs[i], 249, t, { 'text-anchor': 'middle', class: 'dsa__t dsa__t--s' }); });
    const read = f.readout();
    const order = [7, 2, 5, 9, 1];
    let k = -1, t0 = 0;
    f.loop((dt) => {
      t0 += dt; const want = Math.floor(t0 / 2.2) % order.length; if (want === k) return; k = want;
      const q = order[k], w = W2[q] || {}; let rest = 1 - Object.values(w).reduce((a, b) => a + b, 0);
      lines.innerHTML = '';
      top.forEach((r, i) => r.setAttribute('style', i === q ? `fill:color-mix(in srgb, ${C.o} 60%, var(--card))` : ''));
      toks.forEach((_, j) => { const a = w[j] != null ? w[j] : rest / (toks.length - Object.keys(w).length); S('line', { x1: xs[q], y1: 58, x2: xs[j], y2: 230, style: `stroke:${C.v};stroke-width:${0.5 + a * 14};opacity:${0.15 + a * 1.5}` }, lines); });
      const best = Object.entries(w).sort((a, b) => b[1] - a[1])[0];
      read.textContent = best ? `"${toks[q]}" attends most to "${toks[best[0]]}" (${Math.round(best[1] * 100)}%)` : '';
    });
    return { destroy: f.stop };
  };

  // ---------- dropout ----------
  A.dropout = (el) => {
    const f = frame(el);
    const N = net(f, [4, 6, 6, 2], { labels: ['input', 'hidden (dropout)', 'hidden (dropout)', 'output'], gap: 40 });
    let p = 0.5, acc = 0, b = 0;
    const read = f.readout();
    f.slider('Dropout rate', 0, 0.8, 0.1, p, (v) => (p = v));
    f.loop((dt) => {
      acc += dt; if (acc < 0.9) return; acc = 0; b++;
      N.nodes.forEach((layer, li) => layer.forEach((nd) => (nd.off = li > 0 && li < 3 && Math.random() < p)));
      N.nodes.flat().forEach((nd) => nd.n.setAttribute('style', nd.off ? 'fill:var(--sheet);opacity:.25' : `fill:color-mix(in srgb, ${C.v} 55%, var(--card))`));
      N.edges.forEach((e) => e.n.setAttribute('style', `stroke:${C.b};opacity:${e.a.off || e.b.off ? 0.03 : 0.35}`));
      const off = N.nodes.slice(1, 3).flat().filter((n) => n.off).length;
      read.textContent = `batch ${b}: ${off} of 12 hidden neurons switched off at random`;
    });
    return { destroy: f.stop };
  };

  // ---------- training curves + early stopping ----------
  A.training = (el) => {
    const f = frame(el);
    f.axes(40, 15, 580, 260); f.text(44, 278, 'epochs →', { class: 'dsa__t dsa__t--s' }); f.text(46, 30, 'loss', { class: 'dsa__t dsa__t--s' });
    const tr = S('path', { style: `fill:none;stroke:${C.b};stroke-width:3` }, f.svg), va = S('path', { style: `fill:none;stroke:${C.o};stroke-width:3` }, f.svg);
    f.text(470, 40, '— train', { class: 'dsa__t dsa__t--s', style: `fill:${C.b}` }); f.text(470, 58, '— validation', { class: 'dsa__t dsa__t--s', style: `fill:${C.o}` });
    const stopL = S('line', { y1: 15, y2: 260, class: 'dsa__mark', opacity: 0 }, f.svg);
    const read = f.readout();
    let e = 0, best = 1e9, bestE = 0;
    const T = [], V = [];
    f.loop((dt) => {
      e += dt * 12; const n = Math.floor(e);
      while (T.length < n && T.length < 60) { const i = T.length; T.push(1.6 * Math.exp(-i / 9) + 0.05 + Math.random() * 0.02); V.push(1.6 * Math.exp(-i / 10) + 0.18 + Math.max(0, i - 22) * 0.018 + Math.random() * 0.04); if (V[i] < best) { best = V[i]; bestE = i; } }
      const X = (i) => 42 + i * 9, Y = (v) => 258 - v * 130;
      tr.setAttribute('d', T.map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y(v)}`).join('')); va.setAttribute('d', V.map((v, i) => `${i ? 'L' : 'M'}${X(i)},${Y(v)}`).join(''));
      const stopped = T.length - bestE > 10;
      stopL.setAttribute('opacity', stopped ? 1 : 0); stopL.setAttribute('x1', X(bestE)); stopL.setAttribute('x2', X(bestE));
      read.textContent = stopped ? `early stopping: validation loss stopped improving after epoch ${bestE}, keep that checkpoint` : `epoch ${T.length}: both losses falling`;
      if (T.length >= 60 && e > 75) { e = 0; T.length = 0; V.length = 0; best = 1e9; }
    });
    return { destroy: f.stop };
  };

  // ---------- MLOps loop ----------
  A.mlops = (el) => {
    const f = frame(el);
    const st = ['Data', 'Train', 'Evaluate', 'Registry', 'Serve', 'Monitor'], cols = [C.b, C.v, C.r, C.o, C.g, C.m];
    const pos = st.map((_, i) => { const a = -Math.PI / 2 + (i / st.length) * Math.PI * 2; return [300 + Math.cos(a) * 200, 150 + Math.sin(a) * 105]; });
    let d = ''; for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.05) d += `${d ? 'L' : 'M'}${300 + Math.cos(a) * 200},${150 + Math.sin(a) * 105}`;
    S('path', { d, style: 'fill:none;stroke:var(--line);stroke-width:3;stroke-dasharray:6 6' }, f.svg);
    const boxes = st.map((s, i) => { const r = S('rect', { x: pos[i][0] - 46, y: pos[i][1] - 18, width: 92, height: 36, rx: 10, style: `fill:${cols[i]};opacity:.35` }, f.svg); f.text(pos[i][0], pos[i][1] + 5, s, { 'text-anchor': 'middle', class: 'dsa__t dsa__t--b' }); return r; });
    const dots = Array.from({ length: 5 }, (_, i) => ({ a: i / 5, n: S('circle', { r: 6, style: `fill:${C.v}` }, f.svg) }));
    const cap = f.text(300, 156, '', { 'text-anchor': 'middle', class: 'dsa__t dsa__t--m' });
    const TIP = ['new labelled data arrives', 'retrain on a schedule or on drift', 'beat the current model on a fixed test set', 'version the model + its metrics', 'deploy behind an API, canary first', 'watch accuracy, latency and data drift'];
    f.loop((dt, t) => {
      dots.forEach((p) => { p.a = (p.a + dt * 0.07) % 1; const a = -Math.PI / 2 + p.a * Math.PI * 2; p.n.setAttribute('cx', 300 + Math.cos(a) * 200); p.n.setAttribute('cy', 150 + Math.sin(a) * 105); });
      const k = Math.floor(t / 2) % 6;
      boxes.forEach((b, i) => b.setAttribute('style', `fill:${cols[i]};opacity:${i === k ? 0.95 : 0.3}`));
      cap.textContent = TIP[k];
    });
    return { destroy: f.stop };
  };

  window.DSAnim = A;
})();
