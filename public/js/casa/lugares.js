// Las salidas 🚪: los lugares a donde pueden ir los dos fuera de la casa, en 3D (con las
// mismas piezas de caricatura que los muebles), y lo que pasa en cada uno: un guion
// cortito y animado que la escena (escena.js) va actuando con sus personajes.
//
//   🧺 patio      (el parque) picnic sobre una mantita, ver formas en las nubes y el columpio
//   🎬 cine       palomitas, una peli al azar (de amor, de miedo, de risa o animada)
//   ☕ cafe       una cita: cafecito, pastel, conversación… y algo bonito
//   🔭 estrellas  de noche en la colina: estrellas, una estrella fugaz y el telescopio
//
// Cada lugar ocupa el mismo espacio que el cuarto (8 x 8), así la cámara lo ve igualito.
// construirLugar(id) devuelve { grupo, noche, entrada, animar(t, dt), guion(api) }.

import * as THREE from '../../vendor/three.js';
import { pieza as P, G, C, construir } from './muebles3d.js';
import { dibujarConIconos, iconosListos } from '../emoji.js';

const azar = (a, b) => a + Math.random() * (b - a);
const elegir = (l) => l[Math.floor(Math.random() * l.length)];

function textura(w, h, pintar) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return { t, c };
}
const plano = (w, h, material, { x = 0, y = 0, z = 0, rx = -Math.PI / 2, ry = 0 } = {}) => {
  const m = new THREE.Mesh(G.plano(w, h), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, 0);
  m.receiveShadow = true;
  return m;
};

// El piso de un lugar (con su borde de tierra, como el cuarto).
function suelo(g, color, borde = C.maderaOscura) {
  g.add(P(G.caja(8.3, 0.3, 8.3, 0.08), color, { x: 4, y: -0.15, z: 4, sombra: false }));
  g.add(P(G.caja(8.5, 0.25, 8.5, 0.08), borde, { x: 3.9, y: -0.42, z: 3.9, sombra: false }));
}
// Una cerquita blanca a lo largo de los dos bordes del fondo.
function cerca(g) {
  for (let i = 0; i <= 10; i += 1) {
    const k = i * 0.8;
    g.add(P(G.caja(0.12, 0.8, 0.08, 0.03), C.blanco, { x: k, y: 0.4, z: 0.05 }));
    g.add(P(G.caja(0.08, 0.8, 0.12, 0.03), C.blanco, { x: 0.05, y: 0.4, z: k }));
  }
  for (const y of [0.3, 0.6]) {
    g.add(P(G.caja(8.1, 0.07, 0.05, 0.02), C.blanco, { x: 4, y, z: 0.05 }));
    g.add(P(G.caja(0.05, 0.07, 8.1, 0.02), C.blanco, { x: 0.05, y, z: 4 }));
  }
}
function flor(g, x, z, color) {
  g.add(P(G.cil(0.015, 0.015, 0.26, 5), C.verdeOscuro, { x, y: 0.13, z, sinContorno: true }));
  g.add(P(G.esf(0.07, 1, 0.7, 1), color, { x, y: 0.28, z }));
  g.add(P(G.esf(0.03), C.sol, { x, y: 0.31, z: z + 0.02, sinContorno: true }));
}
function arbol(g, x, z, escala = 1) {
  g.add(P(G.cil(0.16 * escala, 0.24 * escala, 1.5 * escala, 10), C.maderaOscura, { x, y: 0.75 * escala, z }));
  for (const [dx, dy, dz, r] of [[0, 2.0, 0, 0.95], [-0.55, 1.65, 0.45, 0.7], [0.5, 1.75, -0.45, 0.68], [0.2, 2.5, 0.15, 0.6]]) {
    g.add(P(G.esf(r * escala), C.verde, { x: x + dx * escala, y: dy * escala, z: z + dz * escala }));
  }
}

