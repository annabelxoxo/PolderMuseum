
const $ = (id) => document.getElementById(id);

export class Visueel {
  constructor() {
    this.gekozen = new Set();
    this.onKlik = () => {};

    this.voorwerpen = [...document.querySelectorAll('.vw')];
    this.voorwerpen.forEach((el) => {
      el.addEventListener('click', () => {
        if (!this.gekozen.has(el.dataset.id)) this.onKlik(el.dataset.id);
      });
    });

    this._parallax();
  }

  /**
   * Laat de lagen een klein beetje meebewegen met de muis.
   * De voorwerpen vooraan schuiven verder dan de muur erachter,
   * en dat geeft diepte aan een platte tekening.
   */
  _parallax() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lagen = [...document.querySelectorAll('#kamer .laag')];
    addEventListener('pointermove', (e) => {
      const x = (e.clientX / innerWidth - 0.5) * 2;
      const y = (e.clientY / innerHeight - 0.5) * 2;
      lagen.forEach((laag) => {
        const d = parseFloat(laag.dataset.diepte);
        laag.style.transform = `translate(${-x * d * 22}px, ${-y * d * 12}px)`;
      });
    }, { passive: true });
  }

  /** Welk toneel staat er: 'kamer', 'vertrek' of 'luchtbeeld'. */
  toonToneel(naam) {
    ['kamer', 'vertrek', 'luchtbeeld'].forEach((n) => {
      $(n).classList.toggle('zichtbaar', n === naam);
    });
  }

  /** 0.3 = schemer (rustscherm), 1 = volle kamer. */
  zetSfeer(k) {
    document.documentElement.style.setProperty('--sfeer', k);
  }

  zetJaar(t) {
    document.documentElement.style.setProperty('--jaar', Math.min(1, Math.max(0, t)));
  }

  /**
   Het voorwerp vliegt naar de koffer.
   De koffer staat op 47% van links en 41% van boven; het voorwerp weet
   zelf waar het staat via zijn eigen --x en --y. Het verschil is de
   afstand die het moet afleggen.
   */
  kies(id) {
    this.gekozen.add(id);
    const el = this.voorwerpen.find((v) => v.dataset.id === id);
    if (!el) return;
    const stand = getComputedStyle(el);
    const dx = 47 - parseFloat(stand.getPropertyValue('--x'));
    const dy = 41 - parseFloat(stand.getPropertyValue('--y'));
    el.style.transform = `translate(${dx * 16}px, ${dy * 10}px) scale(0.2)`;
    el.classList.add('weggenomen');
    setTimeout(() => this._legInKoffer(), 900);
  }

  /** Elk gekozen voorwerp laat een pakje achter in de koffer. */
  _legInKoffer() {
    const doos = $('kofferinhoud');
    const pakje = document.createElement('div');
    pakje.className = 'pakje';
    pakje.style.setProperty('--n', doos.childElementCount);
    doos.appendChild(pakje);
  }

  /** Wat je niet koos, blijft achter en verdwijnt onder het zand */
  begraaf(idLijst) {
    idLijst.forEach((id, i) => {
      const el = this.voorwerpen.find((v) => v.dataset.id === id);
      if (el) setTimeout(() => el.classList.add('begraven'), i * 180);
    });
    $('svg-koffer').classList.add('weg');
    $('kofferinhoud').classList.add('weg');
    requestAnimationFrame(() => $('kamer').classList.add('zandt'));
  }

  /** De straat uit: het hele beeld krimpt naar het verdwijnpunt */
  startVertrek() {
    this.toonToneel('vertrek');
    requestAnimationFrame(() => $('vertrek').classList.add('weglopen'));
  }

  /** Alles terugzetten voor de volgende bezoeker */
  herstel() {
    this.gekozen.clear();
    this.voorwerpen.forEach((el) => {
      el.style.transform = '';
      el.classList.remove('weggenomen', 'begraven');
    });
    $('kofferinhoud').replaceChildren();
    $('kofferinhoud').classList.remove('weg');
    $('svg-koffer').classList.remove('weg');
    $('kamer').classList.remove('zandt');
    $('vertrek').classList.remove('weglopen');
    this.zetJaar(0);
    this.toonToneel('kamer');
  }
}
