// La casita: pinta a George, atiende los dedos, las tareas y el rato de concentracion.
'use strict';
const $ = id => document.getElementById(id);
const CW = 220, CH = 170, AX = 110, AY = 160;            // celda del atlas y punto de apoyo
const g = new Cerebro(), atlas = new Image(), cvG = $('gato'), ctx = cvG.getContext('2d');
let W = 0, H = 0, dpr = 1, ultimoCuarto = '', P = null;
const guardado = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return null; } };
const horaAhora = () => {                                // ?hora=22 sirve para probar otra hora
  const p = new URLSearchParams(location.search).get('hora'), d = new Date();
  return p !== null ? Math.min(23.99, Math.max(0, +p || 0)) : d.getHours() + d.getMinutes() / 60;
};

// ---- Casita ----
function montar() {
  const w = $('casa').clientWidth, h = $('casa').clientHeight;
  if (!w || !h) return;
  const W0 = W;
  W = w; H = h; dpr = Math.min(3, window.devicePixelRatio || 1);
  cvG.width = Math.round(W * dpr); cvG.height = Math.round(H * dpr);
  g.s = Math.max(0.55, Math.min(1.05, Math.min(W / 390, H / 720) * 0.85));
  const u = 3 * g.s, bajo = Math.ceil((H - document.querySelector('nav').getBoundingClientRect().top) / u);
  P = planta(Math.ceil(W / u), Math.ceil(H / u), bajo);
  const ex = W / P.w, ey = H / P.h, m = (id, x0, x1, y) => ({ id, x0: x0 * ex, x1: x1 * ex, y: y * ey });
  g.plats = [m(0, 0, P.w, P.fy), m(1, P.ventana.x0 - 4, P.ventana.x1 + 4, P.ventana.y1 + 1), m(2, P.balda.x0, P.balda.x1, P.balda.y + 1), m(3, P.arbol.x0, P.arbol.x1, P.arbol.y + 1)];
  g.camaX = P.cama * ex;
  if (W0 && !g.enAire) {                                 // giro del telefono: recoloca
    g.x *= W / W0; g.ov.x *= W / W0; g.ov.y = g.suelo.y;
    const p = g.plats.find(q => q.id === g.apoyo);
    if (p) { g.y = p.y; g.x = lim(g.x, p.x0 + 30 * g.s, p.x1 - 30 * g.s); }
    if (g.est === 'mover') g.cambiar('sentado');
    if (g.est === 'dormir') g.x = g.camaX;
  }
  ultimoCuarto = '';
  cuarto();
}
function cuarto() {
  const h = horaAhora(), clave = 'h' + Math.floor(h * 12);  // se repinta cada 5 minutos
  if (clave === ultimoCuarto) return;
  ultimoCuarto = clave;
  const n = pintarCasita($('cuarto'), P, h);
  g.noche = h >= 23 || h < 7;
  document.querySelector('meta[name=theme-color]').content = mezcla('#b9d6c4', '#1c2447', n * 0.66);
}

// ---- Dibujo del gato ----
function poner(f, k, x, y, ex, ey, ax, ay, alfa) {
  if (alfa <= 0.01) return;
  ctx.save();
  ctx.translate(x, y); ctx.scale(ex * g.s, ey * g.s); ctx.globalAlpha = Math.min(1, alfa);
  ctx.drawImage(atlas, k * CW, f * CH, CW, CH, -ax, -ay, CW, CH);
  ctx.restore();
}
function pintar() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const s = g.s, o = g.ov;
  if (g.fila !== JUEGA) {                                // en los fotogramas de juego el ovillo ya viene dibujado
    ctx.save(); ctx.translate(o.x, o.y - 13 * s); ctx.rotate(o.giro); ctx.scale(s, s);
    ctx.drawImage(atlas, 0, 7 * CH, 40, 40, -20, -19, 40, 40); ctx.restore();
  }
  const nueva = Math.min(1, g.fundido * 2), vieja = g.fundido >= 1 ? 0 : Math.min(1, 2 - g.fundido * 2);
  poner(g.filaPrev, g.colPrev, g.x, g.y, g.dirPrev * g.sx, g.sy, AX, AY, vieja);
  poner(g.fila, g.col, g.x, g.y, g.dir * g.sx, g.sy, AX, AY, nueva);
  for (const p of g.parts) {
    const u = p.vida / p.dura, k = p.tipo === 0 ? p.tam * 0.75 : 0.55 + u * 0.55;
    poner(7, p.tipo === 0 ? 3 : 4, g.x + p.x * s, g.y + p.y * s, k, k, 13, 13, Math.min(1, u * 8) * Math.min(1, (1 - u) * 2.5));
  }
}

