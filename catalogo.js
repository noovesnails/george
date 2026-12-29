// Lo que existe en el juego: Pets, casas, cosas que se usan, tienda. Solo datos, sin dibujo ni pantalla.
'use strict';
const PETS = {
  george: { nombre: 'George', que: 'un gato gris', grupo: 'gatos', voz: 'gato' },
  canela: { nombre: 'Canela', que: 'un gato naranja', grupo: 'gatos', voz: 'gato' },
  tizon: { nombre: 'Tizón', que: 'un gato negro y blanco', grupo: 'gatos', voz: 'gato' },
  luna: { nombre: 'Luna', que: 'una perrita shih tzu', grupo: 'perros', voz: 'perro' },
  toffee: { nombre: 'Toffee', que: 'un perrito marrón y blanco', grupo: 'perros', voz: 'perro' },
  nieve: { nombre: 'Nieve', que: 'un perrito blanco y gris', grupo: 'perros', voz: 'perro' },
  payaso: { nombre: 'Coral', que: 'un pez payaso', grupo: 'mar', voz: 'pez', nada: true },
  cirujano: { nombre: 'Marina', que: 'un pez cirujano azul', grupo: 'mar', voz: 'pez', nada: true },
  conejo: { nombre: 'Trufa', que: 'un conejo', grupo: 'granja', voz: 'conejo' },
  vaca: { nombre: 'Margarita', que: 'una vaca', grupo: 'granja', voz: 'vaca' },
  cerdo: { nombre: 'Rufo', que: 'un cerdito', grupo: 'granja', voz: 'cerdo' },
  oveja: { nombre: 'Nube', que: 'una oveja', grupo: 'granja', voz: 'oveja' },
  tigre: { nombre: 'Rayo', que: 'un tigre', grupo: 'selva', voz: 'fiera' },
  mono: { nombre: 'Kiko', que: 'un mono', grupo: 'selva', voz: 'mono' },
  leon: { nombre: 'Leo', que: 'un león', grupo: 'sabana', voz: 'fiera' },
  elefante: { nombre: 'Nilo', que: 'un elefante', grupo: 'sabana', voz: 'elefante' },
  jirafa: { nombre: 'Lola', que: 'una jirafa', grupo: 'sabana', voz: 'jirafa' }
};
const GRUPOS = { gatos: ['Gatos', 'casa'], perros: ['Perros', 'casa'], mar: ['Mar', 'agua'], granja: ['Granja', 'granja'], selva: ['Selva', 'selva'], sabana: ['Sabana', 'sabana'] };
const NECESIDADES = { comida: 'Comida', agua: 'Bebida', sueno: 'Descanso', diversion: 'Diversión', limpieza: 'Limpieza' };

/* Cada cosa: texto de lo que se hace, accion (animacion), sitio donde se coloca el Pet (dx, dy en pixeles gordos, alza = lo que sube),
   segundos y lo que da. mini = tarea de la casa que abre. panel = ventana que abre. */
