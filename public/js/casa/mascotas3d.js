// Las mascotas de la casa en 3D: un gatito siamés y un perrito pomerania, hechos con las
// mismas piezas de caricatura que los muebles (muebles3d.js): sombreado de 3 tonos y el
// contorno de tinta ciruela.
//
// Cada una se arma mirando hacia +z, con las patitas en y = 0, y con sus partes sueltas
// para animarlas:
//   - camina (las patas en diagonal, la cabeza se mece; el perrito saca la lengüita),
//   - se sienta, come agachadita, duerme hecha bolita (ojos cerrados, cola alrededor),
//   - salta de alegría, parpadea, mira alrededor y mueve la cola (el perrito, rapidito).
// Arriba le sale una burbujita con un ícono (💤, ❤️, ✨…).

import * as THREE from '../../vendor/three.js';
import { pieza as P, G, TINTA } from './muebles3d.js';
import { dibujarConIconos, iconosListos } from '../emoji.js';

const suave = (actual, meta, rapidez, dt) => actual + (meta - actual) * (1 - Math.exp(-rapidez * dt));
const ROSITA = 0xffb3c7;

// Una patita: un pivote en la cadera (o el hombro) y la pata colgando hasta el piso.
function patita(color, colorPie, largo, grosor) {
  const pivote = new THREE.Group();
  pivote.add(P(G.cil(grosor, grosor * 0.88, largo, 10), color, { y: -largo / 2 }));
  pivote.add(P(G.esf(grosor * 1.18, 1, 0.72, 1.3), colorPie, { y: -largo, z: grosor * 0.3 }));
  return pivote;
}

// Ojitos abiertos (con brillo) y cerrados (una rayita), para parpadear y dormir.
function ojitos(cabeza, { x, y, z, color, iris = null, r = 0.03 }) {
  const abiertos = new THREE.Group();
  const cerrados = new THREE.Group();
  for (const s of [-1, 1]) {
    if (iris) {
      abiertos.add(P(G.esf(r, 1.28, 1, 0.45), iris, { x: s * x, y, z, rz: s * 0.22, sinContorno: true }));
      abiertos.add(P(G.esf(r * 0.45, 0.75, 1.5, 0.4), TINTA, { x: s * x, y, z: z + 0.012, sinContorno: true }));
    } else {
      abiertos.add(P(G.esf(r, 1, 1.12, 0.6), color, { x: s * x, y, z, sinContorno: true }));
    }
    abiertos.add(P(G.esf(r * 0.32), 0xffffff, { x: s * x + 0.01, y: y + r * 0.4, z: z + 0.018, sinContorno: true, sombra: false }));
    cerrados.add(P(G.esf(r * 1.05, 1.25, 0.22, 0.45), TINTA, { x: s * x, y: y - 0.004, z: z + 0.004, sinContorno: true, sombra: false }));
  }
  cerrados.visible = false;
  cabeza.add(abiertos, cerrados);
  return { abiertos, cerrados };
}