// ---- Lo que dice y el menu de acciones ----
let tDice = 0, tMenu = 0;
function cerrarMenu() { $('menu').hidden = true; }
function decir(texto, seg = 4) { cerrarMenu(); $('dice').textContent = texto; $('dice').hidden = false; tDice = seg; }
function colocar(el) {
  const w = el.offsetWidth, h = el.offsetHeight, alto = (g.est === 'dormir' ? 85 : 150) * g.s;
  const x = lim(g.x - w / 2, 10, W - w - 10);
  let y = g.y - alto - h - 8;
  if (y < 50) y = Math.min(g.y + 14, H - h - 90);
  el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
}
function opciones(l) {
  $('menu').replaceChildren(...l.map(([t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; return b; }));
  $('menu').hidden = false; $('dice').hidden = true; tMenu = 7; colocar($('menu'));
}
function abrirMenu() {
  if (!g.enAire && !['dormir', 'mimo', 'sentado'].includes(g.est)) g.cambiar('sentado');   // se para a escucharte
  const y = f => () => { cerrarMenu(); f(); };
  const duraciones = () => opciones([...[15, 25, 50].map(m => [m + ' minutos', y(() => empezarFoco(m))]), ['Volver', abrirMenu]]);
  opciones([
    ['Tareas', y(abrirTareas)],
    ['Jugar', y(() => { if (foco()) finFoco(false); g.pedirOvillo(); })],
    foco() ? ['Dejar de concentrarme', y(() => finFoco(false))] : ['Concentrarme', duraciones],
    g.est === 'dormir' ? ['Despertar', y(() => { if (foco()) finFoco(false); else g.pedirDespertar(); })] : ['A dormir', y(() => g.pedirDormir())]
  ]);
}

// ---- Concentrarse: George duerme mientras trabajas ----
const foco = () => +guardado('george.foco') || 0;
function empezarFoco(min) { guardado('george.foco', Date.now() + min * 60000); g.foco = true; decir('Yo duermo y tú a lo tuyo.', 3); g.pedirDormir(); }
function finFoco(completo) {
  guardado('george.foco', null); g.foco = false; $('cuenta').hidden = true;
  g.pedirDespertar();
  if (completo) { festejar(); decir('¡Tiempo! Descansa un poco.', 8); }
}
function mirarFoco() {
  const f = foco();
  if (!f) return;
  const q = Math.ceil((f - Date.now()) / 1000);
  if (q <= 0) { finFoco(true); return; }
  g.foco = true;
  $('cuenta').textContent = `${Math.floor(q / 60)}:${String(q % 60).padStart(2, '0')}`;
  $('cuenta').hidden = false;
}
function festejar() {
  for (let i = 0; i < 4; i++) setTimeout(() => g.suelta(0), i * 120);
  if (g.enAire || g.foco || g.est === 'dormir') return;
  g.brinco(g.x, 70 * g.s);
}

// ---- Tareas ----
function abrirTareas() { listar(); $('d-tareas').showModal(); }
function contar() {
  const n = Tareas.paraHoy().length;
  $('n-tareas').textContent = n; $('n-tareas').hidden = !n;
  $('b-tareas').setAttribute('aria-label', n ? `Tareas, ${n} para hoy` : 'Tareas');
}
function crear(tag, clase, ...hijos) { const e = document.createElement(tag); if (clase) e.className = clase; if (tag === 'button') e.type = 'button'; e.append(...hijos); return e; }
function fila(t) {
  const marca = crear('button', 'marca', crear('i')), texto = crear('div', 'texto', t.title), quitar = crear('button', 'quitar', 'Borrar');
  marca.setAttribute('role', 'checkbox'); marca.setAttribute('aria-checked', !!t.completed_at); marca.setAttribute('aria-label', t.title);
  marca.onclick = () => {
    if (Tareas.marcar(t.id)) { festejar(); if (t.due_date && !Tareas.paraHoy().length) decir('¡Todo lo de hoy, hecho!', 7); }
    listar();
  };
  if (!t.completed_at && (t.due_date || t.priority === 'high')) {
    const s = crear('small');
    if (t.priority === 'high') s.append(crear('b', '', 'Importante'), t.due_date ? ', ' + Tareas.fecha(t.due_date).toLowerCase() : '');
    else s.append(Tareas.fecha(t.due_date));
    texto.append(s);
  }
  quitar.setAttribute('aria-label', 'Borrar ' + t.title);
  quitar.onclick = () => {
    const vuelve = Tareas.quitar(t.id), d = crear('button', '', 'Deshacer');
    listar();
    d.onclick = () => { vuelve(); listar(); };
    $('lista').prepend(crear('p', 'vacia', 'Tarea borrada. ', d)); d.focus();
  };
  return crear('li', t.completed_at ? 'hecha' : '', marca, texto, quitar);
}
function listar() {
  const p = Tareas.pendientes(), h = Tareas.hechas(), L = $('lista'), abierto = !!L.querySelector('details')?.open;
  L.replaceChildren(p.length ? crear('ul', '', ...p.map(fila))
    : crear('p', 'vacia', h.length ? 'No queda nada pendiente. ¡' + Ajustes.nombre + ' está de fiesta!' : 'Apunta lo primero que tengas que hacer. ' + Ajustes.nombre + ' lo celebra cuando lo terminas.'));
  if (h.length) { const d = crear('details', '', crear('summary', '', `Hechas (${h.length})`), crear('ul', '', ...h.map(fila))); d.open = abierto; L.append(d); }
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
  if (!bien) $('lista').prepend(crear('p', 'vacia', 'No se ha podido guardar en este dispositivo. Si navegas en privado, abre George en una ventana normal.'));
};
$('f-cuando').onchange = () => { const otra = cuando() === 'otra'; $('i-fecha').hidden = !otra; if (otra && !$('i-fecha').value) $('i-fecha').value = Tareas.dia(2); };

// ---- Ayuda, widget y ventanas ----
async function copiar(b, texto) {                        // Safari exige pedir el portapapeles dentro del toque
  const antes = b.dataset.t || (b.dataset.t = b.textContent);
  try {
    const blob = Promise.resolve(texto).then(t => new Blob([t], { type: 'text/plain' }));
    await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
    b.textContent = 'Copiado';
  } catch { b.textContent = 'No se ha podido copiar'; }
  setTimeout(() => { b.textContent = antes; }, 2500);
}
async function codigoWidget() {
  const t = window.WIDGET || await (await fetch('widget.js')).text();
  return t.replace('__DIRECCION__', location.protocol === 'https:' ? location.origin + location.pathname : '');
}
$('b-widget').onclick = e => copiar(e.currentTarget, codigoWidget());
$('b-copia').onclick = e => copiar(e.currentTarget, Tareas.texto() || 'No hay tareas pendientes.');
$('b-tareas').onclick = () => { cerrarMenu(); abrirTareas(); };
$('b-george').onclick = () => { if ($('menu').hidden) abrirMenu(); else cerrarMenu(); };
$('b-ajustes').onclick = () => { cerrarMenu(); $('d-ajustes').showModal(); };
$('b-ayuda').onclick = () => {
  cerrarMenu();
  $('s-instalar').hidden = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  $('d-ayuda').showModal();
};
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('.cerrar').onclick = () => d.close();
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
}

