// Une las piezas: pinta la casa y a los Pets, atiende los dedos, las tareas y el rato de concentracion.
'use strict';
const $ = id => document.getElementById(id);
const CW = 220, CH = 170, AX = 110, AY = 160;            // celda del atlas y punto de apoyo
const g = new Cerebro(), cvG = $('gato'), ctx = cvG.getContext('2d');
let atlas = new Image();                                 // el dibujo del Pet principal
let manada = [g], elegido = 0;                           // todos los que viven en casa; elegido = a quien miran los medidores
let W = 0, H = 0, dpr = 1, P = null, ultimoCuarto = '', cosas = [], esperandoMini = null;
// iPhone y iPad: toda la resolucion de la pantalla. En Android, algo menos si el telefono es modesto
const APPLE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let NITIDEZ = APPLE ? 3 : /Android/.test(navigator.userAgent) ? ((navigator.deviceMemory || 4) >= 8 ? 2.5 : 2) : 3;
const poco = matchMedia('(prefers-reduced-motion: reduce)');
const guardado = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const horaAhora = () => {                                // ?hora=22 sirve para probar otra hora
  const p = new URLSearchParams(location.search).get('hora'), d = new Date();
  return p !== null ? Math.min(23.99, Math.max(0, +p || 0)) : d.getHours() + d.getMinutes() / 60;
};
const crear = (tag, clase, ...hijos) => { const e = document.createElement(tag); if (clase) e.className = clase; if (tag === 'button') e.type = 'button'; e.append(...hijos); return e; };
const quien = () => manada[elegido] || g;

// ---- La estancia ----
function montar() {
  const w = $('casa').clientWidth, h = $('casa').clientHeight;
  if (!w || !h) return;
  const W0 = W, H0 = H;
  W = w; H = h; dpr = Math.min(NITIDEZ, window.devicePixelRatio || 1);
  cvG.width = Math.round(W * dpr); cvG.height = Math.round(H * dpr);
  const s = Math.max(0.55, Math.min(1.05, Math.min(W / 390, H / 720) * 0.85)), u = 3 * s;
  P = planta(Math.ceil(W / u), Math.ceil(H / u), Math.ceil($('arriba').getBoundingClientRect().bottom / u) + 3, Math.ceil((H - $('abajo').getBoundingClientRect().top) / u));
  P.ex = W / P.w; P.ey = H / P.h; Fino.n = Math.max(1.5, P.ex * dpr);
  for (const b of manada) {
    b.s = s;
    if (W0 && !b.enAire) { b.x *= W / W0; if (b.est === 'mover' || b.est === 'usar') { b.sitio = null; b.cambiar('sentado'); } }   // giro del telefono: recoloca
  }
  if (W0) { g.ov.x *= W / W0; g.ov.piso = undefined; g.ov.y = H; }
  ultimoCuarto = '';
  colocarCosas(); cuarto(); suelos(!!W0 && H0 !== H);
  for (const id of ['menu', 'dice']) if (!$(id).hidden) colocar($(id));   // si se gira con el menu abierto, el menu tambien se recoloca
}
/** Da a cada Pet su suelo y los muebles a los que puede saltar. */
function suelos(ajustar) {
  const nada = ENTORNOS[Juego.entorno].nada, y0 = (nada ? P.arriba + 50 : P.y0 + 3) * P.ey, y1 = P.y1 * P.ey, piso0 = (P.y0 + 3) * P.ey;
  manada.forEach((b, i) => {
    const y = b.plats[0]?.y; b.nada = !!nada; b.manada = manada; b.calma = poco.matches;
    const suelo = { id: 0, x0: 0, x1: W, y0, y1, piso0, y: lim(ajustar || !y ? y0 + (y1 - y0) * (.75 - i * .25) : y, y0, y1) };
    b.plats = [suelo, ...P.muebles.map(m => ({ id: m.id, x0: m.x0 * P.ex, x1: m.x1 * P.ex, y: m.y * P.ey }))];
    if (b.apoyo && !b.plats.some(p => p.id === b.apoyo)) b.apoyo = 0;
    if (!b.enAire) { const a = b.plats.find(p => p.id === b.apoyo) || suelo; b.apoyo = a.id; b.y = a.y; b.x = lim(b.x, a.x0 + 31 * b.s, a.x1 - 31 * b.s); }
    const c = i ? null : cosas.find(q => USOS[q.t]?.a === 'dormir'), si = c && sitioDe(c, b);
    b.camaX = si ? si.x : W * [.5, .3, .72][i]; b.camaY = si ? si.y : y0 + (y1 - y0) * [.6, .95, .8][i]; b.camaAlza = si ? si.alza : 0;
    if (b.est === 'dormir' && !b.cola.length) { b.x = b.camaX; if (b.apoyo === 0) b.y = suelo.y = lim(b.camaY, y0, y1); }
  });
}
function opDe(t) {                                       // como se ve ahora cada cosa
  const v = Juego.v, n = v.cuenco.comida;
  switch (t) {
    case 'cuenco': case 'algas': case 'hierba': case 'heno': return n;
    case 'bebedero': return v.cuenco.agua;
    case 'frutal': return { n, clase: Juego.entorno === 'sabana' ? 'acacia' : '' };
    case 'cama': return { color: DECO.cama.cosas[v.deco.cama][2], revuelta: Juego.toca('cama') };
    case 'sillon': return DECO.sillon.cosas[v.deco.sillon][2];
    case 'nido': return { paja: Juego.entorno === 'granja' };
    case 'huerto': return { clase: ENTORNOS[Juego.entorno].nada ? 'coral' : '', fases: Juego.plantas().map(p => p.fase) };
    default: return undefined;
  }
}
function colocarCosas() {
  const fondo = P.y1 - P.y0;
  const poner = (t, x, y, clave) => { const o = OBJ[t], fx = lim(P.x0 + P.an * x, P.x0 + o.w / 2 + 2, P.x0 + P.an - o.w / 2 - 2), fy = Math.round(P.y0 + fondo * y); return { t, clave, w: o.w, h: o.h, x: Math.round(fx), y: fy }; };
  cosas = Juego.sala.cosas.map((c, i) => poner(c.t, c.x, c.y, 'c' + i));
  Juego.adornosDe().forEach((a, i) => { if (a) cosas.push(poner('adorno:' + a, i ? .97 : .03, i ? .5 : .36, 'a' + i)); });
  if (!ENTORNOS[Juego.entorno].nada && Juego.toca('barrer')) [[.36, .32], [.62, .86], [.93, .78], [.08, .92]].forEach(([x, y], i) => cosas.push({ t: 'pelusa', clave: 'p' + i, w: 11, h: 7, x: Math.round(P.x0 + P.an * x), y: Math.round(P.y0 + fondo * y) }));
  cosas.sort((a, b) => a.y - b.y);
  $('cosas').replaceChildren(...cosas.filter(c => nombreDe(c)).map(c => { const b = crear('button'); b.setAttribute('aria-label', nombreDe(c)); b.onclick = () => tocarCosa(c); b.style.cssText = `left:${(c.x - c.w / 2) * P.ex}px;top:${(c.y - c.h) * P.ey}px;width:${c.w * P.ex}px;height:${c.h * P.ey}px`; return b; }));
}
function nombreDe(c) { if (c.t === 'pelusa') return BAJO_TECHO.includes(Juego.sala.fondo) ? tr('casa.pelusas') : tr('casa.hojas'); const u = USOS[c.t]; return u ? u.v || (u.mini ? FAENAS[u.mini].nombre : '') : ''; }
const enUso = () => new Set(manada.filter(b => b.est === 'usar' && ['pelota', 'columpio'].includes(b.sitio?.accion)).map(b => b.sitio.clave));
function imagen(c) { return Sprites.dar(c.t, opDe(c.t), g.oscuro || 0); }
function cuarto() {                                      // lo que no se mueve: solo se repinta si cambia algo
  if (!P) return;
  const h = horaAhora(), usadas = enUso(), clave = [Math.floor(h * 12), Juego.entorno, Juego.sala.id, JSON.stringify(Juego.v.deco), cosas.map(c => c.clave + JSON.stringify(opDe(c.t) ?? '')).join(), [...usadas].join(), W, H].join('|');
  if (clave === ultimoCuarto) return;
  ultimoCuarto = clave;
  const cv = $('cuarto'), r = pintarEstancia(cv, P, h, Juego.sala, Juego.v.deco), k = plumaFina(cv.getContext('2d'), true), mismos = P.muebles?.length;
  g.oscuro = r.noche; g.noche = h >= 23 || h < 7; for (const b of manada) b.noche = g.noche;
  const n = Math.round(r.noche * 4); if (Dibujos.noche !== n) { Dibujos.noche = n; Dibujos.olvidar(); }
  P.muebles = r.muebles;
  for (const c of cosas) {
    if (c.t === 'pelusa' && !BAJO_TECHO.includes(Juego.sala.fondo)) { const q = t => mezcla(t, '#1c2447', r.noche * .5); k.e(c.x - 3, c.y - 2, 4, 2, q('#8a4f2a')); k.e(c.x + 3, c.y - 4, 4, 2, q('#d98b3a')); k.r(c.x - 1, c.y - 2, 7, 1, q('#8a4f2a')); k.r(c.x + 1, c.y - 1, 3, 1, q('#e9b04a')); continue; }
    if (c.t === 'pelusa') { pelusa(k.g, c.x, c.y, mezcla('#a39a94', '#1c2447', r.noche * .5)); continue; }
    if (!['charca', 'barro', 'huerto'].includes(c.t)) { sombraBlanda(k.g, c.x + 2, c.y - .5, c.w * .66, Math.min(8, 3 + c.w * .07), .5); sombraBlanda(k.g, c.x, c.y - .5, c.w * .52, 2.2, .5); }
    if (!usadas.has(c.clave)) { const i = imagen(c); k.g.drawImage(i, c.x - c.w / 2 - MAR, c.y - c.h - MAR, i.aw, i.al); }
    const luz = OBJ[c.t].luz || (c.t === 'libreria' ? [24, 28] : null);
    if (luz && r.noche > .4) brillo(k.g, c.x - c.w / 2 + luz[0], c.y - c.h + luz[1], 38, .5 * r.noche);
  }
  if (r.muebles.length !== mismos) suelos();
  document.querySelector('meta[name=theme-color]').content = mezcla({ agua: '#8fd6e4', casa: DECO.papel.cosas[Juego.v.deco.papel][2] }[Juego.entorno] || '#9ccfe4', '#1c2447', r.noche * .66);
}
function cambiarSala(i, sentido) {
  if (i === Juego.iSala) return;
  const lado = sentido || (i > Juego.iSala ? 1 : -1);
  cerrarMenu(); Juego.irSala(i); ultimoCuarto = ''; colocarCosas(); cuarto(); suelos(true); pintarSalas();
  if (!poco.matches) { $('casa').classList.remove('entra'); void $('casa').offsetWidth; $('casa').classList.add('entra'); }
  manada.forEach((b, j) => {                             // entran por el lado de la puerta
    b.sitio = null; b.apoyo = 0; b.parts = []; b.cola = []; b.alza = 0; b.plan = null;
    if (foco()) { b.yaDormido(); return; }
    b.postura = 1; b.est = 'sentado'; b.x = lado > 0 ? 40 * b.s + j * 30 : W - 40 * b.s - j * 30; b.y = b.suelo.y;
    b.irA(W * [.5, .28, .74][j], true, null, b.suelo.y);
  });
  g.ov.x = W * .42; g.ov.piso = undefined; g.ov.y = P.y1 * P.ey; g.ov.vx = 0;
}
function pintarSalas() {
  $('salas').replaceChildren(...Juego.salas.map((s, i) => { const b = crear('button', '', icono(s.icono, 24)); b.setAttribute('aria-label', s.nombre); b.title = s.nombre; b.setAttribute('aria-pressed', i === Juego.iSala); b.onclick = () => { cambiarSala(i); $('salas').children[i].focus(); decir(s.nombre, 1.4); }; return b; }));
}

