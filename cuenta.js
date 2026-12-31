// Mi cuenta: entrar con el correo y un codigo, o con la clave de compra. Un movil o un navegador ocupa uno de los tres sitios de cada compra, nunca uno de ordenador.
// APAGADA: con encendida en false no sale en Ajustes, no se conecta a nada y no se cierra nada.
// Se paga segun de donde venga la app (window.PETS_CANAL, lo pone movil/preparar.mjs):
//   sin canal, la web, y «descarga», la app bajada de nuestra pagina: con MONEI, en nuestra web.
//   «play», la de Google Play: con el cobro de Google. Ahi no se nombra ni se enlaza otra forma de pagar: no esta permitido.
//   iPhone: apagado hasta tener el cobro de Apple.
'use strict';
const Cuenta = {
  encendida: false,
  LLAVE: '',                                               // la publica, de tienda/firma-publica.txt
  PRECIOS: { en: '/pricing/', es: '/es/precios/', fr: '/fr/tarifs/', it: '/it/prezzi/', de: '/de/preise/' },   // las paginas de sitio/; las mismas que en tienda/src/idiomas.js
  CAJA: 'pets.cuenta', NOMBRES: { escritorios: '', casa: '', fotos: '', todos: '', todo: '' },
  v: null, permiso: null, ultima: null, peticion: '', escrito: '', caja: null,

  get servidor() { const s = window.PETS_SERVIDOR; return typeof s === 'string' && (/^https:\/\//.test(s) || /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(s)) ? s.replace(/\/$/, '') : ''; },
  get plataforma() { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.getPlatform() : 'web'; },
  get play() { return window.PETS_CANAL === 'play'; },
  get activa() { return this.encendida && !!this.servidor && !!this.LLAVE && this.plataforma !== 'ios'; },
  get dentro() { return !!this.v?.sesion; },

  // ---- Lo guardado y el permiso ----
  hex(b) { return [...b].map(x => x.toString(16).padStart(2, '0')).join(''); },
  bytes(s) { return Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); },
  leer() {
    let d; try { d = JSON.parse(localStorage.getItem(this.CAJA)); } catch { /* roto: se empieza de nuevo */ }
    const t = (k, r) => (typeof d?.[k] === 'string' && r.test(d[k]) ? d[k] : ''), n = k => (Number.isFinite(d?.[k]) ? d[k] : 0);
    this.v = { equipo: t('equipo', /^[0-9a-f]{64}$/) || this.hex(crypto.getRandomValues(new Uint8Array(32))), sesion: t('sesion', /^[0-9a-f]{64}$/), permiso: t('permiso', /^[\w-]+\.[\w-]+$/), clave: t('clave', /^PETS(-[2-9A-Z]{5}){4}$/), desfase: n('desfase'), visto: n('visto'), renovado: n('renovado') };
  },
  guardar() { try { localStorage.setItem(this.CAJA, JSON.stringify(this.v)); } catch { /* sin sitio: habra que entrar otra vez */ } },
  /** Lo que dice el permiso, o null si la firma no es nuestra o es de otro equipo. */
  async abrir(p) {
    try {
      const [a, f] = p.split('.'), xy = this.bytes(this.LLAVE), punto = new Uint8Array(65); punto[0] = 4; punto.set(xy, 1);
      const k = await crypto.subtle.importKey('raw', punto, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      if (!await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, this.bytes(f), new TextEncoder().encode(a))) return null;
      const d = JSON.parse(new TextDecoder().decode(this.bytes(a))); return d.v === 1 && d.t === 'movil' && d.e === this.v.equipo && Array.isArray(d.p) ? d : null;
    } catch { return null; }
  },
  ahora() { return Date.now() + this.v.desfase; },          // la hora del servidor, aunque la del movil este mal
  /** '' si vale; 'nada', 'caducado' o 'reloj' si no. */
  fallo() {
    const p = this.permiso; if (!p) return 'nada';
    const a = this.ahora(), margen = 600000; if (a < this.v.visto - margen || a < p.d - margen) return 'reloj';
    if (a - this.v.visto > 300000) { this.v.visto = a; this.guardar(); }
    return a > p.h ? 'caducado' : '';
  },
  /** Para preguntar desde el juego: true si esta comprado, o si las compras aun no estan en marcha. */
  abre(producto) { return !this.encendida || (!this.fallo() && this.permiso.p.includes(producto)); },
  /** La clave que pide «Crear mi Pet», si la compra la incluye. */
  get claveFotos() { return this.activa && this.abre('fotos') ? this.v.clave : ''; },

  // ---- Hablar con el servidor ----
  nombre() { return this.plataforma === 'android' ? tr('cuenta.android') : /iPhone/.test(navigator.userAgent) ? 'iPhone' : /iPad/.test(navigator.userAgent) ? 'iPad' : /Android/.test(navigator.userAgent) ? 'Android' : tr('cuenta.navegador'); },
  async pide(ruta, d) {
    try {
      const r = await fetch(this.servidor + ruta, { method: 'POST', redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(20000), headers: { 'content-type': 'application/json', ...(this.v.sesion ? { authorization: 'Bearer ' + this.v.sesion } : {}) }, body: JSON.stringify({ tipo: 'movil', idioma: Idioma.actual, equipo: this.v.equipo, nombre: this.nombre(), ...d }) });
      const j = await r.json(); return { ...j, bien: r.ok };
    } catch { return { bien: false, error: 'red' }; }
  },
  /** Pide y guarda lo que contesta. El reto demuestra que el permiso es de ahora y no uno viejo repetido. */
  async trae(ruta, d = {}) {
    const antes = this.v.sesion, reto = this.hex(crypto.getRandomValues(new Uint8Array(16))), r = await this.pide(ruta, { ...d, reto });
    if (antes !== this.v.sesion) return r;                 // ha salido o entrado mientras se preguntaba
    if (r.error === 'sesion') { this.olvidar(); return r; }
    if (!r.bien) return r;
    const p = r.permiso ? await this.abrir(r.permiso) : null; if (r.permiso && p?.n !== reto) return { bien: false, error: 'red' };
    if (r.sesion) this.v.sesion = r.sesion;
    Object.assign(this.v, { permiso: r.permiso || '', clave: r.claveFotos || '', renovado: Date.now() }); if (p) { this.v.visto = p.d; this.v.desfase = p.d - Date.now(); }
    this.permiso = p; this.ultima = r; this.guardar(); return r;
  },
  olvidar() { Object.assign(this.v, { sesion: '', permiso: '', clave: '' }); this.permiso = null; this.ultima = null; this.guardar(); },
  async empezar() {
    if (!this.activa) return; this.leer(); this.permiso = this.v.permiso ? await this.abrir(this.v.permiso) : null;
    const mira = () => { if (this.dentro && navigator.onLine !== false && (Math.abs(Date.now() - this.v.renovado) > 864e5 || this.fallo())) this.trae('/api/cuenta/permiso').then(() => this.pintar()); };
    mira(); document.addEventListener('visibilitychange', () => { if (!document.hidden) mira(); });
    if (this.play) this.recuperar();
  },

  // ---- Google Play ----
  get compras() { return this.play ? window.Capacitor?.Plugins?.Compras || null : null; },
  /** El servidor pregunta a Google si la compra es verdad; solo entonces se abre. */
  async anota(c) { return c.estado === 'pendiente' ? { bien: false, error: 'pendiente' } : this.trae('/api/google/compra', { token: c.token, producto: c.producto }); },
  /** Lo que ya se compro con esta cuenta de Google. Se mira al abrir y con «Recuperar compras». */
  async recuperar() {
    const l = (await this.compras?.hechas?.().catch(() => null))?.compras || []; let r = null;
    for (const c of l) { const x = await this.anota(c); if (!r?.bien) r = x; } if (l.length) this.pintar(); return { cuantas: l.length, r };
  },
  async comprar(producto) { let c; try { c = await this.compras.comprar({ producto, cuenta: this.v.equipo }); } catch { return { bien: false, error: 'compra' }; } return c.estado === 'cancelada' ? { bien: true, cancelada: true } : this.anota(c); },

  // ---- La hoja de Ajustes ----
  resumen() { return !this.dentro ? tr('cuenta.entrar') : this.fallo() ? tr('cuenta.nadaAqui') : this.lista(this.permiso.p); },
  lista(l) { return l.includes('todo') ? this.NOMBRES.todo : l.filter(p => !(p === 'escritorios' && l.includes('todos'))).map(p => this.NOMBRES[p] || p).join(', '); },
  dia(ms) { return Idioma.fecha(new Date(ms), { day: 'numeric', month: 'long' }); },
  porque(r) {
    const conocido = ['correo', 'codigo', 'agotado', 'clave', 'espera', 'sesion', 'equipo', 'pendiente', 'compra'].includes(r.error);
    return tr('cuenta.e.' + (conocido ? r.error : this.dentro && !this.fallo() ? 'sinRedDentro' : 'sinRed'));
  },
  panel() { this.caja = document.createElement('div'); this.pintar(); if (this.dentro && !this.ultima) this.trae('/api/cuenta/permiso').then(r => this.pintar(r.bien ? '' : this.porque(r), !r.bien)); return this.caja; },
  pintar(dice = '', mal = false) {
    const caja = this.caja; if (!caja) return;
    const r0 = caja.closest('details')?.querySelector('summary small'); if (r0) r0.textContent = this.resumen();
    const el = (t, p = {}, ...h) => { const e = Object.assign(document.createElement(t), p); e.append(...h); return e; }, parrafo = t => el('p', { textContent: t });
    const aviso = el('p', { className: 'aviso' + (mal ? ' mal' : ''), textContent: dice }); if (!mal) aviso.style.color = 'inherit'; aviso.setAttribute('role', 'status');
    const boton = (t, h, fuerte) => el('button', { type: 'button', textContent: t, className: fuerte ? 'fuerte' : '', onclick: h });
    const haz = async (que, luego) => { for (const b of caja.querySelectorAll('button')) b.disabled = true; aviso.className = 'aviso'; aviso.textContent = tr('unMomento'); const r = await que(), t = luego?.(r); this.pintar(r.bien ? t || '' : this.porque(r), !r.bien); caja.querySelector('.aviso')?.scrollIntoView({ block: 'nearest' }); };
    const campo = (id, t, mas) => { const i = el('input', { id, className: 'campo', autocomplete: 'off', ...mas }); return [el('label', { htmlFor: id, textContent: t }), i]; };
    const conIntro = (i, b) => { i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); b.click(); } }; return b; };
    const tienda = this.play ? this.escaparate(el, boton, haz) : [boton(tr('cuenta.ver'), () => window.open(this.servidor + this.PRECIOS[Idioma.actual], '_blank', 'noopener'))];

    if (!this.dentro) {
      const [lc, c] = campo('cu-correo', tr('cuenta.correo'), { type: 'email', value: this.escrito, maxLength: 254, autocomplete: 'email' }), [lk, k] = campo('cu-codigo', tr('cuenta.codigo'), { type: 'text', inputMode: 'numeric', maxLength: 6, autocomplete: 'one-time-code' }), [lv, v] = campo('cu-clave', tr('cuenta.clave'), { type: 'text', maxLength: 60, placeholder: 'PETS-…' });
      const manda = conIntro(c, boton(tr(this.peticion ? 'cuenta.otro' : 'cuenta.manda'), () => { this.escrito = c.value.trim(); if (!this.escrito) { this.pintar(tr('cuenta.escribe'), true); return; } haz(() => this.pide('/api/cuenta/codigo', { correo: this.escrito }), r => { if (r.bien) this.peticion = r.peticion; return tr('cuenta.mandado'); }); }, !this.peticion));
      const entra = r => { if (r.bien || r.error === 'agotado') this.peticion = ''; return r.bien ? tr('cuenta.dentro') : ''; };
      caja.replaceChildren(parrafo(tr('cuenta.intro')), lc, c, manda,
        ...(this.peticion ? [lk, k, conIntro(k, boton(tr('cuenta.entrar'), () => haz(() => this.trae('/api/cuenta/entrar', { peticion: this.peticion, codigo: k.value.trim() }), entra), true))] : []),
        lv, v, conIntro(v, boton(tr('cuenta.entrarClave'), () => haz(() => this.trae('/api/cuenta/entrar', { clave: v.value }), entra))), aviso, ...tienda);
      return;
    }
    const f = this.fallo(), r = this.ultima, sin = r?.sin || [], filas = (r?.equipos || []).map(e => {
      const q = boton(tr('cuenta.quitar'), () => { if (!q.dataset.seguro) { q.dataset.seguro = 1; q.textContent = tr('cuenta.siQuitar'); aviso.textContent = tr('cuenta.dejara', { equipo: e.nombre }); return; } haz(async () => { const x = await this.pide('/api/cuenta/quitar', { ref: e.ref }); return x.bien ? this.trae('/api/cuenta/permiso') : x; }); }); q.setAttribute('aria-label', tr('cuenta.quitarDe', { equipo: e.nombre }));
      return el('div', { className: 'mio' }, el('b', { textContent: e.este ? tr('cuenta.este', { equipo: e.nombre }) : e.nombre }), el('br'), el('small', { textContent: tr(e.tipo === 'pc' ? 'cuenta.vistoPc' : 'cuenta.vistoMovil', { dia: this.dia(e.visto) }) }), ...(e.este ? [] : [q]));
    });
    const deGoogle = (r?.compras || []).filter(c => c.clave);
    const salir = boton(tr('cuenta.salir'), () => { if (!salir.dataset.seguro) { salir.dataset.seguro = 1; salir.textContent = tr('cuenta.siSalir'); aviso.textContent = tr('cuenta.saldras'); return; } haz(async () => { const x = await this.pide('/api/cuenta/salir', {}); if (x.bien) this.olvidar(); return x; }); });
    caja.replaceChildren(...(r?.correo ? [parrafo(r.correo)] : []),
      el('p', {}, el('b', { textContent: !f ? tr('cuenta.abierto', { cosas: this.lista(this.permiso.p) }) : tr(f === 'reloj' || f === 'caducado' ? 'cuenta.' + f : 'cuenta.nada') })),
      ...(f ? [] : [parrafo(tr('cuenta.hasta', { dia: this.dia(this.permiso.h - this.v.desfase) }))]),
      ...sin.map(s => parrafo(tr('cuenta.' + (s.motivo === 'lleno' || s.motivo === 'cambios' ? s.motivo : 'quitado'), { cosas: this.lista(s.productos), dia: s.desde ? this.dia(s.desde) : '' }))),
      ...(r && !r.compras.length ? [parrafo(tr('cuenta.ninguna'))] : []),
      ...(sin.length ? [boton(tr('cuenta.usar'), () => haz(() => this.trae('/api/cuenta/permiso', { aqui: true })), true)] : []),
      ...(deGoogle.length ? [el('h4', { textContent: tr('cuenta.ordenador') }), parrafo(tr('cuenta.ordenadorTexto')), ...deGoogle.map(c => el('p', {}, el('b', { textContent: c.clave }), ` ${this.lista(c.productos)}`))] : []),
      ...(filas.length ? [el('h4', { textContent: tr('cuenta.donde') }), ...filas] : []), aviso, ...tienda, salir);
  },
  /** Solo en la app de Google Play: los precios los dice Google. */
  escaparate(el, boton, haz) {
    const d = el('div'), c = this.compras; if (!c) return [];
    c.productos({ ids: Object.keys(this.NOMBRES) }).then(({ productos }) => d.replaceChildren(...productos.filter(p => this.fallo() || !this.permiso.p.includes(p.id)).map(p => boton(`${this.NOMBRES[p.id] || p.id}, ${p.precio}`, () => haz(() => this.comprar(p.id), r => (r.cancelada ? tr('cuenta.cancelada') : r.bien ? tr('cuenta.tuyo') : '')))))).catch(() => { d.textContent = tr('cuenta.play'); });
    return [el('h4', { textContent: tr('cuenta.mas') }), d, boton(tr('cuenta.recuperar'), () => haz(async () => { const x = await this.recuperar(); return x.cuantas ? x.r : { bien: true, nada: true }; }, r => (r.nada ? tr('cuenta.sinCompras') : r.bien ? tr('cuenta.recuperadas') : '')))];
  }
};
for (const k of Object.keys(Cuenta.NOMBRES)) rotular(Cuenta.NOMBRES, k, 'cuenta.p.' + k);
Cuenta.empezar();
