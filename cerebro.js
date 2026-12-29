// El "cerebro" de George para la web: version de macos/Cerebro.swift adaptada a su casita y a los dedos.
// x hacia la derecha, y hacia abajo. (x, y) es el punto donde apoya las patas. El suelo tiene fondo: cada Pet lleva el suyo en plats[0],
// con y = lo lejos o cerca que esta ahora, entre y0 (junto a la pared) e y1 (lo mas cercano). Los peces usan lo mismo para subir y bajar.
'use strict';
const QUIETO = 0, ANDA = 1, CORRE = 2, SIENTA = 3, DUERME = 4, SALTA = 5, JUEGA = 6, EXTRA = 7;
const R = (a, b) => a + Math.random() * (b - a);
const uno = l => l[Math.floor(Math.random() * l.length)];
const signo = () => Math.random() < 0.5 ? 1 : -1;
const lim = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v));
const JUEGO_COL = [0, 1, 2, 3, 4, 5, 6, 5, 4];
const JUEGO_DUR = [0.28, 0.16, 0.24, 0.20, 0.26, 0.28, 0.42, 0.22, 0.20];

class Cerebro {
  constructor() {
    this.plats = [];              // {id, x0, x1, y}; id 0 = suelo, el resto muebles
    this.camaX = 0; this.camaY = 0; this.camaAlza = 0; this.noche = false; this.foco = false;   // foco: la persona trabaja y George duerme
    this.cx = 0; this.cy = 0; this.quietoS = 99; this.inactivoS = 0;   // ultimo toque
    this.s = 0.85;
    this.x = 0; this.y = 0; this.sx = 1; this.sy = 1; this.fundido = 1;
    this.dir = 1; this.fila = 0; this.col = 0; this.filaPrev = 0; this.colPrev = 0; this.dirPrev = 1;
    this.parts = [];
    this.ov = { x: 0, y: 0, vx: 0, vy: 0, giro: 0, cogido: false };
    this.est = 'caer'; this.apoyo = null;
    this.plan = null; this.planTras = null; this.cola = []; this.tPaso = 0; this.durFundido = 0.1;
    this.t = 0; this.te = 0; this.limite = 0; this.v = 0; this.vx = 0; this.vy = 0; this.destino = 0;
    this.fase = 0; this.q = 0; this.qv = 0; this.energia = 0.8; this.cdGiro = 0; this.postura = 1;
    this.correr = false; this.tMirada = 0; this.tParpadeo = 3; this.tZ = 0; this.tCor = 0; this.mirF = 0; this.mirC = 0;
    this.faseJuego = 0; this.idxJuego = 0; this.vueltas = 0; this.saltos = 0;
    this.clics = 0; this.tClics = 0; this.roce = 0; this.tRoce = 0;
    this.cxA = 0; this.cyA = 0; this.vcx = 0; this.vcy = 0;
    this.nada = false; this.manada = [this]; this.alza = 0; this.alzaMeta = 0; this.vaiven = 0; this.destinoY = 0;   // alza: subido a un mueble
    this.sitio = null; this.alUsar = null; this.alSuceder = null; this.amigo = null; this.calma = false;
  }