// ------------------------------------------------------------------ 🧺 el parque (id 'patio')
function patio() {
  const g = new THREE.Group();
  suelo(g, 0x9fdc8f, 0x8a5a3c);
  cerca(g);
  arbol(g, 1.3, 1.4);
  for (const [x, z] of [[0.9, 6.6], [6.8, 0.8], [2.6, 7.4], [7.4, 3.2], [5.0, 0.6], [0.6, 4.2], [7.5, 5.6], [3.6, 0.7]]) flor(g, x, z, elegir([C.rosa, C.fresa, C.lavanda, C.sol, C.blanco]));
  // camino de piedritas desde la casa
  for (let i = 0; i < 5; i += 1) g.add(P(G.cil(0.22, 0.24, 0.05, 12), C.crema, { x: 7.3 - i * 0.55, y: 0.02, z: 7.3 - i * 0.3, sinContorno: true }));
  // la mantita (a cuadros) con su canasta
  const { t: tela } = textura(128, 128, (x) => {
    for (let i = 0; i < 8; i += 1) for (let j = 0; j < 8; j += 1) { x.fillStyle = (i + j) % 2 ? '#ff8fa8' : '#fff4f6'; x.fillRect(i * 16, j * 16, 16, 16); }
  });
  g.add(plano(2.3, 1.9, new THREE.MeshToonMaterial({ map: tela }), { x: 3.85, y: 0.02, z: 4.7 }));
  g.add(P(G.caja(0.5, 0.32, 0.36, 0.06), C.maderaClara, { x: 4.75, y: 0.17, z: 4.1 }));
  g.add(P(G.toro(0.2, 0.025), C.madera, { x: 4.75, y: 0.38, z: 4.1 }));
  for (const [x, c] of [[3.4, C.rojo], [3.6, C.rojo], [4.1, C.sol]]) g.add(P(G.esf(0.07), c, { x, y: 0.08, z: 4.2 }));
  // el columpio
  const cx = 6.2;
  const cz = 1.7;
  for (const s of [-1, 1]) {
    g.add(P(G.cubo(0.1, 2.2, 0.1), C.madera, { x: cx + s * 0.75, y: 1.1, z: cz - 0.35, rx: 0.15 }));
    g.add(P(G.cubo(0.1, 2.2, 0.1), C.madera, { x: cx + s * 0.75, y: 1.1, z: cz + 0.35, rx: -0.15 }));
  }
  g.add(P(G.cil(0.06, 0.06, 1.7, 8), C.maderaOscura, { x: cx, y: 2.18, z: cz, rz: Math.PI / 2 }));
  const columpio = new THREE.Group();
  columpio.position.set(cx, 2.15, cz);
  for (const s of [-1, 1]) columpio.add(P(G.cil(0.015, 0.015, 1.55, 5), C.crema, { x: s * 0.32, y: -0.78, sinContorno: true }));
  const asiento = new THREE.Group();
  asiento.position.y = -1.55;
  asiento.add(P(G.caja(0.8, 0.08, 0.42, 0.03), C.fresa));
  columpio.add(asiento);
  g.add(columpio);
  // mariposas
  const mariposas = [0, 1, 2].map((i) => {
    const m = new THREE.Group();
    const ala = new THREE.MeshBasicMaterial({ color: [0xffb3d6, 0xb9e4ff, 0xfff3a8][i], side: THREE.DoubleSide });
    for (const s of [-1, 1]) {
      const a = new THREE.Mesh(G.esf(0.09, 1, 0.12, 0.8), ala);
      a.position.x = s * 0.08;
      a.userData.lado = s;
      m.add(a);
    }
    m.userData = { fase: i * 2.1, cx: 2 + i * 2, cz: 3 + i * 1.3 };
    g.add(m);
    return m;
  });
  let meneo = 0;
  return {
    grupo: g,
    noche: false,
    entrada: [[7.3, 7.0], [7.0, 7.4]],
    columpio: asiento,
    columpiar(si) { meneo = si ? 1 : 0; },
    animar(t) {
      columpio.rotation.x += ((Math.sin(t * 2.2) * 0.45 * meneo) - columpio.rotation.x) * 0.08;
      for (const m of mariposas) {
        const u = m.userData;
        m.position.set(u.cx + Math.sin(t * 0.6 + u.fase) * 1.3, 0.9 + Math.sin(t * 1.4 + u.fase) * 0.3, u.cz + Math.cos(t * 0.5 + u.fase) * 1.1);
        m.rotation.y = t * 0.6 + u.fase;
        for (const a of m.children) a.rotation.z = a.userData.lado * (0.3 + Math.sin(t * 18 + u.fase) * 0.6);
      }
    },
    async guion(api) {
      const { a, b, A, B } = api;
      api.narrar(`🧺 ${A} y ${B} se fueron al parque a hacer un picnic`);
      await Promise.all([api.ir(a, 3.3, 5.9), api.ir(b, 4.4, 5.9)]);
      await Promise.all([api.saltar(a, [3.3, 0.42, 4.9]), api.saltar(b, [4.4, 0.42, 4.9])]);
      api.pose(a, 'sentado'); api.pose(b, 'sentado');
      api.mirar(a, 4.4, 4.9); api.mirar(b, 3.3, 4.9);
      await api.esperar(0.8);
      api.decir(a, '🥪'); await api.esperar(1.3);
      api.decir(b, '🍓');
      api.narrar(`🍓 ${B} trajo fresas… ¡y le dio una a ${A} en la boca!`);
      await api.esperar(1.6);
      api.decir(a, '😋'); api.corazones([3.85, 1.6, 4.9], 4);
      await api.esperar(2);
      // ver formas en las nubes, acostados
      api.narrar('☁️ Se acostaron a buscar formas en las nubes');
      api.pose(a, 'quieto'); api.pose(b, 'quieto');
      await Promise.all([api.saltar(a, [3.4, 0.06, 5.25], 0.4), api.saltar(b, [4.3, 0.06, 5.25], 0.4)]);
      api.acostar(a, 0); api.acostar(b, 0);
      await api.esperar(1.6);
      api.decir(a, '🐰'); await api.esperar(1.4);
      api.decir(b, '🐳'); await api.esperar(1.4);
      api.decir(a, '😂'); api.decir(b, '😂');
      await api.esperar(1.6);
      api.acostar(a, null); api.acostar(b, null);
      await api.esperar(0.9);
      // el columpio
      api.narrar(`🌸 Después, ${A} empujó a ${B} en el columpio`);
      await Promise.all([api.ir(b, cx, cz + 1.3), api.ir(a, cx + 0.2, cz + 2.4)]);
      await api.saltar(b, [cx, 0.68, cz]);
      api.subirA(b, this.columpio);
      api.pose(b, 'sentado');
      api.deFrente(b);
      api.mirar(a, cx, cz);
      api.pose(a, 'regar');
      this.columpiar(true);
      await api.esperar(1);
      api.decir(b, '¡Wiii!'); await api.esperar(2.2);
      api.decir(a, '😆'); await api.esperar(1.8);
      this.columpiar(false);
      await api.esperar(1.2);
      api.bajar(b);
      api.pose(b, 'quieto'); api.pose(a, 'quieto');
      await api.saltar(b, [cx, 0, cz + 1.2]);
      // y un abrazo para terminar
      api.narrar('🤗 Y terminaron la tarde abrazaditos');
      await api.juntarse(a, b, 5.0, 4.6);
      api.corazones([5.0, 2.0, 4.6], 7);
      await api.esperar(2.8);
    },
  };
}

