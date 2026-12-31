// Las reglas del juego: necesidades, huellas, casa, ropa y copia de seguridad. No dibuja nada ni toca la pantalla.
'use strict';
const NEC = ['comida', 'agua', 'sueno', 'diversion', 'limpieza'], BAJA = { comida: 5, agua: 6, sueno: 3.5, diversion: 4.5, limpieza: 2 };   // puntos por hora
const SUELO_NEC = 20, TOPE_HORAS = 48, HORA = 3600000, TOPE_CASA = 18, TOPE_TAREAS = 12;
const HUECOS = ['gorro', 'cara', 'cuello', 'cuerpo', 'espalda'];
const topar = (v, a, b) => Math.max(a, Math.min(b, v));
const propio = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);

const Juego = {
  v: null, quien: 'george', alGuardar: null,
  ahora: () => Date.now(),
  dia(t = this.ahora()) { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  nuevo() {
    return { v: 1, huellas: 30, ganadas: 0, t: this.ahora(), nec: {}, nombres: {}, compania: [], entorno: 'auto', sala: {}, ropa: {}, ropaAuto: true,
      tengo: [...ROPA_GRATIS], deco: Object.fromEntries(Object.entries(DECO).map(([k, d]) => [k, Object.keys(d.cosas)[0]])), adornos: {}, cuenco: { comida: 3, agua: 3 }, plantas: {}, hecho: {}, cobradas: [],
      dia: { fecha: this.dia(), llenas: 0, casa: 0, todo: false, titulos: [] }, sonido: true, saludo: true, numero: false, recordar: false };
  },

  // ---- Guardar y leer: solo entra lo que tiene sentido ----
  sanear(s) {
    const n = this.nuevo(), num = (x, a, b, d) => (typeof x === 'number' && isFinite(x) ? topar(x, a, b) : d), obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
    s = obj(s);
    n.huellas = Math.floor(num(s.huellas, 0, 999999, 30)); n.ganadas = Math.floor(num(s.ganadas, 0, 9999999, 0));
    n.t = num(s.t, 0, this.ahora(), this.ahora());
    for (const id of Object.keys(PETS)) {
      if (propio(obj(s.nec), id)) { const o = obj(s.nec[id]); n.nec[id] = Object.fromEntries([...NEC, 'alegria'].map(k => [k, num(o[k], SUELO_NEC, 100, 80)])); }
      if (propio(obj(s.nombres), id) && typeof s.nombres[id] === 'string') { const t = this.limpiarNombre(s.nombres[id]); if (t) n.nombres[id] = t; }
      if (propio(obj(s.ropa), id)) { const o = obj(s.ropa[id]), r = {}; for (const h of HUECOS) if (PRENDAS.some(p => p.id === o[h] && p.clase === h)) r[h] = o[h]; n.ropa[id] = r; }
    }
    if (Array.isArray(s.tengo)) for (const c of s.tengo) if (this.precio(c) !== null && !n.tengo.includes(c)) n.tengo.push(c);
    if (Array.isArray(s.compania)) n.compania = [...new Set(s.compania.filter(c => propio(PETS, c)))].slice(0, 2);
    if (propio(ENTORNOS, s.entorno)) n.entorno = s.entorno;
    for (const e of Object.keys(ENTORNOS)) {
      n.sala[e] = Math.floor(num(obj(s.sala)[e], 0, ENTORNOS[e].salas.length - 1, 0));
      const p = obj(s.plantas)[e]; if (Array.isArray(p)) n.plantas[e] = [0, 1, 2].map(i => ({ fase: Math.floor(num(obj(p[i]).fase, 0, 4, 0)), t: num(obj(p[i]).t, 0, this.ahora(), 0) }));
      for (const q of ENTORNOS[e].salas) { const c = e + '.' + q.id, a = obj(s.adornos)[c]; if (Array.isArray(a)) n.adornos[c] = [0, 1].map(i => (propio(ADORNOS, a[i]) && n.tengo.includes('adorno:' + a[i]) ? a[i] : null)); }
    }
    for (const k of Object.keys(DECO)) { const c = obj(s.deco)[k]; if (propio(DECO[k].cosas, c) && (DECO[k].cosas[c][1] === 0 || n.tengo.includes(k + ':' + c))) n.deco[k] = c; }
    for (const k of ['comida', 'agua']) n.cuenco[k] = Math.floor(num(obj(s.cuenco)[k], 0, 3, 3));
    for (const k of Object.keys(FAENAS)) n.hecho[k] = num(obj(s.hecho)[k], 0, this.ahora(), 0);
    if (Array.isArray(s.cobradas)) n.cobradas = s.cobradas.filter(x => typeof x === 'string' && x.length < 60).slice(-2000);
    const d = obj(s.dia);
    if (d.fecha === this.dia()) n.dia = { fecha: d.fecha, llenas: num(d.llenas, 0, 999, 0), casa: num(d.casa, 0, 999, 0), todo: d.todo === true, titulos: Array.isArray(d.titulos) ? d.titulos.filter(x => typeof x === 'string').slice(-200) : [] };
    for (const k of ['ropaAuto', 'sonido', 'saludo', 'numero', 'recordar']) if (typeof s[k] === 'boolean') n[k] = s[k];
    return n;
  },
  cargar(quien, tareas = []) {
    this.quien = quien;
    let s = null;
    try { s = JSON.parse(localStorage.getItem('george.juego')); } catch { /* estropeado o modo privado */ }
    const primera = !s || typeof s !== 'object' || Array.isArray(s);
    this.v = this.sanear(s);
    if (primera) this.v.cobradas = tareas.filter(t => t.completed_at).map(t => t.id);   // lo que ya estaba hecho antes del juego no se cobra otra vez
    this.ordenarCasa(); this.pasar();
    return primera;
  },
  guardar() { try { localStorage.setItem('george.juego', JSON.stringify(this.v)); } catch { /* sin sitio o modo privado */ } this.alGuardar?.(); },
  reiniciar(tareas) { this.v = this.nuevo(); this.v.cobradas = tareas.filter(t => t.completed_at).map(t => t.id); this.ordenarCasa(); this.guardar(); },

  // ---- Quien vive en casa y donde ----
  limpiarNombre(t) { return String(t).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); },
  nombre(id = this.quien) { return this.v?.nombres[id] || PETS[id].nombre; },
  llamar(id, t) { t = this.limpiarNombre(t); if (t && t !== PETS[id].nombre) this.v.nombres[id] = t; else delete this.v.nombres[id]; this.guardar(); },
  mudar(id) { if (!propio(PETS, id)) return; this.quien = id; this.ordenarCasa(); this.guardar(); },
  puedeAcompanar(id) { return id !== this.quien && !!PETS[id].nada === !!PETS[this.quien].nada; },
  acompanar(id) {                          // true si se queda, false si se va, null si no cabe
    const c = this.v.compania, i = c.indexOf(id);
    if (i >= 0) { c.splice(i, 1); this.guardar(); return false; }
    if (!this.puedeAcompanar(id) || c.length >= 2) return null;
    c.push(id); this.necDe(id); this.guardar(); return true;
  },
  residentes() { return [this.quien, ...this.v.compania]; },
  ordenarCasa() {
    this.v.compania = this.v.compania.filter(c => this.puedeAcompanar(c));
    if (this.v.entorno !== 'auto' && !!ENTORNOS[this.v.entorno].nada !== !!PETS[this.quien].nada) this.v.entorno = 'auto';
    for (const id of this.residentes()) this.necDe(id);
  },
  get entorno() { return this.v.entorno === 'auto' ? GRUPOS[PETS[this.quien].grupo][1] : this.v.entorno; },
  get salas() { return ENTORNOS[this.entorno].salas; },
  get iSala() { return this.v.sala[this.entorno] || 0; },
  get sala() { return this.salas[this.iSala] || this.salas[0]; },
  irSala(i) { const n = this.salas.length; this.v.sala[this.entorno] = (i % n + n) % n; this.guardar(); },
  get numeroFondo() { return this.sala.fondo === 'jardin' ? PAISAJES[this.v.deco.paisaje][1] : this.sala.numero; },

  // ---- Necesidades: bajan despacio, con tope, y nunca llegan a cero ----
  necDe(id) { return this.v.nec[id] || (this.v.nec[id] = { comida: 80, agua: 80, sueno: 85, diversion: 75, limpieza: 90, alegria: 70 }); },
  pasar(hasta = this.ahora()) {
    let h = (hasta - this.v.t) / HORA;
    const desde = Math.max(this.v.t, hasta - TOPE_HORAS * HORA), fuera = h > 0.5;
    this.v.t = hasta;
    if (!(h > 0)) return;                                 // reloj cambiado hacia atras: no pasa nada
    h = Math.min(h, TOPE_HORAS);
    for (let q = 0; q < h; q++) {
      const parte = Math.min(1, h - q), hora = new Date(desde + q * HORA).getHours(), duerme = fuera && (hora >= 23 || hora < 7);
      for (const id of this.residentes()) {
        const n = this.necDe(id);
        for (const k of NEC) n[k] = k === 'sueno' && duerme ? Math.min(100, n[k] + 10 * parte) : Math.max(SUELO_NEC, n[k] - BAJA[k] * parte * (duerme ? 0.5 : 1));
        n.alegria = n.alegria > 50 ? Math.max(50, n.alegria - 3 * parte) : n.alegria;
      }
    }
  },
  animo(id = this.quien) { const n = this.necDe(id); return Math.round(NEC.reduce((s, k) => s + n[k], 0) / 5 * 0.75 + n.alegria * 0.25); },
  animoTexto(id) { const a = this.animo(id); return a >= 78 ? 'radiante' : a >= 58 ? 'contento' : a >= 42 ? 'tranquilo' : 'mustio'; },
  cuidar(id, da) {                          // si estaba mustio, se anima casi el doble de rapido
    const n = this.necDe(id), k = this.animo(id) < 42 ? 1.7 : 1;
    for (const q of NEC) if (da[q]) n[q] = topar(n[q] + da[q] * k, SUELO_NEC, 100);
    n.alegria = topar(n.alegria + (k > 1 ? 16 : 3), 0, 100);
  },
  masNecesita(id = this.quien) { const n = this.necDe(id); return NEC.reduce((a, b) => (n[b] < n[a] ? b : a)); },
  gastar(k) { if (this.v.cuenco[k] < 1) return false; this.v.cuenco[k]--; this.guardar(); return true; },

  // ---- Huellas: las tareas de verdad son la forma principal de conseguirlas ----
  hoy() { if (this.v.dia.fecha !== this.dia()) this.v.dia = { fecha: this.dia(), llenas: 0, casa: 0, todo: false, titulos: [] }; return this.v.dia; },
  premioTarea(t, quedanHoy) {               // se llama al completarla. Cada tarea se cobra una sola vez, y las de relleno casi no dan
    const d = this.hoy(), titulo = t.title.trim().toLowerCase(), v = this.v;
    if (v.cobradas.includes(t.id)) return { huellas: 0, todo: false };
    v.cobradas.push(t.id); if (v.cobradas.length > 2000) v.cobradas.shift();
    const rapida = this.ahora() - Date.parse(t.created_at) < 30000, floja = titulo.length < 2 || d.titulos.includes(titulo);
    let huellas = floja ? 0 : rapida || d.llenas >= TOPE_TAREAS ? 2 : t.priority === 'high' ? 20 : 10;
    if (d.titulos.length >= 40) huellas = 0;
    d.titulos.push(titulo);
    if (huellas >= 10) { d.llenas++; for (const id of this.residentes()) { const n = this.necDe(id); n.alegria = topar(n.alegria + (t.priority === 'high' ? 20 : 14), 0, 100); n.diversion = topar(n.diversion + 8, 0, 100); } }
    const todo = !quedanHoy && !d.todo && huellas >= 10;
    if (todo) { d.todo = true; huellas += 25; }
    this.sumar(huellas); return { huellas, todo };
  },
  sumar(n) { this.v.huellas += n; this.v.ganadas += n; this.guardar(); },
  toca(faena) { return this.ahora() - (this.v.hecho[faena] || 0) >= FAENAS[faena].cada * HORA; },
  premioFaena(faena, ayudado) {             // la casa da poco, a ratos y con tope al dia
    const d = this.hoy(); let n = 0;
    if (this.toca(faena) && d.casa < TOPE_CASA) { n = Math.min(ayudado ? 1 : FAENAS[faena].da, TOPE_CASA - d.casa); d.casa += n; }
    this.v.hecho[faena] = this.ahora();
    if (faena === 'cocinar') this.v.cuenco.comida = 3;
    if (faena === 'agua') this.v.cuenco.agua = 3;
    for (const id of this.residentes()) this.cuidar(id, faena === 'frotar' ? { limpieza: 40 } : faena === 'cristal' || faena === 'barrer' ? { limpieza: 10 } : { diversion: 5 });
    this.sumar(n); return n;
  },

  // ---- Plantas: crecen una fase por riego, si ya vuelven a tener sed ----
  plantas(e = this.entorno) { return this.v.plantas[e] || (this.v.plantas[e] = [0, 1, 2].map(() => ({ fase: 0, t: 0 }))); },
  sedienta(p) { return p.fase < 4 && this.ahora() - p.t >= 4 * HORA; },
  regar(i) { const p = this.plantas()[i]; if (!this.sedienta(p)) return false; p.fase++; p.t = this.ahora(); this.guardar(); return true; },
  recoger(i) { const p = this.plantas()[i]; if (p.fase < 4) return 0; p.fase = 0; p.t = 0; this.sumar(4); return 4; },

  // ---- Tienda y ropa ----
  precio(id) {                              // null si no existe
    if (typeof id !== 'string') return null;
    if (ROPA_GRATIS.includes(id)) return 0;
    if (propio(ROPA_PRECIO, id)) return ROPA_PRECIO[id];
    const [h, c] = id.split(':');
    if (h === 'adorno') return propio(ADORNOS, c) ? ADORNOS[c][1] : null;
    return propio(DECO, h) && propio(DECO[h].cosas, c) ? DECO[h].cosas[c][1] : null;
  },
  tiene(id) { return this.precio(id) === 0 || this.v.tengo.includes(id); },
  comprar(id) { const p = this.precio(id); if (p === null || this.tiene(id) || this.v.huellas < p) return false; this.v.huellas -= p; this.v.tengo.push(id); this.guardar(); return true; },
  decorar(hueco, cosa) { if (!this.tiene(hueco + ':' + cosa)) return false; this.v.deco[hueco] = cosa; this.guardar(); return true; },
  adornosDe(e = this.entorno, s = this.sala.id) { return this.v.adornos[e + '.' + s] || [null, null]; },
  adornar(id) {                             // en la estancia de ahora: caben dos; si ya esta, se quita
    if (!this.tiene('adorno:' + id)) return false;
    const c = this.entorno + '.' + this.sala.id, a = [...this.adornosDe()], i = a.indexOf(id);
    if (i >= 0) a[i] = null; else if (a.includes(null)) a[a.indexOf(null)] = id; else { a.shift(); a.push(id); }
    this.v.adornos[c] = a; this.guardar(); return i < 0;
  },
  conjunto(n) { return (CONJUNTOS[n] || []).map(id => PRENDAS.find(p => p.id === id)); },
  faltan(n) { return this.conjunto(n).filter(p => !this.tiene(p.id)); },
  puesta(id = this.quien) {                 // lo que lleva ahora: lo elegido o, si se viste solo, lo que pega con el fondo
    if (!this.v.ropaAuto) return HUECOS.map(h => this.v.ropa[id]?.[h]).filter(Boolean);
    return this.conjunto(this.numeroFondo).filter(p => this.tiene(p.id)).map(p => p.id);
  },
  aMano() {
    if (!this.v.ropaAuto) return;
    for (const id of this.residentes()) { const r = {}; for (const p of this.puesta(id)) r[PRENDAS.find(q => q.id === p).clase] = p; this.v.ropa[id] = r; }
    this.v.ropaAuto = false;
  },
  vestir(id, prenda) {
    const p = PRENDAS.find(q => q.id === prenda);
    if (!p || !this.tiene(prenda)) return false;
    this.aMano(); const r = this.v.ropa[id] || (this.v.ropa[id] = {});
    if (r[p.clase] === prenda) delete r[p.clase]; else r[p.clase] = prenda;
    this.guardar(); return true;
  },
  vestirConjunto(id, n) { this.aMano(); this.v.ropa[id] = {}; for (const p of this.conjunto(n)) if (this.tiene(p.id)) this.v.ropa[id][p.clase] = p.id; this.guardar(); },
  desnudar(id) { this.aMano(); this.v.ropa[id] = {}; this.guardar(); },

  // ---- Copia de seguridad ----
  exportar(tareas, ajustes) { return JSON.stringify({ que: 'copia-de-pets', version: 1, fecha: new Date(this.ahora()).toISOString(), tareas, ajustes, juego: this.v, propios: typeof Propios === 'undefined' ? [] : Propios.lista }, null, 1); },
  leerCopia(texto) {                        // devuelve { tareas, ajustes, juego } ya limpios, o null si no es una copia nuestra
    try {
      if (typeof texto !== 'string' || texto.length > 12e6) return null;
      const c = JSON.parse(texto), f = /^\d{4}-\d\d-\d\d$/, instante = x => (typeof x === 'string' && x.length < 40 && !isNaN(Date.parse(x)) ? x : null);
      if (!c || c.que !== 'copia-de-pets' || c.version !== 1 || !Array.isArray(c.tareas)) return null;
      const tareas = c.tareas.filter(t => t && typeof t.id === 'string' && t.id && t.id.length < 60 && typeof t.title === 'string' && t.title.trim()).slice(0, 5000)
        .map(t => ({ id: t.id, title: t.title.slice(0, 200), priority: t.priority === 'high' ? 'high' : 'none', due_date: typeof t.due_date === 'string' && f.test(t.due_date) && !isNaN(Date.parse(t.due_date)) ? t.due_date : null, completed_at: instante(t.completed_at), created_at: instante(t.created_at) || new Date(this.ahora()).toISOString() }));
      if (typeof Propios !== 'undefined') Propios.traer(c);   // antes que el juego: si no, no reconoceria a los Pets propios
      return { tareas, ajustes: c.ajustes && typeof c.ajustes === 'object' && !Array.isArray(c.ajustes) ? c.ajustes : {}, juego: this.sanear(c.juego) };
    } catch { return null; }
  },

  // resumen(): todo lo que necesita un widget o la Dynamic Island -> { quedan, quedanHoy, siguiente, pet, nombre, animo, animoTexto, necesita, huellas }
  resumen(tareas) {
    const hoy = this.dia(), p = tareas.filter(t => !t.completed_at).sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999') || (b.priority === 'high') - (a.priority === 'high') || a.created_at.localeCompare(b.created_at));
    return { quedan: p.length, quedanHoy: p.filter(t => t.due_date && t.due_date <= hoy).length, siguiente: p[0]?.title || null, pet: this.quien, nombre: this.nombre(), animo: this.animo(), animoTexto: this.animoTexto(), necesita: this.masNecesita(), huellas: this.v.huellas };
  }
};
if (typeof module !== 'undefined') module.exports = { Juego };