  // ---- Paso de tiempo ----
  tick(paso) {
    const dt = Math.min(paso, 0.05), s = this.s;
    this.t += dt; this.quietoS += dt; this.inactivoS += dt;
    const div = Math.max(dt, 0.001);
    this.vcx = this.vcx * 0.7 + (this.cx - this.cxA) / div * 0.3;
    this.vcy = this.vcy * 0.7 + (this.cy - this.cyA) / div * 0.3;
    this.cxA = this.cx; this.cyA = this.cy;
    this.cdGiro -= dt; this.tClics -= dt; this.tRoce -= dt;
    if (this.tClics < 0) this.clics = 0;
    if (this.tRoce < 0) this.roce = 0;
    this.fundido = Math.min(1, this.fundido + dt / this.durFundido);
    this.qv += (-260 * this.q - 17 * this.qv) * dt;      // muelle de aplastar y estirar
    this.q = lim(this.q + this.qv * dt, -0.2, 0.25);
    this.sx = 1 + this.q; this.sy = 1 - this.q;
    this.particulas(dt);
    if (this.manada[0] === this) this.moverOvillo(dt);
    const e = this.est;
    this.alzaMeta = e === 'dormir' ? this.camaAlza : e === 'usar' ? (this.sitio?.alza || 0) : 0;
    this.alza += (this.alzaMeta - this.alza) * Math.min(1, dt * 9); if (Math.abs(this.alza) < .3 && !this.alzaMeta) this.alza = 0;
    this.vaiven = e === 'usar' && this.sitio?.accion === 'columpio' ? Math.sin(this.te * 2.1) * 17 * s : 0;
    const cambio = e === 'dormir' ? 0.012 : (e === 'mover' || e === 'venir' || e === 'ovillo') ? (this.correr ? -0.02 : -0.003)
      : e === 'jugar' ? -0.012 : 0.001;
    this.energia = lim(this.energia + dt * cambio, 0, 1);

    if (e === 'cogido') {
      this.x = this.cx; this.y = this.cy + 88 * s; this.alza = 0;
      this.sx = 1 + 0.03 * Math.sin(this.t * 9);
      if (Math.abs(this.vcx) > 250) this.girar(this.vcx > 0 ? 1 : -1);
      this.pose(SALTA, 4, 0.08);
      return;
    }
    if (e !== 'salto' && e !== 'caer' && !this.seguirApoyo()) { this.caer(0, 0); return; }
    if (this.cola.length) {
      const p = this.cola[0];
      this.pose(p[0], p[1], 0.09); this.tPaso += dt;
      if (this.tPaso >= p[2]) { this.cola.shift(); this.tPaso = 0; }
      return;
    }
    this.te += dt;
    switch (e) {
      case 'sentado': this.haceSentado(); this.tMirada -= dt; this.tParpadeo -= dt; break;
      case 'mover': this.haceMover(dt); break;
      case 'venir': this.haceVenir(dt); break;
      case 'ovillo': this.haceOvillo(dt); break;
      case 'dormir': this.haceDormir(dt); break;
      case 'salto': this.haceSalto(dt); break;
      case 'caer': this.haceCaer(dt); break;
      case 'jugar': this.haceJugar(); break;
      case 'usar': this.haceUsar(dt); break;
      case 'seguir': this.haceSeguir(dt); break;
      case 'mimo':
        this.pose(QUIETO, 2 + Math.floor(this.te / 0.9) % 3, 0.2);
        this.sy *= 1 + 0.008 * Math.sin(this.t * 40);
        this.tCor -= dt;
        if (this.tCor < 0) { this.tCor = 0.38; this.suelta(0); }
        if (this.te > this.limite) this.cambiar('sentado');
        break;
      case 'zarpazo': {
        const f = [2, 5, 6, 5, 2, 5, 6, 2], i = Math.floor(this.te / 0.13);
        if (i >= f.length) this.cambiar('sentado'); else this.pose(EXTRA, f[i], 0.06);
      }
    }
  }

  // ---- Cambios de estado y transiciones ----
  pose(f, c, dur) {
    if (f === this.fila && c === this.col) return;
    this.filaPrev = this.fila; this.colPrev = this.col; this.dirPrev = this.dir;
    this.fila = f; this.col = c; this.fundido = 0; this.durFundido = Math.max(0.01, dur);
  }
  girar(d) {
    if (d === this.dir || !d) return;
    this.filaPrev = this.fila; this.colPrev = this.col; this.dirPrev = this.dir;
    this.dir = d; this.fundido = 0; this.durFundido = 0.13;
  }
  get enAire() { return this.est === 'salto' || this.est === 'caer' || this.est === 'cogido'; }
  cambiar(e) {
    const n = e === 'dormir' ? 2 : ['mover', 'venir', 'ovillo', 'salto', 'caer', 'cogido', 'seguir'].includes(e) ? 1 : 0;
    const aire = this.enAire, p = this.postura, c = [];
    if (this.est === 'usar' && e !== 'usar') { const q = this.sitio; this.sitio = null; if (q) this.alUsar?.(q, this.te >= q.seg); }
    if (e !== 'caer' && e !== 'cogido' && !this.nada) {
      if (p === 2 && n !== 2) {
        c.push([DUERME, 2, 0.3], [DUERME, 1, 0.25], [DUERME, 0, 0.55]);
        if (n === 1) c.push([SALTA, 0, 0.4], [SALTA, 5, 0.14]);
      } else if (p === 0 && n === 1) {
        c.push([SALTA, 6, 0.09]);
        if (e !== 'salto') c.push([SALTA, 5, 0.10]);
      } else if (p === 1 && n === 0 && !aire) c.push([SALTA, 5, 0.10], [SALTA, 6, 0.13]);
      else if (p === 1 && n === 2) c.push([SALTA, 5, 0.10], [SALTA, 6, 0.15]);
      if (n === 2 && p !== 2) c.push([DUERME, 0, 0.9], [DUERME, 1, 0.6], [DUERME, 2, 0.8]);
      if (e === 'salto') c.push([SALTA, 0, 0.20]);
    }
    this.cola = c; this.tPaso = 0; this.postura = n; this.est = e; this.te = 0;
    if (n !== 1) this.v = 0;
    if (e === 'sentado') { this.limite = R(2.5, 7); this.tMirada = 0; this.mirF = QUIETO; this.mirC = 0; }
    else if (e === 'dormir') { this.limite = this.noche ? R(120, 300) : R(40, 90); this.tZ = 1; }
    else if (e === 'mimo') { this.limite = R(1.8, 3); this.tCor = 0; }
    else if (e === 'jugar') { this.faseJuego = 0; this.idxJuego = 0; this.vueltas = uno([2, 3]); }
    else if (e === 'venir' || e === 'ovillo') this.limite = 14;
    else if (e === 'usar') this.tCor = 0;
    else if (e === 'seguir') this.limite = R(4, 7);
  }