// ---- Dibujo de los Pets ----
const fotogramas = [];                                   // para comprobar que va fluido
function poner(b, f, k, d, ex, ey, alfa) {
  if (alfa <= .01) return;
  const c = Dibujos.fina(b.id, b.est === 'usar' && ['banar', 'lavarse'].includes(b.sitio.accion) ? [] : Juego.puesta(b.id), f, k); if (!c) return;   // para bañarse se quita la ropa
  ctx.save(); ctx.translate(b.x + b.vaiven, b.y - b.alza * P.ey + b.flota); ctx.scale(d * ex * b.s, ey * b.s); ctx.globalAlpha = Math.min(1, alfa); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, -AX, -AY - CAB, 220, 220); ctx.restore();
}
const pix = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x * P.ex), Math.round(y * P.ey), Math.ceil(w * P.ex), Math.ceil(h * P.ey)); };
function sobre(c, parte) {                               // vuelve a pintar un mueble (o su parte de delante) por encima del Pet
  if (c.t === 'pelusa') return;
  const i = imagen(c), alto = parte ? parte + MAR : i.al, y = i.al - alto, e = i.height / i.al;
  ctx.drawImage(i, 0, y * e, i.width, alto * e, (c.x - c.w / 2 - MAR) * P.ex, (c.y - c.h - MAR + y) * P.ey, i.aw * P.ex, alto * P.ey);
}
function pintarOvillo() {
  if (manada.some(b => b.fila === JUEGA)) return;        // en los fotogramas de juego el ovillo ya viene dibujado
  const o = g.ov, s = g.s, h = Dibujos.hojas[g.id]?.img; if (!h?.naturalWidth) return;
  ctx.fillStyle = 'rgba(28,20,36,.2)'; ctx.beginPath(); ctx.ellipse(o.x, o.piso ?? o.y, 15 * s, 4 * s, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(o.x, o.y - 13 * s); ctx.rotate(o.giro); ctx.scale(s, s); ctx.drawImage(Dibujos.ovillo(h), -20, -19, 40, 40); ctx.restore();
}
function pintarPet(b) {
  b.flota = b.nada && !b.enAire && !poco.matches ? Math.sin(b.t * 1.7) * 5 * b.s : 0;
  const q = b.est === 'usar' ? b.sitio : b.est === 'dormir' ? cosas.find(c => USOS[c.t]?.a === 'dormir') : null, suya = q && cosas.find(c => c.clave === q.clave), fx = b.x / P.ex, fy = b.y / P.ey - b.alza;
  if (!b.nada && !b.enAire && b.alza < 1) sombraBlanda(ctx, b.x, b.y, 66 * b.s, 12 * b.s, .42);
  const u = b.est === 'usar' ? b.sitio.accion : '', t = b.te;
  if (u === 'columpio' && suya) { const i = imagen(suya); ctx.save(); const x = suya.x * P.ex, y = (suya.y - suya.h - MAR) * P.ey, h = i.al * P.ey; ctx.transform(1, 0, b.vaiven / (h * .8), 1, -b.vaiven / (h * .8) * y, 0); ctx.drawImage(i, x - i.aw / 2 * P.ex, y, i.aw * P.ex, h); ctx.restore(); }
  const nueva = Math.min(1, b.fundido * 2), vieja = b.fundido >= 1 ? 0 : Math.min(1, 2 - b.fundido * 2);
  poner(b, b.filaPrev, b.colPrev, b.dirPrev, b.sx, b.sy, vieja); poner(b, b.fila, b.col, b.dir, b.sx, b.sy, nueva);
  if (u === 'leer') { const x = fx + b.dir * 5 - 9, y = fy - 17; pix(x - 1, y - 1, 20, 12, '#2b1f28'); pix(x, y, 18, 10, GRA); pix(x + 1, y - 1, 8, 9, '#fffaf0'); pix(x + 9, y - 1, 8, 9, '#f1e6cc'); pix(x + 8.5, y - 1, 1, 9, '#c9b9a0'); const v = t % 2.4; if (v < .35) pix(x + 9 - v * 20, y - 2, 6, 9, '#fffaf0'); }
  if (u === 'ordenador' && suya) { const x = suya.x - suya.w / 2 + 15, y = suya.y - suya.h + 2, i = Math.floor(t * 5); pix(x, y, 24, 15, '#25405a'); for (let j = 0; j < 4; j++) pix(x + 2 + (i * 5 + j * 7) % 18, y + 2 + j * 3, 4, 2, ['#f0c566', '#e8596a', '#8fd08f', '#6db7e0'][j]); pix(x + 3 + Math.abs((t * 8) % 28 - 14), y + 12, 5, 2, '#ffffff'); }
  if (u === 'pelota' && suya) { const v = Math.abs(Math.sin(t * .9 * Math.PI)), i = imagen(suya); ctx.save(); ctx.translate((fx + b.dir * 27) * P.ex, (b.y / P.ey - 9 - v * 34) * P.ey); ctx.rotate(t * 3); ctx.drawImage(i, -i.aw / 2 * P.ex, -i.al / 2 * P.ey, i.aw * P.ex, i.al * P.ey); ctx.restore(); }
  if (suya && Math.abs(suya.x - fx) < suya.w * .7) { const f = OBJ[suya.t].frente; if (f && b.alza > 1.5) sobre(suya, f); }
  for (const c of cosas) if (c !== suya && c.t !== 'pelusa' && c.y > b.y / P.ey + 1 && c.y - c.h < fy && Math.abs(c.x - fx) < c.w / 2 + 26) sobre(c);
}
const PART = { 2: '#a56a3e', 3: '#8fd0e4', 6: '#ffe08a', 7: '#7a5236' };
function pintarParticulas(b) {
  const s = b.s, h = Dibujos.hojas[b.id]?.img;
  for (const p of b.parts) {
    const u = p.vida / p.dura, x = b.x + p.x * s, y = b.y + p.y * s; ctx.globalAlpha = Math.min(1, u * 8) * Math.min(1, (1 - u) * 2.5);
    if (p.tipo < 2) { const k = (p.tipo === 0 ? p.tam * .75 : .55 + u * .55) * s; if (h) ctx.drawImage(h, (p.tipo === 0 ? 3 : 4) * CW, 7 * CH, 27, 27, x - 13 * k, y - 13 * k, 27 * k, 27 * k); }
    else if (p.tipo === 4) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 7 * p.tam * s, 0, 7); ctx.fill(); ctx.fillStyle = '#c4e8f4'; ctx.beginPath(); ctx.arc(x + 1.5 * s, y + 1.5 * s, 5 * p.tam * s, 0, 7); ctx.fill(); }
    else if (p.tipo === 5) { ctx.fillStyle = '#fff8e4'; const q = 3 * s; ctx.fillRect(x, y, q, q * 5); ctx.fillRect(x, y, q * 3, q); ctx.fillRect(x - q, y + q * 4, q * 2, q * 1.6); }
    else { ctx.fillStyle = PART[p.tipo]; const q = 5 * p.tam * s; ctx.fillRect(x, y, q, q); }
  }
  ctx.globalAlpha = 1;
}
function pintar() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  const orden = [...manada].sort((a, b) => a.y - b.y), pisoOv = g.ov.cogido ? 1e9 : g.ov.piso ?? 0; let puesto = false;
  for (const b of orden) { if (!puesto && b.y > pisoOv) { pintarOvillo(); puesto = true; } pintarPet(b); }
  if (!puesto) pintarOvillo();
  if (manada.length > 1 && !$('menu').hidden) { const b = quien(); ctx.fillStyle = '#fff8e4'; ctx.beginPath(); ctx.moveTo(b.x - 7, b.y - 150 * b.s); ctx.lineTo(b.x + 7, b.y - 150 * b.s); ctx.lineTo(b.x, b.y - 141 * b.s); ctx.fill(); }
  for (const b of manada) pintarParticulas(b);
}

