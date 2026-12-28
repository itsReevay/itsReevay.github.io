/* Paint box: the colours and motifs of the wall. Every motif is drawn on a 100 by 100 tile
   with slightly unsteady lines, the way a brush would leave them. */
const C = { K: '#0d0d0d', W: '#fafaf5', R: '#d7261e', Y: '#f6b417', B: '#1746a2', G: '#0e7c4a', T: '#0b7a80', O: '#ee6c1b' };
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const wob = v => (v + (rnd() - .5) * 2.6).toFixed(1);
const poly = (pts, f) => `<path d="M${pts.map(p => wob(p[0]) + ' ' + wob(p[1])).join('L')}Z" fill="${f}"/>`;
const dia = (x, y, r, f) => poly([[x, y - r], [x + r, y], [x, y + r], [x - r, y]], f);
const box = (x, y, w, h, f) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f);

const MOTIF = {
  arch: (a, b, c) => poly([[7, 101], [7, 46], [50, 8], [93, 46], [93, 101]], a) + poly([[27, 101], [27, 60], [50, 38], [73, 60], [73, 101]], b) + poly([[41, 101], [41, 80], [50, 70], [59, 80], [59, 101]], c),
  lozenge: (a, b, c) => poly([[0, 0], [26, 0], [0, 26]], b) + poly([[100, 0], [74, 0], [100, 26]], b) + poly([[0, 100], [26, 100], [0, 74]], b) + poly([[100, 100], [74, 100], [100, 74]], b) + dia(50, 50, 45, a) + dia(50, 50, 26, b) + dia(50, 50, 10, c),
  girl: (a, b, c) => `<path d="M31 66L11 40M69 66L89 40" fill="none"/>` + poly([[50, 28], [88, 101], [12, 101]], a) + poly([[50, 56], [68, 101], [32, 101]], b) + dia(50, 17, 13, b) + dia(11, 38, 6, a) + dia(89, 38, 6, a),
  comb: (a, b, c) => [0, 1, 2, 3, 4].map(i => poly([[i * 20, 24], [i * 20 + 20, 24], [i * 20 + 10, 97]], i % 2 ? b : a)).join('') + box(-3, 3, 106, 21, b),
  tri: (a, b, c) => poly([[0, 0], [100, 0], [50, 50]], a) + poly([[0, 100], [100, 100], [50, 50]], a) + poly([[0, 0], [0, 100], [50, 50]], b) + poly([[100, 0], [100, 100], [50, 50]], b) + dia(50, 50, 18, c),
  net: (a, b, c) => dia(25, 25, 24, a) + dia(75, 25, 24, b) + dia(25, 75, 24, b) + dia(75, 75, 24, a) + dia(50, 50, 9, c),
  feather: (a, b, c) => [a, b, a, b].map((f, i) => poly([[0, i * 25 - 12], [50, i * 25 + 12], [100, i * 25 - 12], [100, i * 25 + 10], [50, i * 25 + 34], [0, i * 25 + 10]], f)).join(''),
  corner: (a, b, c) => poly([[2, 2], [98, 98], [2, 98]], a) + poly([[2, 36], [64, 98], [2, 98]], b) + poly([[2, 68], [32, 98], [2, 98]], c),
  star: (a, b, c) => box(20, 20, 60, 60, a) + dia(50, 50, 43, a) + dia(50, 50, 26, b) + dia(50, 50, 9, c)
};
const count = (n, a) => [[[50, 50]], [[30, 50], [70, 50]], [[50, 26], [28, 68], [72, 68]], [[28, 28], [72, 28], [28, 72], [72, 72]], [[24, 24], [76, 24], [24, 76], [76, 76], [50, 50]]][n - 1].map(p => dia(p[0], p[1], 17, a)).join('');

