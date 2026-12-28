const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

// sizes a canvas for the screen's pixel ratio and hands back a ready context
function fit(canvas) {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = w * d; canvas.height = h * d;
  const c = canvas.getContext('2d'); c.scale(d, d);
  return { c, w, h };
}

// ---------- nav ----------
{
  const btn = document.querySelector('.nav-toggle'), links = document.querySelector('.nav-links');
  btn.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
    btn.textContent = open ? 'Close' : 'Menu';
  });
  const here = location.pathname.split('/').pop() || 'index.html';
  links.querySelectorAll('a').forEach(a => {
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
  });
}

// ---------- hero: noisy samples and a live kernel smoother ----------
const scope = document.getElementById('scope');
if (scope) {
  const fader = document.getElementById('smooth');
  let seed = 11;
  const rand = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const gauss = () => Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand());
  const N = 280;
  const y = Array.from({ length: N }, (_, i) => {
    const t = i / N;
    return .5 * Math.sin(t * 9.2 + .4) + .27 * Math.sin(t * 21 + 1) * (1 - t * .5) + gauss() * .26;
  });
  const smooth = bw => y.map((_, i) => {
    let s = 0, k = 0;
    const r = Math.ceil(bw * 3);
    for (let j = Math.max(0, i - r); j <= Math.min(N - 1, i + r); j++) {
      const g = Math.exp(-((i - j) ** 2) / (2 * bw * bw)); s += g * y[j]; k += g;
    }
    return s / k;
  });
  const draw = v => {
    const { c, w, h } = fit(scope);
    const px = i => (i / (N - 1)) * w, py = q => h / 2 - q * h * .36;
    c.fillStyle = css('--quiet');
    y.forEach((q, i) => { c.beginPath(); c.arc(px(i), py(q), w < 600 ? 1.5 : 2.2, 0, 7); c.fill(); });
    c.strokeStyle = css('--accent'); c.lineWidth = w < 600 ? 2.5 : 3.5; c.lineJoin = 'round';
    c.beginPath();
    smooth(.25 + (v / 100) ** 2 * 16).forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](px(i), py(q)));
    c.stroke();
  };
  let raf = 0;
  fader.addEventListener('input', () => { cancelAnimationFrame(raf); draw(+fader.value); });
  addEventListener('resize', () => draw(+fader.value));
  const target = +fader.value;
  if (still) draw(target);
  else {
    const t0 = performance.now();
    const step = now => {
      const t = Math.max(0, Math.min((now - t0 - 350) / 1700, 1));
      fader.value = target * (1 - (1 - t) ** 3);
      draw(+fader.value);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    draw(0);
    raf = requestAnimationFrame(step);
  }
}

// ---------- multitrack timeline ----------
const tracks = document.querySelector('.tracks');
if (tracks) {
  const now = new Date(), y0 = 2022, y1 = now.getFullYear() + 1;
  const at = s => { const [y, m] = s.split('-'); return +y + (m - 1) / 12; };
  const pct = v => ((v - y0) / (y1 - y0)) * 100;
  tracks.style.setProperty('--year', 100 / (y1 - y0) + '%');
  tracks.querySelectorAll('.clip').forEach((c, i) => {
    const from = at(c.dataset.from);
    // data-to names the last month worked, so the clip runs to the end of it
    const to = c.dataset.to ? at(c.dataset.to) + 1 / 12 : now.getFullYear() + (now.getMonth() + 1) / 12;
    c.style.setProperty('--l', pct(from) + '%');
    c.style.setProperty('--w', pct(to) - pct(from) + '%');
    c.style.animationDelay = i * 70 + 'ms';
  });
  const years = document.querySelector('.years');
  for (let y = y0; y < y1; y++) {
    const s = document.createElement('span');
    s.textContent = y; s.style.setProperty('--l', pct(y) + '%'); years.append(s);
  }
}

