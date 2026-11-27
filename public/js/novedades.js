// Las novedades: un regalo 🎁 en 3D que aparece flotando. Se toca para abrirlo (se
// sacude, se le vuela la tapa, sale una lluvia de confeti) y adentro vienen las
// novedades en diapositivas lindas, una por una. Le sale una sola vez a quien diga
// config.novedades (el servidor recuerda que ya lo vio). Para una tanda nueva, cambia el
// `id` en config.js y la lista de abajo.
//
// Lo de la galaxia secreta solo se cuenta si ya la descubrió (`galaxia`), para no
// arruinar la sorpresa.

import { api } from './api.js';
import { h } from './ui.js';
import { caritaDe } from './comun.js';

// Cada diapositiva: un emoji grande (con emojitos que flotan alrededor), un título, un
// texto y un color de fondo.
function diapositivas({ autor, galaxia }) {
  return [
    { cara: true, titulo: '¡Hola amor! 💛', texto: 'Te traje un regalito: estuve actualizando la app. Pasa las hojitas para ver todo lo nuevo 👉', color: '#ffd9e6', mini: ['💌', '✨', '💗'] },
    { emoji: '🧸', titulo: 'Somos peluchitos 3D', texto: 'En la casita, nuestros personajes ahora son como peluchitos: tienen espalda de verdad, giran hacia donde caminan, se sientan con las piernitas estiradas… ¡y hasta hacen sombra!', color: '#fff0c4', mini: ['🦝', '🐱', '🏠'] },
    { emoji: '🍬', titulo: 'La app se vistió de nuevo', texto: 'Le cambié toda la carita: ahora es como de algodón de azúcar, con un cielo de colores que se mueve despacito y botones que rebotan.', color: '#e6dcff', mini: ['🌈', '☁️', '💫'] },
    { emoji: '🧊', titulo: 'Congelamiento del día', texto: 'Aparte de los comodines, ahora tienes uno al mes que congela un día: cuenta para la racha sin tener que dibujar. Para los días pesaditos 💛', color: '#dcf2ff', mini: ['❄️', '🎟️', '🔥'] },
    galaxia && { emoji: '🌱', titulo: 'Una plantita entre las estrellas', texto: 'En tu rincón de las estrellas hay un planeta nuevo: una plantita de los dos. Riéguenla cada día, cuélguenle hojitas con mensajes… y si la riegan juntos, ¡le sale una flor! 🌸', color: '#d9f6e4', mini: ['💧', '🌸', '🌿'] },
    galaxia && { emoji: '⏳', titulo: 'Momentos', texto: 'Y un relojito chiquito: ahí me puedes dejar una foto o una nota de voz que dura 24 horas. Tu momento de ahora ✨', color: '#ffe6d4', mini: ['📷', '🎙️', '🕰️'] },
    { emoji: '💝', final: true, titulo: 'Eso es todo (por ahora)', texto: `Lo hice todo pensando en ti. Con todo mi cariño, ${autor.nombre} 💛`, color: '#ffd9e6', mini: ['💖', '✨', '🥰'] },
  ].filter(Boolean);
}

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esperar = (ms) => new Promise((ok) => { setTimeout(ok, ms); });