/* cols: three letters, main, second, ground. turn: degrees. stripe: letter for the thin line on top. */
const inner = (m, cols, turn = 0, stripe) => {
  const [a, b, c] = [...cols].map(k => C[k]);
  const art = typeof m === 'number' ? count(m, a) : MOTIF[m](a, b, c);
  const g = `<g transform="${stripe ? 'translate(0 12) scale(1 .88) ' : ''}rotate(${turn} 50 50)">${art}</g>`;
  return `<path d="M-1-1H101V101H-1Z" fill="${c}" stroke="none"/>${g}` + (stripe ? `<path d="M-1 0H101V9H-1Z" fill="${C[stripe]}" stroke="none"/><path d="M-1 10H101" fill="none"/>` : '');
};
const tile = (m, cols, turn, stripe) => `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g stroke="${C.K}" stroke-width="4" stroke-linejoin="round">${inner(m, cols, turn, stripe)}</g></svg>`;
const at = (x, y, s, m, cols, turn) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 100 100"><g stroke="${C.K}" stroke-width="4" stroke-linejoin="round">${inner(m, cols, turn)}</g></svg>`;

/* A stone tower of Aseer: slate ledges, painted bands, white framed windows. */
const tower = (x, base, w, h, o = {}) => {
  const top = base - h, t = w * .07, wall = o.wall || '#a9835c', dark = o.dark || '#6d4f35', lit = o.lit || C.Y;
  let s = `<path d="M${x} ${base}L${x + t} ${top}H${x + w - t}L${x + w} ${base}Z" fill="${wall}"/><path d="M${x + w * .66} ${base}L${x + w * .66} ${top}H${x + w - t}L${x + w} ${base}Z" fill="${dark}" opacity=".45"/>`;
  for (let y = base - 16, i = 0; y > top + 14; y -= 18, i++) { const k = t * (base - y) / h; s += `<path d="M${x + k - 5} ${y}H${x + w - k + 5}l-3 4H${x + k - 2}Z" fill="${dark}"/>`; }
  s += [[t - 4, 1], [w - t - 12, 1]].map(p => `<path d="M${x + p[0]} ${top + 2}v-16l8-8 8 8v16Z" fill="${C.W}" stroke="${C.K}" stroke-width="2"/>`).join('');
  s += `<path d="M${x + t - 6} ${top}H${x + w - t + 6}v9H${x + t - 6}Z" fill="${C.W}" stroke="${C.K}" stroke-width="2"/>`;
  (o.bands || []).forEach(b => { const n = b.n || 4, yy = base - h * b.at, k = t * b.at, ww = w - 2 * k, z = ww / n; for (let i = 0; i < n; i++) s += at(x + k + i * z, yy, z, b.m, b.c[i % b.c.length], 0); s += `<path d="M${x + k} ${yy}h${ww}M${x + k} ${yy + z}h${ww}" stroke="${C.K}" stroke-width="3" fill="none"/>`; });
  (o.win || []).forEach(q => { const wx = x + w * q[0], wy = base - h * q[1], z = o.z || w * .13; s += `<g class="win"><rect x="${wx - z / 2 - 4}" y="${wy - 4}" width="${z + 8}" height="${z * 1.4 + 8}" fill="${C.W}"/><rect class="pane" x="${wx - z / 2}" y="${wy}" width="${z}" height="${z * 1.4}" fill="${lit}"/><path d="M${wx} ${wy}v${z * 1.4}M${wx - z / 2} ${wy + z * .7}h${z}" stroke="${C.K}" stroke-width="2"/></g>`; });
  if (o.door) { const dw = w * .24, dh = dw * 1.7, dx = x + w / 2 - dw / 2; s += `<rect x="${dx - 5}" y="${base - dh - 5}" width="${dw + 10}" height="${dh + 5}" fill="${C.W}"/><rect x="${dx}" y="${base - dh}" width="${dw}" height="${dh}" fill="${o.door}"/><path d="M${dx + dw / 2} ${base - dh}v${dh}" stroke="${C.K}" stroke-width="2"/>`; }
  return `<g class="tower">${s}</g>`;
};