  // ---- Apoyos ----
  get suelo() { return this.plats[0]; }
  actual() {
    const m = 25 * this.s;
    return this.plats.find(p => p.id === this.apoyo && this.x >= p.x0 - m && this.x <= p.x1 + m);
  }
  seguirApoyo() {
    const a = this.actual();
    if (!a) return false;
    this.y = a.y;
    this.x = lim(this.x, a.x0 + 30 * this.s, a.x1 - 30 * this.s);
    return true;
  }
  aterrizar(p, fuerza) {
    this.apoyo = p.id; this.y = p.y; this.v = 0; this.qv = 1.2 + 1.6 * fuerza;
    const pl = this.plan;
    this.plan = null; this.est = 'caer';
    this.pose(SALTA, 5, 0.06);
    if (pl === 'dormir') this.pedirDormir();
    else if (pl === 'usar' && this.sitio) this.pedirUsar(this.sitio);
    else if (pl === 'venir' || pl === 'ovillo') this.cambiar(pl);
    else if (Math.random() < 0.4) this.irA(this.x + this.dir * R(40, 130) * this.s, false, null);
    else this.cambiar('sentado');
    this.cola.unshift([SALTA, 5, 0.10], [SALTA, 6, 0.14]);
  }
  caer(vx, vy) { this.cambiar('caer'); this.vx = vx; this.vy = vy; this.plan = null; }
  haceCaer(dt) {
    const ya = this.y, f = this.suelo, s = this.s;
    if (this.nada) {                       // en el agua no se cae: se queda flotando donde lo sueltan
      this.x = lim(this.x + this.vx * dt, f.x0 + 30 * s, f.x1 - 30 * s); this.y = lim(this.y + this.vy * dt, f.y0, f.y1); this.vx *= 1 - 3 * dt; this.vy *= 1 - 3 * dt;
      this.pose(ANDA, Math.floor(this.te * 8) % 7, .05); f.y = this.y;
      if (this.te > .5) { this.apoyo = 0; this.cambiar('sentado'); }
      return;
    }
    this.vy = Math.min(this.vy + 2600 * dt, 2200);
    this.x += this.vx * dt; this.vx *= 1 - 0.8 * dt; this.y += this.vy * dt;
    if (Math.abs(this.vx) > 60) this.girar(this.vx > 0 ? 1 : -1);
    this.pose(SALTA, 4, 0.1);
    const a = f.x0 + 30 * s, b = f.x1 - 30 * s;
    if (this.x < a || this.x > b) { this.x = lim(this.x, a, b); this.vx *= -0.3; }
    let m = null;
    for (const p of this.plats)
      if (this.x >= p.x0 && this.x <= p.x1 && ya <= p.y + 1 && this.y >= p.y && (!m || p.y < m.y)) m = p;
    if (!m && this.y >= f.y) m = f;
    if (m) this.aterrizar(m, Math.min(1, this.vy / 1500));
  }

  // ---- Moverse ----
  irA(px, corriendo, luego, py) {
    const a = this.actual();
    if (!a) return;
    this.destino = lim(px, a.x0 + 55 * this.s, a.x1 - 55 * this.s);
    this.destinoY = a.id === 0 ? lim(py ?? a.y, a.y0, a.y1) : a.y;
    this.correr = corriendo; this.plan = luego;
    if (this.est !== 'mover') this.cambiar('mover'); else this.te = 0;
  }
  avanzar(dt, meta, rapido, metaY) {     // true al llegar
    const s = this.s, a = this.actual(), dy = a && a.id === 0 && metaY !== undefined ? metaY - a.y : 0, dx = meta - this.x, ad = Math.hypot(dx, dy), sd = Math.abs(dx) < 6 * s ? this.dir : dx > 0 ? 1 : -1;
    if ((ad < 2.5 * s && this.v < 40 * s) || ad < 0.6) { this.v = 0; return true; }
    const vmax = (rapido ? 330 : 82) * s, ac = (rapido ? 620 : 260) * s;
    if (sd !== this.dir) {
      this.v -= 900 * s * dt;
      if (this.v <= 25 * s) { this.v = 0; this.girar(sd); } else { this.x += this.dir * this.v * dt; this.zancada(dt); return false; }
    }
    const obj = Math.min(vmax, Math.sqrt(2 * ac * ad) + 12 * s);
    this.v = this.v < obj ? Math.min(obj, this.v + ac * dt) : Math.max(obj, this.v - 1.6 * ac * dt);
    { const p = Math.min(this.v * dt, ad) / ad; this.x += dx * p; if (dy) this.y = a.y += dy * p; }
    this.zancada(dt);
    return false;
  }
  zancada(dt) {                          // las patas avanzan segun la distancia: no patina
    const s = this.s, galope = this.v > (this.fila === CORRE ? 130 : 160) * s;
    if (this.nada && this.v < 20 * s) this.v = 20 * s;
    this.fase += this.v * dt / ((galope ? 23 : 10.5) * s);
    this.pose(galope ? CORRE : ANDA, Math.floor(this.fase) % 7, galope ? 0.03 : 0.05);
  }
  haceMover(dt) {
    if (!this.avanzar(dt, this.destino, this.correr, this.destinoY)) return;
    const pl = this.plan;
    this.plan = null;
    if (pl === 'dormir') this.cambiar('dormir');
    else if (pl === 'usar' && this.sitio) { if (this.sitio.dir) this.girar(this.sitio.dir); this.cambiar('usar'); }
    else if (pl === 'amigo') this.saludarAmigo();
    else if (pl === 'saltar') this.saltar(this.metaId, this.metaX);
    else if (Math.random() < 0.3) this.decidir();
    else this.cambiar('sentado');
  }

