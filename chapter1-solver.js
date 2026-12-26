(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const method = byId('method');
  const result = byId('result');
  const pairedMethods = new Set(['yx', 'xy', 'pearson', 'spearman']);
  const formulas = {
    yx: 'Y on X: ŷ = a + bX, where b = Sxy / Sxx.',
    xy: 'X on Y: x̂ = c + dY, where d = Sxy / Syy.',
    pearson: 'Pearson r = Sxy / √(Sxx × Syy).',
    spearman: 'Spearman correlation is Pearson correlation of the ranks. Ties receive average ranks.',
    coefficients: 'bᵧₓ = r × Sy / Sx and bₓᵧ = r × Sx / Sy.',
    'from-regression': 'r = sign(bᵧₓ) × √(bᵧₓ × bₓᵧ).',
    r2: 'Coefficient of determination = r².'
  };

  function number(id) {
    const raw = byId(id).value.trim();
    const value = Number(raw);
    if (!raw || !Number.isFinite(value)) throw new Error('Enter a finite number in each required field.');
    return value;
  }

  function numbers(id) {
    const raw = byId(id).value.trim();
    if (!raw) throw new Error('Enter both X and Y values.');
    return raw.split(',').map(part => {
      const value = Number(part.trim());
      if (!part.trim() || !Number.isFinite(value)) throw new Error('Use finite numbers separated by commas.');
      return value;
    });
  }

  function paired() {
    const x = numbers('x'), y = numbers('y');
    if (x.length !== y.length || x.length < 2) throw new Error('Enter equal X and Y lists with at least two pairs.');
    return [x, y];
  }

  function sums(x, y) {
    const mx = x.reduce((a, b) => a + b, 0) / x.length;
    const my = y.reduce((a, b) => a + b, 0) / y.length;
    let xx = 0, yy = 0, xy = 0;
    x.forEach((v, i) => {
      const dx = v - mx, dy = y[i] - my;
      xx += dx * dx; yy += dy * dy; xy += dx * dy;
    });
    if (![mx, my, xx, yy, xy].every(Number.isFinite)) throw new Error('The values are too large to calculate reliably.');
    return {mx, my, xx, yy, xy};
  }

  function pearson(x, y) {
    const {xx, yy, xy} = sums(x, y);
    if (!xx || !yy) throw new Error('Correlation requires variation in both variables.');
    return Math.max(-1, Math.min(1, xy / Math.sqrt(xx) / Math.sqrt(yy)));
  }

  function ranks(values) {
    const sorted = values.map((value, index) => ({value, index})).sort((a, b) => a.value - b.value);
    const result = Array(values.length);
    for (let i = 0; i < sorted.length;) {
      let j = i + 1;
      while (j < sorted.length && sorted[j].value === sorted[i].value) j++;
      const rank = (i + 1 + j) / 2;
      for (let k = i; k < j; k++) result[sorted[k].index] = rank;
      i = j;
    }
    return result;
  }

  function correlationValue(id) {
    const r = number(id);
    if (r < -1 || r > 1) throw new Error('Correlation must be between -1 and 1.');
    return r;
  }

  function format(value) {
    if (!Number.isFinite(value)) throw new Error('The result is outside the supported numeric range.');
    return String(Number(value.toPrecision(10)));
  }

  function calculate() {
    const selected = method.value;
    if (pairedMethods.has(selected)) {
      const [x, y] = paired();
      if (selected === 'pearson') return 'r = ' + format(pearson(x, y));
      if (selected === 'spearman') return 'Rank correlation = ' + format(pearson(ranks(x), ranks(y)));
      const {mx, my, xx, yy, xy} = sums(x, y);
      if (selected === 'yx') {
        if (!xx) throw new Error('X values must not be identical.');
        const b = xy / xx, a = my - b * mx;
        return 'Intercept a = ' + format(a) + '\nSlope b = ' + format(b);
      }
      if (!yy) throw new Error('Y values must not be identical.');
      const d = xy / yy, c = mx - d * my;
      return 'Intercept c = ' + format(c) + '\nSlope d = ' + format(d);
    }
    if (selected === 'coefficients') {
      const r = correlationValue('r'), sx = number('sx'), sy = number('sy');
      if (sx <= 0 || sy <= 0) throw new Error('Standard deviations must be positive.');
      return 'bᵧₓ = ' + format(r * sy / sx) + '\nbₓᵧ = ' + format(r * sx / sy);
    }
    if (selected === 'from-regression') {
      const byx = number('byx'), bxy = number('bxy'), product = byx * bxy;
      if (!Number.isFinite(product) || product < 0 || product > 1 || ((byx === 0) !== (bxy === 0))) {
        throw new Error('Regression coefficients must have the same sign and a product between 0 and 1.');
      }
      return 'r = ' + format((byx < 0 ? -1 : 1) * Math.sqrt(product));
    }
    if (selected === 'r2') return 'r² = ' + format(correlationValue('r-only') ** 2);
    throw new Error('Choose a calculation.');
  }

  function updateFields() {
    const selected = method.value, isPaired = pairedMethods.has(selected);
    byId('paired-fields').hidden = !isPaired;
    byId('scalar-fields').hidden = selected !== 'coefficients';
    byId('coefficient-fields').hidden = selected !== 'from-regression';
    byId('r-field').hidden = selected !== 'r2';
    byId('scatter').hidden = !isPaired;
    byId('formula').textContent = formulas[selected];
    result.textContent = '';
    result.classList.remove('solver-error');
    byId('plot').replaceChildren();
    byId('plot-status').textContent = '';
  }

  function svgElement(tag, attrs, text) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, String(value)));
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function draw() {
    const [x, y] = paired();
    let xmin = Math.min(...x), xmax = Math.max(...x), ymin = Math.min(...y), ymax = Math.max(...y);
    if (xmin === xmax) { xmin -= 1; xmax += 1; }
    if (ymin === ymax) { ymin -= 1; ymax += 1; }
    if (!Number.isFinite(xmax - xmin) || !Number.isFinite(ymax - ymin)) throw new Error('The values are too large to plot.');
    const left = 65, top = 18, width = 480, height = 245;
    const px = v => left + (v - xmin) / (xmax - xmin) * width;
    const py = v => top + height - (v - ymin) / (ymax - ymin) * height;
    const svg = svgElement('svg', {viewBox: '0 0 565 315', role: 'img', 'aria-label': 'Scatter diagram of the entered X and Y pairs'});
    const tick = v => String(Number(v.toPrecision(4)));
    for (let i = 0; i <= 4; i++) {
      const gx = left + width * i / 4, gy = top + height * i / 4;
      svg.append(svgElement('line', {x1: gx, y1: top, x2: gx, y2: top + height, class: 'chart-grid'}));
      svg.append(svgElement('line', {x1: left, y1: gy, x2: left + width, y2: gy, class: 'chart-grid'}));
      svg.append(svgElement('text', {x: gx, y: top + height + 19, 'text-anchor': 'middle', class: 'chart-label'}, tick(xmin + (xmax - xmin) * i / 4)));
      svg.append(svgElement('text', {x: left - 8, y: gy + 4, 'text-anchor': 'end', class: 'chart-label'}, tick(ymax - (ymax - ymin) * i / 4)));
    }
    svg.append(svgElement('path', {d: 'M ' + left + ' ' + top + ' V ' + (top + height) + ' H ' + (left + width), fill: 'none', class: 'chart-axis'}));
    x.forEach((v, i) => {
      const dot = svgElement('circle', {cx: px(v), cy: py(y[i]), r: 5, class: 'chart-dot'});
      dot.append(svgElement('title', {}, '(' + v + ', ' + y[i] + ')'));
      svg.append(dot);
    });
    svg.append(svgElement('text', {x: left + width / 2, y: 308, 'text-anchor': 'middle', class: 'chart-label'}, 'X'));
    svg.append(svgElement('text', {x: 14, y: top + height / 2, 'text-anchor': 'middle', class: 'chart-label'}, 'Y'));
    byId('plot').replaceChildren(svg);
  }

  byId('solver-form').addEventListener('submit', event => {
    event.preventDefault();
    try {
      result.textContent = calculate();
      result.classList.remove('solver-error');
    } catch (error) {
      result.textContent = error.message;
      result.classList.add('solver-error');
    }
  });
  byId('draw').addEventListener('click', () => {
    try {
      draw();
      byId('plot-status').textContent = 'Scatter diagram ready.';
    } catch (error) {
      byId('plot').replaceChildren();
      byId('plot-status').textContent = error.message;
    }
  });
  byId('clear').addEventListener('click', () => {
    ['x','y','r','sx','sy','byx','bxy','r-only'].forEach(id => { byId(id).value = ''; });
    updateFields();
  });
  method.addEventListener('change', updateFields);
  updateFields();
})();
