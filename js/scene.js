
import * as THREE from '../vendor/three.module.js';
import { OBJECTEN } from './data.js';

const KLEUR = {
  vloer:     0x54402f,
  muur:      0xa8927a,
  muurDonker:0x8d7860,
  hout:      0x6b4f38,
  houtLicht: 0x8a6a4a,
  licht:     0xffd9a0,
  metaal:    0x9aa0a4,
  papier:    0xe8ddc6,
  stof:      0xd8cbb2,
  lei:       0x3a3a38,
  glas:      0xbcd2d6,
  touw:      0xb99a6b,
  zand:      0xc9b48c,
  lucht66:   0x2a2b28,
  gras:      0x6c7a4a,
  akker:     0x9c8a5c,
  water:     0x1f2b33,
  kaai:      0x4a4d4c,
  container: 0xc4693f
};

const rnd = (seed) => {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
};

export class Wereld {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas, antialias: true, alpha: false, powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this._fps = 60; this._frames = 0; this._fpsTijd = 0; this._afgeschaald = false;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.klok = new THREE.Clock();
    this.modus = 'kamer';
    this.hover = null;
    this.gekozen = new Set();
    this.begraven = new Set();
    this.tijdZand = 0;
    this.tijdVertrek = 0;
    this.jaar = 0;         
    this.kijk = { x: 0, y: 0, doelX: 0, doelY: 0 };
    this.sfeer = 1; this.sfeerDoel = 1;
    this.actief = false;
    this.onHover = () => {};

    this._bouwKamer();
    this._bouwVertrek();
    this._bouwLuchtbeeld();

    this.raycaster = new THREE.Raycaster();
    this.muis = new THREE.Vector2(-10, -10);

