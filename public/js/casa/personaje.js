// Un personaje de la casa: el dibujo de cada quien, cortado en 6 piezas (plantilla.js) e
// "inflado" como un peluchito en 3D. Cada pieza deja de ser un papel plano: se calcula qué
// tan adentro de la silueta está cada punto y se abomba (más gordito en el centro, redondo
// en las orillas), por delante y por detrás. Así tiene frente, espalda y grosor de verdad:
//
//   - de frente se ve el dibujo tal cual;
//   - de espaldas se ve la misma silueta (orejas, peinado, ropa…) rellena del color que
//     más tiene esa pieza, con su borde de tinta: ya no el dibujo borroso de antes;
//   - al caminar gira de verdad hacia donde va (sin voltearse de golpe como una carta), y
//     se mueve como un muñequito: las piernas van hacia adelante y atrás, los bracitos al
//     revés, el cuerpo sube y baja en cada paso y se tuerce un poquito.
//
//   raiz ─ (en el piso)
//   ├── inclinado (un poquito hacia atrás, para que la cámara de arriba no lo aplaste)
//   │   └── giro   (hacia dónde mira; o, acostado, hacia la cabecera)
//   │       └── cuerpo   (rebota, se ladea, se inclina, se sienta)
//   │           ├── piernaI, piernaD
//   │           └── torso
//   │               ├── cabeza
//   │               └── brazoI, brazoD
//   ├── sombra   (un circulito en el piso, que se achica cuando salta)
//   └── globo    (el emoji que dice: 💤 ❤️ 🎵…)
//
// Poses: quieto, sentado, dormido, bailar, saludar, abrazar, mirar, cocinar, regar, leer,
// jugar, tocar (y caminar, mientras se mueve). Para subirse o bajarse de un mueble da un
// saltito (saltarA).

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