  // ---- Saltar ----
  saltar(id, tx) {
    const p = this.plats.find(q => q.id === id), s = this.s;
    if (!p || tx < p.x0 || tx > p.x1) { this.cambiar('sentado'); return; }
    this.sx0 = this.x; this.sy0 = this.y; this.sx1 = tx; this.sy1 = p.y; this.metaId = id;
    const dx = tx - this.x, dy = p.y - this.y;
    this.alto = 45 * s + (dy < 0 ? 0.22 : 0.08) * Math.abs(dy);
    this.durSalto = lim(0.38 + Math.hypot(dx, dy) / (1100 * s), 0.45, 1.05);
    if (Math.abs(dx) >= 4) this.girar(dx > 0 ? 1 : -1);
    this.cambiar('salto'); this.plan = this.planTras; this.planTras = null;
  }
  brinco(tx, altura) {
    const a = this.actual(), s = this.s;
    if (!a) return;
    this.sx0 = this.x; this.sy0 = this.sy1 = this.y;
    this.sx1 = lim(tx, a.x0 + 40 * s, a.x1 - 40 * s);
    this.metaId = a.id; this.alto = altura; this.plan = null;
    this.durSalto = lim(0.30 + Math.sqrt(altura / s) / 36, 0.4, 0.95);
    if (Math.abs(this.sx1 - this.x) > 6) this.girar(this.sx1 > this.x ? 1 : -1);
    this.cambiar('salto');
  }
  haceSalto(dt) {
    const u = Math.min(1, this.te / this.durSalto);
    this.x = this.sx0 + (this.sx1 - this.sx0) * u;
    this.y = this.sy0 + (this.sy1 - this.sy0) * u - 4 * this.alto * u * (1 - u);
    if (this.te - dt <= 0) this.qv = -2.2;
    this.pose(SALTA, u < 0.2 ? 1 : u < 0.5 ? 2 : u < 0.74 ? 3 : 4, 0.06);
    if (u < 1) return;
    const p = this.plats.find(q => q.id === this.metaId);
    if (p && Math.abs(p.y - this.y) < 30 * this.s) this.aterrizar(p, 0.5); else this.caer(0, 300);
  }
  viajar(p, luego, deprisa) {            // busca un buen punto de despegue y salta a otro mueble
    const a = this.actual(), s = this.s;
    if (!a || p.id === a.id) return false;
    if (p.id === 0) p.y = p.y0 + 10 * s;   // al bajar cae cerca del mueble
    const p0 = p.x0 + 60 * s, p1 = p.x1 - 60 * s;
    let tx = lim(this.x, p0, p1), lado = tx >= this.x ? 1 : -1;
    if (Math.abs(tx - this.x) < 5) { tx = lim(this.x + signo() * R(70, 160) * s, p0, p1); lado = tx >= this.x ? 1 : -1; }
    const desde = lim(tx - lado * 100 * s, a.x0 + 45 * s, a.x1 - 45 * s);
    this.metaX = tx; this.metaId = p.id; this.planTras = luego;
    if (Math.abs(desde - this.x) < 20 * s) this.saltar(p.id, tx);
    else { this.irA(desde, deprisa, 'saltar', a.y0); this.destino = desde; }
    return true;
  }