// ---- Dedos ----
let dedo = null;
const sobreGeorge = (x, y) => Math.abs(x - g.x) < 68 * g.s && y < g.y + 12 * g.s && y > g.y - (g.est === 'dormir' ? 85 : 145) * g.s;
const sobreOvillo = (x, y) => g.fila !== JUEGA && Math.hypot(x - g.ov.x, y - (g.ov.y - 13 * g.s)) < 34 * g.s;
cvG.addEventListener('pointerdown', e => {
  if (dedo) return;
  const x = e.clientX, y = e.clientY, enGeorge = sobreGeorge(x, y);
  if (!$('menu').hidden && !enGeorge) { cerrarMenu(); return; }
  try { cvG.setPointerCapture(e.pointerId); } catch { /* el dedo ya se ha levantado */ }
  g.tocado(x, y);
  dedo = { id: e.pointerId, x, y, xo: x, t: performance.now(), recorrido: 0, vx: 0, vy: 0, que: sobreOvillo(x, y) ? 'ovillo' : enGeorge ? 'george' : 'casa' };
  if (dedo.que === 'ovillo') { g.ov.cogido = true; g.ov.vx = g.ov.vy = 0; if (!g.foco && g.est !== 'dormir') g.pedirOvillo(); }
  if (dedo.que === 'george') dedo.espera = setTimeout(() => { if (dedo && dedo.recorrido < 12) { dedo.que = 'cogido'; cerrarMenu(); g.coger(); } }, 330);
});
cvG.addEventListener('pointermove', e => {
  if (!dedo || e.pointerId !== dedo.id) return;
  const x = e.clientX, y = e.clientY, ahora = performance.now(), dt = Math.max(4, ahora - (dedo.tm || dedo.t)) / 1000, d = Math.hypot(x - dedo.x, y - dedo.y);
  dedo.vx = dedo.vx * 0.6 + (x - dedo.x) / dt * 0.4; dedo.vy = dedo.vy * 0.6 + (y - dedo.y) / dt * 0.4;
  dedo.recorrido += d; dedo.x = x; dedo.y = y; dedo.tm = ahora;
  g.tocado(x, y);
  if (dedo.que === 'ovillo') {
    g.ov.x = lim(x, 22 * g.s, W - 22 * g.s); g.ov.y = Math.min(g.suelo.y, y + 13 * g.s);
    g.ov.giro += (x - dedo.xo) / (15 * g.s); dedo.xo = x;
  } else if (dedo.que === 'george' && sobreGeorge(x, y)) g.acariciar(d);
});
function soltar(e) {
  if (!dedo || e.pointerId !== dedo.id) return;
  const d = dedo, parado = performance.now() - (d.tm || d.t) > 90;
  dedo = null; clearTimeout(d.espera);
  if (d.que === 'ovillo') {
    g.ov.cogido = false;
    if (!parado) { g.ov.vx = lim(d.vx, -1500, 1500); g.ov.vy = lim(d.vy, -1700, 1700); }
    if (g.est === 'ovillo') g.limite = g.te + 14;
  } else if (d.que === 'cogido') g.soltar();
  else if (e.type === 'pointercancel' || d.recorrido > 14) return;
  else if (d.que === 'casa') { if (!g.foco) g.llamar(d.x, d.y); }
  else if (!$('menu').hidden) cerrarMenu();
  else if (!g.enAire) { g.mimar(); if (g.est === 'mimo') abrirMenu(); }
}
cvG.addEventListener('pointerup', soltar);
cvG.addEventListener('pointercancel', soltar);

