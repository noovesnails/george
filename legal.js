// El apartado «Legal» de Ajustes: aviso legal, privacidad y condiciones de uso, dentro de la app y sin internet.
// Los textos estan en textos/, en las claves leg.*. Cuentan lo que la app hace HOY: si se encienden «Mi cuenta», las compras o los Pets con IA, o la app web cambia de alojamiento (hoy, GitHub), hay que cambiarlos ANTES.
'use strict';
const Legal = {
  EMPRESA: ['NUPEVE OE', 'Calle Julio Just 9, 8', '46120 Alboraya (Valencia)'], NIF: 'E72881188', CORREO: 'hello@todopaw.com', FECHA: '2026-12-31',
  WEB: 'https://www.todopaw.com',
  RUTAS: {                                                 // las paginas de la web, iguales que en sitio/paginas/rutas.mjs
    aviso: { en: '/legal-notice/', es: '/es/aviso-legal/', fr: '/fr/mentions-legales/', it: '/it/note-legali/', de: '/de/impressum/' },
    privacidad: { en: '/privacy/', es: '/es/privacidad/', fr: '/fr/confidentialite/', it: '/it/privacy/', de: '/de/datenschutz/' },
    condiciones: { en: '/terms/', es: '/es/condiciones/', fr: '/fr/conditions/', it: '/it/condizioni/', de: '/de/agb/' }
  },
  // «#» es un titulo, «@» los datos de la empresa; lo demas, un parrafo
  DOCS: {
    aviso: ['#quien', '@', '#que', 'queTexto', '#dibujos', 'dibujosTexto', '#problema', 'problemaTexto'],
    privacidad: ['corto', '#responsable', '@', '#guarda', 'guarda1', 'guarda2', 'guarda3', 'guarda4', '#permisos', 'permisos1', 'permisos2', 'permisos3', 'permisos4', '#otros', 'otros1', 'otros2', 'otros3', '#borrar', 'borrarTexto', '#derechos', 'derechosTexto', '#cambios', 'cambiosTexto'],
    condiciones: ['#quien', '@', '#precio', 'precioTexto', 'huellasTexto', '#uso', 'uso1', 'uso2', 'dibujosTexto', '#fallos', 'fallos1', 'fallos2', 'fallos3', '#ley', 'leyTexto']
  },
  abrir(cual) {
    const el = (t, p, ...q) => { const e = Object.assign(document.createElement(t), p); e.append(...q); return e; }, d = document.getElementById('d-legal');
    const empresa = () => { const p = el('p', { className: 'empresa' }); for (const t of [...this.EMPRESA, tr('leg.pais'), tr('leg.nif', { nif: this.NIF })]) p.append(el('span', { textContent: t })); p.append(el('span', {}, tr('leg.correo') + ' ', el('a', { href: 'mailto:' + this.CORREO, textContent: this.CORREO }))); return p; };
    document.getElementById('t-legal').textContent = tr('leg.' + cual);
    document.getElementById('legal').replaceChildren(
      ...this.DOCS[cual].map(k => k === '@' ? empresa() : k[0] === '#' ? el('h3', { textContent: tr('leg.' + k.slice(1)) }) : el('p', { textContent: tr('leg.' + k, { correo: this.CORREO }) })),
      el('p', { className: 'pie-legal' }, el('a', { href: this.WEB + this.RUTAS[cual][Idioma.actual], target: '_blank', rel: 'noopener', textContent: tr('leg.web') })),
      el('p', { className: 'pie-legal', textContent: tr('leg.fecha', { fecha: Idioma.fecha(new Date(this.FECHA + 'T12:00:00'), { day: 'numeric', month: 'long', year: 'numeric' }) }) }));
    d.showModal(); d.scrollTop = 0;
  }
};