const USOS = {
  cuenco: { v: 'Comer', a: 'comer', dx: -26, dy: 1, seg: 5, da: { comida: 45 }, gasta: 'comida' },
  bebedero: { v: 'Beber', a: 'beber', dx: -26, dy: 1, seg: 4, da: { agua: 50 }, gasta: 'agua' },
  cama: { v: 'Dormir', a: 'dormir', dy: 3, alza: 11, da: {}, mini: 'cama' },
  sillon: { v: 'Leer un cuento', a: 'leer', dy: 3, alza: 14, seg: 9, da: { diversion: 28, sueno: 6 } },
  escritorio: { v: 'Jugar al ordenador', a: 'ordenador', dx: -20, dy: 10, seg: 9, da: { diversion: 32 } },
  rascador: { v: 'Rascar', a: 'aranar', dx: -24, dy: 5, seg: 4, da: { diversion: 22 } },
  pelota: { v: 'Jugar a la pelota', a: 'pelota', dx: -34, dy: 1, seg: 7, da: { diversion: 34 } },
  caja: { mini: 'juguetes' },
  encimera: { mini: 'cocinar' },
  nevera: { v: 'Picar algo', a: 'comer', dx: -30, dy: 9, seg: 4, da: { comida: 14 } },
  armario: { panel: 'ropa', v: 'Abrir el vestidor' },
  libreria: { v: 'Leer un cuento', a: 'leer', dy: 13, seg: 9, da: { diversion: 28 } },
  banera: { v: 'Bañarse', a: 'banar', dy: -1, alza: 9, seg: 7, da: { limpieza: 60 }, mini: 'frotar' },
  lavabo: { v: 'Lavarse la cara', a: 'lavarse', dx: -24, dy: 7, seg: 4, da: { limpieza: 22 } },
  lavadora: { mini: 'lavadora' },
  huerto: { mini: 'regar' },
  fuente: { v: 'Beber', a: 'beber', dx: -30, dy: 4, seg: 4, da: { agua: 45 } },
  tumbona: { v: 'Echarse al sol', a: 'dormir', dy: 2, alza: 8, da: {} },
  castillo: { v: 'Dormir', a: 'dormir', dy: 3, da: {} },
  algas: { v: 'Comer', a: 'comer', dx: -24, dy: 3, seg: 5, da: { comida: 45 }, gasta: 'comida' },
  burbujero: { v: 'Tomar burbujas', a: 'beber', dx: -20, dy: 3, seg: 5, da: { agua: 50, limpieza: 10 } },
  cofre: { v: 'Curiosear el cofre', a: 'aranar', dx: -30, dy: 4, seg: 6, da: { diversion: 32 } },
  esponja: { v: 'Limpiarse', a: 'lavarse', dx: -20, dy: 4, seg: 6, da: { limpieza: 50 }, mini: 'cristal' },
  anemona: { v: 'Dormir', a: 'dormir', dy: 3, da: {} },
  caracola: { v: 'Escuchar la caracola', a: 'mirar', dx: -28, dy: 3, seg: 7, da: { diversion: 28 } },
  tronco: { v: 'Leer un cuento', a: 'leer', dy: 3, alza: 9, seg: 9, da: { diversion: 28 } },
  cascada: { v: 'Ducharse', a: 'banar', dy: 6, seg: 7, da: { limpieza: 60 } },
  frutal: { v: 'Comer fruta', a: 'comer', dx: 4, dy: 9, seg: 5, da: { comida: 45 }, gasta: 'comida' },
  nido: { v: 'Dormir', a: 'dormir', dy: 1, alza: 4, da: {}, mini: 'cama' },
  charca: { v: 'Beber', a: 'beber', dx: -36, dy: 1, seg: 4, da: { agua: 50 } },
  columpio: { v: 'Columpiarse', a: 'columpio', dy: 2, alza: 13, seg: 8, da: { diversion: 34 } },
  hierba: { v: 'Comer', a: 'comer', dx: -26, dy: 3, seg: 5, da: { comida: 45 }, gasta: 'comida' },
  roca: { v: 'Rascarse en la roca', a: 'aranar', dx: -32, dy: 3, seg: 5, da: { diversion: 24 } },
  barro: { v: 'Rebozarse en el barro', a: 'rodar', dy: 0, seg: 7, da: { diversion: 38, limpieza: 14 } },
  cueva: { v: 'Dormir', a: 'dormir', dy: 5, da: {} },
  heno: { v: 'Comer heno', a: 'comer', dx: -34, dy: 3, seg: 5, da: { comida: 45 }, gasta: 'comida' },
  cubo: { v: 'Ducharse', a: 'banar', dx: -26, dy: 4, seg: 7, da: { limpieza: 60 }, mini: 'frotar' }
};
// numero = el fondo de la version de ordenador al que se parece: asi la ropa va a juego en los dos sitios
const S = (id, nombre, icono, numero, fondo, cosas, mas) => ({ id, nombre, icono, numero, fondo, cosas: cosas.map(([t, x, y]) => ({ t, x, y })), ...mas });
const ENTORNOS = {
  casa: { nombre: 'Casa', salas: [
    S('salon', 'Salón', 'sofa', 11, 'salon', [['escritorio', .17, .04], ['rascador', .5, .03], ['sillon', .82, .08], ['caja', .13, .6]], { alfombra: [.55, .55] }),
    S('cocina', 'Cocina', 'olla', 11, 'cocina', [['encimera', .31, .03], ['nevera', .84, .03], ['cuenco', .4, .5], ['bebedero', .84, .55]]),
    S('dormitorio', 'Dormitorio', 'cama', 8, 'dormitorio', [['cama', .27, .2], ['libreria', .6, .02], ['armario', .87, .03], ['caja', .85, .72]], { alfombra: [.45, .72] }),
    S('bano', 'Baño', 'banera', 11, 'bano', [['lavadora', .14, .03], ['lavabo', .48, .03], ['banera', .7, .5]]),
    S('jardin', 'Jardín', 'flor', 1, 'jardin', [['huerto', .33, .06], ['fuente', .85, .1], ['pelota', .5, .5], ['tumbona', .78, .85]])] },
  agua: { nombre: 'Bajo el agua', nada: true, salas: [
    S('pecera', 'Pecera', 'pez', 14, 'pecera', [['castillo', .78, .35], ['algas', .2, .3], ['burbujero', .48, .45], ['esponja', .16, .85], ['cofre', .7, .95]]),
    S('arrecife', 'Arrecife', 'coral', 12, 'arrecife', [['anemona', .75, .4], ['huerto', .32, .3], ['algas', .9, .9], ['caracola', .4, .9]]),
    S('rio', 'Río', 'ola', 13, 'rio', [['algas', .18, .35], ['burbujero', .5, .4], ['tronco', .78, .7], ['caja', .25, .95]])] },
  selva: { nombre: 'Selva', salas: [
    S('claro', 'Claro', 'hoja', 15, 'selva', [['frutal', .2, .06], ['nido', .74, .15], ['tronco', .3, .62], ['caja', .85, .75]]),
    S('charca', 'Charca', 'gota', 15, 'selva2', [['cascada', .25, .05], ['charca', .72, .3], ['roca', .3, .75]]),
    S('arbol', 'Árbol', 'arbol', 15, 'selva3', [['huerto', .32, .08], ['columpio', .8, .12], ['barro', .45, .75]])] },
  sabana: { nombre: 'Sabana', salas: [
    S('llanura', 'Llanura', 'sol', 16, 'sabana', [['frutal', .2, .05], ['hierba', .78, .2], ['tronco', .3, .65], ['pelota', .75, .8]]),
    S('charca', 'Charca', 'gota', 16, 'sabana2', [['charca', .72, .25], ['cubo', .2, .2], ['barro', .4, .8]]),
    S('cueva', 'Cueva', 'cueva', 16, 'sabana3', [['cueva', .7, .05], ['huerto', .28, .1], ['roca', .22, .75], ['caja', .8, .8]])] },
  granja: { nombre: 'Granja', salas: [
    S('prado', 'Prado', 'flor', 17, 'granja', [['heno', .22, .12], ['bebedero', .78, .3], ['pelota', .4, .7], ['tronco', .78, .85]]),
    S('establo', 'Establo', 'granero', 17, 'establo', [['nido', .27, .15], ['cubo', .6, .08], ['armario', .87, .03], ['caja', .82, .75]]),
    S('huerta', 'Huerta', 'zanahoria', 17, 'granja2', [['huerto', .33, .1], ['fuente', .85, .15], ['barro', .5, .75]])] }
};
const BAJO_TECHO = ['salon', 'cocina', 'dormitorio', 'bano', 'establo'];   // aqui se barren pelusas; al aire libre, hojas
const PAISAJES = { pradera: ['Pradera', 1], bosque: ['Bosque', 2], playa: ['Playa', 4], nieve: ['Nieve', 6] };
const FONDOS = { 1: 'la pradera', 2: 'el bosque', 3: 'el lago', 4: 'la playa', 5: 'el circuito', 6: 'la nieve', 7: 'el espacio', 8: 'dormir', 9: 'una fiesta', 10: 'las nubes', 11: 'estar en casa',
  12: 'el arrecife', 13: 'el río', 14: 'la pecera', 15: 'la selva', 16: 'la sabana', 17: 'la granja' };

