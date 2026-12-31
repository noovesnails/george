// Tareas de George: se guardan solo en este dispositivo.
'use strict';
const Tareas = {
  todas: [],
  cargar() { try { const l = JSON.parse(localStorage.getItem('george.tareas')); 
      this.todas = (Array.isArray(l) ? l : []).filter(t => t && typeof t.id === 'string' && typeof t.title === 'string');
      for (const t of this.todas) { for (const k of ['due_date', 'completed_at']) if (typeof t[k] !== 'string') t[k] = null; if (typeof t.created_at !== 'string') t.created_at = ''; }
    } catch { this.todas = []; } },
  guardar() { try { localStorage.setItem('george.tareas', JSON.stringify(this.todas)); return true; } catch { return false; } },
  dia(mas = 0) {
    const d = new Date(); d.setDate(d.getDate() + mas);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  },
  crear(title, due_date, alta) {
    this.todas.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title, priority: alta ? 'high' : 'none', due_date: due_date || null, completed_at: null, created_at: new Date().toISOString() });
    return this.guardar();
  },
  marcar(id) { const t = this.todas.find(x => x.id === id); if (!t) return false; t.completed_at = t.completed_at ? null : new Date().toISOString(); this.guardar(); return !!t.completed_at; },
  quitar(id) { const i = this.todas.findIndex(x => x.id === id); const [t] = this.todas.splice(i, 1); this.guardar(); return () => { this.todas.splice(i, 0, t); this.guardar(); }; },
  pendientes() {
    return this.todas.filter(t => !t.completed_at)
      .sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999') || (b.priority === 'high') - (a.priority === 'high') || a.created_at.localeCompare(b.created_at));
  },
  hechas() { return this.todas.filter(t => t.completed_at).sort((a, b) => b.completed_at.localeCompare(a.completed_at)); },
  paraHoy() { const h = this.dia(); return this.pendientes().filter(t => t.due_date && t.due_date <= h); },
  /** enMedio: si va dentro de una frase, «hoy» y no «Hoy». */
  fecha(d, enMedio = false) {
    const pon = t => (enMedio ? t.charAt(0).toLowerCase() + t.slice(1) : t);
    if (d === this.dia()) return pon(tr('tareas.hoy'));
    if (d === this.dia(1)) return pon(tr('tareas.manana'));
    const t = Idioma.fecha(new Date(d + 'T12:00'), { weekday: 'short', day: 'numeric', month: 'short' });
    return d < this.dia() ? pon(tr('tareas.atrasada', { dia: t })) : enMedio ? t : t[0].toUpperCase() + t.slice(1);
  },
  texto() { return this.pendientes().map(t => `- ${t.title}${t.due_date ? ` (${this.fecha(t.due_date)})` : ''}`).join('\n'); }
};
if (typeof module !== 'undefined') module.exports = { Tareas };
