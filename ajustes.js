// Ajustes de la app: quien vive en la casa, aspecto, sonidos, avisos, icono y copia de seguridad.
'use strict';
const Ajustes = {
  TEMAS: {
    casita: { nombre: '', papel: '#fbf2dc', tinta: '#3a2c30', detalle: '#b34a63' },
    gris: { nombre: 'George', papel: '#f0eef0', tinta: '#37323a', detalle: '#b8425f' },
    crema: { nombre: 'Luna', papel: '#fff7ea', tinta: '#2d2a2c', detalle: '#b2483f' },
    rosa: { nombre: '', papel: '#fbe8ec', tinta: '#56293a', detalle: '#b83560' },
    menta: { nombre: '', papel: '#e6f1ea', tinta: '#22403a', detalle: '#ab423b' },
    noche: { nombre: '', papel: '#2b2932', tinta: '#f2eef4', detalle: '#f0b32b' }
  },
  LETRAS: {
    montserrat: ['Montserrat', "'Montserrat', system-ui, sans-serif"],
    redonda: ['', 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif'],
    clasica: ['', 'ui-serif, Georgia, serif'],
    maquina: ['', 'ui-monospace, "Courier New", monospace']
  },
  v: { quien: 'george', icono: 'george', letra: 'montserrat', texto: 100, papel: '#fbf2dc', tinta: '#3a2c30', detalle: '#b34a63' },
  filtrar(s) {                                             // solo entra lo que tiene sentido
    const v = this.v; if (!s || typeof s !== 'object') return;
    if (propio(PETS, s.quien)) v.quien = s.quien;
    if (s.quien === 'luna' || s.quien === 'george') v.icono = s.quien;
    if (s.icono === 'luna' || s.icono === 'george') v.icono = s.icono;
    if (propio(this.LETRAS, s.letra)) v.letra = s.letra;
    if (s.texto >= 90 && s.texto <= 150) v.texto = +s.texto;
    for (const k of ['papel', 'tinta', 'detalle']) if (typeof s[k] === 'string' && /^#[0-9a-f]{6}$/i.test(s[k])) v[k] = s[k];
  },
  cargar() {
    try { this.filtrar(JSON.parse(localStorage.getItem('george.ajustes'))); } catch { /* sin ajustes guardados */ }
    this.aplicar();
  },
  cambiar(que) { Object.assign(this.v, que); try { localStorage.setItem('george.ajustes', JSON.stringify(this.v)); } catch { /* modo privado */ } this.aplicar(); },
  get nombre() { return Juego.v ? Juego.nombre(this.v.quien) : PETS[this.v.quien].nombre; },
  aplicar() {
    const s = document.documentElement.style, v = this.v, n = parseInt(v.detalle.slice(1), 16);
    s.setProperty('--crema', v.papel); s.setProperty('--tinta', v.tinta); s.setProperty('--ovillo', v.detalle);
    s.setProperty('--sobre-ovillo', (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 > 150 ? '#2d2a2c' : '#ffffff');
    s.setProperty('--letra', (this.LETRAS[v.letra] || this.LETRAS.montserrat)[1]);
    s.setProperty('--px', `${(16 * v.texto / 100).toFixed(1)}px`);
    const luna = v.icono === 'luna', pon = (cual, atributo, valor) => document.querySelector(cual)?.setAttribute(atributo, valor);   // el icono de la pantalla de inicio
    pon('link[rel=manifest]', 'href', `manifest${luna ? '-luna' : ''}${Idioma.actual === Idioma.RESERVA ? '' : '-' + Idioma.actual}.webmanifest`);
    pon('link[rel=apple-touch-icon]', 'href', `iconos/${luna ? 'luna' : 'icono'}-180.png`);
    pon('link[rel=icon]', 'href', `iconos/${luna ? 'luna' : 'icono'}-192.png`);
    pon('meta[name=apple-mobile-web-app-title]', 'content', document.title = MARCA);
    Idioma.pintar();                                       // los textos fijos, con el nombre del Pet
    document.getElementById('gato').setAttribute('aria-label', tr('casa.gato', { nombre: this.nombre, que: PETS[v.quien].que }));
  },

  /** h: lo que sabe hacer la app { mudar, companero, renovar, ropa, probarSonido, guardarCopia, abrirCopia, reiniciar, copiarTareas, ayuda, numero } */
  montar(h) {
    const caja = document.getElementById('ajustes'), marcas = [], J = Juego;
    const el = (t, p, ...q) => { const e = Object.assign(document.createElement(t), p); e.append(...q); return e; };
    const marcar = () => marcas.forEach(f => f()), poner = q => { this.cambiar(q); marcar(); };
    this.marcar = marcar;
    this.rehacer = () => {                                 // vuelve a escribirlo todo sin cerrar lo abierto ni perder lo escrito
      const abierto = [...caja.querySelectorAll('.apartado')].findIndex(d => d.open), escrito = [...caja.querySelectorAll('input[id]')].map(i => [i.id, i.value]), d = caja.closest('dialog'), y = d?.scrollTop;
      this.montar(h); if (abierto >= 0) caja.querySelectorAll('.apartado')[abierto].open = true;
      for (const [id, t] of escrito) { const i = document.getElementById(id); if (i) i.value = t; } if (d) d.scrollTop = y;
    };
    const boton = (t, f, clase = '') => el('button', { type: 'button', textContent: t, className: clase, onclick: f });
    const texto = t => el('p', { textContent: t });
    const opciones = (clave, lista, lee, escribe) => {     // botones de elegir uno
      const d = el('div', { className: 'opciones' });
      for (const [valor, t, letra] of lista) {
        const i = el('input', { type: 'radio', name: 'aj-' + clave, value: valor }), s = el('span', { textContent: t });
        if (letra) s.style.fontFamily = letra;
        i.onchange = () => escribe(valor);
        marcas.push(() => { i.checked = lee() === valor; });
        d.append(el('label', {}, i, s));
      }
      return d;
    };
    const interruptor = (t, lee, escribe) => {
      const i = el('input', { type: 'checkbox' }); i.setAttribute('role', 'switch');
      i.onchange = async () => { await escribe(i.checked); marcar(); };
      marcas.push(() => { i.checked = lee(); });
      return el('label', { className: 'interruptor' }, el('span', { textContent: t }), i, el('i', { ariaHidden: 'true' }));
    };
    const grupo = (t, ...q) => el('fieldset', {}, el('legend', { textContent: t }), ...q);
    const apartado = (ico, t, resumen, ...q) => {
      const r = el('small'), d = el('details', { className: 'apartado' }, el('summary', {}, icono(ico, 26), el('span', { textContent: t }), r), el('div', { className: 'dentro' }, ...q));
      if (resumen) marcas.push(() => { r.textContent = resumen(); });
      d.addEventListener('toggle', () => { if (d.open && d.isConnected) { for (const o of caja.querySelectorAll('.apartado[open]')) if (o !== d) o.open = false; d.scrollIntoView({ block: 'nearest' }); } });
      return d;
    };

    // Pets: una ficha por cada uno, por grupos
    const cara = retrato;
    const fichas = (tipo, nombre, quienes, lee, escribe) => {
      const d = el('div', { className: 'fichas' });
      for (const id of quienes) {
        const i = el('input', { type: tipo, name: nombre, value: id }), s = el('span', { className: 'ficha' }, cara(id), el('b')), l = el('label', {}, i, s);
        i.onchange = async () => { await escribe(id); marcar(); };
        marcas.push(() => { i.checked = lee(id); s.lastChild.textContent = J.nombre(id); l.hidden = nombre === 'aj-junto' && !J.puedeAcompanar(id); i.disabled = l.hidden || (nombre === 'aj-junto' && !i.checked && J.v.compania.length >= 2); });
        d.append(l);
      }
      return d;
    };
    const pets = Object.entries(GRUPOS).flatMap(([k, [t]]) => [el('h4', { textContent: t }), fichas('radio', 'aj-quien', Object.keys(PETS).filter(id => PETS[id].grupo === k), id => this.v.quien === id, h.mudar)]);
    const nombre = el('input', { type: 'text', maxLength: 14, autocomplete: 'off', className: 'campo', ariaLabel: tr('aj.nombrePet') });
    nombre.onchange = () => { J.llamar(this.v.quien, nombre.value); this.aplicar(); h.renovar(); marcar(); };
    marcas.push(() => { nombre.value = J.nombre(this.v.quien); });

    // Casa
    const entorno = el('div'), paisaje = el('div');
    marcas.push(() => {                                    // depende de si nada o anda, y de lo que ya tiene
      const nada = !!PETS[this.v.quien].nada, dentro = [entorno, paisaje].find(e => e.contains(document.activeElement)), valor = document.activeElement?.value;
      const pinta = (caja, clave, lista, lee, escribe) => { caja.replaceChildren(...lista.map(([v, t]) => { const i = el('input', { type: 'radio', name: 'aj-' + clave, value: v, checked: lee === v }); i.onchange = () => { escribe(v); h.renovar(true); marcar(); }; return el('label', {}, i, el('span', { textContent: t })); })); };
      pinta(entorno, 'entorno', [['auto', tr('aj.elSuyo')], ...Object.entries(ENTORNOS).filter(([, e]) => !!e.nada === nada).map(([k, e]) => [k, e.nombre])], J.v.entorno, v => { J.v.entorno = v; J.guardar(); });
      pinta(paisaje, 'paisaje', Object.entries(PAISAJES).filter(([k]) => J.tiene('paisaje:' + k)).map(([k, [t]]) => [k, t]), J.v.deco.paisaje, v => J.decorar('paisaje', v));
      dentro?.querySelector(`input[value="${valor}"]`)?.focus();
    });
    entorno.className = paisaje.className = 'opciones';

    // Aspecto
    const temas = el('div', { className: 'opciones temas' });
    for (const t of Object.values(this.TEMAS)) {
      const b = el('button', { type: 'button', textContent: t.nombre });
      b.style.cssText = `background:${t.papel};color:${t.tinta};border-bottom:6px solid ${t.detalle}`;
      b.onclick = () => poner({ papel: t.papel, tinta: t.tinta, detalle: t.detalle });
      marcas.push(() => b.setAttribute('aria-pressed', ['papel', 'tinta', 'detalle'].every(k => this.v[k] === t[k])));
      temas.append(b);
    }
    const colores = el('div', { className: 'colores' }, ...[['papel', tr('aj.papel')], ['tinta', tr('aj.tinta')], ['detalle', tr('aj.detalles')]].map(([k, t]) => {
      const i = el('input', { type: 'color' });
      i.oninput = () => poner({ [k]: i.value });
      marcas.push(() => { i.value = this.v[k]; });
      return el('label', {}, i, el('span', { textContent: t }));
    }));
    const rango = el('input', { type: 'range', min: 90, max: 150, step: 5, ariaLabel: tr('aj.tamano') });
    rango.oninput = () => poner({ texto: +rango.value });
    marcas.push(() => { rango.value = this.v.texto; });

    // Volver a empezar: pide confirmacion en el mismo sitio
    const seguro = el('div', { className: 'seguro', hidden: true }, texto(tr('aj.seBorran')),
      boton(tr('aj.siEmpezar'), () => { h.reiniciar(); seguro.hidden = true; marcar(); aviso.textContent = tr('aj.reiniciado'); }, 'fuerte'), boton(tr('mejorNo'), () => { seguro.hidden = true; }));
    const aviso = el('p', { className: 'aviso' }); aviso.setAttribute('role', 'status'); this.avisar = t => { aviso.textContent = t; };
    const si = b => tr(b ? 'si' : 'no');
    const idiomas = opciones('idioma', Object.entries(Idioma.TODOS).map(([k, [t]]) => [k, t]), () => Idioma.actual, v => { Idioma.elegir(v); caja.querySelector('input[name=aj-idioma]:checked')?.focus({ preventScroll: true }); });
    for (const i of idiomas.querySelectorAll('input')) i.nextSibling.lang = i.value;

    caja.replaceChildren(
      el('fieldset', { className: 'idiomas' }, el('legend', {}, icono('mundo', 26), tr('idioma')), idiomas),
      apartado('radiante', 'Pets', () => J.residentes().map(id => J.nombre(id)).join(', '),
        grupo(tr('aj.quienVive'), ...pets), grupo(tr('aj.comoSeLlama'), nombre), grupo(tr('aj.propio'), texto(tr('aj.propioTexto')), boton(tr('aj.crear'), h.crear)),
        grupo(tr('aj.compania'), texto(tr('aj.companiaTexto')), fichas('checkbox', 'aj-junto', Object.keys(PETS), id => J.v.compania.includes(id), h.companero))),
      apartado('sofa', tr('aj.casaFondo'), () => ENTORNOS[J.entorno].nombre,
        grupo(tr('aj.dondeVive'), entorno), grupo(tr('deco.paisaje'), paisaje, texto(tr('aj.masVistas')), boton(tr('aj.irTienda'), h.tienda))),
      apartado('ropa', tr('aj.ropa'), () => tr(J.v.ropaAuto ? 'aj.ropaSolo' : 'aj.ropaTu'),
        interruptor(tr('vest.solo'), () => J.v.ropaAuto, v => { if (v) J.v.ropaAuto = true; else J.aMano(); J.guardar(); h.renovar(); }), texto(tr('aj.ropaTexto')), boton(tr('uso.armario'), h.ropa)),
      apartado('diversion', tr('aj.sonidos'), () => si(J.v.sonido),
        interruptor(tr('aj.sonidos'), () => J.v.sonido, v => { J.v.sonido = v; J.guardar(); h.sonido(); }), texto(tr('aj.sonidosTexto')), boton(tr('aj.voz'), h.probarSonido)),
      apartado('flor', tr('aj.aspecto'), () => this.LETRAS[this.v.letra][0], grupo(tr('aj.colores'), temas, colores),
        grupo(tr('aj.letra'), opciones('letra', Object.entries(this.LETRAS).map(([k, [n, f]]) => [k, n, f]), () => this.v.letra, v => poner({ letra: v }))), grupo(tr('aj.tamano'), rango)),
      apartado('tareas', tr('aj.avisos'), () => si(J.v.saludo || J.v.numero || J.v.recordar),
        interruptor(tr('aj.saludo'), () => J.v.saludo, v => { J.v.saludo = v; J.guardar(); }), ...(Nativo.casa ? [] : [interruptor(tr('aj.numero'), () => J.v.numero, h.numero)]),
        ...(Nativo.casa ? [interruptor(tr('aj.nueve'), () => J.v.recordar, async v => { if (!await Nativo.recordar(v)) aviso.textContent = tr('aj.sinPermiso'); })] : []),
        texto(tr(Nativo.casa ? 'aj.nueveTexto' : 'aj.numeroTexto'))),
      ...(Nativo.casa ? [] : [apartado('huella', tr('aj.icono'), () => (this.v.icono === 'luna' ? 'Luna' : 'George'),
        grupo(tr('aj.iconoApp'), opciones('icono', [['george', 'George'], ['luna', 'Luna']], () => this.v.icono, v => poner({ icono: v })),
          texto(tr('aj.iconoTexto'))))]),
      ...(Cuenta.activa ? [apartado('tienda', tr('aj.cuenta'), () => Cuenta.resumen(), Cuenta.panel())] : []),
      apartado('candado', tr('aj.copia'), null,
        texto(tr('aj.copiaTexto')), boton(tr('aj.copiaGuardar'), h.guardarCopia, 'fuerte'), boton(tr('aj.copiaAbrir'), h.abrirCopia),
        texto(tr('aj.copiaSuma'))),
      apartado('escoba', tr('aj.empezar'), null, texto(tr('aj.empezarTexto')), boton(tr('aj.reiniciar'), () => { seguro.hidden = false; aviso.textContent = ''; seguro.querySelector('button').focus(); }), seguro),
      apartado('papel', tr('leg.titulo'), null, texto(tr('leg.intro')), ...Object.keys(typeof Legal === 'undefined' ? {} : Legal.DOCS).map(k => boton(tr('leg.' + k), () => Legal.abrir(k)))),
      aviso, el('button', { type: 'button', id: 'b-ayuda', textContent: tr('aj.ayuda'), onclick: h.ayuda }));
    marcar();
  }
};
for (const k of ['casita', 'rosa', 'menta', 'noche']) rotular(Ajustes.TEMAS[k], 'nombre', 'tema.' + k);
for (const k of ['redonda', 'clasica', 'maquina']) rotular(Ajustes.LETRAS[k], 0, 'letra.' + k);
Idioma.datos = () => ({ nombre: Ajustes.nombre });