const CLASES = { gorro: 'Gorros', cara: 'Gafas', cuello: 'Cuello', cuerpo: 'Cuerpo', espalda: 'Espalda' };
const ROPA_GRATIS = ['redondas', 'jersey', 'panuelo', 'paja', 'peto', 'explorador', 'buceo', 'lana', 'bufanda', 'sol', 'cascabel'];
const ROPA_PRECIO = { marinero: 40, casco: 60, dormir: 45, fiesta: 40, corona: 120, mago: 90, vaquero: 60, navidad: 50, floral: 40, pirata: 80, escafandra: 120, pajarita: 30, flores: 30, medalla: 70, alas: 130, mariposa: 110, capa: 90,
  marinera: 50, noruego: 60, piloto: 90, espacial: 130, salvavidas: 60, pijama: 50, hawaiana: 60, abeja: 90, chaleco: 60, heroe: 100, princesa: 100, esmoquin: 100 };

// Decoracion: hueco, nombre, precio (0 = viene con la casa) y colores
const DECO = {
  papel: { nombre: 'Papel pintado', cosas: {
    huellas: ['Huellas verdes', 0, '#b9d6c4', '#a9cab7'], rayas: ['Rayas crema', 40, '#f0dfc0', '#e6d0aa'], cielo: ['Lunares azules', 40, '#b7d0e2', '#a3c0d6'],
    rosa: ['Corazones rosas', 50, '#efc9cd', '#e3b2b9'], lila: ['Estrellas lilas', 60, '#cfc3e2', '#bdaed6'], melocoton: ['Rombos melocotón', 60, '#f3cba6', '#e9b78a'] } },
  suelo: { nombre: 'Suelo', cosas: { madera: ['Madera miel', 0, '#c58a58', '#ab7244'], nogal: ['Nogal oscuro', 50, '#8f5d3f', '#74482f'], claro: ['Madera clara', 50, '#e0bf8e', '#c8a470'], baldosa: ['Baldosas', 60, '#d9d2c4', '#bfb6a5'] } },
  alfombra: { nombre: 'Alfombra', cosas: { granate: ['Granate', 0, '#b34a63', '#f0c566'], azul: ['Azul mar', 35, '#4a6f8c', '#cfe3ea'], verde: ['Musgo', 35, '#5d8a5a', '#d9e6b8'], arco: ['Arcoíris', 70, '#e8875a', '#7ab5c9'] } },
  sillon: { nombre: 'Sillón', cosas: { verde: ['Verde', 0, '#5d8a72'], mostaza: ['Mostaza', 45, '#d9a441'], coral: ['Coral', 45, '#d9705a'], azul: ['Azul noche', 45, '#4b5f96'] } },
  cama: { nombre: 'Colcha', cosas: { azul: ['Azul', 0, '#5f86b8'], fresa: ['Fresa', 45, '#cf5f74'], menta: ['Menta', 45, '#69a98a'], lila: ['Lila', 45, '#8f77b8'] } },
  paisaje: { nombre: 'Vistas del jardín', cosas: { pradera: ['Pradera', 0, '#8cbf6a', '#cdeaf0'], bosque: ['Bosque', 80, '#4f8a5b', '#bfe0d0'], playa: ['Playa', 90, '#eed9a0', '#8fd3e0'], nieve: ['Nieve', 90, '#f2f6fa', '#b8d2e8'] } }
};
const ADORNOS = { helecho: ['Helecho', 25], cactus: ['Cactus', 25], girasol: ['Girasol', 30], farol: ['Farol', 45], globos: ['Globos', 35], peluche: ['Osito de peluche', 50], molinillo: ['Molinillo', 30], trofeo: ['Trofeo', 100],
  seta: ['Seta gigante', 40], ancla: ['Ancla', 45], tortuga: ['Tortuga de piedra', 60], arbolito: ['Abeto con luces', 70] };

