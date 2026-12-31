// Lo que existe en el juego: Pets, casas, cosas que se usan, tienda. Solo datos, sin dibujo ni pantalla.
// Los nombres propios estan aqui; los demas textos (que, v, nombre, ayuda...) los pone el final de este archivo desde textos/, segun el idioma.
'use strict';
const PETS = {
  george: { nombre: 'George', grupo: 'gatos', voz: 'gato' },
  canela: { nombre: 'Canela', grupo: 'gatos', voz: 'gato' },
  tizon: { nombre: 'Tizón', grupo: 'gatos', voz: 'gato' },
  luna: { nombre: 'Luna', grupo: 'perros', voz: 'perro' },
  toffee: { nombre: 'Toffee', grupo: 'perros', voz: 'perro' },
  nieve: { nombre: 'Nieve', grupo: 'perros', voz: 'perro' },
  payaso: { nombre: 'Coral', grupo: 'mar', voz: 'pez', nada: true },
  cirujano: { nombre: 'Marina', grupo: 'mar', voz: 'pez', nada: true },
  conejo: { nombre: 'Trufa', grupo: 'granja', voz: 'conejo' },
  vaca: { nombre: 'Margarita', grupo: 'granja', voz: 'vaca' },
  cerdo: { nombre: 'Rufo', grupo: 'granja', voz: 'cerdo' },
  oveja: { nombre: 'Nube', grupo: 'granja', voz: 'oveja' },
  tigre: { nombre: 'Rayo', grupo: 'selva', voz: 'fiera' },
  mono: { nombre: 'Kiko', grupo: 'selva', voz: 'mono' },
  leon: { nombre: 'Leo', grupo: 'sabana', voz: 'fiera' },
  elefante: { nombre: 'Nilo', grupo: 'sabana', voz: 'elefante' },
  jirafa: { nombre: 'Lola', grupo: 'sabana', voz: 'jirafa' }
};
const GRUPOS = { gatos: ['', 'casa'], perros: ['', 'casa'], mar: ['', 'agua'], granja: ['', 'granja'], selva: ['', 'selva'], sabana: ['', 'sabana'] };
const NECESIDADES = { comida: '', agua: '', sueno: '', diversion: '', limpieza: '' };

/* Cada cosa: texto de lo que se hace, accion (animacion), sitio donde se coloca el Pet (dx, dy en pixeles gordos, alza = lo que sube),
   segundos y lo que da. mini = tarea de la casa que abre. panel = ventana que abre. */
