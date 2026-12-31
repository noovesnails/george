// El vestidor y la tienda.
'use strict';
const Paneles = {
  alCambiar: () => {}, pestRopa: 'conjuntos', pestTienda: 'ropa', deQuien: null, cajas: {}, pose: 0,
  el(t, p, ...h) { const e = Object.assign(document.createElement(t), p); e.append(...h); return e; },
  precio(n) { return this.el('span', { className: 'precio' }, icono('huella', 14), Idioma.numero(n)); },
  lienzo(w, h, f) { const c = lienzo(w * 3, h * 3); c.style.aspectRatio = `${w} / ${h}`; c.setAttribute('aria-hidden', 'true'); const g = c.getContext('2d'); g.scale(3, 3); g.imageSmoothingEnabled = false; f(g, plumaFina(g, true)); return c; },

  // ---- Muestras ----
  caja(fila) {                                             // el trozo de ropa.png que ocupa la prenda
    if (this.cajas[fila]) return this.cajas[fila];
    const c = lienzo(220, 170), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(hojaRopa, 0, fila * 170, 220, 170, 0, 0, 220, 170);
    const d = g.getImageData(0, 0, 220, 170).data; let a = 220, b = 170, x1 = 0, y1 = 0;
    for (let y = 0; y < 170; y++) for (let x = 0; x < 220; x++) if (d[(y * 220 + x) * 4 + 3] > 20) { a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return (this.cajas[fila] = [a, b, x1 - a + 1, y1 - b + 1]);
  },
  prenda(p, w = 96, h = 64) {
    return this.lienzo(w, h, (g, k) => {
      if (p.clase !== 'cuerpo') { const [x, y, a, b] = this.caja(p.fila), s = Math.min(1, (w - 6) / a, (h - 6) / b); g.drawImage(hojaRopa, x, p.fila * 170 + y, a, b, (w - a * s) / 2, (h - b * s) / 2, a * s, b * s); return; }
      const [t, c1, c2, n] = p.tela.split(','), x0 = w / 2 - 22, y0 = 8, forma = (x, y) => { const a = Math.abs(x - 22); return (a < 15 && y > 0 && !(a < 6 && y < 5)) || (a >= 13 && a < 22 && y > 1 + (a - 13) * .6 && y < 20 - (a - 13) * .2); };
      for (let y = 0; y < 50; y += 2) for (let x = 0; x < 46; x += 2) {
        const borde = !forma(x, y) && (forma(x - 2, y) || forma(x + 2, y) || forma(x, y - 2) || forma(x, y + 2));
        if (borde) k.r(x0 + x, y0 + y, 2, 2, '#2b1f28');
        else if (forma(x, y) && y < 48) { const c = telaEn(+t, +n, y / 50, (x - 22) / 16, true) ? '#' + c2 : '#' + c1; k.r(x0 + x, y0 + y, 2, 2, Math.abs(x - 22) > 12 ? osc(c, .12) : c); }
      }
    });
  },
  cosa(hueco, id) {                                        // muestra de mueble, pared o adorno
    const w = 96, h = 64, sprite = (t, op) => this.lienzo(w, h, g => { const s = Sprites.dar(t, op), e = Math.min(1.3, (w - 4) / s.aw, (h - 2) / s.al); g.imageSmoothingEnabled = true; g.drawImage(s, (w - s.aw * e) / 2, h - s.al * e, s.aw * e, s.al * e); });
    if (hueco === 'adorno') return sprite('adorno:' + id);
    const D = { ...Juego.v.deco, [hueco]: id }, c = DECO[hueco].cosas[id];
    if (hueco === 'sillon') return sprite('sillon', c[2]);
    if (hueco === 'cama') return sprite('cama', { color: c[2] });
    if (hueco === 'paisaje') { const i = this.el('img', { src: `fondos/mini-${id === 'pradera' ? 'jardin' : id}.webp`, alt: '', width: 96, height: 64 }); i.className = 'paisaje'; return i; }
    return this.lienzo(w, h, (g, k) => {
      const P = planta(w, h, 0, 0); if (hueco === 'suelo') P.zocalo = 14; else if (hueco === 'papel') P.zocalo = 52;
      if (hueco === 'alfombra') { k.r(0, 0, w, h, DECO.suelo.cosas[D.suelo][2]); k.e(48, 33, 44, 24, osc(c[2], .3)); k.e(48, 31, 44, 24, c[2]); k.e(48, 31, 36, 19, c[3]); k.e(48, 31, 31, 16, c[2]); k.e(48, 31, 13, 7, c[3]); }
      else interior(k, P, D, 13);
    });
  },
  /** Boton de una cosa: la compra si no la tiene (y llegan las huellas), o la usa. */
  ficha({ id, nombre, dibujo, puesta, usar, extra }) {
    const tiene = Juego.tiene(id), p = Juego.precio(id), llega = Juego.v.huellas >= p;
    const b = this.el('button', { type: 'button', className: 'cosa' + (tiene ? '' : ' cerrada') }, dibujo, this.el('span', { textContent: nombre }));
    if (!tiene) { b.append(this.precio(p)); b.setAttribute('aria-label', tr('tienda.precio', { cosa: nombre, n: p }) + (llega ? '' : tr('tienda.teFaltan', { n: p - Juego.v.huellas }))); }
    else { b.setAttribute('aria-pressed', !!puesta); b.append(this.el('small', { textContent: puesta ? extra?.[0] || tr(id.includes(':') ? 'tienda.enUso' : 'tienda.puesto') : extra?.[1] || tr('tienda.tuyo') })); }
    b.onclick = () => {
      if (!tiene) {
        if (!Juego.comprar(id)) { this.avisar(tr('tienda.faltan', { n: p - Juego.v.huellas }) + ' ' + tr('tienda.con', { n: Math.ceil((p - Juego.v.huellas) / 10) })); return; }
        Sonidos.efecto('huella'); this.avisar(tr('tienda.yaTuyo', { cosa: nombre }));
      }
      usar(); this.alCambiar(); this.repintar(id);
    };
    b.dataset.id = id; return b;
  },
  avisar(t) { this.aviso.textContent = t; },
  repintar(foco) { const d = document.querySelector('dialog[open]'); if (!d) return; const y = d.scrollTop; if (d.id === 'd-ropa') this.ropa(true); else if (d.id === 'd-tienda') this.tienda(true); d.scrollTop = y; if (foco) d.querySelector(`[data-id="${foco}"]`)?.focus({ preventScroll: true }); },
  pestanas(lista, ahora, elegir) {
    return this.el('div', { className: 'pestanas', role: 'group' }, ...lista.map(([k, t]) => { const b = this.el('button', { type: 'button', textContent: t }); b.setAttribute('aria-pressed', k === ahora); b.onclick = () => { elegir(k); this.repintar(); [...document.querySelectorAll('dialog[open] .pestanas button')].find(q => q.textContent === t)?.focus({ preventScroll: true }); }; return b; }));
  },
  cabecera() { const t = this.aviso?.textContent; this.aviso = this.el('p', { className: 'aviso', textContent: this.mantener ? t : '' }); this.aviso.setAttribute('role', 'status'); return this.aviso; },

  // ---- Vestidor ----
  ropa(otra) {
    const caja = document.getElementById('ropa'), J = Juego, lista = J.residentes();
    if (!otra || !lista.includes(this.deQuien)) this.deQuien = lista.includes(this.deQuien) ? this.deQuien : J.quien;
    this.mantener = otra; const id = this.deQuien, puesta = J.puesta(id);
    this.cv = this.el('canvas', { width: 220, height: 220, className: 'probador', tabIndex: 0 }); this.cv.setAttribute('role', 'button'); this.cv.setAttribute('aria-label', tr('vest.probador', { nombre: J.nombre(id), ropa: puesta.map(p => Idioma.medio(PREN[p].nombre)).join(', ') || tr('vest.nada') }));
    this.cv.onclick = () => { this.pose = (this.pose + 1) % 4; this.probar(); }; this.cv.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.cv.onclick(); } };
    const lado = this.el('div', { className: 'lado' });
    if (lista.length > 1) lado.append(this.el('div', { className: 'opciones' }, ...lista.map(q => { const b = this.el('button', { type: 'button', textContent: J.nombre(q) }); b.setAttribute('aria-pressed', q === id); b.onclick = () => { this.deQuien = q; this.repintar(); }; return b; })));
    const auto = this.el('input', { type: 'checkbox', checked: J.v.ropaAuto }); auto.setAttribute('role', 'switch');
    auto.onchange = () => { if (auto.checked) J.v.ropaAuto = true; else J.aMano(); J.guardar(); this.alCambiar(); this.repintar(); };
    lado.append(this.el('label', { className: 'interruptor' }, this.el('span', { textContent: tr('vest.solo') }), auto, this.el('i')), this.el('button', { type: 'button', textContent: tr('vest.quitar'), onclick: () => { J.desnudar(id); this.alCambiar(); this.repintar(); } }));
    const pest = this.pestanas([['conjuntos', tr('vest.conjuntos')], ...Object.entries(CLASES)], this.pestRopa, k => { this.pestRopa = k; });
    let cuerpo;
    if (this.pestRopa === 'conjuntos') {
      cuerpo = this.el('div', { className: 'conjuntos' }, ...Object.keys(CONJUNTOS).map(n => {
        const p = J.conjunto(n), f = J.faltan(n), coste = f.reduce((s, q) => s + J.precio(q.id), 0), entero = !J.v.ropaAuto && p.every(q => puesta.includes(q.id)) && puesta.length === p.length;
        const b = this.el('button', { type: 'button', className: 'conjunto' }, this.el('span', { textContent: tr('vest.para', { donde: FONDOS[n] }) }), this.el('span', { className: 'piezas' }, ...p.map(q => { const m = this.prenda(q, 60, 44); if (!J.tiene(q.id)) m.className = 'falta'; return m; })));
        b.setAttribute('aria-pressed', entero); b.onclick = () => { J.vestirConjunto(id, n); this.alCambiar(); this.avisar(f.length ? tr('vest.falta', { cosas: Idioma.lista(f.map(q => Idioma.medio(q.nombre))) }) : tr('vest.listo', { nombre: J.nombre(id), donde: FONDOS[n] })); this.repintar(); };
        const fila = this.el('div', {}, b);
        if (f.length) { const c = this.el('button', { type: 'button', className: 'completar' }, tr('vest.completar') + ' ', this.precio(coste)); c.setAttribute('aria-label', tr('vest.completarDe', { donde: FONDOS[n], n: coste })); c.onclick = () => { if (J.v.huellas < coste) { this.avisar(tr('vest.faltanConj', { n: coste - J.v.huellas })); return; } f.forEach(q => J.comprar(q.id)); Sonidos.efecto('huella'); J.vestirConjunto(id, n); this.alCambiar(); this.avisar(tr('vest.completo')); this.repintar(); }; fila.append(c); }
        return fila;
      }));
    } else cuerpo = this.el('div', { className: 'estante' }, ...PRENDAS.filter(p => p.clase === this.pestRopa).map(p => this.ficha({ id: p.id, nombre: p.nombre, dibujo: this.prenda(p), puesta: puesta.includes(p.id), usar: () => J.vestir(id, p.id) })));
    caja.replaceChildren(this.el('div', { className: 'espejo' }, this.cv, lado), this.cabecera(), pest, cuerpo); this.probar();
  },
  probar() {
    const g = this.cv.getContext('2d'), [f, k] = [[0, 0], [1, 1], [3, 3], [4, 4]][this.pose], n = Dibujos.noche; Dibujos.noche = 0; const c = Dibujos.celda(this.deQuien, Juego.puesta(this.deQuien), f, k); Dibujos.noche = n;
    g.clearRect(0, 0, 220, 220); const q = pluma(g); q.e(110, 209, 62, 8, 'rgba(43,31,44,.2)'); if (c) g.drawImage(c, 0, 0);
  },

  // ---- Tienda ----
  tienda(otra) {
    const caja = document.getElementById('tienda'), J = Juego; this.mantener = otra;
    const saldo = this.el('p', { className: 'saldo' }, icono('huella', 22), tr('huellas', { n: J.v.huellas })), T = this.pestTienda;
    const pest = this.pestanas(['ropa', 'muebles', 'paredes', 'adornos'].map(k => [k, tr('tienda.' + k)]), T, k => { this.pestTienda = k; }), q = [];
    const deco = h => { q.push(this.el('h3', { textContent: DECO[h].nombre }), this.el('div', { className: 'estante' }, ...Object.entries(DECO[h].cosas).map(([c, [n]]) => this.ficha({ id: h + ':' + c, nombre: n, dibujo: this.cosa(h, c), puesta: J.v.deco[h] === c, usar: () => J.decorar(h, c) })))); };
    if (T === 'ropa') { const f = PRENDAS.filter(p => !J.tiene(p.id)).sort((a, b) => J.precio(a.id) - J.precio(b.id)); q.push(f.length ? this.el('div', { className: 'estante' }, ...f.map(p => this.ficha({ id: p.id, nombre: p.nombre, dibujo: this.prenda(p), usar: () => J.vestir(J.quien, p.id) }))) : this.el('p', { textContent: tr('tienda.toda') })); }
    else if (T === 'muebles') ['sillon', 'cama', 'alfombra'].forEach(deco);
    else if (T === 'paredes') ['papel', 'suelo', 'paisaje'].forEach(deco);
    else { const a = J.adornosDe(); q.push(this.el('p', { textContent: tr('tienda.donde', { sala: Idioma.medio(J.sala.nombre) }) }), this.el('div', { className: 'estante' }, ...Object.entries(ADORNOS).map(([k, [n]]) => this.ficha({ id: 'adorno:' + k, nombre: n, dibujo: this.cosa('adorno', k), puesta: a.includes(k), usar: () => J.adornar(k), extra: [tr('tienda.quitar'), tr('tienda.poner')] })))); }
    if (J.entorno !== 'casa' && (T === 'muebles' || T === 'paredes')) q.unshift(this.el('p', { textContent: tr('tienda.noCasa') }));
    caja.replaceChildren(saldo, this.cabecera(), pest, ...q);
  }
};
