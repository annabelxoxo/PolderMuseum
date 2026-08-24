

import { Visueel } from './visueel.js';
import { Klanklandschap } from './audio.js';
import { OBJECTEN, PERSONAS, MAX_KOFFER, COPY } from './data.js';

const $ = (id) => document.getElementById(id);
const minderBeweging = matchMedia('(prefers-reduced-motion: reduce)').matches;

const staat = {
  scherm: 'idle',
  persona: null,
  gekozen: [],
  bezig: false,         
  laatsteActie: Date.now()
};

const RUST_NA = 75_000;   

const beeld = new Visueel();
const klank = new Klanklandschap();
let timers = [];

const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const wisTimers = () => { timers.forEach(clearTimeout); timers = []; };
const meld = (tekst) => { $('melding').textContent = tekst; };

let ondertitelTimer = null;
function ondertitel(tekst, ms = 4200) {
  const el = $('ondertiteling');
  clearTimeout(ondertitelTimer);
  if (!tekst) { el.classList.remove('aan'); return; }
  el.textContent = tekst;
  el.classList.add('aan');
  ondertitelTimer = setTimeout(() => el.classList.remove('aan'), ms);
}

let bedoeldScherm = null;

function toon(id) {
  bedoeldScherm = id;
  document.querySelectorAll('.scherm').forEach((s) => {
    if (s.id === id) {
      s.hidden = false;
      requestAnimationFrame(() => { if (bedoeldScherm === id) s.classList.add('actief'); });
    } else {
      s.classList.remove('actief');
      if (!s.hidden) {
        clearTimeout(s._verbergTimer);
        s._verbergTimer = setTimeout(() => {
          if (bedoeldScherm !== s.id) s.hidden = true;
        }, 1200);
      }
    }
  });
}

function ga(nieuw) {
  wisTimers();
  staat.scherm = nieuw;
  staat.laatsteActie = Date.now();
  ondertitel(null);

  switch (nieuw) {
    case 'idle':    naarIdle();    break;
    case 'intro':   naarIntro();   break;
    case 'persona': naarPersona(); break;
    case 'kamer':   naarKamer();   break;
    case 'sluiten': naarSluiten(); break;
    case 'achter':  naarAchter();  break;
    case 'vertrek': naarVertrek(); break;
    case 'vandaag': naarVandaag(); break;
    case 'route':   naarRoute();   break;
  }
}

function naarIdle() {
  staat.persona = null;
  staat.gekozen = [];
  staat.bezig = false;
  beeld.herstel();
  beeld.zetSfeer(0.3);
  klank.naar('wind', 0.22, 2);
  klank.naar('kamer', 0, 2);
  klank.naar('machine', 0, 2);
  klank.naar('zand', 0, 1);
  $('knop-verder').hidden = true;
  $('s-object').hidden = true;
  openObject = null;
  zelfGeschoven = false;
  toon('s-idle');
  meld('Wat neem je mee. Een installatie van het Poldermuseum Lillo. Raak het scherm aan om te beginnen.');
}

function naarIntro() {
  beeld.zetSfeer(0.55);
  toon('s-intro');
  document.querySelectorAll('#s-intro .regel').forEach((r) => r.classList.remove('zichtbaar'));
  klank.naar('wind', 0.03, 1.4);
  klank.naar('kamer', 0.1, 3);

  const tempo = minderBeweging ? 900 : 2000;
  COPY.intro.forEach((tekst, i) => {
    later(() => {
      $('i' + i).classList.add('zichtbaar');
      if (i === 0) klank.klok(0.6);
    }, 700 + i * tempo);
  });
  meld(COPY.intro.join(' '));
  later(() => ga('persona'), 900 + COPY.intro.length * tempo + 1600);
}

function naarPersona() {
  const lijst = $('personalijst');
  lijst.innerHTML = '';
  PERSONAS.forEach((p) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'persona';
    b.innerHTML = `<span class="pn">${p.naam}, ${p.leeftijd}</span><span class="pr">${p.rol}</span>`;
    b.addEventListener('click', () => {
      if (staat.bezig) return;
      staat.persona = p;
      staat.bezig = true;
      klank.tik(1.1);
      ondertitel(p.intro, 5200);
      later(() => { staat.bezig = false; ga('kamer'); }, minderBeweging ? 900 : 3400);
    });
    lijst.appendChild(b);
  });
  toon('s-persona');
  later(() => lijst.querySelector('button')?.focus(), 700);
  meld('Wie ben jij vandaag? Kies een naam.');
}