// ---- Lo que dice y el menu de acciones ----
let tDice = 0, tMenu = 0, ancla = null;
function cerrarMenu() { $('menu').hidden = true; ancla = null; }
function decir(texto, seg = 4) { cerrarMenu(); $('dice').textContent = texto; $('dice').hidden = false; tDice = seg; colocar($('dice')); }
function colocar(el) {
  if (!P) return;
  const w = el.offsetWidth, h = el.offsetHeight, b = quien(), a = el.id === 'menu' && ancla ? { x: ancla.x * P.ex, y: ancla.y * P.ey, alto: ancla.h * P.ey } : { x: b.x, y: b.y - b.alza * P.ey, alto: (b.est === 'dormir' ? 85 : 150) * b.s };
  const techo = (P.arriba - 2) * P.ey, piso = P.y1 * P.ey, x = lim(a.x - w / 2, 10, W - w - 10);
  let y = a.y - a.alto - h - 8;
  if (y < techo) y = Math.min(Math.max(techo, a.y + 14 > piso - h ? techo : a.y + 14), Math.max(techo, piso - h));
  y = Math.max(techo, Math.min(y, Math.max(techo, piso - h)));                                      // al girar el telefono, el Pet puede estar aun cayendo
  el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}
function opciones(l, donde = null) {
  $('menu').replaceChildren(...l.map(([t, f]) => { const b = crear('button', '', t); b.onclick = f; return b; }));
  ancla = donde; $('menu').hidden = false; $('dice').hidden = true; tMenu = 7; colocar($('menu'));
}
const luego = f => () => { cerrarMenu(); f(); };
function abrirMenu() {
  const b = quien();
  if (!b.enAire && !['dormir', 'mimo', 'sentado'].includes(b.est)) b.cambiar('sentado');   // se para a escucharte
  const duraciones = () => opciones([...[15, 25, 50].map(m => [tr('menu.minutos', { n: m }), luego(() => empezarFoco(m))]), [tr('volver'), abrirMenu]]);
  opciones([
    [tr('nav.tareas'), luego(abrirTareas)],
    [tr('menu.jugar'), luego(() => { if (foco()) finFoco(false); b.pedirOvillo(); })],
    [tr('menu.comer'), luego(() => atender('comida'))],
    b.est === 'dormir' ? [tr('menu.despertar'), luego(() => { if (foco()) finFoco(false); else b.pedirDespertar(); })] : [tr('menu.dormir'), luego(() => atender('sueno'))],
    foco() ? [tr('menu.dejar'), luego(() => finFoco(false))] : [tr('menu.foco'), duraciones],
    [tr('menu.vestir'), luego(() => { Paneles.deQuien = b.id; abrir('ropa'); })]
  ]);
}