const USOS = {
  cuenco: { v: '', a: 'comer', dx: -26, dy: 1, seg: 5, da: { comida: 45 }, gasta: 'comida' },
  bebedero: { v: '', a: 'beber', dx: -26, dy: 1, seg: 4, da: { agua: 50 }, gasta: 'agua' },
  cama: { v: '', a: 'dormir', dy: 3, alza: 11, da: {}, mini: 'cama' },
  sillon: { v: '', a: 'leer', dy: 3, alza: 14, seg: 9, da: { diversion: 28, sueno: 6 } },
  escritorio: { v: '', a: 'ordenador', dx: -20, dy: 10, seg: 9, da: { diversion: 32 } },
  rascador: { v: '', a: 'aranar', dx: -24, dy: 5, seg: 4, da: { diversion: 22 } },
  pelota: { v: '', a: 'pelota', dx: -34, dy: 1, seg: 7, da: { diversion: 34 } },
  caja: { mini: 'juguetes' },
  encimera: { mini: 'cocinar' },
  nevera: { v: '', a: 'comer', dx: -30, dy: 9, seg: 4, da: { comida: 14 } },
  armario: { panel: 'ropa', v: '' },
  libreria: { v: '', a: 'leer', dy: 13, seg: 9, da: { diversion: 28 } },
  banera: { v: '', a: 'banar', dy: -1, alza: 9, seg: 7, da: { limpieza: 60 }, mini: 'frotar' },
  lavabo: { v: '', a: 'lavarse', dx: -24, dy: 7, seg: 4, da: { limpieza: 22 } },
  lavadora: { mini: 'lavadora' },
  huerto: { mini: 'regar' },
  fuente: { v: '', a: 'beber', dx: -30, dy: 4, seg: 4, da: { agua: 45 } },
  tumbona: { v: '', a: 'dormir', dy: 2, alza: 8, da: {} },
  castillo: { v: '', a: 'dormir', dy: 3, da: {} },
  algas: { v: '', a: 'comer', dx: -24, dy: 3, seg: 5, da: { comida: 45 }, gasta: 'comida' },
  burbujero: { v: '', a: 'beber', dx: -20, dy: 3, seg: 5, da: { agua: 50, limpieza: 10 } },
  cofre: { v: '', a: 'aranar', dx: -30, dy: 4, seg: 6, da: { diversion: 32 } },
  esponja: { v: '', a: 'lavarse', dx: -20, dy: 4, seg: 6, da: { limpieza: 50 }, mini: 'cristal' },
  anemona: { v: '', a: 'dormir', dy: 3, da: {} },
  caracola: { v: '', a: 'mirar', dx: -28, dy: 3, seg: 7, da: { diversion: 28 } },
  tronco: { v: '', a: 'leer', dy: 3, alza: 9, seg: 9, da: { diversion: 28 } },
  cascada: { v: '', a: 'banar', dy: 6, seg: 7, da: { limpieza: 60 } },
  frutal: { v: '', a: 'comer', dx: 4, dy: 9, seg: 5, da: { comida: 45 }, gasta: 'comida' },
  nido: { v: '', a: 'dormir', dy: 1, alza: 4, da: {}, mini: 'cama' },
  charca: { v: '', a: 'beber', dx: -36, dy: 1, seg: 4, da: { agua: 50 } },
  columpio: { v: '', a: 'columpio', dy: 2, alza: 13, seg: 8, da: { diversion: 34 } },
  hierba: { v: '', a: 'comer', dx: -26, dy: 3, seg: 5, da: { comida: 45 }, gasta: 'comida' },
  roca: { v: '', a: 'aranar', dx: -32, dy: 3, seg: 5, da: { diversion: 24 } },
  barro: { v: '', a: 'rodar', dy: 0, seg: 7, da: { diversion: 38, limpieza: 14 } },
  cueva: { v: '', a: 'dormir', dy: 5, da: {} },
  heno: { v: '', a: 'comer', dx: -34, dy: 3, seg: 5, da: { comida: 45 }, gasta: 'comida' },
  cubo: { v: '', a: 'banar', dx: -26, dy: 4, seg: 7, da: { limpieza: 60 }, mini: 'frotar' }
};
// numero = el fondo de la version de ordenador al que se parece: asi la ropa va a juego en los dos sitios
const S = (id, icono, numero, fondo, cosas, mas) => ({ id, nombre: '', icono, numero, fondo, cosas: cosas.map(([t, x, y]) => ({ t, x, y })), ...mas });
const ENTORNOS = {
  casa: { nombre: '', salas: [
    S('salon', 'sofa', 11, 'salon', [['escritorio', .17, .04], ['rascador', .5, .03], ['sillon', .82, .08], ['caja', .13, .6]], { alfombra: [.55, .55] }),
    S('cocina', 'olla', 11, 'cocina', [['encimera', .31, .03], ['nevera', .84, .03], ['cuenco', .4, .5], ['bebedero', .84, .55]]),
    S('dormitorio', 'cama', 8, 'dormitorio', [['cama', .27, .2], ['libreria', .6, .02], ['armario', .87, .03], ['caja', .85, .72]], { alfombra: [.45, .72] }),
    S('bano', 'banera', 11, 'bano', [['lavadora', .14, .03], ['lavabo', .48, .03], ['banera', .7, .5]]),
    S('jardin', 'flor', 1, 'jardin', [['huerto', .33, .06], ['fuente', .85, .1], ['pelota', .5, .5], ['tumbona', .78, .85]])] },
  agua: { nombre: '', nada: true, salas: [
    S('pecera', 'pez', 14, 'pecera', [['castillo', .78, .35], ['algas', .2, .3], ['burbujero', .48, .45], ['esponja', .16, .85], ['cofre', .7, .95]]),
    S('arrecife', 'coral', 12, 'arrecife', [['anemona', .75, .4], ['huerto', .32, .3], ['algas', .9, .9], ['caracola', .4, .9]]),
    S('rio', 'ola', 13, 'rio', [['algas', .18, .35], ['burbujero', .5, .4], ['tronco', .78, .7], ['caja', .25, .95]])] },
  selva: { nombre: '', salas: [
    S('claro', 'hoja', 15, 'selva', [['frutal', .2, .06], ['nido', .74, .15], ['tronco', .3, .62], ['caja', .85, .75]]),
    S('charca', 'gota', 15, 'selva2', [['cascada', .25, .05], ['charca', .72, .3], ['roca', .3, .75]]),
    S('arbol', 'arbol', 15, 'selva3', [['huerto', .32, .08], ['columpio', .8, .12], ['barro', .45, .75]])] },
  sabana: { nombre: '', salas: [
    S('llanura', 'sol', 16, 'sabana', [['frutal', .2, .05], ['hierba', .78, .2], ['tronco', .3, .65], ['pelota', .75, .8]]),
    S('charca', 'gota', 16, 'sabana2', [['charca', .72, .25], ['cubo', .2, .2], ['barro', .4, .8]]),
    S('cueva', 'cueva', 16, 'sabana3', [['cueva', .7, .05], ['huerto', .28, .1], ['roca', .22, .75], ['caja', .8, .8]])] },
  granja: { nombre: '', salas: [
    S('prado', 'flor', 17, 'granja', [['heno', .22, .12], ['bebedero', .78, .3], ['pelota', .4, .7], ['tronco', .78, .85]]),
    S('establo', 'granero', 17, 'establo', [['nido', .27, .15], ['cubo', .6, .08], ['armario', .87, .03], ['caja', .82, .75]]),
    S('huerta', 'zanahoria', 17, 'granja2', [['huerto', .33, .1], ['fuente', .85, .15], ['barro', .5, .75]])] }
};
const BAJO_TECHO = ['salon', 'cocina', 'dormitorio', 'bano', 'establo'];   // aqui se barren pelusas; al aire libre, hojas
const PAISAJES = { pradera: ['', 1], bosque: ['', 2], playa: ['', 4], nieve: ['', 6] };
const FONDOS = Object.fromEntries(Array.from({ length: 17 }, (_, i) => [i + 1, '']));   // «la pradera», «el bosque»...

