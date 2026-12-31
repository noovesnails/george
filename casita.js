// Los fondos de cada estancia: casa, agua, selva, sabana y granja. Se dibujan una vez, y se repasan cuando cambia la luz de la hora.
'use strict';
const CIELO = [   // hora, arriba, abajo, cuanto de noche es
  [0, '#141b3c', '#2a3566', 1], [6, '#26305e', '#6a5a86', 0.85], [7.5, '#7f9fcf', '#f6b98d', 0.25], [9.5, '#6db7e0', '#cdeaf0', 0],
  [17, '#6db7e0', '#d6ecec', 0], [19, '#7d7fc0', '#f79d6b', 0.3], [21, '#28305f', '#7b5480', 0.8], [22.5, '#141b3c', '#2a3566', 1], [24, '#141b3c', '#2a3566', 1]];
function cielo(h) {
  let i = 0;
  while (h >= CIELO[i + 1][0]) i++;
  const a = CIELO[i], b = CIELO[i + 1], t = (h - a[0]) / (b[0] - a[0]);
  return { arriba: mezcla(a[1], b[1], t), abajo: mezcla(a[2], b[2], t), noche: a[3] + (b[3] - a[3]) * t };
}

/** Medidas en pixeles gordos. arriba y abajo = lo que tapan los botones. */
function planta(w, h, arriba, abajo) {
  const util = Math.max(40, h - arriba - abajo), an = Math.min(w, 250), x0 = Math.floor((w - an) / 2), fondo = h - abajo;
  const zocalo = Math.round(fondo - Math.max(34, Math.min(120, util * .4)));
  return { w, h, an, x0, arriba, zocalo, y0: zocalo + 5, y1: fondo - 4, ventana: { x0: x0 + Math.floor(an * .44), x1: x0 + an - 9, y0: arriba + Math.round((zocalo - arriba) * .12), y1: arriba + Math.round((zocalo - arriba) * .52) } };
}

function pintarCielo(k, x, y, w, h, hora) {                // cielo de ahora mismo dentro de un rectangulo
  if (k.fina) return cieloFino(k.g, x, y, w, h, hora);
  const C = cielo(hora), n = C.noche, b = 10;
  for (let i = 0; i < b; i++) k.r(x, y + Math.floor(h * i / b), w, Math.ceil(h / b) + 1, mezcla(C.arriba, C.abajo, i / (b - 1)));
  if (n > .6) {
    for (let i = 0; i < w * h / 190; i++) k.r(x + salpica(i, w, .7548777), y + salpica(i, Math.max(1, h * .75), .5698403), 1, 1, i % 3 ? '#9aa6d6' : '#fff3cf');
    const lx = x + w * .74, ly = y + Math.max(9, h * .16); k.e(lx, ly, 6, 6, '#ffedb8'); k.r(lx + 1, ly - 2, 2, 2, '#e6cf90'); k.r(lx - 3, ly + 2, 2, 2, '#e6cf90');
  } else {
    const u = Math.max(0, Math.min(1, (hora - 7) / 13)); k.e(x + 10 + (w - 20) * u, y + h * (.68 - .5 * Math.sin(Math.PI * u)), 7, 7, '#ffe08a');
    for (const [a, q] of [[.1, .22], [.58, .36], [.34, .52]]) { const nx = x + w * a, ny = y + h * q, c = mezcla('#ffffff', C.abajo, .25); k.r(nx, ny + 3, 22, 4, c); k.r(nx + 4, ny, 9, 4, c); k.r(nx + 12, ny + 1, 6, 3, c); }
  }
  return n;
}
const colina = (k, w, y, alto, largo, fase, c, h) => { for (let x = 0; x < w; x++) { const q = Math.round(y - alto * (.5 + .5 * Math.sin(x / largo + fase)) - 2 * Math.sin(x / 7 + fase)); k.r(x, q, 1, h - q, c); } };
const matojo = (k, x, y, c) => { k.r(x, y - 3, 1, 3, c); k.r(x + 2, y - 5, 1, 5, c); k.r(x + 4, y - 3, 1, 3, c); };
function tierra(k, P, c, c2, c3) {                         // suelo de exterior con briznas
  k.r(0, P.zocalo, P.w, P.h - P.zocalo, c); k.r(0, P.zocalo, P.w, 1, cla(c, .25));
  for (let i = 0; i < P.w * (P.h - P.zocalo) / 210; i++) { const x = salpica(i, P.w, .7548777), y = P.zocalo + 7 + salpica(i, P.h - P.zocalo, .5698403); if (i % 3) matojo(k, x, y, c2); else k.r(x, y, 5, 2, c3 || c2); }
}
const palmera = (k, x, y, h, c) => { for (let i = 0; i < h; i++) k.r(x + Math.sin(i / 22) * 6, y - i, 4, 1, i % 6 ? '#8a6a48' : '#6f5238'); const tx = x + 2 + Math.sin(h / 22) * 6, ty = y - h; for (const [a, b] of [[-20, 3], [-15, -9], [0, -13], [15, -9], [20, 3], [-12, 12], [12, 12]]) { k.l(tx, ty, tx + a, ty + b, c, 3); k.l(tx + a * .5, ty + b * .5 + 2, tx + a, ty + b + 4, osc(c, .15), 2); } };
const abeto = (k, x, y, h, c, nieve) => { k.r(x - 2, y - 6, 4, 6, '#6b4630'); for (let i = 0; i < 3; i++) { const w = h * (.2 + i * .09), t = y - h + i * h * .27; k.p([[x, t], [x + w, t + h * .38], [x - w, t + h * .38]], i % 2 ? cla(c, .08) : c); if (nieve) k.p([[x, t], [x + w * .5, t + h * .18], [x - w * .5, t + h * .18]], '#f4f8fc'); } };
const copa = (k, x, y, r, c) => { k.r(x - 3, y - r, 6, r, '#6b4630'); k.e(x, y - r * 1.5, r, r * .8, c); k.e(x - r * .4, y - r * 1.7, r * .6, r * .5, cla(c, .14)); };
const rayos = (k, P, f) => { k.g.globalAlpha = f; for (let i = 0; i < 5; i++) { const x = P.w * (.05 + i * .23); k.p([[x, 0], [x + 14, 0], [x - 22, P.h], [x - 58, P.h]], '#e4fbff'); } k.g.globalAlpha = 1; };

