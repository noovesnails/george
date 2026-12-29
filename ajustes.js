// Ajustes de la app: quien vive en la casa, aspecto, sonidos, avisos, icono y copia de seguridad.
'use strict';
const Ajustes = {
  TEMAS: {
    casita: { nombre: 'Casita', papel: '#fbf2dc', tinta: '#3a2c30', detalle: '#b34a63' },
    gris: { nombre: 'George', papel: '#f0eef0', tinta: '#37323a', detalle: '#b8425f' },
    crema: { nombre: 'Luna', papel: '#fff7ea', tinta: '#2d2a2c', detalle: '#b2483f' },
    rosa: { nombre: 'Rosa', papel: '#fbe8ec', tinta: '#56293a', detalle: '#b83560' },
    menta: { nombre: 'Menta', papel: '#e6f1ea', tinta: '#22403a', detalle: '#ab423b' },
    noche: { nombre: 'Noche', papel: '#2b2932', tinta: '#f2eef4', detalle: '#f0b32b' }
  },
  LETRAS: {
    montserrat: ['Montserrat', "'Montserrat', system-ui, sans-serif"],
    redonda: ['Redondeada', 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif'],
    clasica: ['Clásica', 'ui-serif, Georgia, serif'],
    maquina: ['Máquina de escribir', 'ui-monospace, "Courier New", monospace']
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
    pon('link[rel=manifest]', 'href', luna ? 'manifest-luna.webmanifest' : 'manifest.webmanifest');
    pon('link[rel=apple-touch-icon]', 'href', `iconos/${luna ? 'luna' : 'icono'}-180.png`);
    pon('link[rel=icon]', 'href', `iconos/${luna ? 'luna' : 'icono'}-192.png`);
    pon('meta[name=apple-mobile-web-app-title]', 'content', document.title = luna ? 'Luna' : 'George');
    for (const e of document.querySelectorAll('[data-nombre]')) e.textContent = this.nombre;
    document.getElementById('gato').setAttribute('aria-label', `${this.nombre}, ${PETS[v.quien].que}, en su casa`);
  },

  /** h: lo que sabe hacer la app { mudar, companero, renovar, ropa, probarSonido, guardarCopia, abrirCopia, reiniciar, copiarTareas, ayuda, numero } */
  montar(h) {
    const caja = document.getElementById('ajustes'), marcas = [], J = Juego;
    const el = (t, p, ...q) => { const e = Object.assign(document.createElement(t), p); e.append(...q); return e; };
    const marcar = () => marcas.forEach(f => f()), poner = q => { this.cambiar(q); marcar(); };
    this.marcar = marcar;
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
      d.addEventListener('toggle', () => { if (d.open) { for (const o of caja.querySelectorAll('.apartado[open]')) if (o !== d) o.open = false; d.scrollIntoView({ block: 'nearest' }); } });
      return d;
    };

    // Pets: una ficha por cada uno, por grupos
    const cara = id => { const i = Object.keys(PETS).indexOf(id), c = el('i', { className: 'retrato' }); c.style.backgroundPosition = `${(i % 6) * 20}% ${Math.floor(i / 6) * 50}%`; if (window.RETRATOS) c.style.backgroundImage = `url(${window.RETRATOS})`; return c; };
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
    const nombre = el('input', { type: 'text', maxLength: 14, autocomplete: 'off', className: 'campo', ariaLabel: 'Nombre del Pet' });
    nombre.onchange = () => { J.llamar(this.v.quien, nombre.value); this.aplicar(); h.renovar(); marcar(); };
    marcas.push(() => { nombre.value = J.nombre(this.v.quien); });

    // Casa
    const entorno = el('div'), paisaje = el('div');
    marcas.push(() => {                                    // depende de si nada o anda, y de lo que ya tiene
      const nada = !!PETS[this.v.quien].nada, dentro = [entorno, paisaje].find(e => e.contains(document.activeElement)), valor = document.activeElement?.value;
      const pinta = (caja, clave, lista, lee, escribe) => { caja.replaceChildren(...lista.map(([v, t]) => { const i = el('input', { type: 'radio', name: 'aj-' + clave, value: v, checked: lee === v }); i.onchange = () => { escribe(v); h.renovar(true); marcar(); }; return el('label', {}, i, el('span', { textContent: t })); })); };
      pinta(entorno, 'entorno', [['auto', 'El suyo'], ...Object.entries(ENTORNOS).filter(([, e]) => !!e.nada === nada).map(([k, e]) => [k, e.nombre])], J.v.entorno, v => { J.v.entorno = v; J.guardar(); });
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
    const colores = el('div', { className: 'colores' }, ...[['papel', 'Papel'], ['tinta', 'Tinta'], ['detalle', 'Detalles']].map(([k, t]) => {
      const i = el('input', { type: 'color' });
      i.oninput = () => poner({ [k]: i.value });
      marcas.push(() => { i.value = this.v[k]; });
      return el('label', {}, i, el('span', { textContent: t }));
    }));
    const rango = el('input', { type: 'range', min: 90, max: 150, step: 5, ariaLabel: 'Tamaño del texto' });
    rango.oninput = () => poner({ texto: +rango.value });
    marcas.push(() => { rango.value = this.v.texto; });

    // Volver a empezar: pide confirmacion en el mismo sitio
    const seguro = el('div', { className: 'seguro', hidden: true }, texto('Se borran las huellas, la ropa, la casa y los nombres. Tus tareas no se tocan.'),
      boton('Sí, empezar de nuevo', () => { h.reiniciar(); seguro.hidden = true; marcar(); aviso.textContent = 'Listo. El juego empieza de cero y tus tareas siguen ahí.'; }, 'fuerte'), boton('Mejor no', () => { seguro.hidden = true; }));
    const aviso = el('p', { className: 'aviso' }); aviso.setAttribute('role', 'status'); this.avisar = t => { aviso.textContent = t; };
    const si = b => (b ? 'Sí' : 'No');

    caja.append(
      apartado('radiante', 'Pets', () => J.residentes().map(id => J.nombre(id)).join(', '),
        grupo('Quién vive aquí', ...pets), grupo('Cómo se llama', nombre),
        grupo('Compañía', texto('Hasta dos más. Los peces viven con peces, y los demás, entre ellos.'), fichas('checkbox', 'aj-junto', Object.keys(PETS), id => J.v.compania.includes(id), h.companero))),
      apartado('sofa', 'Casa y fondo', () => ENTORNOS[J.entorno].nombre,
        grupo('Dónde vive', entorno), grupo('Vistas del jardín', paisaje, texto('Hay más vistas, papeles y muebles en la tienda.'), boton('Ir a la tienda', h.tienda))),
      apartado('ropa', 'Ropa', () => (J.v.ropaAuto ? 'Se viste solo' : 'La eliges tú'),
        interruptor('Se viste solo según el fondo', () => J.v.ropaAuto, v => { if (v) J.v.ropaAuto = true; else J.aMano(); J.guardar(); h.renovar(); }), texto('Usa la ropa que ya tienes. Si le cambias algo a mano, se apaga.'), boton('Abrir el vestidor', h.ropa)),
      apartado('diversion', 'Sonidos', () => si(J.v.sonido),
        interruptor('Sonidos', () => J.v.sonido, v => { J.v.sonido = v; J.guardar(); h.sonido(); }), texto('Al tocarlo, a veces responde. No suena nunca antes de que toques la pantalla.'), boton('Escuchar su voz', h.probarSonido)),
      apartado('flor', 'Aspecto', () => this.LETRAS[this.v.letra][0], grupo('Colores', temas, colores),
        grupo('Letra', opciones('letra', Object.entries(this.LETRAS).map(([k, [n, f]]) => [k, n, f]), () => this.v.letra, v => poner({ letra: v }))), grupo('Tamaño del texto', rango)),
      apartado('tareas', 'Avisos', () => si(J.v.saludo || J.v.numero),
        interruptor('Al abrir, te dice lo que queda', () => J.v.saludo, v => { J.v.saludo = v; J.guardar(); }), interruptor('Número de tareas en el icono', () => J.v.numero, h.numero),
        texto('El número sale si la app está en la pantalla de inicio y tu móvil lo permite. Con la app cerrada no puede avisarte.')),
      apartado('huella', 'Icono', () => (this.v.icono === 'luna' ? 'Luna' : 'George'),
        grupo('Icono de la app', opciones('icono', [['george', 'George'], ['luna', 'Luna']], () => this.v.icono, v => poner({ icono: v })),
          texto('Elígelo antes de añadirla a la pantalla de inicio. Si ya la tienes puesta, hay que quitarla y volver a añadirla. En iPhone y iPad, al quitarla se borran las tareas de ese icono: guarda antes una copia.'))),
      apartado('candado', 'Copia de seguridad', null,
        texto('Un archivo con tus tareas, tus ajustes y todo el juego. Guárdalo donde quieras: solo lo tienes tú.'), boton('Guardar una copia', h.guardarCopia, 'fuerte'), boton('Recuperar una copia', h.abrirCopia),
        texto('Al recuperarla se suman sus tareas a las que ya tienes. El juego y los ajustes pasan a ser los de la copia.')),
      apartado('escoba', 'Empezar de nuevo', null, texto('Vuelve a empezar el juego sin perder ninguna tarea.'), boton('Reiniciar el juego', () => { seguro.hidden = false; aviso.textContent = ''; seguro.querySelector('button').focus(); }), seguro),
      aviso, el('button', { type: 'button', id: 'b-ayuda', textContent: 'Ayuda y widget', onclick: h.ayuda }));
    marcar();
  }
};
