// Dibujo fino: las mismas piezas de siempre, pero a la resolucion real de la pantalla, con luz, canto y sombra.
'use strict';
const LISO = /^#[0-9a-f]{6}$/i;                         // solo los colores enteros llevan luz; los transparentes van tal cual
const MAR = 5;                                           // margen alrededor de cada mueble, en pixeles gordos
const Fino = { n: 3 };                                   // puntos de pantalla por pixel gordo; lo pone montar()
const CAJAS = new Set(['escritorio', 'sillon', 'rascador', 'caja', 'encimera', 'nevera', 'armario', 'libreria', 'lavabo', 'lavadora', 'cama', 'cofre', 'cubo', 'heno', 'castillo', 'adorno:pecera', 'adorno:lampara']);
const lienzoDe = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

/** Pluma con las mismas ordenes que la de pixeles. relieve = cada pieza lleva su propia luz. */
function plumaFina(g, relieve = false) {
  const tono = (x0, y0, x1, y1, c, f) => { if (!relieve || f < .02 || !LISO.test(c)) return c; const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, cla(c, f)); q.addColorStop(.45, c); q.addColorStop(1, osc(c, f)); return q; };
  return {
    g, fina: true,
    r(x, y, w, h, c) {
      x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w <= 0 || h <= 0) return;
      g.fillStyle = tono(x, y, x + w * .25, y + h, c, Math.min(w, h) < 3 || w >= 72 || h >= 72 ? 0 : .17);
      const q = relieve && w < 72 && h < 72 ? Math.min(1.3, w * .28, h * .28) : 0;
      if (q < .3) { g.fillRect(x, y, w, h); return; }
      g.beginPath(); g.moveTo(x + q, y); g.arcTo(x + w, y, x + w, y + h, q); g.arcTo(x + w, y + h, x, y + h, q); g.arcTo(x, y + h, x, y, q); g.arcTo(x, y, x + w, y, q); g.fill();
    },
    e(cx, cy, rx, ry, c, desde = -1, hasta = 1) {
      if (rx <= 0 || ry <= 0) return;
      const corta = desde > -1 || hasta < 1;
      if (corta) { g.save(); g.beginPath(); g.rect(cx - rx, cy + ry * desde, rx * 2, ry * (hasta - desde)); g.clip(); }
      if (relieve && LISO.test(c) && Math.min(rx, ry) > 1.6) { const q = g.createRadialGradient(cx - rx * .35, cy - ry * .45, 0, cx, cy, Math.max(rx, ry) * 1.15); q.addColorStop(0, cla(c, .34)); q.addColorStop(.45, c); q.addColorStop(1, osc(c, .24)); g.fillStyle = q; } else g.fillStyle = c;
      g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill();
      if (corta) g.restore();
    },
    l(x0, y0, x1, y1, c, n = 1) { g.strokeStyle = c; g.lineWidth = n; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); },
    p(puntos, c) {
      const xs = puntos.map(q => q[0]), ys = puntos.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
      g.fillStyle = tono(Math.min(...xs), y0, Math.min(...xs) + (Math.max(...xs) - Math.min(...xs)) * .3, y1, c, .16);
      g.lineJoin = 'round'; g.beginPath(); puntos.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
    }
  };
}
/** Silueta de un dibujo en un solo color. */
function silueta(c, color, fuerza = 1) {
  const s = lienzoDe(c.width, c.height), g = s.getContext('2d');
  g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = fuerza; g.fillStyle = color; g.fillRect(0, 0, s.width, s.height); return s;
}
/** El borde de un dibujo que mira hacia (dx, dy), para encender o apagar el canto. */
function filo(c, color, dx, dy) {
  const s = silueta(c, color), g = s.getContext('2d'); g.globalCompositeOperation = 'destination-out'; g.drawImage(c, dx, dy); return s;
}
/** Mueble con volumen. El lienzo mide (w + 2 MAR) x (h + 2 MAR) pixeles gordos: aw y al lo dicen. */
function modelar(tipo, w, h, dibujo, op) {
  const n = Fino.n, aw = w + MAR * 2, al = h + MAR * 2, frente = lienzoDe(aw * n, al * n), f = frente.getContext('2d');
  f.scale(n, n); f.translate(MAR, MAR); dibujo(plumaFina(f, true), op);
  const c = lienzoDe(aw * n, al * n), g = c.getContext('2d'), hondo = CAJAS.has(tipo) ? 3.6 : 0;
  const cuerpo = lienzoDe(aw * n, al * n), k = cuerpo.getContext('2d');
  if (hondo) { const lado = silueta(frente, '#2b1f28', .42), arriba = silueta(frente, '#fff3d6', .3), pasos = Math.ceil(hondo * n);
    for (let i = pasos; i > 0; i--) k.drawImage(lado, i * .9, -i * .62);
    k.globalCompositeOperation = 'source-over'; for (let i = Math.ceil(pasos * .62); i > 0; i--) { k.save(); k.beginPath(); k.rect(0, 0, c.width, MAR * n + n); k.clip(); k.drawImage(arriba, i * 1.45, -i); k.restore(); } }
  k.drawImage(frente, 0, 0);
  k.globalAlpha = .42; k.drawImage(filo(frente, '#fff6dc', n * .55, n * .7), 0, 0); k.globalAlpha = .34; k.drawImage(filo(frente, '#2b1428', -n * .6, -n * .8), 0, 0); k.globalAlpha = 1;
  const tinta = silueta(cuerpo, '#2b1f28'), b = n * .5; g.globalAlpha = .82;                            // contorno, como el de los Pets
  for (let i = 0; i < 12; i++) g.drawImage(tinta, Math.cos(i * Math.PI / 6) * b, Math.sin(i * Math.PI / 6) * b);
  g.globalAlpha = 1; g.drawImage(cuerpo, 0, 0); c.aw = aw; c.al = al; return c;
}
/** Sombra blanda en el suelo. */
function sombraBlanda(g, x, y, rx, ry, a = .34) {
  g.save(); g.translate(x, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, `rgba(24,14,30,${a})`); q.addColorStop(.55, `rgba(24,14,30,${a * .6})`); q.addColorStop(1, 'rgba(24,14,30,0)');
  g.fillStyle = q; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
}