// ------------------------------------------------------------------ 🐱 el gatito siamés
// Cremita, con las "puntas" café oscuro (orejas, carita, patitas y cola) y ojos celestes.
function gato() {
  const crema = 0xf8eddc;
  const punto = 0x5e4336;
  const patas = 0xd9c2a8;
  const raiz = new THREE.Group();
  const cuerpo = new THREE.Group();
  raiz.add(cuerpo);
  // el torso gira desde la cadera de atrás (para sentarse)
  const torso = new THREE.Group();
  torso.position.set(0, 0.235, -0.15);
  cuerpo.add(torso);
  torso.add(P(G.esf(0.165, 1, 0.92, 1.58), crema, { y: 0.03, z: 0.15 }));
  torso.add(P(G.esf(0.1, 1.2, 0.9, 1), 0xfff8ee, { y: -0.02, z: 0.31 })); // el pechito

  const pd = []; // delanteras (en el torso)
  const pt = []; // traseras (en el cuerpo)
  for (const s of [-1, 1]) {
    const d = patita(patas, punto, 0.2, 0.04);
    d.position.set(s * 0.085, -0.03, 0.3);
    torso.add(d);
    pd.push(d);
    const t = patita(patas, punto, 0.2, 0.043);
    t.position.set(s * 0.09, 0.225, -0.13);
    cuerpo.add(t);
    pt.push(t);
  }

  const cabeza = new THREE.Group();
  cabeza.position.set(0, 0.2, 0.37);
  torso.add(cabeza);
  cabeza.add(P(G.esf(0.15, 1.14, 0.98, 1), crema));
  cabeza.add(P(G.esf(0.104, 1.18, 0.95, 0.6), punto, { y: -0.03, z: 0.096 })); // la mascarita
  for (const s of [-1, 1]) {
    cabeza.add(P(G.cono(0.064, 0.14), punto, { x: s * 0.095, y: 0.128, z: -0.015, rz: -s * 0.3 }));
    cabeza.add(P(G.cono(0.034, 0.075), ROSITA, { x: s * 0.092, y: 0.118, z: 0.022, rz: -s * 0.3, sinContorno: true }));
    cabeza.add(P(G.esf(0.03, 1, 0.6, 0.3), ROSITA, { x: s * 0.118, y: -0.035, z: 0.098, sinContorno: true, sombra: false }));
  }
  const ojos = ojitos(cabeza, { x: 0.058, y: 0.022, z: 0.152, iris: 0x7cc4ff, r: 0.031 });
  cabeza.add(P(G.esf(0.016, 1.35, 0.85, 0.6), 0x2b1f1a, { y: -0.038, z: 0.158, sinContorno: true }));

  // la cola: cinco pedacitos que se curvan (la punta, oscura)
  const cola = new THREE.Group();
  cola.position.set(0, 0.06, -0.03);
  cola.rotation.x = -1.05;
  torso.add(cola);
  const trozos = [];
  let padre = cola;
  for (let i = 0; i < 5; i += 1) {
    const trozo = new THREE.Group();
    trozo.position.y = i === 0 ? 0 : 0.075;
    trozo.rotation.x = i === 0 ? 0 : 0.2;
    trozo.add(P(G.cil(0.031 - i * 0.002, 0.033 - i * 0.002, 0.085, 8), i < 2 ? crema : punto, { y: 0.04 }));
    trozo.add(P(G.esf(0.031 - i * 0.002), i < 2 ? crema : punto, { y: 0.08, sinContorno: true }));
    padre.add(trozo);
    trozos.push(trozo);
    padre = trozo;
  }
  return { raiz, cuerpo, torso, cabeza, pd, pt, cola, trozos, ojos, lengua: null, alto: 0.62, pasos: 15 };
}

// ------------------------------------------------------------------ 🐶 el perrito pomerania
// Una bolita de pelo naranja con melena cremita, orejitas paradas, carita de zorrito y la
// cola de plumero encima de la espalda.
function perro() {
  const pelo = 0xf3a24e;
  const claro = 0xffcd8a;
  const crema = 0xfff0d9;
  const raiz = new THREE.Group();
  const cuerpo = new THREE.Group();
  raiz.add(cuerpo);
  const torso = new THREE.Group();
  torso.position.set(0, 0.2, -0.12);
  cuerpo.add(torso);
  torso.add(P(G.esf(0.2, 1.08, 0.95, 1.22), pelo, { y: 0.08, z: 0.12 }));
  for (const s of [-1, 1]) torso.add(P(G.esf(0.1), pelo, { x: s * 0.15, y: 0.09, z: 0.03 })); // pelito de los lados
  torso.add(P(G.esf(0.185, 1.2, 1.05, 0.82), claro, { y: 0.16, z: 0.28 })); // la melena
  torso.add(P(G.esf(0.12, 1.1, 1, 0.7), crema, { y: 0.06, z: 0.37 }));

  const pd = [];
  const pt = [];
  for (const s of [-1, 1]) {
    const d = patita(pelo, crema, 0.165, 0.042);
    d.position.set(s * 0.085, -0.005, 0.27);
    torso.add(d);
    pd.push(d);
    const t = patita(pelo, crema, 0.165, 0.045);
    t.position.set(s * 0.1, 0.19, -0.11);
    cuerpo.add(t);
    pt.push(t);
  }

  const cabeza = new THREE.Group();
  cabeza.position.set(0, 0.32, 0.34);
  torso.add(cabeza);
  cabeza.add(P(G.esf(0.14, 1.12, 1, 1), pelo));
  cabeza.add(P(G.esf(0.09, 1.28, 0.88, 0.72), crema, { y: -0.04, z: 0.082 }));
  cabeza.add(P(G.esf(0.056, 1.1, 0.8, 1), crema, { y: -0.05, z: 0.13 })); // el hocico
  cabeza.add(P(G.esf(0.022, 1.3, 1, 0.8), TINTA, { y: -0.03, z: 0.188, sinContorno: true }));
  for (const s of [-1, 1]) {
    cabeza.add(P(G.cono(0.05, 0.09), pelo, { x: s * 0.075, y: 0.13, z: -0.01, rz: -s * 0.22 }));
    cabeza.add(P(G.cono(0.026, 0.05), ROSITA, { x: s * 0.074, y: 0.12, z: 0.018, rz: -s * 0.22, sinContorno: true }));
    cabeza.add(P(G.esf(0.028, 1, 0.6, 0.3), ROSITA, { x: s * 0.1, y: -0.04, z: 0.105, sinContorno: true, sombra: false }));
  }
  const ojos = ojitos(cabeza, { x: 0.058, y: 0.022, z: 0.125, color: TINTA, r: 0.03 });
  const lengua = P(G.esf(0.024, 0.95, 0.45, 1.25), 0xff8fab, { y: -0.088, z: 0.148, sinContorno: true });
  lengua.visible = false;
  cabeza.add(lengua);

  // la cola de plumero, encima de la espalda
  const cola = new THREE.Group();
  cola.position.set(0, 0.2, -0.03);
  torso.add(cola);
  cola.add(P(G.esf(0.12, 1.1, 0.85, 1.28), claro, { y: 0.07, z: 0.04, rx: 0.45 }));
  cola.add(P(G.esf(0.085), pelo, { y: 0.13, z: 0.13 }));
  return { raiz, cuerpo, torso, cabeza, pd, pt, cola, trozos: [], ojos, lengua, alto: 0.62, pasos: 21 };
}