// ---- Bucle ----
let ant = 0, seg = 0;
function paso(t) {
  requestAnimationFrame(paso);
  const dt = Math.max(0, Math.min(0.2, (t - ant) / 1000 || 0));
  ant = t;
  for (let r = dt; r > 0; r -= 0.034) g.tick(Math.min(r, 0.034));
  if (!$('menu').hidden) { tMenu -= dt; if (g.est === 'sentado' || g.est === 'mimo') g.te = Math.min(g.te, g.limite - 0.3); if (tMenu < 0 && !$('menu').contains(document.activeElement)) cerrarMenu(); else colocar($('menu')); }
  if (!$('dice').hidden) { tDice -= dt; if (tDice < 0) $('dice').hidden = true; else colocar($('dice')); }
  if ((seg += dt) > 0.25) { seg = 0; mirarFoco(); cuarto(); }
  pintar();
}
function saludar() {
  const n = Tareas.paraHoy().length;
  if (foco()) return;
  if (!guardado('george.visto')) { guardado('george.visto', '1'); decir(`Hola, soy ${Ajustes.nombre}. Tócame y verás qué sé hacer.`, 9); }
  else if (n) decir(n === 1 ? 'Te queda una cosa para hoy.' : `Te quedan ${n} cosas para hoy.`, 6);
}
let empezado = false;
const hoja = () => Ajustes.v.quien === 'luna' ? window.ATLAS_LUNA || 'luna.webp' : window.ATLAS || 'atlas.webp';
atlas.onload = () => {
  if (empezado) { decir(`Hola, soy ${Ajustes.nombre}.`, 3); return; }
  empezado = true;
  montar();
  g.ov.x = W * 0.62; g.ov.y = g.suelo.y;
  if (g.noche || foco()) g.yaDormido();
  else { g.x = W * 0.68; g.y = g.plats[1].y - 90 * g.s; g.caer(0, 0); }
  requestAnimationFrame(t => { ant = t; paso(t); });
  setTimeout(saludar, 1600);
  new ResizeObserver(montar).observe($('casa'));
};
Tareas.cargar(); contar();                               // antes que el dibujo: si no, una tarea rapida pisaria las guardadas
Ajustes.cargar();
Ajustes.montar(() => { atlas.src = hoja(); });
atlas.src = hoja();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  contar();
  if (dedo) { dedo = null; g.ov.cogido = false; if (g.est === 'cogido') g.soltar(); }
});
navigator.storage?.persist?.().catch(() => {});
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.george = g;
