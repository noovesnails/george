// Las tareas de la casa: juegos de unos segundos para hacer con el dedo. Cinco maneras de jugar, con distinto dibujo.
'use strict';
const Mini = {
  AN: 150, AL: 110, faena: null, vivo: false,
  abrir(faena, alAcabar) {
    const f = FAENAS[faena], d = document.getElementById('d-mini'), cv = document.getElementById('mini');
    this.faena = faena; this.fin = alAcabar; this.cv = cv; this.t = 0; this.dedo = null; this.hecho = false; this.vivo = true;
    document.getElementById('t-mini').textContent = f.nombre; document.getElementById('mini-ayuda').textContent = f.ayuda; document.getElementById('mini-fin').textContent = '';
    cv.setAttribute('aria-label', f.nombre + '. ' + f.ayuda);
    const solo = document.getElementById('b-mini-solo'); solo.textContent = 'Que lo haga ' + Juego.nombre(); solo.hidden = false; solo.onclick = () => this.acabar(true);
    const lado = Math.max(2, Math.floor((window.devicePixelRatio || 1) * 2)); cv.width = this.AN * lado; cv.height = this.AL * lado;
    this.g = cv.getContext('2d'); this.g.setTransform(lado, 0, 0, lado, 0, 0); this.g.imageSmoothingEnabled = false; this.k = pluma(this.g);
    this.empezar[f.juego].call(this);
    const donde = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * this.AN, y: (e.clientY - r.top) / r.height * this.AL }; };
    cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch { /* ya se ha levantado */ } this.dedo = donde(e); this.baja?.(this.dedo); };
    cv.onpointermove = e => { if (!this.dedo) return; const p = donde(e), d = Math.hypot(p.x - this.dedo.x, p.y - this.dedo.y); this.dedo = p; this.mueve?.(p, d); };
    cv.onpointerup = cv.onpointercancel = () => { this.sube?.(); this.dedo = null; };
    d.onclose = () => { if (!d.open) this.vivo = false; };
    const vez = this.vez = (this.vez || 0) + 1;              // si se abre otro enseguida, el dibujo del anterior se para
    d.showModal();
    let ant = performance.now();
    const paso = t => { if (!this.vivo || vez !== this.vez) return; const dt = Math.min(.05, (t - ant) / 1000); ant = t; this.t += dt; this.tick?.(dt); this.pinta(); requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  },
  acabar(ayudado) {
    if (this.hecho) return;
    this.hecho = true; document.getElementById('b-mini-solo').hidden = true;
    const n = this.fin(this.faena, ayudado);
    document.getElementById('mini-fin').textContent = n ? `¡Hecho! ${n} ${n === 1 ? 'huella' : 'huellas'} para ti.` : '¡Hecho! Dentro de un rato volverá a dar huellas.';
    const vez = this.vez; setTimeout(() => { if (this.hecho && this.vivo && vez === this.vez) document.getElementById('d-mini').close(); }, 1500);
  },
  fondo() {
    const k = this.k, F = this.faena, A = this.AN, L = this.AL;
    if (F === 'cristal') { for (let i = 0; i < 10; i++) k.r(0, i * 11, A, 12, mezcla('#a8e0ea', '#3f8fb8', i / 9)); k.r(0, 96, A, 14, '#e3cd9a'); return; }
    if (F === 'cama') { const c = DECO.cama.cosas[Juego.v.deco.cama][2]; k.r(0, 0, A, L, '#c58a58'); k.r(12, 4, 126, 102, MAD); k.r(17, 9, 116, 92, '#f6efe0'); k.e(46, 20, 23, 9, '#fffaf0'); k.e(104, 20, 23, 9, '#fffaf0'); k.r(17, 34, 116, 67, c); k.r(17, 34, 116, 6, cla(c, .45)); for (let y = 48; y < 100; y += 14) for (let x = 24 + y % 3 * 5; x < 130; x += 18) k.r(x, y, 4, 3, cla(c, .25)); return; }
    if (F === 'regar') { const e = ENTORNOS[Juego.entorno].nada; k.r(0, 0, A, 80, e ? '#7fc6dc' : '#cdeaf0'); k.e(30, 84, 60, 22, '#a5cf8a', -1, 0); k.e(120, 84, 60, 16, '#8fc06f', -1, 0); k.r(0, 82, A, 28, e ? '#e3cd9a' : '#8cbf6a'); return; }
    const [, , s1, s2] = DECO.suelo.cosas[Juego.v.deco.suelo]; k.r(0, 0, A, L, s1); for (let y = 10, f = 0; y < L; y += 13, f++) { k.r(0, y, A, 1, s2); for (let x = f * 37 % 50; x < A; x += 50) k.r(x, y - 12, 1, 12, s2); }
    if (F === 'barrer' && !BAJO_TECHO.includes(Juego.sala.fondo)) { k.r(0, 0, A, L, '#93bf6a'); for (let i = 0; i < 46; i++) k.r(i * 47 % A, i * 29 % L, 1, 4, '#76a452'); }
    if (F === 'cocinar' || F === 'agua') { k.r(0, 0, A, 74, '#f4efe4'); for (let y = 0; y < 74; y += 12) k.r(0, y, A, 1, '#d8d0c0'); for (let x = 0; x < A; x += 14) k.r(x, 0, 1, 74, '#d8d0c0'); k.r(0, 74, A, 36, '#7fa79a'); k.r(0, 74, A, 5, '#efe5d2'); }
    if (F === 'frotar') { k.r(0, 0, A, 74, '#d6ebec'); for (let y = 0; y < 74; y += 10) k.r(0, y, A, 1, '#b4d3d6'); for (let x = 0; x < A; x += 16) k.r(x, 0, 1, 74, '#b4d3d6'); }
  },
  herramienta(p) {
    const k = this.k, F = this.faena, x = Math.round(p.x), y = Math.round(p.y);
    if (F === 'barrer') { k.l(x, y - 4, x + 22, y - 44, MADO, 4); k.l(x, y - 4, x + 22, y - 44, MAD, 2); k.p([[x - 5, y - 8], [x + 6, y - 6], [x + 10, y + 6], [x - 12, y + 5]], '#d9a441'); k.r(x - 6, y - 8, 12, 3, GRA); }
    else if (F === 'cama') { k.e(x, y, 7, 6, '#fff3dc'); k.r(x - 5, y - 10, 3, 8, '#fff3dc'); k.r(x - 1, y - 12, 3, 9, '#fff3dc'); k.r(x + 3, y - 10, 3, 8, '#fff3dc'); }
    else { k.e(x + 1, y + 1, 10, 7, osc('#f0b32b', .4)); k.e(x, y, 10, 7, '#f7cf5e'); k.e(x - 3, y - 2, 2, 2, '#d9a02c'); k.e(x + 4, y + 1, 2, 2, '#d9a02c'); }
  },
  empezar: {
    frotar() {
      const F = this.faena, sitio = i => (F === 'frotar' ? [[62, 52], [88, 50], [70, 72], [92, 78], [58, 88], [78, 90]][i] : [18 + (i * 53 + 11) % 116, F === 'cama' ? 46 + i * 23 % 48 : 16 + (i * 37 + 9) % 80]);
      this.manchas = Array.from({ length: F === 'frotar' ? 6 : 7 }, (_, i) => { const [x, y] = sitio(i); return { x, y, v: 1, f: i }; }); this.pompas = [];
      this.baja = p => this.mueve(p, 3);
      this.mueve = (p, d) => {
        for (const m of this.manchas) if (m.v > 0 && Math.hypot(m.x - p.x, m.y - p.y) < 16) { m.v -= d / 34; if (m.v <= 0) Sonidos.efecto(F === 'barrer' || F === 'cama' ? 'escoba' : 'agua'); }
        if (F !== 'barrer' && F !== 'cama' && this.pompas.length < 40 && d > 1) this.pompas.push({ x: p.x + (Math.random() - .5) * 14, y: p.y + (Math.random() - .5) * 10, r: 2 + Math.random() * 3, v: 1 });
        if (this.manchas.every(m => m.v <= 0)) this.acabar();
      };
      this.tick = dt => { for (const p of this.pompas) { p.v -= dt * .8; p.y -= dt * 7; } this.pompas = this.pompas.filter(p => p.v > 0); }; this.sube = null;
      this.pinta = () => {
        const k = this.k; this.fondo();
        if (F === 'frotar') { const c = Dibujos.celda(Juego.quien, [], 0, this.manchas.every(m => m.v <= 0) ? 2 : 0); if (c) this.g.drawImage(c, 75 - 65, 104 - 124, 130, 130); }
        for (const m of this.manchas) if (m.v > 0) {
          const r = 4 + m.v * 5;
          if (F === 'barrer' && !BAJO_TECHO.includes(Juego.sala.fondo)) { k.e(m.x - r * .5, m.y + 1, r * .7, r * .35, '#8a4f2a'); k.e(m.x + r * .5, m.y - 2, r * .7, r * .35, '#d98b3a'); k.e(m.x, m.y + r * .5, r * .6, r * .3, '#e9b04a'); k.r(m.x - r, m.y + 1, r * 2, 1, '#6d3d20'); }
          else if (F === 'barrer') { k.e(m.x, m.y, r, r * .8, '#a39a94'); k.e(m.x - 2, m.y - 2, r * .6, r * .5, '#c2bab3'); k.l(m.x - r, m.y + 2, m.x - r - 4, m.y - 1, '#a39a94'); k.l(m.x + r, m.y, m.x + r + 3, m.y - 4, '#a39a94'); }
          else if (F === 'cama') { this.g.globalAlpha = m.v; k.l(m.x - 11, m.y - 5, m.x + 3, m.y + 1, 'rgba(43,31,44,.55)', 2); k.l(m.x + 3, m.y + 1, m.x + 12, m.y - 3, 'rgba(43,31,44,.55)', 2); k.l(m.x - 6, m.y + 5, m.x + 8, m.y + 7, 'rgba(255,248,228,.7)', 2); this.g.globalAlpha = 1; }
          else { const c = F === 'cristal' ? '#5f9a5a' : '#7a5236'; this.g.globalAlpha = .35 + m.v * .65; k.e(m.x, m.y, r, r * .75, c); k.e(m.x + 3, m.y - 3, r * .5, r * .4, cla(c, .2)); this.g.globalAlpha = 1; }
        }
        for (const p of this.pompas) { this.g.globalAlpha = Math.min(1, p.v * 1.5); k.e(p.x, p.y, p.r, p.r, '#ffffff'); k.e(p.x + 1, p.y + 1, p.r - 1, p.r - 1, '#d8f1fa'); } this.g.globalAlpha = 1;
        this.herramienta(this.dedo || { x: 128, y: 92 });
      };
    },
    arrastrar() {
      const lav = this.faena === 'lavadora', C = ['#e8596a', '#5fa8c9', '#f0c23a', '#8f77b8', '#8fc46a'];
      this.cosas = C.map((c, i) => ({ c, f: i, x: 18 + i * 27, y: lav ? 88 + i % 2 * 9 : 26 + i * 29 % 50, x0: 0, y0: 0, ya: false })); this.lleva = null;
      const meta = lav ? { x: 75, y: 40, r: 27 } : { x: 112, y: 92, r: 27 };
      if (!lav) this.cosas.forEach((q, i) => { q.x = [20, 52, 30, 80, 124][i]; q.y = [24, 40, 76, 22, 44][i]; });
      this.baja = p => { let m = 17; for (const q of this.cosas) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (!q.ya && d < m) { m = d; this.lleva = q; } } };
      this.mueve = p => { if (this.lleva) { this.lleva.x = p.x; this.lleva.y = p.y; } };
      this.sube = () => { const q = this.lleva; this.lleva = null; if (q && Math.hypot(q.x - meta.x, q.y - meta.y) < meta.r) { q.ya = true; Sonidos.efecto('toque'); if (this.cosas.every(o => o.ya)) this.acabar(); } };
      this.tick = null;
      this.pinta = () => {
        const k = this.k; this.fondo();
        if (lav) { const c = Sprites.dar('lavadora', this.cosas.some(q => q.ya)); this.g.drawImage(c, 45, 2, 62, 72); } else { const c = Sprites.dar('caja'); this.g.drawImage(c, 80, 72, 62, 44); }
        for (const q of this.cosas) if (!q.ya) {
          const { x, y, c } = q;
          k.e(x, y + 9, 9, 3, 'rgba(43,31,44,.25)');
          if (lav) { k.r(x - 7, y - 7, 14, 15, c); k.r(x - 12, y - 7, 6, 7, c); k.r(x + 6, y - 7, 6, 7, c); k.r(x - 3, y - 7, 6, 2, osc(c)); k.r(x - 7, y + 3, 14, 2, cla(c)); }
          else if (q.f % 3 === 0) { k.e(x, y, 8, 8, c); k.e(x - 2, y - 2, 3, 3, cla(c, .5)); }
          else if (q.f % 3 === 1) { k.r(x - 8, y - 7, 16, 15, c); k.r(x - 8, y - 7, 16, 3, cla(c)); k.r(x - 3, y - 2, 6, 6, cla(c, .5)); }
          else { k.p([[x, y - 10], [x + 9, y + 8], [x - 9, y + 8]], c); k.r(x - 3, y + 1, 6, 3, cla(c, .5)); }
        }
      };
    },
    mantener() {
      this.nivel = 0; this.va = false; this.baja = () => { this.va = true; }; this.mueve = null;
      this.sube = () => { if (!this.va) return; this.va = false; if (this.nivel > .66 && this.nivel < .92) this.acabar(); else if (this.nivel >= .92) { this.nivel = .2; document.getElementById('mini-fin').textContent = 'Casi. Otra vez.'; } };
      let son = 0;
      this.tick = dt => { if (this.va && !this.hecho) { this.nivel = Math.min(1.02, this.nivel + dt * .42); if ((son -= dt) < 0) { son = .28; Sonidos.efecto('agua'); } } };
      this.pinta = () => {
        const k = this.k, n = Math.min(1, this.nivel), y = 98 - n * 44; this.fondo();
        k.r(66, 6, 18, 5, MET); k.r(66, 6, 6, 18, MET); k.r(78, 6, 3, 3, '#e8596a');
        if (this.va) { k.r(67, 24, 4, y - 24, '#8fd0e4'); k.r(68, 24, 1, y - 24, '#d8f1fa'); }
        k.r(42, 50, 66, 52, '#2b1f28'); k.r(44, 50, 62, 50, '#dcebf0'); k.r(44, y, 62, 100 - y, '#6fb9d8'); k.r(44, y, 62, 2, '#d8f1fa');
        k.r(44, 57.5, 62, 11.5, 'rgba(79,154,91,.38)'); k.r(106, 57, 8, 2, '#4f9a5b'); k.r(106, 68, 8, 2, '#4f9a5b');
      };
    },
    punteria() {
      this.bien = 0; this.pos = 0; this.eco = 0; this.mueve = this.sube = null;
      const pasos = ['Cortar', 'Remover', 'Servir'];
      this.baja = () => { if (this.hecho) return; const ok = Math.abs(this.pos - .5) < .17; this.eco = ok ? 1 : -1; if (ok) { this.bien++; Sonidos.efecto('comer'); if (this.bien === 3) this.acabar(); } };
      this.tick = dt => { this.pos = .5 + .5 * Math.sin(this.t * (Juego.calma ? 1.3 : 2.1)); this.eco *= 1 - dt * 4; };
      this.pinta = () => {
        const k = this.k, b = Math.sin(this.t * 7); this.fondo();
        k.e(75, 32, 33, 6, '#c98b55'); for (let i = 0; i < 6; i++) k.e(52 + i * 9, 31 + Math.sin(this.t * 4 + i) * 1.5, 3, 2, ['#8fc46a', '#e8596a', '#f0c23a'][i % 3]);
        k.r(40, 33, 70, 37, '#c85a4e'); k.r(40, 33, 70, 4, '#e88a78'); k.r(32, 42, 9, 5, '#33404c'); k.r(109, 42, 9, 5, '#33404c'); k.r(44, 70, 62, 4, '#33404c'); k.r(58, 46, 34, 12, '#fbf2dc');
        for (let i = 0; i < 3; i++) k.r(62 + i * 10, 49, 6, 6, i < this.bien ? '#4f9a5b' : '#d8c9a8');
        k.l(75 + b * 14, 30, 84 + b * 20, 4, MADO, 4); k.l(75 + b * 14, 30, 84 + b * 20, 4, MAD, 2);
        for (let i = 0; i < 3; i++) { const y = 20 - (this.t * 14 + i * 9) % 22; this.g.globalAlpha = Math.max(0, y / 30); k.e(56 + i * 18 + Math.sin(this.t * 2 + i) * 3, y, 4, 3, '#ffffff'); this.g.globalAlpha = 1; }
        k.r(13, 86, 124, 15, '#2b1f28'); k.r(15, 88, 120, 11, '#efe5d2'); k.r(15 + 120 * .33, 88, 120 * .34, 11, this.eco > .1 ? '#8fd08f' : '#5fae5e'); k.r(13 + 120 * this.pos, 83, 5, 21, '#2b1f28'); k.r(14 + 120 * this.pos, 84, 3, 19, this.eco < -.1 ? '#f0b32b' : '#e8596a');
        document.getElementById('mini-ayuda').textContent = this.bien < 3 ? `${pasos[this.bien]}: ${FAENAS.cocinar.ayuda.toLowerCase()}` : '';
      };
    },
    regar() {
      const P = Juego.plantas(); this.agua = P.map(p => (Juego.sedienta(p) ? 0 : 1)); this.lista = P.map(p => Juego.sedienta(p));
      this.baja = this.mueve = this.sube = null; let son = 0;
      this.tick = dt => {
        if (!this.dedo || this.hecho) return;
        const i = [27, 75, 123].findIndex(x => Math.abs(this.dedo.x - 16 - x) < 21 || Math.abs(this.dedo.x - x) < 14); if (i < 0) return;
        if (this.agua[i] < 1) { this.agua[i] = Math.min(1, this.agua[i] + dt * .9); if ((son -= dt) < 0) { son = .25; Sonidos.efecto('agua'); } }
        if (this.agua.every(a => a >= 1)) { this.lista.forEach((s, j) => { if (s) Juego.regar(j); }); this.lista = []; this.acabar(); }
      };
      this.pinta = () => {
        const k = this.k, clase = ENTORNOS[Juego.entorno].nada ? 'coral' : ''; this.fondo();
        P.forEach((p, i) => { const x = 27 + i * 48; k.p([[x - 14, 80], [x + 14, 80], [x + 10, 100], [x - 10, 100]], '#d9845a'); k.r(x - 16, 78, 32, 5, '#e8a078'); k.r(x - 12, 77, 24, 2, this.agua[i] >= 1 ? '#5a3a28' : '#8a6448'); planta1(k, x, 77, p.fase, clase); k.r(x - 15, 103, 30, 4, '#2b1f28'); k.r(x - 14, 104, 28 * this.agua[i], 2, '#6fb9d8'); });
        const d = this.dedo || { x: 40, y: 22 }, x = d.x, y = Math.min(d.y, 46) - 6;
        k.p([[x - 3, y], [x + 21, y], [x + 18, y + 18], [x, y + 18]], '#5f86b8'); k.r(x - 3, y, 24, 3, '#8fb0d8'); k.l(x, y + 12, x - 13, y + 3, '#5f86b8', 4); k.e(x - 14, y + 3, 5, 3, '#8fb0d8'); k.l(x + 20, y + 3, x + 27, y + 8, '#46689a', 3); k.l(x + 27, y + 8, x + 19, y + 15, '#46689a', 3);
        if (this.dedo) for (let i = 0; i < 7; i++) { const c = (this.t * 60 + i * 9) % 40; k.r(x - 18 + i * 1.6 + c * -.05, y + 7 + c, 1, 4, '#8fd0e4'); }
      };
    }
  }
};
