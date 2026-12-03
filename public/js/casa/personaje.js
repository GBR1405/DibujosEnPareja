// Un personaje de la casa: el dibujo de cada quien, cortado en 10 piezas (plantilla.js) e
// "inflado" como un peluchito en 3D. Cada pieza deja de ser un papel plano: se calcula qué
// tan adentro de la silueta está cada punto y se abomba (más gordito en el centro, redondo
// en las orillas), por delante y por detrás. Así tiene frente, espalda y grosor de verdad:
//
//   - de frente se ve el dibujo tal cual;
//   - de espaldas se ve la misma silueta (orejas, peinado, ropa…) rellena del color que
//     más tiene esa pieza, con su borde de tinta: ya no el dibujo borroso de antes;
//   - al caminar gira de verdad hacia donde va (sin voltearse de golpe como una carta),
//     dobla las rodillas al dar cada paso, mece los brazos (con el codo doblado), sube y
//     baja y se tuerce un poquito;
//   - tiene codos y rodillas: abraza envolviendo al otro, se sienta con las piernas
//     colgando, se agacha, baila doblando las rodillas, se prepara antes de saltar y
//     amortigua al caer;
//   - cada articulación se mueve como un resorte (los antebrazos y la cabeza llegan un
//     poquito después), así nada se ve tieso.
//
//   raiz ─ (en el piso)
//   ├── inclinado (un poquito hacia atrás, para que la cámara de arriba no lo aplaste)
//   │   └── giro   (hacia dónde mira; o, acostado, hacia la cabecera)
//   │       └── cuerpo   (rebota, se ladea, se inclina, se sienta)
//   │           ├── piernaI ─ canillaI, piernaD ─ canillaD   (muslo y rodilla)
//   │           └── torso   (la cintura: se inclina, se tuerce, respira)
//   │               ├── cabeza
//   │               └── brazoI ─ antebrazoI, brazoD ─ antebrazoD   (hombro y codo)
//   ├── sombra   (un circulito en el piso, que se achica cuando salta)
//   └── globo    (el emoji que dice: 💤 ❤️ 🎵…)
//
// Poses: quieto, sentado, dormido, bailar, abrazar, besito, ofrecer, acariciar, mirar,
// cocinar, regar, leer, jugar, tocar (y caminar, mientras se mueve). Gestos: estirarse,
// mirar alrededor, saltito, saludar, bostezo, aplaudir, almohadazo. Para subirse o
// bajarse de un mueble da un saltito (saltarA); si es cerquita, unos pasitos.

import * as THREE from '../../vendor/three.js';
import { PIVOTES, PIES, partir } from './plantilla.js';
import { dibujarConIconos, iconosListos } from '../emoji.js';

export const ALTURA = 1.8; // lo que mide el personaje en el mundo (1 casilla = 1)
const ESCALA_DIBUJO = 0.8;  // a qué tamaño se corta el dibujo (más grande = más nítido)
const PASO_MALLA = 3;       // cada cuántos píxeles va un vértice de la malla
const TINTA = [58, 39, 69];

let texturaSombra = null;
function sombra() {
  if (!texturaSombra) {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(58, 39, 69, .38)');
    g.addColorStop(1, 'rgba(58, 39, 69, 0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    texturaSombra = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), new THREE.MeshBasicMaterial({ map: texturaSombra, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.015;
  return m;
}

// El globito con un emoji (o un textito) encima de la cabeza.
function texturaGlobo(texto) {
  const c = document.createElement('canvas');
  const emoji = [...texto].length <= 2;
  c.width = emoji ? 128 : 320;
  c.height = 128;
  const x = c.getContext('2d');
  const w = c.width;
  const pintar = () => {
    x.clearRect(0, 0, w, c.height);
    x.fillStyle = '#fffdf7';
    x.strokeStyle = '#3a2745';
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(24, 10);
    x.lineTo(w - 24, 10);
    x.quadraticCurveTo(w - 8, 10, w - 8, 26);
    x.lineTo(w - 8, 84);
    x.quadraticCurveTo(w - 8, 100, w - 24, 100);
    x.lineTo(w / 2 + 14, 100);
    x.lineTo(w / 2, 120);
    x.lineTo(w / 2 - 14, 100);
    x.lineTo(24, 100);
    x.quadraticCurveTo(8, 100, 8, 84);
    x.lineTo(8, 26);
    x.quadraticCurveTo(8, 10, 24, 10);
    x.closePath();
    x.fill();
    x.stroke();
    x.fillStyle = '#3a2745';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = emoji ? "64px 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif" : "600 44px Mali, 'Comic Sans MS', sans-serif";
    // los emojis se dibujan con los íconos de la app (iguales en todos los teléfonos)
    return dibujarConIconos(x, texto, w / 2, 58, emoji ? 64 : 44);
  };
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (!pintar()) iconosListos(texto).then(() => { pintar(); t.needsUpdate = true; });
  return { textura: t, ancho: c.width / 128 };
}

// ------------------------------------------------------------------ inflar una pieza
// El color que más tiene la pieza cerca de la orilla (sin contar la tinta): con ese se
// pinta la espalda. Se mira la orilla y no el centro porque el centro suele tener la cara
// o la pancita, y la orilla es "el pelaje" que da la vuelta.
function colorDominante(d, cuenta0 = null) {
  const vale = cuenta0 || (() => true);
  const cuenta = new Map();
  let mejor = null;
  let max = 0;
  let r = 0; let g = 0; let b = 0; let n = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 200 || !vale(i / 4)) continue;
    const luz = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
    if (luz < 75) continue;
    r += d[i]; g += d[i + 1]; b += d[i + 2]; n += 1;
    const k = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
    const v = (cuenta.get(k) || 0) + 1;
    cuenta.set(k, v);
    if (v > max) { max = v; mejor = k; }
  }
  if (mejor === null) return n ? [r / n, g / n, b / n] : [246, 234, 214];
  // el promedio de los píxeles de ese grupo (para que no quede "en escalones")
  r = 0; g = 0; b = 0; n = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 200 || !vale(i / 4)) continue;
    const k = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
    if (k === mejor) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n += 1; }
  }
  return [r / n, g / n, b / n];
}