// Tareas de la casa: titulo, cada cuantas horas vuelve a dar premio, huellas y texto
const FAENAS = {
  cocinar: { nombre: 'Cocinar', cada: 3, da: 3, juego: 'punteria', ayuda: 'Toca cuando la cuchara pase por lo verde.' },
  agua: { nombre: 'Llenar el agua', cada: 3, da: 2, juego: 'mantener', ayuda: 'Mantén el dedo hasta la marca y suelta.' },
  regar: { nombre: 'Regar las plantas', cada: 4, da: 3, juego: 'regar', ayuda: 'Lleva la regadera encima de cada planta.' },
  barrer: { nombre: 'Barrer', cada: 8, da: 3, juego: 'frotar', ayuda: 'Pasa la escoba hasta dejar el suelo limpio.' },
  frotar: { nombre: 'Frotar con jabón', cada: 8, da: 3, juego: 'frotar', ayuda: 'Frota hasta que no quede barro.' },
  cama: { nombre: 'Hacer la cama', cada: 14, da: 3, juego: 'frotar', ayuda: 'Alisa las arrugas con el dedo.' },
  juguetes: { nombre: 'Recoger los juguetes', cada: 8, da: 3, juego: 'arrastrar', ayuda: 'Arrastra cada juguete a la cesta.' },
  lavadora: { nombre: 'Poner la lavadora', cada: 20, da: 3, juego: 'arrastrar', ayuda: 'Mete la ropa en la lavadora.' },
  cristal: { nombre: 'Limpiar el cristal', cada: 8, da: 3, juego: 'frotar', ayuda: 'Frota las manchas del cristal.' }
};
if (typeof module !== 'undefined') module.exports = { PETS, GRUPOS, NECESIDADES, USOS, ENTORNOS, PAISAJES, FONDOS, CLASES, ROPA_GRATIS, ROPA_PRECIO, DECO, ADORNOS, FAENAS };