// Gestos que hace estando quieto (o al usar algo). Cada uno dura `dur` segundos y cambia
// la pose según qué tan avanzado va (k de 0 a 1; `e` sube y baja suavecito).
const GESTOS = {
  estirarse: { dur: 1.8, f: (g, k, e) => { g.bI = -2.7 * e; g.bD = 2.7 * e; g.aI *= 1 - e; g.aD *= 1 - e; g.cabX = -0.3 * e; g.estira += 0.07 * e; } },
  mirarAlrededor: { dur: 2.6, f: (g, k) => { g.cabY = Math.sin(k * Math.PI * 2) * 0.7; g.cab += Math.sin(k * Math.PI * 2) * 0.06; g.torsoY += Math.sin(k * Math.PI * 2) * 0.12; } },
  saltito: { dur: 0.7, f: (g, k) => { const a = Math.max(0, Math.sin(((k - 0.15) / 0.85) * Math.PI)); g.rebote += a * 0.34; g.estira += k < 0.15 ? -0.09 : a * 0.06; g.bI = -1.2 * a; g.bD = 1.2 * a; g.pI = -0.35 * a; g.pD = 0.25 * a; } },
  saludar: { dur: 1.6, f: (g, k, e, t) => { g.bD = (2.5 + Math.sin(t * 13) * 0.35) * e; g.aD = -0.3 * e; g.cab = 0.1 * e; g.ladeo -= 0.05 * e; } },
  bostezo: { dur: 2, f: (g, k, e) => { g.bI = -1.7 * e; g.bD = 1.7 * e; g.cabX = -0.35 * e; g.estira += 0.05 * e; } },
  aplaudir: { dur: 1.4, f: (g, k, e, t) => { const c = Math.sin(t * 20); g.aI = -1.1 * e; g.aD = -1.1 * e; g.bI = (0.55 + c * 0.3) * e; g.bD = -(0.55 + c * 0.3) * e; g.rebote += Math.abs(Math.sin(t * 10)) * 0.04 * e; } },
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
  // Un "hueso": un grupo en la articulación, con su pieza inflada adentro.
  function hueso(nombre, padre, opciones) {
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
      pieza.position.set(cx - mx, cy - my, 0);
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
  const piernaD = hueso('piernaD', cuerpo, { tope: 44 * u });
  const torso = hueso('torso', cuerpo, { tope: 62 * u, tapar: true });
  const cabeza = hueso('cabeza', torso, { tope: 74 * u, grosor: 0.9, tapar: true });
  const brazoI = hueso('brazoI', torso, { tope: 38 * u });
  const brazoD = hueso('brazoD', torso, { tope: 38 * u });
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

  // ---- saltitos (para subirse y bajarse de los muebles, o acercarse)
  let viaje = null;
  function saltarA(hasta, { dur = 0.42, arco = 0.32, alFin } = {}) {
    viaje = { desde: raiz.position.clone(), hasta: hasta.clone(), t: 0, dur, arco, alFin };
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

  // ---- poses y gestos
  let pose = 'quieto';
  let fase = 0;   // el paso al caminar (avanza con la distancia: así no "patina")
  let andar = 0;  // 0 = quieto, 1 = caminando (se mezcla suave)
  let gesto = null;
  const animo = { desanimado: false };
  const CLAVES = ['pI', 'pD', 'lI', 'lD', 'liftI', 'liftD', 'bI', 'bD', 'aI', 'aD', 'cab', 'cabX', 'cabY', 'ladeo', 'inclina', 'torsoY', 'sentar'];
  const m = Object.fromEntries(CLAVES.map((k) => [k, 0]));

  function animar(dt, { avance = 0 } = {}) {
    reloj += dt;
    const t = reloj;

    // El saltito de un lugar a otro.
    let altoViaje = 0;
    if (viaje) {
      viaje.t += dt;
      const k = Math.min(1, viaje.t / viaje.dur);
      raiz.position.lerpVectors(viaje.desde, viaje.hasta, entrarSalir(k));
      altoViaje = Math.sin(k * Math.PI) * viaje.arco;
      raiz.position.y += altoViaje;
      if (k >= 1) { const fin = viaje.alFin; viaje = null; if (fin) fin(); }
    }

    const moviendose = avance > 0.0004;
    andar = suave(andar, moviendose ? 1 : 0, 8, dt);
    if (moviendose) fase += (avance / 0.9) * Math.PI * 2; // dos pasitos cada 0.9 casillas
    else fase = suave(fase, Math.round(fase / Math.PI) * Math.PI, 6, dt); // junta los pies

    // Girar hacia donde va: rápido al principio y frenando al final (sin voltearse de golpe).
    miraAntes = mira;
    mira = suaveAngulo(mira, miraMeta, 7, dt);
    vueltaVel = suave(vueltaVel, dt > 0 ? difAngulo(miraAntes, mira) / dt : 0, 10, dt);

    // Metas de cada pose (ángulos en radianes). bI/bD: los bracitos hacia los lados (bI
    // positivo = hacia adentro, bD negativo = hacia adentro; al revés, hacia arriba).
    // aI/aD: hacia adelante (negativo) o atrás. pI/pD: las piernas hacia adelante
    // (negativo) o atrás. cab: ladear la cabeza; cabX: mirar abajo (+) o arriba (-);
    // cabY: voltear la cabeza.
    const g = Object.fromEntries(CLAVES.map((k) => [k, 0]));
    g.rebote = 0;
    g.estira = 0;
    switch (pose) {
      case 'sentado':
        g.sentar = 1;
        g.pI = -1.42 + Math.sin(t * 2.3) * 0.13; g.pD = -1.42 + Math.sin(t * 2.3 + 1.6) * 0.13; // mueve los piecitos
        g.lI = 0.12; g.lD = -0.12;
        g.aI = -0.45; g.aD = -0.45; g.bI = 0.3 + Math.sin(t * 1.3) * 0.03; g.bD = -0.3 - Math.sin(t * 1.3) * 0.03;
        g.cab = Math.sin(t * 0.7) * 0.07;
        g.estira = Math.sin(t * 1.8) * 0.01;
        break;
      case 'dormido':
        g.bI = 0.15; g.bD = -0.15;
        g.cab = Math.sin(t * 0.5) * 0.05;
        g.estira = Math.sin(t * 1.3) * 0.022; // respira
        break;
      case 'bailar': {
        const b = t * 7;
        g.ladeo = Math.sin(b) * 0.16;
        g.torsoY = Math.sin(b * 0.5) * 0.35;
        g.bI = -2.1 + Math.sin(b * 2) * 0.35; g.bD = 2.1 - Math.sin(b * 2 + 0.6) * 0.35;
        g.aI = Math.sin(b) * 0.4; g.aD = -Math.sin(b) * 0.4;
        g.liftI = Math.max(0, Math.sin(b)) * 0.09; g.liftD = Math.max(0, -Math.sin(b)) * 0.09;
        g.pI = -Math.max(0, Math.sin(b)) * 0.5; g.pD = -Math.max(0, -Math.sin(b)) * 0.5;
        g.cab = Math.sin(b + 1) * 0.14;
        g.rebote = Math.abs(Math.sin(b)) * 0.1;
        g.estira = -Math.abs(Math.cos(b)) * 0.05;
        break;
      }
      case 'abrazar':
        g.aI = -1.35; g.aD = -1.35; g.bI = 0.45 + Math.sin(t * 3) * 0.05; g.bD = -0.45 - Math.sin(t * 3) * 0.05; // los bracitos hacia adelante
        g.inclina = 0.12;
        g.ladeo = -0.1;
        g.cab = -0.2;
        g.estira = Math.sin(t * 5) * 0.015;
        g.rebote = Math.abs(Math.sin(t * 2.5)) * 0.02;
        break;
      case 'cocinar':
        g.aI = -0.95 + Math.sin(t * 7) * 0.18; g.aD = -0.8 - Math.cos(t * 7) * 0.18; // revuelve
        g.bI = 0.35; g.bD = -0.35;
        g.cabX = 0.22 + Math.sin(t * 1.2) * 0.05;
        g.inclina = 0.06;
        break;
      case 'regar':
        g.aD = -1.15 + Math.sin(t * 2.5) * 0.12; g.bD = -0.15; g.bI = 0.15;
        g.ladeo = -0.05;
        g.cabX = 0.18;
        g.inclina = 0.05;
        break;
      case 'leer':
        g.aI = -1.05; g.aD = -1.05; g.bI = 0.5; g.bD = -0.5;
        g.cabX = 0.28 + Math.sin(t * 0.6) * 0.04;
        g.cab = Math.sin(t * 0.4) * 0.05;
        break;
      case 'jugar':
        g.aI = -0.95 + Math.sin(t * 16) * 0.06; g.aD = -0.95 - Math.cos(t * 13) * 0.06;
        g.bI = 0.4; g.bD = -0.4;
        g.cabX = 0.15;
        g.ladeo = Math.sin(t * 1.7) * 0.06;
        g.rebote = Math.abs(Math.sin(t * 4)) * 0.02;
        break;
      case 'tocar':
        g.aI = -0.85 - Math.max(0, Math.sin(t * 9)) * 0.22; g.aD = -0.85 - Math.max(0, Math.sin(t * 9 + 2)) * 0.22;
        g.bI = 0.35; g.bD = -0.35;
        g.ladeo = Math.sin(t * 2.2) * 0.08;
        g.cab = Math.sin(t * 2.2 + 1) * 0.1;
        g.cabX = 0.12;
        break;
      case 'mirar':
        g.bI = 0.1; g.bD = -0.1;
        g.cabX = -0.12;
        g.cab = Math.sin(t * 0.9) * 0.07;
        g.cabY = Math.sin(t * 0.5) * 0.15;
        g.rebote = Math.sin(t * 2) * 0.006;
        break;
      default: // quieto: respira, se mece un poquito y mueve la cabeza de vez en cuando
        g.bI = 0.06 + Math.sin(t * 1.6) * 0.04; g.bD = -0.06 - Math.sin(t * 1.6) * 0.04;
        g.cab = Math.sin(t * 0.7) * 0.05;
        g.cabY = Math.sin(t * 0.31) * 0.12;
        g.ladeo = Math.sin(t * 0.9) * 0.015;
        g.estira = Math.sin(t * 2.2) * 0.012;
    }

    // Caminar se mezcla encima (y gana mientras se mueve): las piernas van hacia adelante
    // y atrás, los bracitos al revés, el cuerpo sube en cada paso, se tuerce un poquito y
    // se inclina hacia adelante (y hacia adentro en las curvas).
    if (andar > 0.01) {
      const paso = Math.sin(fase);
      const w = andar;
      const mezcla = (k, v) => { g[k] = g[k] * (1 - w) + v * w; };
      mezcla('pI', -paso * 0.6);
      mezcla('pD', paso * 0.6);
      mezcla('lI', 0.04); mezcla('lD', -0.04);
      mezcla('liftI', Math.max(0, -Math.cos(fase - 0.6)) * 0.035);
      mezcla('liftD', Math.max(0, Math.cos(fase - 0.6)) * 0.035);
      mezcla('aI', paso * 0.55);
      mezcla('aD', -paso * 0.55);
      mezcla('bI', -0.12);
      mezcla('bD', 0.12);
      mezcla('torsoY', paso * 0.14);
      mezcla('cabY', -paso * 0.1);
      mezcla('ladeo', paso * 0.045 - Math.max(-0.12, Math.min(0.12, vueltaVel * 0.05)));
      mezcla('inclina', 0.1);
      mezcla('cab', 0);
      mezcla('cabX', -0.04);
      mezcla('sentar', 0);
      g.rebote = g.rebote * (1 - w) + (Math.abs(Math.cos(fase)) - 0.3) * 0.06 * w;
      g.estira = g.estira * (1 - w) + (Math.abs(Math.cos(fase)) - 0.6) * 0.04 * w;
    }

    // Un gesto (estirarse, saludar…), encima de todo.
    if (gesto) {
      gesto.t += dt;
      const k = Math.min(1, gesto.t / gesto.dur);
      const e = Math.sin(k * Math.PI);
      GESTOS[gesto.nombre].f(g, k, e, t);
      if (k >= 1) gesto = null;
    }
    if (animo.desanimado && pose !== 'dormido') { g.cabX += 0.3; g.inclina += 0.06; g.bI *= 0.6; g.bD *= 0.6; g.aI *= 0.6; g.aD *= 0.6; g.rebote *= 0.6; }

    for (const k of CLAVES) m[k] = suave(m[k], g[k], 13, dt);

    // Acostarse: se recuesta hacia atrás, girando hacia la cabecera.
    tumbado = suave(tumbado, acostarse ? 1 : 0, 4.5, dt);
    const k = entrarSalir(Math.min(1, Math.max(0, tumbado)));
    const yawMira = yaw + mira;
    giro.rotation.y = yawMira + difAngulo(yawMira, yawCama) * k;
    giro.rotation.x = -(Math.PI / 2 - 0.16) * k;
    // Visto desde la cámara, inclinado un poquito hacia atrás (menos si va de lado).
    inclinado.quaternion.setFromAxisAngle(ejeInclinar, -0.2 * (1 - k));

    piernaI.rotation.set(m.pI, 0, m.lI);
    piernaD.rotation.set(m.pD, 0, m.lD);
    piernaI.position.y = piernaI.userData.base.y + m.liftI;
    piernaD.position.y = piernaD.userData.base.y + m.liftD;
    brazoI.rotation.set(m.aI, 0, m.bI);
    brazoD.rotation.set(m.aD, 0, m.bD);
    cabeza.rotation.set(m.cabX, m.cabY, m.cab, 'YXZ');
    torso.rotation.y = m.torsoY;
    cuerpo.rotation.set(m.inclina, 0, m.ladeo);
    const sentado = m.sentar * largoPierna * 0.92;
    cuerpo.position.y = g.rebote - sentado;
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
      globo.position.y = ALTURA + 0.5 + Math.sin(reloj * 3) * 0.03 - sentado - k * (ALTURA - 0.2);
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
    ponerPose(p) { pose = p; },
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
