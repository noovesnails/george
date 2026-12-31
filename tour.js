// La vuelta guiada del primer dia: seis paradas cortas, se aprende tocando la app de verdad. Se puede saltar y repetir desde Ajustes.
'use strict';
const Tour = {
  n: 0, activo: false, reloj: 0,
  PRIMEROS: ['george', 'luna', 'canela', 'toffee', 'payaso', 'conejo'],
  /* id = sus textos (tour.id.t, tour.id.x y, si b, tour.id.b); mira = que se ilumina; hecho = lo que hay que hacer para seguir (siempre se puede seguir con el boton) */
  PASOS: [
    { id: 'casa', pets: true, b: true },
    { id: 'toca', mira: () => Tour.pet(), hecho: () => !$('menu').hidden, calma: 22 },
    { id: 'tarea', mira: () => $('siguiente').getBoundingClientRect(), hecho: i => Tareas.todas.length > i.tareas && !$('d-tareas').open, antes: () => { cerrarMenu(); return { tareas: Tareas.todas.length }; } },
    { id: 'huellas', mira: () => $('b-huellas').getBoundingClientRect() },
    { id: 'esta', mira: () => $('medidores').getBoundingClientRect() },
    { id: 'sitios', mira: () => $('salas').getBoundingClientRect(), desliza: true, hecho: i => Juego.iSala !== i.sala, antes: () => ({ sala: Juego.iSala }) },
    { id: 'fin', mira: () => $('b-ajustes').getBoundingClientRect(), b: true }
  ],
  pet() { const b = quien(), a = 150 * b.s; return { left: b.x - 62 * b.s, top: b.y - b.alza * P.ey - a, width: 124 * b.s, height: a + 12 * b.s }; },
  /** Solo la primera vez. Quien ya usaba la app no la ve sola. */
  toca() { return !guardado('pets.tour') && !guardado('george.visto') && !foco(); },
  abrir() {
    if (this.activo) return;
    const caja = crear('div'); caja.id = 'tour';
    this.velo = crear('div', 'velo'); this.aro = crear('div', 'aro'); this.carta = crear('section', 'carta');
    this.velo.setAttribute('aria-hidden', 'true'); this.aro.setAttribute('aria-hidden', 'true'); this.carta.setAttribute('role', 'dialog'); this.carta.setAttribute('aria-labelledby', 't-tour'); this.carta.setAttribute('aria-describedby', 'x-tour');
    this.velo.onpointerdown = e => { this.dedo = e.clientX; };
    this.velo.onpointerup = e => { const dx = e.clientX - this.dedo, n = Juego.salas.length, s = dx < 0 ? 1 : -1; if (this.PASOS[this.n].desliza && Math.abs(dx) > 55) cambiarSala((Juego.iSala + s + n) % n, s); };
    caja.append(this.velo, this.aro, this.carta); document.body.append(caja); this.caja = caja; this.activo = true;
    this.teclas = e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) this.cerrar(); }; document.addEventListener('keydown', this.teclas);
    this.ir(0); this.reloj = setInterval(() => this.mirar(), 120);
  },
  cerrar() {
    if (!this.activo) return;
    this.activo = false; clearInterval(this.reloj); document.removeEventListener('keydown', this.teclas); this.caja.remove(); guardado('pets.tour', '1'); guardado('george.visto', '1'); cerrarMenu(); $('b-tareas').focus({ preventScroll: true });
  },
  ir(n) {
    if (n >= this.PASOS.length) { this.cerrar(); decir(tr('pet.aqui'), 4); return; }
    const p = this.PASOS[n], v = q => tr(`tour.${p.id}.${q}`, { nombre: Ajustes.nombre }); this.n = n; this.espera = 0; this.inicio = p.antes?.() || {}; $('dice').hidden = true;
    const t = crear('h2', '', v('t')), x = crear('p', '', v('x')), pie = crear('div', 'pie'), cuenta = crear('span', 'puntos'); t.id = 't-tour'; x.id = 'x-tour'; t.tabIndex = -1;
    cuenta.setAttribute('role', 'img'); cuenta.setAttribute('aria-label', tr('tour.paso', { n: n + 1, total: this.PASOS.length })); this.PASOS.forEach((_, i) => cuenta.append(crear('i', i === n ? 'ya' : '')));
    const saltar = crear('button', 'saltar', tr('tour.saltar')), sigue = crear('button', 'fuerte', p.b ? v('b') : tr('siguiente')); saltar.onclick = () => this.cerrar(); sigue.onclick = () => this.ir(this.n + 1);
    if (n === this.PASOS.length - 1) saltar.hidden = true;
    pie.append(saltar, cuenta, sigue); this.carta.replaceChildren(...(n ? [] : [this.idioma()]), t, x, ...(p.pets ? [this.elegir()] : []), pie); this.mirar(); t.focus({ preventScroll: true });
  },
  /** El idioma, en el primer paso: arriba del todo, para encontrarlo enseguida. */
  idioma() { const l = crear('label', 'idioma', icono('mundo', 22), crear('span', 'oculto', tr('idioma')), Idioma.selector('idioma-tour')); return l; },
  repintar() { if (this.activo && this.n === 0) this.ir(0); },
  elegir() {
    const d = crear('div', 'fichas'), lista = Object.keys(PETS); d.setAttribute('role', 'group'); d.setAttribute('aria-label', tr('tour.elige'));
    for (const id of this.PRIMEROS) {
      const i = lista.indexOf(id), c = crear('i', 'retrato'), b = crear('button', 'ficha', c, crear('b', '', Juego.nombre(id))); c.style.backgroundPosition = `${(i % 6) * 20}% ${Math.floor(i / 6) * 50}%`;
      const marca = () => { for (const o of d.children) o.setAttribute('aria-pressed', o.dataset.id === Ajustes.v.quien); }; b.dataset.id = id; b.setAttribute('aria-pressed', id === Ajustes.v.quien);
      b.onclick = async () => { d.inert = true; const bien = await mudar(id); d.inert = false; if (!bien && this.activo) $('x-tour').textContent = tr('pet.sinConexion', { nombre: Juego.nombre(id) }); marca(); Ajustes.marcar(); $('dice').hidden = true; };
      d.append(b);
    }
    return d;
  },
  /** Mueve el foco de luz con lo que senala, y pasa solo cuando se ha hecho lo que se pide. */
  mirar() {
    if (!this.activo) return;
    const p = this.PASOS[this.n]; this.caja.hidden = !!document.querySelector('dialog[open]'); if (this.caja.hidden) return;
    if (this.espera || p.hecho?.(this.inicio)) { if (++this.espera >= (p.calma || 9)) { this.ir(this.n + 1); return; } }   // lo hecho, hecho esta: aunque el menu se cierre antes
    const w = innerWidth, h = innerHeight, r = p.mira?.(), m = 7, c = this.carta.style; c.left = c.right = c.margin = c.width = '';
    if (!r) { this.aro.hidden = true; this.velo.style.clipPath = 'none'; this.carta.style.top = Math.max(12, (h - this.carta.offsetHeight) / 2) + 'px'; return; }
    const x0 = Math.max(3, r.left - m), y0 = Math.max(3, r.top - m), x1 = Math.min(w - 3, r.left + r.width + m), y1 = Math.min(h - 3, r.top + r.height + m);
    this.aro.hidden = false; this.aro.style.cssText = `left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px`;
    this.velo.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${x0}px ${y0}px, ${x1}px ${y0}px, ${x1}px ${y1}px, ${x0}px ${y1}px, ${x0}px ${y0}px)`;
    const alto = this.carta.offsetHeight, menu = !$('menu').hidden ? $('menu').getBoundingClientRect() : null; let y = y0 - alto - 14; if (y < 8) y = y1 + 14; if (y + alto > h - 8) y = Math.max(8, h - alto - 8);
    if (menu && menu.top < y + alto && menu.bottom > y) y = menu.top > alto + 16 ? menu.top - alto - 8 : Math.min(h - alto - 8, menu.bottom + 8);
    if (y < y1 && y + alto > y0) {                         // no cabe ni encima ni debajo (movil tumbado): al lado que tenga mas sitio
      const der = w - x1 > x0, ancho = Math.min(380, (der ? w - x1 : x0) - 24);
      if (ancho > 230) { c.margin = '0'; c.width = ancho + 'px'; c.left = (der ? x1 + 12 : x0 - 12 - ancho) + 'px'; c.right = 'auto'; y = lim((y0 + y1 - this.carta.offsetHeight) / 2, 8, Math.max(8, h - this.carta.offsetHeight - 8)); }
    }
    c.top = y + 'px';
  }
};