// ---- Usar las cosas ----
function sitioDe(c, b) {
  const u = USOS[c.t], x = c.x + (u.dx || 0), fuera = u.dx && (x < P.x0 * .5 + 20 || x < 20), dx = fuera ? -u.dx : u.dx || 0;
  return { clave: c.clave, t: c.t, accion: u.a, seg: u.seg, da: u.da, gasta: u.gasta, alza: u.alza || 0, dir: u.dx ? (dx < 0 ? 1 : -1) : 0, x: lim((c.x + dx) * P.ex, 32 * b.s, W - 32 * b.s), y: lim((c.y + (u.dy || 0)) * P.ey, b.suelo?.y0 ?? 0, b.suelo?.y1 ?? H) };
}
function usar(c, b = quien()) {
  if (b.enAire) return false;
  const s = sitioDe(c, b);
  if (s.gasta && Juego.v.cuenco[s.gasta] < 1) return false;
  if (s.accion === 'dormir') { if (b.est === 'dormir') return true; b.camaX = s.x; b.camaY = s.y; b.camaAlza = s.alza; b.pedirDormir(); } else b.pedirUsar(s);
  return true;
}
function abrirMini(faena) {
  cerrarMenu();
  Mini.abrir(faena, (f, ayudado) => { const n = Juego.premioFaena(f, ayudado); if (n) premio(n); Sonidos.efecto(n ? 'huella' : 'toque'); colocarCosas(); cuarto(); medir(); g.suelta(0); return n; });
}
function tocarCosa(c) {
  if (c.t === 'pelusa') { abrirMini('barrer'); return; }
  if (c.t.startsWith('adorno:')) { quien().llamar(c.x * P.ex, c.y * P.ey); return; }
  const u = USOS[c.t], b = quien(); if (!u) return;
  if (foco()) { decir(tr('casa.duermo'), 3); return; }
  if (u.panel) { b.llamar(c.x * P.ex, c.y * P.ey); abrir(u.panel); return; }
  if (c.t === 'huerto') { huerto(); return; }
  if (c.t === 'caja' && !Juego.toca('juguetes')) { decir(tr('casa.recogido'), 2.5); b.pedirOvillo(); return; }
  if (u.gasta && Juego.v.cuenco[u.gasta] < 1) { abrirMini(u.gasta === 'agua' ? 'agua' : 'cocinar'); return; }
  if (!u.v) { abrirMini(u.mini); return; }
  if (u.mini && Juego.toca(u.mini)) { opciones([[u.v, luego(() => usar(c))], [FAENAS[u.mini].nombre, luego(() => abrirMini(u.mini))]], c); return; }
  cerrarMenu(); usar(c);
}
function huerto() {
  const p = Juego.plantas(), flores = p.map((q, i) => (q.fase === 4 ? i : -1)).filter(i => i >= 0);
  if (flores.length) { const n = flores.reduce((s, i) => s + Juego.recoger(i), 0); premio(n); Sonidos.efecto('huella'); decir(tr('casa.flores', { n: flores.length }), 3.5); cuarto(); return; }
  if (p.some(q => Juego.sedienta(q))) { abrirMini('regar'); return; }
  const h = Math.max(1, Math.ceil(Math.min(...p.map(q => 4 - (Juego.ahora() - q.t) / 3600000)))); decir(tr('casa.sed', { n: h }), 4);
}
function atender(k) {                                    // desde un medidor o el menu: busca donde hacerlo, aqui o en otra estancia
  if (foco()) { decir(tr('casa.duermo'), 3); return; }
  const sirve = c => { const u = USOS[c.t]; return u && (k === 'sueno' ? u.a === 'dormir' : (u.da?.[k] || 0) >= 20); }, b = quien();
  let c = cosas.find(sirve);
  if (!c) { const i = Juego.salas.findIndex(s => s.cosas.some(sirve)); if (i < 0) { if (k === 'sueno') b.pedirDormir(); return; } cambiarSala(i); c = cosas.find(sirve); }
  const u = USOS[c.t];
  if (u.gasta && Juego.v.cuenco[u.gasta] < 1) { abrirMini(u.gasta === 'agua' ? 'agua' : 'cocinar'); return; }
  if (Juego.necDe(b.id)[k] > 96 && k !== 'sueno') { decir(tr('casa.lleno.' + k), 3); return; }
  usar(c, b);
}
function prepararPet(b) {
  b.alUsar = (s, terminado) => {
    const parte = Math.min(1, b.te / s.seg); if (parte < .3) return;
    if (s.gasta) { if (!Juego.gastar(s.gasta)) return; }
    Juego.cuidar(b.id, Object.fromEntries(Object.entries(s.da).map(([k, v]) => [k, v * parte]))); Juego.guardar();
    if (terminado) { b.suelta(0); if (s.accion === 'comer') Sonidos.efecto('comer'); if (s.accion === 'beber' || s.accion === 'banar') Sonidos.efecto('agua'); }
    medir(); cuarto();
  };
  b.alSuceder = (que, n) => { const o = Juego.necDe(b.id); if (que === 'duerme') { o.sueno = Math.min(100, o.sueno + n * 1.2); } else o.diversion = Math.min(100, o.diversion + (que === 'ovillo' ? 6 : 4)); if (que === 'amigos') o.alegria = Math.min(100, o.alegria + 2); };
  b.alDecidir = () => {                                  // por su cuenta: lo que mas necesita, o algo que le apetezca
    if (b.actual()?.id !== 0 || Math.random() > .42) return false;
    const n = Juego.necDe(b.id), k = Juego.masNecesita(b.id), libre = c => !manada.some(o => o !== b && o.sitio?.clave === c.clave);
    const l = cosas.filter(c => { const u = USOS[c.t]; return u?.a && u.a !== 'dormir' && libre(c) && (n[k] < 62 && k !== 'sueno' ? u.da[k] : u.da.diversion && n.diversion < 97) && !(u.gasta && Juego.v.cuenco[u.gasta] < 2); });
    return l.length ? usar(uno(l), b) : false;
  };
}