  // ---- Sentado y decidir ----
  haceSentado() {
    const s = this.s;
    this.sy *= 1 + 0.010 * Math.sin(this.t * 2.3);
    const miraOv = this.ov.cogido || Math.hypot(this.ov.vx, this.ov.vy) > 60 * s;
    const ox = miraOv ? this.ov.x : this.cx, oy = miraOv ? this.ov.y : this.cy;
    const dx = ox - this.x, arriba = this.y - 100 * s - oy;
    if (miraOv || this.quietoS < 3) {    // sigue el dedo o el ovillo con la mirada
      if (Math.abs(dx) > 60 * s && this.cdGiro < 0 && (dx > 0) !== (this.dir > 0)) { this.girar(dx > 0 ? 1 : -1); this.cdGiro = 0.9; }
      if (this.tMirada < 0) {
        this.tMirada = 0.3; this.mirF = SIENTA;
        this.mirC = arriba > 260 * s ? 1 : arriba > 80 * s ? 2 : Math.abs(dx) < 70 * s ? 6 : 0;
      }
    } else if (this.tMirada < 0) {
      this.tMirada = R(1.4, 4.5);
      if (Math.random() < 0.45) { this.mirF = QUIETO; this.mirC = uno([0, 6]); }
      else { this.mirF = SIENTA; this.mirC = uno([0, 2, 4, 5, 6]); }
      if (this.cdGiro < 0 && Math.random() < 0.1) { this.girar(-this.dir); this.cdGiro = 2; }
    }
    const mirandoArriba = this.mirF === SIENTA && this.mirC >= 1 && this.mirC <= 3;
    if (this.tParpadeo < 0 && !mirandoArriba) {
      this.pose(QUIETO, 2, 0.05);
      if (this.tParpadeo < -0.16) this.tParpadeo = Math.random() < 0.2 ? 0.18 : R(2, 6);
    } else this.pose(this.mirF, this.mirC, 0.10);
    if (this.te > this.limite) this.decidir();
  }
  decidir() {
    const a = this.actual(), s = this.s;
    if (!a) return;
    if (this.foco) { this.pedirDormir(); return; }
    const cansado = this.energia < 0.25, enSuelo = a.id === 0;
    if (this.calma && Math.random() < .6) { this.cambiar('sentado'); this.limite = R(6, 14); return; }
    if (this.alDecidir?.()) return;        // la casa le propone algo: comer si tiene hambre, un juguete...
    const pesos = [
      enSuelo ? 26 : 8,                              // andar
      cansado || !enSuelo ? 0 : 8,                   // correr
      this.plats.length < 2 ? 0 : enSuelo ? 20 : 26,                             // saltar a otro mueble
      5,                                             // brinco
      enSuelo ? 14 : 24,                             // seguir sentado
      cansado || this.ovilloOcupado() ? 0 : 13,                              // ovillo
      cansado ? 60 : this.noche ? 40 : this.inactivoS > 300 ? 30 : 6];   // dormir
    let r = Math.random() * pesos.reduce((m, p) => m + p, 0), i = 0;
    while (i < 6 && (r -= pesos[i]) >= 0) i++;
    const y = enSuelo ? R(a.y0, a.y1) : a.y;
    if (i === 0) this.irA(this.x + signo() * R(90, 400) * s, false, null, this.nada ? y : lim(y, a.y - 60 * s, a.y + 60 * s));
    else if (i === 1) this.irA(this.x < (a.x0 + a.x1) / 2 ? a.x1 : a.x0, true, null, y);
    else if (i === 2) this.viajar(uno(this.plats.filter(p => p.id !== a.id)), null, false);
    else if (i === 3) this.brinco(this.x + this.dir * R(50, 120) * s, R(40, 80) * s);
    else if (i === 5) this.pedirOvillo();
    else if (i === 6) this.pedirDormir();
    else if (this.est === 'sentado') { this.te = 0; this.limite = R(2.5, 7); }
    else this.cambiar('sentado');
  }