let klokStart = 0;
function naarKamer() {
  beeld.toonToneel('kamer');
  beeld.zetSfeer(1);
  klank.naar('kamer', 0.16, 3);
  klank.naar('wind', 0.05, 3);
  bouwObjectlijst();
  tekenKoffer();
  klokStart = Date.now();
  toon('s-kamer');
  $('kamerinstructie').innerHTML = `${COPY.kamer.instructie} <strong>${COPY.kamer.max}</strong>`;


  if (innerWidth < 760 && !$('objectlijst').classList.contains('zichtbaar')) {
    $('knop-lijst').click();
  }

  meld('Je woonkamer. Tien voorwerpen. Je mag er vier meenemen. Gebruik de tabtoets om de voorwerpen te doorlopen.');
}

function bouwObjectlijst() {
  const lijst = $('objectlijst');
  lijst.innerHTML = '';
  OBJECTEN.forEach((o, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'objectknop';
    b.dataset.id = o.id;
    b.dataset.gekozen = 'nee';
    b.textContent = o.naam;
    b.setAttribute('aria-label', `${o.naam}. Voorwerp ${i + 1} van ${OBJECTEN.length}.`);
    b.addEventListener('click', () => opendObject(o.id));
    lijst.appendChild(b);
  });
}

function tekenKoffer() {
  const p = $('plaatsen');
  p.innerHTML = '';
  for (let i = 0; i < MAX_KOFFER; i++) {
    const d = document.createElement('div');
    d.className = 'plaats' + (i < staat.gekozen.length ? ' vol' : '');
    p.appendChild(d);
  }
  $('kofferteller').textContent = `${staat.gekozen.length} van ${MAX_KOFFER}`;
  const over = MAX_KOFFER - staat.gekozen.length;
  if (over === 1) {
    $('kamerinstructie').innerHTML = `<strong>${COPY.kamer.nogEen}</strong>`;
  } else if (over > 1 && staat.gekozen.length > 0) {
    $('kamerinstructie').innerHTML = `Nog <strong>${over} plaatsen</strong>.`;
  }
}


let openObject = null;

function opendObject(id) {
  if (staat.bezig || staat.scherm !== 'kamer') return;
  if (staat.gekozen.includes(id)) return;
  const o = OBJECTEN.find((x) => x.id === id);
  if (!o) return;

  openObject = o;
  const nr = OBJECTEN.indexOf(o) + 1;
  const verhaal = o.verhaal[staat.persona?.id] || Object.values(o.verhaal)[0];
  $('objectnummer').textContent = `Voorwerp ${String(nr).padStart(2, '0')}`;
  $('objectnaam').textContent = o.naam;
  $('objectverhaal').textContent = verhaal;
  $('s-object').hidden = false;
  klank.tik(0.9 + nr * 0.03);
  ondertitel(verhaal, 7000);
  meld(`${o.naam}. ${verhaal}`);

  $('knop-mee').focus();
}


beeld.onKlik = (id) => opendObject(id);

$('knop-mee').addEventListener('click', () => {
  if (!openObject) return;
  const o = openObject;
  staat.gekozen.push(o.id);
  beeld.kies(o.id);

  const knop = document.querySelector(`.objectknop[data-id="${o.id}"]`);
  if (knop) {
    knop.dataset.gekozen = 'ja';
    knop.setAttribute('aria-label', `${o.naam}. Zit in de koffer.`);
  }
  $('s-object').hidden = true;
  openObject = null;
  klank.tik(1.4);
  tekenKoffer();
  meld(`${o.naam} zit in de koffer. ${staat.gekozen.length} van ${MAX_KOFFER}.`);
  staat.laatsteActie = Date.now();


  if (staat.gekozen.length < MAX_KOFFER) {
    document.querySelector('.objectknop[data-gekozen="nee"]')?.focus();
  } else {
    staat.bezig = true;
    later(() => { staat.bezig = false; ga('sluiten'); }, 1200);
  }
});