function interior(k, P, D, hora) {                         // pared, suelo y zocalo de la casa
  const [, , p1, p2] = DECO.papel.cosas[D.papel], [, , s1, s2] = DECO.suelo.cosas[D.suelo], z = P.zocalo;
  k.r(0, 0, P.w, P.h, p1);
  if (D.papel === 'rayas') for (let x = 0; x < P.w; x += 16) k.r(x, 0, 8, z, p2);
  else for (let y = 8, f = 0; y < z - 6; y += 19, f++) for (let x = f % 2 ? 6 : 19; x < P.w; x += 26) {
    if (D.papel === 'huellas') { k.r(x, y + 2, 4, 3, p2); k.r(x - 2, y, 1, 2, p2); k.r(x, y - 1, 1, 2, p2); k.r(x + 3, y - 1, 1, 2, p2); k.r(x + 5, y, 1, 2, p2); }
    else if (D.papel === 'cielo') k.e(x, y, 3, 3, p2);
    else if (D.papel === 'rosa') { k.r(x - 3, y - 1, 3, 3, p2); k.r(x + 1, y - 1, 3, 3, p2); k.r(x - 2, y + 1, 5, 2, p2); k.r(x - 1, y + 3, 3, 1, p2); k.r(x, y + 4, 1, 1, p2); }
    else if (D.papel === 'lila') { k.r(x, y - 3, 1, 7, p2); k.r(x - 3, y, 7, 1, p2); k.r(x - 1, y - 1, 3, 3, p2); }
    else k.p([[x, y - 4], [x + 4, y], [x, y + 4], [x - 4, y]], p2);
  }
  if (k.fina) { paredFina(k.g, P); sueloFino(k.g, P, D.suelo, s1, s2); return; }
  k.r(0, z - 9, P.w, 9, '#f1e6cc'); k.r(0, z - 9, P.w, 1, '#fffaf0'); k.r(0, z - 2, P.w, 2, '#cdbd98');
  k.r(0, z, P.w, P.h - z, s1);
  if (D.suelo === 'baldosa') { for (let y = z, f = 0; y < P.h; y += 12, f++) for (let x = f % 2 ? 0 : 16; x < P.w; x += 32) k.r(x, y, 16, 12, s2); }
  else for (let y = z + 9, f = 0; y < P.h; y += 10, f++) { k.r(0, y, P.w, 1, s2); for (let x = (f * 37) % 56; x < P.w; x += 56) k.r(x, y - 9, 1, 9, s2); }
  k.g.globalAlpha = .16; k.r(0, z, P.w, 4, '#2b1f2c'); k.g.globalAlpha = 1;
}
/** Reparto parejo que parece al azar y es siempre igual: i-esimo punto entre 0 y m. */
function salpica(i, m, r = .6180340) { return Math.floor(((i + 1) * r % 1) * m); }
function ventana(k, P, hora, v = P.ventana, campo = false) {
  const w = v.x1 - v.x0, h = v.y1 - v.y0, g = k.g;
  if (h < 16) return;
  k.r(v.x0 - 1, v.y0 - 1, w + 2, h + 2, '#8a6a52'); k.r(v.x0, v.y0, w, h, '#f1e6cc');
  const x = v.x0 + 4, y = v.y0 + 4, iw = w - 8, ih = h - 6;
  g.save(); g.beginPath(); g.rect(x, y, iw, ih); g.clip();
  const n = pintarCielo(k, x, y, iw, ih, hora);
  if (campo) { k.e(x + iw * .25, y + ih + 6, iw * .5, 20, mezcla('#a5d08a', '#1c2447', n * .7)); k.e(x + iw * .85, y + ih + 6, iw * .5, 15, mezcla('#8bbf70', '#1c2447', n * .7)); }
  else for (const [a, alto, an] of [[0, 13, 14], [14, 20, 11], [25, 11, 17], [42, 24, 12], [54, 15, 16], [70, 21, 13], [83, 12, 40], [123, 18, 40]]) {
    k.r(x + a, y + ih - alto, an - 1, alto, mezcla('#6e8f8c', '#101633', n * .8));
    for (let yy = 4; yy < alto - 3; yy += 6) for (let xx = 2; xx < an - 3; xx += 5) if ((a + xx * 3 + yy) % 4 < 2) k.r(x + a + xx, y + ih - alto + yy, 2, 2, n > .4 ? '#f4c25a' : '#8fb0aa');
  }
  g.restore();
  k.r(v.x0 + w / 2 - 1, y, 3, ih, '#f1e6cc'); k.r(x, v.y0 + h * .45, iw, 2, '#f1e6cc'); k.r(v.x0 - 4, v.y1, w + 8, 5, '#fbf2dc'); k.r(v.x0 - 4, v.y1 + 4, w + 8, 2, '#cdbd98');
  if (k.fina) marcoFino(g, v);
}
function cuadro(k, x, y, clase) {
  k.r(x, y, 34, 26, '#8a5232'); k.r(x + 1, y + 1, 32, 1, '#b57a50'); k.r(x + 3, y + 3, 28, 20, '#f1e6cc');
  if (clase === 'pez') { k.e(x + 16, y + 13, 7, 4, '#c9657b'); k.p([[x + 7, y + 8], [x + 12, y + 13], [x + 7, y + 18]], '#c9657b'); k.r(x + 19, y + 11, 1, 1, '#3a2a2c'); }
  else if (clase === 'barco') { k.r(x + 3, y + 16, 28, 7, '#7cb8cf'); k.p([[x + 9, y + 15], [x + 26, y + 15], [x + 22, y + 19], [x + 12, y + 19]], '#8a5232'); k.p([[x + 17, y + 5], [x + 24, y + 14], [x + 17, y + 14]], '#c85a4e'); }
  else { k.e(x + 17, y + 12, 6, 5, '#f0b32b'); k.r(x + 16, y + 16, 2, 6, VER); k.e(x + 17, y + 12, 2, 2, '#8a5232'); }
}
function balda(k, b) {
  k.r(b.x0, b.y, b.x1 - b.x0, 5, MAD); k.r(b.x0, b.y, b.x1 - b.x0, 1, cla(MAD)); k.r(b.x0, b.y + 4, b.x1 - b.x0, 1, MADO); k.r(b.x0 + 7, b.y + 5, 3, 7, MADO); k.r(b.x1 - 10, b.y + 5, 3, 7, MADO);
  for (let i = 0; i < 9; i++) k.r(b.x0 + 1 + i % 2 * 3, b.y + 3 + i * 4, 4, 3, i % 2 ? VER : VER2);
  for (let i = 0; i < 5; i++) k.r(b.x0 + 9 + i % 2 * 3, b.y + 4 + i * 4, 3, 3, i % 2 ? VER2 : VER);
}