  // ---- Dormir, ovillo y venir ----
  haceDormir(dt) {
    this.sy *= 1 + 0.022 * Math.sin(this.t * 1.5);
    this.pose(DUERME, [3, 4, 5, 6, 5, 4][Math.floor(this.te / 2.4) % 6], 0.6);
    this.tZ -= dt;
    if (this.tZ < 0) { this.tZ = 1.9; this.suelta(1); this.alSuceder?.('duerme', 1.9); }
    if (!this.foco && this.te > this.limite && this.energia > 0.7) this.cambiar('sentado');
  }
  moverOvillo(dt) {
    const o = this.ov, s = this.s, f = this.suelo;
    if (!f || o.cogido) return;
    const q = this.manada.find(p => p.est === 'jugar' && p.faseJuego < 2);
    if (q) {                               // lo tiene entre las patas
      const m = q.x + q.dir * 69 * s;
      o.x += (m - o.x) * Math.min(1, dt * 14); o.y = o.piso = q.y; o.vx = o.vy = 0;
      return;
    }
    o.piso = lim(o.piso ?? f.y1, f.piso0 ?? f.y0, f.y1);
    o.vy += (this.nada ? 500 : 2000) * s * dt; o.x += o.vx * dt; o.y += o.vy * dt;
    if (o.y >= o.piso) {
      o.y = o.piso;
      o.vy = o.vy > 130 * s ? -o.vy * 0.55 : 0;
      o.vx *= 1 - Math.min(1, 1.3 * dt);
      if (Math.abs(o.vx) < 8 * s) o.vx = 0;
    }
    const a = f.x0 + 22 * s, b = f.x1 - 22 * s;
    if (o.x < a || o.x > b) { o.x = lim(o.x, a, b); o.vx *= -0.6; }
    o.giro += o.vx * dt / (15 * s);
  }
  haceOvillo(dt) {
    const a = this.actual(), f = this.suelo, o = this.ov, s = this.s;
    if (!a) return;
    if (a.id !== 0) { this.viajar(f, 'ovillo', true); return; }
    if (this.te > this.limite && !o.cogido) { this.cambiar('sentado'); return; }
    let lado = o.x >= this.x ? 1 : -1;
    const cabe = l => { const m = o.x - l * 69 * s; return m > f.x0 + 40 * s && m < f.x1 - 40 * s; };
    if (!cabe(lado)) lado = -lado;
    const suelo = lim(o.piso ?? f.y, f.y0, f.y1), meta = lim(o.x - lado * 69 * s, f.x0 + 40 * s, f.x1 - 40 * s), d = Math.hypot(meta - this.x, suelo - this.y);
    if (d > (o.cogido ? 30 : 4) * s) {
      this.correr = d > 150 * s || this.v > 170 * s;
      this.avanzar(dt, meta, this.correr, suelo);
      return;
    }
    this.v = 0; this.girar(lado);
    if (!o.cogido && o.y >= o.piso - 2 && Math.abs(o.vx) < 60 * s) this.cambiar('jugar');
    else this.pose(SALTA, 6, 0.1);                         // agazapado, esperando a que lo sueltes
  }
  haceJugar() {
    if (this.faseJuego < 2) {
      this.faseJuego = 1;
      this.pose(JUEGA, JUEGO_COL[this.idxJuego], 0.05);
      if (this.te <= JUEGO_DUR[this.idxJuego]) return;
      this.te = 0; this.idxJuego++;
      if (this.idxJuego === 3 && this.vueltas <= 0) {      // zarpazo final: el ovillo sale rodando
        this.faseJuego = 2;
        this.ov.x = this.x + this.dir * 71 * this.s; this.ov.vx = this.dir * R(260, 420) * this.s; this.ov.vy = -R(80, 260) * this.s;
      }
      if (this.idxJuego >= JUEGO_COL.length) { this.idxJuego = 1; this.vueltas--; this.alSuceder?.('ovillo', 1); }
    } else {
      this.pose(EXTRA, this.te < 0.25 ? 6 : this.te < 0.4 ? 5 : 2, 0.06);
      if (this.te > 1.1) { if (this.energia > 0.4 && Math.random() < 0.45) this.cambiar('ovillo'); else this.cambiar('sentado'); }
    }
  }
  haceVenir(dt) {
    const a = this.actual(), s = this.s;
    if (!a) return;
    if (this.te > this.limite) { this.cambiar('sentado'); return; }
    const p = this.muebleEn(this.cx, this.cy);
    if (p.id !== a.id && this.viajar(p, 'venir', true)) return;
    const lado = this.cx >= this.x ? 1 : -1, meta = lim(this.cx - lado * 60 * s, a.x0 + 45 * s, a.x1 - 45 * s), ty = a.id === 0 && (this.nada || this.cy > a.y0) ? lim(this.cy + (this.nada ? 55 * s : 0), a.y0, a.y1) : a.y, d = Math.hypot(meta - this.x, ty - this.y);
    if ((Math.abs(this.cx - this.x) > 70 * s || Math.abs(ty - this.y) > 14 * s) && d > 14 * s) {
      this.correr = d > 200 * s || this.v > 170 * s;
      this.avanzar(dt, meta, this.correr, ty);
      return;
    }
    this.v = 0;
    if (Math.abs(this.cx - this.x) > 15 * s) this.girar(this.cx > this.x ? 1 : -1);
    const altura = this.y - this.cy;
    if (altura > 150 * s && altura < 430 * s && this.saltos++ < 1) this.brinco(this.x, lim(altura - 90 * s, 40 * s, 200 * s));
    else this.cambiar(altura < 110 * s && this.saltos === 0 ? 'zarpazo' : 'sentado');
  }
  muebleEn(px, py) {                     // el mueble que queda justo debajo del toque
    let m = this.suelo;
    for (const p of this.plats) if (px >= p.x0 && px <= p.x1 && p.y >= py - 12 * this.s && p.y < m.y) m = p;
    return m;
  }

