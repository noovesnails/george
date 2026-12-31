// Los muebles y las cosas de cada sitio, en pixeles gordos. Todos llevan el mismo contorno oscuro y la misma luz que los Pets.
'use strict';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mezcla = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const osc = (c, t = .25) => mezcla(c, '#2b1f2c', t), cla = (c, t = .3) => mezcla(c, '#fff8e4', t);

function pluma(g) {
  const k = {
    g,
    r(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
    e(cx, cy, rx, ry, c, desde = -1, hasta = 1) {          // elipse a escalones; desde/hasta recortan por arriba y por abajo (-1..1)
      g.fillStyle = c;
      for (let y = Math.ceil(cy - ry * -desde); y <= cy + ry * hasta; y++) { const q = 1 - ((y - cy) / ry) ** 2; if (q <= 0) continue; const m = Math.round(rx * Math.sqrt(q)); if (m) g.fillRect(Math.round(cx - m), y, m * 2, 1); }
    },
    l(x0, y0, x1, y1, c, n = 1) { const p = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); g.fillStyle = c; for (let i = 0; i <= p; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / p - n / 2), Math.round(y0 + (y1 - y0) * i / p - n / 2), n, n); },
    p(puntos, c) {                                         // poligono relleno por filas
      g.fillStyle = c; const ys = puntos.map(q => q[1]);
      for (let y = Math.min(...ys); y < Math.max(...ys); y++) { const x = []; puntos.forEach(([ax, ay], i) => { const [bx, by] = puntos[(i + 1) % puntos.length]; if ((ay <= y) !== (by <= y)) x.push(ax + (y + .01 - ay) / (by - ay) * (bx - ax)); }); x.sort((a, b) => a - b); for (let i = 0; i + 1 < x.length; i += 2) g.fillRect(Math.round(x[i]), Math.round(y), Math.max(1, Math.round(x[i + 1]) - Math.round(x[i])), 1); }
    }
  };
  return k;
}
/** Dibuja en un lienzo aparte, y le pone contorno y luz de arriba a abajo. */
function esculpir(w, h, dibujo, op, suave) {
  const c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.translate(1, 1); dibujo(pluma(g), op); g.setTransform(1, 0, 0, 1, 0, 0);
  const W = w + 2, H = h + 2, im = g.getImageData(0, 0, W, H), d = im.data, a = new Uint8Array(W * H);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 100 ? 1 : 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, arr = y && a[i - W], aba = y < H - 1 && a[i + W], izq = x && a[i - 1], der = x < W - 1 && a[i + 1];
    if (!a[i]) { if (!suave && (arr || aba || izq || der)) { d[i * 4] = 43; d[i * 4 + 1] = 31; d[i * 4 + 2] = 40; d[i * 4 + 3] = 255; } continue; }
    const t = !arr ? 26 : !aba ? -26 : !der ? -14 : !izq ? 10 : 0;
    if (t) for (let j = 0; j < 3; j++) d[i * 4 + j] += t;
  }
  g.putImageData(im, 0, 0); return c;
}

const MAD = '#a5673c', MADO = '#7c4929', CRE = '#f1e6cc', AZU = '#4a6f8c', MOS = '#f0c566', GRA = '#b34a63', VER = '#4f8a5b', VER2 = '#6aa56a', PIE = '#9a948c', MET = '#c9d2d6';
const libro = (k, x, y, w, h, c) => { k.r(x, y, w, h, c); k.r(x, y + 2, w, 1, cla(c)); };
const hojaDe = (k, x, y, lx, ly, c) => { k.l(x, y, x + lx, y + ly, c, 3); k.l(x, y, x + lx * .9, y + ly * .9, cla(c, .2)); };
function planta1(k, x, y, fase, clase) {                   // una planta del huerto, de semilla a flor
  const T = clase === 'coral' ? ['#e07a8a', '#f2a65a', '#b58ad6'] : ['#e8596a', '#f0b32b', '#a978d0'], i = Math.floor(x / 26) % 3, c = clase === 'coral' ? T[i] : '#4f9a55';
  if (!fase) { k.r(x - 1, y - 2, 2, 2, clase === 'coral' ? c : '#8fc46a'); return; }
  const alto = [0, 7, 13, 19, 22][fase];
  k.r(x - 1, y - alto, 2, alto, c);
  if (clase === 'coral') { for (let j = 1; j < fase + 1; j++) { const s = j % 2 ? 1 : -1; k.l(x, y - j * 4, x + s * 6, y - j * 4 - 5, c, 2); k.r(x + s * 6 - 1, y - j * 4 - 7, 3, 3, cla(c)); } if (fase === 4) k.e(x, y - alto, 4, 4, cla(c)); return; }
  for (let j = 0; j < fase; j++) { const s = j % 2 ? 1 : -1; k.l(x, y - 2 - j * 4, x + s * (6 - j * .6), y - 6 - j * 4, j % 2 ? '#5fae5e' : '#3f8a4c', 2); }
  if (fase === 3) k.e(x, y - alto, 3, 3, osc(T[i], .1));
  if (fase === 4) { for (const [a, b] of [[-4, 0], [4, 0], [0, -4], [0, 4], [-3, -3], [3, -3], [3, 3], [-3, 3]]) k.r(x + a - 1, y - alto + b - 1, 3, 3, T[i]); k.r(x - 2, y - alto - 2, 4, 4, '#fff1b8'); }
}