// Distancia de cada píxel de adentro al borde de la silueta (aproximada, en dos pasadas).
function distancias(dentro, w, h) {
  const INF = 1e6;
  const dist = new Float32Array(w * h);
  for (let i = 0; i < w * h; i += 1) dist[i] = dentro[i] ? INF : 0;
  const D = Math.SQRT2;
  const en = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : dist[y * w + x]);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = y * w + x;
      if (!dist[i]) continue;
      dist[i] = Math.min(dist[i], en(x - 1, y) + 1, en(x, y - 1) + 1, en(x - 1, y - 1) + D, en(x + 1, y - 1) + D);
    }
  }
  for (let y = h - 1; y >= 0; y -= 1) {
    for (let x = w - 1; x >= 0; x -= 1) {
      const i = y * w + x;
      if (!dist[i]) continue;
      dist[i] = Math.min(dist[i], en(x + 1, y) + 1, en(x, y + 1) + 1, en(x + 1, y + 1) + D, en(x - 1, y + 1) + D);
    }
  }
  return dist;
}

// Un desenfoque de caja (3x3), para que el abombado quede lisito.
function alisar(v, w, h, pasadas = 2) {
  let a = v;
  let b = new Float32Array(w * h);
  for (let p = 0; p < pasadas; p += 1) {
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = y * w + x;
        if (!a[i]) { b[i] = 0; continue; }
        let s = 0; let n = 0;
        for (let dy = -1; dy <= 1; dy += 1) {
          const yy = y + dy;
          if (yy < 0 || yy >= h) { n += 3; continue; }
          for (let dx = -1; dx <= 1; dx += 1) {
            const xx = x + dx;
            n += 1;
            if (xx >= 0 && xx < w) s += a[yy * w + xx];
          }
        }
        b[i] = s / n;
      }
    }
    [a, b] = [b, a];
  }
  return a;
}

// Infla una pieza: devuelve las geometrías del frente y de la espalda (en unidades del
// mundo, centradas en la pieza) y los dos lienzos (el dibujo y la espalda).
// `tapar`: rellena los huequitos de adentro (donde estaba dibujado un bracito encima de
// la panza), para que no quede un agujero cuando el brazo se mueve.
function inflar(origen, s, { tope, grosor = 0.85, tapar = false }) {
  const w = origen.width;
  const h = origen.height;
  const ctx = origen.getContext('2d', { willReadFrequently: true });
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const dentro = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i += 1) dentro[i] = d[i * 4 + 3] >= 90 ? 1 : 0;
  const antes = distancias(dentro, w, h);
  let maxAntes = 0;
  for (let i = 0; i < w * h; i += 1) if (antes[i] > maxAntes) maxAntes = antes[i];
  const anillo = Math.max(6, maxAntes * 0.4);
  const color = colorDominante(d, (i) => antes[i] > 2.5 && antes[i] < anillo);

  if (tapar) {
    // Lo que no se alcanza desde la orilla sin cruzar la silueta es un hueco.
    const afuera = new Uint8Array(w * h);
    const pila = [];
    for (let x = 0; x < w; x += 1) { pila.push(x, (h - 1) * w + x); }
    for (let y = 0; y < h; y += 1) { pila.push(y * w, y * w + w - 1); }
    while (pila.length) {
      const i = pila.pop();
      if (afuera[i] || dentro[i]) continue;
      afuera[i] = 1;
      const x = i % w;
      if (x > 0) pila.push(i - 1);
      if (x < w - 1) pila.push(i + 1);
      if (i >= w) pila.push(i - w);
      if (i < w * (h - 1)) pila.push(i + w);
    }
    let cambio = false;
    for (let i = 0; i < w * h; i += 1) {
      if (dentro[i] || afuera[i]) continue;
      dentro[i] = 1;
      cambio = true;
      const a = d[i * 4 + 3] / 255;
      d[i * 4] = d[i * 4] * a + color[0] * (1 - a);
      d[i * 4 + 1] = d[i * 4 + 1] * a + color[1] * (1 - a);
      d[i * 4 + 2] = d[i * 4 + 2] * a + color[2] * (1 - a);
      d[i * 4 + 3] = 255;
    }
    if (cambio) ctx.putImageData(img, 0, 0);
  }

  // ---- qué tan alto se abomba cada píxel (un cuarto de círculo: redondo en la orilla)
  const dist = distancias(dentro, w, h);
  let maxD = 0;
  for (let i = 0; i < w * h; i += 1) if (dist[i] > maxD) maxD = dist[i];
  const D = Math.max(3, Math.min(maxD, tope));
  const T = D * grosor;
  const alto = new Float32Array(w * h);
  for (let i = 0; i < w * h; i += 1) {
    if (!dentro[i]) continue;
    const u = Math.min(dist[i], D) / D;
    alto[i] = T * Math.sqrt(Math.max(0, 1 - (1 - u) * (1 - u)));
  }
  const liso = alisar(alto, w, h);

  // ---- la espalda: la silueta con el color dominante y un borde de tinta por dentro
  const espalda = document.createElement('canvas');
  espalda.width = w;
  espalda.height = h;
  const ex = espalda.getContext('2d');
  const ei = ex.createImageData(w, h);
  const e = ei.data;
  const borde = Math.max(2, Math.min(w, h) * 0.028);
  for (let i = 0; i < w * h; i += 1) {
    const a = d[i * 4 + 3];
    if (!a) continue;
    // del borde (tinta) al color, con una orillita suave; y un poquito más oscuro cerca
    // de la orilla, como el pelito que da la vuelta
    const k = Math.min(1, Math.max(0, (dist[i] - borde) / 1.5));
    const sombreado = 0.92 + 0.08 * Math.min(1, dist[i] / (borde * 5));
    e[i * 4] = TINTA[0] + (color[0] * sombreado - TINTA[0]) * k;
    e[i * 4 + 1] = TINTA[1] + (color[1] * sombreado - TINTA[1]) * k;
    e[i * 4 + 2] = TINTA[2] + (color[2] * sombreado - TINTA[2]) * k;
    e[i * 4 + 3] = a;
  }
  ex.putImageData(ei, 0, 0);

  // ---- la malla: una rejilla con un vértice cada PASO_MALLA píxeles
  const cols = Math.ceil(w / PASO_MALLA) + 1;
  const filas = Math.ceil(h / PASO_MALLA) + 1;
  const n = cols * filas;
  const frente = new Float32Array(n * 3);
  const atras = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const altoEn = (px, py) => {
    const x = Math.min(w - 1, Math.max(0, Math.round(px)));
    const y = Math.min(h - 1, Math.max(0, Math.round(py)));
    return liso[y * w + x];
  };
  for (let j = 0; j < filas; j += 1) {
    for (let i = 0; i < cols; i += 1) {
      const px = Math.min(w, i * PASO_MALLA);
      const py = Math.min(h, j * PASO_MALLA);
      const k = j * cols + i;
      const x = (px - w / 2) * s;
      const y = (h / 2 - py) * s;
      const z = altoEn(px - 0.5, py - 0.5) * s;
      frente.set([x, y, z], k * 3);
      atras.set([x, y, -z], k * 3);
      uv.set([px / w, 1 - py / h], k * 2);
    }
  }
  // Solo las casillas que tienen algo de dibujo.
  const caras = [];
  const tiene = (i, j) => {
    const x0 = i * PASO_MALLA;
    const y0 = j * PASO_MALLA;
    for (let y = y0; y < Math.min(h, y0 + PASO_MALLA + 1); y += 1) {
      for (let x = x0; x < Math.min(w, x0 + PASO_MALLA + 1); x += 1) if (d[(y * w + x) * 4 + 3] > 20) return true;
    }
    return false;
  };
  for (let j = 0; j < filas - 1; j += 1) {
    for (let i = 0; i < cols - 1; i += 1) if (tiene(i, j)) caras.push(j * cols + i);
  }
  const indicesFrente = [];
  const indicesAtras = [];
  for (const a of caras) {
    const b = a + 1;
    const c = a + cols;
    const dd = c + 1;
    indicesFrente.push(a, c, b, b, c, dd);
    indicesAtras.push(a, b, c, b, dd, c);
  }
  const geometria = (pos, indices) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  };
  return { geoFrente: geometria(frente, indicesFrente), geoAtras: geometria(atras, indicesAtras), espalda };
}