// ------------------------------------------------------------------ la burbujita
function texturaBurbuja(texto) {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 104;
  const x = c.getContext('2d');
  const pintar = () => {
    x.clearRect(0, 0, 96, 104);
    x.fillStyle = '#fffdf7';
    x.strokeStyle = '#3a2745';
    x.lineWidth = 6;
    x.beginPath();
    x.arc(48, 46, 40, 0.62 * Math.PI, 0.38 * Math.PI);
    x.lineTo(48, 100);
    x.closePath();
    x.fill();
    x.stroke();
    x.textBaseline = 'middle';
    x.font = "44px 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
    return dibujarConIconos(x, texto, 48, 47, 44);
  };
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (!pintar()) iconosListos(texto).then(() => { pintar(); t.needsUpdate = true; });
  return t;
}

let texturaSombra = null;
function sombraRedonda() {
  if (!texturaSombra) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(58, 39, 69, .5)');
    g.addColorStop(1, 'rgba(58, 39, 69, 0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    texturaSombra = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(G.plano(0.62, 0.8), new THREE.MeshBasicMaterial({ map: texturaSombra, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.012;
  return m;
}

// ------------------------------------------------------------------ armar y animar
// `estado`: 'quieto' | 'sentado' | 'dormido' | 'comiendo' (caminar sale solo de `avance`).
export function crearMascota(tipo) {
  const m = tipo === 'pomerania' ? perro() : gato();
  m.raiz.scale.setScalar(1.25); // un poquito más grandes que de verdad, para que se luzcan
  const sombra = sombraRedonda();
  m.raiz.add(sombra);
  let estado = 'quieto';
  const k = { sentar: 0, dormir: 0, comer: 0, andar: 0 };
  let fase = 0;
  let reloj = Math.random() * 10;
  let salto = null; // { t, dur, alto }
  let parpadeo = 2 + Math.random() * 3;
  let alegria = 0; // la cola se mueve más rápido un ratito
  let globo = null;
  let globoHasta = 0;
  const baseCola = m.cola.rotation.x;
  const cabezaY = m.cabeza.position.y;

  function decir(texto, segundos = 2.2) {
    if (globo) { globo.material.map.dispose(); globo.material.dispose(); m.raiz.remove(globo); }
    globo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaBurbuja(texto), depthTest: false, transparent: true }));
    globo.renderOrder = 10;
    globo.position.set(0, m.alto + 0.36, 0);
    globo.scale.set(0.001, 0.001, 1);
    m.raiz.add(globo);
    globoHasta = reloj + segundos;
  }

  function animar(dt, { avance = 0 } = {}) {
    reloj += dt;
    const andando = Math.min(1, (avance / Math.max(dt, 1e-4)) / 0.7);
    k.andar = suave(k.andar, andando, 10, dt);
    k.sentar = suave(k.sentar, estado === 'sentado' ? 1 : 0, 6, dt);
    k.dormir = suave(k.dormir, estado === 'dormido' ? 1 : 0, 3.5, dt);
    k.comer = suave(k.comer, estado === 'comiendo' ? 1 : 0, 7, dt);
    alegria = Math.max(0, alegria - dt);
    fase += avance * m.pasos;

    // las patas: en diagonal al caminar; dobladas al sentarse o al dormir
    const paso = Math.sin(fase) * 0.62 * k.andar;
    const [di, dd] = m.pd;
    const [ti, td] = m.pt;
    di.rotation.x = paso + 0.5 * k.sentar - 1.25 * k.dormir;
    dd.rotation.x = -paso + 0.5 * k.sentar - 1.25 * k.dormir;
    ti.rotation.x = -paso - 1.25 * k.sentar + 1.15 * k.dormir;
    td.rotation.x = paso - 1.25 * k.sentar + 1.15 * k.dormir;
    for (const d of m.pd) d.scale.y = 1 + 0.55 * k.sentar - 0.3 * k.dormir;

    // el cuerpo: rebota al caminar, se sienta (el frente sube), se echa a dormir
    let alto = Math.abs(Math.sin(fase)) * 0.018 * k.andar - 0.045 * k.sentar - 0.13 * k.dormir - 0.03 * k.comer;
    if (salto) {
      salto.t += dt;
      const s = Math.min(1, salto.t / salto.dur);
      alto += Math.sin(s * Math.PI) * salto.alto;
      if (s >= 1) salto = null;
    }
    m.cuerpo.position.y = alto;
    m.torso.rotation.x = -0.5 * k.sentar + 0.06 * k.dormir + 0.08 * k.comer;
    const respira = 1 + Math.sin(reloj * (k.dormir > 0.5 ? 1.6 : 2.8)) * (k.dormir > 0.5 ? 0.03 : 0.012);
    m.torso.scale.set(1, respira, 1);

    // la cabeza: se mece al caminar, mira alrededor, se agacha a comer o a dormir
    const quieta = (1 - k.andar) * (1 - k.dormir) * (1 - k.comer);
    m.cabeza.rotation.y = Math.sin(reloj * 0.7) * 0.32 * quieta;
    m.cabeza.rotation.x = Math.sin(fase * 2) * 0.05 * k.andar + 0.55 * k.comer + Math.sin(reloj * 14) * 0.06 * k.comer + 0.3 * k.dormir;
    m.cabeza.rotation.z = Math.sin(reloj * 0.9) * 0.06 * quieta + 0.25 * k.dormir;
    m.cabeza.position.y = cabezaY - 0.1 * k.dormir - 0.05 * k.comer;

    // los ojos: parpadean, y se cierran al dormir
    parpadeo -= dt;
    const parpadea = parpadeo < 0.12;
    if (parpadeo < 0) parpadeo = 2.5 + Math.random() * 3.5;
    const cerrados = k.dormir > 0.5 || parpadea;
    m.ojos.abiertos.visible = !cerrados;
    m.ojos.cerrados.visible = cerrados;
    if (m.lengua) m.lengua.visible = (k.andar > 0.4 || alegria > 0) && k.dormir < 0.3;

    // la cola
    if (m.trozos.length) {
      // gatito: se mece despacito (y se enrolla al dormir)
      const v = alegria > 0 ? 6 : 1.8;
      m.cola.rotation.x = baseCola + 0.25 * k.sentar - 0.5 * k.dormir;
      m.cola.rotation.z = Math.sin(reloj * v) * 0.28 * (1 - k.dormir);
      m.cola.rotation.y = 1.3 * k.dormir;
      m.trozos.forEach((tr, i) => { if (i) tr.rotation.z = Math.sin(reloj * v - i * 0.7) * 0.18 * (1 - k.dormir) + 0.2 * k.dormir; });
    } else {
      // perrito: el plumero se menea rapidito (más si está feliz o caminando)
      const v = alegria > 0 ? 22 : k.andar > 0.3 ? 14 : 5;
      m.cola.rotation.z = Math.sin(reloj * v) * (alegria > 0 ? 0.4 : 0.18) * (1 - k.dormir);
    }

    // la sombra se achica en el aire
    sombra.scale.setScalar(Math.max(0.6, 1 - Math.max(0, alto) * 2));

    if (globo) {
      const vida = globoHasta - reloj;
      const kg = suave(globo.scale.y, vida > 0 ? 0.42 : 0, 14, dt);
      globo.scale.set(kg * 0.92, kg, 1);
      globo.position.y = m.alto + 0.36 + Math.sin(reloj * 3) * 0.02 - 0.14 * k.dormir;
      if (vida < -0.5) { globo.material.map.dispose(); globo.material.dispose(); m.raiz.remove(globo); globo = null; }
    }
  }

  return {
    raiz: m.raiz,
    tipo,
    get estado() { return estado; },
    ponerEstado(e) { estado = e; },
    decir,
    animar,
    // un saltito de alegría (y la cola se menea fuerte un ratito)
    saltar(alto = 0.22) { salto = { t: 0, dur: 0.42, alto }; alegria = 2.2; },
    feliz(seg = 2.5) { alegria = Math.max(alegria, seg); },
    destruir() { if (globo) { globo.material.map.dispose(); globo.material.dispose(); } },
  };
}
