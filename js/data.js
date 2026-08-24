
export const PERSONAS = [
  {
    id: 'maria',
    naam: 'Maria',
    leeftijd: 61,
    rol: 'boerin op de Zoutehoeve',
    intro: 'Je bent hier geboren. Je hebt hier je kinderen grootgebracht. Vanavond slaap je ergens anders.'
  },
  {
    id: 'jan',
    naam: 'Jan',
    leeftijd: 9,
    rol: 'zit in het vierde leerjaar',
    intro: 'Ze hebben gezegd dat je nieuwe school groter is. Je hebt niet gevraagd of je vrienden meegaan.'
  },
  {
    id: 'frans',
    naam: 'Frans',
    leeftijd: 44,
    rol: 'waard in café De Zwaan',
    intro: 'Gisteren stond je café voor de laatste keer vol. Niemand heeft betaald, en dat was goed zo.'
  }
];

export const OBJECTEN = [
  {
    id: 'schoollei',
    naam: 'De schoollei',
    kamer: 'Kamer 7 — Het klaslokaal',
    vorm: 'lei',
    plek: [-1.55, 0.93, -1.22],
    verhaal: {
      maria: 'De lei van je jongste. Hij heeft er zijn naam op geschreven en die is er nooit meer helemaal afgegaan.',
      jan: 'Je eigen lei. Meester Van Aert zei altijd dat je te hard drukte, en daarom staan er krassen in die niet weggaan.',
      frans: 'De lei van je dochter, die ze vergeten is toen de school al twee weken dicht was.'
    }
  },
  {
    id: 'weegschaal',
    naam: 'De weegschaal',
    kamer: 'Kamer 12 — De dorpswinkel',
    vorm: 'weegschaal',
    plek: [1.05, 0.90, -0.60],
    verhaal: {
      maria: 'Van de winkel van Céline. Iedereen in het dorp is er als baby op gewogen, want zij had de enige schaal die klopte.',
      jan: 'Céline van de winkel liet je er altijd op staan om te kijken hoeveel je gegroeid was. Vorige maand: 31 kilo.',
      frans: 'Céline heeft hem je gegeven toen ze vertrok. "Doe er iets mee," zei ze, "ik weet niet meer wat."'
    }
  },
  {
    id: 'poffer',
    naam: 'De poffer',
    kamer: 'Kamer 3 — Klederdracht',
    vorm: 'poffer',
    plek: [-0.55, 1.38, -1.70],
    verhaal: {
      maria: 'Je trouwmuts. Je hebt hem daarna nog één keer opgezet, en dat was vanmorgen, voor de spiegel, alleen.',
      jan: 'De muts van bomma. Je mocht hem één keer passen en toen moest je heel stil blijven staan.',
      frans: 'De muts van je moeder. Ze heeft er heel haar leven voor gezorgd en is gestorven voor ze wist dat het dorp weg moest.'
    }
  },
  {
    id: 'klokkentouw',
    naam: 'Het klokkentouw',
    kamer: 'Kamer 1 — De kerk',
    vorm: 'touw',
    plek: [1.75, 1.55, -1.45],
    verhaal: {
      maria: 'De koster heeft het vanmorgen doorgeknipt na de laatste slag. Je hebt gevraagd of je een stuk mocht.',
      jan: 'Je mocht er één keer aan trekken, met Pasen. Je hing er bijna helemaal aan en de klok deed bijna niets.',
      frans: 'Om twaalf uur wist je dat het middag was zonder te kijken. Vanaf morgen moet je op een uurwerk vertrouwen.'
    }
  },
  {
    id: 'melkkan',
    naam: 'De melkkan',
    kamer: 'Kamer 18 — De boerderij',
    vorm: 'kan',
    plek: [0.30, 0.90, -0.70],
    verhaal: {
      maria: 'Veertig jaar lang twee keer per dag. Je handen kennen het gewicht beter dan je ogen de kleur.',
      jan: 'Je moest hem elke morgen halen. De deuk zit erin sinds je ermee van je fiets viel bij de brug.',
      frans: 'Voor de koffie in het café. Zwarte koffie met een scheut, dat dronken ze hier, en niets anders.'
    }
  },
  {
    id: 'trouwfoto',
    naam: 'De trouwfoto',
    kamer: 'Kamer 5 — Persoonlijke documenten',
    vorm: 'kader',
    plek: [0.25, 1.62, -1.78],
    verhaal: {
      maria: '1927, voor de kerk. Achteraan staat in potlood: ons dorp. Je weet niet meer wie dat geschreven heeft.',
      jan: 'Je ouders, voor de kerk. Je moeder lacht er anders op dan nu.',
      frans: 'Je ouders voor het café, de dag dat ze het overnamen. Dezelfde deur waar jij vanmorgen het slot van hebt uitgedraaid.'
    }
  },
  {
    id: 'spade',
    naam: 'De spade',
    kamer: 'Kamer 22 — Polderwerk',
    vorm: 'spade',
    plek: [-2.05, 0.55, -0.30],
    verhaal: {
      maria: 'Waarmee je man aan de dijk heeft gewerkt. Dezelfde dijken die de polder droog hielden tot de haven kwam.',
      jan: 'Van uw vader. Hij zegt dat hij er de polder mee droog heeft gehouden, en dat vindt gij overdreven.',
      frans: 'Elke man aan de toog heeft er ooit een gehad. Ze hebben het land drooggelegd waar nu water in moet.'
    }
  },
  {
    id: 'glas',
    naam: 'Het herbergglas',
    kamer: 'Kamer 9 — De dorpsherberg',
    vorm: 'glas',
    plek: [0.85, 0.90, -0.25],
    verhaal: {
      maria: 'Uit café De Zwaan. Je bent er niet vaak geweest, maar gisteravond wel, en iedereen was er.',
      jan: 'Uit het café waar ge niet binnen mocht. Ge hebt er één keer limonade gekregen, van Frans zelf.',
      frans: 'Eén van de zesendertig. Vijfendertig heb je moeten laten staan, want er passen er geen zesendertig in een koffer.'
    }
  },
  {
    id: 'brief',
    naam: 'De onteigeningsbrief',
    kamer: 'Kamer 5 — Persoonlijke documenten',
    vorm: 'brief',
    plek: [0.52, 0.91, -0.14],
    verhaal: {
      maria: 'Aangetekend, 1964. Vier zinnen. Je hebt hem in de bijbel gestoken en er nooit meer over gesproken.',
      jan: 'Een brief die ge niet mocht lezen. Uw moeder is erna gaan zitten en heeft heel lang niets gezegd.',
      frans: 'Vier zinnen om een café van tweeënzeventig jaar te sluiten. Je hebt hem achter de toog gehangen, als een vergunning.'
    }
  },
  {
    id: 'knikkers',
    naam: 'De knikkerzak',
    kamer: 'Kamer 15 — Kinderspeelgoed',
    vorm: 'knikkers',
    plek: [-0.95, 0.06, 0.15],
    verhaal: {
      maria: 'Van je kleinzoon, onder de kast gevonden. Hij weet zelf niet meer dat hij ze kwijt was.',
      jan: 'Vierentwintig. De grote blauwe heb je gewonnen van Roger, en die vraagt er nog altijd naar.',
      frans: 'Onder de toog gevonden bij het leegmaken. Geen idee van wie ze zijn en dat maakt het erger.'
    }
  }
];

