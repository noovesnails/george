// Ajustes de la casita: quien vive en ella, letra, colores y tamaño del texto.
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
  cargar() { 
    try {                                                // solo entra lo que tiene sentido
      const s = JSON.parse(localStorage.getItem('george.ajustes')) || {}, v = this.v;
      if (s.quien === 'luna' || s.quien === 'george') v.quien = v.icono = s.quien;
      if (s.icono === 'luna' || s.icono === 'george') v.icono = s.icono;
      if (Object.hasOwn(this.LETRAS, s.letra)) v.letra = s.letra;
      if (s.texto >= 90 && s.texto <= 150) v.texto = +s.texto;
      for (const k of ['papel', 'tinta', 'detalle']) if (/^#[0-9a-f]{6}$/i.test(s[k])) v[k] = s[k];
    } catch { /* sin ajustes guardados */ }
    this.aplicar();
  },
  cambiar(que) { Object.assign(this.v, que); try { localStorage.setItem('george.ajustes', JSON.stringify(this.v)); } catch { /* modo privado */ } this.aplicar(); },
  get nombre() { return this.v.quien === 'luna' ? 'Luna' : 'George'; },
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
    document.getElementById('gato').setAttribute('aria-label', this.nombre + (v.quien === 'luna' ? ', una perrita shih tzu, en su casita' : ', un gato gris, en su casita'));
  },
  montar(alCambiarQuien) {
    const caja = document.getElementById('ajustes'), marcas = [];
    const el = (t, p, ...h) => { const e = Object.assign(document.createElement(t), p); e.append(...h); return e; };
    const marcar = () => marcas.forEach(f => f()), poner = q => { this.cambiar(q); marcar(); };
    const opciones = (clave, lista, luego) => {
      const d = el('div', { className: 'opciones' });
      for (const [valor, texto, letra] of lista) {
        const i = el('input', { type: 'radio', name: 'aj-' + clave, value: valor }), s = el('span', { textContent: texto });
        if (letra) s.style.fontFamily = letra;
        i.onchange = () => { poner(clave === 'quien' ? { quien: valor, icono: valor } : { [clave]: valor }); luego?.(); };
        marcas.push(() => { i.checked = this.v[clave] === valor; });
        d.append(el('label', {}, i, s));
      }
      return d;
    };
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
    const grupo = (t, ...h) => el('fieldset', {}, el('legend', { textContent: t }), ...h);
    caja.append(
      grupo('Quién vive aquí', opciones('quien', [['george', 'George'], ['luna', 'Luna']], alCambiarQuien)),
      grupo('Icono de la app', opciones('icono', [['george', 'George'], ['luna', 'Luna']]),
        el('p', { textContent: 'Elígelo antes de añadirla a la pantalla de inicio. Si ya la tienes puesta, hay que quitarla y volver a añadirla. En iPhone y iPad, al quitarla se borran las tareas de ese icono: cópialas antes desde Ayuda.' })),
      grupo('Colores', temas, colores),
      grupo('Letra', opciones('letra', Object.entries(this.LETRAS).map(([k, [n, f]]) => [k, n, f]))),
      grupo('Tamaño del texto', rango));
    marcar();
  }
};