// ---- Medidores, huellas y la siguiente tarea ----
const NOTA = v => (v >= 58 ? '#4f9a5b' : v >= 36 ? '#f0b32b' : '#e8596a');
function montarMedidores() {
  $('medidores').replaceChildren(...NEC.map(k => { const b = crear('button', 'medidor', icono(k, 22), crear('i', 'barra', crear('i'))); b.dataset.k = k; b.onclick = () => { cerrarMenu(); atender(k); }; return b; }));
  for (const e of document.querySelectorAll('[data-ico]')) e.replaceChildren(icono(e.dataset.ico, 24));
}
let caraAhora = '';
function medir() {
  const b = quien(), n = Juego.necDe(b.id), a = Juego.animoTexto(b.id);
  for (const m of $('medidores').children) { const v = Math.round(n[m.dataset.k]), q = m.lastChild.firstChild; q.style.width = v + '%'; q.style.background = NOTA(v); m.setAttribute('aria-label', tr('casa.medidor', { que: NECESIDADES[m.dataset.k], v })); }
  $('medidores').setAttribute('aria-label', tr('casa.medidoresDe', { nombre: Juego.nombre(b.id) }));
  const total = Idioma.numero(Juego.v.huellas); if ($('n-huellas').textContent !== total) $('n-huellas').textContent = total;
  $('b-huellas').setAttribute('aria-label', tr('casa.abrirTienda', { n: Juego.v.huellas }));
  if (caraAhora !== a) { caraAhora = a; $('cara').replaceChildren(icono(a, 24)); }
  $('b-george').setAttribute('aria-label', tr('casa.cuidar.' + a, { nombre: Juego.nombre(b.id) }));
}
let colaPremio = 0;
function premio(n) {
  Nativo.vibrar('premio');
  const e = crear('span', '', '+' + n, icono('huella', 20)); $('premio').append(e); e.style.animationDelay = colaPremio * 120 + 'ms';
  colaPremio++; setTimeout(() => { e.remove(); colaPremio--; }, 1700); medir(); $('b-huellas').classList.remove('salta'); void $('b-huellas').offsetWidth; $('b-huellas').classList.add('salta');
}
function pintarSiguiente() {
  const p = Tareas.pendientes(), t = p[0], hoy = Tareas.paraHoy().length, caja = $('siguiente');
  if (!t) { const b = crear('button', 'apunta', icono('mas', 20), tr(Tareas.hechas().length ? 'sig.hecho' : 'sig.primera')); b.onclick = () => { abrirTareas(); $('i-titulo').focus(); }; caja.replaceChildren(b); return; }
  const marca = crear('button', 'marca', crear('i')), texto = crear('button', 'va', crear('b', '', t.title), crear('small', '', hoy ? tr('sig.hoy', { n: hoy }) : tr('sig.nada', { n: p.length })));
  marca.setAttribute('role', 'checkbox'); marca.setAttribute('aria-checked', 'false'); marca.setAttribute('aria-label', tr('sig.marcar', { tarea: t.title }));
  marca.onclick = () => { marca.setAttribute('aria-checked', 'true'); marcar(t); setTimeout(() => { pintarSiguiente(); $('siguiente').querySelector('button')?.focus({ preventScroll: true }); }, 350); }; texto.onclick = abrirTareas;
  caja.replaceChildren(marca, texto);
}

