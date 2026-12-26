// La casita de George: se dibuja con pixeles gordos, del mismo tamano que los del gato, y sigue la hora real.
'use strict';
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mezcla = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const CIELO = [   // hora, arriba, abajo, cuanto de noche es
  [0, '#141b3c', '#2a3566', 1], [6, '#26305e', '#6a5a86', 0.85], [7.5, '#7f9fcf', '#f6b98d', 0.25], [9.5, '#6db7e0', '#cdeaf0', 0],
  [17, '#6db7e0', '#d6ecec', 0], [19, '#7d7fc0', '#f79d6b', 0.3], [21, '#28305f', '#7b5480', 0.8], [22.5, '#141b3c', '#2a3566', 1], [24, '#141b3c', '#2a3566', 1]];
function cielo(h) {
  let i = 0;
  while (h >= CIELO[i + 1][0]) i++;
  const a = CIELO[i], b = CIELO[i + 1], t = (h - a[0]) / (b[0] - a[0]);
  return { arriba: mezcla(a[1], b[1], t), abajo: mezcla(a[2], b[2], t), noche: a[3] + (b[3] - a[3]) * t };
}

/** Medidas de la casita en pixeles gordos. bajo = alto reservado para los botones. */
function planta(w, h, bajo) {
  const fy = h - bajo - 10, util = fy - 34;                // deja sitio al reloj del telefono
  const an = Math.min(w, 260), x0 = Math.floor((w - an) / 2);
  const v = { x0: x0 + Math.floor(an * 0.40), x1: x0 + an - 7 };
  v.y1 = 34 + Math.floor(util * 0.42); v.y0 = Math.max(30, v.y1 - Math.min(92, Math.floor(util * 0.36)));
  return {
    w, h, fy, ventana: v,
    balda: { x0: x0 + 5, x1: x0 + Math.floor(an * 0.42), y: 34 + Math.floor(util * 0.63) },
    arbol: { x0: x0 + an - 60, x1: x0 + an - 4, y: fy - Math.floor(Math.min(70, util * 0.24)) },
    cama: x0 + Math.floor(an * 0.31)
  };
}
function pintarCasita(cv, P, hora) {
  cv.width = P.w; cv.height = P.h;
  const g = cv.getContext('2d'), C = cielo(hora), n = C.noche;
  const c = h => mezcla(h, '#1c2447', n * 0.66);
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const { fy, ventana: v, balda: b, arbol: a } = P, zocalo = fy - 13;

  // pared con papel de huellas
  r(0, 0, P.w, P.h, c('#b9d6c4'));
  for (let y = 8, k = 0; y < zocalo - 8; y += 19, k++)
    for (let x = k % 2 ? 6 : 19; x < P.w; x += 26) {
      const q = c('#a9cab7');
      r(x, y + 2, 4, 3, q); r(x - 2, y, 1, 2, q); r(x, y - 1, 1, 2, q); r(x + 3, y - 1, 1, 2, q); r(x + 5, y, 1, 2, q);
    }
  // suelo de madera
  r(0, zocalo - 5, P.w, 5, c('#f1e6cc')); r(0, zocalo - 1, P.w, 1, c('#cdbd98'));
  r(0, zocalo, P.w, P.h - zocalo, c('#c58a58'));
  for (let y = zocalo + 7, k = 0; y < P.h; y += 8, k++) {
    r(0, y, P.w, 1, c('#ab7244'));
    for (let x = (k * 37) % 50; x < P.w; x += 50) r(x, y - 7, 1, 7, c('#ab7244'));
  }

  // ventana: el cielo es el de ahora mismo
  const vw = v.x1 - v.x0, vh = v.y1 - v.y0;
  r(v.x0, v.y0, vw, vh, c('#f1e6cc'));
  const ix = v.x0 + 4, iy = v.y0 + 4, iw = vw - 8, ih = vh - 6;
  g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
  const bandas = 9;
  for (let i = 0; i < bandas; i++) r(ix, iy + Math.floor(ih * i / bandas), iw, Math.ceil(ih / bandas) + 1, mezcla(C.arriba, C.abajo, i / (bandas - 1)));
  if (n > 0.6) {
    for (let i = 0; i < 26; i++) r(ix + (i * 47 + 5) % iw, iy + (i * 29 + 3) % Math.floor(ih * 0.7), 1, 1, i % 3 ? '#9aa6d6' : '#fff3cf');
    const lx = ix + iw * 0.72, ly = iy + 9;
    r(lx + 2, ly, 7, 11, '#ffedb8'); r(lx, ly + 2, 11, 7, '#ffedb8'); r(lx + 1, ly + 1, 9, 9, '#ffedb8'); r(lx + 6, ly + 3, 2, 2, '#e6cf90'); r(lx + 3, ly + 6, 2, 2, '#e6cf90');
  } else {
    const u = Math.max(0, Math.min(1, (hora - 7) / 13)), sx = ix + 4 + (iw - 20) * u, sy = iy + ih * (0.62 - 0.5 * Math.sin(Math.PI * u));
    r(sx + 2, sy, 8, 12, '#ffe08a'); r(sx, sy + 2, 12, 8, '#ffe08a'); r(sx + 1, sy + 1, 10, 10, '#ffe08a');
    for (const [nx, ny] of [[0.08, 0.2], [0.55, 0.36]]) {
      const x = ix + iw * nx, y = iy + ih * ny, q = mezcla('#ffffff', C.abajo, 0.25);
      r(x, y + 3, 22, 4, q); r(x + 4, y, 9, 4, q); r(x + 12, y + 1, 6, 3, q);
    }
  }
  const casas = [[0, 13, 14], [14, 20, 11], [25, 11, 17], [42, 24, 12], [54, 15, 16], [70, 21, 13], [83, 12, 40], [123, 18, 40]];
  for (const [x, h, w] of casas) {
    r(ix + x, iy + ih - h, w - 1, h, mezcla('#6e8f8c', '#101633', n * 0.8));
    for (let yy = 4; yy < h - 3; yy += 6) for (let xx = 2; xx < w - 3; xx += 5) if ((x + xx * 3 + yy) % 4 < 2) r(ix + x + xx, iy + ih - h + yy, 2, 2, n > 0.4 ? '#f4c25a' : '#8fb0aa');
  }
  g.restore();
  r(v.x0 + vw / 2 - 1, iy, 3, ih, c('#f1e6cc')); r(ix, v.y0 + vh * 0.42, iw, 2, c('#f1e6cc'));
  r(v.x0 - 4, v.y1, vw + 8, 5, c('#fbf2dc')); r(v.x0 - 4, v.y1 + 4, vw + 8, 2, c('#cdbd98'));

  // cuadro con un pez y balda con planta
  const qx = b.x0 + 9, qy = Math.max(v.y0 + 6, b.y - 96);
  r(qx, qy, 34, 26, c('#8a5232')); r(qx + 3, qy + 3, 28, 20, c('#f1e6cc'));
  const pez = c('#c9657b');
  r(qx + 11, qy + 9, 11, 7, pez); r(qx + 9, qy + 11, 15, 3, pez); r(qx + 6, qy + 8, 3, 3, pez); r(qx + 6, qy + 14, 3, 3, pez); r(qx + 20, qy + 11, 1, 1, c('#3a2a2c'));
  r(b.x0, b.y, b.x1 - b.x0, 5, c('#a5673c')); r(b.x0, b.y + 4, b.x1 - b.x0, 1, c('#7c4929'));
  r(b.x0 + 7, b.y + 5, 3, 7, c('#7c4929')); r(b.x1 - 10, b.y + 5, 3, 7, c('#7c4929'));
  // hiedra que cuelga de la balda
  const hoja = c('#4f8a5b'), hoja2 = c('#6aa56a');
  for (let i = 0; i < 9; i++) { r(b.x0 + 1 + (i % 2) * 3, b.y + 3 + i * 4, 4, 3, i % 2 ? hoja : hoja2); }
  for (let i = 0; i < 5; i++) { r(b.x0 + 9 + (i % 2) * 3, b.y + 4 + i * 4, 3, 3, i % 2 ? hoja2 : hoja); }

  // rascador
  const m = (a.x0 + a.x1) / 2;
  r(m - 5, a.y + 6, 10, fy - a.y - 6, c('#e0c79a'));
  for (let y = a.y + 8; y < fy - 4; y += 3) r(m - 5, y, 10, 1, c('#c3a672'));
  r(a.x0 + 4, fy - 5, a.x1 - a.x0 - 8, 7, c('#4a6f8c')); r(a.x0 + 4, fy - 5, a.x1 - a.x0 - 8, 2, c('#6189a6'));
  r(a.x0, a.y, a.x1 - a.x0, 8, c('#4a6f8c')); r(a.x0, a.y, a.x1 - a.x0, 2, c('#6189a6'));

  // cojin
  const cx = P.cama, cj = (dx, dy, w, h, q) => r(cx + dx, fy + dy, w, h, c(q));
  cj(-29, -2, 58, 5, '#c98f2e'); cj(-27, -4, 54, 9, '#c98f2e'); cj(-23, -6, 46, 13, '#c98f2e');
  cj(-25, -3, 50, 4, '#f0c566'); cj(-21, -5, 42, 7, '#f0c566'); cj(-21, 5, 42, 1, '#a87424');

  // guirnalda de luces: solo encendida de noche
  const y0 = v.y0 - 12;
  for (let x = 0; x <= P.w; x++) { const y = y0 + Math.sin((x % 34) / 34 * Math.PI) * 7; r(x, y, 1, 1, c('#6d5a4a')); }
  for (let x = 8; x < P.w; x += 17) {
    const y = y0 + Math.sin((x % 34) / 34 * Math.PI) * 7 + 1, luz = n > 0.35;
    if (luz) { g.globalAlpha = 0.13 * n; r(x - 5, y - 2, 12, 9, '#ffcf6b'); r(x - 3, y - 4, 8, 13, '#ffcf6b'); g.globalAlpha = 1; }
    r(x, y, 2, 1, c('#6d5a4a')); r(x - 1, y + 1, 4, 3, luz ? '#ffd97f' : c('#f1e6cc')); r(x, y + 4, 2, 1, luz ? '#fff1c4' : c('#f1e6cc'));
  }
  return n;
}
if (typeof module !== 'undefined') module.exports = { planta, cielo };