// El material del peluchito: los colores del dibujo tal cual, con una luz suave que viene
// de arriba a la izquierda (así se nota lo redondo) y las orillas un poquito más oscuras.
const VERTICE = `
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const FRAGMENTO = `
  uniform sampler2D mapa;
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vec4 c = texture2D(mapa, vUv);
    if (c.a < 0.35) discard;
    vec3 n = normalize(vNormal);
    float dif = dot(n, normalize(vec3(-0.35, 0.8, 0.55)));
    float luz = 0.8 + 0.27 * smoothstep(-0.35, 0.9, dif);
    float orilla = pow(1.0 - clamp(n.z, 0.0, 1.0), 2.4);
    vec3 col = c.rgb * luz;
    col = mix(col, col * vec3(0.74, 0.7, 0.86), orilla * 0.6);
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }`;
function materialPeluche(textura) {
  return new THREE.ShaderMaterial({ uniforms: { mapa: { value: textura } }, vertexShader: VERTICE, fragmentShader: FRAGMENTO });
}

// Acerca `actual` a `meta` suavecito (sin saltos, sin importar los cuadros por segundo).
const suave = (actual, meta, rapidez, dt) => actual + (meta - actual) * (1 - Math.exp(-rapidez * dt));
const entrarSalir = (k) => (k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2);
// Diferencia de ángulos, entre -π y π.
const difAngulo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const suaveAngulo = (actual, meta, rapidez, dt) => actual + difAngulo(actual, meta) * (1 - Math.exp(-rapidez * dt));

// Hasta dónde gira hacia un lado (desde la cámara): más de esto se vería de perfil, que
// en un dibujo plano se ve flaquito. Así queda siempre de frente, de espaldas o en tres
// cuartos.
const GIRO_MAX = 1.08;

// ------------------------------------------------------------------ las articulaciones
// Cada articulación persigue su meta como un resorte (con su propia rapidez y rebote):
// las piernas, firmes (para que no patinen); los hombros, con un poquito de rebote; los
// antebrazos y la cabeza llegan un poquito después y se pasan apenas. Ese retrasito es lo
// que hace que se vean blanditos y vivos, no tiesos.
//
//   pI/pD  muslo adelante (−) o atrás (+)        rI/rD  rodilla (+ = se dobla)
//   lI/lD  pierna hacia el lado                   liftI/liftD  levantar la pierna
//   aI/aD  brazo adelante (−) o atrás (+)         bI/bD  brazo hacia adentro (bI +, bD −)
//                                                        o hacia arriba (bI −, bD +)
//   cI/cD  codo (− = el antebrazo va hacia adelante)
//   dI/dD  antebrazo hacia el lado (como bI/bD)
//   cab    ladear la cabeza · cabX: mirar abajo (+) o arriba (−) · cabY: voltear la cabeza
//   ladeo  ladearse · inclina: agacharse de la cintura · torsoY: torcerse
//   sentar (0 a 1) · agacha: doblar las rodillas (0 a 1)
const RESORTES = {
  pI: [40, 1], pD: [40, 1], rI: [40, 1], rD: [40, 1], lI: [30, 1], lD: [30, 1], liftI: [30, 1], liftD: [30, 1],
  aI: [16, 0.72], aD: [16, 0.72], bI: [16, 0.72], bD: [16, 0.72],
  cI: [12, 0.58], cD: [12, 0.58], dI: [12, 0.58], dD: [12, 0.58],
  cab: [9, 0.6], cabX: [9, 0.62], cabY: [8, 0.62],
  ladeo: [11, 0.78], inclina: [11, 0.8], torsoY: [11, 0.75],
  sentar: [10, 0.95], agacha: [13, 0.7],
};
const CLAVES = Object.keys(RESORTES);

// Gestos (encima de la pose). Cada uno dura `dur` segundos y cambia la pose según qué tan
// avanzado va (k de 0 a 1; `e` sube y baja suavecito; t: el reloj).
const GESTOS = {
  estirarse: { dur: 2, f: (g, k, e) => { g.bI = -2.75 * e; g.bD = 2.75 * e; g.cI *= 1 - e; g.cD *= 1 - e; g.dI = -0.2 * e; g.dD = 0.2 * e; g.aI *= 1 - e; g.aD *= 1 - e; g.cabX = -0.35 * e; g.estira += 0.07 * e; g.rebote += 0.05 * e; } },
  mirarAlrededor: { dur: 2.6, f: (g, k) => { const s = Math.sin(k * Math.PI * 2); g.cabY = s * 0.75; g.cab += s * 0.06; g.torsoY += s * 0.14; } },
  // se agacha (preparándose), salta con los bracitos arriba y amortigua al caer
  saltito: {
    dur: 0.85,
    f: (g, k) => {
      const prep = k < 0.22 ? Math.sin((k / 0.22) * Math.PI) : 0;
      const aire = k >= 0.18 && k < 0.78 ? Math.sin(((k - 0.18) / 0.6) * Math.PI) : 0;
      const cae = k >= 0.74 ? Math.sin(((k - 0.74) / 0.26) * Math.PI) : 0;
      g.agacha = Math.max(g.agacha, prep * 0.75 + cae * 0.5);
      g.rebote += aire * 0.36;
      g.rI += aire * 0.7; g.rD += aire * 0.55; g.pI -= aire * 0.35; g.pD -= aire * 0.2;
      g.bI -= (aire * 1.5 + prep * 0.2); g.bD += aire * 1.5 + prep * 0.2; g.cI -= aire * 0.5; g.cD -= aire * 0.5;
      g.aI += prep * 0.5; g.aD += prep * 0.5;
      g.estira += aire * 0.06 - prep * 0.05 - cae * 0.04;
      g.cabX -= aire * 0.15;
    },
  },
  // saluda con la mano: el brazo arriba y el antebrazo de lado a lado
  saludar: { dur: 1.8, f: (g, k, e, t) => { g.bD = 2.15 * e; g.aD = -0.25 * e; g.cD = -0.25 * e; g.dD = (0.55 + Math.sin(t * 12) * 0.45) * e; g.cab = 0.12 * e; g.ladeo -= 0.06 * e; g.cabY += 0.1 * e; } },
  // se tapa la boca para bostezar
  bostezo: { dur: 2.2, f: (g, k, e) => { g.aI = -1.35 * e; g.bI = 0.55 * e; g.cI = -2.1 * e; g.dI = 0.3 * e; g.bD = 0.5 * e; g.cabX = -0.38 * e; g.estira += 0.05 * e; g.inclina -= 0.06 * e; } },
  aplaudir: { dur: 1.5, f: (g, k, e, t) => { const c = Math.sin(t * 20); g.aI = -1.0 * e; g.aD = -1.0 * e; g.bI = 0.5 * e; g.bD = -0.5 * e; g.cI = -0.8 * e; g.cD = -0.8 * e; g.dI = (0.35 + c * 0.35) * e; g.dD = -(0.35 + c * 0.35) * e; g.rebote += Math.abs(Math.sin(t * 10)) * 0.04 * e; } },
  // un almohadazo: el brazo bien arriba… ¡y pum!
  almohadazo: {
    dur: 1.1,
    f: (g, k, e) => {
      const arriba = k < 0.45 ? Math.sin((k / 0.45) * Math.PI / 2) : Math.max(0, 1 - (k - 0.45) / 0.15);
      const golpe = k > 0.45 ? Math.sin(Math.min(1, (k - 0.45) / 0.4) * Math.PI) : 0;
      g.aD = -2.7 * arriba - 0.7 * golpe; g.cD = -1.2 * arriba - 0.2 * golpe; g.bD = 0.3 * arriba;
      g.torsoY += -0.3 * arriba + 0.35 * golpe; g.inclina += -0.08 * arriba + 0.15 * golpe;
      g.agacha = Math.max(g.agacha, golpe * 0.3);
      g.estira += 0.05 * arriba - 0.04 * golpe;
      g.aI = -0.4 * e; g.cI = -0.6 * e;
    },
  },
};

// `imagen`: el dibujo del personaje (canvas o <img>, 3:4). `cuenta`: { id, nombre }.
// `yaw`: desde dónde mira la cámara (el personaje "de frente" mira hacia allá).
export function crearPersonaje(imagen, cuenta, { yaw = Math.PI / 4 } = {}) {
  const { partes, escala } = partir(imagen, ESCALA_DIBUJO);
  const s = ALTURA / (PIES * escala); // unidades del mundo por píxel de la pieza
  const piesY = PIES * escala;
  const aMundo = (px, py) => [(px - 300 * escala) * s, (piesY - py) * s];

  const raiz = new THREE.Group();
  raiz.userData.personaje = cuenta.id;
  // inclinado hacia atrás (visto desde la cámara), sobre el eje de "la derecha de la pantalla"
  const inclinado = new THREE.Group();
  const ejeInclinar = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  raiz.add(inclinado);
  const giro = new THREE.Group();
  giro.rotation.order = 'YXZ';
  giro.rotation.y = yaw;
  inclinado.add(giro);
  const cuerpo = new THREE.Group();
  giro.add(cuerpo);

  const mallas = [];
  const desechos = [];
  // Un "hueso": un grupo en la articulación, con su pieza inflada adentro. `atras`: un
  // poquito hacia atrás (los antebrazos y las pantorrillas, para que en el codo o la
  // rodilla, estirados, se vea la pieza de arriba).
  function hueso(nombre, padre, { atras = 0, ...opciones }) {
    const g = new THREE.Group();
    const [pvx, pvy] = PIVOTES[nombre].map((v) => v * escala);
    const [mx, my] = aMundo(pvx, pvy);
    const [px, py] = padre.userData.pivoteMundo || [0, 0];
    g.position.set(mx - px, my - py, 0);
    g.userData.pivoteMundo = [mx, my];
    g.userData.base = g.position.clone();
    padre.add(g);
    const p = partes[nombre];
    if (p) {
      const { geoFrente, geoAtras, espalda } = inflar(p.canvas, s, opciones);
      const pieza = new THREE.Group();
      const [cx, cy] = aMundo(p.x + p.w / 2, p.y + p.h / 2);
      pieza.position.set(cx - mx, cy - my, -atras);
      for (const [geo, lienzo] of [[geoFrente, p.canvas], [geoAtras, espalda]]) {
        const tex = new THREE.CanvasTexture(lienzo);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        const malla = new THREE.Mesh(geo, materialPeluche(tex));
        // la sombra en el piso, con la forma del dibujo (no un rectángulo)
        malla.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.35 });
        malla.castShadow = true;
        malla.userData.personaje = cuenta.id;
        pieza.add(malla);
        mallas.push(malla);
        desechos.push(tex, geo, malla.material, malla.customDepthMaterial);
      }
      g.add(pieza);
    }
    return g;
  }
  const u = escala; // los topes del abombado van en píxeles del dibujo de 600 x 800
  cuerpo.userData.pivoteMundo = [0, 0];
  const piernaI = hueso('piernaI', cuerpo, { tope: 44 * u });
  const canillaI = hueso('canillaI', piernaI, { tope: 44 * u, atras: 0.008 });
  const piernaD = hueso('piernaD', cuerpo, { tope: 44 * u });
  const canillaD = hueso('canillaD', piernaD, { tope: 44 * u, atras: 0.008 });
  const torso = hueso('torso', cuerpo, { tope: 62 * u, tapar: true });
  const cabeza = hueso('cabeza', torso, { tope: 74 * u, grosor: 0.9, tapar: true });
  const brazoI = hueso('brazoI', torso, { tope: 38 * u });
  const antebrazoI = hueso('antebrazoI', brazoI, { tope: 38 * u, atras: 0.008 });
  const brazoD = hueso('brazoD', torso, { tope: 38 * u });
  const antebrazoD = hueso('antebrazoD', brazoD, { tope: 38 * u, atras: 0.008 });
  const largoPierna = (PIES - PIVOTES.piernaI[1]) * escala * s;

  const laSombra = sombra();
  raiz.add(laSombra);

  // ---- el globito
  let globo = null;
  let globoHasta = 0;
  let reloj = 0;
  function decir(texto, segundos = 2.6) {
    if (globo) { globo.material.map.dispose(); globo.material.dispose(); raiz.remove(globo); }
    const { textura, ancho } = texturaGlobo(texto);
    globo = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura, depthTest: false, transparent: true }));
    globo.renderOrder = 10;
    globo.position.set(0, ALTURA + 0.55, 0);
    globo.userData.ancho = ancho;
    globo.scale.set(0.001, 0.001, 1);
    raiz.add(globo);
    globoHasta = reloj + segundos;
  }

  // ---- saltitos (para subirse y bajarse de los muebles) y pasitos (si es cerquita)
  // Un salto de verdad se prepara (se agacha un instante), encoge las piernas en el aire
  // y amortigua al caer. Un movimiento bajito (arco < 0.12) es un par de pasitos.
  let viaje = null;
  function saltarA(hasta, { dur = 0.42, arco = 0.32, alFin } = {}) {
    const paso = arco < 0.12;
    viaje = { desde: raiz.position.clone(), hasta: hasta.clone(), t: 0, dur, arco, alFin, paso, previa: paso ? 0 : 0.12 };
  }

  // ---- hacia dónde mira (ángulo desde la cámara: 0 = de frente, π = de espaldas)
  let mira = 0;
  let miraMeta = 0;
  let miraAntes = 0;
  let vueltaVel = 0; // qué tan rápido está girando (para inclinarse en las curvas)

  // ---- acostarse (boca arriba, con la cabeza hacia `yawCama`)
  let acostarse = false;
  let tumbado = 0;
  let yawCama = yaw;

  // ---- poses, gestos y la mirada
  let pose = 'quieto';
  let tPose = 0;    // cuánto lleva en la pose (para coreografías: abrazos, bailes)
  let espejo = 1;   // 1 o −1: de qué lado está el otro (abrazos, besitos) o bailar en espejo
  let variante = 0; // 0 o 1: el abrazo por los hombros o por la cintura
  let fase = 0;     // el paso al caminar (avanza con la distancia: así no "patina")
  let andar = 0;    // 0 = quieto, 1 = caminando (se mezcla suave)
  let gesto = null;
  let mirada = 0;   // hacia dónde mira con la cabeza cuando está tranquilo (cambia de a ratos)
  let miradaX = 0;
  let otraMirada = 1 + Math.random() * 2;
  const animo = { desanimado: false };
  const m = Object.fromEntries(CLAVES.map((k) => [k, 0]));
  const vel = Object.fromEntries(CLAVES.map((k) => [k, 0]));
  m.cI = -0.2; m.cD = -0.2;

  function resortes(g, dt) {
    const n = Math.max(1, Math.ceil(dt * 120));
    const h = dt / n;
    for (const k of CLAVES) {
      const [w, z] = RESORTES[k];
      let x = m[k];
      let v = vel[k];
      const meta = g[k];
      for (let i = 0; i < n; i += 1) {
        v += (w * w * (meta - x) - 2 * z * w * v) * h;
        x += v * h;
      }
      m[k] = x;
      vel[k] = v;
    }
  }

  function animar(dt, { avance = 0 } = {}) {
    reloj += dt;
    tPose += dt;
    const t = reloj;

    // ---- el saltito (o los pasitos) de un lugar a otro
    let altoViaje = 0;
    let enElAire = 0;
    if (viaje) {
      if (viaje.previa > 0) {
        viaje.previa -= dt; // se prepara
      } else {
        viaje.t += dt;
        const k = Math.min(1, viaje.t / viaje.dur);
        const antes = raiz.position.clone();
        raiz.position.lerpVectors(viaje.desde, viaje.hasta, entrarSalir(k));
        altoViaje = Math.sin(k * Math.PI) * viaje.arco;
        raiz.position.y += altoViaje;
        if (viaje.paso) avance += Math.hypot(raiz.position.x - antes.x, raiz.position.z - antes.z) * 1.6; // pasitos
        else enElAire = Math.sin(k * Math.PI);
        if (k >= 1) {
          if (!viaje.paso) vel.agacha += 5.5; // amortigua al caer
          const fin = viaje.alFin;
          viaje = null;
          if (fin) fin();
        }
      }
    }

    const moviendose = avance > 0.0004;
    andar = suave(andar, moviendose ? 1 : 0, 8, dt);
    if (moviendose) fase += (avance / 0.9) * Math.PI * 2; // dos pasitos cada 0.9 casillas
    else fase = suave(fase, Math.round(fase / Math.PI) * Math.PI, 5, dt); // junta los pies

    // Girar hacia donde va: rápido al principio y frenando al final (sin voltearse de golpe).
    miraAntes = mira;
    mira = suaveAngulo(mira, miraMeta, 7, dt);
    vueltaVel = suave(vueltaVel, dt > 0 ? difAngulo(miraAntes, mira) / dt : 0, 10, dt);

    // la mirada: de vez en cuando voltea la cabeza a otro lado (con su reboteo natural)
    otraMirada -= dt;
    if (otraMirada <= 0) {
      otraMirada = 1.4 + Math.random() * 3.6;
      mirada = Math.random() < 0.35 ? 0 : (Math.random() * 2 - 1) * 0.5;
      miradaX = (Math.random() * 2 - 1) * 0.1;
    }

    const respira = Math.sin(t * 1.9);
    const tp = tPose;
    const e = espejo;
    const g = Object.fromEntries(CLAVES.map((k) => [k, 0]));
    g.rebote = 0;
    g.estira = 0;
    g.cI = -0.2; g.cD = -0.2;
    switch (pose) {
      case 'sentado': {
        g.sentar = 1;
        // las piernas cuelgan y se mecen (a ratitos)
        const mece = Math.max(0, Math.sin(t * 0.37)) * 0.28;
        g.pI = -1.45; g.pD = -1.45;
        g.rI = 1.3 + Math.sin(t * 2.4) * mece; g.rD = 1.3 + Math.sin(t * 2.4 + 2.2) * mece;
        g.lI = 0.1; g.lD = -0.1;
        g.aI = -0.5; g.aD = -0.5; g.bI = 0.34 + respira * 0.02; g.bD = -0.34 - respira * 0.02; g.cI = -0.8; g.cD = -0.8; // las manitos en las piernas
        g.inclina = -0.04;
        g.cab = Math.sin(t * 0.7) * 0.07;
        g.cabY = mirada * 0.8;
        g.cabX = miradaX;
        break;
      }
      case 'dormido':
        g.bI = 0.14; g.bD = -0.14; g.cI = -0.45; g.cD = -0.35;
        g.pI = -0.25; g.pD = -0.1; g.rI = 0.45; g.rD = 0.25; // una rodillita doblada
        g.cab = 0.12 + Math.sin(t * 0.5) * 0.05;
        g.estira = Math.sin(t * 1.3) * 0.022; // respira hondo
        break;
      case 'bailar': {
        const b = tp * 6.5;
        const pulso = Math.max(0, -Math.cos(b * 2));
        g.agacha = 0.15 + pulso * 0.28; // rebota doblando las rodillas
        g.ladeo = Math.sin(b) * 0.13 * e;
        g.torsoY = Math.sin(b * 0.5) * 0.3 * e;
        g.bI = -1.85 + Math.sin(b * 2) * 0.3; g.bD = 1.85 - Math.sin(b * 2 + 0.8) * 0.3;
        g.cI = -0.9 + Math.sin(b * 2) * 0.5; g.cD = -0.9 - Math.sin(b * 2) * 0.5; // los antebrazos bombean
        g.dI = -0.3; g.dD = 0.3;
        g.aI = Math.sin(b) * 0.35; g.aD = -Math.sin(b) * 0.35;
        g.lI = Math.max(0, Math.sin(b)) * 0.22 * e; g.lD = -Math.max(0, -Math.sin(b)) * 0.22 * e; // paso a un lado
        g.rI += Math.max(0, Math.sin(b)) * 0.35; g.rD += Math.max(0, -Math.sin(b)) * 0.35;
        g.cab = Math.sin(b + 1) * 0.15 * e;
        g.cabX = pulso * 0.08;
        g.rebote = pulso * 0.03;
        g.estira = -pulso * 0.04;
        break;
      }
      case 'abrazar': {
        // Un abrazo de lado, "para la foto" (así se les ven las caritas): primero abre los
        // brazos; después el de cerca va por encima de los hombros del otro (o por su
        // cintura, en la variante 1) y el de lejos se cruza por delante; juntan las cabezas,
        // se aprietan y se mecen juntos. `espejo`: de qué lado está el otro (1 = a la derecha
        // de la pantalla).
        const L = e;
        const kk = entrarSalir(Math.min(1, tp / 0.5));
        const abre = tp < 0.42 ? Math.sin((tp / 0.42) * Math.PI) : 0;
        const mece = Math.sin(Math.max(0, tp - 0.6) * 2.3) * Math.min(1, Math.max(0, tp - 0.6) * 2);
        // (los valores son para el brazo derecho; el izquierdo, en espejo)
        const cerca = variante === 0 ? { a: -0.3, b: 1.5, c: -0.3, d: -1.35 } : { a: -0.2, b: 0.8, c: -0.55, d: 0.3 };
        const lejos = { a: -1.05, b: -0.95, c: -1.25, d: -0.45 };
        const [ce, le] = L > 0 ? ['D', 'I'] : ['I', 'D'];
        const signo = (lado) => (lado === 'D' ? 1 : -1);
        g[`a${ce}`] = cerca.a * kk;
        g[`b${ce}`] = signo(ce) * (cerca.b * kk + abre * 0.4);
        g[`c${ce}`] = cerca.c * kk;
        g[`d${ce}`] = signo(ce) * cerca.d * kk;
        g[`a${le}`] = lejos.a * kk;
        g[`b${le}`] = signo(le) * (lejos.b * kk + abre * 0.9);
        g[`c${le}`] = lejos.c * kk;
        g[`d${le}`] = signo(le) * lejos.d * kk;
        g.ladeo = -0.09 * L * kk + mece * 0.05;
        g.torsoY = 0.12 * L * kk + mece * 0.05;
        g.cab = -0.3 * L * kk + mece * 0.04; // la cabeza recostada en el otro
        g.cabY = 0.15 * L * kk;
        g.cabX = 0.06 * kk;
        g.inclina = 0.04 * kk;
        g.agacha = 0.06 * kk;
        g.estira = -Math.max(0, Math.sin(tp * 4.5)) * 0.018 * kk; // apretujón
        if (variante === 1) g[`r${le}`] = 0.85 * entrarSalir(Math.min(1, Math.max(0, tp - 0.5) / 0.4)); // levanta el piecito
        else { g.rI = 0.1 + Math.max(0, mece) * 0.14; g.rD = 0.1 + Math.max(0, -mece) * 0.14; }
        break;
      }
      case 'besito': {
        // un besito en el cachete: se inclina hacia el otro de puntitas, con las manos atrás
        // y la piernita de lejos levantada
        const L = e;
        const va = entrarSalir(Math.min(1, tp / 0.45));
        const le = L > 0 ? 'I' : 'D';
        g.ladeo = -0.2 * L * va;
        g.torsoY = 0.25 * L * va;
        g.inclina = 0.06 * va;
        g.aI = 0.45 * va; g.aD = 0.45 * va; g.bI = 0.28; g.bD = -0.28; g.cI = -0.95 * va; g.cD = -0.95 * va;
        g[`p${le}`] = 0.25 * va; g[`r${le}`] = 1.0 * va;
        g.cab = -0.32 * L * va; g.cabY = 0.35 * L * va; g.cabX = 0.05 * va;
        g.rebote = 0.05 * va;
        break;
      }
      case 'ofrecer': // con las dos manitos hacia adelante, dando algo
        g.aI = -1.15; g.aD = -1.15; g.bI = 0.42; g.bD = -0.42; g.cI = -0.55; g.cD = -0.55; g.dI = 0.15; g.dD = -0.15;
        g.inclina = 0.1;
        g.cab = 0.14; g.cabX = 0.08;
        g.rebote = Math.abs(Math.sin(t * 6)) * 0.015;
        break;
      case 'acariciar': // se agacha y acaricia (a la mascota)
        g.agacha = 0.75;
        g.inclina = 0.32;
        g.aD = -1.15 + Math.sin(t * 5) * 0.16; g.cD = -0.35 + Math.sin(t * 5) * 0.25; g.bD = -0.12;
        g.aI = -0.45; g.cI = -0.7; g.bI = 0.2; // la otra mano en la rodilla
        g.cabX = 0.35; g.cab = Math.sin(t * 1.5) * 0.08;
        break;
      case 'cocinar':
        g.aI = -0.75; g.aD = -0.7 + Math.sin(t * 7) * 0.12; // revuelve
        g.cI = -1.05; g.cD = -1.1 + Math.cos(t * 7) * 0.25;
        g.bI = 0.3; g.bD = -0.3;
        g.cabX = 0.24 + Math.sin(t * 1.2) * 0.05;
        g.inclina = 0.08;
        g.rI = Math.max(0, Math.sin(t * 0.6)) * 0.18;
        break;
      case 'regar':
        g.aD = -1.0 + Math.sin(t * 2.5) * 0.1; g.cD = -0.25; g.bD = -0.15; g.dD = Math.sin(t * 2.5) * 0.1;
        g.aI = 0.1; g.cI = -0.25; g.bI = 0.12;
        g.ladeo = -0.05;
        g.cabX = 0.2;
        g.inclina = 0.07;
        break;
      case 'leer': {
        const hoja = (t % 5) > 4.4 ? Math.sin((((t % 5) - 4.4) / 0.6) * Math.PI) : 0; // da vuelta la página
        g.aI = -0.75; g.aD = -0.75; g.cI = -1.35; g.cD = -1.35 - hoja * 0.4; g.bI = 0.45; g.bD = -0.45 + hoja * 0.4;
        g.cabX = 0.32 + Math.sin(t * 0.6) * 0.04;
        g.cab = Math.sin(t * 0.4) * 0.05;
        break;
      }
      case 'jugar':
        g.aI = -0.85; g.aD = -0.85; g.cI = -1.15 + Math.sin(t * 16) * 0.06; g.cD = -1.15 - Math.cos(t * 13) * 0.06;
        g.bI = 0.38; g.bD = -0.38;
        g.inclina = 0.12;
        g.cabX = 0.15;
        g.ladeo = Math.sin(t * 1.7) * 0.06;
        g.rebote = Math.abs(Math.sin(t * 4)) * 0.02;
        break;
      case 'tocar':
        g.aI = -0.75; g.aD = -0.75;
        g.cI = -1.0 - Math.max(0, Math.sin(t * 9)) * 0.25; g.cD = -1.0 - Math.max(0, Math.sin(t * 9 + 2)) * 0.25;
        g.bI = 0.3; g.bD = -0.3;
        g.ladeo = Math.sin(t * 2.2) * 0.08;
        g.cab = Math.sin(t * 2.2 + 1) * 0.1;
        g.cabX = 0.12;
        break;
      case 'mirar': // las manos atrás, mirando con calma
        g.aI = 0.35; g.aD = 0.35; g.bI = 0.2; g.bD = -0.2; g.cI = -0.85; g.cD = -0.85;
        g.cabX = -0.15 + miradaX * 0.5;
        g.cab = Math.sin(t * 0.9) * 0.07;
        g.cabY = mirada * 0.5;
        g.rebote = Math.sin(t * 2) * 0.006;
        break;
      default: {
        // quieto: respira, pasa el peso de un pie al otro (doblando la otra rodilla) y
        // mira a su alrededor
        const peso = Math.sin(t * 0.55) * 0.6 + Math.sin(t * 0.23) * 0.4;
        g.ladeo = peso * 0.035;
        g.lI = 0.02 + peso * 0.02; g.lD = -0.02 + peso * 0.02;
        g.rI = Math.max(0, peso) * 0.24; g.rD = Math.max(0, -peso) * 0.24;
        g.pI = -Math.max(0, peso) * 0.1; g.pD = -Math.max(0, -peso) * 0.1;
        g.aI = 0.04 + respira * 0.02; g.aD = 0.04 + respira * 0.02;
        g.bI = 0.08 + respira * 0.03; g.bD = -0.08 - respira * 0.03;
        g.cI = -0.22; g.cD = -0.22;
        g.cab = Math.sin(t * 0.7) * 0.04 - peso * 0.04;
        g.cabY = mirada;
        g.cabX = miradaX;
      }
    }

    // Caminar se mezcla encima (y gana mientras se mueve): el muslo va adelante y atrás y
    // la rodilla se dobla cuando la pierna pasa por debajo; los brazos al revés, con el
    // codo un poquito doblado (más cuando van adelante); el cuerpo sube en cada paso, se
    // tuerce, se inclina un poquito y hacia adentro en las curvas.
    if (andar > 0.01) {
      const sn = Math.sin(fase);
      const cs = Math.cos(fase);
      const w = andar;
      const mezcla = (k, v) => { g[k] = g[k] * (1 - w) + v * w; };
      mezcla('pI', -sn * 0.55);
      mezcla('pD', sn * 0.55);
      mezcla('rI', Math.max(0, cs) ** 1.2 * 0.95 + 0.06);
      mezcla('rD', Math.max(0, -cs) ** 1.2 * 0.95 + 0.06);
      mezcla('lI', 0.03); mezcla('lD', -0.03);
      mezcla('liftI', 0); mezcla('liftD', 0);
      const sb = Math.sin(fase - 0.3); // los brazos van un poquito atrasados
      mezcla('aI', sb * 0.48);
      mezcla('aD', -sb * 0.48);
      mezcla('cI', -0.3 - Math.max(0, -sb) * 0.55);
      mezcla('cD', -0.3 - Math.max(0, sb) * 0.55);
      mezcla('bI', 0.1); mezcla('bD', -0.1);
      mezcla('dI', 0); mezcla('dD', 0);
      mezcla('torsoY', sn * 0.13);
      mezcla('cabY', -sn * 0.06);
      mezcla('ladeo', sn * 0.03 - Math.max(-0.12, Math.min(0.12, vueltaVel * 0.05)));
      mezcla('inclina', 0.09);
      mezcla('cab', 0);
      mezcla('cabX', -0.03);
      mezcla('sentar', 0);
      mezcla('agacha', 0);
      g.rebote = g.rebote * (1 - w) + (Math.abs(cs) - 0.35) * 0.05 * w;
      g.estira = g.estira * (1 - w) + (Math.abs(cs) - 0.6) * 0.03 * w;
    }

    // En el aire (un salto a un mueble): encoge las piernas y sube los bracitos.
    if (enElAire) {
      g.rI += enElAire * 0.8; g.rD += enElAire * 0.65; g.pI -= enElAire * 0.4; g.pD -= enElAire * 0.25;
      g.bI -= enElAire * 0.7; g.bD += enElAire * 0.7; g.cI -= enElAire * 0.4; g.cD -= enElAire * 0.4;
    }
    if (viaje && viaje.previa > 0) g.agacha = Math.max(g.agacha, 0.6); // se prepara para saltar

    // Un gesto (estirarse, saludar…), encima de todo.
    if (gesto) {
      gesto.t += dt;
      const k = Math.min(1, gesto.t / gesto.dur);
      GESTOS[gesto.nombre].f(g, k, Math.sin(k * Math.PI), t);
      if (k >= 1) gesto = null;
    }
    if (animo.desanimado && pose !== 'dormido') { g.cabX += 0.3; g.inclina += 0.08; g.bI *= 0.6; g.bD *= 0.6; g.aI *= 0.6; g.aD *= 0.6; g.rebote *= 0.6; g.agacha += 0.08; }

    resortes(g, dt);

    // Acostarse: se recuesta hacia atrás, girando hacia la cabecera.
    tumbado = suave(tumbado, acostarse ? 1 : 0, 4.5, dt);
    const k = entrarSalir(Math.min(1, Math.max(0, tumbado)));
    const yawMira = yaw + mira;
    giro.rotation.y = yawMira + difAngulo(yawMira, yawCama) * k;
    giro.rotation.x = -(Math.PI / 2 - 0.16) * k;
    // Visto desde la cámara, inclinado un poquito hacia atrás (menos si va de lado).
    inclinado.quaternion.setFromAxisAngle(ejeInclinar, -0.2 * (1 - k));

    // agacharse: la cadera hacia adelante y la rodilla el doble (los pies se quedan abajo)
    const ag = Math.max(0, Math.min(1.2, m.agacha)) * 0.75;
    piernaI.rotation.set(m.pI - ag, 0, m.lI);
    piernaD.rotation.set(m.pD - ag, 0, m.lD);
    canillaI.rotation.set(Math.max(-0.05, m.rI) + ag * 2, 0, 0);
    canillaD.rotation.set(Math.max(-0.05, m.rD) + ag * 2, 0, 0);
    piernaI.position.y = piernaI.userData.base.y + m.liftI;
    piernaD.position.y = piernaD.userData.base.y + m.liftD;
    brazoI.rotation.set(m.aI, 0, m.bI);
    brazoD.rotation.set(m.aD, 0, m.bD);
    antebrazoI.rotation.set(Math.min(0.1, m.cI), 0, m.dI);
    antebrazoD.rotation.set(Math.min(0.1, m.cD), 0, m.dD);
    cabeza.rotation.set(m.cabX, m.cabY, m.cab, 'YXZ');
    // la cintura se dobla (inclina) y se tuerce; el cuerpo entero se ladea un poquito
    torso.rotation.set(m.inclina, m.torsoY, m.ladeo * 0.55);
    cuerpo.rotation.set(0, 0, m.ladeo * 0.45);
    const r = 1 + respira * 0.012 * (pose === 'dormido' ? 0 : 1);
    torso.scale.set(1 + (r - 1) * 0.6, r, 1 + (r - 1) * 0.6);
    const sentado = m.sentar * largoPierna * 0.92;
    const bajada = largoPierna * (1 - Math.cos(ag)) * (1 - Math.min(1, m.sentar));
    cuerpo.position.y = g.rebote - sentado - bajada;
    cuerpo.scale.set(1 - g.estira * 0.5, 1 + g.estira, 1 - g.estira * 0.5);
    // La sombra se achica cuando está en el aire (y no se ve si está acostado o sentado).
    const aire = Math.max(0, g.rebote) + altoViaje;
    laSombra.visible = k < 0.4 && m.sentar < 0.5;
    laSombra.scale.setScalar(Math.max(0.55, 1 - aire * 0.8));
    laSombra.position.y = 0.015 - altoViaje;

    if (globo) {
      const vida = globoHasta - reloj;
      const kg = suave(globo.scale.y, vida > 0 ? 0.62 : 0, 14, dt);
      globo.scale.set(kg * globo.userData.ancho, kg, 1);
      globo.position.y = ALTURA + 0.5 + Math.sin(reloj * 3) * 0.03 - sentado - bajada - k * (ALTURA - 0.2);
      if (vida < -0.5) { globo.material.map.dispose(); globo.material.dispose(); raiz.remove(globo); globo = null; }
    }
  }

  return {
    raiz,
    mallas,
    id: cuenta.id,
    nombre: cuenta.nombre,
    animar,
    decir,
    animo,
    saltarA,
    get viajando() { return Boolean(viaje); },
    // Dónde va a quedar (si está saltando, el final del salto).
    posicionFinal: () => (viaje ? viaje.hasta : raiz.position),
    get pose() { return pose; },
    ponerPose(p) { if (p !== pose) { pose = p; tPose = 0; } },
    // 1 o −1: de qué lado de la pantalla está el otro (para abrazarlo, darle un besito o
    // bailar en espejo); `variante`: 0 = el abrazo por los hombros, 1 = por la cintura
    set espejo(v) { espejo = v < 0 ? -1 : 1; },
    set variante(v) { variante = v ? 1 : 0; },
    get gesticulando() { return Boolean(gesto); },
    hacerGesto(nombre) { if (GESTOS[nombre]) gesto = { nombre, t: 0, dur: GESTOS[nombre].dur }; },
    // Hacia dónde mira: `dx` es cuánto va hacia la derecha de la pantalla (-1 a 1) y
    // `dFrente` cuánto viene hacia la cámara (negativo = se aleja: se ve de espaldas).
    mirarHacia(dx, dFrente = 1) {
      if (Math.abs(dx) < 1e-6 && Math.abs(dFrente) < 1e-6) return;
      let a = Math.atan2(dx, dFrente);
      const lado = Math.sign(a) || 1;
      // de frente o de espaldas, como mucho en tres cuartos (con un poquito de margen
      // para que no cambie de uno a otro a cada rato cuando va de lado)
      const deEspaldas = Math.abs(difAngulo(mira, Math.PI)) < Math.PI / 2;
      const corte = Math.PI / 2 + (deEspaldas ? -0.12 : 0.12);
      if (Math.abs(a) <= corte) a = lado * Math.min(Math.abs(a), GIRO_MAX);
      else a = lado * Math.max(Math.abs(a), Math.PI - GIRO_MAX);
      miraMeta = a;
    },
    // De frente a la cámara.
    deFrente() { miraMeta = 0; },
    // Acostarse boca arriba con la cabeza hacia `yawCabecera` (o levantarse, con null).
    acostar(yawCabecera) {
      acostarse = yawCabecera != null;
      if (acostarse) { yawCama = yawCabecera; miraMeta = 0; }
    },
    get acostado() { return tumbado > 0.5; },
    saltar() { gesto = { nombre: 'saltito', t: 0, dur: GESTOS.saltito.dur }; },
    destruir() {
      for (const x of desechos) x.dispose();
      if (globo) { globo.material.map.dispose(); globo.material.dispose(); }
    },
  };
}
