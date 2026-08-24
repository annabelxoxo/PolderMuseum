
export class Klanklandschap {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.lagen = {};
    this.aan = true;
  }

  /* Browsers staan audio pas toe na een gebruikersactie. */
  start() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.aan ? 0.55 : 0;
    this.master.connect(this.ctx.destination);
    this._bouwLagen();
  }

  zetAan(waarde) {
    this.aan = waarde;
    if (this.master) {
      this.master.gain.linearRampToValueAtTime(
        waarde ? 0.55 : 0, this.ctx.currentTime + 0.25
      );
    }
  }

  /* Ruisbuffer, hergebruikt door verschillende lagen. */
  _ruis() {
    const len = this.ctx.sampleRate * 4;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    return src;
  }

  _laag(naam, node, gain = 0) {
    const g = this.ctx.createGain();
    g.gain.value = gain;
    node.connect(g);
    g.connect(this.master);
    this.lagen[naam] = g;
    return g;
  }

  _bouwLagen() {
    const ctx = this.ctx;

    /*  WIND: zachte, trage ruis. Het dorp in rust. */
    const wind = this._ruis();
    const windF = ctx.createBiquadFilter();
    windF.type = 'bandpass';
    windF.frequency.value = 480;
    windF.Q.value = 0.7;
    wind.connect(windF);
    this._laag('wind', windF, 0.22);
    /*  trage ademhaling in de wind */
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 260;
    lfo.connect(lfoG);
    lfoG.connect(windF.frequency);
    lfo.start();
    wind.start();

    /*  KAMER: laag, warm gebrom. Binnen zijn. */
    const kamer = ctx.createOscillator();
    kamer.type = 'sine';
    kamer.frequency.value = 58;
    this._laag('kamer', kamer, 0);
    kamer.start();

    /*  MACHINE: de haven. Laagfrequent, dreigend. */
    const mruis = this._ruis();
    const mf = ctx.createBiquadFilter();
    mf.type = 'lowpass';
    mf.frequency.value = 150;
    mruis.connect(mf);
    const mosc = ctx.createOscillator();
    mosc.type = 'sawtooth';
    mosc.frequency.value = 34;
    const moscF = ctx.createBiquadFilter();
    moscF.type = 'lowpass';
    moscF.frequency.value = 220;
    mosc.connect(moscF);
    const mSom = ctx.createGain();
    mf.connect(mSom);
    moscF.connect(mSom);
    this._laag('machine', mSom, 0);
    mruis.start();
    mosc.start();

    /*  ZAND: fijne, hoge ruis die wegschuift. */
    const zand = this._ruis();
    const zf = ctx.createBiquadFilter();
    zf.type = 'highpass';
    zf.frequency.value = 2600;
    zand.connect(zf);
    this._laag('zand', zf, 0);
    zand.start();
  }

  /* Zet een laag naar een niveau over een aantal seconden. */
  naar(naam, waarde, seconden = 2) {
    const g = this.lagen[naam];
    if (!g) return;
    g.gain.cancelScheduledValues(this.ctx.currentTime);
    g.gain.setValueAtTime(g.gain.value, this.ctx.currentTime);
    g.gain.linearRampToValueAtTime(waarde, this.ctx.currentTime + seconden);
  }

  /* Kerkklok, FM-synthese met een lange uitklank. */
  klok(sterkte = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const grond = 233; // ± Bes3
    const partialen = [1, 2.01, 2.97, 4.12, 5.43, 6.79];
    const amps    = [1, 0.62, 0.44, 0.28, 0.18, 0.11];
    partialen.forEach((p, i) => {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = grond * p;
      const g = this.ctx.createGain();
      const piek = 0.16 * amps[i] * sterkte;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(piek, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 5.5 - i * 0.55);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 6);
    });
  }

  /* Korte tik bij het aanraken van een voorwerp. */
  tik(hoogte = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(420 * hoogte, t);
    o.frequency.exponentialRampToValueAtTime(180 * hoogte, t + 0.09);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + 0.2);
  }

  /* De koffersloten. Hard, metaalachtig, definitief. */
  slot() {
    if (!this.ctx) return;
    [0, 0.16].forEach((vertraging) => {
      const t = this.ctx.currentTime + vertraging;
      const src = this._ruis();
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(2400, t);
      f.frequency.exponentialRampToValueAtTime(700, t + 0.07);
      f.Q.value = 2.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.34, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      src.connect(f); f.connect(g); g.connect(this.master);
      src.start(t); src.stop(t + 0.2);
    });
  }
}
