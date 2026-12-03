// La escena de la casa: un cuartito en 2.5D (cámara isométrica, como un diorama), con sus
// muebles, el segundo piso (si lo compraron) y los dos personajes, que viven solos:
//
//   - caminan por caminos suaves (sin zigzag de casilla en casilla) y frenan al llegar;
//   - se miran de frente o de espaldas según hacia dónde van, y no se atraviesan;
//   - usan los muebles: se sientan mirando hacia donde mira el sofá, se acuestan en la
//     cama tapaditos, cocinan, riegan, leen, bailan con el tocadiscos…;
//   - se buscan para abrazarse (con corazones), a veces se sientan juntos (una cita) y de
//     noche se van a dormir;
//   - estando quietos hacen gestos: se estiran, miran alrededor, bostezan, saltan.
//
// Si tocas el piso, tu personaje camina hasta allá (sube o baja la escalera si hace falta);
// si tocas un mueble, lo usa; si tocas a tu pareja, va a darle un abrazo.
//
// La vida en la casa 💞: a veces pasan cosas solas (le regala flores, se ponen a bailar,
// un besito…), cada uno tiene un deseo del día (sale en una nubecita de pensamiento), hay
// acciones para mandarles (bailar, besito, regalo) y pueden SALIR de la casa: el cuarto se
// esconde, aparece el lugar (lugares.js) y los dos actúan un guion cortito.
//
// Las áreas: el 1er piso (0), el 2º piso (1, si lo compraron) y el patio (2, si lo
// compraron), que está en su propio lugar del mundo, a un lado de la casa. Se pasa del
// cuarto al patio por la puerta de la pared derecha. Al cambiar de área la cámara viaja:
// el 2º piso baja desde arriba (y se va volando al bajar) y al patio se va de lado.
//
// Las mascotas 🐾 (mascotas3d.js) viven solas: siguen a sus dueños, se sientan, comen en
// su platito, duermen junto a su casita (sobre todo de noche) y el perrito corretea.
//
// La luz sigue la hora de Costa Rica: de día, atardecer y de noche (con farolitos,
// ventanas prendidas y luciérnagas en el patio; de día, mariposas).

import * as THREE from '../../vendor/three.js';
import { construir, construirCuarto, construirPatio, animarMueble, ponerFoto, ajustarContorno, ponerNoche, ALTO_PISO } from './muebles3d.js';
import { crearPersonaje } from './personaje.js';
import { crearMascota } from './mascotas3d.js';
import { construirLugar } from './lugares.js';
import { dibujarConIconos, iconosListos } from '../emoji.js';

const YAW = Math.PI / 4; // la cámara mira desde la esquina (+x, +z)
const ELEVACION = 0.6;   // radianes sobre el horizonte (~34°)

// Qué hace cada personaje con cada uso: su pose, qué dice y si se sube al mueble.
const USOS = {
  sentarse: { pose: 'sentado', emojis: ['😌', '☕', '💭', '📱', '🎶'], subir: 'asiento', dura: [8, 14] },
  dormir: { pose: 'dormido', emojis: ['💤'], subir: 'cama', dura: [12, 20] },
  mirar: { pose: 'mirar', emojis: ['👀', '✨', '😮'], dura: [5, 9] },
  comer: { pose: 'cocinar', emojis: ['🍰', '🧃', '🍪', '😋'], dura: [5, 8] },
  leer: { pose: 'leer', emojis: ['📖', '🤓'], dura: [7, 11] },
  cocinar: { pose: 'cocinar', emojis: ['🍳', '🥞', '🧁'], dura: [7, 11] },
  dibujar: { pose: 'leer', emojis: ['✏️', '🎨'], dura: [7, 11] },
  tocar: { pose: 'tocar', emojis: ['🎹', '🎵', '🎶'], dura: [7, 11] },
  jugar: { pose: 'jugar', emojis: ['🕹️', '🎮', '⭐'], dura: [7, 11] },
  bailar: { pose: 'bailar', emojis: ['🎵', '🎶', '💃'], dura: [6, 10] },
  regar: { pose: 'regar', emojis: ['💧', '🌱'], dura: [4, 6] },
  pintar: { pose: 'regar', emojis: ['🎨', '🖌️'], dura: [7, 11] },
  abrazar: { pose: 'abrazar', emojis: ['🧸', '🥰', '☁️'], dura: [4, 6] },
  calentarse: { pose: 'mirar', emojis: ['🔥', '☕', '😌', '🧦'], dura: [6, 10] },
  mirar_cielo: { pose: 'mirar', emojis: ['🔭', '✨', '🌙', '🪐'], dura: [6, 10] },
  cena: { pose: 'cocinar', emojis: ['🕯️', '🍝', '🍷', '💕'], dura: [7, 11] },
  adornar: { pose: 'regar', emojis: ['🎄', '⭐', '🎁', '🎅'], dura: [5, 8] },
  cafe: { pose: 'cocinar', emojis: ['☕', '🫖', '😌'], dura: [4, 7] },
  columpiarse: { pose: 'sentado', emojis: ['😆', '🎶', '✨', '💕'], subir: 'asiento', dura: [8, 14] },
  asar: { pose: 'cocinar', emojis: ['🔥', '😋', '🍳'], dura: [6, 10] },
  chapotear: { pose: 'jugar', emojis: ['💧', '☀️', '😆'], dura: [5, 9] },
};
const EMOJI_DE = { tele: '📺', pecera: '🐠', cuadro: '🖼️', ventana: '☀️', espejo: '🪞', perrito_nube: '☁️', rollitos: '😋', fuente: '💧' };
const PATIO = 2; // el "piso" del patio

const horaCR = () => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Costa_Rica', hour: '2-digit', hourCycle: 'h23' }).format(new Date()));
const azar = (lista) => lista[Math.floor(Math.random() * lista.length)];
const entre = ([a, b]) => a + Math.random() * (b - a);
const suave = (actual, meta, rapidez, dt) => actual + (meta - actual) * (1 - Math.exp(-rapidez * dt));
const difAngulo = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const curva = (k) => (k < 0.5 ? 4 * k * k * k : 1 - ((-2 * k + 2) ** 3) / 2);
// baja y rebota un poquito al final (el 2º piso que llega)
const rebote = (k) => { const c1 = 1.25; const c3 = c1 + 1; return 1 + c3 * (k - 1) ** 3 + c1 * (k - 1) ** 2; };