// w, h = tamano; frente = parte de abajo que tapa al Pet cuando esta dentro
const OBJ = {
  escritorio: { w: 46, h: 44, d(k) {
    k.r(13, 0, 28, 21, '#e9e2d2'); k.r(15, 2, 24, 15, '#25405a'); k.r(15, 2, 24, 4, '#6db7e0'); k.r(18, 9, 9, 2, '#f0c566'); k.r(18, 12, 14, 2, '#9fd0a8'); k.r(24, 21, 6, 4, '#bfb6a5'); k.r(20, 24, 14, 2, '#d7cfbd');
    k.r(3, 23, 6, 3, '#e8596a'); k.r(4, 19, 4, 4, '#f4f0e4'); k.r(0, 26, 46, 4, MAD); k.r(2, 30, 5, 14, MADO); k.r(39, 30, 5, 14, MADO); k.r(24, 30, 15, 11, osc(MAD, .12)); k.r(29, 34, 5, 2, MOS); } },
  sillon: { w: 50, h: 42, d(k, o) {
    const c = o || '#5d8a72'; k.e(25, 14, 20, 14, c); k.r(5, 12, 40, 18, c); k.r(9, 8, 32, 20, cla(c, .12)); for (const x of [17, 25, 33]) k.r(x, 13, 1, 2, osc(c)); k.r(8, 24, 34, 9, cla(c, .25)); k.r(8, 32, 34, 1, osc(c));
    k.e(6, 22, 6, 6, cla(c, .1)); k.e(44, 22, 6, 6, cla(c, .1)); k.r(1, 22, 9, 16, c); k.r(40, 22, 9, 16, c); k.r(9, 33, 32, 6, osc(c, .15)); k.r(4, 38, 4, 4, MADO); k.r(42, 38, 4, 4, MADO); } },
  rascador: { w: 34, h: 48, d(k) {
    k.r(3, 0, 28, 7, AZU); k.r(3, 0, 28, 2, cla(AZU)); k.r(12, 7, 10, 35, '#e0c79a'); for (let y = 9; y < 42; y += 3) k.r(12, y, 10, 1, '#c3a672'); k.r(2, 42, 30, 6, AZU); k.r(27, 7, 1, 11, '#e8dcc0'); k.e(28, 20, 3, 3, GRA); } },
  caja: { w: 32, h: 22, d(k) {
    k.e(8, 8, 5, 5, '#e8596a'); k.r(14, 2, 8, 9, '#f0b32b'); k.e(25, 8, 4, 5, '#5fa8c9'); k.r(17, 0, 2, 4, '#5fa8c9'); k.r(0, 9, 32, 13, '#c99a5c'); for (let y = 11; y < 21; y += 3) for (let x = y % 2 * 3; x < 32; x += 6) k.r(x, y, 4, 1, '#a87a42'); k.r(0, 9, 32, 2, '#dfb679'); } },
  encimera: { w: 78, h: 50, d(k) {
    k.r(0, 16, 78, 5, '#efe5d2'); k.r(2, 21, 74, 26, '#7fa79a'); k.r(3, 47, 72, 3, '#51493f'); for (const x of [3, 52]) { k.r(x + 1, 23, 21, 22, '#93b9ab'); k.r(x + 9, 26, 6, 2, MOS); }
    k.r(27, 21, 24, 26, '#e6e2da'); k.r(30, 28, 18, 13, '#33404c'); k.r(31, 29, 16, 3, '#53677a'); for (const x of [31, 37, 43]) k.r(x, 23, 3, 3, '#c85a4e');
    k.r(30, 4, 17, 11, '#c85a4e'); k.r(28, 6, 21, 3, '#e17a6a'); k.r(31, 1, 15, 3, '#e17a6a'); k.r(37, 0, 3, 2, '#33292c'); k.r(29, 15, 19, 1, '#33404c');
    k.r(58, 6, 5, 10, '#d9c49a'); k.r(66, 2, 7, 14, '#f4f0e4'); k.r(67, 6, 5, 9, '#c97b4a'); k.r(6, 10, 12, 6, '#f0b32b'); k.e(9, 9, 3, 3, '#e8596a'); k.e(15, 9, 3, 3, '#8fc46a'); } },
  nevera: { w: 34, h: 68, d(k) { k.r(1, 0, 32, 65, '#e6ede9'); k.r(1, 24, 32, 2, '#a9bab5'); k.r(26, 9, 3, 10, '#8fa39d'); k.r(26, 31, 3, 14, '#8fa39d'); k.r(5, 30, 9, 11, '#fbf2dc'); k.r(6, 32, 7, 1, '#b34a63'); k.r(6, 35, 5, 1, '#8a7a70'); k.e(9, 9, 3, 3, '#f0b32b'); k.r(15, 14, 4, 3, '#e8596a'); k.r(4, 65, 5, 3, '#51493f'); k.r(25, 65, 5, 3, '#51493f'); } },
  cuenco: { w: 26, h: 13, d(k, n) { if (n) k.e(13, 5 - n, 9, 3 + n, '#a56a3e'); if (n) for (const [x, y] of [[7, 3], [12, 1], [17, 3], [14, 4]]) k.r(x, y + 2 - n + 1, 2, 2, '#c98b55'); k.p([[0, 5], [26, 5], [22, 13], [4, 13]], '#c85a4e'); k.r(1, 5, 24, 2, '#e88a78'); k.r(10, 9, 6, 2, '#fbf2dc'); } },
  bebedero: { w: 26, h: 13, d(k, n) { k.e(13, 4, 11, 3, n ? '#7cc3e0' : '#5b6a72'); if (n) k.r(8, 3, 6, 1, '#d8f1fa'); k.p([[0, 5], [26, 5], [22, 13], [4, 13]], '#5f86b8'); k.r(1, 5, 24, 2, '#8fb0d8'); k.r(11, 8, 3, 3, '#e4f3fa'); } },
  cama: { w: 70, h: 44, frente: 13, d(k, o) {
    const c = o.color; k.r(0, 4, 70, 24, MAD); k.e(35, 6, 30, 6, MAD); k.r(4, 9, 62, 14, osc(MAD, .15)); k.r(3, 18, 64, 20, '#f6efe0'); k.e(19, 19, 13, 6, '#fffaf0'); k.e(51, 19, 13, 6, '#fffaf0');
    k.r(3, 26, 64, 13, c); k.r(3, 26, 64, 3, cla(c, .45)); for (let x = 9; x < 66; x += 10) k.r(x, 33, 3, 2, cla(c)); if (o.revuelta) { k.p([[3, 24], [30, 20], [48, 28], [67, 22], [67, 32], [3, 32]], cla(c, .2)); k.l(14, 25, 24, 35, osc(c)); k.l(40, 27, 54, 35, osc(c)); } k.r(0, 36, 70, 5, MAD); k.r(2, 41, 5, 3, MADO); k.r(63, 41, 5, 3, MADO); } },
  armario: { w: 40, h: 68, d(k) { k.r(0, 0, 40, 65, MAD); k.r(0, 0, 40, 4, cla(MAD, .2)); k.r(3, 7, 16, 54, osc(MAD, .1)); k.r(21, 7, 16, 54, osc(MAD, .1)); k.r(5, 10, 12, 22, '#bcd8dc'); k.l(7, 28, 14, 14, '#e6f4f4', 2); k.r(23, 10, 12, 48, cla(MAD, .08)); k.r(5, 36, 12, 22, cla(MAD, .08)); k.r(16, 34, 2, 5, MOS); k.r(22, 34, 2, 5, MOS); k.r(3, 65, 5, 3, MADO); k.r(32, 65, 5, 3, MADO); } },
  libreria: { w: 32, h: 60, d(k) {
    k.r(0, 0, 32, 60, MAD); for (const y of [3, 21, 39]) k.r(3, y, 26, 16, MADO);
    [['#b34a63', 5], ['#4a6f8c', 4], ['#f0c566', 5], ['#5d8a5a', 4], ['#e8875a', 5]].reduce((x, [c, w], i) => (libro(k, x, 5 + i % 2 * 2, w, 14 - i % 2 * 2, c), x + w), 4); [['#5d8a5a', 5], ['#e6d0aa', 4], ['#8f77b8', 5]].reduce((x, [c, w], i) => (libro(k, x, 24 + i, w, 13 - i, c), x + w), 4); k.e(24, 32, 4, 5, '#d9705a'); k.r(23, 24, 2, 5, VER2);
    [['#4a6f8c', 5], ['#b34a63', 5], ['#e6d0aa', 4], ['#4f8a5b', 5]].reduce((x, [c, w], i) => (libro(k, x, 42 + i % 3, w, 13 - i % 3, c), x + w), 5); } },
  banera: { w: 74, h: 36, frente: 21, d(k) { k.r(60, 0, 4, 12, MET); k.r(52, 0, 12, 3, MET); k.r(52, 3, 3, 3, MET); k.e(35, 14, 34, 5, '#a9dbea'); for (const [x, y, r] of [[8, 12, 4], [16, 10, 5], [26, 12, 4], [58, 13, 4], [48, 11, 4], [38, 13, 4]]) k.e(x, y, r, r, '#ffffff'); k.p([[0, 15], [74, 15], [68, 32], [6, 32]], '#f4f1ea'); k.r(0, 14, 74, 4, '#ffffff'); k.r(8, 25, 58, 2, '#dcd6cb'); k.r(9, 32, 6, 4, MOS); k.r(59, 32, 6, 4, MOS); } },
  lavabo: { w: 32, h: 64, d(k) { k.e(16, 16, 13, 16, MOS); k.e(16, 16, 10, 13, '#bfe0e6'); k.l(11, 21, 18, 9, '#eefafa', 2); k.r(14, 32, 4, 4, MET); k.r(0, 36, 32, 8, '#f8f5ee'); k.r(3, 44, 26, 4, '#dcd6cb'); k.r(12, 48, 8, 16, '#eeeae1'); k.r(25, 32, 3, 4, '#e8875a'); } },
  lavadora: { w: 34, h: 40, d(k, llena) { k.r(0, 0, 34, 38, '#eef0ee'); k.r(0, 0, 34, 8, '#d3dad8'); k.r(3, 2, 10, 4, '#8fa39d'); k.r(26, 2, 4, 4, '#e8596a'); k.e(17, 23, 12, 12, '#a9bab5'); k.e(17, 23, 9, 9, '#4c7fa3'); if (llena) { k.e(14, 26, 4, 3, '#e8596a'); k.e(21, 24, 3, 4, '#f0c566'); } k.l(12, 21, 17, 16, '#bfe3f0', 2); k.r(2, 38, 4, 2, '#51493f'); k.r(28, 38, 4, 2, '#51493f'); } },
  huerto: { w: 82, h: 38, d(k, o) { if (o.clase === 'coral') { k.e(41, 36, 40, 7, '#cdb27c', -1, .2); k.e(41, 34, 36, 4, '#e3cd9a'); } else { k.r(0, 28, 82, 10, MAD); k.r(0, 32, 82, 1, MADO); k.r(3, 25, 76, 4, '#6b4630'); for (let x = 6; x < 78; x += 7) k.r(x, 26, 3, 1, '#8a5f43'); } [15, 41, 67].forEach((x, i) => planta1(k, x, 26, o.fases[i], o.clase)); } },
  fuente: { w: 40, h: 40, d(k) { k.e(20, 10, 12, 3, '#8fd0e4'); k.r(18, 1, 3, 8, '#d8f1fa'); k.p([[6, 10], [34, 10], [27, 18], [13, 18]], '#b9b3a8'); k.r(16, 18, 8, 12, '#a49d92'); k.e(20, 31, 18, 4, '#8fd0e4'); k.p([[0, 31], [40, 31], [34, 40], [6, 40]], '#b9b3a8'); k.r(1, 31, 38, 2, '#d2ccc1'); } },
  tumbona: { w: 64, h: 20, frente: 6, d(k) { for (let i = 0; i < 8; i++) k.r(2 + i * 7.5, 5, 7.5, 9, i % 2 ? '#fbf2dc' : '#5fa8c9'); k.e(11, 6, 9, 5, '#f0c566'); k.r(0, 13, 64, 4, MAD); k.r(6, 16, 4, 4, MADO); k.r(54, 16, 4, 4, MADO); } },
  pelota: { w: 17, h: 17, d(k) { k.e(8, 8, 8, 8, '#e8596a'); k.p([[6, 0], [11, 0], [13, 17], [3, 17]], '#fbf2dc'); k.p([[7, 0], [10, 0], [11, 17], [6, 17]], '#5fa8c9'); } },
  castillo: { w: 76, h: 70, d(k) { const c = '#b9a48c'; k.r(6, 24, 64, 46, c); k.r(0, 14, 18, 56, c); k.r(58, 14, 18, 56, c); k.p([[0, 14], [9, 0], [18, 14]], '#c85a4e'); k.p([[58, 14], [67, 0], [76, 14]], '#c85a4e'); for (let x = 20; x < 56; x += 9) k.r(x, 19, 5, 5, c); for (let y = 30; y < 68; y += 8) for (let x = y % 16 ? 2 : 6; x < 74; x += 13) k.r(x, y, 6, 1, osc(c, .18)); k.e(38, 56, 22, 22, '#3a3348', -1, .7); k.r(16, 56, 44, 14, '#3a3348'); k.r(7, 24, 4, 7, '#3a3348'); k.r(65, 24, 4, 7, '#3a3348'); k.r(16, 68, 44, 2, '#e3cd9a'); } },
  algas: { w: 34, h: 44, d(k, n = 3) { for (const [x, h, c, f] of [[6, 26, '#3f8f6a', 0], [13, 42, '#57a86f', 1], [20, 34, '#3f8f6a', 2], [27, 38, '#6abf7c', 3]]) for (let y = 0; y < h * (n ? 1 : .45); y++) k.r(x + Math.sin(y / 5 + f) * 2.5, 43 - y, y > h - 5 ? 2 : 4, 1, c); if (n) for (let i = 0; i < n * 2; i++) k.r(5 + i * 5, 14 + i * 7 % 17, 3, 3, '#f2a65a'); } },
  burbujero: { w: 28, h: 24, d(k) { k.e(14, 22, 14, 6, '#8d8794', -1, .2); k.e(8, 17, 7, 7, '#a59fae'); k.e(20, 18, 7, 6, '#97909f'); k.r(11, 7, 7, 10, '#5fa8c9'); k.r(9, 5, 11, 3, '#8fd0e4'); k.r(12, 5, 5, 2, '#33506a'); } },
  cofre: { w: 40, h: 30, d(k) { k.p([[2, 12], [6, 1], [34, 1], [38, 12]], MAD); k.r(4, 11, 32, 4, '#ffe08a'); for (const x of [8, 14, 22, 29]) k.e(x, 11, 3, 3, '#f0c566'); k.e(18, 9, 2, 2, '#e8596a'); k.r(0, 14, 40, 16, MADO); k.r(0, 14, 40, 3, MOS); k.r(7, 14, 3, 16, MOS); k.r(30, 14, 3, 16, MOS); k.r(17, 16, 6, 7, MOS); k.r(19, 19, 2, 3, '#33292c'); } },
  esponja: { w: 30, h: 26, d(k) { k.r(3, 6, 24, 20, '#f0b32b'); k.e(15, 7, 12, 5, '#f7cf5e'); for (const [x, y] of [[7, 11], [15, 9], [22, 13], [10, 18], [19, 20], [14, 14]]) k.e(x, y, 2, 2, '#c98a1c'); } },
  anemona: { w: 66, h: 40, frente: 8, d(k) { for (let i = 0; i < 13; i++) { const x = 5 + i * 4.7, h = 20 + (i * 7) % 11; k.l(x, 34, x + Math.sin(i * 1.7) * 4, 34 - h, i % 2 ? '#e88fa8' : '#d9708f', 4); k.r(x + Math.sin(i * 1.7) * 4 - 2, 32 - h, 4, 4, '#ffd9c0'); } k.e(33, 35, 32, 7, '#b0567a', -1, .7); } },
  caracola: { w: 34, h: 28, d(k) { k.p([[2, 26], [20, 4], [33, 20], [30, 27]], '#f0c9a8'); k.e(20, 16, 12, 11, '#f6dcc0'); k.e(23, 19, 8, 7, '#e8a58f'); k.e(25, 20, 4, 4, '#b0567a'); k.l(3, 25, 18, 6, '#d9a07c'); k.l(9, 26, 20, 10, '#d9a07c'); } },
  tronco: { w: 62, h: 24, frente: 9, d(k) { k.r(8, 6, 46, 16, '#8a5f43'); k.e(54, 14, 7, 9, '#8a5f43'); k.e(8, 14, 7, 9, '#dcb98a'); k.e(8, 14, 4, 6, '#b98d5f'); k.e(8, 14, 2, 3, '#dcb98a'); k.r(16, 11, 16, 1, '#6b4630'); k.r(30, 16, 18, 1, '#6b4630'); k.r(20, 5, 26, 3, VER2); k.r(24, 8, 4, 2, VER2); k.r(38, 8, 3, 3, VER2); } },
  cascada: { w: 64, h: 104, d(k) { k.p([[0, 104], [0, 20], [12, 4], [50, 0], [64, 18], [64, 104]], '#7b8078'); for (const [x, y, w] of [[2, 32, 11], [4, 56, 9], [51, 26, 11], [53, 50, 10], [1, 78, 12], [52, 76, 11]]) k.r(x, y, w, 3, '#99a094'); k.r(15, 4, 34, 98, '#79c4dc'); for (let i = 0; i < 6; i++) k.r(17 + i * 5.5, 8 + i * 13 % 28, 2, 60 + i * 7 % 20, i % 2 ? '#d8f3fa' : '#a5dcea'); k.e(32, 98, 26, 6, '#e8f8fb'); k.e(10, 8, 10, 5, VER2); k.e(54, 6, 9, 5, VER); } },
  frutal: { w: 62, h: 98, d(k, o) { const s = o?.clase === 'acacia'; k.p([[26, 98], [28, 40], [36, 40], [40, 98]], '#8a5f43'); k.l(32, 60, 14, 36, '#8a5f43', 3); k.l(33, 56, 48, 34, '#8a5f43', 3); if (s) { k.e(31, 22, 31, 11, '#6d9a4a'); k.e(20, 15, 18, 8, '#86b25a'); k.e(44, 17, 16, 8, '#7aa652'); } else { k.e(31, 26, 28, 20, VER); k.e(18, 20, 16, 14, VER2); k.e(44, 19, 16, 13, '#5c9a60'); } if (o?.n !== 0) for (const [x, y] of [[14, 32], [27, 37], [42, 33], [50, 25], [33, 24]]) if (s) k.e(x, y - 4, 3, 3, '#e8875a'); else { k.l(x, y, x + 3, y + 5, '#f0c23a', 3); } } },
  nido: { w: 70, h: 24, frente: 11, d(k, o) { const c = o?.paja ? ['#e3c06a', '#c79a44', '#f2d88f'] : ['#6aa56a', '#4f8a5b', '#93c47d']; k.e(35, 13, 34, 11, c[1]); k.e(35, 10, 27, 6, c[2]); k.e(35, 10, 22, 4, c[0]); for (let i = 0; i < 26; i++) { const x = 4 + i * 2.4, y = 13 + (i * 5) % 8; k.l(x, y, x + (i % 2 ? 5 : -4), y + 2, c[i % 3]); } } },
  charca: { w: 80, h: 28, d(k) { k.e(40, 14, 40, 14, '#a48a5c'); k.e(40, 14, 36, 11, '#5fb0cc'); k.e(36, 12, 25, 6, '#86cbe0'); k.r(20, 10, 12, 1, '#dff5fb'); k.r(44, 15, 14, 1, '#dff5fb'); k.e(60, 10, 6, 3, VER2); k.r(59, 6, 3, 3, '#f2a5b8'); } },
  columpio: { w: 54, h: 92, d(k) { k.r(0, 0, 54, 6, '#8a5f43'); k.e(8, 3, 9, 6, VER2); k.e(46, 3, 9, 5, VER); k.r(10, 6, 2, 70, '#d9b77c'); k.r(42, 6, 2, 70, '#d9b77c'); k.r(5, 74, 44, 5, MAD); } },
  hierba: { w: 42, h: 26, d(k, n = 3) { const m = n ? 1 : .45; for (let i = 0; i < 14; i++) { const x = 3 + i * 2.8, h = (14 + (i * 7) % 11) * m; k.l(x, 25, x + (i % 3 - 1) * 4, 25 - h, ['#c9b04a', '#a9a03e', '#e0c963'][i % 3], 2); } } },
  roca: { w: 44, h: 36, d(k) { k.p([[0, 36], [4, 14], [16, 2], [32, 0], [42, 14], [44, 36]], PIE); k.p([[8, 16], [17, 5], [30, 3], [24, 14]], cla(PIE, .25)); k.l(26, 16, 34, 30, osc(PIE)); k.l(12, 20, 9, 32, osc(PIE)); k.r(2, 32, 14, 4, VER2); } },
  barro: { w: 74, h: 22, d(k) { k.e(37, 11, 37, 11, '#7a5236'); k.e(37, 10, 32, 8, '#966a48'); k.e(26, 8, 12, 3, '#ad8260'); k.r(48, 12, 8, 2, '#7a5236'); k.r(22, 13, 5, 2, '#7a5236'); } },
  cueva: { w: 84, h: 74, d(k) { const c = '#a5845f'; k.p([[0, 74], [4, 34], [18, 10], [42, 0], [66, 8], [80, 32], [84, 74]], c); k.p([[12, 34], [22, 14], [42, 5], [36, 16]], cla(c, .22)); k.e(42, 58, 27, 28, '#3b2f3a', -1, .6); k.r(15, 58, 54, 16, '#3b2f3a'); k.r(20, 68, 44, 6, '#c9a26a'); for (const [x, y] of [[6, 48], [72, 44], [66, 22]]) k.r(x, y, 7, 2, osc(c)); } },
  heno: { w: 50, h: 34, d(k, n = 3) { const c = '#e0b954'; k.r(2, 12, 46, 22, c); k.e(25, 13, 23, n ? 12 : 4, cla(c, .15)); for (let i = 0; i < 30; i++) { const x = 3 + (i * 17) % 42, y = 8 + (i * 11) % 24; k.r(x, y, 5, 1, i % 2 ? '#c79a38' : '#f4da8c'); } k.r(12, 12, 2, 22, GRA); k.r(36, 12, 2, 22, GRA); } },
  cubo: { w: 40, h: 74, d(k) { k.r(33, 0, 4, 74, MAD); k.r(8, 2, 28, 3, MAD); k.r(16, 5, 1, 6, '#e8dcc0'); k.p([[8, 11], [26, 11], [24, 25], [10, 25]], MET); k.r(8, 11, 18, 2, '#eef4f5'); for (let i = 0; i < 6; i++) k.r(10 + i * 2.7, 27 + i % 3 * 5, 1, 4, '#8fd0e4'); k.e(17, 71, 16, 3, '#8fd0e4'); } },
  // adornos
  'adorno:helecho': { w: 26, h: 40, d(k) { for (const [x, y] of [[-11, -8], [-8, -16], [0, -21], [8, -16], [11, -8], [-4, -20], [5, -19]]) hojaDe(k, 13, 26, x, y, x % 2 ? VER : VER2); k.p([[5, 26], [21, 26], [18, 40], [8, 40]], '#d9845a'); k.r(4, 25, 18, 3, '#e8a078'); } },
  'adorno:cactus': { w: 24, h: 38, d(k) { k.e(12, 9, 5, 7, '#5fa86a'); k.r(7, 9, 10, 17, '#5fa86a'); k.r(1, 11, 4, 8, '#5fa86a'); k.r(1, 17, 7, 3, '#5fa86a'); k.r(19, 7, 4, 9, '#5fa86a'); k.r(16, 14, 6, 3, '#5fa86a'); k.r(9, 12, 1, 12, '#8fcf94'); k.r(13, 8, 1, 16, '#8fcf94'); k.e(12, 2, 3, 2, '#f2a5b8'); k.p([[4, 25], [20, 25], [17, 38], [7, 38]], '#c85a4e'); } },
  'adorno:girasol': { w: 24, h: 48, d(k) { k.r(11, 16, 3, 24, VER); hojaDe(k, 12, 32, -8, -5, VER2); hojaDe(k, 13, 28, 8, -5, VER2); k.e(12, 11, 11, 11, '#f5bd2e'); k.e(12, 11, 6, 6, '#7c4929'); k.p([[4, 38], [20, 38], [17, 48], [7, 48]], '#5f86b8'); } },
  'adorno:farol': { w: 18, h: 60, luz: [9, 11], d(k) { k.p([[2, 5], [9, 0], [16, 5]], '#3f3a4a'); k.r(3, 5, 12, 14, '#ffe08a'); k.r(3, 5, 1, 14, '#3f3a4a'); k.r(14, 5, 1, 14, '#3f3a4a'); k.r(3, 18, 12, 3, '#3f3a4a'); k.r(8, 21, 3, 35, '#3f3a4a'); k.r(3, 56, 13, 4, '#3f3a4a'); } },
  'adorno:globos': { w: 34, h: 58, d(k) { for (const [x, y, c] of [[8, 13, '#e8596a'], [25, 12, '#5fa8c9'], [17, 8, '#f0c23a']]) { k.l(x, y + 8, 17, 50, '#e8dcc0'); k.e(x, y, 8, 9, c); k.r(x - 4, y - 4, 2, 3, '#ffffff'); } k.r(13, 49, 9, 9, GRA); } },
  'adorno:peluche': { w: 30, h: 34, d(k) { const c = '#c99262'; k.e(7, 5, 4, 4, c); k.e(23, 5, 4, 4, c); k.e(15, 11, 11, 10, c); k.e(15, 25, 10, 9, c); k.e(5, 31, 5, 3, cla(c, .2)); k.e(25, 31, 5, 3, cla(c, .2)); k.e(15, 14, 5, 4, '#ecd0a8'); k.r(10, 9, 2, 2, '#33292c'); k.r(18, 9, 2, 2, '#33292c'); k.r(14, 12, 3, 2, '#33292c'); k.r(10, 20, 11, 3, GRA); } },
  'adorno:molinillo': { w: 30, h: 52, d(k) { k.r(14, 14, 2, 38, '#f1e6cc'); for (const [p, c] of [[[[15, 15], [15, 1], [26, 5]], '#e8596a'], [[[15, 15], [29, 15], [25, 26]], '#f0c23a'], [[[15, 15], [15, 29], [4, 25]], '#5fa8c9'], [[[15, 15], [1, 15], [5, 4]], '#8fc46a']]) k.p(p, c); k.r(13, 13, 4, 4, '#fff8e4'); } },
  'adorno:trofeo': { w: 28, h: 38, d(k) { k.e(4, 8, 4, 5, '#d9a02c'); k.e(24, 8, 4, 5, '#d9a02c'); k.p([[5, 0], [23, 0], [21, 14], [16, 20], [12, 20], [7, 14]], '#f5c63a'); k.r(8, 3, 3, 9, '#fff0b0'); k.r(12, 19, 4, 8, '#d9a02c'); k.r(7, 27, 14, 3, '#f5c63a'); k.r(5, 30, 18, 8, MADO); k.r(10, 32, 8, 3, '#f5c63a'); } },
  'adorno:seta': { w: 38, h: 42, d(k) { k.r(13, 18, 12, 22, '#f6ecd6'); k.e(19, 39, 9, 3, '#e3d4b4'); k.e(19, 18, 19, 17, '#d9474a', -1, .25); for (const [x, y, r] of [[9, 13, 3], [19, 6, 3], [28, 13, 4], [18, 16, 2]]) k.e(x, y, r, r, '#fff6ea'); } },
  'adorno:ancla': { w: 32, h: 42, d(k) { const c = '#6b7a88'; k.e(16, 4, 4, 4, c); k.r(14, 7, 4, 31, c); k.r(7, 11, 18, 4, c); k.l(2, 26, 7, 35, c, 4); k.l(7, 35, 16, 39, c, 4); k.l(16, 39, 25, 35, c, 4); k.l(25, 35, 30, 26, c, 4); k.l(18, 9, 27, 30, '#d9b77c', 2); } },
  'adorno:tortuga': { w: 42, h: 26, d(k) { const c = '#8c9a86'; k.e(36, 15, 6, 5, cla(c, .15)); k.r(38, 13, 2, 2, '#33292c'); k.e(9, 23, 5, 3, c); k.e(28, 23, 5, 3, c); k.e(18, 16, 17, 14, '#6f8468', -1, .5); for (const [x, y] of [[10, 13], [19, 8], [27, 14], [18, 17]]) k.r(x, y, 5, 4, '#91a886'); } },
  'adorno:arbolito': { w: 38, h: 62, luz: [19, 26], d(k) { k.r(16, 52, 6, 10, MADO); for (const [y, w] of [[6, 11], [20, 15], [34, 19]]) k.p([[19, y - 4], [19 + w, y + 18], [19 - w, y + 18]], y === 20 ? '#3f8a5a' : '#357a4f'); for (const [x, y, c] of [[14, 19, '#ffd97f'], [23, 22, '#e8596a'], [10, 34, '#8fd0e4'], [26, 36, '#ffd97f'], [18, 32, '#e8596a'], [7, 49, '#ffd97f'], [19, 47, '#8fd0e4'], [30, 49, '#e8596a']]) k.r(x, y, 3, 3, c); k.p([[19, -1], [23, 6], [15, 6]], '#f5c63a'); } }
};
const Sprites = {
  mem: new Map(),
  /** Lienzo del objeto; op = color, fase... La noche lo oscurece igual que al fondo. */
  dar(tipo, op, noche = 0) {
    const o = OBJ[tipo], n = Math.round(noche * 4), clave = tipo + JSON.stringify(op ?? '') + n + '/' + Fino.n; let c = this.mem.get(clave);
    if (c) return c;
    c = modelar(tipo, o.w, o.h, o.d, op);
    if (n) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(24,30,66,${n * .13})`; g.fillRect(0, 0, c.width, c.height); }
    if (this.mem.size > 48) this.mem.delete(this.mem.keys().next().value);
    this.mem.set(clave, c); return c;
  }
};
if (typeof module !== 'undefined') module.exports = { OBJ, USADOS: Object.keys(OBJ) };