// ------------------------------------------------------------------ el regalo en 3D
// Devuelve { abrir() (promesa), destruir() } o null si no hay WebGL.
async function regalo3D(contenedor) {
  let THREE;
  try { THREE = await import('../vendor/three.js'); } catch { return null; }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch { return null; }
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'regalo-lienzo';
  contenedor.append(renderer.domElement);
  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camara.position.set(0, 1.4, 6.2);
  camara.lookAt(0, 0.35, 0);
  escena.add(new THREE.HemisphereLight(0xfff6fb, 0xc9b6ff, 1.6));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.position.set(3, 5, 4);
  escena.add(sol);

  const tonos = new THREE.DataTexture(new Uint8Array([120, 200, 255]), 3, 1, THREE.RedFormat);
  tonos.minFilter = THREE.NearestFilter;
  tonos.magFilter = THREE.NearestFilter;
  tonos.needsUpdate = true;
  const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: tonos });

  // una cajita de esquinas redondas
  const caja = (w, h, d, r) => {
    const forma = new THREE.Shape();
    forma.moveTo(-w / 2 + r, -h / 2);
    forma.lineTo(w / 2 - r, -h / 2);
    forma.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    forma.lineTo(w / 2, h / 2 - r);
    forma.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    forma.lineTo(-w / 2 + r, h / 2);
    forma.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    forma.lineTo(-w / 2, -h / 2 + r);
    forma.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const g = new THREE.ExtrudeGeometry(forma, { depth: d - r * 2, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.9, bevelSegments: 4, curveSegments: 6 });
    g.center();
    return g;
  };

  const todo = new THREE.Group();
  escena.add(todo);
  const cuerpo = new THREE.Group();
  todo.add(cuerpo);
  const rosa = toon('#ff8fb1');
  const cinta = toon('#ffd36b');
  cuerpo.add(new THREE.Mesh(caja(1.6, 1.25, 1.6, 0.12), rosa));
  // lunares blancos
  const lunar = toon('#ffffff');
  const lunarGeo = new THREE.CircleGeometry(0.09, 20);
  for (let i = 0; i < 14; i += 1) {
    const cara = i % 2;
    const l = new THREE.Mesh(lunarGeo, lunar);
    const x = ((i * 0.37) % 1) * 1.1 - 0.55;
    const y = ((i * 0.61) % 1) * 0.9 - 0.45;
    if (Math.abs(x) < 0.2 || Math.abs(y) < 0.12) continue;
    if (cara) { l.position.set(x, y, 0.801); } else { l.position.set(0.801, y, x); l.rotation.y = Math.PI / 2; }
    cuerpo.add(l);
  }
  const vertical = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.27, 1.62), cinta);
  const horizontal = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.27, 0.28), cinta);
  cuerpo.add(vertical, horizontal);

  const tapa = new THREE.Group();
  tapa.position.y = 0.72;
  todo.add(tapa);
  tapa.add(new THREE.Mesh(caja(1.78, 0.34, 1.78, 0.1), toon('#ff6f99')));
  tapa.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.36, 1.8), cinta), new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.36, 0.3), cinta));
  // el moño: dos lazos y un nudito
  for (const lado of [-1, 1]) {
    const lazo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.085, 12, 28), cinta);
    lazo.scale.set(1.25, 0.8, 1);
    lazo.position.set(lado * 0.3, 0.42, 0);
    lazo.rotation.set(0, 0, lado * 0.42);
    tapa.add(lazo);
    const cola = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.06), cinta);
    cola.position.set(lado * 0.16, 0.12, 0.2);
    cola.rotation.z = lado * 0.5;
    tapa.add(cola);
  }
  const nudo = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), cinta);
  nudo.position.y = 0.36;
  tapa.add(nudo);

  // chispitas alrededor
  const chispas = new THREE.Group();
  todo.add(chispas);
  const colores = ['#ffffff', '#ffd36b', '#ffb3d1', '#b9e4ff', '#d6c4ff'];
  for (let i = 0; i < 26; i += 1) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.035 + (i % 3) * 0.015, 0), new THREE.MeshBasicMaterial({ color: colores[i % colores.length] }));
    const a = (i / 26) * Math.PI * 2;
    s.userData = { a, r: 1.4 + (i % 4) * 0.25, y: ((i * 0.43) % 1) * 1.8 - 0.5, v: 0.25 + (i % 5) * 0.06 };
    chispas.add(s);
  }
  // la luz que sale cuando se abre
  const luz = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.2, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  luz.position.y = 2.1;
  luz.rotation.x = Math.PI;
  todo.add(luz);

  const ajustar = () => {
    const w = contenedor.clientWidth || 1;
    const hh = contenedor.clientHeight || 1;
    renderer.setSize(w, hh, false);
    camara.aspect = w / hh;
    camara.updateProjectionMatrix();
  };
  const observador = new ResizeObserver(ajustar);
  observador.observe(contenedor);
  ajustar();

  let t = 0;
  let antes = performance.now();
  let sacude = 0;
  let abriendo = null; // { t } desde que empezó a abrirse
  function cuadro(ahora) {
    const dt = Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;
    t += dt;
    const flota = Math.sin(t * 1.6) * 0.08;
    todo.position.y = flota;
    todo.rotation.y = Math.sin(t * 0.6) * 0.5 + 0.6;
    if (sacude > 0) {
      sacude = Math.max(0, sacude - dt * 2.4);
      todo.rotation.z = Math.sin(t * 38) * 0.12 * sacude;
      const k = 1 + Math.sin(sacude * Math.PI) * 0.08;
      todo.scale.set(k, 2 - k, k);
    } else if (!abriendo) {
      todo.rotation.z = Math.sin(t * 1.1) * 0.04;
      todo.scale.setScalar(1);
    }
    if (abriendo) {
      abriendo.t += dt;
      const k = Math.min(1, abriendo.t / 1.1);
      const e = 1 - (1 - k) ** 3;
      tapa.position.y = 0.72 + e * 3.2;
      tapa.position.x = e * 0.8;
      tapa.rotation.z = -e * 2.4;
      tapa.rotation.x = e * 0.8;
      luz.material.opacity = Math.sin(Math.min(1, abriendo.t / 1.6) * Math.PI) * 0.55;
      luz.scale.set(1 + e * 0.6, 1, 1 + e * 0.6);
      todo.scale.setScalar(1 + e * 0.08);
    }
    for (const s of chispas.children) {
      const u = s.userData;
      const a = u.a + t * u.v;
      const r = u.r + (abriendo ? abriendo.t * 2.2 : 0);
      s.position.set(Math.cos(a) * r, u.y + Math.sin(t * 2 + u.a * 3) * 0.12 + (abriendo ? abriendo.t * 1.5 : 0), Math.sin(a) * r);
      s.rotation.y += dt * 3;
    }
    renderer.render(escena, camara);
  }
  renderer.setAnimationLoop(cuadro);

  return {
    sacudir() { sacude = 1; },
    async abrir() { abriendo = { t: 0 }; await esperar(quieto() ? 100 : 1100); },
    destruir() {
      renderer.setAnimationLoop(null);
      observador.disconnect();
      escena.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      tonos.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

// ------------------------------------------------------------------ las diapositivas
function armarDiapos(capa, { autor, galaxia, alTerminar }) {
  const lista = diapositivas({ autor, galaxia });
  let i = 0;
  const tarjeta = h('div', { class: 'diapo' });
  const puntos = h('div', { class: 'diapo-puntos', 'aria-hidden': 'true' }, lista.map(() => h('span')));
  const anterior = h('button', { type: 'button', class: 'diapo-flecha', 'aria-label': 'Anterior', onclick: () => ir(i - 1) }, '‹');
  const siguiente = h('button', { type: 'button', class: 'boton fresa diapo-siguiente', onclick: () => (i === lista.length - 1 ? alTerminar() : ir(i + 1)) });
  const caja = h('div', { class: 'diapos', role: 'region', 'aria-roledescription': 'carrusel', 'aria-label': 'Lo nuevo' },
    tarjeta, h('div', { class: 'diapo-pie' }, anterior, puntos, siguiente));
  capa.append(caja);

  function contenido(d) {
    const arte = d.cara
      ? h('div', { class: 'diapo-arte' }, caritaDe(autor, 'grande'))
      : h('div', { class: 'diapo-arte' }, h('span', { class: 'diapo-emoji' }, d.emoji));
    (d.mini || []).forEach((m, k) => arte.append(h('span', { class: `diapo-mini m${k}`, 'aria-hidden': 'true' }, m)));
    return [
      arte,
      h('p', { class: 'diapo-numero' }, `${i + 1} de ${lista.length}`),
      h('h2', { class: 'diapo-titulo' }, d.titulo),
      h('p', { class: 'diapo-texto' }, d.texto),
    ];
  }
  function pintar(direccion = 0) {
    const d = lista[i];
    caja.style.setProperty('--fondo', d.color);
    tarjeta.replaceChildren(...contenido(d));
    tarjeta.classList.remove('entra-der', 'entra-izq');
    void tarjeta.offsetWidth;
    if (direccion) tarjeta.classList.add(direccion > 0 ? 'entra-der' : 'entra-izq');
    [...puntos.children].forEach((p, k) => p.classList.toggle('activo', k === i));
    anterior.disabled = i === 0;
    siguiente.textContent = i === lista.length - 1 ? '¡Vamos a verlas! ✨' : 'Siguiente ›';
  }
  async function ir(n) {
    if (n < 0 || n >= lista.length || n === i) return;
    const dir = n > i ? 1 : -1;
    if (!quieto()) {
      await tarjeta.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-dir * 60}px) rotate(${-dir * 6}deg) scale(.9)`, opacity: 0 }], { duration: 220, easing: 'ease-in' }).finished.catch(() => {});
    }
    i = n;
    pintar(dir);
  }
  // deslizar con el dedo
  let x0 = null;
  caja.addEventListener('pointerdown', (e) => { x0 = { x: e.clientX, y: e.clientY }; });
  caja.addEventListener('pointerup', (e) => {
    if (!x0) return;
    const dx = e.clientX - x0.x;
    const dy = e.clientY - x0.y;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) ir(i + (dx < 0 ? 1 : -1));
  });
  const alTeclado = (e) => { if (e.key === 'ArrowRight') ir(i + 1); if (e.key === 'ArrowLeft') ir(i - 1); };
  document.addEventListener('keydown', alTeclado);
  pintar(1);
  setTimeout(() => siguiente.focus({ preventScroll: true }), 300);
  return () => document.removeEventListener('keydown', alTeclado);
}

// ================================================================== mostrar
export async function mostrarNovedades(sesion, { de, galaxia = false } = {}) {
  const autor = de === sesion.yo.id ? sesion.yo : sesion.pareja;
  const escenario = h('div', { class: 'regalo-escenario' });
  const invitacion = h('div', { class: 'regalo-invita' },
    h('p', { class: 'regalo-de' }, `De ${autor.nombre}, para ti 💌`),
    h('p', { class: 'regalo-titulo' }, '¡Tienes un regalo!'),
    h('p', { class: 'regalo-pista' }, 'Tócalo para abrirlo'));
  const saltar = h('button', { type: 'button', class: 'regalo-saltar' }, 'Ahora no');
  const capa = h('div', { class: 'regalo', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Un regalo con las novedades' }, escenario, invitacion, saltar);
  document.body.append(capa);
  requestAnimationFrame(() => capa.classList.add('visible'));

  let cerrado = false;
  let soltarDiapos = null;
  const cerrar = () => {
    if (cerrado) return;
    cerrado = true;
    api.novedadesVistas().catch(() => {});
    if (soltarDiapos) soltarDiapos();
    capa.classList.add('se-va');
    setTimeout(() => { if (r3) r3.destruir(); capa.remove(); }, 450);
  };
  saltar.addEventListener('click', cerrar);

  let r3 = null;
  try { r3 = await regalo3D(escenario); } catch (e) { console.warn('regalo sin 3D', e); escenario.replaceChildren(); }
  if (!r3) escenario.append(h('div', { class: 'regalo-plano', 'aria-hidden': 'true' }, '🎁'));
  let toques = 0;
  let abierto = false;
  const tocar = async () => {
    if (abierto || cerrado) return;
    toques += 1;
    if (navigator.vibrate) navigator.vibrate(15);
    if (toques < 2 && !quieto()) {
      if (r3) r3.sacudir(); else escenario.classList.add('sacude');
      invitacion.querySelector('.regalo-pista').textContent = '¡Otra vez! 🎀';
      setTimeout(() => escenario.classList.remove('sacude'), 500);
      return;
    }
    abierto = true;
    invitacion.classList.add('fuera');
    saltar.hidden = true;
    if (r3) await r3.abrir(); else escenario.classList.add('abierto');
    try {
      const [{ confeti }, { confetiSeguro }] = await Promise.all([import('../vendor/confeti.js'), import('./galaxia/grieta.js')]);
      const { disparar, quitar } = confetiSeguro(confeti, 95);
      disparar({ particleCount: 120, spread: 95, startVelocity: 42, origin: { y: 0.45 }, colors: ['#ff8fb1', '#ffd36b', '#b9e4ff', '#d6c4ff', '#9be3b4'], scalar: 1.1 }).then(quitar, quitar);
    } catch { /* sin confeti */ }
    escenario.classList.add('chiquito');
    soltarDiapos = armarDiapos(capa, { autor, galaxia, alTerminar: cerrar });
  };
  escenario.addEventListener('click', tocar);
  invitacion.addEventListener('click', tocar);
}