// ---- Concentrarse: el Pet duerme mientras trabajas ----
const foco = () => +guardado('george.foco') || 0;
function empezarFoco(min) { Nativo.foco(min); guardado('george.foco', Date.now() + min * 60000); for (const b of manada) b.foco = true; decir(tr('foco.empieza'), 3); for (const b of manada) b.pedirDormir(); }
function finFoco(completo) {
  Nativo.finFoco();
  guardado('george.foco', null); $('cuenta').hidden = true;
  for (const b of manada) { b.foco = false; b.pedirDespertar(); }
  if (completo) { festejar(); Sonidos.efecto('fiesta'); decir(tr('foco.fin'), 8); }
}
function mirarFoco() {
  const f = foco();
  if (!f) return;
  const q = Math.ceil((f - Date.now()) / 1000);
  if (q <= 0) { finFoco(true); return; }
  for (const b of manada) b.foco = true;
  $('cuenta').textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`;
  $('cuenta').hidden = false;
}
function festejar() {
  for (const b of manada) {
    for (let i = 0; i < (poco.matches ? 1 : 4); i++) setTimeout(() => b.suelta(0), i * 120);
    if (b.enAire || b.foco || b.est === 'dormir' || b.est === 'usar' || poco.matches) continue;
    b.brinco(b.x, 70 * b.s);
  }
}

// ---- Tareas ----
function abrir(cual) { cerrarMenu(); if (cual === 'ropa') Paneles.ropa(); if (cual === 'tienda') Paneles.tienda(); if (cual === 'ajustes') Ajustes.marcar(); const d = $('d-' + cual); if (!d.open) d.showModal(); d.scrollTop = 0; }
function abrirTareas() { listar(); if (!$('d-tareas').open) $('d-tareas').showModal(); }
function contar() {
  const n = Tareas.paraHoy().length;
  $('n-tareas').textContent = n; $('n-tareas').hidden = !n;
  $('b-tareas').setAttribute('aria-label', n ? tr('tareas.contador', { n }) : tr('nav.tareas'));
  pintarSiguiente();
  Nativo.contar();
  if (Juego.v?.numero) try { (n ? navigator.setAppBadge?.(n) : navigator.clearAppBadge?.())?.catch(() => {}); } catch { /* este movil no lo permite */ }
}
/** Cambia una tarea de pendiente a hecha o al reves. Al hacerla, da sus huellas (una sola vez). */
function marcar(t) {
  if (!Tareas.marcar(t.id)) { listar(); return; }
  const r = Juego.premioTarea(t, t.due_date ? Tareas.paraHoy().length : Tareas.pendientes().length);
  festejar(); if (r.huellas) premio(r.huellas); Sonidos.efecto(r.todo ? 'fiesta' : r.huellas ? 'huella' : 'toque');
  if (r.todo) decir(tr('tareas.todoHecho', { n: 25 }), 7); else if (t.due_date && !Tareas.paraHoy().length) decir(tr('tareas.hoyHecho'), 7);
  medir(); listar();
}
function fila(t) {
  const marca = crear('button', 'marca', crear('i')), texto = crear('div', 'texto', t.title), quitar = crear('button', 'quitar', tr('borrar'));
  marca.setAttribute('role', 'checkbox'); marca.setAttribute('aria-checked', !!t.completed_at); marca.setAttribute('aria-label', t.title);
  marca.onclick = () => marcar(t);
  if (!t.completed_at && (t.due_date || t.priority === 'high')) {
    const s = crear('small');
    if (t.priority === 'high') s.append(crear('b', '', tr('tareas.importante')), t.due_date ? ', ' + Tareas.fecha(t.due_date, true) : '');
    else s.append(Tareas.fecha(t.due_date));
    texto.append(s);
  }
  quitar.setAttribute('aria-label', tr('tareas.borrar', { tarea: t.title }));
  quitar.onclick = () => {
    const vuelve = Tareas.quitar(t.id), d = crear('button', '', tr('tareas.deshacer'));
    listar();
    d.onclick = () => { vuelve(); listar(); };
    $('lista').prepend(crear('p', 'vacia', tr('tareas.borrada') + ' ', d)); d.focus();
  };
  return crear('li', t.completed_at ? 'hecha' : '', marca, texto, quitar);
}
function listar() {
  const p = Tareas.pendientes(), h = Tareas.hechas(), L = $('lista'), abierto = !!L.querySelector('details')?.open;
  L.replaceChildren(p.length ? crear('ul', '', ...p.map(fila))
    : crear('p', 'vacia', tr(h.length ? 'tareas.fiesta' : 'tareas.vacia', { nombre: Ajustes.nombre })));
  if (h.length) { const d = crear('details', '', crear('summary', '', tr('tareas.hechas', { n: h.length })), crear('ul', '', ...h.map(fila))); d.open = abierto; L.append(d); }
  contar();
}
const cuando = () => new FormData($('f-tarea')).get('cuando');
$('f-tarea').onsubmit = e => {
  e.preventDefault();
  const t = $('i-titulo').value.trim(), c = cuando();
  if (!t) return;
  const d = c === 'hoy' ? Tareas.dia() : c === 'manana' ? Tareas.dia(1) : c === 'otra' ? $('i-fecha').value : '';
  if (c === 'otra' && !d) { $('i-fecha').focus(); return; }
  const bien = Tareas.crear(t, d, $('i-alta').checked);
  $('i-titulo').value = ''; $('i-alta').checked = false; listar();
  if (!bien) $('lista').prepend(crear('p', 'vacia', tr('tareas.noGuarda')));
};
$('f-cuando').onchange = () => { const otra = cuando() === 'otra'; $('i-fecha').hidden = !otra; if (otra && !$('i-fecha').value) $('i-fecha').value = Tareas.dia(2); };

// ---- Ayuda, widget y ventanas ----
async function copiar(b, texto) {                        // Safari exige pedir el portapapeles dentro del toque

  try {
    const blob = Promise.resolve(texto).then(t => new Blob([t], { type: 'text/plain' }));
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
    b.textContent = tr('copiado');
  } catch { b.textContent = tr('noCopiado'); }
  setTimeout(() => Idioma.pintar(), 2500);
}
const POSES_WIDGET = { sentado: [0, 0], guino: [0, 2], mira: [3, 1], dormido: [4, 3], tumbado: [4, 0], anda: [1, 2], agachado: [5, 0], juega: [6, 4] };
async function codigoWidget() {                          // el widget sale con el Pet de ahora, su nombre y su ropa
  let t = window.WIDGET || await (await fetch('widget.js')).text(); const id = Juego.quien, noche = Dibujos.noche;
  await Dibujos.pedir(id); Dibujos.noche = 0;
  const poses = Object.fromEntries(Object.entries(POSES_WIDGET).map(([k, [f, c]]) => { const v = lienzo(CW, CH); v.getContext('2d').drawImage(Dibujos.celda(id, Juego.puesta(id), f, c), 0, -CAB + 12, CW, CH + CAB); return [k, v.toDataURL('image/png').split(',')[1]]; }));
  Dibujos.noche = noche;
  t = t.replace(/^const POSES = .*$/m, () => 'const POSES = ' + JSON.stringify(poses) + ';').replace(/^const FRASES = .*$/m, () => 'const FRASES = {' + ['sentado', 'dormido', 'mira', 'juega', 'tumbado', 'anda', 'guino', 'agachado', 'noche'].map(k => `${k}: '${JSON.stringify(tr('wid.' + k, { nombre: Juego.nombre() })).slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'")}'`).join(', ') + '};');
  return t.replace('__DIRECCION__', location.protocol === 'https:' ? location.origin + location.pathname : '');
}
$('b-widget').onclick = e => copiar(e.currentTarget, codigoWidget());
$('b-copia').onclick = e => copiar(e.currentTarget, Tareas.texto() || tr('tareas.ninguna'));
$('b-tareas').onclick = () => { cerrarMenu(); abrirTareas(); };
$('b-george').onclick = () => { if ($('menu').hidden) abrirMenu(); else cerrarMenu(); };
$('b-ajustes').onclick = () => abrir('ajustes');
$('b-ropa').onclick = () => { Paneles.deQuien = quien().id; abrir('ropa'); };
$('b-tienda').onclick = $('b-huellas').onclick = () => abrir('tienda');
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('.cerrar').onclick = () => d.close();
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
}

// ---- Copia de seguridad ----
async function guardarCopia() {
  const nombre = `pets-${Juego.dia()}.json`, archivo = new File([Juego.exportar(Tareas.todas, Ajustes.v)], nombre, { type: 'application/json' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] })) { try { await navigator.share({ files: [archivo] }); Ajustes.avisar(tr('copia.guardada')); return; } catch (e) { if (e.name === 'AbortError') return; } }
  if (Nativo.casa) { Ajustes.avisar(await Nativo.guardar(nombre, await archivo.text()) ? tr('copia.guardada') : tr('copia.noGuardada')); return; }   // dentro de la app no hay descargas: el telefono pregunta donde
  const a = crear('a'); a.href = URL.createObjectURL(archivo); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); Ajustes.avisar(tr('copia.descargas'));
}
/** Recupera una copia. Las tareas se suman: nunca se pierde ninguna de las que ya habia. */
async function recuperarCopia(texto) {
  const c = Juego.leerCopia(texto);
  if (!c) { Ajustes.avisar(tr('copia.noEs')); return false; }
  const hay = new Set(Tareas.todas.map(t => t.id)), nuevas = c.tareas.filter(t => !hay.has(t.id) && hay.add(t.id));
  Tareas.todas.push(...nuevas); if (!Tareas.guardar()) { Tareas.todas.splice(-nuevas.length, nuevas.length); Ajustes.avisar(tr('copia.sinSitio')); return false; }
  const cobradas = Juego.v.cobradas, antes = Ajustes.v.quien;
  Ajustes.filtrar(c.ajustes); Ajustes.cambiar({}); Juego.quien = Ajustes.v.quien;
  Juego.v = c.juego; Juego.v.cobradas = [...new Set([...cobradas, ...c.juego.cobradas, ...Tareas.hechas().map(t => t.id)])]; Juego.ordenarCasa(); Juego.pasar(); Juego.guardar();
  if (!await poblar()) { Ajustes.cambiar({ quien: antes }); Juego.mudar(antes); await poblar(); }
  Sonidos.activo = Juego.v.sonido; listar(); Ajustes.marcar(); Ajustes.aplicar(); Ajustes.avisar(tr('copia.recuperada', { n: nuevas.length })); return true;
}
$('i-copia').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 5e6) { Ajustes.avisar(tr('copia.grande')); return; } await recuperarCopia(await f.text()); };