    this.pasAan();
    addEventListener('resize', () => this.pasAan());
  }

  pasAan() {
    const b = this.canvas.getBoundingClientRect();
    const w = Math.max(1, b.width), h = Math.max(1, b.height);
    this.renderer.setSize(w, h, false);
    [this.camKamer, this.camVertrek].forEach((c) => {
      if (!c) return;
      c.aspect = w / h;
      c.updateProjectionMatrix();
    });
    if (this.camLucht) {
      const s = 34, a = w / h;
      this.camLucht.left = -s * a; this.camLucht.right = s * a;
      this.camLucht.top = s; this.camLucht.bottom = -s;
      this.camLucht.updateProjectionMatrix();
    }
  }

  /* DE KAMER */
  _bouwKamer() {
    const sc = new THREE.Scene();
    sc.background = new THREE.Color(0x120f0c);
    sc.fog = new THREE.Fog(0x120f0c, 6, 13);
    this.scKamer = sc;

    this.camKamer = new THREE.PerspectiveCamera(44, 1, 0.1, 60);
    this.camKamer.position.set(0, 1.52, 2.95);
    this.camKamerDoel = new THREE.Vector3(0, 1.02, -0.9);

    // licht: één warm raam, één zwakke kamerlamp 
    sc.add(new THREE.AmbientLight(0x6b5a44, 0.85));

    const raamLicht = new THREE.DirectionalLight(KLEUR.licht, 2.6);
    raamLicht.position.set(3.4, 2.5, 0.6);
    raamLicht.castShadow = true;
    raamLicht.shadow.mapSize.set(1024, 1024);
    raamLicht.shadow.camera.near = 0.5;
    raamLicht.shadow.camera.far = 12;
    raamLicht.shadow.camera.left = -4;
    raamLicht.shadow.camera.right = 4;
    raamLicht.shadow.camera.top = 4;
    raamLicht.shadow.camera.bottom = -2;
    raamLicht.shadow.bias = -0.0012;
    sc.add(raamLicht);
    this.raamLicht = raamLicht;

    const lamp = new THREE.PointLight(0xffb46a, 5.5, 5.2, 2);
    lamp.position.set(-0.2, 2.15, -0.4);
    sc.add(lamp);
    this.lamp = lamp;

    const mat = (kleur, ruw = 0.92, metaal = 0) =>
      new THREE.MeshStandardMaterial({ color: kleur, roughness: ruw, metalness: metaal });

    // vloer, muren, plafond 
    const vloer = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), mat(KLEUR.vloer, 0.96));
    vloer.rotation.x = -Math.PI / 2;
    vloer.receiveShadow = true;
    sc.add(vloer);

    // plankenlijnen in de vloer
    for (let i = -6; i <= 6; i++) {
      const l = new THREE.Mesh(
        new THREE.PlaneGeometry(0.012, 5),
        new THREE.MeshBasicMaterial({ color: 0x3a2b1e, transparent: true, opacity: 0.5 })
      );
      l.rotation.x = -Math.PI / 2;
      l.position.set(i * 0.42, 0.002, 0);
      sc.add(l);
    }

    const achter = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), mat(KLEUR.muur));
    achter.position.set(0, 1.5, -1.85);
    achter.receiveShadow = true;
    sc.add(achter);

    const links = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), mat(KLEUR.muurDonker));
    links.rotation.y = Math.PI / 2;
    links.position.set(-2.35, 1.5, 0.4);
    links.receiveShadow = true;
    sc.add(links);

    const rechts = new THREE.Mesh(new THREE.PlaneGeometry(5, 3), mat(KLEUR.muurDonker));
    rechts.rotation.y = -Math.PI / 2;
    rechts.position.set(2.35, 1.5, 0.4);
    rechts.receiveShadow = true;
    sc.add(rechts);

    const plafond = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), mat(0x4a3d30));
    plafond.rotation.x = Math.PI / 2;
    plafond.position.y = 2.6;
    sc.add(plafond);

    // het raam in de rechtermuur: de enige uitweg in beeld 
    const raamG = new THREE.PlaneGeometry(1.35, 1.5);
    const raam = new THREE.Mesh(raamG, new THREE.MeshBasicMaterial({ color: 0xfff0d2 }));
    raam.rotation.y = -Math.PI / 2;
    raam.position.set(2.33, 1.5, -0.25);
    sc.add(raam);
    [[0, 0], [0, 0.42], [0, -0.42]].forEach(([, dy]) => {
      const roede = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.045, 1.4), mat(KLEUR.hout, 0.85)
      );
      roede.position.set(2.31, 1.5 + dy, -0.25);
      sc.add(roede);
    });
    const stijl = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.55, 0.045), mat(KLEUR.hout, 0.85));
    stijl.position.set(2.31, 1.5, -0.25);
    sc.add(stijl);

    // meubels
    this._tafel(sc, mat, 0.35, -0.45, 2.0, 0.95);
    this._kast(sc, mat, -1.45, -1.25);
    this._plank(sc, mat, -0.15, -1.78, 1.5);

    // deuropening in de achtermuur, waar straks doorheen vertrekt
    const deur = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.95), mat(0x1a140f, 1));
    deur.position.set(1.55, 0.975, -1.84);
    sc.add(deur);

    // de koffer: open, vlak voor je, midden in beeld 
    const koffer = new THREE.Group();
    const bak = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.19, 0.44), mat(0x4e3826, 0.8));
    bak.position.y = 0.095;
    const voering = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.02, 0.38), mat(0x8a6a52, 1));
    voering.position.y = 0.185;
    const deksel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.17, 0.44), mat(0x452f1f, 0.8));
    deksel.position.set(0, 0.30, -0.30);
    deksel.rotation.x = -1.05;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.69, 0.035, 0.06), mat(0x2f2118, 0.7));
    band.position.set(0, 0.10, 0.225);
    [-0.19, 0.19].forEach((dx) => {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.03), mat(0xb9a271, 0.4, 0.8));
      slot.position.set(dx, 0.17, 0.226);
      koffer.add(slot);
    });
    const handvat = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 8, 14, Math.PI), mat(0x2f2118, 0.7));
    handvat.position.set(0, 0.09, 0.23);
    handvat.rotation.set(Math.PI / 2, 0, Math.PI);
    koffer.add(bak, voering, deksel, band, handvat);
    koffer.position.set(-0.28, 0.90, -0.40);
    koffer.rotation.y = 0.22;
    koffer.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    sc.add(koffer);
    this.koffer = koffer;
    // wat je meeneemt, stapelt zich zichtbaar op in de koffer
    this.kofferInhoud = new THREE.Group();
    koffer.add(this.kofferInhoud);

    // stofdeeltjes in het licht
    const n = 260, pos = new Float32Array(n * 3), r = rnd(7);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (r() - 0.5) * 4.6;
      pos[i * 3 + 1] = r() * 2.4 + 0.1;
      pos[i * 3 + 2] = (r() - 0.5) * 3.4 - 0.2;
    }
    const stofG = new THREE.BufferGeometry();
    stofG.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.stof = new THREE.Points(stofG, new THREE.PointsMaterial({
      color: 0xffe0b0, size: 0.016, transparent: true, opacity: 0.5, depthWrite: false
    }));
    sc.add(this.stof);

    //de tien voorwerpen
    this.voorwerpen = [];
    this.groepVoorwerpen = new THREE.Group();
    sc.add(this.groepVoorwerpen);
    OBJECTEN.forEach((o) => {
      const g = this._voorwerp(o.vorm, mat);
      g.position.set(...o.plek);
      g.userData = { id: o.id, y0: o.plek[1], rot0: g.rotation.y };
      g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
      this.groepVoorwerpen.add(g);
      this.voorwerpen.push(g);
    });

    // zandvlak dat straks stijgt 
    this.zand = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40, 40, 40),
      new THREE.MeshStandardMaterial({ color: KLEUR.zand, roughness: 1 })
    );
    this.zand.rotation.x = -Math.PI / 2;
    this.zand.position.y = -3;
    this.zand.receiveShadow = true;
    sc.add(this.zand);
    // reliëf in het zand
    const zp = this.zand.geometry.attributes.position, rz = rnd(31);
    for (let i = 0; i < zp.count; i++) zp.setZ(i, (rz() - 0.5) * 0.09);
    zp.needsUpdate = true;
    this.zand.geometry.computeVertexNormals();
  }

  _tafel(sc, mat, x, z, b, d) {
    const g = new THREE.Group();
    const blad = new THREE.Mesh(new THREE.BoxGeometry(b, 0.06, d), mat(KLEUR.houtLicht, 0.7));
    blad.position.y = 0.87;
    g.add(blad);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.87, 0.075), mat(KLEUR.hout, 0.8));
      p.position.set(sx * (b / 2 - 0.09), 0.435, sz * (d / 2 - 0.09));
      g.add(p);
    });
    g.position.set(x, 0, z);
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    sc.add(g);
    this.tafel = g;
  }

  _kast(sc, mat, x, z) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.88, 0.5), mat(KLEUR.hout, 0.8));
    body.position.y = 0.44;
    g.add(body);
    const blad = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.05, 0.56), mat(KLEUR.houtLicht, 0.7));
    blad.position.y = 0.905;
    g.add(blad);
    [-0.24, 0.24].forEach((dx) => {
      const knop = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), mat(0x40301f, 0.6));
      knop.position.set(dx, 0.52, 0.26);
      g.add(knop);
    });
    g.position.set(x, 0, z);
    g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    sc.add(g);
  }

  _plank(sc, mat, x, z, b) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(b, 0.045, 0.24), mat(KLEUR.hout, 0.8));
    p.position.set(x, 1.34, z + 0.06);
    p.castShadow = true; p.receiveShadow = true;
    sc.add(p);
    [-1, 1].forEach((s) => {
      const steun = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.16), mat(KLEUR.hout, 0.8));
      steun.position.set(x + s * (b / 2 - 0.14), 1.24, z + 0.02);
      steun.castShadow = true;
      sc.add(steun);
    });
  }


  _voorwerp(vorm, mat) {
    const g = new THREE.Group();
    switch (vorm) {
      case 'lei': {
        const k = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.22, 0.018), mat(KLEUR.hout, 0.75));
        const l = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.022), mat(KLEUR.lei, 0.55));
        l.position.z = 0.004;
        g.add(k, l);
        g.rotation.set(-0.35, 0.25, 0.04);
        break;
      }
      case 'weegschaal': {
        const voet = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.05, 18), mat(KLEUR.metaal, 0.45, 0.7));
        const zuil = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.16, 10), mat(KLEUR.metaal, 0.4, 0.8));
        zuil.position.y = 0.1;
        const schaal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.028, 20), mat(0xb9bdb8, 0.4, 0.6));
        schaal.position.y = 0.19;
        const wijzer = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), mat(KLEUR.papier, 0.9));
        wijzer.position.set(0, 0.13, 0.021);
        g.add(voet, zuil, schaal, wijzer);
        break;
      }
      case 'poffer': {
        const kap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12, 0, Math.PI * 2, 0, Math.PI / 1.9), mat(KLEUR.stof, 0.98));
        kap.scale.set(1, 0.72, 1);
        const rand = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.018, 8, 24), mat(0xefe6d2, 0.98));
        rand.rotation.x = Math.PI / 2;
        rand.position.y = 0.005;
        g.add(kap, rand);
        break;
      }
      case 'touw': {
        const t = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.95, 8), mat(KLEUR.touw, 1));
        const knoop = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(0xa8814f, 1));
        knoop.position.y = -0.48;
        knoop.scale.y = 0.7;
        g.add(t, knoop);
        break;
      }
      case 'kan': {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.24, 18), mat(0x8f9a99, 0.45, 0.6));
        body.position.y = 0.12;
        const hals = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.085, 0.09, 16), mat(0x8f9a99, 0.45, 0.6));
        hals.position.y = 0.28;
        const oor = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.011, 8, 16, Math.PI * 1.2), mat(0x8f9a99, 0.45, 0.6));
        oor.position.set(0.1, 0.17, 0);
        oor.rotation.z = -0.4;
        g.add(body, hals, oor);
        break;
      }
      case 'kader': {
        const k = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 0.022), mat(0x4b3722, 0.7));
        const f = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), mat(0xcfc3a8, 0.95));
        f.position.z = 0.013;
        g.add(k, f);
        break;
      }
      case 'spade': {
        const steel = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.024, 0.95, 10), mat(KLEUR.houtLicht, 0.9));
        const blad = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.26, 0.022), mat(0x77716a, 0.5, 0.75));
        blad.position.y = -0.58;
        const greep = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 8, 14, Math.PI), mat(KLEUR.houtLicht, 0.9));
        greep.position.y = 0.5;
        g.add(steel, blad, greep);
        g.rotation.z = 0.22;
        break;
      }
      case 'glas': {
        const glasMat = new THREE.MeshStandardMaterial({
          color: KLEUR.glas, roughness: 0.08, metalness: 0.05,
          transparent: true, opacity: 0.55
        });
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.13, 18), glasMat);
        b.position.y = 0.065;
        const voet = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.012, 18), glasMat);
        g.add(b, voet);
        break;
      }
      case 'brief': {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), mat(KLEUR.papier, 1));
        p.rotation.x = -Math.PI / 2;
        const vouw = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.1), mat(0xdcd0b6, 1));
        vouw.rotation.x = -Math.PI / 2 + 0.22;
        vouw.position.set(0, 0.012, 0.1);
        g.add(p, vouw);
        g.rotation.y = 0.3;
        break;
      }
      case 'knikkers': {
        const zak = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), mat(0x8b7550, 1));
        zak.scale.set(1, 0.8, 1);
        g.add(zak);
        const kleuren = [0x2f5d8c, 0x8c3b2f, 0x2f7a5d, 0xc9a227];
        const r = rnd(3);
        for (let i = 0; i < 5; i++) {
          const k = new THREE.Mesh(
            new THREE.SphereGeometry(0.021, 10, 8),
            mat(kleuren[i % 4], 0.15, 0.1)
          );
          k.position.set((r() - 0.5) * 0.26, 0.018, (r() - 0.5) * 0.2);
          g.add(k);
        }
        break;
      }
    }
    return g;
  }


  _bouwVertrek() {
    const sc = new THREE.Scene();
    sc.background = new THREE.Color(0x241d15);
    sc.fog = new THREE.FogExp2(0x241d15, 0.012);
    this.scVertrek = sc;

    this.camVertrek = new THREE.PerspectiveCamera(52, 1, 0.1, 260);
    this.camVertrek.position.set(0, 1.6, 0);

    sc.add(new THREE.AmbientLight(0x6a5a48, 1.5));
    const zon = new THREE.DirectionalLight(0xffc98a, 1.5);
    zon.position.set(-6, 8, 4);
    sc.add(zon);
    this.zonVertrek = zon;

    const straat = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 240),
      new THREE.MeshStandardMaterial({ color: 0x453a2e, roughness: 1 })
    );
    straat.rotation.x = -Math.PI / 2;
    straat.position.z = -100;
    sc.add(straat);

    const berm = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 240),
      new THREE.MeshStandardMaterial({ color: 0x4d5238, roughness: 1 })
    );
    berm.rotation.x = -Math.PI / 2;
    berm.position.set(0, -0.02, -100);
    sc.add(berm);

    // huizen links en rechts, steeds naar achter
    this.huizen = [];
    const r = rnd(11);
    for (let i = 0; i < 34; i++) {
      const z = -10 - i * 5.2;
      [-1, 1].forEach((zij) => {
        if (r() < 0.18) return;
        const b = 3 + r() * 2, h = 3.4 + r() * 2.2, d = 4 + r() * 2;
        const kleur = new THREE.Color().setHSL(0.08 + r() * 0.03, 0.12, 0.24 + r() * 0.12);
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(b, h, d),
          new THREE.MeshStandardMaterial({ color: kleur, roughness: 0.95 })
        );
        m.position.set(zij * (5.6 + r() * 1.6), h / 2, z);
        sc.add(m);
        // dak
        const dak = new THREE.Mesh(
          new THREE.ConeGeometry(b * 0.82, 1.5, 4),
          new THREE.MeshStandardMaterial({ color: 0x4a2f26, roughness: 1 })
        );
        dak.position.set(m.position.x, h + 0.72, z);
        dak.rotation.y = Math.PI / 4;
        sc.add(dak);
        this.huizen.push(m, dak);
      });
    }

    // de kerktoren: blijft het langst in beeld, en blijft ook echt staan
    const toren = new THREE.Group();
    const romp = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 21, 4.4),
      new THREE.MeshStandardMaterial({ color: 0x6e6353, roughness: 0.95 })
    );
    romp.position.y = 10.5;
    const spits = new THREE.Mesh(
      new THREE.ConeGeometry(3.4, 8, 4),
      new THREE.MeshStandardMaterial({ color: 0x3f3a33, roughness: 1 })
    );
    spits.position.y = 25;
    spits.rotation.y = Math.PI / 4;
    toren.add(romp, spits);
    toren.position.set(0, 0, -200);
    sc.add(toren);
    this.toren = toren;
  }

  _bouwLuchtbeeld() {
    const sc = new THREE.Scene();
    sc.background = new THREE.Color(0x0d0f10);
    this.scLucht = sc;

    this.camLucht = new THREE.OrthographicCamera(-34, 34, 34, -34, 0.1, 200);
    this.camLucht.position.set(0, 60, 0.001);
    this.camLucht.lookAt(0, 0, 0);

    sc.add(new THREE.AmbientLight(0xffffff, 3));

    let volgorde = 0;
    const vlak = (b, d, kleur, x, z, opac = 1) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(b, d),
        new THREE.MeshBasicMaterial({
          color: kleur, transparent: true, opacity: opac,
          depthTest: false, depthWrite: false
        })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0, z);
      m.renderOrder = ++volgorde;
      m.userData.basis = opac;     
      return m;
    };

    // --- 1966: polder ---
    const g66 = new THREE.Group();
    this.g66 = g66;
    g66.add(vlak(120, 120, KLEUR.gras, 0, 0));
    const r = rnd(5);
    for (let i = 0; i < 46; i++) {
      const b = 7 + r() * 15, d = 6 + r() * 13;
      const kl = new THREE.Color().setHSL(0.16 + r() * 0.09, 0.26 + r() * 0.16, 0.3 + r() * 0.16);
      const p = vlak(b, d, kl, (r() - 0.5) * 108, (r() - 0.5) * 108);
      p.position.y = 0.01;
      g66.add(p);
    }
    // sloten
    for (let i = 0; i < 12; i++) {
      const s = vlak(0.5, 110, 0x3d5a63, -55 + i * 10 + r() * 3, 0, 0.85);
      s.position.y = 0.02;
      g66.add(s);
    }
    // dorpskern
    const rd = rnd(17);
    for (let i = 0; i < 62; i++) {
      const a = rd() * Math.PI * 2, straal = rd() * 13;
      const h = vlak(1.5 + rd() * 1.4, 1.5 + rd() * 1.4, 0xbdae92,
        Math.cos(a) * straal + 2, Math.sin(a) * straal - 3);
      h.position.y = 0.05;
      h.rotation.z = rd() * 0.5;
      g66.add(h);
    }
    // wegen
    [[0, 0, 3, 118, 0], [0, 0, 118, 3, 0]].forEach(([x, z, b, d]) => {
      const w = vlak(b, d, 0x8a7c62, x, z, 0.9);
      w.position.y = 0.04;
      g66.add(w);
    });
    sc.add(g66);

    // --- vandaag: haven ---
    const g26 = new THREE.Group();
    this.g26 = g26;
    g26.add(vlak(120, 120, KLEUR.kaai, 0, 0));
    // dokken
    [[-34, -8, 22, 74], [4, -14, 20, 62], [40, 6, 18, 66]].forEach(([x, z, b, d]) => {
      const w = vlak(b, d, KLEUR.water, x, z);
      w.position.y = 0.01;
      g26.add(w);
    });
    // containerblokken
    const rc = rnd(23);
    const cKleuren = [0xc4693f, 0x3f6a8c, 0x8c8a3f, 0x8c3f52, 0x3f8c6a];
    for (let i = 0; i < 320; i++) {
      const c = vlak(1.5, 0.75, cKleuren[Math.floor(rc() * 5)],
        -22 + (i % 20) * 2.0 + Math.floor(i / 80) * 1.2,
        20 + Math.floor((i % 80) / 20) * 1.1 + Math.floor(i / 80) * 9);
      c.position.y = 0.04;
      g26.add(c);
    }
    // kranen langs de dokken
    for (let i = 0; i < 14; i++) {
      const k = vlak(0.7, 11, 0xb5b0a4, -23 + (i % 5) * 1.2 - 12 + (i % 3) * 26, -34 + (i % 7) * 10, 0.9);
      k.position.y = 0.06;
      g26.add(k);
    }
    // wegen en spoor
    for (let i = 0; i < 6; i++) {
      const w = vlak(112, 1.2, 0x2e3130, 0, -52 + i * 21, 0.9);
      w.position.y = 0.03;
      g26.add(w);
    }
    sc.add(g26);

    // --- de toren blijft, in beide jaren ---
    const merk = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 2.0, 24),
      new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.95 })
    );
    merk.rotation.x = -Math.PI / 2;
    merk.position.set(2, 0.2, -3);
    merk.renderOrder = 9000;
    merk.material.depthTest = false;
    sc.add(merk);
    this.torenMerk = merk;
    const stip = new THREE.Mesh(
      new THREE.CircleGeometry(0.7, 18),
      new THREE.MeshBasicMaterial({ color: 0xffd9a0 })
    );
    stip.rotation.x = -Math.PI / 2;
    stip.position.set(2, 0.21, -3);
    stip.renderOrder = 9001;
    stip.material.depthTest = false;
    sc.add(stip);
  }

  _vulKoffer(id) {
    if (this._inKoffer?.has(id)) return;
    (this._inKoffer ||= new Set()).add(id);
    const n = this._inKoffer.size - 1;
    const pak = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.055, 0.30),
      new THREE.MeshStandardMaterial({ color: [0xb6a184, 0x9c8161, 0x7d6a52, 0xa89070][n % 4], roughness: 0.95 })
    );
    pak.position.set((n % 2 ? 0.14 : -0.14), 0.115 + Math.floor(n / 2) * 0.058, 0);
    pak.rotation.y = (n % 2 ? 0.06 : -0.05);
    pak.castShadow = true; pak.receiveShadow = true;
    this.kofferInhoud.add(pak);
  }

  zetModus(m) { this.modus = m; }

  zetSfeer(k) { this.sfeerDoel = k; }

  kies(id) {
    this.gekozen.add(id);
    const g = this.voorwerpen.find((v) => v.userData.id === id);
    if (g) g.userData.gekozenOp = this.klok.getElapsedTime();
  }

  begraafRest(ids) {
    ids.forEach((i) => this.begraven.add(i));
    this.zandStart = this.klok.getElapsedTime();
    this.tijdZand = 0;
  }

  startVertrek() {
    this.vertrekStart = this.klok.getElapsedTime();
    this.tijdVertrek = 0;
    this.modus = 'vertrek';
  }
  zetJaar(t) { this.jaar = Math.min(1, Math.max(0, t)); }

  zetMuis(x, y) { this.muis.set(x, y); }
  sleep(dx, dy) {
    this.kijk.doelX = Math.max(-0.5, Math.min(0.5, this.kijk.doelX + dx * 1.6));
    this.kijk.doelY = Math.max(-0.18, Math.min(0.26, this.kijk.doelY + dy * 0.9));
  }

  raak() {
    if (this.modus !== 'kamer') return null;
    this.raycaster.setFromCamera(this.muis, this.camKamer);
    const hits = this.raycaster.intersectObjects(this.groepVoorwerpen.children, true);
    for (const h of hits) {
      let o = h.object;
      while (o && !o.userData.id) o = o.parent;
      if (o && !this.gekozen.has(o.userData.id)) return o.userData.id;
    }
    return null;
  }

  teken() {
    const dt = Math.min(0.05, this.klok.getDelta());
    const t = this.klok.getElapsedTime();
    this._meetPrestaties(dt);

    if (this.modus === 'kamer' || this.modus === 'zand') {
      this._tekenKamer(dt, t);
      this.renderer.render(this.scKamer, this.camKamer);
    } else if (this.modus === 'vertrek') {
      this._tekenVertrek();
      this.renderer.render(this.scVertrek, this.camVertrek);
    } else if (this.modus === 'lucht') {
      this._tekenLucht(dt, t);
      this.renderer.render(this.scLucht, this.camLucht);
    }
  }

  _meetPrestaties(dt) {
    this._frames++; this._fpsTijd += dt;
    if (this._fpsTijd < 2.5) return;
    const fps = this._frames / this._fpsTijd;
    this._frames = 0; this._fpsTijd = 0;
    if (!this._afgeschaald && fps < 24) {
      this._afgeschaald = true;
      this.renderer.shadowMap.enabled = false;
      this.renderer.setPixelRatio(1);
      this.scKamer.traverse((m) => { if (m.isMesh) m.castShadow = false; });
      this.pasAan();
    }
  }

  _tekenKamer(dt, t) {
    this.kijk.x += (this.kijk.doelX - this.kijk.x) * Math.min(1, dt * 3.4);
    this.kijk.y += (this.kijk.doelY - this.kijk.y) * Math.min(1, dt * 3.4);
    const adem = Math.sin(t * 0.32) * 0.022;
    this.camKamer.position.set(this.kijk.x * 0.9, 1.52 + this.kijk.y * 0.5 + adem, 2.95);
    this.camKamer.lookAt(
      this.camKamerDoel.x + this.kijk.x * 0.55,
      this.camKamerDoel.y + this.kijk.y * 0.75,
      this.camKamerDoel.z
    );

    const p = this.stof.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i) + dt * 0.035;
      if (y > 2.5) y = 0.05;
      p.setY(i, y);
      p.setX(i, p.getX(i) + Math.sin(t * 0.4 + i) * dt * 0.012);
    }
    p.needsUpdate = true;

    const nieuwHover = this.raak();
    if (nieuwHover !== this.hover) {
      this.hover = nieuwHover;
      this.onHover(nieuwHover);
    }

    this.voorwerpen.forEach((g) => {
      const id = g.userData.id;
      const isHover = id === this.hover;
      const isGekozen = this.gekozen.has(id);
      const isBegraven = this.begraven.has(id);

      const doelY = g.userData.y0 + (isHover && !isGekozen ? 0.035 : 0);
      g.position.y += (doelY - g.position.y) * Math.min(1, dt * 9);
      if (isHover && !isGekozen) g.rotation.y += dt * 0.5;

      if (isGekozen) {
        const dtk = t - (g.userData.gekozenOp || t);
        const k = Math.min(1, dtk / 1.05);
        const e = k * k * (3 - 2 * k);
        if (!g.userData.van) g.userData.van = g.position.clone();
        const van = g.userData.van;
        g.position.x = van.x + (-0.28 - van.x) * e;
        g.position.z = van.z + (-0.40 - van.z) * e;
        g.position.y = van.y + (1.06 - van.y) * e + Math.sin(e * Math.PI) * 0.40;
        g.scale.setScalar(Math.max(0.001, 1 - e * 0.75));
        g.rotation.y = g.userData.rot0 + e * 3.1;
        if (k >= 1) { g.visible = false; this._vulKoffer(id); }
      }

      if (isBegraven) {
        const vertraging = (this.voorwerpen.indexOf(g) % 6) * 0.12;
        const kk = Math.max(0, Math.min(1, (this.tijdZand - vertraging) / 3.2));
        g.position.y = g.userData.y0 - kk * 0.22;
        g.rotation.z = kk * 0.5;
        g.visible = this.zand.position.y < g.position.y + 0.03;
      }
    });

    this.sfeer += (this.sfeerDoel - this.sfeer) * Math.min(1, dt * 1.6);

    let zandK = 0;
    if (this.begraven.size) {
      this.tijdZand = t - (this.zandStart ?? t);
      zandK = Math.min(1, this.tijdZand / 4.6);
      this.zand.position.y = -1.2 + zandK * 2.26;
    }
    const dim = this.sfeer * (1 - zandK * 0.55);
    this.lamp.intensity = 5.5 * dim;
    this.raamLicht.intensity = 2.6 * dim;
  }

  _tekenVertrek() {
    const t = this.klok.getElapsedTime() - (this.vertrekStart ?? 0);
    this.tijdVertrek = t;
    const k = Math.min(1, t / 15);
    const soepel = k * k * (3 - 2 * k);
    this.camVertrek.position.set(
      0,
      1.62 + Math.sin(t * 0.7) * 0.045,
      -150 + soepel * 172
    );
    this.camVertrek.lookAt(0, 11, -200);
    const kk = Math.min(1, t / 13);
    this.zonVertrek.intensity = 1.5 * (1 - kk * 0.8);
    this.scVertrek.fog.density = 0.012 + kk * 0.014;
    this.scVertrek.background.setHSL(0.09, 0.18 * (1 - kk), 0.11 * (1 - kk * 0.75));
  }

  _tekenLucht(dt, t) {

    const j = this.jaar;
    const klem = (v) => Math.max(0, Math.min(1, v));
    const uit = klem((0.52 - j) / 0.52);
    const aan = klem((j - 0.48) / 0.52);
    this.g66.traverse((m) => {
      if (m.material) m.material.opacity = (m.userData.basis ?? 1) * uit;
    });
    this.g26.traverse((m) => {
      if (m.material) m.material.opacity = (m.userData.basis ?? 1) * aan;
    });
    const puls = 0.72 + Math.sin(t * 2.1) * 0.22;
    this.torenMerk.material.opacity = puls;
    this.camLucht.position.y = 60;
    this.camLucht.zoom = 1 + Math.sin(t * 0.18) * 0.012;
    this.camLucht.updateProjectionMatrix();
  }
}
