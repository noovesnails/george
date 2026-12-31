// Los Pets que crea cada persona a partir de fotos. Lee las tiras de 4 posturas (de ChatGPT o de nuestro servidor), las recorta y monta el Pet.
// Es la version movil de pets/Importar.cs. Todo se guarda solo en este dispositivo.
'use strict';
const Propios = {
  CLAVE: 'pets.propios', TOPE: 4, lista: [],
  TIRAS: [
    ['Sentado', 'sentado de frente, un poco girado hacia la derecha: 1) con los ojos abiertos, 2) igual pero con los ojos cerrados, 3) mirando hacia arriba, 4) con la cabeza ladeada', true],
    ['Andando', 'de perfil, andando hacia la derecha; los 4 momentos de un paso completo: 1) patas abiertas, 2) patas juntas, 3) patas abiertas al revés, 4) patas juntas al revés', true],
    ['Corriendo', 'de perfil, corriendo hacia la derecha: 1) encogido, 2) despegando, 3) estirado del todo en el aire, 4) cayendo sobre las patas de delante', false],
    ['Saltando', 'de perfil, mirando a la derecha: 1) agachado para coger impulso, 2) despegando hacia arriba, 3) estirado en lo alto del salto, 4) cayendo con las patas hacia abajo', false],
    ['Durmiendo', 'mirando a la derecha: 1) tumbado con la cabeza levantada, 2) tumbado con la cabeza entre las patas y los ojos entornados, 3) hecho un ovillo y dormido, 4) igual que la 3 pero un poco más hinchado, como si respirara', false],
    ['Jugando', 'sentado de lado, mirando a la derecha y hacia abajo: 1) atento y quieto, 2) adelantando una pata, 3) con esa pata levantada, 4) otra vez atento. Sin pelota: la pone el programa', false]],
  /** El texto para ChatGPT: en español, o en ingles para los otros cuatro idiomas. Tiene que ser igual en pets/Importar.cs. */
  texto(i, perro) {
    if (Idioma.actual !== 'es') return this.ingles(i, perro);
    const a = perro ? 'perro' : 'gato', p = `\n\nLas 4 posturas: ${this.TIRAS[i][1]}.\n\nUna sola fila con 4 posturas del mismo personaje, de izquierda a derecha, todas del mismo tamaño, enteras, bien separadas entre sí y con las patas a la misma altura. Fondo liso de color magenta puro (#FF00FF). Sin sombras, sin suelo, sin texto, sin números, sin marcos y sin ningún otro objeto. Imagen apaisada.`;
    return (i ? 'Ahora el mismo personaje de la primera imagen, idéntico: mismos colores, mismas manchas, mismo tamaño de cabeza y mismo estilo.' : `Te adjunto fotos de mi ${a}. Conviértelo en el personaje de un videojuego: estilo pixel art, contorno oscuro fino, cabeza grande y cuerpo pequeño. Respeta sus colores, sus manchas, la forma de las orejas y la cola, y el largo del pelo.`) + p;
  },
  POSTURAS: [
    'sitting facing the viewer, turned slightly to the right: 1) with eyes open, 2) the same but with eyes closed, 3) looking up, 4) with the head tilted to one side',
    'side view, walking to the right; the 4 moments of one full step: 1) legs apart, 2) legs together, 3) legs apart the other way round, 4) legs together the other way round',
    'side view, running to the right: 1) body tucked in, 2) taking off, 3) fully stretched out in the air, 4) landing on the front paws',
    'side view, facing right: 1) crouching to build up momentum, 2) taking off upwards, 3) stretched out at the top of the jump, 4) coming down with the paws pointing downwards',
    'facing right: 1) lying down with the head up, 2) lying down with the head between the paws and the eyes half closed, 3) curled up in a ball and asleep, 4) the same as 3 but slightly puffed up, as if breathing in',
    'sitting side-on, looking to the right and downwards: 1) alert and still, 2) reaching one paw forward, 3) with that paw raised, 4) alert again. No ball: the app adds it'],
  ingles(i, perro) {
    return (i ? 'Now the same character from the first image, identical: same colours, same markings, same head size and same style.' : `I'm attaching photos of my ${perro ? 'dog' : 'cat'}. Turn it into a video game character: pixel art style, thin dark outline, big head and small body. Keep its colours, its markings, the shape of its ears and tail, and the length of its fur.`)
      + `\n\nThe 4 poses: ${this.POSTURAS[i]}.\n\nA single row with 4 poses of the same character, from left to right, all the same size, complete, well separated from each other and with the paws at the same height. Plain pure magenta background (#FF00FF). No shadows, no floor, no text, no numbers, no frames and no other objects. Landscape image.`;
  },

  // ---- Guardar y recordar ----
  vale: p => p && /^mio\d{1,6}$/.test(p.id) && typeof p.nombre === 'string' && typeof p.atlas === 'string' && p.atlas.length < 3e6 && /^data:image\/(png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.atlas),
  cargar() {
    let l; try { l = JSON.parse(localStorage.getItem(this.CLAVE)); } catch { l = null; }
    this.lista = (Array.isArray(l) ? l : []).filter(this.vale).slice(0, this.TOPE);
    for (const p of this.lista) this.apuntar(p);
  },
  apuntar(p) { PETS[p.id] = { nombre: p.nombre.slice(0, 14), grupo: p.perro ? 'perros' : 'gatos', voz: p.perro ? 'perro' : 'gato', propio: true }; rotular(PETS[p.id], 'que', p.perro ? 'que.tuperro' : 'que.tugato'); },
  dibujo(id) { return this.lista.find(p => p.id === id)?.atlas; },
  libre() { return 'mio' + (1 + Math.max(0, ...this.lista.map(q => +q.id.slice(3)))); },
  /** Suma los Pets de una copia. Si uno trae un numero que aqui ya es de otro, se le da uno nuevo y se cambia tambien en el juego de la copia. */
  traer(c) {
    const nuevo = {}; for (const p of (Array.isArray(c.propios) ? c.propios : []).filter(this.vale)) {
      const igual = this.lista.find(q => q.atlas === p.atlas); if (igual) { nuevo[p.id] = igual.id; continue; }
      if (this.lista.length >= this.TOPE) break;
      const q = { id: this.dibujo(p.id) ? this.libre() : p.id, nombre: p.nombre.slice(0, 14), perro: !!p.perro, atlas: p.atlas, trabajo: '' }; nuevo[p.id] = q.id;
      try { localStorage.setItem(this.CLAVE, JSON.stringify([...this.lista, q])); } catch { break; }
      this.lista.push(q); this.apuntar(q);
    }
    for (const k of ['juego', 'ajustes']) if (c[k]) c[k] = JSON.parse(JSON.stringify(c[k]).replace(/"(mio\d{1,6})"/g, (t, id) => `"${propio(nuevo, id) ? nuevo[id] : 'nadie'}"`));
  },
  guardar(atlas, nombre, perro, trabajo = '') {
    if (this.lista.length >= this.TOPE) throw new Error(tr('propio.caben', { n: this.TOPE }));
    const p = { id: this.libre(), nombre, perro: !!perro, atlas: atlas.toDataURL('image/png'), trabajo };
    try { localStorage.setItem(this.CLAVE, JSON.stringify([...this.lista, p])); } catch { throw new Error(tr('propio.sinSitio')); }
    this.lista.push(p); this.apuntar(p); return p.id;
  },
  borrar(id) { this.lista = this.lista.filter(p => p.id !== id); localStorage.setItem(this.CLAVE, JSON.stringify(this.lista)); delete PETS[id]; },

  // ---- Recortar ----
  async abrir(archivo) {
    if (!/^image\/(png|jpeg|webp)$/.test(archivo.type)) throw new Error(tr('propio.tipo'));
    if (archivo.size > 40e6) throw new Error(tr('propio.pesa'));
    const u = URL.createObjectURL(archivo), i = new Image(); i.src = u; try { await i.decode(); } catch { throw new Error(tr('propio.noAbre')); } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); }
    if (i.naturalWidth * i.naturalHeight > 40e6) throw new Error(tr('propio.grande'));
    const k = Math.min(1, 1200 / Math.max(i.naturalWidth, i.naturalHeight)), c = lienzoDe(i.naturalWidth * k, i.naturalHeight * k), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); return c;
  },
  /** Separa las 4 figuras del fondo y las devuelve en orden. Si algo falla, lo dice en claro. */
  separar(c) {
    const w = c.width, h = c.height, n = w * h, im = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h), d = im.data;
    let fig = new Uint8Array(n), claros = 0; for (let i = 0; i < n; i++) if (d[i * 4 + 3] < 40) claros++;
    if (claros > n / 20) for (let i = 0; i < n; i++) fig[i] = d[i * 4 + 3] >= 128 ? 1 : 0;
    else {
      const votos = new Map(); let mejor = 0, f = 0; const voto = i => { const q = (d[i * 4] >> 4) << 8 | (d[i * 4 + 1] >> 4) << 4 | d[i * 4 + 2] >> 4, v = (votos.get(q) || 0) + 1; votos.set(q, v); if (v > mejor) { mejor = v; f = i; } };
      for (let x = 0; x < w; x += 2) { voto(x); voto((h - 1) * w + x); } for (let y = 0; y < h; y += 2) { voto(y * w); voto(y * w + w - 1); }
      if (mejor < (w + h) * .3) throw new Error(tr('propio.fondo'));
      const R = d[f * 4], G = d[f * 4 + 1], B = d[f * 4 + 2], vivo = Math.max(R, G, B) - Math.min(R, G, B) > 120, dif = i => Math.max(Math.abs(d[i * 4] - R), Math.abs(d[i * 4 + 1] - G), Math.abs(d[i * 4 + 2] - B));
      const limpio = i => { const o = i * 4; if (R > 150 && B > 150 && G < 110) { const q = Math.min(d[o], d[o + 2]) - d[o + 1]; if (q > 24) { d[o] -= q * .8; d[o + 2] -= q * .8; } } else if (G > 150 && R < 110 && B < 110) { const q = d[o + 1] - Math.max(d[o], d[o + 2]); if (q > 16) d[o + 1] -= q; } };
      fig.fill(1); const s = [], tope = vivo ? 90 : 26, entra = i => { if (fig[i] && dif(i) < tope) { fig[i] = 0; s.push(i); } };
      for (let x = 0; x < w; x++) { entra(x); entra((h - 1) * w + x); } for (let y = 0; y < h; y++) { entra(y * w); entra(y * w + w - 1); }
      while (s.length) { const i = s.pop(), x = i % w; if (x > 0) entra(i - 1); if (x < w - 1) entra(i + 1); if (i >= w) entra(i - w); if (i < n - w) entra(i + w); }
      if (vivo) for (let i = 0; i < n; i++) if (fig[i] && dif(i) < 60) fig[i] = 0;
      for (let v = 0; v < 2; v++) { const f2 = fig.slice(); for (let i = w; i < n - w; i++) if (fig[i] && (!fig[i - 1] || !fig[i + 1] || !fig[i - w] || !fig[i + w])) { f2[i] = v === 0 && dif(i) > 150 ? 1 : 0; if (vivo && f2[i]) limpio(i); } fig = f2; }
      if (vivo) for (let i = 3 * w; i < n - 3 * w; i++) if (fig[i] && (!fig[i - 3] || !fig[i + 3] || !fig[i - 3 * w] || !fig[i + 3 * w])) limpio(i);
    }
    // trozos sueltos: los grandes son figuras; los pequenos se unen a la que tengan pegada o se tiran
    const de = new Int32Array(n), ts = [], c2 = [];
    for (let i = 0; i < n; i++) {
      if (!fig[i] || de[i]) continue; const t = { id: ts.length + 1, n: 0, x0: w, y0: h, x1: -1, y1: -1 }; ts.push(t); de[i] = t.id; c2.push(i);
      while (c2.length) { const q = c2.pop(), x = q % w, y = (q - x) / w; t.n++; if (x < t.x0) t.x0 = x; if (x > t.x1) t.x1 = x; if (y < t.y0) t.y0 = y; if (y > t.y1) t.y1 = y; const va = k => { if (fig[k] && !de[k]) { de[k] = t.id; c2.push(k); } }; if (x > 0) va(q - 1); if (x < w - 1) va(q + 1); if (q >= w) va(q - w); if (q < n - w) va(q + w); }
    }
    const mayor = ts.reduce((a, t) => Math.max(a, t.n), 0); if (mayor < n / 300) throw new Error(tr('propio.nada'));
    const g4 = ts.filter(t => t.n > mayor * .22), dueno = new Int32Array(ts.length + 1), margen = Math.floor(w / 90); for (const t of g4) dueno[t.id] = t.id;
    if (g4.length !== 4) throw new Error(tr('propio.figuras', { n: g4.length }) + ' ' + tr(g4.length < 4 ? 'propio.tocan' : 'propio.solo4'));
    for (const t of ts) if (!dueno[t.id] && t.n > n / 60000) { const q = g4.find(q => t.x0 > q.x0 - margen && t.x1 < q.x1 + margen && t.y0 > q.y0 - margen && t.y1 < q.y1 + margen); if (q) dueno[t.id] = q.id; }
    const dos = g4.some(t => g4.some(q => t.y0 > q.y1)), fila = t => (dos && (t.y0 + t.y1) / 2 > h / 2 ? 1 : 0); g4.sort((a, b) => fila(a) - fila(b) || a.x0 + a.x1 - b.x0 - b.x1);
    return g4.map(t => {
      let a0 = w, b0 = h, a1 = 0, b1 = 0; const X0 = Math.max(0, t.x0 - margen), Y0 = Math.max(0, t.y0 - margen), X1 = Math.min(w - 1, t.x1 + margen), Y1 = Math.min(h - 1, t.y1 + margen), suyo = i => de[i] && dueno[de[i]] === t.id;
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) if (suyo(y * w + x)) { a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, y); b1 = Math.max(b1, y); }
      const ww = a1 - a0 + 1, hh = b1 - b0 + 1, o = new ImageData(ww, hh); for (let y = 0; y < hh; y++) for (let x = 0; x < ww; x++) { const i = (y + b0) * w + x + a0; if (suyo(i)) { const j = (y * ww + x) * 4; o.data[j] = d[i * 4]; o.data[j + 1] = d[i * 4 + 1]; o.data[j + 2] = d[i * 4 + 2]; o.data[j + 3] = 255; } }
      const r = lienzoDe(ww, hh); r.getContext('2d').putImageData(o, 0, 0); return r;
    });
  },

  // ---- Montar ----
  MAPA: [[0, 0, 1, 1, 1, 0, 0], [0, 1, 1, 2, 2, 3, 3], [0, 1, 1, 2, 2, 3, 3], [0, 2, 2, 3, 3, 0, 0], [0, 0, 1, 2, 2, 3, 3], [0, 1, 2, 2, 3, 0, 0], [0, 1, 1, 2, 2, 1, 0]], DE: [0, 1, 2, 0, 4, 3, 5],
  /** tiras[i] = 4 figuras o null. comun = dibujo de George: de ahi salen la pelota, el corazon y la zeta. */
  montar(tiras, vuelta, comun) {
    const at = lienzoDe(1540, 1360), g = at.getContext('2d'); g.imageSmoothingEnabled = false;
    const suplir = (t, k) => (tiras[t] ? [t, k] : t === 4 ? [0, 1] : t === 5 ? [0, k === 2 ? 3 : 0] : tiras[1] ? [1, k] : [0, 0]);
    const escala = (l, t) => { const an = Math.max(...l.map(b => b.width)), al = Math.max(...l.map(b => b.height)); let k = t === 0 ? 138 / l[0].height : t === 5 ? 122 / l[0].height : [0, 156, 168, 156, 142][t] / an; if (t === 1 || t === 2) k = Math.min(k, 124 / al); return Math.min(k, 214 / an, 156 / al); };
    const esc = tiras.map((l, t) => (l ? escala(l, t) : 0));
    const celda = (t0, k0, f, c) => {                      // primero a mitad de tamano y despues al doble: puntos gordos, como los demas Pets
      const [t, k] = suplir(t0, k0), b = tiras[t][k], m = lienzoDe(110, 85), q = m.getContext('2d', { willReadFrequently: true }), an = b.width * esc[t] / 2, al = b.height * esc[t] / 2;
      if (vuelta[t]) { q.translate(110, 0); q.scale(-1, 1); } q.imageSmoothingQuality = 'high'; q.drawImage(b, Math.round(55 - an / 2), Math.round(80 - al), Math.max(1, Math.round(an)), Math.max(1, Math.round(al)));
      const im = q.getImageData(0, 0, 110, 85); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] < 120 ? 0 : 255; q.putImageData(im, 0, 0); g.drawImage(m, c * 220, f * 170, 220, 170);
    };
    for (let f = 0; f < 7; f++) for (let c = 0; c < 7; c++) { celda(this.DE[f], this.MAPA[f][c], f, c); if (f === 6) g.drawImage(comun, 0, 1190, 40, 42, c * 220 + 110 + [69, 71, 72, 76, 80, 74, 70][c] - 20, 6 * 170 + 128, 40, 42); }
    for (const [c, k] of [[2, 0], [5, 1], [6, 2]]) celda(5, k, 7, c);
    for (const c of [0, 3, 4]) g.drawImage(comun, c * 220, 1190, 220, 170, c * 220, 1190, 220, 170);
    return at;
  }
};
/** La cara de un Pet para elegirlo: del dibujo comun, o la suya si lo ha creado la persona. */
function retrato(id) {
  const suyo = Propios.dibujo(id), c = document.createElement(suyo ? 'canvas' : 'i'); c.className = 'retrato';
  if (suyo) { c.width = c.height = 150; c.style.background = 'none'; const i = new Image(); i.onload = () => c.getContext('2d').drawImage(i, 35, 14, 150, 150, 0, 0, 150, 150); i.src = suyo; return c; }
  const i = Object.keys(PETS).indexOf(id); c.style.backgroundPosition = `${(i % 6) * 20}% ${Math.floor(i / 6) * 50}%`; if (window.RETRATOS) c.style.backgroundImage = `url(${window.RETRATOS})`; return c;
}
Propios.TIRAS.forEach((t, i) => rotular(t, 0, 'postura.' + i));
Propios.cargar();