export const MAX_KOFFER = 4;

export const COPY = {
  idle: {
    titel: 'Leg je hand op de koffer',
    sub: 'Poldermuseum Lillo',
    hint: 'Raak het scherm aan of druk op de spatiebalk'
  },
  intro: [
    '12 maart 1966',
    'Wilmarsdonk',
    'Over drie uur komt de vrachtwagen.',
    'Dit huis staat er morgen niet meer.',
    'Je mag meenemen wat in één koffer past.'
  ],
  persona: { titel: 'Wie ben jij vandaag?', hint: 'Kies een naam' },
  kamer: {
    titel: 'Je woonkamer',
    instructie: 'Raak aan wat je wil meenemen.',
    max: 'Er passen er vier in.',
    nogEen: 'Nog één plaats.',
    sleep: 'Sleep om rond te kijken'
  },
  object: { mee: 'In de koffer', laat: 'Laten liggen', vol: 'De koffer is vol' },
  sluiten: 'Vier voorwerpen.',
  achterblijven: 'En dit blijft achter.',
  vertrek: 'De klok slaat één keer.',
  vandaag: {
    titel: 'Hier stond jouw huis.',
    onder: 'Sleep om terug te kijken',
    jaar1966: '1966',
    jaar2026: 'vandaag',
    toren: 'de toren van Wilmarsdonk'
  },
  route: {
    titel: 'Je vier voorwerpen bestaan echt.',
    sub: 'Ze staan hier, in dit museum.',
    opnieuw: 'Opnieuw beginnen'
  }
};