  // ---- Lo que hace la persona ----
  tocado(x, y) { this.cx = x; this.cy = y; this.quietoS = 0; this.inactivoS = 0; }
  mimar() {                              // un toque: ronronea (y la app ensena su menu); seis seguidos y sale corriendo
    if (this.enAire) return;
    this.clics++; this.tClics = 2.5;
    if (this.clics >= 6) { this.clics = 0; const f = this.actual(); this.irA(this.x < (f.x0 + f.x1) / 2 ? f.x1 : f.x0, true, null); return; }
    this.suelta(0);
    if (this.est === 'mimo') this.limite = Math.min(6, this.limite + 1); else this.cambiar('mimo');
  }
  acariciar(dist) {
    this.roce += dist; this.tRoce = 1.2;
    if (this.roce < 130 * this.s || this.enAire) return;
    this.roce = 0;
    if (this.est === 'dormir') this.suelta(0);             // dormido, lo agradece sin despertarse
    else if (this.est === 'mimo') this.limite = Math.min(9, this.limite + 1);
    else this.cambiar('mimo');
  }
  coger() { this.cambiar('cogido'); this.apoyo = null; this.plan = null; }
  soltar() {
    const f = this.suelo; f.y = this.y >= f.y0 ? lim(this.y, f.y0, f.y1) : f.y0 + (f.y1 - f.y0) * .4;
    this.caer(lim(this.vcx * 0.6, -900, 900), lim(this.vcy * 0.5, -900, 300));
  }
  llamar(x, y) {
    this.tocado(x, y);
    if (this.enAire) return;
    this.saltos = 0; this.cambiar('venir');
  }
  ovilloOcupado() { return this.manada.some(p => p !== this && (p.est === 'ovillo' || p.est === 'jugar')); }
  pedirOvillo() { if (this.enAire) return; for (const p of this.manada) if (p !== this && (p.est === 'ovillo' || p.est === 'jugar')) p.cambiar('sentado'); this.cambiar('ovillo'); }

  // ---- Usar las cosas de la casa: va hasta el sitio, se coloca y lo hace de verdad ----
  /** sitio: { x, y, dir, alza, accion, seg, ... }. Al terminar (o si lo deja a medias) avisa con alUsar(sitio, terminado). */
  pedirUsar(sitio) {
    if (this.est === 'cogido') return;
    if (this.est === 'usar') this.cambiar('sentado');
    this.sitio = sitio;
    const a = this.actual();
    if (!a || this.enAire) { this.plan = 'usar'; return; }
    if (a.id !== 0) { this.viajar(this.suelo, 'usar', false); return; }
    const lejos = Math.hypot(sitio.x - this.x, sitio.y - a.y) > 260 * this.s;
    this.irA(sitio.x, lejos, 'usar', sitio.y); this.destino = lim(sitio.x, a.x0 + 31 * this.s, a.x1 - 31 * this.s);
  }
  haceUsar(dt) {
    const q = this.sitio, t = this.te, s = this.s;
    if (!q) { this.cambiar('sentado'); return; }
    this.tCor -= dt;
    const cada = (seg, tipo, x, y) => { if (this.tCor < 0) { this.tCor = seg; this.suelta(tipo, x, y); } };
    switch (q.accion) {
      case 'comer': case 'beber':
        if (this.nada) this.pose(ANDA, Math.floor(t * 9) % 7, .05); else this.pose(SIENTA, 6, .15);
        this.sy *= 1 - .045 * Math.abs(Math.sin(t * 6)); cada(.32, q.accion === 'comer' ? 2 : 3, 34 + R(-6, 6), -46); break;
      case 'leer': this.pose(t % 5 < .25 ? QUIETO : SIENTA, t % 5 < .25 ? 2 : 6, .1); this.sy *= 1 + .008 * Math.sin(t * 2.3); break;
      case 'ordenador': this.pose(EXTRA, [5, 6, 5, 2, 6, 5][Math.floor(t * 7) % 6], .04); break;
      case 'aranar': this.pose(EXTRA, [5, 6, 2][Math.floor(t * 9) % 3], .04); cada(.3, 6, 50, -70 + R(-14, 14)); break;
      case 'pelota': this.pose(EXTRA, (t * .9) % 1 < .3 ? 6 : 2, .06); if ((t * .9) % 1 < .06) this.qv = 1.1; break;
      case 'banar': this.pose(QUIETO, [0, 2, 3, 2][Math.floor(t * 2.2) % 4], .15); this.sy *= 1 + .02 * Math.sin(t * 9); cada(.16, 4, R(-46, 46), R(-120, -40)); break;
      case 'lavarse': if (this.nada) this.pose(ANDA, Math.floor(t * 8) % 7, .05); else this.pose(EXTRA, [5, 2][Math.floor(t * 4) % 2], .08); cada(.25, 4, 30 + R(-16, 16), R(-100, -60)); break;
      case 'columpio': this.pose(QUIETO, t % 3 < .4 ? 2 : 0, .15); break;
      case 'rodar': { const i = Math.floor(t * 3) % 4; this.pose(DUERME, [0, 1, 0, 2][i], .1); if (t % 1.4 < .03) this.girar(-this.dir); this.sy *= 1 + .05 * Math.sin(t * 13); cada(.22, 7, R(-60, 60), R(-60, -10)); break; }
      default: this.pose(t % 4 < 2.6 ? SIENTA : QUIETO, t % 4 < 2.6 ? 3 : 0, .2); cada(1.1, 5, 20, -120);
    }
    if (t > q.seg) this.cambiar('sentado');
  }