$('knop-laat').addEventListener('click', () => {
  const id = openObject?.id;
  $('s-object').hidden = true;
  openObject = null;
  staat.laatsteActie = Date.now();
  document.querySelector(`.objectknop[data-id="${id}"]`)?.focus();
});

function naarSluiten() {
  toon('s-sluiten');
  klank.slot();
  klank.naar('kamer', 0.05, 1);
  meld('De koffer sluit. Vier voorwerpen.');
  later(() => ga('achter'), minderBeweging ? 1200 : 3000);
}

function naarAchter() {
  const achter = OBJECTEN.filter((o) => !staat.gekozen.includes(o.id));
  beeld.toonToneel('kamer');
  beeld.begraaf(achter.map((o) => o.id));

  const el = $('achterlijst');
  el.innerHTML = '';
  achter.forEach((o) => {
    const s = document.createElement('span');
    s.textContent = o.naam;
    el.appendChild(s);
  });

  toon('s-achter');
  klank.naar('zand', 0.2, 2.5);
  klank.naar('kamer', 0, 3);
  meld('En dit blijft achter: ' + achter.map((o) => o.naam).join(', ') + '.');

  achter.forEach((o, i) => {
    later(() => el.children[i].classList.add('weg'), 900 + i * (minderBeweging ? 200 : 460));
  });
  later(() => ga('vertrek'), minderBeweging ? 2600 : 7000);
}

function naarVertrek() {
  beeld.startVertrek();
  toon('s-vertrek');
  klank.naar('zand', 0, 2);
  klank.naar('wind', 0.14, 3);
  klank.naar('machine', 0.05, 6);
  $('vertrekondertitel').textContent = '';
  meld('Je loopt de straat uit. Het dorpsgeluid maakt plaats voor machines. De klok slaat één keer.');

  const duur = minderBeweging ? 3500 : 11000;
  later(() => klank.naar('machine', 0.3, 8), 2500);
  later(() => {
    klank.klok(1);
    $('vertrekondertitel').textContent = COPY.vertrek;
    ondertitel('De kerkklok slaat één keer.', 4000);
  }, duur * 0.55);
  later(() => ga('vandaag'), duur);
}

let zelfGeschoven = false;

function naarVandaag() {
  beeld.toonToneel('luchtbeeld');
  beeld.zetJaar(0);
  $('jaarschuif').value = 0;
  $('jaartal').textContent = COPY.vandaag.jaar1966;
  toon('s-vandaag');
  klank.naar('wind', 0.06, 3);
  klank.naar('machine', 0.34, 4);
  meld('Een luchtbeeld van dezelfde plek. Schuif tussen 1966 en vandaag. Hier stond jouw huis.');

  if (minderBeweging) {
    beeld.zetJaar(1);
    $('jaarschuif').value = 100;
    werkJaartalBij(1);
  } else {
    let k = 0;
    const stap = () => {
      if (zelfGeschoven) return;                     
      k += 0.012;
      beeld.zetJaar(Math.min(1, k));
      $('jaarschuif').value = Math.round(Math.min(1, k) * 100);
      werkJaartalBij(k);
      if (k < 1) requestAnimationFrame(stap);
    };
    later(() => requestAnimationFrame(stap), 1400);
  }
  later(() => { $('knop-verder').hidden = false; }, 9000);
}

function werkJaartalBij(k) {
  $('jaartal').textContent = k < 0.5 ? COPY.vandaag.jaar1966 : COPY.vandaag.jaar2026;
}

$('jaarschuif').addEventListener('input', (e) => {
  zelfGeschoven = true;
  const k = e.target.value / 100;
  beeld.zetJaar(k);
  werkJaartalBij(k);
  staat.laatsteActie = Date.now();
});

$('knop-verder').addEventListener('click', () => ga('route'));