// ---- Quien vive en casa ----
function renovar(sitio) {                                // algo ha cambiado en ajustes, tienda o vestidor
  if (sitio) { ultimoCuarto = ''; elegido = 0; pintarSalas(); }
  colocarCosas(); cuarto(); suelos(); medir(); Ajustes.aplicar();
}
async function poblar() {                                // trae los dibujos y coloca a cada uno. false si falta el dibujo (sin conexion)
  const l = Juego.residentes();
  try { await Dibujos.pedir(l[0]); } catch { return false; }
  for (const id of l.slice(1)) try { await Dibujos.pedir(id); } catch { Juego.acompanar(id); }
  const quedan = Juego.residentes(), viejos = new Map(manada.slice(1).map(b => [b.id, b]));
  atlas = Dibujos.hojas[quedan[0]].img; g.id = quedan[0];
  manada = [g, ...quedan.slice(1).map(id => { let b = viejos.get(id); if (!b) { b = new Cerebro(); b.id = id; b.ov = g.ov; b.s = g.s; b.x = W * (.25 + Math.random() * .5); b.apoyo = 0; b.est = 'sentado'; b.postura = 0; b.limite = 3; prepararPet(b); } return b; })];
  elegido = Math.min(elegido, manada.length - 1); Dibujos.soltar(quedan); if (P) { ultimoCuarto = ''; colocarCosas(); suelos(true); cuarto(); pintarSalas(); medir(); }
  return true;
}
async function mudar(id) {
  if (id === Ajustes.v.quien) return true;
  try { await Dibujos.pedir(id); } catch { Ajustes.avisar(tr('pet.sinConexion', { nombre: Juego.nombre(id) })); return false; }
  Juego.mudar(id); Ajustes.cambiar({ quien: id, ...(id === 'luna' || id === 'george' ? { icono: id } : {}) }); elegido = 0;
  g.sitio = null; if (g.est === 'usar') g.cambiar('sentado');
  await poblar(); decir(tr('pet.hola', { nombre: Ajustes.nombre }), 3); Sonidos.voz(PETS[id].voz, true); return true;
}

// ---- Dedos ----
let dedo = null;
const sobrePet = (b, x, y) => Math.abs(x - b.x) < 62 * b.s && y < b.y - b.alza * P.ey + 12 * b.s && y > b.y - b.alza * P.ey - (b.est === 'dormir' ? 85 : 145) * b.s;
const petEn = (x, y) => [...manada].sort((a, b) => b.y - a.y).find(b => sobrePet(b, x, y));
const sobreOvillo = (x, y) => !manada.some(b => b.fila === JUEGA) && Math.hypot(x - g.ov.x, y - (g.ov.y - 13 * g.s)) < 30 * g.s + 6;
const cosaEn = (x, y) => { const fx = x / P.ex, fy = y / P.ey, m = c => Math.max(3, (44 / P.ex - c.w) / 2), n = c => Math.max(2, (44 / P.ey - c.h) / 2); return [...cosas].reverse().find(c => Math.abs(fx - c.x) < c.w / 2 + m(c) && fy < c.y + n(c) && fy > c.y - c.h - n(c) && nombreDe(c)); };
cvG.addEventListener('pointerdown', e => {
  if (dedo || !P) return;
  Sonidos.despertar();
  const x = e.clientX, y = e.clientY, b = petEn(x, y);
  if (!$('menu').hidden && !b) { cerrarMenu(); return; }
  try { cvG.setPointerCapture(e.pointerId); } catch { /* el dedo ya se ha levantado */ }
  for (const q of manada) q.tocado(x, y);
  dedo = { id: e.pointerId, x, y, xo: x, x0: x, y0: y, t: performance.now(), recorrido: 0, vx: 0, vy: 0, b, que: sobreOvillo(x, y) ? 'ovillo' : b ? 'pet' : 'casa' };
  if (dedo.que === 'ovillo') { g.ov.cogido = true; g.ov.vx = g.ov.vy = 0; if (!g.foco && quien().est !== 'dormir') quien().pedirOvillo(); }
  if (dedo.que === 'pet') dedo.espera = setTimeout(() => { if (dedo && dedo.recorrido < 12) { dedo.que = 'cogido'; cerrarMenu(); b.coger(); Sonidos.voz(PETS[b.id].voz); } }, 330);
});
cvG.addEventListener('pointermove', e => {
  if (!dedo || e.pointerId !== dedo.id) return;
  const x = e.clientX, y = e.clientY, ahora = performance.now(), dt = Math.max(4, ahora - (dedo.tm || dedo.t)) / 1000, d = Math.hypot(x - dedo.x, y - dedo.y);
  dedo.vx = dedo.vx * 0.6 + (x - dedo.x) / dt * 0.4; dedo.vy = dedo.vy * 0.6 + (y - dedo.y) / dt * 0.4;
  dedo.recorrido += d; dedo.x = x; dedo.y = y; dedo.tm = ahora;
  for (const q of manada) q.tocado(x, y);
  if (dedo.que === 'ovillo') {
    const f = g.suelo; g.ov.x = lim(x, 22 * g.s, W - 22 * g.s); g.ov.y = Math.min(f.y1, y + 13 * g.s); g.ov.piso = lim(g.ov.y, f.piso0, f.y1);
    g.ov.giro += (x - dedo.xo) / (15 * g.s); dedo.xo = x;
  } else if (dedo.que === 'pet' && sobrePet(dedo.b, x, y)) dedo.b.acariciar(d);
});
function soltar(e) {
  if (!dedo || e.pointerId !== dedo.id) return;
  const d = dedo, parado = performance.now() - (d.tm || d.t) > 90, dx = d.x - d.x0, dy = d.y - d.y0;
  dedo = null; clearTimeout(d.espera);
  if (d.que === 'ovillo') {
    g.ov.cogido = false;
    if (!parado) { g.ov.vx = lim(d.vx, -1500, 1500); g.ov.vy = lim(d.vy, -1700, 1700); }
    for (const b of manada) if (b.est === 'ovillo') b.limite = b.te + 14;
  } else if (d.que === 'cogido') d.b.soltar();
  else if (e.type === 'pointercancel') return;
  else if (d.que === 'casa' && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) { const n = Juego.salas.length, s = dx < 0 ? 1 : -1; cambiarSala((Juego.iSala + s + n) % n, s); decir(Juego.sala.nombre, 1.4); }
  else if (d.recorrido > 14) return;
  else if (d.que === 'casa') { const c = cosaEn(d.x, d.y); if (c) { Sonidos.efecto('toque'); tocarCosa(c); } else if (!foco()) quien().llamar(d.x, d.y); }
  else if (!$('menu').hidden && d.b === quien()) cerrarMenu();
  else if (!d.b.enAire) { const i = manada.indexOf(d.b); if (i >= 0) elegido = i; medir(); d.b.mimar(); Sonidos.voz(PETS[d.b.id].voz); if (d.b.est === 'mimo') { Juego.necDe(d.b.id).alegria = Math.min(100, Juego.necDe(d.b.id).alegria + 1); abrirMenu(); } }
}
cvG.addEventListener('pointerup', soltar);
cvG.addEventListener('pointercancel', soltar);
document.addEventListener('pointerdown', () => Sonidos.despertar(), { capture: true, passive: true });

