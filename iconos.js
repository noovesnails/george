// Iconos dibujados a pixeles. '#' usa el color del texto; las letras, un color propio.
'use strict';
const TINTES = { r: '#e8596a', y: '#f0b32b', b: '#4f9bc4', g: '#4f9a5b', w: '#fffaf0', o: '#e8875a', n: '#a5673c', p: '#f2a5b8', k: '#3a2c30', l: '#9fd3e6', c: '#c9b9a0' };
const ICONOS = {
  tareas: '.#########.|#wwwwwwwww#|#wgwkkkkkw#|#ggwwwwwww#|#wgwkkkkkw#|#wwwwwwwww#|#wgwkkkkww#|#ggwwwwwww#|#wgwkkkkkw#|#wwwwwwwww#|.#########.',
  ropa: '...##.##...|.###rrr###.|#rr#rrr#rr#|#rrrrrrrrr#|#rrrrrrrrr#|.##rrrrr##.|..#ryryr#..|..#rrrrr#..|..#rrrrr#..|..#rrrrr#..|..#######..',
  tienda: '.#########.|#rwrwrwrwr#|#rwrwrwrwr#|#rwrwrwrwr#|.#########.|.#wwwwwww#.|.#wnnwllw#.|.#wnnwllw#.|.#wnnwwww#.|.#wnnwwww#.|.#########.',
  ajustes: '...........|##.######..|#yy#.......|##.######..|...........|######.###.|.....#yy#..|######.###.|...........|##.######..|#yy#.......',
  huella: '...........|..##...##..|..##...##..|......#....|##.......##|##..###..##|...#####...|..#######..|..#######..|...##.##...|...........',
  comida: '.....c.c...|....c.c....|...........|..nnnnnnn..|.nncnncnnn.|###########|#rrrrrrrrr#|.#rrwwwrr#.|.#rrrrrrr#.|..#######..|...........',
  agua: '.....#.....|....#b#....|....#b#....|...#bbb#...|..#bbbbb#..|..#blbbb#..|.#blbbbbb#.|.#blbbbbb#.|..#bbbbb#..|...#####...|...........',
  sueno: '...........|...####....|..#yy#.....|.#yy#......|.#yy#..###.|.#yy#...#..|.#yyy#.###.|..#yyy#....|...#yyyy#..|....####...|...........',
  diversion: '...#####...|..#rrwww#..|.#rrrwwbb#.|#rrrwwwbbb#|#rrrwwbbbb#|#rrwwwbbbb#|#rrwwwbbbb#|#wwwwwbbbb#|.#wwyywbb#.|..#yyyww#..|...#####...',
  limpieza: '......##...|.##..#ll#..|#ll#.#wl#..|#wl#..##...|.##........|....###....|...#lll#...|..#lwlll#..|..#lllll#..|...#lll#...|....###....',
  radiante: '..#######..|.#yyyyyyy#.|#yykyyykyy#|#ykkyyykky#|#yyyyyyyyy#|#ypyyyyypy#|#ykkkkkkky#|#yykrrrkyy#|#yyykkkyyy#|.#yyyyyyy#.|..#######..',
  contento: '..#######..|.#yyyyyyy#.|#yyyyyyyyy#|#yykyyykyy#|#yykyyykyy#|#yyyyyyyyy#|#ykyyyyyky#|#yykyyykyy#|#yyykkkyyy#|.#yyyyyyy#.|..#######..',
  tranquilo: '..#######..|.#yyyyyyy#.|#yyyyyyyyy#|#yykyyykyy#|#yykyyykyy#|#yyyyyyyyy#|#yyyyyyyyy#|#yykkkkkyy#|#yyyyyyyyy#|.#yyyyyyy#.|..#######..',
  mustio: '..#######..|.#lllllll#.|#lllllllll#|#lkklllkkl#|#llkkllkll#|#lllllllll#|#lllkkklll#|#llklllkll#|#lllllllll#|.#lllllll#.|..#######..',
  sofa: '...........|..#######..|.#ggggggg#.|.#ggggggg#.|###ggggg###|#g#ggggg#g#|#g#######g#|#ggggggggg#|#ggggggggg#|###########|.#.......#.',
  olla: '....###....|..#######..|.#ooooooo#.|###########|#ooooooooo#|#oowwwwooo#|#oooooooooo|.#ooooooo#.|.#ooooooo#.|..#######..|...........',
  cama: '...........|#..........|#..........|#.###......|##www######|#wwww#bbbb#|#######bbb#|#bbbbbbbbb#|###########|#.........#|...........',
  banera: '...##......|..#..#.....|..#........|..#..l.l...|..#.lwlwl..|###########|#wwwwwwwww#|#wwwwwwwww#|.#wwwwwww#.|..#######..|..#.....#..',
  flor: '....###....|..##rrr##..|..#rryrr#..|..##rrr##..|....###....|.....g.....|.gg..g..gg.|..gg.g.gg..|...ggggg...|.....g.....|.....g.....',
  pez: '...........|....####...|#..#oooo##.|##oowooowo#|#oowwooook#|#oowwooooo#|#oowwooooo#|##oowooow#.|#..#oooo#..|....####...|...........',
  coral: '..#...#....|.#p#.#p#...|.#p#.#p#.#.|.#pp#pp##p#|..#ppppppp#|...#ppppp#.|....#ppp#..|....#ppp#..|....#ppp#..|..yyyyyyyy.|yyyyyyyyyyy',
  ola: '...........|...###.....|..#lll##...|.#ll##.#...|.#l#.......|#ll#.....##|#lll#..##l#|#bbbb##bbb#|#bbbbbbbbb#|###########|...........',
  hoja: '.......####|.....##ggg#|...##ggggg#|..#ggggwgg#|.#ggggwggg#|.#gggwggg#.|#gggwgggg#.|#ggwgggg#..|#gwgggg#...|.#####.....|#..........',
  gota: '...........|....###....|..##lll##..|.#lllwwll#.|#lllllllll#|#lwwlllbbl#|#lllllllll#|.#bbbbbbb#.|..#######..|...........|...........',
  arbol: '...#####...|.##ggggg##.|#ggggrgggg#|#grggggggg#|#ggggggrgg#|.##ggggg##.|...##n##...|....#n#....|....#n#....|....#n#....|..#######..',
  sol: '.....y.....|.y.......y.|...#####...|..#yyyyy#..|..#yyyyy#..|y.#yyyyy#.y|..#yyyyy#..|..#yyyyy#..|...#####...|.y.......y.|.....y.....',
  cueva: '....####...|..##cccc##.|.#cccccccc#|#cccc###cc#|#ccc#kkk#c#|#cc#kkkkk##|#cc#kkkkk##|#cc#kkkkk##|#cc#kkkkk##|###########|...........',
  granero: '....###....|..##rrr##..|.#rrwwwrr#.|#rrrwkwrrr#|#rrrwwwrrr#|#rrrrrrrrr#|#rwwwwwwwr#|#rwrwwwrwr#|#rwwrwrwwr#|#rwrwwwrwr#|###########',
  zanahoria: '......g.g..|.....gggg..|......ggg..|.....##gg..|....#oo#...|...#ooo#...|..#oooo#...|..#ooo#....|.#ooo#.....|.#oo#......|..##.......',
  mas: '...........|.....#.....|.....#.....|.....#.....|.....#.....|.#########.|.....#.....|.....#.....|.....#.....|.....#.....|...........',
  escoba: '.........##|........##.|.......##..|......##...|.....##....|...###.....|..#yyy#....|.#yyyyy#...|#yyyyy#....|#y#y#y#....|.#.#.#.....',
  mundo: '...#####...|..#bbgbb#..|.#bbgggbb#.|#bbggggbbb#|#bgggggbbb#|#bbgggbbgb#|#bbbgbbggg#|#bbbbbbggg#|.#bggbbbg#.|..#ggbbb#..|...#####...',
  papel: '.########..|.#wwwwww##.|.#wwwwww###|.#wwwwwwww#|.#w####www#|.#wwwwwwww#|.#w######w#|.#wwwwwwww#|.#w#####ww#|.#wwwwwwww#|.##########',
  candado: '...........|...#####...|..#.....#..|..#.....#..|.#########.|.#yyyyyyy#.|.#yyykyyy#.|.#yyykyyy#.|.#yyyyyyy#.|.#########.|...........'
};
/** Dobla el dibujo redondeando sus escalones. */
function alisar(f) {
  const n = Math.max(...f.map(l => l.length)), v = (x, y) => f[Math.max(0, Math.min(f.length - 1, y))]?.[Math.max(0, Math.min(n - 1, x))] ?? '.', d = [];
  for (let y = 0; y < f.length; y++) { let a = '', b = ''; for (let x = 0; x < n; x++) { const p = v(x, y), A = v(x, y - 1), B = v(x + 1, y), E = v(x - 1, y), F = v(x, y + 1); a += (E === A && E !== F && A !== B ? A : p) + (A === B && A !== E && B !== F ? B : p); b += (F === E && F !== B && E !== A ? E : p) + (B === F && B !== A && F !== E ? B : p); } d.push(a, b); }
  return d;
}
function icono(nombre, lado = 22) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'), f = alisar(alisar(ICONOS[nombre].split('|')));
  const pon = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); };
  pon(s, { viewBox: '0 0 44 44', width: lado, height: lado, 'aria-hidden': 'true', 'shape-rendering': 'crispEdges' });
  f.forEach((l, y) => {
    for (let x = 0; x < l.length;) {
      const c = l[x]; let n = 1; while (l[x + n] === c) n++;
      if (c !== '.') { const r = document.createElementNS(NS, 'rect'); pon(r, { x, y, width: n, height: 1, fill: c === '#' ? 'currentColor' : TINTES[c] }); s.append(r); }
      x += n;
    }
  });
  return s;
}
if (typeof module !== 'undefined') module.exports = { ICONOS };