/* Cada fondo pinta y devuelve, si quiere, los muebles a los que se puede saltar. Los que no son la casa ponen su propio cielo. */
const FONDO = {
  salon(k, P, D, h) {
    interior(k, P, D, h); ventana(k, P, h);
    const v = P.ventana, alto = P.zocalo - P.arriba, b = { x0: P.x0 + 5, x1: P.x0 + Math.floor(P.an * .4), y: P.arriba + Math.round(alto * .46) };
    if (alto > 90) { cuadro(k, b.x0 + 10, Math.max(P.arriba + 2, b.y - 58), 'pez'); balda(k, b); return [{ id: 1, x0: v.x0 - 4, x1: v.x1 + 4, y: v.y1 + 1 }, { id: 2, ...b, y: b.y + 1 }]; }
    return alto > 60 ? [{ id: 1, x0: v.x0 - 4, x1: v.x1 + 4, y: v.y1 + 1 }] : [];
  },
  cocina(k, P, D, h) {
    interior(k, P, D, h); const z = P.zocalo, a = P.arriba, m = Math.max(a, z - 78);
    k.r(0, m, P.w, z - 9 - m, '#f4efe4'); for (let y = m; y < z - 9; y += 9) k.r(0, y, P.w, 1, '#d8d0c0'); for (let x = 0; x < P.w; x += 11) k.r(x, m, 1, z - 9 - m, '#d8d0c0'); k.r(0, m - 2, P.w, 3, '#7fa79a');
    if (z - a > 118) { ventana(k, P, h, { x0: P.x0 + P.an * .1, x1: P.x0 + P.an * .56, y0: a + 6, y1: m - 10 }); const x = P.x0 + P.an * .64, y = a + 16; k.r(x, y, P.an * .3, 3, MADO); [[2, '#c85a4e', 12], [13, '#f0c566', 9], [23, '#5f86b8', 13], [35, '#7fa79a', 10]].forEach(([q, c, t]) => { if (q < P.an * .3 - 8) { k.r(x + q + 3, y + 3, 1, 3, '#6d5a4a'); k.e(x + q + 4, y + 6 + t / 2, 5, t / 2, c); } }); }
  },
  dormitorio(k, P, D, h) {
    interior(k, P, D, h); const a = P.arriba, z = P.zocalo;
    if (z - a > 100) { ventana(k, P, h, { x0: P.x0 + 10, x1: P.x0 + P.an * .46, y0: a + 14, y1: a + 14 + Math.min(62, (z - a) * .4) }); cuadro(k, P.x0 + P.an * .56, a + 24, 'barco'); }
    const y0 = a + 2, n = cielo(h).noche;
    for (let x = 0; x <= P.w; x++) k.r(x, y0 + Math.sin((x % 34) / 34 * Math.PI) * 7, 1, 1, '#6d5a4a');
    P.luces = []; for (let x = 8; x < P.w; x += 17) { const y = y0 + Math.sin((x % 34) / 34 * Math.PI) * 7 + 1; k.r(x, y, 2, 1, '#6d5a4a'); k.r(x - 1, y + 1, 4, 4, n > .35 ? '#ffd97f' : '#fbf2dc'); if (n > .35) P.luces.push([x, y + 3, 9]); }
  },
  bano(k, P, D, h) {
    interior(k, P, D, h); const z = P.zocalo, a = P.arriba, m = a + (z - a) * .34;
    k.r(0, m, P.w, z - 9 - m, '#d6ebec'); for (let y = m, f = 0; y < z - 9; y += 10, f++) { k.r(0, y, P.w, 1, '#b4d3d6'); for (let x = f % 2 * 8; x < P.w; x += 16) k.r(x, y, 1, Math.min(10, z - 9 - y), '#b4d3d6'); } k.r(0, m - 3, P.w, 4, '#5f9aa3');
    const x = P.x0 + P.an * .72, y = m + 14; if (z - y > 50) { k.r(x, y, 34, 3, MOS); k.r(x + 4, y + 2, 16, 27, '#e8a0a8'); k.r(x + 4, y + 22, 16, 2, '#fbf2dc'); k.r(x + 22, y + 2, 9, 19, '#fbf2dc'); }
    if (m - a > 26) { const r = Math.min(13, (m - a) / 2 - 3); k.e(P.x0 + P.an * .28, a + (m - a) / 2, r + 3, r + 3, '#f1e6cc'); k.g.save(); k.g.beginPath(); k.g.arc(P.x0 + P.an * .28, a + (m - a) / 2, r, 0, 7); k.g.clip(); pintarCielo(k, P.x0 + P.an * .28 - r, a, r * 2, m - a, h); k.g.restore(); }
  },
  jardin(k, P, D, h) {
    const t = D.paisaje, z = P.zocalo; pintarCielo(k, 0, 0, P.w, z, h);
    if (t === 'playa') { k.r(0, z - 34, P.w, 40, '#4fb0cf'); for (let i = 0; i < 14; i++) k.r((i * 43) % P.w, z - 30 + i * 7 % 26, 12, 1, '#a5e0ec'); tierra(k, P, '#eed9a0', '#d9bd7c', '#fbf0cc'); palmera(k, P.x0 + 12, z + 6, 74, '#4f9a5b'); palmera(k, P.x0 + P.an - 18, z + 2, 56, '#5fae68'); return; }
    if (t === 'nieve') { colina(k, P.w, z - 26, 26, 34, 1, '#c3d6e8', z); colina(k, P.w, z - 6, 18, 24, 3, '#dfeaf4', z + 2); for (let i = 0; i < P.w / 26; i++) abeto(k, 10 + i * 27, z + 3, 40 + i * 17 % 24, '#3f7a62', true); tierra(k, P, '#f2f6fa', '#cfdeea', '#ffffff'); return; }
    if (t === 'bosque') { colina(k, P.w, z - 40, 20, 30, 1, '#7fb096', z); for (let i = 0; i < P.w / 17; i++) abeto(k, 6 + i * 18, z - 4, 62 + i * 23 % 34, i % 2 ? '#3f7a55' : '#4f8f62'); tierra(k, P, '#5f9a58', '#4b8248', '#e8596a'); return; }
    colina(k, P.w, z - 22, 24, 36, 0, '#8fc7a0', z); colina(k, P.w, z - 4, 18, 26, 2, '#79b77c', z + 2); copa(k, P.x0 + P.an - 14, z + 2, 26, '#4f9a5b'); copa(k, P.x0 + 6, z + 2, 21, '#5fa865');
    for (let x = 0; x < P.w; x += 11) { k.r(x, z - 15, 8, 17, '#fbf2dc'); k.r(x + 1, z - 17, 6, 2, '#fbf2dc'); k.r(x + 7, z - 15, 1, 17, '#d8c9a8'); } k.r(0, z - 11, P.w, 3, '#efe2c4'); tierra(k, P, '#8cbf6a', '#6fa552', '#f6d6e0');
  },
  pecera(k, P, D, h) { agua(k, P, ['#a8e0ea', '#3f8fb8'], '#e3cd9a'); const v = P.zocalo; for (const [x, a, c] of [[.05, 60, '#3f8f6a'], [.94, 76, '#4a9a78'], [.88, 48, '#57a86f']]) alga(k, P.w * x, v + 8, a, c); k.r(0, 0, 3, P.h, '#d8f3f8'); k.r(P.w - 3, 0, 3, P.h, '#d8f3f8'); k.g.globalAlpha = .35; k.r(8, P.arriba, 3, (v - P.arriba) * .7, '#ffffff'); k.r(13, P.arriba + 10, 2, (v - P.arriba) * .4, '#ffffff'); k.g.globalAlpha = 1; for (let i = 0; i < P.w / 7; i++) k.e(i * 9 + 3, P.h - 3 - i * 13 % 9, 5, 4, ['#8fb7c9', '#d98f7a', '#e8c878'][i % 3]); },
  arrecife(k, P) { agua(k, P, ['#7fd6e4', '#1f6fa8'], '#ecd6a4'); const z = P.zocalo; colina(k, P.w, z + 2, 30, 22, 1, '#3a83a8', P.h); k.r(0, z, P.w, P.h, '#ecd6a4'); [['#e07a8a', .06, 30], ['#f2a65a', .2, 22], ['#b58ad6', .52, 34], ['#e07a8a', .68, 20], ['#f2c65a', .93, 36]].forEach(([c, x, a]) => coral(k, P.w * x, z + 4, a, c)); arena(k, P); },
  rio(k, P) { agua(k, P, ['#b4e0c4', '#4a8f8a'], '#b59a6c'); const z = P.zocalo; for (let i = 0; i < 7; i++) k.e(P.w * i / 6, z + 3, 13 + i * 5 % 9, 9 + i * 3 % 6, i % 2 ? '#7d8a84' : '#93a098'); k.r(0, z + 4, P.w, P.h, '#b59a6c'); arena(k, P, '#98805a'); for (const [x, a] of [[.03, 90], [.1, 64], [.97, 82], [.9, 54]]) alga(k, P.w * x, z + 6, a, '#5a9a5c'); for (const x of [.25, .6]) { k.e(P.w * x, P.arriba + 2, 16, 4, '#4f8a5b'); k.r(P.w * x, P.arriba + 5, 1, 34, '#6aa56a'); } },
  selva(k, P, D, h) { jungla(k, P, h, 0); },
  selva2(k, P, D, h) { jungla(k, P, h, 1); },
  selva3(k, P, D, h) { jungla(k, P, h, 2); const x = P.x0 + P.an * .8; k.r(x - 9 + 40, 0, 26, P.zocalo + 8, '#7a563c'); },
  sabana(k, P, D, h) { llano(k, P, h); acacia(k, P.w * .72, P.zocalo - 2, 46); },
  sabana2(k, P, D, h) { llano(k, P, h); acacia(k, P.w * .12, P.zocalo - 2, 54); acacia(k, P.w * .9, P.zocalo - 4, 36); },
  sabana3(k, P, D, h) { llano(k, P, h); k.p([[P.w * .4, P.zocalo], [P.w * .55, P.zocalo - 90], [P.w * .8, P.zocalo - 104], [P.w, P.zocalo - 70], [P.w, P.zocalo + 2]], '#b98a5a'); k.p([[P.w * .55, P.zocalo - 90], [P.w * .8, P.zocalo - 104], [P.w * .7, P.zocalo - 60]], '#cfa06c'); },
  granja(k, P, D, h) { campo(k, P, h); granero(k, P.x0 + P.an * .56, P.zocalo + 1); valla(k, P); },
  granja2(k, P, D, h) { campo(k, P, h); const x = P.x0 + P.an * .72, z = P.zocalo; k.p([[x - 9, z], [x - 6, z - 54], [x + 8, z - 54], [x + 11, z]], '#f4ead2'); k.p([[x - 9, z - 53], [x + 1, z - 66], [x + 11, z - 53]], '#c85a4e'); k.r(x - 3, z - 12, 8, 12, '#8a5f43'); for (const [a, b] of [[24, 9], [-9, 24], [-24, -9], [9, -24]]) { k.l(x + 1, z - 52, x + 1 + a, z - 52 + b, '#8a5f43', 2); k.l(x + 2 + a * .3, z - 50 + b * .3, x + 2 + a, z - 50 + b, '#fbf2dc', 4); } valla(k, P); for (let y = P.zocalo + 14; y < P.h; y += 13) k.r(0, y, P.w, 3, '#7aa851'); },
  establo(k, P, D, h) { const z = P.zocalo; for (let x = 0; x < P.w; x += 12) { k.r(x, 0, 12, z, x % 24 ? '#b06a4c' : '#a86245'); k.r(x, 0, 1, z, '#8a4d38'); } k.r(0, P.arriba + 6, P.w, 7, '#7c4929'); k.r(0, z - 34, P.w, 5, '#7c4929'); const v = { x0: P.x0 + P.an * .36, x1: P.x0 + P.an * .76, y0: P.arriba + 24, y1: Math.max(P.arriba + 44, z - 74) }; if (z - P.arriba > 100) ventana(k, P, h, v, true); k.r(0, z, P.w, P.h - z, '#c9a45c'); for (let i = 0; i < P.w; i++) k.r((i * 53) % P.w, z + 3 + (i * 31) % (P.h - z), 7, 1, i % 2 ? '#e6c983' : '#ab8640'); k.r(0, z, P.w, 2, '#8f7034'); }
};
function agua(k, P, [a, b], suelo) { for (let i = 0; i < 16; i++) k.r(0, Math.floor(P.h * i / 16), P.w, Math.ceil(P.h / 16) + 1, mezcla(a, b, i / 15)); rayos(k, P, .1); for (let i = 0; i < 22; i++) k.e(salpica(i, P.w, .7548777), P.arriba + salpica(i, Math.max(20, P.zocalo - P.arriba), .5698403), i % 4 ? 1 : 2, i % 4 ? 1 : 2, '#dff7fb'); k.r(0, P.zocalo, P.w, P.h, suelo); arena(k, P); }
function arena(k, P, c = '#cbb27c') { for (let i = 0; i < P.w / 2; i++) k.r(salpica(i, P.w, .7548777), P.zocalo + 4 + salpica(i, P.h - P.zocalo, .5698403), i % 5 ? 2 : 6, 1, c); }
function alga(k, x, y, h, c) { for (let i = 0; i < h; i++) k.r(x + Math.sin(i / 9) * 3, y - i, i > h - 8 ? 2 : 4, 1, i % 9 > 6 ? cla(c, .2) : c); }
function coral(k, x, y, h, c) { k.r(x - 2, y - h, 5, h, c); for (const [a, b, q] of [[-10, .35, .35], [9, .5, .3], [-7, .7, .22]]) { k.l(x, y - h * b, x + a, y - h * (b + q * .5), c, 4); k.l(x + a, y - h * (b + q * .5), x + a, y - h * (b + q), c, 4); } k.r(x - 1, y - h, 1, h, cla(c)); }
function jungla(k, P, h, v) {
  pintarCielo(k, 0, 0, P.w, P.zocalo, h); const z = P.zocalo, V = ['#7dbb8a', '#5a9f6c', '#3f8557'];
  colina(k, P.w, z - 60, 24, 21, v, V[0], z); colina(k, P.w, z - 34, 24, 15, v * 2 + 1, V[1], z);
  for (let i = 0; i < P.w / 40 + 1; i++) { const x = i * 43 + v * 13 - 6; k.r(x, 0, 8, z, '#6b4c38'); k.r(x + 1, 0, 2, z, '#86634a'); k.l(x + 4, P.arriba + 20, x + 28, P.arriba + 44 + i * 9, '#5a9f6c', 2); }
  for (let x = -6; x < P.w; x += 15) { k.e(x, P.arriba - 6 + (x * 7 & 7), 13, 11, V[2]); k.e(x + 7, P.arriba - 10, 10, 9, V[1]); }
  for (let x = 6 + v * 5; x < P.w; x += 32) { k.r(x, P.arriba, 2, 26 + x % 19, V[2]); k.r(x - 1, P.arriba + 26 + x % 19, 4, 4, x % 3 ? '#f2a5b8' : '#f0c23a'); }
  for (let x = 0; x < P.w; x += 13) for (const s of [-8, -3, 4, 8]) k.l(x, z + 4, x + s, z - 12 - (x * s & 7), x % 2 ? V[2] : '#4f9560', 3);
  tierra(k, P, '#6f9f5a', '#557f46', '#9bc47a');
}
function llano(k, P, h) { const z = P.zocalo, C = cielo(h); pintarCielo(k, 0, 0, P.w, z, h); k.g.globalAlpha = .3 * (1 - C.noche); k.r(0, z - 60, P.w, 60, '#f6c77a'); k.g.globalAlpha = 1; colina(k, P.w, z - 10, 18, 40, 1, '#c9a068', z); colina(k, P.w, z - 1, 8, 24, 2, '#d8b468', z + 1); tierra(k, P, '#dcb968', '#b9943f', '#eed38c'); }
function acacia(k, x, y, h) { k.p([[x - 2, y], [x - 1, y - h * .6], [x + 2, y - h * .6], [x + 4, y]], '#6b4c38'); k.l(x, y - h * .5, x - h * .3, y - h * .78, '#6b4c38', 2); k.l(x, y - h * .5, x + h * .34, y - h * .8, '#6b4c38', 2); k.e(x, y - h * .86, h * .62, h * .14, '#6d8f45'); k.e(x - h * .1, y - h * .95, h * .4, h * .1, '#84a754'); }
function campo(k, P, h) { const z = P.zocalo; pintarCielo(k, 0, 0, P.w, z, h); colina(k, P.w, z - 20, 22, 34, 1, '#a5cf8a', z); colina(k, P.w, z - 4, 14, 26, 3, '#8fc06f', z + 2); tierra(k, P, '#8fc063', '#6fa04a', '#f7e39a'); }
function granero(k, x, y) { k.r(x, y - 46, 58, 46, '#c85a4e'); k.p([[x - 5, y - 45], [x + 8, y - 66], [x + 50, y - 66], [x + 63, y - 45]], '#7c4038'); for (let i = 0; i < 58; i += 7) k.r(x + i, y - 45, 1, 45, '#ad473e'); k.r(x + 18, y - 30, 22, 30, '#fbf2dc'); k.r(x + 20, y - 28, 18, 28, '#a5453c'); k.l(x + 20, y - 28, x + 38, y - 1, '#fbf2dc', 2); k.l(x + 38, y - 28, x + 20, y - 1, '#fbf2dc', 2); k.r(x + 24, y - 60, 10, 9, '#fbf2dc'); k.r(x + 26, y - 58, 6, 6, '#4b3a40'); }
function valla(k, P) { const z = P.zocalo; for (const y of [z - 9, z - 3]) { k.r(0, y, P.w, 3, '#b98a5c'); k.r(0, y + 2, P.w, 1, '#8a5f43'); } for (let x = 5; x < P.w; x += 24) { k.r(x, z - 14, 4, 17, '#a5744a'); k.r(x, z - 14, 4, 1, '#d1a677'); } }

