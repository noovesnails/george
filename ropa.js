// Viste a los Pets. Misma cuenta que pets/probar_ropa.py (funcion vestir): si cambia aqui, cambia en los dos sitios.
'use strict';
const CAB = 50;                                            // aire por encima de la celda, para los gorros
const hojaRopa = new Image();
const lienzo = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const PREN = Object.fromEntries(PRENDAS.map(p => [p.id, p]));
const hex3 = s => [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16));

function telaEn(tipo, n, u, v, frente) {                   // true: segundo color
  const m = (x, k) => ((x % k) + k) % k;
  if (u > .93 || u < .05) return true;
  if (tipo === 1) return m(Math.floor(u * n * 2), 2) === 1;
  if (tipo === 2) return (m(u * n, 1) - .5) ** 2 + (m(v * n / 2 + m(Math.floor(u * n), 2) * .5, 1) - .5) ** 2 < .075;
  if (tipo === 3) return Math.abs(m(u * n * .6, 1) - .5) + Math.abs(m(v * n * .4, 1) - .5) < .30 && u > .25 && u < .8;
  if (tipo === 4) return Math.abs(v - (frente ? .18 : 9)) < .13 || (!frente && Math.abs(u - .30) < .05);
  if (tipo === 5) return Math.abs(m(u * n * .7, 1) - .5) + Math.abs(m(v * n * .45 + m(Math.floor(u * n * .7), 2) * .5, 1) - .5) < .17;
  return false;
}
function vestirCuerpo(c, a, tela) {
  const [vis, cx, cy, r, , , , , x0, y0, x1, y1, cr] = a, [t, h1, h2, nn] = tela.split(','), tipo = +t, n = +nn, c1 = hex3(h1), c2 = hex3(h2);
  const g = c.getContext('2d'), img = g.getImageData(0, CAB, 220, 170), px = img.data, dx = x1 - x0, dy = y1 - y0, L = Math.max(1, dx * dx + dy * dy), largo = Math.sqrt(L), pis = vis === 0 ? 146 : 154, puntos = [], luces = [];
  for (let y = 0; y < pis; y++) for (let x = 0; x < 220; x++) {
    const i = (y * 220 + x) * 4;
    if (px[i + 3] <= 128) continue;
    const w = ((x - x0) * dx + (y - y0) * dy) / L, w1 = Math.max(0, Math.min(1, w)), d = Math.hypot(x - x0 - w1 * dx, y - y0 - w1 * dy);
    if (d >= cr * 1.06 || ((x - cx) / r) ** 2 + ((y - cy) / (r * .92)) ** 2 < 1) continue;
    const lum = px[i] * .3 + px[i + 1] * .59 + px[i + 2] * .11;
    if (lum < 40) continue;                                // el contorno se respeta
    puntos.push(i, (w * largo + cr) / (largo + 2 * cr), -((x - x0) * dy - (y - y0) * dx) / (largo * cr), d, lum); luces.push(lum);
  }
  if (!luces.length) return;
  luces.sort((p, q) => p - q);
  const mitad = luces.length >> 1, ref = luces.length % 2 ? luces[mitad] : (luces[mitad - 1] + luces[mitad]) / 2;
  for (let j = 0; j < puntos.length; j += 5) {
    const i = puntos[j], k = Math.max(.66, Math.min(1.2, .98 + (puntos[j + 4] - ref) / 255 * .42)) * (1 - .22 * Math.min(1, puntos[j + 3] / cr) ** 3), q = telaEn(tipo, n, puntos[j + 1], puntos[j + 2], vis !== 1) ? c2 : c1;
    px[i] = q[0] * k; px[i + 1] = q[1] * k; px[i + 2] = q[2] * k;
  }
  g.putImageData(img, 0, CAB);
}
/** Devuelve un lienzo de 220 x 220: la celda (f, k) del dibujo, 50 pixeles mas abajo, con la ropa puesta. */
function vestir(hoja, a, prendas, f, k) {
  const c = lienzo(220, 170 + CAB), g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = false; g.drawImage(hoja, k * 220, f * 170, 220, 170, 0, CAB, 220, 170);
  const p = prendas.map(i => PREN[i]).filter(Boolean);
  if (!a || !p.length) return c;
  const [vis, cx, cy, r, giro, nx, ny, nr, x0, y0, x1, y1, cr] = a, lado = vis === 1;
  for (const q of p) if (q.clase === 'cuerpo') vestirCuerpo(c, a, q.tela);
  if (!hojaRopa.naturalWidth) return c;
  const poner = (q, x, y, esc, ang, ox, oy, debajo) => {
    g.save(); g.globalCompositeOperation = debajo ? 'destination-over' : 'source-over'; g.imageSmoothingEnabled = false;
    g.translate(x, y + CAB); g.rotate(ang); g.scale(esc, esc); g.drawImage(hojaRopa, lado ? 220 : 0, q.fila * 170, 220, 170, -ox, -oy, 220, 170); g.restore();
  };
  for (const q of p) if (q.clase === 'espalda') poner(q, lado ? x1 - cr * .2 : (x0 + x1) / 2, lado ? (y0 + y1) / 2 - cr * .2 : (y0 + y1) / 2, cr / 26 * (lado ? 1.05 : 1), 0, 110, 84, !lado);
  for (const q of p) if (q.clase === 'cuello' && vis !== 2) poner(q, nx, ny, nr / 26, lado ? .5 : 0, 110, 80);
  for (const clase of ['cara', 'gorro']) for (const q of p) if (q.clase === clase && !(clase === 'cara' && vis === 2)) poner(q, cx, cy, r / 40, giro, 110, 104);
  return c;
}