function naarRoute() {
  const lijst = $('routelijst');
  lijst.innerHTML = '';
  staat.gekozen.forEach((id, i) => {
    const o = OBJECTEN.find((x) => x.id === id);
    const d = document.createElement('div');
    d.className = 'routeregel';
    d.style.animationDelay = (i * 0.16) + 's';
    d.innerHTML = `<b>${o.naam}</b><i>${o.kamer}</i>`;
    lijst.appendChild(d);
  });
  toon('s-route');
  klank.naar('machine', 0, 3);
  klank.naar('wind', 0.2, 4);
  later(() => klank.klok(0.35), 1200);
  meld('Je vier voorwerpen bestaan echt en staan in dit museum: ' +
    staat.gekozen.map((id) => {
      const o = OBJECTEN.find((x) => x.id === id);
      return `${o.naam}, ${o.kamer}`;
    }).join('. ') + '.');
  later(() => $('knop-opnieuw').focus(), 1400);
}

$('knop-opnieuw').addEventListener('click', () => ga('idle'));


function beginBijAanraking(e) {
  if (staat.scherm !== 'idle' || staat.bezig) return;
  if (e.target.closest('button')) return;
  klank.start();
  klank.zetAan(geluidAan);
  ga('intro');
}
addEventListener('pointerdown', beginBijAanraking);

addEventListener('keydown', (e) => {
  staat.laatsteActie = Date.now();
  if (e.key === 'Escape' && !$('s-object').hidden) {
    e.preventDefault();
    $('knop-laat').click();
    return;
  }
  if ((e.key === ' ' || e.key === 'Enter') && staat.scherm === 'idle') {
    e.preventDefault();
    klank.start();
    klank.zetAan(geluidAan);
    ga('intro');
  }
});


let lijstZichtbaar = false;
$('knop-lijst').addEventListener('click', (e) => {
  lijstZichtbaar = !lijstZichtbaar;
  $('objectlijst').classList.toggle('zichtbaar', lijstZichtbaar);
  e.currentTarget.setAttribute('aria-pressed', String(lijstZichtbaar));
  meld(lijstZichtbaar ? 'Lijstweergave aan.' : 'Lijstweergave uit.');
});

let geluidAan = true;
$('knop-geluid').addEventListener('click', (e) => {
  geluidAan = !geluidAan;
  klank.zetAan(geluidAan);
  e.currentTarget.setAttribute('aria-pressed', String(geluidAan));
  e.currentTarget.textContent = geluidAan ? 'Geluid aan' : 'Geluid uit';
});


const UREN = ['nul', 'één', 'twee', 'drie'];
const TIENTALLEN = { 0: '', 10: 'tien', 20: 'twintig', 30: 'dertig', 40: 'veertig', 50: 'vijftig' };

function klokTekst() {
  const verlopen = (Date.now() - klokStart) / 1000;
  const totaal = 160 - Math.min(155, verlopen * 0.9);   
  const u = Math.floor(totaal / 60);
  const mAf = Math.floor((totaal % 60) / 10) * 10;
  if (u === 0 && mAf === 0) return 'Nog een paar minuten';
  if (u === 0) return `Nog ${TIENTALLEN[mAf]} minuten`;
  const uu = u === 1 ? 'één uur' : `${UREN[u]} uur`;
  return mAf === 0 ? `Nog ${uu}` : `Nog ${uu} en ${TIENTALLEN[mAf]} minuten`;
}

setInterval(() => {
  if (staat.scherm === 'kamer') $('klok').textContent = klokTekst();
}, 1000);


['pointerdown', 'keydown', 'input'].forEach((ev) =>
  addEventListener(ev, () => { staat.laatsteActie = Date.now(); }, { passive: true })
);

setInterval(() => {
  const bezigMetVerhaal = ['idle', 'sluiten', 'achter', 'vertrek'].includes(staat.scherm);
  if (!bezigMetVerhaal && Date.now() - staat.laatsteActie > RUST_NA) ga('idle');
}, 2000);


ga('idle');


const vraag = new URLSearchParams(location.search).get('scherm');
if (vraag) {
  if (['achter', 'vertrek', 'vandaag', 'route', 'sluiten'].includes(vraag)) {
    staat.persona = PERSONAS[0];
    staat.gekozen = OBJECTEN.slice(0, MAX_KOFFER).map((o) => o.id);
    staat.gekozen.forEach((id) => beeld.kies(id));
  }
  klank.start();
  ga(vraag);
}