// ---- Bucle ----
let ant = 0, seg = 0, reloj = 0, vuelta = 0, lentos = 0;
function paso(t) {
  vuelta = requestAnimationFrame(paso);
  const tapado = !!document.querySelector('dialog[open]');
  if (tapado && t - ant < 90) return;                    // con una ventana delante, la casa va mas despacio
  const dt = Math.max(0, Math.min(0.2, (t - ant) / 1000 || 0)), ini = performance.now();
  ant = t;
  for (let r = dt; r > 0; r -= 0.034) { for (const b of manada) b.tick(Math.min(r, 0.034)); Amigos.tick(manada, Math.min(r, .034)); }
  if (!$('menu').hidden) { const b = quien(); tMenu -= dt; if (b.est === 'sentado' || b.est === 'mimo') b.te = Math.min(b.te, b.limite - 0.3); if (tMenu < 0 && !$('menu').contains(document.activeElement)) cerrarMenu(); else colocar($('menu')); }
  if (!$('dice').hidden) { tDice -= dt; if (tDice < 0) $('dice').hidden = true; else colocar($('dice')); }
  if ((seg += dt) > 0.25) { seg = 0; mirarFoco(); cuarto(); medir(); }
  if ((reloj += dt) > 20) { reloj = 0; Juego.pasar(); Juego.guardar(); }
  pintar();
  if (dt > .045 && !tapado) { if (++lentos > 90 && NITIDEZ > 1.5) { lentos = 0; NITIDEZ = NITIDEZ > 2 ? 2 : 1.5; montar(); } } else if (lentos > 0) lentos -= .5;   // si va a tirones, dibuja con menos puntos
  fotogramas.push(performance.now() - ini); if (fotogramas.length > 240) fotogramas.shift();
}
function arrancarBucle() { cancelAnimationFrame(vuelta); vuelta = requestAnimationFrame(t => { ant = t; paso(t); }); }
function saludar() {
  const n = Tareas.paraHoy().length;
  if (foco()) return;
  if (Tour.toca()) { Tour.abrir(); return; }
  if (!guardado('george.visto')) { guardado('george.visto', '1'); decir(tr('pet.holaToca', { nombre: Ajustes.nombre }), 9); }
  else if (Juego.v.saludo && n) decir(tr('pet.quedan', { n }), 6);
  else if (Juego.animoTexto() === 'mustio') decir(tr('pet.quebien'), 5);
}
/** Para un widget o la Dynamic Island: Juego.resumen con las tareas de ahora. */
const resumen = () => Juego.resumen(Tareas.todas);

async function empezar() {
  const tope = (e, ms) => Promise.race([e, new Promise(r => setTimeout(r, ms))]);
  const ropa = new Promise(r => { hojaRopa.onload = hojaRopa.onerror = r; hojaRopa.src = window.ROPA || 'pets/ropa.webp'; });   // a la vez que el Pet, para no esperar dos veces
  if (!await poblar() && Ajustes.v.quien !== 'george') { Juego.mudar('george'); await poblar(); }   // si no se puede traer su dibujo, por hoy abre George
  await tope(ropa, 1500); ropa.then(() => Dibujos.olvidar());
  montar(); pintarSalas(); medir();
  g.ov.x = W * 0.42; g.ov.y = g.ov.piso = g.suelo.y1;
  manada.forEach((b, i) => {
    if (g.noche || foco()) b.yaDormido();
    else if (i || b.nada) { b.apoyo = 0; b.est = 'sentado'; b.postura = 0; b.limite = 2; b.x = W * [.5, .25, .78][i]; b.y = b.suelo.y; }
    else { b.x = W * .5; b.y = b.suelo.y - 200 * b.s; b.caer(0, 0); }
  });
  arrancarBucle(); setTimeout(saludar, 1600);
  new ResizeObserver(montar).observe($('casa')); new ResizeObserver(montar).observe($('abajo')); new ResizeObserver(montar).observe($('arriba'));
}
Tareas.cargar();                                         // antes que el dibujo: si no, una tarea rapida pisaria las guardadas
Ajustes.cargar();
const primeraVez = Juego.cargar(Ajustes.v.quien, Tareas.todas); Juego.guardar();
g.id = Juego.quien; prepararPet(g); montarMedidores(); Ajustes.aplicar(); contar();
Sonidos.activo = Juego.v.sonido;
Paneles.alCambiar = () => renovar();
$('b-tour').onclick = () => { $('d-ayuda').close(); Tour.abrir(); };
/** Al elegir otro idioma se vuelve a escribir todo en el momento. Lo escrito y lo abierto se queda como estaba. */
Idioma.alCambiar = () => {
  cerrarMenu(); $('dice').hidden = true; Ajustes.rehacer?.(); Ajustes.aplicar(); listar();
  if (P) { colocarCosas(); pintarSalas(); medir(); } Tour.repintar();
};
Fondos.alLlegar = () => { if (P) { ultimoCuarto = ''; cuarto(); } };
Ajustes.montar({
  mudar, renovar, crear: () => CrearPet.abrir(), ropa: () => { $('d-ajustes').close(); abrir('ropa'); }, tienda: () => { $('d-ajustes').close(); abrir('tienda'); },
  async companero(id) { try { if (!Juego.v.compania.includes(id)) await Dibujos.pedir(id); } catch { Ajustes.avisar(tr('pet.sinConexion', { nombre: Juego.nombre(id) })); return; } Juego.acompanar(id); await poblar(); },
  sonido() { Sonidos.activo = Juego.v.sonido; if (Sonidos.activo) { Sonidos.despertar(); Sonidos.voz(PETS[Juego.quien].voz, true); } },
  probarSonido() { if (!Juego.v.sonido) { Ajustes.avisar(tr('sonidos.apagados')); return; } Sonidos.despertar(); Sonidos.voz(PETS[Juego.quien].voz, true); },
  async numero(v) {
    if (v && !navigator.setAppBadge) { Ajustes.avisar(tr('aj.sinNumero')); return; }
    if (v && 'Notification' in window && Notification.permission === 'default') try { await Notification.requestPermission(); } catch { /* sin permiso, se intenta igual */ }
    Juego.v.numero = v; Juego.guardar(); if (v) contar(); else navigator.clearAppBadge?.().catch(() => {});
  },
  guardarCopia, abrirCopia: () => $('i-copia').click(),
  async reiniciar() { Juego.reiniciar(Tareas.todas); Sonidos.activo = true; await poblar(); renovar(true); },
  ayuda() { $('d-ajustes').close(); const s = $('s-instalar'); if (s) s.hidden = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; $('d-ayuda').showModal(); }
});
empezar();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(vuelta); if (P) { Juego.pasar(); Juego.guardar(); } return; }
  Juego.pasar(); contar();
  if (P) { colocarCosas(); medir(); arrancarBucle(); }
  if (dedo) { const d = dedo; dedo = null; clearTimeout(d.espera); g.ov.cogido = false; if (d.b?.est === 'cogido') d.b.soltar(); }
});
poco.addEventListener?.('change', () => { for (const b of manada) b.calma = poco.matches; });
navigator.storage?.persist?.().catch(() => {});
Nativo.empezar();
if (!Nativo.casa && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.george = g;