// ---- Dibujos cargados y celdas ya vestidas ----
const Dibujos = {
  hojas: {}, celdas: new Map(), noche: 0,
  ruta: id => Propios.dibujo(id) || window.DIBUJOS?.[id] || `pets/${id}.webp`,
  pedir(id) {                                              // promesa con la imagen; se queda en memoria mientras el Pet viva en casa
    const h = this.hojas[id];
    if (h && !h.fallo) return h.lista;
    const img = new Image(), n = { img, fallo: false };
    n.lista = new Promise((bien, mal) => { img.onload = () => bien(img); img.onerror = () => { n.fallo = true; mal(new Error(tr('propio.noAbre'))); }; });
    this.hojas[id] = n; img.src = this.ruta(id); return n.lista;
  },
  soltar(quedan) { for (const id of Object.keys(this.hojas)) if (!quedan.includes(id)) delete this.hojas[id]; this.olvidar(); },
  olvidar() { this.celdas.clear(); this.finas.clear(); },
  finas: new Map(), bolas: new WeakMap(),
  ovillo(h) { let c = this.bolas.get(h); if (!c) { const m = lienzo(40, 40); m.getContext('2d').drawImage(h, 0, 7 * 170, 40, 40, 0, 0, 40, 40); this.bolas.set(h, c = afinar(m)); } return c; },
  fina(id, prendas, f, k) {                                 // la misma celda, con el borde afinado para pantallas de mucha resolucion
    const clave = `${id}|${prendas.join()}|${f}|${k}|${this.noche}`; let c = this.finas.get(clave);
    if (c) return c;
    const b = this.celda(id, prendas, f, k); if (!b) return null;
    c = afinar(b); if (this.finas.size > 70) this.finas.delete(this.finas.keys().next().value);
    this.finas.set(clave, c); return c;
  },
  celda(id, prendas, f, k) {
    const clave = `${id}|${prendas.join()}|${f}|${k}|${this.noche}`; let c = this.celdas.get(clave);
    if (c) return c;
    const h = this.hojas[id]?.img;
    if (!h?.naturalWidth) return null;
    c = vestir(h, ANCLAS[id]?.[f * 7 + k], prendas, f, k);
    if (this.noche) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(28,36,71,${this.noche * .09})`; g.fillRect(0, 0, 220, 220); }
    if (this.celdas.size > 200) this.celdas.delete(this.celdas.keys().next().value);
    this.celdas.set(clave, c); return c;
  }
};