const CLASES = { gorro: '', cara: '', cuello: '', cuerpo: '', espalda: '' };
const ROPA_GRATIS = ['redondas', 'jersey', 'panuelo', 'paja', 'peto', 'explorador', 'buceo', 'lana', 'bufanda', 'sol', 'cascabel'];
const ROPA_PRECIO = { marinero: 40, casco: 60, dormir: 45, fiesta: 40, corona: 120, mago: 90, vaquero: 60, navidad: 50, floral: 40, pirata: 80, escafandra: 120, pajarita: 30, flores: 30, medalla: 70, alas: 130, mariposa: 110, capa: 90,
  marinera: 50, noruego: 60, piloto: 90, espacial: 130, salvavidas: 60, pijama: 50, hawaiana: 60, abeja: 90, chaleco: 60, heroe: 100, princesa: 100, esmoquin: 100 };

// Decoracion: hueco, nombre, precio (0 = viene con la casa) y colores
const DECO = {
  papel: { nombre: '', cosas: {
    huellas: ['', 0, '#b9d6c4', '#a9cab7'], rayas: ['', 40, '#f0dfc0', '#e6d0aa'], cielo: ['', 40, '#b7d0e2', '#a3c0d6'],
    rosa: ['', 50, '#efc9cd', '#e3b2b9'], lila: ['', 60, '#cfc3e2', '#bdaed6'], melocoton: ['', 60, '#f3cba6', '#e9b78a'] } },
  suelo: { nombre: '', cosas: { madera: ['', 0, '#c58a58', '#ab7244'], nogal: ['', 50, '#8f5d3f', '#74482f'], claro: ['', 50, '#e0bf8e', '#c8a470'], baldosa: ['', 60, '#d9d2c4', '#bfb6a5'] } },
  alfombra: { nombre: '', cosas: { granate: ['', 0, '#b34a63', '#f0c566'], azul: ['', 35, '#4a6f8c', '#cfe3ea'], verde: ['', 35, '#5d8a5a', '#d9e6b8'], arco: ['', 70, '#e8875a', '#7ab5c9'] } },
  sillon: { nombre: '', cosas: { verde: ['', 0, '#5d8a72'], mostaza: ['', 45, '#d9a441'], coral: ['', 45, '#d9705a'], azul: ['', 45, '#4b5f96'] } },
  cama: { nombre: '', cosas: { azul: ['', 0, '#5f86b8'], fresa: ['', 45, '#cf5f74'], menta: ['', 45, '#69a98a'], lila: ['', 45, '#8f77b8'] } },
  paisaje: { nombre: '', cosas: { pradera: ['', 0, '#8cbf6a', '#cdeaf0'], bosque: ['', 80, '#4f8a5b', '#bfe0d0'], playa: ['', 90, '#eed9a0', '#8fd3e0'], nieve: ['', 90, '#f2f6fa', '#b8d2e8'] } }
};
const ADORNOS = { helecho: ['', 25], cactus: ['', 25], girasol: ['', 30], farol: ['', 45], globos: ['', 35], peluche: ['', 50], molinillo: ['', 30], trofeo: ['', 100],
  seta: ['', 40], ancla: ['', 45], tortuga: ['', 60], arbolito: ['', 70] };