// ------------------------------------------------------------------ 🎬 el cine
const GENEROS = {
  amor: { nombre: 'amor', emoji: '💕', fondo: ['#ffb3d1', '#ffe0ef'] },
  miedo: { nombre: 'miedo', emoji: '👻', fondo: ['#2b2244', '#4b3c6e'] },
  risa: { nombre: 'risa', emoji: '😂', fondo: ['#ffe28a', '#fff6d6'] },
  dibujos: { nombre: 'dibujitos animados', emoji: '🌈', fondo: ['#9fd8ff', '#d6c4ff'] },
};
function cine() {
  const g = new THREE.Group();
  suelo(g, 0x3b2a5c, 0x241a3a);
  // paredes oscuras con lucecitas
  const pared = (w, x, z, ry) => { const m = P(G.caja(w, 3.4, 0.2, 0.04), 0x2d2147, { x, y: 1.7, z, ry }); g.add(m); };
  pared(8.3, 4, -0.1, 0);
  pared(8.3, -0.1, 4, Math.PI / 2);
  for (let i = 1; i < 8; i += 2) {
    const luz = new THREE.Mesh(G.esf(0.07), new THREE.MeshBasicMaterial({ color: 0xffd38a, toneMapped: false }));
    luz.position.set(0.05, 2.7, i);
    g.add(luz);
  }
  // la pantalla (con la peli pintada en un canvas) y sus cortinas
  const { t: tPeli, c: lienzo } = textura(320, 160, (x, w, h) => { x.fillStyle = '#111'; x.fillRect(0, 0, w, h); });
  const pantalla = new THREE.Mesh(G.plano(5.2, 2.4), new THREE.MeshBasicMaterial({ map: tPeli, toneMapped: false }));
  pantalla.position.set(4.2, 2.0, 0.08);
  g.add(pantalla);
  for (const x of [1.2, 7.2]) g.add(P(G.caja(0.8, 3.0, 0.15, 0.06), C.rojo, { x, y: 1.6, z: 0.15 }));
  // butacas: tres filas mirando a la pantalla
  const butaca = (x, z) => {
    g.add(P(G.caja(0.78, 0.4, 0.72, 0.08), C.rojo, { x, y: 0.25, z }));
    g.add(P(G.caja(0.78, 0.72, 0.18, 0.08), C.rojo, { x, y: 0.62, z: z + 0.34 }));
  };
  for (const z of [3.2, 4.6, 6.0]) for (let i = 0; i < 5; i += 1) if (!(z === 4.6 && (i === 2 || i === 3))) butaca(1.8 + i * 1.15, z);
  // las dos butacas de ellos (las de en medio de la fila 2)
  butaca(4.1, 4.6);
  butaca(5.25, 4.6);
  // el carrito de palomitas
  g.add(P(G.caja(0.9, 0.9, 0.6, 0.06), C.fresa, { x: 7.1, y: 0.45, z: 7.0 }));
  g.add(P(G.caja(0.8, 0.5, 0.5, 0.04), 0xfff6e0, { x: 7.1, y: 1.15, z: 7.0 }));
  for (let i = 0; i < 8; i += 1) g.add(P(G.esf(0.07), 0xfff3c4, { x: 6.85 + (i % 4) * 0.16, y: 1.28 + Math.floor(i / 4) * 0.08, z: 6.95, sinContorno: true }));
  let genero = 'amor';
  let pasando = false;
  let ultimo = 0;
  function pintarPeli(t) {
    const x = lienzo.getContext('2d');
    const w = lienzo.width;
    const h = lienzo.height;
    const gen = GENEROS[genero] || GENEROS.amor;
    if (!pasando) {
      x.fillStyle = '#1a1426'; x.fillRect(0, 0, w, h);
      x.fillStyle = '#ffd38a'; x.font = '700 28px Mali, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      if (genero === 'fin') x.fillText('FIN ♥', w / 2, h / 2);
      else dibujarConIconos(x, '🎬', w / 2, h / 2, 40);
    } else {
      const gr = x.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, gen.fondo[0]); gr.addColorStop(1, gen.fondo[1]);
      x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.font = '54px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      for (let i = 0; i < 3; i += 1) {
        const px = ((t * 40 + i * 110) % (w + 80)) - 40;
        dibujarConIconos(x, gen.emoji, px, h / 2 + Math.sin(t * 3 + i) * 26, 54);
      }
    }
    tPeli.needsUpdate = true;
  }
  pintarPeli(0);
  iconosListos(`🎬${Object.values(GENEROS).map((x2) => x2.emoji || '').join('')}`).then(() => pintarPeli(0));
  return {
    grupo: g,
    noche: true,
    entrada: [[7.4, 6.2], [7.0, 6.6]],
    peli(g2) { if (g2 === 'fin') { pasando = false; genero = 'fin'; } else { pasando = true; genero = g2; } },
    animar(t) { if (t - ultimo > 0.08) { ultimo = t; pintarPeli(t); } },
    async guion(api) {
      const { a, b, A, B } = api;
      const gen = elegir(Object.keys(GENEROS));
      api.narrar(`🎬 ${A} y ${B} fueron al cine a ver una peli de ${GENEROS[gen].nombre}`);
      await Promise.all([api.ir(a, 6.5, 7.3), api.ir(b, 6.3, 6.6)]);
      api.mirar(a, 7.1, 7.0); api.mirar(b, 7.1, 7.0);
      api.decir(a, '🍿'); await api.esperar(1.2);
      api.decir(b, '🥤'); await api.esperar(0.8);
      await Promise.all([api.ir(a, 4.1, 5.45), api.ir(b, 5.25, 5.45)]);
      await Promise.all([api.saltar(a, [4.1, 0.48, 4.55]), api.saltar(b, [5.25, 0.48, 4.55])]);
      api.pose(a, 'sentado'); api.pose(b, 'sentado');
      api.mirar(a, 4.1, 0); api.mirar(b, 5.25, 0);
      api.luces(false);
      api.narrar('🤫 Se apagaron las luces…');
      await api.esperar(1);
      this.peli(gen);
      await api.esperar(1.6);
      if (gen === 'miedo') {
        api.decir(b, '😱');
        api.narrar(`👻 ¡Qué susto! ${B} se escondió detrás de ${A}`);
        await api.esperar(1.4);
        api.decir(a, '🤗'); api.corazones([4.7, 1.9, 4.6], 3);
        await api.esperar(1.6);
        api.decir(a, '😨'); await api.esperar(1.2); api.decir(b, '😂');
      } else if (gen === 'amor') {
        api.decir(b, '🥹');
        api.narrar(`💕 En la parte más romántica, ${A} le tomó la mano a ${B}`);
        await api.esperar(1.5);
        api.decir(a, '💗'); api.corazones([4.7, 1.9, 4.6], 6);
        await api.esperar(2);
        api.decir(b, '😭💕');
      } else if (gen === 'risa') {
        api.decir(a, '😂'); await api.esperar(0.6); api.decir(b, '🤣');
        api.narrar('😂 No podían parar de reírse');
        await api.esperar(1.6);
        api.decir(b, '😂'); await api.esperar(0.6); api.decir(a, '🤭');
      } else {
        api.decir(a, '🤩'); await api.esperar(0.8); api.decir(b, '✨');
        api.narrar('🌈 Se sabían todas las canciones… ¡y las cantaron!');
        await api.esperar(1.6);
        api.decir(a, '🎶'); api.decir(b, '🎵');
      }
      await api.esperar(2);
      this.peli('fin');
      await api.esperar(1.2);
      api.luces(true);
      api.narrar('⭐⭐⭐⭐⭐ ¡Qué linda peli!');
      api.pose(a, 'quieto'); api.pose(b, 'quieto');
      await Promise.all([api.saltar(a, [4.1, 0, 5.4]), api.saltar(b, [5.25, 0, 5.4])]);
      api.gesto(a, 'aplaudir'); api.gesto(b, 'aplaudir');
      await api.esperar(1.6);
      await api.juntarse(a, b, 4.7, 6.2);
      api.corazones([4.7, 2.0, 6.2], 5);
      await api.esperar(2.2);
    },
  };
}