  // ---- Con los demas ----
  irConAmigo(b) {
    if (!b || b.actual()?.id !== 0 || this.actual()?.id !== 0) return false;
    const s = this.s, lado = this.x < b.x ? -1 : 1, f = this.suelo; let x = b.x + lado * 92 * s;
    if (x < f.x0 + 45 * s || x > f.x1 - 45 * s) x = b.x - lado * 92 * s;
    if (b.est !== 'dormir') { b.cambiar('sentado'); b.limite = 9; }
    this.amigo = b; this.irA(x, false, 'amigo', b.y); return true;
  }
  saludarAmigo() {
    const b = this.amigo; this.amigo = null;
    if (!b || Math.abs(b.x - this.x) > 170 * this.s) { this.cambiar('sentado'); return; }
    this.girar(b.x > this.x ? 1 : -1); this.cambiar('mimo');
    if (b.est === 'sentado') { b.girar(this.x > b.x ? 1 : -1); b.cambiar('mimo'); }
    this.alSuceder?.('amigos', 1);
  }
  seguir(b) { this.amigo = b; this.cambiar('seguir'); }
  haceSeguir(dt) {
    const b = this.amigo, s = this.s;
    if (!b || this.te > this.limite || b.enAire || this.actual()?.id !== 0 || b.actual()?.id !== 0) { this.amigo = null; this.cambiar('sentado'); return; }
    const lado = b.x > this.x ? -1 : 1, x = lim(b.x + lado * 95 * s, this.suelo.x0 + 40 * s, this.suelo.x1 - 40 * s);
    if (Math.hypot(x - this.x, b.y - this.y) > 16 * s) this.avanzar(dt, x, true, b.y); else { this.v = 0; this.pose(SALTA, 6, .1); if (b.est === 'sentado') { this.cambiar('zarpazo'); this.alSuceder?.('amigos', 1); } }
  }
  pedirDormir() {
    if (this.enAire && this.est !== 'caer' || this.est === 'dormir') return;
    const a = this.actual();
    if (!a) return;
    if (a.id !== 0) { this.viajar(this.suelo, 'dormir', false); return; }
    const y = lim(this.camaY, a.y0, a.y1);
    if (Math.hypot(this.x - this.camaX, a.y - y) > 5 * this.s) { this.irA(this.camaX, false, 'dormir', y); this.destino = this.camaX; }
    else this.cambiar('dormir');
  }
  pedirDespertar() { if (this.est === 'dormir') { this.energia = Math.max(this.energia, 0.8); this.cambiar('sentado'); } }
  yaDormido() {                          // al abrir la app de noche
    this.apoyo = 0; this.x = this.camaX; this.y = this.suelo.y = lim(this.camaY, this.suelo.y0, this.suelo.y1); this.energia = 0.5; this.postura = 2;
    this.cambiar('dormir'); this.cola = []; this.pose(DUERME, 3, 0.01);
  }

  // ---- Corazones y zetas (relativos a las patas, sin escalar) ----
  suelta(tipo, x = 0, y = -60) {           // 0 corazon, 1 zeta, 2 miga, 3 gota, 4 pompa, 5 nota, 6 chispa, 7 salpicon
    const d = this.dir;
    if (this.calma && this.parts.length > 3) return;
    if (tipo > 1) { this.parts.push({ tipo, vida: 0, dura: tipo === 4 || tipo === 5 ? 1.6 : .7, tam: R(.8, 1.3), x: d * x, y: y - this.alza / this.s, vx: R(-22, 22), vy: tipo === 4 || tipo === 5 ? -34 : -50, g: tipo === 4 || tipo === 5 ? 0 : 260 }); return; }
    this.parts.push(tipo === 0
      ? { tipo, vida: 0, dura: 1.3, tam: R(0.8, 1.2), x: d * 15 + R(-35, 35), y: this.est === 'dormir' ? -80 : -135, vx: R(-8, 8), vy: -38 }
      : { tipo, vida: 0, dura: 2.8, tam: 1, x: d * 45, y: -78, vx: d * 9, vy: -21 });
  }
  particulas(dt) {
    for (const p of this.parts) {
      p.vida += dt; p.vy += (p.g || 0) * dt; p.x += p.vx * dt + Math.sin(p.vida * 4) * 6 * dt; p.y += p.vy * dt;
    }
    this.parts = this.parts.filter(p => p.vida < p.dura);
  }
}
/** De vez en cuando, dos que esten tranquilos hacen algo juntos. */
const Amigos = {
  falta: 9,
  tick(l, dt) {
    if (l.length < 2 || (this.falta -= dt) > 0) return;
    this.falta = R(9, 20);
    const libres = l.filter(p => p.est === 'sentado' && !p.cola.length && !p.foco && p.actual()?.id === 0);
    if (libres.length < 2) return;
    const a = uno(libres), b = uno(libres.filter(p => p !== a));
    if (a.calma || Math.random() < .6) { a.irConAmigo(b); return; }
    const f = b.suelo; b.irA(b.x < (f.x0 + f.x1) / 2 ? f.x1 : f.x0, true, null, R(f.y0, f.y1)); a.seguir(b);   // a pillar
  }
};
if (typeof module !== 'undefined') module.exports = { Cerebro, Amigos };
