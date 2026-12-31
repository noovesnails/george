// Lo que solo existe dentro de las apps de iPhone y Android: widget, Dynamic Island, vibracion y recordatorios.
// En la web no hace nada. La parte del telefono esta en movil/nativo/ (complemento «Casa»).
'use strict';
const Nativo = {
  ultimo: '',
  get casa() { const c = window.Capacitor; return c?.isNativePlatform?.() ? c.Plugins?.Casa || null : null; },
  pide(que, datos = {}) { try { this.casa?.[que]?.(datos)?.catch?.(() => {}); } catch { /* si el telefono no puede, el juego sigue igual */ } },

  empezar() {
    if (!this.casa) return;
    for (const id of ['s-instalar', 's-widget']) document.getElementById(id)?.remove();       // en la app el widget ya viene puesto
    if (window.Capacitor.getPlatform?.() === 'android') {                                      // Android deja ponerlo con un toque
      const s = document.createElement('section'), h = document.createElement('h3'), b = document.createElement('button');
      s.id = 's-widget-app'; h.dataset.t = 'nativo.widget'; b.type = 'button'; b.className = 'fuerte'; b.dataset.t = 'nativo.poner'; b.onclick = () => this.pide('ponWidget');
      s.append(h, b); document.getElementById('d-ayuda')?.append(s); Idioma.pintar(s);
    }
    this.contar(); document.addEventListener('visibilitychange', () => { if (document.hidden) { this.ultimo = ''; this.contar(); } });
  },
  /** El widget recibe solo lo que ensena: cuantas quedan, la siguiente y como esta el Pet. */
  contar() {
    if (!this.casa || !Juego.v) return;
    const r = { ...resumen(), papel: Ajustes.v.papel, tinta: Ajustes.v.tinta, detalle: Ajustes.v.detalle, avisos: this.avisos(), textos: this.textos() }, t = JSON.stringify(r);
    if (t === this.ultimo) return; this.ultimo = t; this.pide('resumen', { json: t, cara: this.cara() });
  },
  /** Lo que escriben el widget y los avisos, en el idioma elegido en la app y no en el del telefono. */
  textos() {
    const n = Tareas.pendientes().length, nombre = Juego.nombre();
    return { idioma: Idioma.actual, tareas: tr('nativo.tareas'), titulo: n ? tr('nativo.quedan', { n }) : tr('nativo.hecho'), espera: tr('nativo.espera', { nombre }) };
  },
  cara() { const c = Dibujos.celda(Juego.quien, [], 0, 0); return c ? c.toDataURL('image/png').split(',')[1] : ''; },
  /** Un recordatorio a las 9 los dias que tienen tareas, como mucho 14 dias. Solo si la persona los ha encendido. */
  avisos() {
    if (!Juego.v.recordar) return [];
    const dias = {}; for (const t of Tareas.pendientes()) if (t.due_date) (dias[t.due_date] ??= []).push(t);
    return Object.keys(dias).sort().map(d => ({ d, a: new Date(d + 'T09:00:00').getTime(), n: dias[d].length })).filter(x => x.a > Date.now()).slice(0, 14)
      .map(x => ({ id: x.d, cuando: x.a, titulo: Juego.nombre(), texto: tr('nativo.aviso', { n: x.n }) }));
  },
  async recordar(v) { if (v && this.casa) { const r = await this.casa.permisoAvisos().catch(() => null); if (!r?.si) return false; } Juego.v.recordar = v; Juego.guardar(); this.contar(); return true; },
  foco(min) { this.pide('foco', { fin: Date.now() + min * 60000, nombre: Juego.nombre(), cara: this.cara(), duerme: tr('nativo.duerme', { nombre: Juego.nombre() }), acaba: tr('foco.fin') }); this.vibrar('toque'); },
  finFoco() { this.pide('finFoco'); },
  /** El telefono pregunta donde dejar el archivo. true solo si de verdad se ha escrito. */
  async guardar(nombre, texto) { try { return (await this.casa.guardar({ nombre, texto }))?.si === true; } catch { return false; } },
  /** El boton Atras de Android: cierra lo que este abierto. Si no hay nada, devuelve false y el telefono sale de la app. */
  atras() {
    const d = [...document.querySelectorAll('dialog[open]')].at(-1); if (d) { d.close(); return true; }
    if (!document.getElementById('menu').hidden) { cerrarMenu(); return true; }
    if (Tour.activo && Tour.n > 0) { Tour.ir(Tour.n - 1); return true; }
    return false;
  },
  vibrar(que) { this.pide('vibrar', { que }); }
};
