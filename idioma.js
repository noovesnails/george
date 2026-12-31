// El idioma de la app. Se carga el primero. Los textos estan en la carpeta textos, un archivo por idioma.
// Uso: tr('saludo'), tr('saludo', { nombre: 'George' }) o tr('saludo', { n: 3 }) si hay singular y plural.
// En el HTML: data-t="saludo" pone el texto; data-t-aria-label, data-t-placeholder y data-t-content, ese atributo.
'use strict';
const MARCA = 'TodoPaw';                                   // el nombre de la app: se cambia solo aqui. En los textos es {marca}
const Idioma = {
  TODOS: { en: ['English', 'en-GB'], es: ['Español', 'es-ES'], fr: ['Français', 'fr-FR'], it: ['Italiano', 'it-IT'], de: ['Deutsch', 'de-DE'] },
  RESERVA: 'en', CAJA: 'pets.idioma', actual: 'en', textos: {}, alCambiar: null,
  datos: () => ({}),                                       // lo que rellena los huecos del HTML: el nombre del Pet
  get region() { return this.TODOS[this.actual][1]; },
  existe(id) { return typeof id === 'string' && Object.hasOwn(this.TODOS, id); },

  /** Lo elegido. Si no hay nada: español para quien ya usaba la app (pets.inicio es de la extension de Chrome), e ingles para quien empieza. Se guarda ya, para que no cambie solo la proxima vez. */
  empezar() {
    let id = null;
    try {
      id = localStorage.getItem(this.CAJA);
      if (!this.existe(id)) { id = ['george.tareas', 'george.visto', 'george.juego', 'george.ajustes', 'pets.propios', 'pets.cuenta', 'pets.inicio'].some(k => localStorage.getItem(k) !== null) ? 'es' : this.RESERVA; localStorage.setItem(this.CAJA, id); }
    } catch { /* modo privado: ingles */ }
    this.actual = this.existe(id) ? id : this.RESERVA; document.documentElement.lang = this.actual;
  },
  elegir(id) {
    if (!this.existe(id) || id === this.actual) return;
    this.actual = id; try { localStorage.setItem(this.CAJA, id); } catch { /* modo privado: vale hasta cerrar */ }
    this.pintar(); this.alCambiar?.();
  },

  busca(nombre) { return this.textos[this.actual]?.[nombre] ?? this.textos[this.RESERVA]?.[nombre]; },
  numero(n) { return n.toLocaleString(this.region); },
  fecha(d, como) { return d.toLocaleDateString(this.region, como); },
  lista(l) { return new Intl.ListFormat(this.region, { type: 'conjunction' }).format(l); },
  /** Un nombre en medio de una frase. En ingles y en aleman se queda como esta. */
  medio(t) { return ['es', 'fr', 'it'].includes(this.actual) ? t.charAt(0).toLowerCase() + t.slice(1) : t; },

  /** Pone los textos fijos del HTML. Siempre como texto, nunca como codigo. */
  pintar(raiz = document) {
    document.documentElement.lang = this.actual; const datos = this.datos();
    for (const e of raiz.querySelectorAll('[data-t]')) e.textContent = tr(e.dataset.t, datos);
    for (const a of ['aria-label', 'placeholder', 'content', 'title']) for (const e of raiz.querySelectorAll(`[data-t-${a}]`)) e.setAttribute(a, tr(e.getAttribute('data-t-' + a), datos));
  },
  /** Una lista desplegable con los cinco idiomas, cada uno con su nombre. */
  selector(id) {
    const s = document.createElement('select'); s.id = id;
    for (const [k, [t]] of Object.entries(this.TODOS)) { const o = new Option(t, k, k === this.actual, k === this.actual); o.lang = k; s.append(o); }
    s.onchange = () => { this.elegir(s.value); document.getElementById(id)?.focus({ preventScroll: true }); }; return s;
  }
};
/** El texto en el idioma elegido; si falta, en ingles. */
function tr(nombre, datos) {
  let t = Idioma.busca(nombre); if (t === undefined) { console.warn('Falta el texto', nombre); return ''; }
  if (typeof t === 'object') t = new Intl.PluralRules(Idioma.region).select(datos?.n ?? 0) === 'one' ? t.uno : t.otros;
  return t.replace(/\{(\w+)\}/g, (hueco, k) => { if (k === 'marca') return MARCA; const x = datos?.[k]; return x === undefined ? hueco : typeof x === 'number' ? Idioma.numero(x) : x; });
}
/** Hace que o[campo] de siempre el texto del idioma de ahora. Si no hay traduccion, se queda lo que habia. */
function rotular(o, campo, nombre) { const antes = o[campo] ?? ''; Object.defineProperty(o, campo, { get: () => (Idioma.busca(nombre) === undefined ? antes : tr(nombre)), enumerable: true, configurable: true }); }
Idioma.empezar();