// ---------- beta sweep: arc directions exactly as printed on the poster ----------
document.querySelectorAll('.sweep').forEach((el, n) => {
  // f: first to second, r: second to first, -: no edge. One character per beta, 0.0 to 1.0.
  const pairs = [
    { a: 'Religion', b: 'Nationality', d: '-ffffrrrrrr' },
    { a: 'Sex', b: 'Nationality', d: '-----ffffff' },
    { a: 'Sex', b: 'Religion', d: '-rrrr------' },
  ];
  const pos = { Religion: [75, 215], Nationality: [305, 215], Sex: [190, 60] }, R = 48;
  const line = (p, q, cls, extra = '') => {
    const [x1, y1] = pos[p], [x2, y2] = pos[q], L = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    return `<line class="${cls}" ${extra} x1="${x1 + ux * R}" y1="${y1 + uy * R}" x2="${x2 - ux * (R + 7)}" y2="${y2 - uy * (R + 7)}"/>`;
  };
  const svg = el.querySelector('svg'), out = el.querySelector('output'), state = el.querySelector('.state');
  const fader = el.querySelector('.fader'), table = el.querySelector('table');
  const cell = { f: '→', r: '←', '-': '' }, word = { f: 'first to second', r: 'second to first', '-': 'no edge' };
  table.innerHTML = `<thead><tr><th scope="col">Pair</th>${[...pairs[0].d].map((_, i) => `<th scope="col">${(i / 10).toFixed(1)}</th>`).join('')}</tr></thead><tbody>` +
    pairs.map(p => `<tr><th scope="row">${p.a}, ${p.b}</th>${[...p.d].map(k => `<td class="${k === '-' ? '' : k}" aria-label="${word[k]}">${cell[k]}</td>`).join('')}</tr>`).join('') + '</tbody>';
  const show = i => {
    svg.innerHTML = `<defs><marker id="tip${n}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${css('--accent')}"/></marker></defs>` +
      pairs.map(p => {
        const k = p.d[i];
        if (k === '-') return line(p.a, p.b, 'ghost');
        return line(k === 'f' ? p.a : p.b, k === 'f' ? p.b : p.a, 'edge', `marker-end="url(#tip${n})"`);
      }).join('') +
      Object.entries(pos).map(([k, [x, y]]) => `<g class="node"><circle cx="${x}" cy="${y}" r="${R}"/><text x="${x}" y="${y}">${k}</text></g>`).join('');
    const arcs = pairs.filter(p => p.d[i] !== '-').map(p => p.d[i] === 'f' ? `${p.a} → ${p.b}` : `${p.b} → ${p.a}`);
    out.textContent = 'β = ' + (i / 10).toFixed(1);
    state.textContent = arcs.length ? arcs.join(', ') : 'The KL solution: no edges between these three variables.';
    fader.setAttribute('aria-valuetext', out.textContent + '. ' + state.textContent);
    table.querySelectorAll('.on').forEach(c => c.classList.remove('on'));
    table.querySelector('thead tr').children[i + 1].classList.add('on');
  };
  fader.addEventListener('input', () => show(+fader.value));
  show(+fader.value);
});

// ---------- sonification excerpt ----------
const player = document.querySelector('.player');
if (player) {
  const peaks = [0.41,0.17,0.07,0.05,0.03,0.05,0.04,0.03,0.17,0.06,0.06,0.04,0.04,0.11,0.07,0.03,0.15,0.11,0.07,0.09,0.08,0.12,0.06,0.06,0.2,0.1,0.1,0.09,0.07,0.07,0.03,0.03,0.15,0.08,0.06,0.05,0.08,0.06,0.05,0.03,0.43,0.19,0.09,0.07,0.06,0.08,0.07,0.06,0.37,0.19,0.1,0.09,0.1,0.17,0.15,0.08,0.17,0.16,0.15,0.13,0.11,0.14,0.13,0.12,0.26,0.22,0.16,0.14,0.11,0.15,0.15,0.13,0.5,0.24,0.14,0.14,0.12,0.12,0.11,0.11,0.41,0.28,0.18,0.11,0.09,0.17,0.15,0.11,0.53,0.3,0.2,0.15,0.11,0.21,0.17,0.11,1.0,0.69,0.38,0.23,0.16,0.27,0.27,0.18,0.55,0.33,0.21,0.23,0.14,0.29,0.32,0.23,0.47,0.42,0.32,0.18,0.21,0.36,0.36,0.18,0.26,0.21,0.31,0.32,0.19,0.21,0.29,0.22,0.28,0.26,0.19,0.2,0.31,0.19,0.19,0.28,0.64,0.49,0.2,0.21,0.16,0.17,0.1,0.1,0.17,0.11,0.1,0.12,0.11,0.18,0.17,0.1,0.92,0.81,0.35,0.19,0.17,0.14,0.14,0.16];
  const audio = player.querySelector('audio'), btn = player.querySelector('button');
  const cv = player.querySelector('canvas'), time = player.querySelector('.time');
  const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const draw = () => {
    const { c, w, h } = fit(cv), step = w / peaks.length, done = audio.currentTime / (audio.duration || 60);
    peaks.forEach((p, i) => {
      const bar = Math.max(2, p * h);
      c.fillStyle = css(i / peaks.length < done ? '--accent' : '--quiet');
      c.fillRect(i * step, (h - bar) / 2, Math.max(1, step - 1.5), bar);
    });
    time.textContent = clock(audio.currentTime) + ' / 1:00';
  };
  const loop = () => { draw(); if (!audio.paused) requestAnimationFrame(loop); };
  btn.addEventListener('click', () => audio.paused ? audio.play() : audio.pause());
  audio.addEventListener('play', () => { btn.textContent = 'Pause'; loop(); });
  audio.addEventListener('pause', () => { btn.textContent = 'Play'; draw(); });
  cv.addEventListener('click', e => {
    if (!audio.duration) return;
    audio.currentTime = (e.offsetX / cv.clientWidth) * audio.duration; draw();
  });
  addEventListener('resize', draw);
  draw();
}

// ---------- lightbox ----------
const zooms = document.querySelectorAll('.zoom');
if (zooms.length) {
  const box = document.createElement('dialog');
  box.className = 'lightbox';
  box.setAttribute('aria-label', 'Enlarged image');
  box.innerHTML = '<button type="button">Close</button><img alt="">';
  document.body.append(box);
  zooms.forEach(z => z.addEventListener('click', () => {
    const from = z.querySelector('img'), to = box.querySelector('img');
    to.src = z.dataset.full || from.src; to.alt = from.alt;
    box.showModal();
  }));
  box.addEventListener('click', () => box.close());
}