// Tareas de la casa: titulo, cada cuantas horas vuelve a dar premio, huellas y texto
const FAENAS = {
  cocinar: { nombre: '', cada: 3, da: 3, juego: 'punteria', ayuda: '' },
  agua: { nombre: '', cada: 3, da: 2, juego: 'mantener', ayuda: '' },
  regar: { nombre: '', cada: 4, da: 3, juego: 'regar', ayuda: '' },
  barrer: { nombre: '', cada: 8, da: 3, juego: 'frotar', ayuda: '' },
  frotar: { nombre: '', cada: 8, da: 3, juego: 'frotar', ayuda: '' },
  cama: { nombre: '', cada: 14, da: 3, juego: 'frotar', ayuda: '' },
  juguetes: { nombre: '', cada: 8, da: 3, juego: 'arrastrar', ayuda: '' },
  lavadora: { nombre: '', cada: 20, da: 3, juego: 'arrastrar', ayuda: '' },
  cristal: { nombre: '', cada: 8, da: 3, juego: 'frotar', ayuda: '' }
};

// Los textos de todo lo anterior, siempre en el idioma de ahora
if (typeof rotular === 'function') {
  const cada = (o, f) => { for (const [k, x] of Object.entries(o)) f(k, x); };
  cada(PETS, (k, p) => rotular(p, 'que', 'que.' + k)); cada(GRUPOS, (k, g) => rotular(g, 0, 'grupo.' + k)); cada(CLASES, k => rotular(CLASES, k, 'clase.' + k));
  cada(NECESIDADES, k => rotular(NECESIDADES, k, 'nec.' + k)); cada(USOS, (k, u) => { if ('v' in u) rotular(u, 'v', 'uso.' + k); });
  cada(ENTORNOS, (k, e) => { rotular(e, 'nombre', 'entorno.' + k); for (const s of e.salas) rotular(s, 'nombre', 'sala.' + s.id); });
  cada(PAISAJES, (k, p) => rotular(p, 0, 'paisaje.' + k)); cada(FONDOS, k => rotular(FONDOS, k, 'fondo.' + k)); cada(ADORNOS, (k, a) => rotular(a, 0, 'adorno.' + k));
  cada(DECO, (h, d) => { rotular(d, 'nombre', 'deco.' + h); cada(d.cosas, (k, c) => rotular(c, 0, h === 'paisaje' ? 'paisaje.' + k : `deco.${h}.${k}`)); });
  cada(FAENAS, (k, f) => { rotular(f, 'nombre', 'faena.' + k); rotular(f, 'ayuda', `faena.${k}.ayuda`); });
  if (typeof PRENDAS !== 'undefined') for (const p of PRENDAS) rotular(p, 'nombre', 'ropa.' + p.id);
}
if (typeof module !== 'undefined') module.exports = { PETS, GRUPOS, NECESIDADES, USOS, ENTORNOS, PAISAJES, FONDOS, CLASES, ROPA_GRATIS, ROPA_PRECIO, DECO, ADORNOS, FAENAS };