// ------------------------------------------------------------------ ☕ el café
function cafe() {
  const g = new THREE.Group();
  const { t: baldosas } = textura(128, 128, (x) => {
    for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) { x.fillStyle = (i + j) % 2 ? '#ffd9c2' : '#fff6ec'; x.fillRect(i * 32, j * 32, 32, 32); }
  });
  baldosas.wrapS = THREE.RepeatWrapping;
  baldosas.wrapT = THREE.RepeatWrapping;
  baldosas.repeat.set(3, 3);
  g.add(P(G.caja(8.5, 0.25, 8.5, 0.08), C.maderaOscura, { x: 3.9, y: -0.42, z: 3.9, sombra: false }));
  g.add(plano(8.2, 8.2, new THREE.MeshToonMaterial({ map: baldosas }), { x: 4, y: 0.0, z: 4 }));
  // paredes con ventana y lucecitas
  g.add(P(G.caja(8.3, 3.2, 0.2, 0.04), 0xffe6d4, { x: 4, y: 1.6, z: -0.1 }));
  g.add(P(G.caja(0.2, 3.2, 8.3, 0.04), 0xffd9e6, { x: -0.1, y: 1.6, z: 4 }));
  const { t: cielo } = textura(128, 64, (x, w, h) => {
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb9a1'); gr.addColorStop(1, '#ffe8c7');
    x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(92, 40, 12, 0, Math.PI * 2); x.fill();
  });
  g.add(new THREE.Mesh(G.plano(2.6, 1.3), new THREE.MeshBasicMaterial({ map: cielo, toneMapped: false })).translateX(5.5).translateY(1.9).translateZ(0.02));
  g.add(P(G.caja(2.8, 0.1, 0.1, 0.02), C.blanco, { x: 5.5, y: 1.25, z: 0.08 }));
  const focos = [];
  for (let i = 0; i < 10; i += 1) {
    const f = new THREE.Mesh(G.esf(0.05), new THREE.MeshBasicMaterial({ color: [0xfff3a8, 0xffb3d6, 0xb9e4ff][i % 3], transparent: true, toneMapped: false }));
    f.position.set(0.8 + i * 0.75, 2.85 - Math.sin((i / 9) * Math.PI) * 0.25, 0.1);
    g.add(f);
    focos.push(f);
  }
  // el mostrador con pasteles
  g.add(P(G.caja(0.9, 1.0, 3.6, 0.05), C.maderaClara, { x: 0.6, y: 0.5, z: 3.0 }));
  g.add(P(G.caja(1.0, 0.08, 3.7, 0.03), C.blanco, { x: 0.6, y: 1.04, z: 3.0 }));
  for (const [z, c] of [[1.8, C.rosa], [2.6, 0x8a5a3c], [3.4, C.sol], [4.2, C.lavanda]]) {
    g.add(P(G.cil(0.2, 0.2, 0.2, 16), c, { x: 0.6, y: 1.18, z }));
    g.add(P(G.esf(0.05), C.rojo, { x: 0.6, y: 1.32, z }));
  }
  // la mesita redonda con velita y las dos sillas
  g.add(P(G.cil(0.55, 0.55, 0.06, 22), C.blanco, { x: 4.2, y: 0.78, z: 4.6 }));
  g.add(P(G.cil(0.06, 0.1, 0.76, 10), C.grisOscuro, { x: 4.2, y: 0.39, z: 4.6 }));
  g.add(P(G.cil(0.04, 0.04, 0.12, 8), C.crema, { x: 4.2, y: 0.87, z: 4.6 }));
  const llama = new THREE.Mesh(G.esf(0.035, 0.8, 1.5, 0.8), new THREE.MeshBasicMaterial({ color: 0xffc94a, toneMapped: false }));
  llama.position.set(4.2, 0.97, 4.6);
  g.add(llama);
  for (const [x, ry] of [[3.25, Math.PI / 2], [5.15, -Math.PI / 2]]) {
    const s = construir('silla').grupo;
    s.position.set(x, 0, 4.6);
    s.rotation.y = ry;
    g.add(s);
  }
  // el pastel (aparece cuando lo traen)
  const pastel = new THREE.Group();
  pastel.add(P(G.cil(0.16, 0.16, 0.14, 16), C.rosa, { y: 0 }));
  pastel.add(P(G.esf(0.04), C.rojo, { y: 0.1 }));
  pastel.position.set(4.35, 0.88, 4.45);
  pastel.scale.setScalar(0.001);
  g.add(pastel);
  for (const [x, z] of [[7.4, 0.8], [7.4, 7.2]]) {
    g.add(P(G.cil(0.22, 0.18, 0.4, 12), C.terracota, { x, y: 0.2, z }));
    g.add(P(G.esf(0.35), C.verde, { x, y: 0.7, z }));
  }
  let pastelK = 0;
  return {
    grupo: g,
    noche: false,
    calido: true,
    entrada: [[7.3, 6.0], [7.0, 6.6]],
    ponerPastel() { pastelK = 1; },
    animar(t) {
      llama.scale.y = 1 + Math.sin(t * 12) * 0.2;
      focos.forEach((f, i) => { f.material.opacity = 0.6 + Math.sin(t * 2.4 + i) * 0.4; });
      const s = pastel.scale.x + (pastelK - pastel.scale.x) * 0.1;
      pastel.scale.setScalar(Math.max(0.001, s));
    },
    async guion(api) {
      const { a, b, A, B } = api;
      api.narrar(`☕ ${A} invitó a ${B} a una cita en el café`);
      await Promise.all([api.ir(a, 3.25, 5.6), api.ir(b, 5.15, 5.6)]);
      await Promise.all([api.saltar(a, [3.25, 0.58, 4.6]), api.saltar(b, [5.15, 0.58, 4.6])]);
      api.pose(a, 'sentado'); api.pose(b, 'sentado');
      api.mirar(a, 5.15, 4.6); api.mirar(b, 3.25, 4.6);
      await api.esperar(0.8);
      api.decir(a, '☕'); await api.esperar(1); api.decir(b, '🧋');
      api.narrar('🍰 Pidieron un cafecito y un pastel de fresa para compartir');
      await api.esperar(1.2);
      this.ponerPastel();
      await api.esperar(1.4);
      for (const [q, e] of [[a, '💬'], [b, '😊'], [a, '🤭'], [b, '😂'], [a, '🥰']]) { api.decir(q, e, 1.3); await api.esperar(1.05); }
      api.narrar(`🕯️ Entonces ${A} le dijo a ${B} algo muy bonito…`);
      api.decir(a, '💗'); await api.esperar(1.5);
      api.decir(b, '😳'); await api.esperar(1.2);
      api.decir(b, '💗'); api.corazones([4.2, 1.7, 4.6], 8, ['💗', '💕', '💖', '✨']);
      await api.esperar(2.2);
      api.narrar('💞 Y se fueron caminando juntitos');
      api.pose(a, 'quieto'); api.pose(b, 'quieto');
      await Promise.all([api.saltar(a, [3.25, 0, 5.5]), api.saltar(b, [5.15, 0, 5.5])]);
      await api.juntarse(a, b, 5.6, 6.6);
      api.corazones([5.6, 2, 6.6], 4);
      await api.esperar(2);
    },
  };
}