export function crearEscena(contenedor, { lado, catalogo, pisos: pisosIniciales = 1, escalera = null, patio: patioInicial = false, puerta = null }) {
  const tipos = new Map(catalogo.map((m) => [m.id, m]));
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.className = 'casa-lienzo';
  contenedor.append(renderer.domElement);

  const escena = new THREE.Scene();
  const camara = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 200);
  const dir = new THREE.Vector3(Math.sin(YAW) * Math.cos(ELEVACION), Math.sin(ELEVACION), Math.cos(YAW) * Math.cos(ELEVACION));
  const derechaPantalla = new THREE.Vector3(Math.cos(YAW), 0, -Math.sin(YAW));
  const haciaCamara = new THREE.Vector3(Math.sin(YAW), 0, Math.cos(YAW));

  const cieloLuz = new THREE.HemisphereLight(0xfff6ea, 0xcfc6f3, 1.35);
  escena.add(cieloLuz);
  const sol = new THREE.DirectionalLight(0xfff0dc, 1.7);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 50 });
  sol.shadow.bias = -0.0015;
  escena.add(sol, sol.target);

  let pisos = pisosIniciales;
  let hayPatio = patioInicial;
  const esc = escalera;
  const OX = lado + 14; // el patio está a un lado de la casa, en el mismo mundo
  const ox = (p) => (p === PATIO ? OX : 0);
  const oy = (p) => (p === 1 ? ALTO_PISO : 0);
  const existe = (p) => (p === PATIO ? hayPatio : p >= 0 && p < pisos);
  let activo = 0; // el área que se está mirando (0, 1 o PATIO)
  const capas = [new THREE.Group(), new THREE.Group(), new THREE.Group()]; // los muebles de cada área
  escena.add(...capas);

  // ---- el cuarto (y el patio)
  let cuarto = null;
  let patio = null;
  let ajustesCuarto = null;
  function ponerCuarto(ajustes, nuevosPisos = pisos, nuevoPatio = hayPatio) {
    ajustesCuarto = ajustes;
    pisos = nuevosPisos;
    hayPatio = nuevoPatio;
    if (cuarto) escena.remove(cuarto.grupo);
    const pintura = tipos.get(ajustes.pintura);
    cuarto = construirCuarto(lado, { pintura, piso: tipos.get(ajustes.piso) }, { pisos, escalera: esc, puerta: hayPatio ? puerta : null });
    escena.add(cuarto.grupo);
    if (patio) { escena.remove(patio.grupo); patio = null; }
    if (hayPatio) {
      patio = construirPatio(lado, { puerta, pintura });
      patio.grupo.position.x = OX;
      patio.grupo.add(bichos.grupo);
      escena.add(patio.grupo);
    }
    recalcular();
    verArea(existe(activo) ? activo : 0, { animar: false });
  }

  // ---- la cámara: cada área tiene su encuadre (que quepa entera)
  const camaraAux = new THREE.OrthographicCamera();
  function encuadre(area) {
    const w = contenedor.clientWidth || 1;
    const h = contenedor.clientHeight || 1;
    const x0a = ox(area);
    const base = oy(area);
    const centro = new THREE.Vector3(x0a + lado / 2, base + 0.9, lado / 2);
    camaraAux.position.copy(centro).addScaledVector(dir, 40);
    camaraAux.lookAt(centro);
    camaraAux.updateMatrixWorld();
    const vista = camaraAux.matrixWorldInverse;
    let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
    const puntos = [];
    for (const x of [-0.3, lado]) for (const y of [base - 0.55, base + 4]) for (const z of [-0.3, lado]) puntos.push([x0a + x, y, z]);
    if (area === PATIO) puntos.push([x0a - 1.9, 4.4, -1.4], [x0a - 1.9, -0.5, lado]); // el árbol grande
    for (const [x, y, z] of puntos) {
      const q = new THREE.Vector3(x, y, z).applyMatrix4(vista);
      x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y);
    }
    const margen = 0.35;
    let ancho = x1 - x0 + margen * 2;
    let alto = y1 - y0 + margen * 2;
    if (ancho / alto > w / h) alto = ancho * (h / w); else ancho = alto * (w / h);
    return { centro, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, ancho, alto };
  }
  let vista = null; // el encuadre que se ve ahora
  let zoomDepurar = null; // (solo con ?depurar) la cámara de cerca a un personaje
  let viaje = null; // el viaje de la cámara entre áreas
  let alzado = 0;   // cuánto está levantado el 2º piso (cuando llega o se va volando)
  function aplicarVista(v) {
    camara.position.copy(v.centro).addScaledVector(dir, 40);
    camara.lookAt(v.centro);
    Object.assign(camara, { left: v.cx - v.ancho / 2, right: v.cx + v.ancho / 2, top: v.cy + v.alto / 2, bottom: v.cy - v.alto / 2 });
    camara.updateProjectionMatrix();
    camara.updateMatrixWorld();
  }
  const mezclar = (a, b, k) => ({ centro: a.centro.clone().lerp(b.centro, k), cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, ancho: a.ancho + (b.ancho - a.ancho) * k, alto: a.alto + (b.alto - a.alto) * k });

  // Qué se ve: la casa (con o sin el 2º piso) y/o el patio.
  function mostrar({ casa, nivel1, afuera }) {
    if (cuarto) {
      cuarto.grupo.visible = casa;
      cuarto.niveles.forEach((n, i) => { n.grupo.visible = i === 0 || nivel1; });
    }
    capas[0].visible = casa;
    capas[1].visible = casa && nivel1;
    capas[PATIO].visible = afuera;
    if (patio) patio.grupo.visible = afuera;
  }
  function ponerAlzado(y) {
    alzado = y;
    if (cuarto && cuarto.niveles[1]) cuarto.niveles[1].grupo.position.y = y;
    capas[1].position.y = y;
  }
  const areaVisible = (a) => (a === PATIO ? Boolean(patio && patio.grupo.visible) : Boolean(cuarto && cuarto.grupo.visible) && (a === 0 || capas[1].visible));

  // ---- ver un área (con su viaje de cámara)
  function verArea(area, { animar = true } = {}) {
    const meta = existe(area) ? area : 0;
    const antes = activo;
    activo = meta;
    const base = oy(meta);
    sol.position.set(ox(meta) + lado / 2 + 6, base + 12, lado / 2 + 3);
    sol.target.position.set(ox(meta) + lado / 2, base, lado / 2);
    rejilla.position.set(ox(meta), base + 0.025, 0);
    contenedor.dataset.area = meta === PATIO ? 'patio' : 'casa';
    if (!salida && (antes === PATIO) !== (meta === PATIO)) ponerHora(); // la luz de adentro o de afuera
    const hasta = encuadre(meta);
    if (!animar || !vista || antes === meta || quieto()) {
      viaje = null;
      ponerAlzado(0);
      mostrar({ casa: meta !== PATIO, nivel1: meta === 1, afuera: meta === PATIO });
      vista = hasta;
      aplicarVista(vista);
      return;
    }
    const entreAreas = (antes === PATIO) !== (meta === PATIO);
    viaje = { desde: { ...vista, centro: vista.centro.clone() }, hasta, t: 0, dur: entreAreas ? 1.05 : 0.85, antes, meta, entreAreas };
    // durante el viaje se ve todo lo que hace falta
    mostrar({ casa: true, nivel1: meta === 1 || antes === 1, afuera: antes === PATIO || meta === PATIO });
    if (meta === 1 && antes === 0) ponerAlzado(7); // el 2º piso baja desde arriba
    if (meta === 1 && antes === PATIO) ponerAlzado(0);
  }
  function avanzarViaje(dt) {
    if (!viaje) return;
    viaje.t += dt;
    const k = Math.min(1, viaje.t / viaje.dur);
    const v = mezclar(viaje.desde, viaje.hasta, curva(k));
    if (viaje.entreAreas) { const z = 1 + Math.sin(k * Math.PI) * 0.16; v.ancho *= z; v.alto *= z; } // se aleja un poquito al cruzar
    vista = v;
    aplicarVista(v);
    if (viaje.meta === 1 && viaje.antes === 0) ponerAlzado(7 * (1 - rebote(Math.min(1, k * 1.08))));
    if (viaje.meta === 0 && viaje.antes === 1) ponerAlzado(7 * curva(Math.min(1, k * 1.15)) ** 1.6);
    if (k >= 1) {
      const meta = viaje.meta;
      viaje = null;
      ponerAlzado(0);
      mostrar({ casa: meta !== PATIO, nivel1: meta === 1, afuera: meta === PATIO });
      vista = encuadre(meta);
      aplicarVista(vista);
    }
  }

  // ---- el tamaño: que el área que se mira quepa entera
  function ajustar() {
    const w = contenedor.clientWidth;
    const h = contenedor.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    ajustarContorno(w * renderer.getPixelRatio(), h * renderer.getPixelRatio(), renderer.getPixelRatio());
    if (viaje) { viaje.hasta = encuadre(viaje.meta); return; }
    vista = encuadre(activo);
    aplicarVista(vista);
  }
  const observador = new ResizeObserver(ajustar);
  observador.observe(contenedor);

  // ================================================================ los muebles
  const objetos = new Map(); // id -> { dato, obj }
  const pisoDe = (dato) => dato.piso || 0;

  function medidas(dato) {
    const t = tipos.get(dato.tipo);
    const girado = dato.rot % 2 === 1;
    return { t, we: girado ? t.d : t.w, de: girado ? t.w : t.d };
  }

  // Dónde va un mueble en el mundo.
  function colocar(entrada) {
    const { dato, obj } = entrada;
    const g = obj.grupo;
    const base = oy(pisoDe(dato));
    const x0 = ox(pisoDe(dato));
    const { t, we, de } = medidas(dato);
    if (t.cat === 'pared') {
      const medio = dato.x + t.w / 2;
      if (dato.pared === 'izq') { g.position.set(0, base, medio); g.rotation.y = Math.PI / 2; } else { g.position.set(medio, base, 0); g.rotation.y = 0; }
    } else {
      g.position.set(x0 + dato.x + we / 2, base, dato.z + de / 2);
      g.rotation.y = (dato.rot * Math.PI) / 2;
    }
    const capa = capas[pisoDe(dato)] || capas[0];
    if (g.parent !== capa) capa.add(g);
    g.updateMatrixWorld(true);
  }

  function ponerMueble(dato) {
    quitarMueble(dato.id);
    const obj = construir(dato.tipo, dato.id);
    obj.grupo.traverse((o) => { o.userData.mueble = dato.id; });
    const entrada = { dato: { piso: 0, ...dato }, obj };
    objetos.set(dato.id, entrada);
    if (dato.x != null) colocar(entrada);
    recalcular();
    return entrada;
  }
  function quitarMueble(id) {
    const e = objetos.get(id);
    if (!e) return;
    e.obj.grupo.removeFromParent();
    objetos.delete(id);
    recalcular();
  }
  function moverMueble(id, cambio) {
    const e = objetos.get(id);
    if (!e) return;
    Object.assign(e.dato, cambio);
    if (e.dato.x == null) e.obj.grupo.removeFromParent(); else colocar(e);
    recalcular();
  }

  // ================================================================ por dónde se camina
  // Cada piso tiene su cuadrícula. La escalera ocupa unas casillas abajo (y su hueco
  // arriba), y une la casilla de abajo de la escalera con la de arriba.
  let bloqueadas = [new Set(), new Set(), new Set()];
  const casillasDe = (dato) => {
    const t = tipos.get(dato.tipo);
    if (!t || t.cat === 'pared' || dato.x == null) return [];
    const { we, de } = medidas(dato);
    const lista = [];
    for (let i = 0; i < we; i += 1) for (let j = 0; j < de; j += 1) lista.push([dato.x + i, dato.z + j]);
    return lista;
  };
  // (la escalera solo cuenta adentro: en el patio esas casillas son pasto)
  const enEscalera = (x, z, p = 0) => p < PATIO && pisos >= 2 && esc && x === esc.x && z >= esc.desde && z <= esc.hasta;
  const enPuerta = (p, x, z) => hayPatio && puerta && (p === 0 || p === PATIO) && x === puerta.x && z === puerta.z;
  function recalcular() {
    bloqueadas = [new Set(), new Set(), new Set()];
    for (const { dato } of objetos.values()) {
      const t = tipos.get(dato.tipo);
      if (t && !t.plano) for (const [x, z] of casillasDe(dato)) bloqueadas[pisoDe(dato)].add(`${x},${z}`);
    }
    // Si a alguien le pusieron un mueble en el camino, vuelve a pensar por dónde ir.
    for (const p of personajes) {
      if (p.estado === 'caminando' && p.camino && p.camino.some((n) => !libre(n.p, n.x, n.z))) { p.estado = 'pensando'; p.espera = 0.2; }
    }
  }
  const libre = (p, x, z) => existe(p) && x >= 0 && z >= 0 && x < lado && z < lado && !enEscalera(x, z, p) && !bloqueadas[p].has(`${x},${z}`);
  const casillasLibres = (p) => {
    const l = [];
    for (let x = 0; x < lado; x += 1) for (let z = 0; z < lado; z += 1) if (libre(p, x, z)) l.push({ p, x, z });
    return l;
  };

  // El camino más corto (por casillas, con diagonales y la escalera) de `a` a `b`.
  function buscarCamino(a, b) {
    if (!libre(b.p, b.x, b.z)) return null;
    const clave = (n) => n.p * 1000 + n.x * 32 + n.z;
    const previo = new Map([[clave(a), null]]);
    const nodos = new Map([[clave(a), a]]);
    const cola = [a];
    while (cola.length) {
      const n = cola.shift();
      if (n.p === b.p && n.x === b.x && n.z === b.z) {
        const camino = [];
        let k = clave(n);
        while (k != null) { camino.unshift(nodos.get(k)); k = previo.get(k); }
        return camino;
      }
      const vecinos = [];
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const v = { p: n.p, x: n.x + dx, z: n.z + dz };
        if (!libre(v.p, v.x, v.z)) continue;
        if (dx && dz && (!libre(n.p, n.x + dx, n.z) || !libre(n.p, n.x, n.z + dz))) continue; // sin cortar esquinas
        vecinos.push(v);
      }
      if (pisos >= 2 && esc) {
        if (n.p === 0 && n.x === esc.abajo[0] && n.z === esc.abajo[1]) vecinos.push({ p: 1, x: esc.arriba[0], z: esc.arriba[1] });
        if (n.p === 1 && n.x === esc.arriba[0] && n.z === esc.arriba[1]) vecinos.push({ p: 0, x: esc.abajo[0], z: esc.abajo[1] });
      }
      // la puerta del patio une su casilla de adentro con la de afuera
      if (enPuerta(n.p, n.x, n.z)) vecinos.push({ p: n.p === PATIO ? 0 : PATIO, x: n.x, z: n.z });
      for (const v of vecinos) {
        const k = clave(v);
        if (previo.has(k)) continue;
        previo.set(k, clave(n));
        nodos.set(k, v);
        cola.push(v);
      }
    }
    return null;
  }

  // ¿Se puede ir en línea recta de `a` a `b` (en el piso p) sin rozar nada? (en el mundo)
  function despejado(p, a, b) {
    const dist = Math.hypot(b.x - a.x, b.z - a.z);
    const pasos = Math.max(1, Math.ceil(dist / 0.12));
    for (let i = 0; i <= pasos; i += 1) {
      const x = a.x - ox(p) + ((b.x - a.x) * i) / pasos;
      const z = a.z + ((b.z - a.z) * i) / pasos;
      for (const [ox, oz] of [[0, 0], [0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22]]) {
        if (!libre(p, Math.floor(x + ox), Math.floor(z + oz))) return false;
      }
    }
    return true;
  }

  // Las casillas del camino se vuelven puntos por donde pasar: se quitan los que sobran
  // (si se puede ir derecho) y se agregan los de la escalera.
  function puntosDel(camino, desde) {
    const puntos = [];
    camino.forEach((n, i) => {
      const anterior = camino[i - 1];
      if (anterior && anterior.p !== n.p && (anterior.p === PATIO || n.p === PATIO)) {
        // por la puerta: hasta el umbral, y del otro lado aparece en el umbral de allá
        puntos.push({ x: ox(anterior.p) + anterior.x + 0.5, y: 0, z: 0.12, p: anterior.p, fijo: true });
        puntos.push({ x: ox(n.p) + n.x + 0.5, y: 0, z: 0.12, p: n.p, fijo: true, teleport: true });
      } else if (anterior && anterior.p !== n.p) {
        const abajo = { x: esc.x + 0.5, y: 0, z: esc.hasta + 1 - 0.02, p: 0, escalera: true };
        const arriba = { x: esc.x + 0.5, y: ALTO_PISO, z: esc.desde + 0.02, p: 1, escalera: true };
        puntos.push(...(n.p > anterior.p ? [abajo, arriba] : [arriba, abajo]));
      }
      puntos.push({ x: ox(n.p) + n.x + 0.5, y: oy(n.p), z: n.z + 0.5, p: n.p });
    });
    if (desde && puntos.length && !puntos[0].escalera && !puntos[0].fijo) Object.assign(puntos[0], { x: desde.x, z: desde.z });
    const res = [];
    let i = 0;
    const especial = (q) => q.escalera || q.fijo;
    while (i < puntos.length) {
      res.push(puntos[i]);
      let mejor = i + 1;
      if (!especial(puntos[i])) {
        for (let k = i + 2; k < puntos.length && !especial(puntos[k]) && puntos[k].p === puntos[i].p; k += 1) {
          if (despejado(puntos[i].p, puntos[i], puntos[k])) mejor = k;
        }
      }
      i = mejor;
    }
    return res.slice(1); // el primero es donde ya está
  }

  // ¿Desde qué casilla se usa un mueble? (enfrente, o la libre más cercana al lado)
  function casillaParaUsar(dato) {
    const t = tipos.get(dato.tipo);
    const p = pisoDe(dato);
    if (t.cat === 'pared') {
      const c = dato.x + Math.floor(t.w / 2);
      const cand = dato.pared === 'izq' ? [[0, c], [1, c], [0, c - 1], [0, c + 1], [1, c - 1]] : [[c, 0], [c, 1], [c - 1, 0], [c + 1, 0], [c - 1, 1]];
      const ok = cand.find(([x, z]) => libre(p, x, z));
      return ok ? { p, x: ok[0], z: ok[1] } : null;
    }
    const { we, de } = medidas(dato);
    const frente = [
      [dato.x + Math.floor(we / 2), dato.z + de],
      [dato.x + we, dato.z + Math.floor(de / 2)],
      [dato.x + Math.floor(we / 2), dato.z - 1],
      [dato.x - 1, dato.z + Math.floor(de / 2)],
    ][dato.rot];
    if (libre(p, ...frente)) return { p, x: frente[0], z: frente[1] };
    const celdas = casillasDe(dato);
    const ocupado = new Set(celdas.map(([x, z]) => `${x},${z}`));
    for (const [x, z] of celdas) {
      for (const [dx, dz] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        if (!ocupado.has(`${x + dx},${z + dz}`) && libre(p, x + dx, z + dz)) return { p, x: x + dx, z: z + dz };
      }
    }
    return null;
  }

  const alMundo = (entrada, [x, y, z]) => new THREE.Vector3(x, y, z).applyMatrix4(entrada.obj.grupo.matrixWorld);
  // Hacia dónde "mira" un mueble (su frente), en el mundo.
  const frenteDe = (entrada) => {
    const r = entrada.obj.grupo.rotation.y;
    return new THREE.Vector3(Math.sin(r), 0, Math.cos(r));
  };

  // ================================================================ los personajes
  const personajes = [];
  const pisoDePos = (v) => (v.x > OX - 4 ? PATIO : v.y > ALTO_PISO * 0.5 ? 1 : 0);
  const casillaDe = (v) => {
    const p = pisoDePos(v);
    return { p, x: Math.min(lado - 1, Math.max(0, Math.floor(v.x - ox(p)))), z: Math.min(lado - 1, Math.max(0, Math.floor(v.z))) };
  };
  const centroDe = (n) => new THREE.Vector3(ox(n.p) + n.x + 0.5, oy(n.p), n.z + 0.5);

  function ponerPersonaje(imagen, cuenta, animo = {}) {
    const viejo = personajes.findIndex((p) => p.id === cuenta.id);
    let lugar = null;
    if (viejo >= 0) { lugar = personajes[viejo].muneco.raiz.position.clone(); escena.remove(personajes[viejo].muneco.raiz); personajes[viejo].muneco.destruir(); personajes.splice(viejo, 1); }
    const muneco = crearPersonaje(imagen, cuenta, { yaw: YAW });
    const libres = casillasLibres(0).filter((c) => !personajes.some((o) => Math.hypot(o.muneco.raiz.position.x - c.x - 0.5, o.muneco.raiz.position.z - c.z - 0.5) < 1.5));
    muneco.raiz.position.copy(lugar || centroDe(azar(libres.length ? libres : casillasLibres(0)) || { p: 0, x: 1, z: 1 }));
    muneco.animo.desanimado = Boolean(animo.pospuso);
    escena.add(muneco.raiz);
    const p = { id: cuenta.id, muneco, estado: 'pensando', espera: 0.8 + Math.random() * 2, puntos: null, usando: null, animo, quieto: 0, vel: 0, deseo: (typeof deseosDeHoy !== 'undefined' && deseosDeHoy[cuenta.id]) || null };
    personajes.push(p);
    return p;
  }
  const otroDe = (p) => personajes.find((x) => x !== p);
  const ocupado = (p) => p.estado === 'usando' || p.estado === 'abrazo' || p.estado === 'bajando' || p.muneco.viajando;

  // ---- caminar
  function caminarA(p, destino, alLlegar) {
    if (p.muneco.viajando) {
      // termina el saltito primero
      p.pendiente = () => caminarA(p, destino, alLlegar);
      return true;
    }
    const pos = p.muneco.raiz.position;
    let desde = casillaDe(pos);
    // En medio de la escalera: primero termina de subir (o de bajar) y de ahí sigue. Antes
    // saltaba a la casilla libre más cercana, y parecía que se teletransportaba.
    if (esc && pisos >= 2 && desde.p < PATIO && (enEscalera(desde.x, desde.z) || (pos.y > 0.05 && pos.y < ALTO_PISO - 0.05))) {
      const sube = pos.y >= ALTO_PISO / 2;
      const punta = sube
        ? { x: esc.x + 0.5, y: ALTO_PISO, z: esc.desde + 0.02, p: 1, escalera: true }
        : { x: esc.x + 0.5, y: 0, z: esc.hasta + 1 - 0.02, p: 0, escalera: true };
      const rellano = sube ? { p: 1, x: esc.arriba[0], z: esc.arriba[1] } : { p: 0, x: esc.abajo[0], z: esc.abajo[1] };
      const resto = buscarCamino(rellano, destino);
      if (!resto) return false;
      p.camino = resto;
      p.puntos = [punta, ...puntosDel([rellano, ...resto], null)];
      p.alLlegar = alLlegar;
      p.estado = 'caminando';
      p.desde = { x: pos.x, y: pos.y, z: pos.z, escalera: true };
      return true;
    }
    if (!libre(desde.p, desde.x, desde.z)) {
      // quedó encima de un mueble: sale de un saltito a la casilla libre más cercana
      const libres = casillasLibres(desde.p).sort((a, b) => Math.hypot(a.x - desde.x, a.z - desde.z) - Math.hypot(b.x - desde.x, b.z - desde.z));
      if (!libres.length) return false;
      p.muneco.saltarA(centroDe(libres[0]), { dur: 0.42, arco: 0.4 });
      p.pendiente = () => caminarA(p, destino, alLlegar);
      return true;
    }
    if (desde.p === destino.p && desde.x === destino.x && desde.z === destino.z) {
      // ya está ahí: un pasito al centro (y se olvida el camino de antes)
      p.camino = [destino];
      p.puntos = [{ ...centroDe(destino), p: destino.p }];
    } else {
      const camino = buscarCamino(desde, destino);
      if (!camino) return false;
      p.camino = camino;
      p.puntos = puntosDel(camino, pos);
    }
    p.alLlegar = alLlegar;
    p.estado = 'caminando';
    p.desde = { x: pos.x, y: pos.y, z: pos.z };
    return true;
  }

  // Sigue los puntos del camino: acelera, dobla las esquinas redondito, sube la
  // escalera, se hace a un lado si se topa con el otro y frena al llegar.
  function avanzar(p, dt) {
    const m = p.muneco;
    const pos = m.raiz.position;
    const meta = p.puntos[0];
    if (!meta) {
      p.estado = 'pensando';
      p.espera = 0.6 + Math.random() * 1.5;
      p.vel = 0;
      m.deFrente();
      const listo = p.alLlegar;
      p.alLlegar = null;
      if (listo) listo();
      m.animar(dt);
      return;
    }
    if (meta.teleport) {
      // cruzó la puerta: aparece del otro lado
      pos.set(meta.x, meta.y, meta.z);
      p.desde = meta;
      p.puntos.shift();
      abrirPuertas();
      m.animar(dt);
      return;
    }
    const enEscalera = meta.escalera && p.desde && p.desde.escalera;
    const dx = meta.x - pos.x;
    const dz = meta.z - pos.z;
    const dist = Math.hypot(dx, dz);
    const final = p.puntos.length === 1;
    // Al acercarse a una esquina ya apunta al siguiente punto: así dobla en curva.
    const sig = p.puntos[1];
    if (!final && !meta.escalera && !meta.fijo && sig && !sig.escalera && !sig.fijo && dist < 0.28) {
      p.desde = meta;
      p.puntos.shift();
      avanzar(p, dt);
      return;
    }
    let rapidez = (m.animo.desanimado ? 1.0 : 1.5) * (enEscalera ? 0.75 : 1);
    if (final) rapidez *= Math.min(1, 0.25 + dist * 1.6); // frena al llegar
    let ux = dist > 1e-5 ? dx / dist : 0;
    let uz = dist > 1e-5 ? dz / dist : 0;
    // no atravesar al otro: si está justo adelante, se hace a un ladito y va más despacio
    const otro = otroDe(p);
    if (otro && !enEscalera && !final && Math.abs(otro.muneco.raiz.position.y - pos.y) < 1) {
      const ox = otro.muneco.raiz.position.x - pos.x;
      const oz = otro.muneco.raiz.position.z - pos.z;
      const od = Math.hypot(ox, oz);
      if (od < 0.6 && od > 1e-4 && (ox * ux + oz * uz) / od > 0.5) {
        const lado = (ox * uz - oz * ux) > 0 ? -1 : 1;
        const nx = ux - uz * lado * 0.6;
        const nz = uz + ux * lado * 0.6;
        const nl = Math.hypot(nx, nz) || 1;
        ux = nx / nl; uz = nz / nl;
        rapidez *= 0.5;
      }
    }
    // Se vuelve a acercar la velocidad suave a la que toca (arranca y frena sin golpes).
    p.vel = suave(p.vel, rapidez, 6, dt);
    const paso = Math.min(dist, p.vel * dt);
    pos.x += ux * paso;
    pos.z += uz * paso;
    // ¿Se trabó? (no avanza en un buen rato): busca el camino otra vez desde donde está.
    p.trabado = paso < 0.002 && rapidez > 0.3 ? (p.trabado || 0) + dt : 0;
    if (p.trabado > 1.2 && p.camino) {
      p.trabado = 0;
      const destino = p.camino[p.camino.length - 1];
      const listo = p.alLlegar;
      if (!caminarA(p, destino, listo)) { p.estado = 'pensando'; p.espera = 0.5; }
      m.animar(dt);
      return;
    }
    // la altura: en la escalera sube con la rampa; si no, la del piso
    if (enEscalera) {
      const total = Math.abs(meta.z - p.desde.z) || 1;
      const k = Math.min(1, Math.abs(pos.z - p.desde.z) / total);
      pos.y = p.desde.y + (meta.y - p.desde.y) * k;
    } else {
      pos.y = meta.y;
    }
    if (paso > 1e-4) m.mirarHacia(ux * derechaPantalla.x + uz * derechaPantalla.z, ux * haciaCamara.x + uz * haciaCamara.z);
    const llegue = Math.hypot(meta.x - pos.x, meta.z - pos.z) < (final ? 0.03 : 0.14);
    if (llegue) {
      if (final || meta.escalera || meta.fijo) { pos.x = meta.x; pos.z = meta.z; pos.y = meta.y; }
      p.desde = meta;
      p.puntos.shift();
    }
    m.animar(dt, { avance: paso });
  }

  // La puerta del patio se abre (de los dos lados) cuando alguien pasa.
  function abrirPuertas() {
    for (const pu of [cuarto && cuarto.puerta, patio && patio.puerta]) if (pu) pu.abiertaHasta = t0 + 1.3;
  }

  function mirarA(p, punto) {
    const v = punto.clone().sub(p.muneco.raiz.position);
    v.y = 0;
    if (v.lengthSq() < 1e-6) { p.muneco.deFrente(); return; }
    v.normalize();
    p.muneco.mirarHacia(v.dot(derechaPantalla), v.dot(haciaCamara));
  }
  const mirarHaciaDir = (p, v) => p.muneco.mirarHacia(v.dot(derechaPantalla), v.dot(haciaCamara));

  // ---- usar un mueble
  function usar(p, entrada, lugar, { asiento = null, dura = null } = {}) {
    const t = tipos.get(entrada.dato.tipo);
    const uso = USOS[t.uso] || USOS.mirar;
    const m = p.muneco;
    p.estado = 'usando';
    p.usando = { entrada, lugar, hasta: dura || entre(uso.dura), cada: 2.5, uso };
    const empezar = (pose) => {
      if (p.usando?.entrada !== entrada) return;
      m.ponerPose(pose);
      m.decir(EMOJI_DE[t.id] || azar(uso.emojis));
      if (entrada.obj.disco) entrada.obj.sonando = true;
      if (entrada.obj.planta) { entrada.obj.grupo.scale.setScalar(1.06); setTimeout(() => entrada.obj.grupo.scale.setScalar(1), 400); }
      if (entrada.obj.perritoNube) setTimeout(() => { entrada.obj.volarDesde = t0; }, 900);
    };
    if (uso.subir === 'cama' && entrada.obj.camas) {
      // Se sube a la cama, se acuesta boca arriba y la cobija lo tapa.
      const usados = personajes.filter((x) => x !== p && x.usando?.entrada === entrada).map((x) => x.usando.lado);
      const i = entrada.obj.camas.findIndex((_, k) => !usados.includes(k));
      p.usando.lado = i < 0 ? 0 : i;
      const pies = alMundo(entrada, entrada.obj.camas[p.usando.lado]);
      m.ponerPose('quieto');
      m.saltarA(pies, {
        dur: 0.5,
        arco: 0.5,
        alFin: () => {
          if (p.usando?.entrada !== entrada) return;
          m.acostar(entrada.obj.grupo.rotation.y);
          entrada.obj.durmiendo = (entrada.obj.durmiendo || 0) + 1;
          p.usando.acostado = true;
          empezar('dormido');
        },
      });
      return;
    }
    if (uso.subir === 'asiento' && entrada.obj.asientos) {
      // Se sienta de un saltito, mirando hacia donde mira el mueble.
      const usados = personajes.filter((x) => x !== p && x.usando?.entrada === entrada).map((x) => x.usando.asiento);
      const libres = entrada.obj.asientos.map((_, k) => k).filter((k) => !usados.includes(k));
      const i = asiento != null && libres.includes(asiento) ? asiento : (libres.length ? azar(libres) : 0);
      p.usando.asiento = i;
      const punto = alMundo(entrada, entrada.obj.asientos[i]);
      m.ponerPose('quieto');
      mirarA(p, punto);
      m.saltarA(punto, {
        dur: 0.45,
        arco: 0.42,
        alFin: () => {
          if (p.usando?.entrada !== entrada) return;
          mirarHaciaDir(p, frenteDe(entrada));
          empezar('sentado');
          if (entrada.obj.mecedor) { entrada.obj.meciendo = true; p.usando.meciendo = true; }
        },
      });
      return;
    }
    // Los demás: se queda enfrente, mirando el mueble (de espaldas si está más al fondo).
    entrada.obj.grupo.updateMatrixWorld();
    const centro = new THREE.Box3().setFromObject(entrada.obj.grupo).getCenter(new THREE.Vector3());
    mirarA(p, centro);
    empezar(uso.pose);
  }

  // Termina lo que estaba haciendo (se levanta o se baja del mueble).
  function soltar(p, { despues } = {}) {
    const u = p.usando;
    const m = p.muneco;
    p.usando = null;
    if (!u) { if (despues) despues(); return; }
    if (u.entrada && u.entrada.obj.disco && !personajes.some((x) => x !== p && x.usando?.entrada === u.entrada)) u.entrada.obj.sonando = false;
    if (u.meciendo) u.entrada.obj.meciendo = false;
    const bajar = () => {
      m.ponerPose('quieto');
      const destino = centroDe(u.lugar);
      if (m.raiz.position.distanceTo(destino) > 0.05) m.saltarA(destino, { dur: 0.42, arco: 0.38, alFin: () => { m.deFrente(); if (despues) despues(); } });
      else if (despues) despues();
    };
    if (u.acostado) {
      // se destapa, se sienta y se baja
      m.acostar(null);
      u.entrada.obj.durmiendo = Math.max(0, (u.entrada.obj.durmiendo || 1) - 1);
      p.estado = 'bajando';
      p.espera = 0.9;
      p.alBajar = () => { m.hacerGesto('estirarse'); bajar(); };
      return;
    }
    if (u.asiento != null) { bajar(); return; }
    if (u.abrazo && u.volverA) { m.ponerPose('quieto'); m.saltarA(u.volverA, { dur: 0.45, arco: 0.02, alFin: despues }); return; }
    m.ponerPose('quieto');
    if (despues) despues();
  }

  // ---- abrazarse
  // ¿Está en la escalera (o a media altura entre los pisos)?
  const enLaEscalera = (p) => {
    const pos = p.muneco.raiz.position;
    const c = casillaDe(pos);
    return enEscalera(c.x, c.z, c.p) || (pos.y > 0.05 && Math.abs(pos.y - ALTO_PISO) > 0.05);
  };

  function abrazar(a, b, estilo = null) {
    const nada = () => { a.estado = 'pensando'; a.espera = 1; };
    if (!b || ocupado(b) || ocupado(a)) { nada(); return; }
    const pa = a.muneco.raiz.position.clone();
    const pb = b.muneco.raiz.position.clone();
    // Solo si están en el mismo piso y cerquita: si el otro ya se fue lejos (o está en la
    // escalera), no hay abrazo (antes se "teletransportaban" para juntarse).
    if (Math.abs(pa.y - pb.y) > 0.3 || enLaEscalera(a) || enLaEscalera(b) || Math.hypot(pa.x - pb.x, pa.z - pb.z) > 1.7) { nada(); return; }
    if (b.estado === 'caminando') { b.puntos = []; b.alLlegar = null; b.camino = null; }
    // Se ponen uno al lado del otro (vistos desde la cámara), mirando hacia acá y un
    // poquito hacia el otro: un abrazo de lado, como para una foto. Así se les ven las
    // caritas (de perfil, un dibujo se ve flaquito).
    const { metas, lado } = ladoALado(a, b, estilo && estilo.beso ? 0.46 : 0.5);
    const medio = metas[0].clone().add(metas[1]).multiplyScalar(0.5);
    [[a, pa, metas[0], lado, 0], [b, pb, metas[1], -lado, 1]].forEach(([x, desde, meta, haciaOtro, variante]) => {
      x.estado = 'abrazo';
      x.usando = { abrazo: true, volverA: desde, hasta: estilo ? 3.4 : 3.8 };
      x.vel = 0;
      x.muneco.espejo = haciaOtro;
      x.muneco.variante = variante;
      x.muneco.mirarHacia(haciaOtro * 0.5, 1);
      // abre los brazos y se acerca con pasitos
      x.muneco.ponerPose(estilo && estilo.beso && x === a ? 'besito' : 'abrazar');
      x.muneco.saltarA(meta, { dur: 0.55, arco: 0.02 });
    });
    a.muneco.decir(estilo ? estilo.a : '❤️', 2.6);
    setTimeout(() => b.muneco.decir(estilo ? estilo.b : azar(['🥰', '💕', '💛']), 2.4), 450);
    setTimeout(() => corazones(medio.clone().add(new THREE.Vector3(0, 1.9, 0)), estilo ? 11 : 7, estilo ? estilo.corazones : undefined), 300);
  }

  // Dónde se ponen dos para abrazarse o bailar: a los lados de su punto medio, sobre la
  // horizontal de la pantalla (adentro del cuarto). `lado`: de qué lado queda `b` (1 = a la
  // derecha de `a`).
  function ladoALado(a, b, separacion) {
    const pa = a.muneco.raiz.position;
    const pb = b.muneco.raiz.position;
    const medio = pa.clone().add(pb).multiplyScalar(0.5);
    const deB = Math.sign(pb.clone().sub(pa).dot(derechaPantalla)) || 1;
    const x0 = ox(casillaDe(pa).p);
    const dentro = (v, y) => new THREE.Vector3(Math.min(x0 + lado - 0.3, Math.max(x0 + 0.3, v.x)), y, Math.min(lado - 0.3, Math.max(0.3, v.z)));
    const metas = [
      dentro(medio.clone().addScaledVector(derechaPantalla, -deB * separacion / 2), pa.y),
      dentro(medio.clone().addScaledVector(derechaPantalla, deB * separacion / 2), pb.y),
    ];
    return { metas, lado: deB };
  }

  // ================================================================ la vida en la casa
  // Camina hasta quedar al ladito de `otro` y luego hace `despues`.
  function irJunto(p, otro, despues) {
    const c = casillaDe(otro.muneco.raiz.position);
    const al = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(([dx, dz]) => ({ p: c.p, x: c.x + dx, z: c.z + dz })).filter((n) => libre(n.p, n.x, n.z));
    const desde = casillaDe(p.muneco.raiz.position);
    al.sort((a, b) => Math.hypot(a.x - desde.x, a.z - desde.z) - Math.hypot(b.x - desde.x, b.z - desde.z));
    if (!al.length) return false;
    otro.espera = Math.max(otro.espera || 0, 8);
    return caminarA(p, al[0], despues);
  }
  // Los dos bailan un ratito, juntitos.
  function bailarJuntos(a, b) {
    const listos = [a, b].filter((x) => x && !ocupado(x));
    if (a && b && listos.length === 2) {
      // uno al lado del otro, mirando hacia acá, y bailan en espejo
      const { metas, lado } = ladoALado(a, b, 0.95);
      a.muneco.espejo = lado; b.muneco.espejo = -lado;
      a.muneco.saltarA(metas[0], { dur: 0.5, arco: 0.02 });
      b.muneco.saltarA(metas[1], { dur: 0.5, arco: 0.02 });
      a.muneco.mirarHacia(lado * 0.3, 1);
      b.muneco.mirarHacia(-lado * 0.3, 1);
    }
    for (const x of listos) {
      x.estado = 'usando';
      x.usando = { hasta: 7, cada: 2.2, uso: USOS.bailar };
      x.muneco.ponerPose('bailar');
      x.muneco.decir(azar(['🎶', '💃', '🕺']), 2);
    }
    setTimeout(() => corazones((a || b).muneco.raiz.position.clone().add(new THREE.Vector3(0, 2, 0)), 6, ['🎵', '💕', '✨']), 1200);
  }
  function regalar(a, b, emoji = '🎁') {
    a.muneco.decir(emoji, 2.4);
    mirarA(a, b.muneco.raiz.position);
    mirarA(b, a.muneco.raiz.position);
    a.muneco.ponerPose('ofrecer');
    setTimeout(() => { if (a.muneco.pose === 'ofrecer') a.muneco.ponerPose('quieto'); }, 1700);
    setTimeout(() => { b.muneco.decir(azar(['😍', '🥹', '🥰']), 2.4); b.muneco.hacerGesto('saltito'); }, 1100);
    setTimeout(() => b.muneco.hacerGesto('aplaudir'), 2000);
    setTimeout(() => corazones(b.muneco.raiz.position.clone().add(new THREE.Vector3(0, 2, 0)), 7, [emoji, '✨', '💝']), 1300);
    a.estado = 'pensando';
    a.espera = 3;
  }
  // Lo que pasa solito de vez en cuando (y se cuenta arriba de la casa).
  let alEvento = () => {};
  let ultimoEvento = performance.now();
  function eventoRomance(p, otro) {
    if (!otro || ocupado(otro) || ocupado(p) || enLaEscalera(p) || enLaEscalera(otro)) return false;
    if (Math.abs(p.muneco.raiz.position.y - otro.muneco.raiz.position.y) > 0.3) return false;
    const A = p.muneco.nombre;
    const B = otro.muneco.nombre;
    const tipo = azar(['flores', 'baile', 'sonrojo', 'besito', 'almohadas', 'chocolate']);
    let ok = false;
    if (tipo === 'flores') ok = irJunto(p, otro, () => { regalar(p, otro, '💐'); alEvento(`💐 ¡${A} le trajo flores a ${B}!`); });
    else if (tipo === 'chocolate') ok = irJunto(p, otro, () => { regalar(p, otro, '🍫'); alEvento(`🍫 ${A} compartió su chocolate con ${B}`); });
    else if (tipo === 'baile') ok = irJunto(p, otro, () => { bailarJuntos(p, otro); alEvento(`💃 ${A} y ${B} se pusieron a bailar`); });
    else if (tipo === 'besito') ok = irJunto(p, otro, () => { abrazar(p, otro, { a: '😘', b: '😚', corazones: ['💋', '💗', '💕', '💖'], beso: true }); alEvento(`😘 ¡${A} le dio un besito a ${B}!`); });
    else if (tipo === 'almohadas') {
      ok = irJunto(p, otro, () => {
        alEvento(`🪶 ¡Guerra de almohadas entre ${A} y ${B}!`);
        p.muneco.decir('💢', 1.4); otro.muneco.decir('💢', 1.4);
        p.muneco.hacerGesto('almohadazo'); setTimeout(() => otro.muneco.hacerGesto('almohadazo'), 550);
        setTimeout(() => p.muneco.hacerGesto('almohadazo'), 1150);
        setTimeout(() => { p.muneco.decir('😂', 1.6); otro.muneco.decir('🤣', 1.6); }, 1500);
        setTimeout(() => abrazar(p, otro), 2800);
        p.estado = 'pensando'; p.espera = 4;
      });
    } else {
      // se sonroja
      p.muneco.decir('😳', 1.6);
      mirarA(p, otro.muneco.raiz.position);
      setTimeout(() => p.muneco.decir('💗', 2), 1700);
      setTimeout(() => { otro.muneco.decir('😊', 2); mirarA(otro, p.muneco.raiz.position); }, 2200);
      alEvento(`😳 ${A} se sonrojó al ver a ${B}`);
      p.espera = 4;
      ok = true;
    }
    if (ok) ultimoEvento = performance.now();
    return ok;
  }
  // Las acciones que se mandan desde la app (tocando a tu personaje, o un deseo).
  function accion(id, tipo) {
    const p = personaje(id);
    const otro = p && otroDe(p);
    if (!p || salida) return false;
    const hacer = () => {
      if (tipo === 'saludar') { p.muneco.hacerGesto('saludar'); p.muneco.decir('👋', 1.6); return true; }
      if (!otro) return false;
      if (tipo === 'abrazo') return irJunto(p, otro, () => abrazar(p, otro));
      if (tipo === 'besito') return irJunto(p, otro, () => abrazar(p, otro, { a: '😘', b: '😚', corazones: ['💋', '💗', '💕', '💖'], beso: true }));
      if (tipo === 'regalo') return irJunto(p, otro, () => regalar(p, otro, azar(['🎁', '💐', '🧸', '🍫'])));
      if (tipo === 'bailar') return irJunto(p, otro, () => bailarJuntos(p, otro));
      return false;
    };
    const soltarOtro = otro && otro.usando && !otro.usando.abrazo && tipo !== 'saludar';
    const seguir = () => { if (soltarOtro) soltar(otro, { despues: () => { if (!hacer()) p.muneco.decir('🤔', 1.4); } }); else if (!hacer()) p.muneco.decir('🤔', 1.4); };
    if (p.usando) soltar(p, { despues: seguir }); else seguir();
    return true;
  }
  // El deseo del día de cada quien (sale de vez en cuando en una nubecita).
  let deseosDeHoy = {};
  function ponerDeseos(mapa) {
    deseosDeHoy = mapa || {};
    for (const p of personajes) p.deseo = deseosDeHoy[p.id] || null;
  }

  // ---- una cita: los dos sentados juntos en el mismo sofá
  function cita(a, b, entrada) {
    const lugar = casillaParaUsar(entrada.dato);
    if (!lugar) return false;
    const [i, j] = [0, 1].map((k) => k % entrada.obj.asientos.length);
    const ok = caminarA(a, lugar, () => usar(a, entrada, lugar, { asiento: i, dura: 14 })) && caminarA(b, lugar, () => {
      usar(b, entrada, lugar, { asiento: j, dura: 14 });
      setTimeout(() => { corazones(alMundo(entrada, [0, 1.9, 0]), 6); b.muneco.decir('💕', 2.4); }, 900);
    });
    return ok;
  }

  // ---- lo que decide cada uno cuando no está haciendo nada
  function usablesPara(p) {
    return [...objetos.values()].filter((e) => {
      if (!e.obj.grupo.parent) return false;
      const t = tipos.get(e.dato.tipo);
      if (!t || !t.uso) return false;
      const cupo = e.obj.asientos ? e.obj.asientos.length : e.obj.camas ? e.obj.camas.length : 1;
      const usando = personajes.filter((x) => x !== p && x.usando?.entrada === e).length;
      return usando < cupo;
    });
  }

  function decidir(p) {
    const otro = otroDe(p);
    const m = p.muneco;
    const usables = usablesPara(p);
    const cama = usables.find((e) => e.obj.camas);
    const noche = horaCR() >= 22 || horaCR() < 6;
    const r = Math.random();

    // de noche, a dormir (juntitos si se puede)
    if (noche && cama && r < 0.6) {
      const lugar = casillaParaUsar(cama.dato);
      if (lugar && caminarA(p, lugar, () => usar(p, cama, lugar, { dura: entre([40, 80]) }))) return;
    }
    // ir a darle un abrazo (si el otro está tranquilo, lo espera)
    if (otro && !ocupado(otro) && !enLaEscalera(otro) && otro.estado !== 'caminando' && r < 0.14) {
      const c = casillaDe(otro.muneco.raiz.position);
      const al = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dz]) => ({ p: c.p, x: c.x + dx, z: c.z + dz })).filter((n) => libre(n.p, n.x, n.z));
      if (al.length && caminarA(p, azar(al), () => abrazar(p, otro))) {
        otro.espera = Math.max(otro.espera || 0, 6);
        return;
      }
    }
    // una cita en el sofá
    if (otro && !ocupado(otro) && otro.estado !== 'caminando' && r < 0.22) {
      const sofa = usables.find((e) => e.obj.asientos && e.obj.asientos.length >= 2 && !personajes.some((x) => x.usando?.entrada === e));
      if (sofa && cita(p, otro, sofa)) return;
    }
    // a veces pasa algo bonito solito (no más de uno cada 40 s)
    if (otro && r < 0.3 && performance.now() - ultimoEvento > 40000 && eventoRomance(p, otro)) return;
    // su deseo del día, en una nubecita
    if (p.deseo && r < 0.3) { m.decir(`💭${p.deseo}`, 2.6); p.espera = 3; return; }
    // un gesto ahí mismo
    if (r < 0.38) {
      const gesto = azar(m.animo.desanimado ? ['bostezo', 'mirarAlrededor'] : ['estirarse', 'mirarAlrededor', 'saltito', 'bostezo', 'aplaudir']);
      m.hacerGesto(gesto);
      if (gesto === 'bostezo') m.decir('🥱', 1.6);
      p.espera = 2 + Math.random() * 2;
      return;
    }
    // usar algo
    if (usables.length && r < 0.82) {
      const sinCama = usables.filter((e) => !e.obj.camas || Math.random() < 0.15);
      const e = azar(sinCama.length ? sinCama : usables);
      const lugar = casillaParaUsar(e.dato);
      if (lugar && caminarA(p, lugar, () => usar(p, e, lugar))) return;
    }
    // mimar a una mascota que ande cerca (en la misma área)
    if (mascotas.length && r < 0.88) {
      const aqui = casillaDe(m.raiz.position).p;
      const cerca = mascotas.filter((q) => casillaDe(q.m.raiz.position).p === aqui && q.estado !== 'caminando');
      if (cerca.length && Math.random() < 0.5 && mimar(p, azar(cerca), azar(['acariciar', 'acariciar', 'jugar']))) return;
    }
    // pasear (a veces al otro piso, o al patio)
    const aqui = casillaDe(m.raiz.position).p;
    let piso = aqui;
    const r2 = Math.random();
    if (hayPatio && r2 < 0.22) piso = aqui === PATIO ? 0 : PATIO;
    else if (pisos >= 2 && aqui < PATIO && r2 < 0.45) piso = 1 - aqui;
    const libres = casillasLibres(piso);
    if (libres.length && caminarA(p, azar(libres), null)) return;
    p.espera = 2;
  }

  // Lo que pasa en cada cuadro con cada personaje.
  function pensar(p, dt) {
    const m = p.muneco;
    if (m.viajando) { m.animar(dt); return; }
    if (p.pendiente) { const f = p.pendiente; p.pendiente = null; f(); }
    switch (p.estado) {
      case 'caminando':
        avanzar(p, dt);
        return;
      case 'bajando':
        p.espera -= dt;
        if (p.espera <= 0) { p.estado = 'pensando'; p.espera = 1; const f = p.alBajar; p.alBajar = null; if (f) f(); }
        m.animar(dt);
        return;
      case 'usando':
      case 'abrazo': {
        const u = p.usando;
        // (si ya lo soltaron para hacer otra cosa, vuelve a pensar)
        if (!u) { p.estado = 'pensando'; p.espera = 0.4; m.animar(dt); return; }
        u.hasta -= dt;
        u.cada -= dt;
        // en el columpio, la persona va con el asiento
        if (u.meciendo && !m.viajando && u.entrada.obj.mecedor) {
          u.entrada.obj.mecedor.updateMatrixWorld();
          m.raiz.position.copy(u.entrada.obj.mecedor.localToWorld(u.entrada.obj.asientoMecedor.clone()));
        }
        if (u.uso && u.cada <= 0) {
          u.cada = 3 + Math.random() * 2.5;
          if (Math.random() < 0.5) m.decir(u.uso.subir === 'cama' ? '💤' : azar(u.uso.emojis));
        }
        if (u.hasta <= 0) {
          const eraAbrazo = p.estado === 'abrazo';
          p.estado = 'pensando';
          p.espera = 1 + Math.random() * 2;
          soltar(p, { despues: eraAbrazo ? () => m.hacerGesto(azar(['saltito', 'saltito', 'aplaudir'])) : null });
        }
        m.animar(dt);
        return;
      }
      default: {
        p.espera -= dt;
        p.quieto += dt;
        if (p.quieto > 9 && p.animo.pospuso) { p.quieto = 0; m.decir(p.animo.pospuso === 'mal' ? '🌧️' : '💼', 2.4); }
        else if (p.quieto > 12 && p.animo.dibujo) { p.quieto = 0; m.decir(azar(['✨', '🎨', '💛']), 2); }
        if (p.espera <= 0) { p.quieto = 0; decidir(p); }
        m.animar(dt);
      }
    }
  }

  // ================================================================ corazones que flotan
  const particulas = [];
  const texturas = new Map();
  function texturaEmoji(e) {
    if (!texturas.has(e)) {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const x = c.getContext('2d');
      const pintar = () => {
        x.clearRect(0, 0, 64, 64);
        x.font = "52px 'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif";
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        return dibujarConIconos(x, e, 32, 34, 52);
      };
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      if (!pintar()) iconosListos(e).then(() => { pintar(); t.needsUpdate = true; });
      texturas.set(e, t);
    }
    return texturas.get(e);
  }
  function corazones(donde, n = 5, emojis = ['❤️', '💕', '💗', '💖']) {
    for (let i = 0; i < n; i += 1) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaEmoji(azar(emojis)), transparent: true, depthWrite: false }));
      s.position.copy(donde).add(new THREE.Vector3((Math.random() - 0.5) * 0.7, Math.random() * 0.3, (Math.random() - 0.5) * 0.7));
      s.scale.setScalar(0.001);
      s.renderOrder = 9;
      escena.add(s);
      particulas.push({ s, vida: 0, dura: 1.6 + Math.random() * 0.8, demora: i * 0.12, sube: 0.6 + Math.random() * 0.5, tam: 0.25 + Math.random() * 0.15, deriva: (Math.random() - 0.5) * 0.4 });
    }
  }
  function moverParticulas(dt) {
    for (let i = particulas.length - 1; i >= 0; i -= 1) {
      const q = particulas[i];
      if (q.demora > 0) { q.demora -= dt; continue; }
      q.vida += dt;
      const k = q.vida / q.dura;
      q.s.position.y += (q.sube / q.dura) * dt;
      q.s.position.x += q.deriva * dt;
      q.s.scale.setScalar(q.tam * Math.min(1, k * 6));
      q.s.material.opacity = k < 0.7 ? 1 : Math.max(0, 1 - (k - 0.7) / 0.3);
      if (k >= 1) { escena.remove(q.s); q.s.material.dispose(); particulas.splice(i, 1); }
    }
  }

  // ================================================================ tocar
  const rayo = new THREE.Raycaster();
  function rayoDesde(e) {
    const r = renderer.domElement.getBoundingClientRect();
    rayo.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camara);
    return rayo;
  }
  // Qué hay debajo del dedo: { personaje, mueble, casilla {p, x, z}, pared {pared, pos, piso} }.
  function queHay(e, { soloPiso = false } = {}) {
    const r = rayoDesde(e);
    const res = {};
    if (viaje) return res; // mientras viaja la cámara, nada
    const paredesAqui = activo === PATIO || !cuarto ? [] : cuarto.niveles[activo].paredes;
    if (!soloPiso) {
      const visibles = personajes.filter((p) => p.muneco.raiz.visible).map((p) => p.muneco.raiz);
      const peludos = mascotas.filter((q) => q.m.raiz.visible).map((q) => q.m.raiz);
      const golpes = r.intersectObjects([...visibles, ...peludos, capas[activo], ...paredesAqui], true).filter((g) => !g.object.userData.esContorno && g.object.visible);
      for (const g of golpes) {
        const d = g.object.userData;
        const nada = !res.personaje && res.mascota == null && res.mueble == null;
        if (d.personaje && nada) res.personaje = d.personaje;
        if (d.mascota != null && nada) res.mascota = d.mascota;
        if (d.mueble != null && nada) res.mueble = d.mueble;
        if (d.pared && !res.pared) res.pared = { pared: d.pared, pos: d.pared === 'izq' ? g.point.z : g.point.x, piso: activo };
      }
    }
    const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), -oy(activo));
    const p = new THREE.Vector3();
    if (r.ray.intersectPlane(plano, p)) {
      const fx = p.x - ox(activo);
      if (fx >= 0 && p.z >= 0 && fx < lado && p.z < lado) res.casilla = { p: activo, x: Math.floor(fx), z: Math.floor(p.z), fx, fz: p.z };
    }
    // Para mover cosas de pared: el punto de la pared más cercano al dedo.
    if (soloPiso && paredesAqui.length) {
      const golpes = r.intersectObjects(paredesAqui, false);
      if (golpes[0]) res.pared = { pared: golpes[0].object.userData.pared, pos: golpes[0].object.userData.pared === 'izq' ? golpes[0].point.z : golpes[0].point.x, piso: activo };
    }
    return res;
  }

  // ================================================================ decorar
  const marcas = new THREE.Group();
  escena.add(marcas);
  const matOk = new THREE.MeshBasicMaterial({ color: 0x7fdcc0, transparent: true, opacity: 0.55, depthWrite: false });
  const matMal = new THREE.MeshBasicMaterial({ color: 0xff6f91, transparent: true, opacity: 0.6, depthWrite: false });
  const geoMarca = new THREE.PlaneGeometry(0.94, 0.94);
  function marcar(casillas, ok, piso = activo) {
    marcas.clear();
    for (const [x, z] of casillas) {
      const q = new THREE.Mesh(geoMarca, ok ? matOk : matMal);
      q.rotation.x = -Math.PI / 2;
      q.position.set(ox(piso) + x + 0.5, oy(piso) + 0.035, z + 0.5);
      marcas.add(q);
    }
  }
  const rejilla = new THREE.Group();
  for (let i = 0; i <= lado; i += 1) {
    for (const vertical of [true, false]) {
      const l = new THREE.Mesh(new THREE.PlaneGeometry(vertical ? 0.025 : lado, vertical ? lado : 0.025), new THREE.MeshBasicMaterial({ color: 0x3a2745, transparent: true, opacity: 0.16, depthWrite: false }));
      l.rotation.x = -Math.PI / 2;
      l.position.set(vertical ? i : lado / 2, 0, vertical ? lado / 2 : i);
      rejilla.add(l);
    }
  }
  rejilla.visible = false;
  escena.add(rejilla);

  // El mueble seleccionado "respira" un poquito para que se note.
  let seleccionado = null;
  function seleccionar(id) {
    if (seleccionado != null && objetos.get(seleccionado)) objetos.get(seleccionado).obj.grupo.scale.setScalar(1);
    seleccionado = id;
  }

  // Dónde está un mueble en la pantalla (para poner sus botoncitos encima).
  function pantallaDe(id) {
    const e = objetos.get(id);
    if (!e || !e.obj.grupo.parent) return null;
    const caja = new THREE.Box3().setFromObject(e.obj.grupo);
    const punto = new THREE.Vector3((caja.min.x + caja.max.x) / 2, caja.max.y, (caja.min.z + caja.max.z) / 2).project(camara);
    return { x: ((punto.x + 1) / 2) * contenedor.clientWidth, y: ((1 - punto.y) / 2) * contenedor.clientHeight };
  }

  // ================================================================ las salidas 🚪
  // El cuarto se esconde, aparece el lugar y los personajes actúan su guion. Al terminar
  // (o si tocan "Volver a casa"), todo vuelve como estaba.
  let salida = null;
  function limpiarUso(p) {
    const u = p.usando;
    p.usando = null;
    if (u && u.entrada) {
      if (u.entrada.obj.disco && !personajes.some((x) => x !== p && x.usando?.entrada === u.entrada)) u.entrada.obj.sonando = false;
      if (u.meciendo) u.entrada.obj.meciendo = false;
      if (u.acostado) u.entrada.obj.durmiendo = Math.max(0, (u.entrada.obj.durmiendo || 1) - 1);
    }
    p.muneco.acostar(null);
    p.muneco.ponerPose('quieto');
    p.alLlegar = null; p.pendiente = null; p.puntos = null; p.camino = null; p.vel = 0;
  }
  function moverEnSalida(p, dt) {
    const m = p.muneco;
    const meta = salida.actores.get(p.id);
    if (m.viajando || !meta) { m.animar(dt); return; }
    const pos = m.raiz.position;
    const dx = meta.x - pos.x;
    const dz = meta.z - pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.03 || salida.cancelado) { salida.actores.delete(p.id); meta.ok(); m.animar(dt); return; }
    const paso = Math.min(d, meta.vel * dt * Math.min(1, 0.3 + d * 1.6));
    pos.x += (dx / d) * paso;
    pos.z += (dz / d) * paso;
    pos.y = 0;
    mirarHaciaDir(p, new THREE.Vector3(dx / d, 0, dz / d));
    m.animar(dt, { avance: paso });
  }
  async function salir(id, { orden = personajes.map((p) => p.id), alNarrar = () => {} } = {}) {
    if (salida || personajes.length < 2) return false;
    const lugar = construirLugar(id);
    if (!lugar) return false;
    const pisoAntes = activo;
    for (const p of personajes) { limpiarUso(p); p.estado = 'salida'; }
    verArea(0, { animar: false });
    mostrar({ casa: false, nivel1: false, afuera: false });
    for (const q of mascotas) q.m.raiz.visible = false;
    rejilla.visible = false;
    marcas.clear();
    escena.add(lugar.grupo);
    contenedor.dataset.lugar = id;
    const luzAntes = { sol: sol.intensity, cielo: cieloLuz.intensity, color: cieloLuz.color.getHex() };
    const ponerNoche = () => { sol.intensity = 0.55; cieloLuz.intensity = 0.85; cieloLuz.color.set(0xbcb8ff); };
    if (lugar.noche) ponerNoche();
    salida = { id, lugar, actores: new Map(), cancelado: false };
    const yo = salida;
    const [qa, qb] = orden;
    personajes.forEach((p) => {
      const i = p.id === qa ? 0 : 1;
      const [x, z] = lugar.entrada[i];
      p.muneco.raiz.position.set(x, 0, z);
      p.muneco.deFrente();
      p.muneco.raiz.visible = true;
    });
    const act = (q) => personajes.find((p) => p.id === q);
    const vivo = () => salida === yo && !yo.cancelado;
    const guion = {
      a: qa, b: qb, A: act(qa).muneco.nombre, B: act(qb).muneco.nombre,
      vivo,
      narrar: (t) => { if (vivo()) alNarrar(t); },
      esperar: (seg) => new Promise((ok) => {
        const fin = performance.now() + seg * 1000;
        const mirar = () => { if (!vivo() || performance.now() >= fin) ok(); else setTimeout(mirar, 80); };
        mirar();
      }),
      ir: (q, x, z, vel = 1.3) => new Promise((ok) => { if (!vivo() || !act(q)) { ok(); return; } yo.actores.set(q, { x, z, vel, ok }); }),
      saltar: (q, [x, y, z], arco = 0.42) => new Promise((ok) => {
        const p = act(q);
        if (!vivo() || !p) { ok(); return; }
        p.muneco.saltarA(new THREE.Vector3(x, y, z), { dur: 0.45, arco, alFin: ok });
      }),
      pose: (q, n) => { if (vivo()) act(q)?.muneco.ponerPose(n); },
      decir: (q, t, seg) => { if (vivo()) act(q)?.muneco.decir(t, seg); },
      gesto: (q, g) => { if (vivo()) act(q)?.muneco.hacerGesto(g); },
      mirar: (q, x, z) => {
        const p = act(q);
        if (!p || !vivo()) return;
        const v = new THREE.Vector3(x - p.muneco.raiz.position.x, 0, z - p.muneco.raiz.position.z);
        if (v.lengthSq() > 1e-6) mirarHaciaDir(p, v.normalize());
      },
      deFrente: (q) => act(q)?.muneco.deFrente(),
      acostar: (q, yaw) => { if (vivo() || yaw == null) act(q)?.muneco.acostar(yaw); },
      subirA: (q, obj) => { const p = act(q); if (p && vivo()) obj.attach(p.muneco.raiz); },
      bajar: (q) => { const p = act(q); if (p) escena.attach(p.muneco.raiz); },
      corazones: ([x, y, z], n = 5, emojis) => { if (vivo()) corazones(new THREE.Vector3(x, y, z), n, emojis); },
      luces: (si) => {
        if (si) { if (lugar.noche) ponerNoche(); else { sol.intensity = luzAntes.sol; cieloLuz.intensity = luzAntes.cielo; } } else { sol.intensity = 0.2; cieloLuz.intensity = 0.42; }
      },
      async juntarse(q1, q2, x, z) {
        await Promise.all([guion.ir(q1, x - 0.2, z), guion.ir(q2, x + 0.2, z)]);
        guion.mirar(q1, x + 1, z);
        guion.mirar(q2, x - 1, z);
        guion.pose(q1, 'abrazar');
        guion.pose(q2, 'abrazar');
      },
    };
    try { await lugar.guion(guion); } catch (e) { console.warn('salida', e); }
    // de vuelta a la casa
    if (salida === yo) salida = null;
    yo.cancelado = true;
    for (const a of yo.actores.values()) a.ok();
    for (const p of personajes) {
      escena.attach(p.muneco.raiz);
      p.muneco.acostar(null);
      p.muneco.ponerPose('quieto');
      const libres = casillasLibres(0);
      const c = azar(libres.length ? libres : [{ p: 0, x: 1, z: 1 }]);
      p.muneco.raiz.position.copy(centroDe(c));
      p.estado = 'pensando';
      p.espera = 0.8 + Math.random() * 1.5;
    }
    escena.remove(lugar.grupo);
    lugar.grupo.traverse((o) => {
      const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
      for (const m of mats) if (m.map || m.type === 'MeshBasicMaterial' || m.type === 'PointsMaterial') { if (m.map) m.map.dispose(); m.dispose(); }
    });
    sol.intensity = luzAntes.sol;
    cieloLuz.intensity = luzAntes.cielo;
    cieloLuz.color.setHex(luzAntes.color);
    delete contenedor.dataset.lugar;
    for (const q of mascotas) {
      const libres = casillasLibres(0);
      q.m.raiz.position.copy(centroDe(azar(libres.length ? libres : [{ p: 0, x: 2, z: 2 }])));
      q.estado = 'pensando';
      q.espera = 1;
      q.puntos = null;
    }
    ponerHora();
    verArea(pisoAntes, { animar: false });
    return true;
  }
  // "Volver a casa" antes de que termine.
  function volverACasa() { if (salida) salida.cancelado = true; }

  // ================================================================ las mascotas 🐾
  const mascotas = [];
  function ponerMascota(dato, { area = 0 } = {}) {
    quitarMascota(dato.id);
    const m = crearMascota(dato.tipo);
    m.raiz.traverse((o) => { o.userData.mascota = dato.id; });
    const libres = casillasLibres(existe(area) ? area : 0);
    m.raiz.position.copy(centroDe(azar(libres.length ? libres : [{ p: 0, x: 3, z: 3 }])));
    m.raiz.rotation.y = Math.random() * Math.PI * 2;
    escena.add(m.raiz);
    const q = { id: dato.id, tipo: dato.tipo, nombre: dato.nombre, m, estado: 'pensando', espera: 0.5 + Math.random() * 2, puntos: null, desde: null, vel: 0, corre: false, hasta: 0 };
    mascotas.push(q);
    if (salida) m.raiz.visible = false;
    return q;
  }
  function quitarMascota(id) {
    const i = mascotas.findIndex((q) => q.id === id);
    if (i < 0) return;
    escena.remove(mascotas[i].m.raiz);
    mascotas[i].m.destruir();
    mascotas.splice(i, 1);
  }
  // ¿Está en camino entre pisos o en la escalera? (no se interrumpe)
  const enTransito = (q) => { const y = q.m.raiz.position.y; return y > 0.05 && Math.abs(y - ALTO_PISO) > 0.05; };
  function caminarMascota(q, destino, alLlegar, { corre = false } = {}) {
    const pos = q.m.raiz.position;
    let desde = casillaDe(pos);
    if (!libre(desde.p, desde.x, desde.z)) {
      const cerca = casillasLibres(desde.p).sort((a, b) => Math.hypot(a.x - desde.x, a.z - desde.z) - Math.hypot(b.x - desde.x, b.z - desde.z));
      if (!cerca.length) return false;
      desde = cerca[0];
    }
    const camino = desde.p === destino.p && desde.x === destino.x && desde.z === destino.z ? [destino] : buscarCamino(desde, destino);
    if (!camino) return false;
    q.puntos = camino.length === 1 ? [{ ...centroDe(destino), p: destino.p }] : puntosDel(camino, pos);
    q.desde = { x: pos.x, y: pos.y, z: pos.z };
    q.alLlegar = alLlegar;
    q.estado = 'caminando';
    q.corre = corre;
    q.m.ponerEstado('quieto');
    return true;
  }
  function mirarMascotaA(q, punto) {
    const v = punto.clone().sub(q.m.raiz.position);
    if (v.x * v.x + v.z * v.z > 1e-6) q.meta = Math.atan2(v.x, v.z);
  }
  function hacerMascota(q, estado, seg, emoji = null) {
    q.estado = 'haciendo';
    q.hasta = seg;
    q.m.ponerEstado(estado);
    if (emoji) q.m.decir(emoji, 2.4);
  }
  function avanzarMascota(q, dt) {
    const pos = q.m.raiz.position;
    const meta = q.puntos && q.puntos[0];
    if (!meta) {
      q.estado = 'pensando';
      q.espera = 0.4 + Math.random() * 1.2;
      q.vel = 0;
      q.corre = false;
      const listo = q.alLlegar;
      q.alLlegar = null;
      if (listo) listo();
      q.m.animar(dt);
      return;
    }
    if (meta.teleport) { pos.set(meta.x, meta.y, meta.z); q.desde = meta; q.puntos.shift(); abrirPuertas(); q.m.animar(dt); return; }
    const escalon = meta.escalera && q.desde && q.desde.escalera;
    const dx = meta.x - pos.x;
    const dz = meta.z - pos.z;
    const dist = Math.hypot(dx, dz);
    const final = q.puntos.length === 1;
    const sig = q.puntos[1];
    if (!final && !meta.escalera && !meta.fijo && sig && !sig.escalera && !sig.fijo && dist < 0.25) { q.desde = meta; q.puntos.shift(); avanzarMascota(q, dt); return; }
    let rapidez = (q.corre ? 2.5 : 1.15) * (escalon ? 0.8 : 1);
    if (final) rapidez *= Math.min(1, 0.3 + dist * 2);
    q.vel = suave(q.vel, rapidez, 7, dt);
    const paso = Math.min(dist, q.vel * dt);
    const ux = dist > 1e-5 ? dx / dist : 0;
    const uz = dist > 1e-5 ? dz / dist : 0;
    pos.x += ux * paso;
    pos.z += uz * paso;
    if (escalon) {
      const total = Math.abs(meta.z - q.desde.z) || 1;
      pos.y = q.desde.y + (meta.y - q.desde.y) * Math.min(1, Math.abs(pos.z - q.desde.z) / total);
    } else pos.y = meta.y;
    if (paso > 1e-4) q.meta = Math.atan2(ux, uz);
    if (Math.hypot(meta.x - pos.x, meta.z - pos.z) < (final ? 0.03 : 0.12)) {
      if (final || meta.escalera || meta.fijo) { pos.x = meta.x; pos.z = meta.z; pos.y = meta.y; }
      q.desde = meta;
      q.puntos.shift();
    }
    q.m.animar(dt, { avance: paso });
  }
  const vecinosLibres = (c) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(([dx, dz]) => ({ p: c.p, x: c.x + dx, z: c.z + dz })).filter((n) => libre(n.p, n.x, n.z));
  function decidirMascota(q) {
    const aqui = casillaDe(q.m.raiz.position);
    const noche = horaCR() >= 22 || horaCR() < 6;
    const r = Math.random();
    const puestos = [...objetos.values()].filter((e) => e.obj.grupo.parent);
    // a dormir (de noche casi siempre; junto a su casita si hay)
    if (r < (noche ? 0.55 : 0.1)) {
      const casita = puestos.find((e) => e.obj.casita);
      const lugar = casita && casillaParaUsar(casita.dato);
      const dormir = () => hacerMascota(q, 'dormido', noche ? entre([25, 50]) : entre([10, 20]), '💤');
      if (lugar && caminarMascota(q, lugar, () => { mirarMascotaA(q, casita.obj.grupo.position); dormir(); })) return;
      dormir();
      return;
    }
    // a comer al platito
    const plato = puestos.find((e) => e.obj.platito);
    if (plato && r < 0.2) {
      const [x, z] = casillasDe(plato.dato)[0];
      if (caminarMascota(q, { p: pisoDe(plato.dato), x, z }, () => hacerMascota(q, 'comiendo', 4.5, '😋'))) return;
    }
    // seguir a alguien y sentarse a su lado
    if (r < 0.5 && personajes.length) {
      const p = azar(personajes);
      const al = vecinosLibres(casillaDe(p.muneco.raiz.position));
      if (al.length && caminarMascota(q, azar(al), () => { mirarMascotaA(q, p.muneco.raiz.position); hacerMascota(q, 'sentado', entre([4, 9]), Math.random() < 0.35 ? azar(['❤️', '💕', '✨']) : null); })) return;
    }
    // sentarse un ratito ahí
    if (r < 0.62) { hacerMascota(q, 'sentado', entre([3, 7])); return; }
    // pasear (el perrito a veces corretea), a veces a otra área
    const corre = q.tipo === 'pomerania' && r < 0.74;
    let area = aqui.p;
    const r2 = Math.random();
    if (hayPatio && r2 < 0.2) area = aqui.p === PATIO ? 0 : PATIO;
    else if (pisos >= 2 && aqui.p < PATIO && r2 < 0.32) area = 1 - aqui.p;
    const libres = casillasLibres(area);
    if (libres.length && caminarMascota(q, azar(libres), null, { corre })) return;
    q.espera = 2;
  }
  function pensarMascota(q, dt) {
    // gira suavecito hacia donde va o mira
    if (q.meta != null) q.m.raiz.rotation.y += difAngulo(q.m.raiz.rotation.y, q.meta) * Math.min(1, dt * 10);
    if (q.estado === 'caminando') { avanzarMascota(q, dt); return; }
    if (q.estado === 'haciendo') {
      q.hasta -= dt;
      if (q.hasta <= 0) { q.m.ponerEstado('quieto'); q.estado = 'pensando'; q.espera = 0.6 + Math.random() * 1.5; const f = q.alTerminar; q.alTerminar = null; if (f) f(); }
      q.m.animar(dt);
      return;
    }
    q.espera -= dt;
    if (q.espera <= 0) decidirMascota(q);
    q.m.animar(dt);
  }
  // Un personaje va a mimar a una mascota: la acaricia, le da un premio o juega con ella.
  function mimar(p, q, tipo, { mandado = false } = {}) {
    if (enTransito(q) || ocupado(p)) return false;
    const c = casillaDe(q.m.raiz.position);
    const desde = casillaDe(p.muneco.raiz.position);
    const al = vecinosLibres(c).sort((a, b) => Math.hypot(a.x - desde.x, a.z - desde.z) - Math.hypot(b.x - desde.x, b.z - desde.z));
    if (!al.length) return false;
    // la mascota se queda esperando (y se despierta si dormía)
    if (q.estado === 'caminando') { q.puntos = []; q.alLlegar = null; }
    hacerMascota(q, 'sentado', 12, mandado && q.m.estado === 'dormido' ? '✨' : null);
    const gatito = q.tipo === 'siames';
    return caminarA(p, al[0], () => {
      const pq = q.m.raiz.position.clone();
      mirarA(p, pq);
      mirarMascotaA(q, p.muneco.raiz.position);
      const listo = () => { p.muneco.ponerPose('quieto'); p.estado = 'pensando'; p.espera = 2 + Math.random() * 2; };
      if (tipo === 'jugar') {
        p.muneco.hacerGesto('aplaudir');
        p.muneco.decir(gatito ? '🧶' : '🎾', 2);
        q.m.feliz(4);
        // corretea un poquito y vuelve contenta
        const vuelta = vecinosLibres(c).concat(casillasLibres(c.p).filter((n) => Math.hypot(n.x - c.x, n.z - c.z) < 3));
        const ida = vuelta.length ? azar(vuelta) : null;
        const volver = () => caminarMascota(q, c, () => { q.m.saltar(0.26); q.m.decir('💕', 2); corazones(pq.clone().add(new THREE.Vector3(0, 0.8, 0)), 4, ['💕', '✨']); hacerMascota(q, 'sentado', 3); });
        if (!ida || !caminarMascota(q, ida, volver, { corre: true })) { q.m.saltar(0.28); hacerMascota(q, 'sentado', 3, '💕'); }
        setTimeout(listo, 1800);
        return;
      }
      if (tipo === 'premio') {
        p.muneco.ponerPose('ofrecer');
        p.muneco.decir(gatito ? '🐟' : '🦴', 2);
        setTimeout(() => { p.muneco.ponerPose('acariciar'); hacerMascota(q, 'comiendo', 3.2, '😋'); q.alTerminar = () => { q.m.saltar(0.24); q.m.decir('💕', 1.8); }; }, 800);
      } else {
        p.muneco.ponerPose('acariciar'); // se agacha a acariciarla
        p.muneco.decir(azar(['🥰', '💕', '😊']), 2);
        setTimeout(() => { q.m.saltar(0.14); q.m.feliz(3); q.m.decir('❤️', 2); corazones(pq.clone().add(new THREE.Vector3(0, 0.8, 0)), 5, ['💕', '❤️', '✨']); hacerMascota(q, 'sentado', 4); }, 600);
      }
      setTimeout(listo, 2600);
    });
  }

  // ================================================================ la hora (día, tarde, noche)
  let ultimaHora = -1e9;
  const colorDia = { cielo: new THREE.Color(0xfff6ea), suelo: new THREE.Color(0xcfc6f3), sol: new THREE.Color(0xfff0dc) };
  const colorTarde = { cielo: new THREE.Color(0xffe2cf), suelo: new THREE.Color(0xd9b8e0), sol: new THREE.Color(0xffb98a) };
  // de noche: afuera, luz de luna (azulita); adentro, las lámparas prendidas (calentito)
  const colorNoche = { cielo: new THREE.Color(0xaab2ff), suelo: new THREE.Color(0x5b5a9a), sol: new THREE.Color(0xc6d0ff) };
  const colorNocheAdentro = { cielo: new THREE.Color(0xffe3c8), suelo: new THREE.Color(0xb3a0d2), sol: new THREE.Color(0xffd6a6) };
  let nocheK = 0;
  function ponerHora() {
    ultimaHora = t0;
    if (salida) return;
    const ahora = new Date();
    const h = horaCR() + ahora.getMinutes() / 60;
    // 0 de día, 1 de noche (amanece de 5 a 7; atardece de 17:30 a 19)
    nocheK = h >= 7 && h < 17.5 ? 0 : h >= 19 || h < 5 ? 1 : h >= 17.5 ? (h - 17.5) / 1.5 : 1 - (h - 5) / 2;
    const tarde = h >= 16.5 && h < 19.5 ? 1 - Math.abs(h - 18) / 1.5 : 0;
    const base = { cielo: colorDia.cielo.clone().lerp(colorTarde.cielo, tarde), suelo: colorDia.suelo.clone().lerp(colorTarde.suelo, tarde), sol: colorDia.sol.clone().lerp(colorTarde.sol, tarde) };
    const afuera = activo === PATIO;
    const n = afuera ? colorNoche : colorNocheAdentro;
    cieloLuz.color.copy(base.cielo.lerp(n.cielo, nocheK));
    cieloLuz.groundColor.copy(base.suelo.lerp(n.suelo, nocheK));
    sol.color.copy(base.sol.lerp(n.sol, nocheK));
    cieloLuz.intensity = 1.35 - (afuera ? 0.45 : 0.2) * nocheK;
    sol.intensity = 1.7 - (afuera ? 0.95 : 0.55) * nocheK;
    ponerNoche(nocheK);
    contenedor.dataset.hora = nocheK > 0.6 ? 'noche' : tarde > 0.3 ? 'tarde' : h >= 5 && h < 7.5 ? 'amanecer' : 'dia';
  }

  // ---- los bichitos del patio: luciérnagas de noche, mariposas de día
  const bichos = (() => {
    const grupo = new THREE.Group();
    const n = 16;
    const pos = new Float32Array(n * 3);
    const semillas = Array.from({ length: n }, () => [Math.random() * lado, 0.4 + Math.random() * 1.6, Math.random() * lado, Math.random() * 10]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const luces = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfff3a0, size: 7, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    luces.frustumCulled = false;
    grupo.add(luces);
    const mariposas = [0xffb3c7, 0xcbb8ff, 0xffd86b].map((color, i) => {
      const b = new THREE.Group();
      const ala = new THREE.CircleGeometry(0.11, 10);
      for (const s of [-1, 1]) {
        const pivote = new THREE.Group();
        const m = new THREE.Mesh(ala, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
        m.position.x = s * 0.1;
        m.scale.set(1, 0.75, 1);
        pivote.add(m);
        b.add(pivote);
      }
      b.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.1, 2, 6), new THREE.MeshBasicMaterial({ color: 0x3a2745 })).rotateX(Math.PI / 2));
      b.userData.fase = i * 2.1;
      grupo.add(b);
      return b;
    });
    return { grupo, luces, pos, semillas, mariposas };
  })();
  function moverBichos() {
    const { luces, pos, semillas, mariposas } = bichos;
    luces.material.opacity = nocheK * (0.75 + Math.sin(t0 * 2) * 0.2);
    if (nocheK > 0.05) {
      semillas.forEach(([x, y, z, f], i) => {
        pos[i * 3] = x + Math.sin(t0 * 0.5 + f) * 0.8;
        pos[i * 3 + 1] = y + Math.sin(t0 * 0.9 + f * 2) * 0.35;
        pos[i * 3 + 2] = z + Math.cos(t0 * 0.4 + f) * 0.8;
      });
      luces.geometry.attributes.position.needsUpdate = true;
    }
    mariposas.forEach((b) => {
      b.visible = nocheK < 0.5;
      if (!b.visible) return;
      const f = b.userData.fase;
      const a = t0 * 0.35 + f;
      b.position.set(lado / 2 + Math.sin(a) * 2.8, 1.1 + Math.sin(t0 * 1.3 + f) * 0.35, lado / 2 + Math.sin(a * 2) * 2.2);
      b.rotation.y = Math.atan2(Math.cos(a) * 2.8, Math.cos(a * 2) * 4.4);
      const aleteo = Math.sin(t0 * 16 + f) * 0.9;
      b.children[0].rotation.y = aleteo;
      b.children[1].rotation.y = -aleteo;
    });
  }
  const animCuarto = { get puerta() { return cuarto && cuarto.puerta; } };

  // ================================================================ el bucle
  const reloj = new THREE.Timer();
  let t0 = 0;
  let corriendo = true;
  let alCuadro = null;
  function cuadro(ahora) {
    if (!corriendo) return;
    reloj.update(ahora);
    const dt = Math.min(0.05, reloj.getDelta());
    t0 += dt;
    avanzarViaje(dt);
    if (zoomDepurar && vista) {
      const p = personaje(zoomDepurar.id);
      if (p) aplicarVista({ centro: p.muneco.raiz.position.clone().add(new THREE.Vector3(0, 0.95, 0)), cx: 0, cy: 0, ancho: vista.ancho / zoomDepurar.k, alto: vista.alto / zoomDepurar.k });
    }
    if (salida) {
      for (const p of personajes) moverEnSalida(p, dt);
      salida.lugar.animar(t0, dt);
    } else {
      for (const p of personajes) {
        pensar(p, dt);
        // solo se ven los que están en lo que se está mirando
        p.muneco.raiz.visible = areaVisible(casillaDe(p.muneco.raiz.position).p);
      }
      for (const q of mascotas) {
        pensarMascota(q, dt);
        q.m.raiz.visible = areaVisible(casillaDe(q.m.raiz.position).p);
      }
      if (t0 - ultimaHora > 60) ponerHora();
      if (patio && patio.grupo.visible) { animarMueble(patio, t0); moverBichos(dt); }
      if (cuarto && cuarto.puerta) animarMueble(animCuarto, t0);
    }
    for (const e of objetos.values()) {
      if (!e.obj.grupo.parent || !e.obj.grupo.parent.visible) continue;
      if (e.obj.perritoNube && e.obj.volarDesde == null && Math.random() < dt / 45) e.obj.volarDesde = t0;
      animarMueble(e.obj, t0);
    }
    if (seleccionado != null && objetos.get(seleccionado)) objetos.get(seleccionado).obj.grupo.scale.setScalar(1.03 + Math.sin(t0 * 6) * 0.015);
    // Si los dos dibujaron hoy, de vez en cuando les salen corazoncitos.
    if (!salida && personajes.length === 2 && personajes.every((p) => p.animo.dibujo) && Math.random() < dt / 25) {
      const p = azar(personajes);
      if (p.muneco.raiz.visible) corazones(p.muneco.raiz.position.clone().add(new THREE.Vector3(0, 2, 0)), 3, ['✨', '💛']);
    }
    moverParticulas(dt);
    // el 2º piso llegando (o yéndose): los de arriba van con él
    const arriba = alzado ? [...personajes.map((p) => p.muneco.raiz), ...mascotas.map((q) => q.m.raiz)].filter((r) => pisoDePos(r.position) === 1) : [];
    for (const r of arriba) r.position.y += alzado;
    renderer.render(escena, camara);
    for (const r of arriba) r.position.y -= alzado;
    if (alCuadro) alCuadro();
  }
  renderer.setAnimationLoop(cuadro);
  const alOcultar = () => { renderer.setAnimationLoop(document.hidden ? null : cuadro); };
  document.addEventListener('visibilitychange', alOcultar);
  ponerHora();
  ajustar();

  // ================================================================ fotitos (tienda)
  const fotos = new Map();
  function foto(tipo) {
    if (fotos.has(tipo)) return fotos.get(tipo);
    const lado2 = 160;
    const destino = new THREE.WebGLRenderTarget(lado2, lado2, { samples: 4 });
    destino.texture.colorSpace = THREE.SRGBColorSpace;
    const mini = new THREE.Scene();
    mini.add(new THREE.HemisphereLight(0xfff6ea, 0xcfc6f3, 1.5));
    const luz = new THREE.DirectionalLight(0xfff0dc, 1.6);
    luz.position.set(4, 8, 6);
    mini.add(luz);
    // (las mascotas: 'mascota:siames', 'mascota:pomerania')
    const grupo = tipo.startsWith('mascota:') ? crearMascota(tipo.slice(8)).raiz : construir(tipo, 7).grupo;
    const esPared = tipos.get(tipo)?.cat === 'pared';
    mini.add(grupo);
    const caja = new THREE.Box3().setFromObject(grupo);
    const c = caja.getCenter(new THREE.Vector3());
    const tam = caja.getSize(new THREE.Vector3()).length() * 0.58;
    const cam = new THREE.OrthographicCamera(-tam, tam, tam, -tam, 0.1, 100);
    const d = esPared ? new THREE.Vector3(0.5, 0.35, 1).normalize() : dir;
    cam.position.copy(c).addScaledVector(d, 20);
    cam.lookAt(c);
    ajustarContorno(lado2, lado2, 1);
    renderer.setRenderTarget(destino);
    renderer.clear();
    renderer.render(mini, cam);
    const pixeles = new Uint8Array(lado2 * lado2 * 4);
    renderer.readRenderTargetPixels(destino, 0, 0, lado2, lado2, pixeles);
    renderer.setRenderTarget(null);
    ajustar();
    destino.dispose();
    const lienzo = document.createElement('canvas');
    lienzo.width = lado2;
    lienzo.height = lado2;
    const x = lienzo.getContext('2d');
    const im = x.createImageData(lado2, lado2);
    for (let y = 0; y < lado2; y += 1) im.data.set(pixeles.subarray((lado2 - 1 - y) * lado2 * 4, (lado2 - y) * lado2 * 4), y * lado2 * 4);
    x.putImageData(im, 0, 0);
    const url = lienzo.toDataURL('image/png');
    fotos.set(tipo, url);
    return url;
  }

  const personaje = (id) => personajes.find((p) => p.id === id);

  // Para revisar cómo van (solo con ?depurar en la dirección).
  if (location.search.includes('depurar')) {
    window.casaDepurar = () => personajes.map((p) => ({
      id: p.id, estado: p.estado, pos: p.muneco.raiz.position.toArray().map((v) => Math.round(v * 100) / 100), puntos: p.puntos && p.puntos.length, pose: p.muneco.pose,
    }));
    window.casaLlamar = (id, casilla) => api.llamar(id, casilla);
    window.casaAccion = (id, tipo) => accion(id, tipo);
    window.casaEvento = () => eventoRomance(personajes[0], personajes[1]);
    window.casaPose = (id, pose) => { const p = personaje(id); if (p) { p.estado = 'usando'; p.usando = { hasta: 30, cada: 99 }; p.muneco.ponerPose(pose); } };
    window.casaGesto = (id, g) => personaje(id)?.muneco.hacerGesto(g);
    window.casaDonde = (id) => api.pantallaDePersonaje(id);
    window.casaMimar = (id, tipo) => mascotas[0] && api.mimarMascota(id, mascotas[0].id, tipo);
    window.casaQuietos = () => personajes.forEach((p) => { limpiarUso(p); p.estado = 'pensando'; p.espera = 999; });
    window.casaPoner = (id, x, z) => { const p = personaje(id); p.muneco.raiz.position.set(x + 0.5, 0, z + 0.5); p.muneco.deFrente(); };
    window.casaZoom = (id, k) => { zoomDepurar = id ? { id, k } : null; };
  }
  const api = {
    ponerCuarto,
    verPiso: verArea,
    verArea,
    get piso() { return activo; },
    get pisos() { return pisos; },
    get tienePatio() { return hayPatio; },
    get viajando() { return Boolean(viaje); },
    // ---- las mascotas
    ponerMascota,
    quitarMascota,
    nombrarMascota(id, nombre) { const q = mascotas.find((x) => x.id === id); if (q) q.nombre = nombre; },
    // tu personaje va a mimarla: 'acariciar' | 'premio' | 'jugar'
    mimarMascota(idPersonaje, idMascota, tipo) {
      const p = personaje(idPersonaje);
      const q = mascotas.find((x) => x.id === idMascota);
      if (!p || !q || salida) return false;
      const ir = () => { if (!mimar(p, q, tipo, { mandado: true })) p.muneco.decir('🤔', 1.4); };
      if (p.usando) soltar(p, { despues: ir }); else ir();
      return true;
    },
    tocarMascota(id) {
      const q = mascotas.find((x) => x.id === id);
      if (!q) return null;
      const dormia = q.m.estado === 'dormido';
      if (q.estado === 'haciendo' && dormia) { q.estado = 'pensando'; q.espera = 1.5; q.m.ponerEstado('quieto'); }
      q.m.saltar(0.18);
      q.m.decir(dormia ? '✨' : azar(['❤️', '💕', '✨']), 1.8);
      return { nombre: q.nombre, tipo: q.tipo, dormia };
    },
    // en qué área está alguien (para ir a verlo)
    areaDe(id) {
      const x = personaje(id) || mascotas.find((q) => q.id === id);
      const r = x && (x.muneco ? x.muneco.raiz : x.m.raiz);
      return r ? pisoDePos(r.position) : null;
    },
    ponerMueble,
    quitarMueble,
    moverMueble,
    mueble: (id) => objetos.get(id),
    ponerFotoEn(id, imagen) { const e = objetos.get(id); if (e) ponerFoto(e.obj, imagen); },
    ponerPersonaje,
    // Mi personaje camina hasta esa casilla y saluda.
    llamar(id, casilla) {
      const p = personaje(id);
      if (!p) return false;
      const ir = () => caminarA(p, casilla, () => { p.muneco.hacerGesto('saludar'); p.muneco.decir('👋', 1.6); p.espera = 4; });
      let ok = true;
      if (p.usando) soltar(p, { despues: () => { if (!ir()) p.muneco.decir('🤔', 1.4); } });
      else ok = ir();
      if (!ok) p.muneco.decir('🤔', 1.4);
      return ok;
    },
    // Mi personaje va a usar ese mueble (si se puede usar).
    mandarAUsar(id, muebleId) {
      const p = personaje(id);
      const e = objetos.get(muebleId);
      if (!p || !e || !e.obj.grupo.parent || !tipos.get(e.dato.tipo).uso) return false;
      if (!usablesPara(p).includes(e)) { p.muneco.decir('⏳', 1.4); return true; }
      const lugar = casillaParaUsar(e.dato);
      if (!lugar) return false;
      const ir = () => { if (!caminarA(p, lugar, () => usar(p, e, lugar))) p.muneco.decir('🤔', 1.4); };
      if (p.usando) soltar(p, { despues: ir }); else ir();
      return true;
    },
    // Mi personaje va a darle un abrazo al otro.
    irAbrazar(id, aQuien) {
      const p = personaje(id);
      const otro = personaje(aQuien);
      if (!p || !otro || p === otro) return false;
      const ir = () => {
        const c = casillaDe(otro.muneco.raiz.position);
        const al = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(([dx, dz]) => ({ p: c.p, x: c.x + dx, z: c.z + dz })).filter((n) => libre(n.p, n.x, n.z));
        const desde = casillaDe(p.muneco.raiz.position);
        al.sort((a, b) => Math.hypot(a.x - desde.x, a.z - desde.z) - Math.hypot(b.x - desde.x, b.z - desde.z));
        if (!al.length || !caminarA(p, al[0], () => { if (otro.usando && !otro.usando.abrazo) soltar(otro, { despues: () => abrazar(p, otro) }); else abrazar(p, otro); })) p.muneco.decir('🤔', 1.4);
      };
      if (p.usando) soltar(p, { despues: ir }); else ir();
      return true;
    },
    // ---- la vida en la casa
    accion,
    ponerDeseos,
    salir,
    volverACasa,
    get enSalida() { return Boolean(salida); },
    // Dónde está un personaje en la pantalla (para poner su menú encima).
    pantallaDePersonaje(id) {
      const p = personaje(id);
      if (!p) return null;
      const v = p.muneco.raiz.position.clone().add(new THREE.Vector3(0, 2.1, 0)).project(camara);
      return { x: ((v.x + 1) / 2) * contenedor.clientWidth, y: ((1 - v.y) / 2) * contenedor.clientHeight };
    },
    alEvento: (f) => { alEvento = f; },
    tocarPersonaje(id, texto) {
      const p = personaje(id);
      if (!p) return;
      if (!p.usando) p.muneco.saltar();
      p.muneco.decir(texto || '❤️', 2);
    },
    // ☁️ El perrito nube sale volando (devuelve true si ese mueble era el perrito).
    volarPerrito(id) {
      const e = objetos.get(id);
      if (!e || !e.obj.perritoNube) return false;
      if (e.obj.volarDesde == null) e.obj.volarDesde = t0;
      return true;
    },
    queHay,
    marcar,
    limpiarMarcas: () => marcas.clear(),
    verRejilla: (si) => { rejilla.visible = si; },
    seleccionar,
    pantallaDe,
    alCuadro: (f) => { alCuadro = f; },
    casillasDe,
    foto,
    fotoMascota: (tipo) => foto(`mascota:${tipo}`),
    lienzo: renderer.domElement,
    destruir() {
      corriendo = false;
      renderer.setAnimationLoop(null);
      document.removeEventListener('visibilitychange', alOcultar);
      observador.disconnect();
      for (const p of personajes) p.muneco.destruir();
      for (const q of mascotas) q.m.destruir();
      renderer.dispose();
      renderer.domElement.remove();
    },
    get ajustes() { return ajustesCuarto; },
  };
  return api;
}
