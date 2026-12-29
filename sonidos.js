// Sonidos hechos al momento, sin archivos. Nada suena antes del primer toque ni con los sonidos apagados.
'use strict';
const Sonidos = {
  ctx: null, activo: true, ultimo: 0,
  despertar() {                                            // solo se llama dentro de un toque
    if (!this.activo) return;
    try { this.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state === 'suspended') this.ctx.resume(); } catch { this.ctx = null; }
  },
  /* tono: [segundo, hz] seguidos; f = filtro [tipo, hz, q]; vib = [hz, cuanto]; trem = hz */
  tono({ onda = 'sine', hz, dura, vol = .16, en = 0, f, vib, trem }) {
    const c = this.ctx, t = c.currentTime + en, o = c.createOscillator(), g = c.createGain();
    o.type = onda; hz.forEach(([s, h], i) => (i ? o.frequency.exponentialRampToValueAtTime(h, t + s) : o.frequency.setValueAtTime(h, t)));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.06, dura / 4)); g.gain.setValueAtTime(vol, t + dura * .55); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    if (vib) { const l = c.createOscillator(), a = c.createGain(); l.frequency.value = vib[0]; a.gain.value = vib[1]; l.connect(a).connect(o.frequency); l.start(t); l.stop(t + dura); }
    let fin = o;
    if (f) { const b = c.createBiquadFilter(); b.type = f[0]; b.frequency.value = f[1]; b.Q.value = f[2] || 1; fin = fin.connect(b); }
    if (trem) { const l = c.createOscillator(), a = c.createGain(); l.frequency.value = trem; a.gain.value = .5; const m = c.createGain(); m.gain.value = .5; l.connect(a).connect(m.gain); l.start(t); l.stop(t + dura); fin = fin.connect(m); }
    fin.connect(g).connect(c.destination); o.start(t); o.stop(t + dura + .02);
  },
  ruido({ dura, vol = .12, en = 0, f = ['lowpass', 800, 1], sube }) {
    const c = this.ctx, t = c.currentTime + en, n = Math.ceil(c.sampleRate * dura), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; q.type = f[0]; q.frequency.setValueAtTime(f[1], t); if (sube) q.frequency.exponentialRampToValueAtTime(sube, t + dura); q.Q.value = f[2] || 1;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .03); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    s.connect(q).connect(g).connect(c.destination); s.start(t);
  },
  VOCES: {
    gato(S, k) { S.tono({ onda: 'sawtooth', hz: [[0, 480 * k], [.16, 860 * k], [.5, 430 * k]], dura: .52, vol: .11, f: ['bandpass', 1300, 1.4], vib: [6, 14] }); },
    perro(S, k) { for (const en of [0, .2]) { S.tono({ onda: 'square', hz: [[0, 620 * k], [.09, 300 * k]], dura: .12, vol: .08, en, f: ['lowpass', 1500] }); S.ruido({ dura: .07, vol: .08, en, f: ['bandpass', 1300, 1] }); } },
    pez(S, k) { [0, .11, .2, .33].forEach((en, i) => S.tono({ hz: [[0, (300 + i * 90) * k], [.08, (680 + i * 130) * k]], dura: .1, vol: .12, en })); },
    fiera(S, k) { S.tono({ onda: 'sawtooth', hz: [[0, 95 * k], [.3, 125 * k], [.9, 66 * k]], dura: .95, vol: .15, f: ['lowpass', 520, 2], trem: 26 }); S.ruido({ dura: .85, vol: .05, f: ['lowpass', 420, 1] }); },
    vaca(S, k) { S.tono({ onda: 'sawtooth', hz: [[0, 118 * k], [.25, 165 * k], [1.15, 112 * k]], dura: 1.2, vol: .15, f: ['lowpass', 620, 3], vib: [5, 3] }); },
    mono(S, k) { [0, .16, .32, .46].forEach((en, i) => S.tono({ onda: 'triangle', hz: [[0, (i > 2 ? 760 : 420) * k], [.1, (i > 2 ? 1250 : 640) * k]], dura: .12, vol: .14, en })); },
    elefante(S, k) { S.tono({ onda: 'sawtooth', hz: [[0, 330 * k], [.18, 640 * k], [.6, 720 * k], [.85, 420 * k]], dura: .88, vol: .09, f: ['bandpass', 1100, 2], vib: [18, 26] }); },
    jirafa(S, k) { S.tono({ hz: [[0, 170 * k], [.3, 215 * k], [.8, 150 * k]], dura: .85, vol: .16, vib: [4, 5] }); },
    conejo(S, k) { [0, .13].forEach(en => S.tono({ onda: 'triangle', hz: [[0, 1150 * k], [.06, 1500 * k]], dura: .08, vol: .07, en })); },
    cerdo(S, k) { for (const en of [0, .24]) { S.tono({ onda: 'sawtooth', hz: [[0, 150 * k], [.15, 230 * k]], dura: .17, vol: .11, en, f: ['bandpass', 700, 2], trem: 38 }); S.ruido({ dura: .15, vol: .05, en, f: ['bandpass', 600, 2] }); } },
    oveja(S, k) { S.tono({ onda: 'sawtooth', hz: [[0, 400 * k], [.7, 350 * k]], dura: .75, vol: .1, f: ['bandpass', 1150, 1.5], trem: 11, vib: [11, 22] }); }
  },
  voz(clase, siempre) {                                    // al tocarlo suena a veces, no siempre
    if (!this.activo || !this.ctx || !Object.hasOwn(this.VOCES, clase)) return false;
    const t = this.ctx.currentTime;
    if (!siempre && (Math.random() > .4 || t - this.ultimo < 1.2)) return false;
    this.ultimo = t; try { this.VOCES[clase](this, .92 + Math.random() * .16); } catch { return false; } return true;
  },
  EFECTOS: {
    huella(S) { S.tono({ onda: 'triangle', hz: [[0, 660], [.01, 660]], dura: .1, vol: .1 }); S.tono({ onda: 'triangle', hz: [[0, 990], [.01, 990]], dura: .18, vol: .1, en: .08 }); },
    fiesta(S) { [523, 659, 784, 1046].forEach((h, i) => S.tono({ onda: 'triangle', hz: [[0, h], [.01, h]], dura: .2, vol: .1, en: i * .1 })); },
    toque(S) { S.tono({ hz: [[0, 420], [.05, 520]], dura: .06, vol: .06 }); },
    agua(S) { S.ruido({ dura: .3, vol: .05, f: ['bandpass', 900, 2], sube: 1800 }); },
    comer(S) { [0, .18, .36].forEach(en => S.ruido({ dura: .07, vol: .07, en, f: ['bandpass', 1700, 1] })); },
    escoba(S) { S.ruido({ dura: .16, vol: .05, f: ['highpass', 2200, 1] }); }
  },
  efecto(n) { if (this.activo && this.ctx) try { this.EFECTOS[n](this); } catch { /* sin sonido */ } }
};