// ------------------------------------------------------------------ 🔭 la colina de las estrellas
function estrellas() {
  const g = new THREE.Group();
  suelo(g, 0x3f6b5c, 0x2a3d3a);
  for (const [x, z, r] of [[1.5, 1.6, 1.4], [6.5, 1.2, 1.1], [1.2, 6.6, 1.0]]) g.add(P(G.esf(r, 1, 0.35, 1), 0x4c7d69, { x, y: 0, z }));
  for (let i = 0; i < 24; i += 1) g.add(P(G.cono(0.04, azar(0.14, 0.24)), 0x5f9c80, { x: azar(0.4, 7.6), y: 0.08, z: azar(0.4, 7.6), sinContorno: true }));
  const { t: tela } = textura(64, 64, (x) => { for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) { x.fillStyle = (i + j) % 2 ? '#a99cff' : '#e8e2ff'; x.fillRect(i * 16, j * 16, 16, 16); } });
  g.add(plano(2.2, 2.0, new THREE.MeshToonMaterial({ map: tela }), { x: 3.8, y: 0.02, z: 4.4 }));
  const tele = construir('telescopio');
  tele.grupo.position.set(6.0, 0, 3.4);
  g.add(tele.grupo);
  // un farolito
  g.add(P(G.cil(0.04, 0.04, 1.1, 8), C.grisOscuro, { x: 2.0, y: 0.55, z: 3.0 }));
  const farol = new THREE.Mesh(G.esf(0.12), new THREE.MeshBasicMaterial({ color: 0xffe9a8, toneMapped: false }));
  farol.position.set(2.0, 1.18, 3.0);
  g.add(farol);
  const luz = new THREE.PointLight(0xffd38a, 1.4, 5, 1.6);
  luz.position.set(2.0, 1.2, 3.0);
  g.add(luz);
  // el cielo: estrellas atrás, la luna y luciérnagas
  const pos = [];
  for (let i = 0; i < 260; i += 1) pos.push(azar(-6, 10), azar(3.2, 9), azar(-6, 1.5));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const cieloEst = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.9, toneMapped: false }));
  g.add(cieloEst);
  const luna = new THREE.Mesh(G.esf(0.45), new THREE.MeshBasicMaterial({ color: 0xfff3c4, toneMapped: false }));
  luna.position.set(-0.6, 6.4, -1.2);
  g.add(luna);
  const luciernagas = Array.from({ length: 12 }, (_, i) => {
    const l = new THREE.Mesh(G.esf(0.035), new THREE.MeshBasicMaterial({ color: 0xfff6a0, transparent: true, toneMapped: false }));
    l.userData = { cx: azar(0.8, 7.2), cz: azar(0.8, 7.2), fase: i * 1.3 };
    g.add(l);
    return l;
  });
  const fugaz = new THREE.Mesh(G.cubo(1.4, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, toneMapped: false }));
  fugaz.rotation.z = -0.4;
  g.add(fugaz);
  let fugazT = -1;
  return {
    grupo: g,
    noche: true,
    entrada: [[7.3, 7.0], [7.0, 7.4]],
    lanzarFugaz() { fugazT = 0; },
    animar(t, dt) {
      cieloEst.material.opacity = 0.75 + Math.sin(t * 1.5) * 0.15;
      for (const l of luciernagas) {
        const u = l.userData;
        l.position.set(u.cx + Math.sin(t * 0.5 + u.fase) * 0.6, 0.5 + Math.sin(t * 1.1 + u.fase) * 0.3, u.cz + Math.cos(t * 0.4 + u.fase) * 0.6);
        l.material.opacity = 0.4 + Math.max(0, Math.sin(t * 2.6 + u.fase)) * 0.6;
      }
      if (fugazT >= 0) {
        fugazT += dt;
        const k = fugazT / 1.2;
        fugaz.position.set(-1 + k * 8, 7.5 - k * 3, -2 + k * 1);
        fugaz.material.opacity = Math.sin(Math.min(1, k) * Math.PI);
        if (k >= 1) { fugazT = -1; fugaz.material.opacity = 0; }
      }
    },
    async guion(api) {
      const { a, b, A, B } = api;
      api.narrar(`🔭 ${A} y ${B} subieron a la colina a ver las estrellas`);
      await Promise.all([api.ir(a, 3.4, 5.6), api.ir(b, 4.3, 5.6)]);
      await Promise.all([api.saltar(a, [3.4, 0.06, 5.0], 0.4), api.saltar(b, [4.3, 0.06, 5.0], 0.4)]);
      api.acostar(a, 0); api.acostar(b, 0);
      await api.esperar(1.4);
      api.decir(a, '✨'); await api.esperar(1.2); api.decir(b, '🌙');
      api.narrar('✨ Contaron estrellas: una, dos, tres… ¡ciento veintisiete!');
      await api.esperar(2.2);
      this.lanzarFugaz();
      api.narrar('🌠 ¡Una estrella fugaz! Los dos pidieron un deseo…');
      await api.esperar(0.6);
      api.decir(a, '🤞'); api.decir(b, '🤞');
      await api.esperar(2);
      api.decir(b, '¿Qué pediste?'); await api.esperar(1.8);
      api.decir(a, '🤫💛'); api.corazones([3.85, 1, 5], 5);
      await api.esperar(2);
      api.acostar(a, null); api.acostar(b, null);
      await api.esperar(0.9);
      api.narrar(`🔭 ${A} le enseñó a ${B} la luna por el telescopio`);
      await Promise.all([api.ir(a, 5.6, 4.0), api.ir(b, 6.6, 4.3)]);
      api.mirar(a, 6.0, 3.4); api.pose(a, 'mirar');
      api.decir(a, '🔭'); await api.esperar(1.5);
      api.mirar(b, 6.0, 3.4); api.decir(b, '😮'); await api.esperar(1.6);
      api.pose(a, 'quieto');
      api.narrar('💫 Fue una noche perfecta');
      await api.juntarse(a, b, 5.0, 5.4);
      api.corazones([5.0, 2, 5.4], 7, ['💛', '✨', '💫', '💗']);
      await api.esperar(2.6);
    },
  };
}

const LUGARES = { patio, cine, cafe, estrellas };
export const ID_LUGARES = Object.keys(LUGARES);
export function construirLugar(id) {
  const hacer = LUGARES[id];
  if (!hacer) return null;
  return hacer();
}