/** Pinta el fondo de una estancia. Devuelve cuanto de noche es y los muebles a los que saltar. */
function pintarEstancia(cv, P, hora, sala, D) {
  cv.width = Math.round(P.w * Fino.n); cv.height = Math.round(P.h * Fino.n);
  const g = cv.getContext('2d'); g.setTransform(cv.width / P.w, 0, 0, cv.height / P.h, 0, 0);
  const k = plumaFina(g, true), pintado = Fondos.dar(Fondos.nombre(sala, D), P.w * Fino.n), n = cielo(hora).noche, dentro = ['salon', 'cocina', 'dormitorio', 'bano', 'establo'].includes(sala.fondo);
  P.luces = null;
  if (pintado) ponerFondo(g, P, pintado, ['pecera', 'arrecife', 'rio'].includes(sala.fondo), hora, Fondos.nombre(sala, D));
  const muebles = pintado ? [] : FONDO[sala.fondo](k, P, D, hora) || [], luces = P.luces;
  if (sala.alfombra) { const [, , c1, c2] = DECO.alfombra.cosas[D.alfombra], x = P.x0 + P.an * sala.alfombra[0], y = P.y0 + (P.y1 - P.y0) * sala.alfombra[1], rx = Math.min(52, P.an * .3), ry = Math.min(17, (P.y1 - P.y0) * .22); sombraBlanda(g, x, y + 2, rx * 1.12, ry * 1.3, .4); k.e(x, y, rx, ry, osc(c1, .3)); k.e(x, y - 1, rx, ry, c1); k.e(x, y - 1, rx * .82, ry * .78, c2); k.e(x, y - 1, rx * .72, ry * .66, c1); k.e(x, y - 1, rx * .3, ry * .3, c2); }
  if (dentro && n < .5) { const v = P.ventana; g.globalAlpha = .13 * (1 - n * 2); k.p([[v.x0, P.zocalo], [v.x1, P.zocalo], [v.x1 - 34, P.y1], [v.x0 - 46, P.y1]], '#fff3c4'); g.globalAlpha = 1; }   // el sol entra y se tumba en el suelo
  if (n > .02 && !pintado) { g.globalAlpha = n * (dentro ? .42 : .5); k.r(0, 0, P.w, P.h, '#1c2447'); g.globalAlpha = 1; }
  if (n > .5 && sala.fondo === 'salon') { const v = P.ventana; if (v.y1 - v.y0 > 16) ventana(k, P, hora); }
  if (luces) for (const [x, y, r] of luces) brillo(g, x, y, r * 1.8, .75 * n);
  return { noche: n, muebles };
}
if (typeof module !== 'undefined') module.exports = { planta, cielo };