/** Resplandor de una lampara o una bombilla. */
function brillo(g, x, y, r, a) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,222,150,${a})`); q.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
/** Pone un mueble en el rectangulo x, y, w, h sin contar su margen. */
function ponerSprite(g, c, x, y, w, h) { const e = w / (c.aw - MAR * 2), f = h / (c.al - MAR * 2); g.drawImage(c, x - MAR * e, y - MAR * f, c.aw * e, c.al * f); }
/** Redondea los escalones de un dibujo de puntos y lo devuelve mas grande. Los hechos con puntos de 2 pixeles se leen por puntos; George y Luna, que vienen de fotos, pixel a pixel. */
function afinar(c) {
  const doble = (s, w, h) => {
    const d = new Uint32Array(w * h * 4), k = s.map(v => (v >>> 24 < 90 ? 0 : (v >>> 4 & 0x0E0E0E0E) + 1));      // dos tonos casi iguales cuentan como el mismo
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, a = y ? i - w : i, b = x < w - 1 ? i + 1 : i, e = x ? i - 1 : i, f = y < h - 1 ? i + w : i, o = y * w * 4 + x * 2, A = k[a], B = k[b], E = k[e], F = k[f];
      d[o] = E === A && E !== F && A !== B ? s[a] : s[i]; d[o + 1] = A === B && A !== E && B !== F ? s[b] : s[i];
      d[o + w * 2] = F === E && F !== B && E !== A ? s[e] : s[i]; d[o + w * 2 + 1] = B === F && B !== A && F !== E ? s[b] : s[i];
    }
    return d;
  };
  const leer = q => new Uint32Array(q.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, q.width, q.height).data.buffer);
  let w = c.width, h = c.height, s = leer(c), n = 0, bien = 0;
  for (let y = 0; y < h - 1; y += 2) for (let x = 0; x < w - 1; x += 2) { const i = y * w + x; if (s[i] >>> 24 < 90) continue; n++; if (s[i] === s[i + 1] && s[i] === s[i + w] && s[i] === s[i + w + 1]) bien++; }
  if (bien > n * .7) { const m = new Uint32Array((w >> 1) * (h >> 1)); for (let y = 0; y < h >> 1; y++) for (let x = 0; x < w >> 1; x++) m[y * (w >> 1) + x] = s[y * 2 * w + x * 2]; s = doble(m, w >> 1, h >> 1); }
  s = doble(s, w, h); const r = lienzoDe(w * 2, h * 2); r.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.buffer), w * 2, h * 2), 0, 0); return r;
}
/** Una pelusa: bolita de pelo suelto con sus hebras. */
function pelusa(g, x, y, c) {
  sombraBlanda(g, x + .5, y, 7, 2, .4); g.lineCap = 'round'; g.lineWidth = .35; g.strokeStyle = cla(c, .35);
  for (let i = 0; i < 15; i++) { const a = i * 2.4 + x, r = 3.4 + (i * 7 % 5) * .35, px = x + Math.cos(a) * r * 1.15, py = y - 3 + Math.sin(a) * r * .72; g.beginPath(); g.moveTo(x + Math.cos(a) * 1.5, y - 3 + Math.sin(a)); g.quadraticCurveTo(px + Math.sin(a) * 1.6, py - Math.cos(a) * 1.3, px, py); g.stroke(); }
  for (const [dx, dy, r] of [[-2, .3, 2.4], [2, .4, 2.3], [0, -.9, 2.8], [.4, .9, 2.4]]) { const q = g.createRadialGradient(x + dx - .7, y - 3 + dy - .8, 0, x + dx, y - 3 + dy, r); q.addColorStop(0, cla(c, .4)); q.addColorStop(.6, c); q.addColorStop(1, c + '00'); g.fillStyle = q; g.beginPath(); g.arc(x + dx, y - 3 + dy, r, 0, 7); g.fill(); }
}

// ---- Fondos pintados: los mismos paisajes con volumen de la version de ordenador ----
const PINTADOS = { jardin: 'jardin', playa: 'playa', nieve: 'nieve', bosque: 'bosque', arrecife: 'arrecife', rio: 'rio', pecera: 'pecera', selva: 'selva', selva2: 'selva2', selva3: 'selva3', sabana: 'sabana', sabana2: 'sabana2', sabana3: 'sabana3', granja: 'granja', granja2: 'granja2' };
const Fondos = {
  mem: new Map(), alLlegar: null,
  nombre(sala, D) { return sala.fondo === 'jardin' ? PINTADOS[D.paisaje] || 'jardin' : PINTADOS[sala.fondo]; },
  /** La imagen si ya esta; si no, la pide y avisa al llegar. */
  dar(nombre, ancho) {
    if (!nombre) return null;
    const url = `fondos/${nombre}${ancho > 1040 ? '' : '-m'}.webp`; let i = this.mem.get(url);
    if (!i) {
      i = new Image(); i.decoding = 'async'; i.onload = () => this.alLlegar?.(); i.onerror = () => setTimeout(() => this.mem.delete(url), 15000); i.src = url;
      if (this.mem.size > 2) this.mem.delete(this.mem.keys().next().value);                              // cada fondo ocupa mucha memoria: solo tres a la vez
      this.mem.set(url, i);
    }
    return i.complete && i.naturalWidth ? i : null;
  }
};
/** Coloca el fondo pintado: la linea donde acaban sus arboles o empieza su arena cae en el zocalo. */
function ponerFondo(g, P, i, nada, hora, sala) {
  const linea = nada ? .5 : sala === 'nieve' ? .53 : .568, corte = P.zocalo + 3, abajo = P.h - corte;
  const alto = Math.max(P.w * 1.55, corte / linea, abajo / (1 - linea)), e = alto / i.naturalHeight, an = i.naturalWidth * e, k = Math.max(1, P.w / an);
  g.drawImage(i, (P.w - an * k) / 2, corte - alto * k * linea, an * k, alto * k);
  const C = cielo(hora), n = C.noche; if (n > .02) { g.fillStyle = `rgba(28,36,71,${n * (sala === 'nieve' ? .25 : .5)})`; g.fillRect(0, 0, P.w, P.h); }
  if (nada || sala === 'nieve') return;
  const tarde = Math.max(0, 1 - Math.abs(hora - 19) / 1.8, 1 - Math.abs(hora - 7.5) / 1.3);
  if (tarde) { const q = g.createLinearGradient(0, 0, 0, P.h); q.addColorStop(0, `rgba(120,90,190,${.34 * tarde})`); q.addColorStop(.5, `rgba(255,140,80,${.42 * tarde})`); q.addColorStop(1, `rgba(200,90,60,${.16 * tarde})`); g.fillStyle = q; g.fillRect(0, 0, P.w, P.h); }
  if (n > .3) {
    const q = g.createLinearGradient(0, 0, 0, corte); q.addColorStop(0, `rgba(16,20,58,${.92 * n})`); q.addColorStop(.75, `rgba(34,42,96,${.72 * n})`); q.addColorStop(1, `rgba(40,48,100,${.3 * n})`); g.fillStyle = q; g.fillRect(0, 0, P.w, corte);
    for (let j = 0; j < P.w * corte / 260; j++) { g.globalAlpha = n * (.35 + (j * 37 % 60) / 100); g.fillStyle = j % 4 ? '#cdd6ff' : '#fff3cf'; g.beginPath(); g.arc(salpica(j, P.w, .7548777), salpica(j, corte * .72, .5698403), j % 7 ? .45 : .9, 0, 7); g.fill(); }
    g.globalAlpha = n; const x = P.w * .74, y = P.arriba + 16, h = g.createRadialGradient(x, y, 4, x, y, 34); h.addColorStop(0, 'rgba(255,240,190,.55)'); h.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = h; g.fillRect(x - 34, y - 34, 68, 68);
    const m = g.createRadialGradient(x - 3, y - 3, 1, x, y, 9); m.addColorStop(0, '#fffbe6'); m.addColorStop(1, '#e6cf90'); g.fillStyle = m; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.globalAlpha = 1;
  }
}

// ---- Habitaciones ----
function cieloFino(g, x, y, w, h, hora) {
  const C = cielo(hora), n = C.noche, q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, C.arriba); q.addColorStop(1, C.abajo); g.fillStyle = q; g.fillRect(x, y, w, h);
  const astro = (sx, sy, r, c1, c2, halo) => { const a = g.createRadialGradient(sx, sy, r * .5, sx, sy, r * 4); a.addColorStop(0, halo); a.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = a; g.fillRect(x, y, w, h); const b = g.createRadialGradient(sx - r * .3, sy - r * .3, 0, sx, sy, r); b.addColorStop(0, c1); b.addColorStop(1, c2); g.fillStyle = b; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill(); };
  if (n > .6) {
    for (let i = 0; i < w * h / 120; i++) { g.globalAlpha = .4 + (i * 37 % 60) / 100; g.fillStyle = '#dfe5ff'; g.beginPath(); g.arc(x + salpica(i, w, .7548777), y + salpica(i, Math.max(1, h * .75), .5698403), i % 6 ? .35 : .7, 0, 7); g.fill(); } g.globalAlpha = 1;
    astro(x + w * .74, y + Math.max(9, h * .18), 6, '#fffbe6', '#e6cf90', 'rgba(255,240,190,.4)');
  } else {
    const u = Math.max(0, Math.min(1, (hora - 7) / 13)); astro(x + 10 + (w - 20) * u, y + h * (.68 - .5 * Math.sin(Math.PI * u)), 6, '#fffdf0', '#ffd668', 'rgba(255,236,160,.65)');
    for (const [a, b, t] of [[.1, .24, 1], [.58, .38, .8], [.34, .55, .65]]) for (const [dx, dy, r] of [[0, 0, 5], [6, -3, 6], [12, -1, 5], [17, 1, 4]]) { const cx = x + w * a + dx * t + 4, cy = y + h * b + dy * t, v = g.createRadialGradient(cx, cy - r * t * .4, 0, cx, cy, r * t); v.addColorStop(0, 'rgba(255,255,255,.95)'); v.addColorStop(.7, 'rgba(255,255,255,.75)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.beginPath(); g.arc(cx, cy, r * t, 0, 7); g.fill(); }
  }
  return n;
}
/** Suelo en perspectiva: las tablas o baldosas huyen hacia un punto por encima del zocalo. */
function sueloFino(g, P, tipo, s1, s2) {
  const z = P.zocalo, H = P.h - z, cx = P.w / 2, fy = z - H * 1.15, en = (x, y) => cx + (x - cx) * (y - fy) / (P.h - fy);
  g.fillStyle = s1; g.fillRect(0, z, P.w, H);
  const filas = []; for (let i = 0, y = z, a = tipo === 'baldosa' ? 6 : 9; y < P.h; i++) { filas.push(y); y += a; a *= tipo === 'baldosa' ? 1.22 : 1.28; } filas.push(P.h + 1);
  const ancho = tipo === 'baldosa' ? 26 : 22, m = Math.ceil(P.w / ancho) + 6, trozo = (i, y0, y1) => { const a = cx + (i - m / 2) * ancho; g.beginPath(); g.moveTo(en(a, y0), y0); g.lineTo(en(a + ancho, y0), y0); g.lineTo(en(a + ancho, y1), y1); g.lineTo(en(a, y1), y1); g.closePath(); };
  if (tipo === 'baldosa') for (let j = 0; j + 1 < filas.length; j++) for (let i = 0; i < m; i++) { trozo(i, filas[j], filas[j + 1]); g.fillStyle = (i + j) % 2 ? s1 : s2; g.fill(); g.strokeStyle = 'rgba(40,24,30,.13)'; g.lineWidth = .35; g.stroke(); }
  else for (let i = 0; i < m; i++) {
    const t = ((i * 53) % 17) / 17; trozo(i, z, P.h + 1); g.fillStyle = mezcla(s1, t > .5 ? s2 : '#fff2d8', Math.abs(t - .5) * .36); g.fill();
    g.save(); trozo(i, z, P.h + 1); g.clip(); g.strokeStyle = osc(s1, .28); const a = cx + (i - m / 2) * ancho;
    for (let v = 1; v < 7; v++) { const x = a + ancho * (v / 7 + .04 * Math.sin(i * 3 + v)); g.globalAlpha = .13 + .08 * ((i + v) % 3); g.lineWidth = .35 + (v % 3) * .15; g.beginPath(); g.moveTo(en(x, z), z); for (let y = z; y <= P.h; y += 4) g.lineTo(en(x + Math.sin(y / 9 + i * 2 + v) * 1.1, y), y); g.stroke(); }
    g.globalAlpha = 1; const y = z + H * (.12 + .8 * ((i * 41) % 23) / 23); g.strokeStyle = osc(s1, .5); g.lineWidth = .5; g.beginPath(); g.moveTo(0, y); g.lineTo(P.w, y); g.stroke(); g.restore();
    trozo(i, z, P.h + 1); g.strokeStyle = osc(s1, .46); g.lineWidth = .4; g.stroke();
  }
  const b = g.createLinearGradient(0, z, 0, P.h); b.addColorStop(0, 'rgba(30,14,26,.42)'); b.addColorStop(.1, 'rgba(30,14,26,.12)'); b.addColorStop(.45, 'rgba(255,240,210,.12)'); b.addColorStop(1, 'rgba(30,14,26,.2)'); g.fillStyle = b; g.fillRect(0, z, P.w, H);
}
/** Luz de la pared: mas clara junto a la ventana, mas oscura en las esquinas. */
function paredFina(g, P) {
  const z = P.zocalo, v = P.ventana, a = g.createRadialGradient(v.x1 - 30, P.arriba + 30, 10, v.x1 - 30, P.arriba + 30, P.w * 1.15); a.addColorStop(0, 'rgba(255,248,224,.34)'); a.addColorStop(.5, 'rgba(255,248,224,0)'); a.addColorStop(1, 'rgba(40,20,40,.24)'); g.fillStyle = a; g.fillRect(0, 0, P.w, z);
  const b = g.createLinearGradient(0, z - 9, 0, z); b.addColorStop(0, '#fffaf0'); b.addColorStop(.22, '#f3e8cf'); b.addColorStop(.8, '#dccba6'); b.addColorStop(1, '#a89470'); g.fillStyle = 'rgba(40,20,40,.16)'; g.fillRect(0, z - 10.4, P.w, 1.6); g.fillStyle = b; g.fillRect(0, z - 9, P.w, 9);
}
/** Marco de ventana con hueco: sombra por dentro, cristal con brillo y alfeizar que sale. */
function marcoFino(g, v) {
  const x = v.x0 + 4, y = v.y0 + 4, w = v.x1 - v.x0 - 8, h = v.y1 - v.y0 - 6; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const a = g.createLinearGradient(0, y, 0, y + 9); a.addColorStop(0, 'rgba(24,14,40,.5)'); a.addColorStop(1, 'rgba(24,14,40,0)'); g.fillStyle = a; g.fillRect(x, y, w, 9); const b = g.createLinearGradient(x, 0, x + 6, 0); b.addColorStop(0, 'rgba(24,14,40,.38)'); b.addColorStop(1, 'rgba(24,14,40,0)'); g.fillStyle = b; g.fillRect(x, y, 6, h);
  g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(x + w * .1, y + h); g.lineTo(x + w * .34, y); g.lineTo(x + w * .5, y); g.lineTo(x + w * .26, y + h); g.fill(); g.restore();
  const s = g.createLinearGradient(0, v.y1 + 5, 0, v.y1 + 15); s.addColorStop(0, 'rgba(40,20,40,.3)'); s.addColorStop(1, 'rgba(40,20,40,0)'); g.fillStyle = s; g.fillRect(v.x0 - 3, v.y1 + 6, v.x1 - v.x0 + 8, 9);
}
