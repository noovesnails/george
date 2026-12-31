// La ventana «Crea tu Pet». Dos caminos: que lo dibuje nuestro servidor con IA a partir de fotos, o traer las tiras hechas en ChatGPT.
// El primero solo aparece si hay servidor (window.PETS_SERVIDOR). La llave de la IA vive alli, nunca aqui.
'use strict';
const CrearPet = {
  conFotos: false, tiras: [], vuelta: [], perro: false, largo: false, pelo: null, trabajo: '', montado: null,
  // En iPhone no sale hasta tener el cobro de Apple: alli no se puede pedir una clave comprada fuera.
  get servidor() { const s = window.PETS_SERVIDOR; return window.Capacitor?.getPlatform?.() !== 'ios' && typeof s === 'string' && (/^https:\/\//.test(s) || /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(s)) ? s.replace(/\/$/, '') : ''; },
  el(t, p, ...h) { const e = Object.assign(document.createElement(t), p); e.append(...h); return e; },
  abrir() {
    const el = this.el, caja = $('crear'); this.tiras = Array(6).fill(null); this.vuelta = Array(6).fill(false); this.montado = null; this.conFotos = false; this.pelo = null; this.trabajo = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
    this.aviso = el('p', { className: 'aviso' }); this.aviso.setAttribute('role', 'status');
    const animal = el('fieldset', {}, el('legend', { textContent: tr('crear.animal') }), el('div', { className: 'opciones' }, ...[[tr('crear.gato'), false], [tr('crear.perro'), true]].map(([t, v]) => { const i = el('input', { type: 'radio', name: 'cp-animal', checked: v === this.perro }); i.onchange = () => { this.perro = v; if (this.pelo) this.pelo.hidden = !v; }; return el('label', {}, i, el('span', { textContent: t })); })));
    this.muestra = el('div', { className: 'muestra', hidden: true }); this.mios = el('div', {});
    caja.replaceChildren(animal, ...(this.servidor ? [this.conIA()] : []), this.aMano(), this.aviso, this.muestra, this.mios); this.pintarMios(); $('d-crear').showModal(); $('d-crear').scrollTop = 0;
  },
  di(t, mal) { this.aviso.textContent = t; this.aviso.classList.toggle('mal', !!mal); if (t) this.aviso.scrollIntoView({ block: 'nearest' }); },

  // ---- Con IA, desde nuestro servidor ----
  conIA() {
    const el = this.el, mia = typeof Cuenta === 'object' ? Cuenta.claveFotos : '', play = window.PETS_CANAL === 'play';
    const fotos = el('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp', multiple: true, id: 'cp-fotos' }), clave = el('input', { type: 'text', className: 'campo', id: 'cp-clave', autocomplete: 'off', placeholder: 'PETS-…', value: mia });
    const acepto = el('input', { type: 'checkbox', id: 'cp-acepto' }), adulto = el('input', { type: 'checkbox', id: 'cp-adulto' }), va = el('button', { type: 'button', className: 'fuerte', textContent: tr('crear.dibujar') });
    const casilla = (i, t) => el('label', { className: 'casilla' }, i, el('span', { textContent: t }));
    this.pelo = el('fieldset', { id: 'cp-pelo', hidden: !this.perro }, el('legend', { textContent: tr('crear.pelo') }), el('div', { className: 'opciones' }, ...[[tr('crear.corto'), false], [tr('crear.largo'), true]].map(([t, v]) => { const i = el('input', { type: 'radio', name: 'cp-pelo', checked: v === this.largo }); i.onchange = () => { this.largo = v; }; return el('label', {}, i, el('span', { textContent: t })); })));
    const listo = () => { va.disabled = !(acepto.checked && adulto.checked && fotos.files.length && clave.value.trim()); }; for (const i of [acepto, adulto, fotos]) i.addEventListener('change', listo); clave.addEventListener('input', listo); listo();
    va.onclick = async () => {
      if (fotos.files.length > 3) { this.di(tr('crear.entre'), true); return; }
      const mio = this.trabajo, sigue = () => mio === this.trabajo && $('d-crear').open; va.disabled = true; this.tiras = Array(6).fill(null); this.vuelta = Array(6).fill(false); this.muestra.hidden = true;
      try {
        const l = []; for (const f of fotos.files) l.push(await this.encoger(f));
        const falta = await this.dibujar({ licencia: clave.value.trim(), pelo: !this.perro ? 'gato' : this.largo ? 'largo' : 'corto', fotos: l }, sigue); if (!sigue()) return;
        this.conFotos = true; await this.verlo(); this.di(falta || tr('crear.listo'), !!falta);
      } catch (e) { if (sigue()) this.di(e.message, true); } listo();
    };
    return el('section', { className: 'seguro' }, el('h3', { textContent: tr('crear.conFotos') }), el('p', { textContent: tr('crear.fotosTexto') }), this.pelo, el('label', { htmlFor: 'cp-fotos', textContent: tr('crear.fotos') }), fotos,
      ...(mia ? [] : play ? [el('p', { textContent: tr('crear.seCompra') })] : [el('label', { htmlFor: 'cp-clave', textContent: tr('crear.clave') }), clave]),
      casilla(acepto, tr('crear.acepto')), casilla(adulto, tr('crear.adulto')), va);
  },
  /** Pide las 6 tiras. La primera sale de las fotos y las demas de ese dibujo, para que siempre sea el mismo. Si una sale mal, la repite una vez.
      Devuelve '' o lo que ha faltado; sin las dos imprescindibles, falla. */
  async dibujar(pedido, sigue) {
    let base = null, falta = '';
    for (let i = 0; i < 6; i++) for (let vez = 0; vez < 2; vez++) {
      if (!sigue()) return '';
      this.di(tr('crear.dibujando', { postura: Idioma.medio(Propios.TIRAS[i][0]), n: i + 1, total: 6 }));
      const { fotos, ...d } = pedido, r = await fetch(this.servidor + '/api/pet/tira', { method: 'POST', credentials: 'omit', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...d, trabajo: this.trabajo, tira: i, acepto: true, adulto: true, ...(i ? { base } : { fotos }) }) }).catch(() => null), j = await r?.json().catch(() => null);
      if (!sigue()) return '';
      if (!r?.ok || typeof j?.imagen !== 'string') {
        const t = tr('crear.err.' + (['licencia', 'tope', 'foto', 'espera', 'apagado'].includes(j?.error) ? j.error : 'otro'));
        if (i > 1) return t + ' ' + tr('crear.puedes'); throw new Error(t);
      }
      try {
        const tipo = j.imagen.startsWith('/9j/') ? 'image/jpeg' : j.imagen.startsWith('UklG') ? 'image/webp' : 'image/png', b = new Blob([Uint8Array.from(atob(j.imagen), c => c.charCodeAt(0))], { type: tipo });
        this.tiras[i] = Propios.separar(await Propios.abrir(b)); if (!i) base = this.modelo(this.tiras[0][0]); break;
      } catch { if (vez) { if (Propios.TIRAS[i][2]) throw new Error(tr('crear.malDibujo')); falta = tr('crear.casiListo'); } }
    }
    return falta;
  },
  /** La primera figura, sobre magenta y pequena: es el modelo de las demas tiras. */
  modelo(f) { const c = lienzoDe(496, 384), g = c.getContext('2d'), k = Math.min(440 / f.width, 340 / f.height); g.fillStyle = '#ff00ff'; g.fillRect(0, 0, 496, 384); g.imageSmoothingQuality = 'high'; g.drawImage(f, (496 - f.width * k) / 2, (384 - f.height * k) / 2, f.width * k, f.height * k); return c.toDataURL('image/png'); },
  /** Foto pequena (la IA pide menos de 512 puntos) y sin datos ocultos: ni lugar ni fecha. */
  async encoger(f) { const c = await Propios.abrir(f), k = Math.min(1, 508 / Math.max(c.width, c.height)), r = lienzoDe(c.width * k, c.height * k), g = r.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, r.width, r.height); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, r.width, r.height); return r.toDataURL('image/jpeg', .9); },

  // ---- Con tiras de ChatGPT ----
  aMano() {
    const el = this.el, l = el('ol', { className: 'tiras' });
    Propios.TIRAS.forEach(([t, , falta], i) => {
      const copia = el('button', { type: 'button', textContent: tr('crear.copiar') }), sube = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', id: 'cp-t' + i, className: 'oculto' }), trae = el('button', { type: 'button', textContent: tr('crear.traer') }), estado = el('small', { textContent: tr(falta ? 'crear.imprescindible' : 'crear.mejora') }), gira = el('button', { type: 'button', textContent: tr('crear.vuelta'), hidden: true });
      const postura = Idioma.medio(t); sube.setAttribute('aria-label', tr('crear.imagenDe', { postura })); sube.tabIndex = -1; trae.setAttribute('aria-label', tr('crear.traerDe', { postura })); copia.setAttribute('aria-label', tr('crear.copiarDe', { postura }));
      copia.onclick = async () => { try { await navigator.clipboard.writeText(Propios.texto(i, this.perro)); this.di(tr(i ? 'crear.copiado' : 'crear.copiadoFotos')); } catch { this.di(tr('crear.noCopia', { texto: Propios.texto(i, this.perro) }), true); } };
      trae.onclick = () => sube.click(); gira.onclick = () => { this.vuelta[i] = !this.vuelta[i]; this.verlo(); };
      sube.onchange = async () => { const f = sube.files[0]; sube.value = ''; if (!f) return; this.di(tr('crear.recortando')); await new Promise(r => setTimeout(r, 30)); try { this.tiras[i] = Propios.separar(await Propios.abrir(f)); estado.textContent = tr('crear.puesta'); gira.hidden = false; this.di(''); await this.verlo(); } catch (e) { this.di(`${t}: ${e.message}`, true); } };
      l.append(el('li', {}, el('div', {}, el('b', { textContent: t }), estado), el('div', { className: 'dos' }, copia, trae, gira), sube));
    });
    const d = el('details', { open: !this.servidor }, el('summary', { textContent: tr('crear.chatgpt') }), el('p', { textContent: tr('crear.chatgptTexto') }), l); return d;
  },

  // ---- Verlo y guardarlo ----
  async verlo() {
    if (!this.tiras[0] || !this.tiras[1]) { this.muestra.hidden = true; return; }
    const el = this.el, comun = await Dibujos.pedir('george').then(() => Dibujos.hojas.george.img); this.montado = Propios.montar(this.tiras, this.vuelta, comun);
    const c = lienzoDe(660, 510), g = c.getContext('2d'), nombre = el('input', { type: 'text', className: 'campo', maxLength: 14, id: 'cp-nombre', autocomplete: 'off', value: $('cp-nombre')?.value || '' }), va = el('button', { type: 'button', className: 'fuerte', textContent: tr('crear.aCasa') }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', tr('crear.moviendose'));
    clearInterval(this.reloj); let k = 0; const at = this.montado, pinta = () => { if (!$('d-crear').open) { clearInterval(this.reloj); return; } const f = [0, 1, 2, 4, 6][Math.floor(k / 14) % 5]; g.clearRect(0, 0, 660, 510); g.imageSmoothingEnabled = false; g.drawImage(at, k % 7 * 220, f * 170, 220, 170, 0, 0, 660, 510); k++; }; pinta(); if (!poco.matches) this.reloj = setInterval(pinta, 170);
    va.onclick = async () => {
      const t = Juego.limpiarNombre(nombre.value) || tr(this.perro ? 'crear.miPerro' : 'crear.miGato'); let id;
      try { id = Propios.guardar(this.montado, t, this.perro, this.conFotos ? this.trabajo : ''); } catch (e) { this.di(e.message, true); return; }
      $('d-crear').close(); await mudar(id); Ajustes.rehacer();
    };
    this.muestra.replaceChildren(c, el('label', { htmlFor: 'cp-nombre', textContent: tr('aj.comoSeLlama') }), nombre, va); this.muestra.hidden = false; this.muestra.scrollIntoView({ block: 'nearest' });
  },
  pintarMios() {
    const el = this.el; this.mios.replaceChildren(...(Propios.lista.length ? [el('h3', { textContent: tr('crear.tusPets') })] : []), ...Propios.lista.map(p => {
      const quita = el('button', { type: 'button', textContent: tr('borrar') }), fila = el('div', { className: 'mio' }, retrato(p.id), el('b', { textContent: Juego.nombre(p.id) }), quita); quita.setAttribute('aria-label', tr('crear.borrarA', { nombre: Juego.nombre(p.id) }));
      quita.onclick = async () => {
        if (!quita.dataset.seguro) { quita.dataset.seguro = 1; quita.textContent = tr('crear.siBorrar'); this.di(tr('crear.seBorra', { nombre: Juego.nombre(p.id) }), true); return; }
        if (Juego.v.compania.includes(p.id)) Juego.acompanar(p.id); if (Ajustes.v.quien === p.id) await mudar('george'); else await poblar(); Propios.borrar(p.id); Ajustes.rehacer(); this.di(tr('crear.borrado')); this.pintarMios();
      };
      if (p.trabajo && this.servidor) { const b = el('button', { type: 'button', textContent: tr('crear.avisar') }); b.setAttribute('aria-label', tr('crear.avisarDe', { nombre: Juego.nombre(p.id) })); b.onclick = async () => { const r = await fetch(this.servidor + '/api/pet/aviso', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ trabajo: p.trabajo }) }).catch(() => null); this.di(r?.ok ? tr('crear.gracias') : tr('crear.noEnviado'), !r?.ok); }; fila.append(b); }
      return fila;
    }));
  }
};
