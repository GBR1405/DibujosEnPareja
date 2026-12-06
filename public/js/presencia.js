// Modo en línea 💚: saber si tu pareja está en la app (o dibujando) y jugar un ratito
// mientras los dos están conectados.
//
//   - Avisitos (arriba): "Eli entró a la app", "Eli está dibujando ✏️", "Eli salió 🌙".
//   - Si los dos están en línea aparece una pestañita a la derecha. Al tocarla sale un
//     panel para mandarle una reacción (sale grandota arriba en su pantalla), un mensajito
//     que pasa y se va (no se guarda en ningún lado) o una fotito chiquita (una cada 3 min).
//   - Por si algo pasó muy rápido (escribe rapidito, o la fotito se fue antes de verla): en
//     el panel salen "Lo último que te mandó", las 2 últimas cosas que llegaron (si llega una
//     nueva, se borra la más vieja). Solo en la memoria de este aparato y por un ratito
//     (15 min): al cerrar la app se olvidan. La pestañita muestra cuántas hay sin ver, y se
//     queda aunque tu pareja ya se haya ido, mientras haya algo para ver.
//
// Para no gastar peticiones: la app "late" (POST /api/presencia) cada 45 s si estás sola,
// cada 20 s si tu pareja también está, cada 5 s solo mientras el panel está abierto o
// acaban de mandarse algo; nada mientras la app está escondida (y al esconderse avisa
// que se fue, con sendBeacon). En cada latido llega lo que te mandaron.

import { api } from './api.js';
import { h } from './ui.js';
import { caritaDe } from './comun.js';

const CADA = { sola: 45000, juntos: 20000, jugando: 5000 };
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let sesion = null;
let reloj = null;
let latiendo = false;
let estadoPareja = null; // null = todavía no sé · 'app' · 'dibujando' · 'fuera'
let activoHasta = 0;
let panel = null;
let fotitoEspera = 0; // segundos (según el servidor) para poder mandar otra fotito
let fotitoDesde = 0;
let reacciones = ['❤️', '🥰', '😘', '🤗', '😂', '🥺', '🌟', '🔥', '👀', '💐'];

// Las 2 últimas cosas que te mandaron (solo en memoria, por un ratito).
const MAX_RECIENTES = 2;
const DURAN_RECIENTES = 15 * 60000;
let recientes = []; // { tipo, texto, imagen, cuando }
let sinVer = 0;
const vigentes = () => recientes.filter((x) => Date.now() - x.cuando < DURAN_RECIENTES);
function guardarReciente(s) {
  recientes = [...vigentes(), { tipo: s.tipo, texto: s.texto || null, imagen: s.imagen || null, cuando: Date.now() }].slice(-MAX_RECIENTES);
  if (!panel) sinVer = Math.min(MAX_RECIENTES, sinVer + 1);
}
const hace = (t) => {
  const m = Math.floor((Date.now() - t) / 60000);
  return m < 1 ? 'recién' : `hace ${m} min`;
};

// ------------------------------------------------------------------ lo de arriba
let cielo = null;
function capaArriba() {
  if (!cielo || !cielo.isConnected) {
    cielo = h('div', { class: 'pres-cielo', 'aria-live': 'polite' });
    document.body.append(cielo);
  }
  return cielo;
}
// Que no se amontone: como mucho 3 cosas a la vez.
function poner(el, ms) {
  const c = capaArriba();
  while (c.children.length >= 3) c.firstElementChild.remove();
  c.append(el);
  requestAnimationFrame(() => el.classList.add('visible'));
  setTimeout(() => { el.classList.remove('visible'); el.classList.add('se-va'); setTimeout(() => el.remove(), 600); }, ms);
}
function avisito(texto, { cara = true } = {}) {
  poner(h('div', { class: 'pres-aviso' }, cara && caritaDe(sesion.pareja, 'chica'), h('span', null, texto)), 3600);
}

function mostrarReaccion(emoji) {
  const el = h('div', { class: 'pres-reaccion' },
    h('span', { class: 'pres-reaccion-emoji' }, emoji),
    h('span', { class: 'pres-de' }, `de ${sesion.pareja.nombre}`));
  if (!quieto()) {
    for (let i = 0; i < 7; i += 1) {
      el.append(h('i', { class: 'pres-chispa', style: { '--dx': `${Math.round((Math.random() - 0.5) * 220)}px`, '--dy': `${Math.round(40 + Math.random() * 120)}px`, '--d': `${(i * 0.05).toFixed(2)}s` } }, emoji));
    }
  }
  if (navigator.vibrate) navigator.vibrate(30);
  poner(el, 3200);
}
function mostrarMensaje(texto) {
  if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
  poner(h('div', { class: 'pres-mensaje' }, caritaDe(sesion.pareja, 'chica'), h('p', null, h('strong', null, `${sesion.pareja.nombre}: `), texto)), 6500);
}
function mostrarImagen(src) {
  if (navigator.vibrate) navigator.vibrate(30);
  poner(h('figure', { class: 'pres-foto' }, h('img', { src, alt: `Una fotito de ${sesion.pareja.nombre}` }), h('figcaption', null, `de ${sesion.pareja.nombre} 📷`)), 9000);
}

// ------------------------------------------------------------------ el latido
const estadoMio = () => (document.hidden ? 'fuera' : document.body.classList.contains('modo-dibujo') ? 'dibujando' : 'app');
function intervalo() {
  if (panel || Date.now() < activoHasta) return CADA.jugando;
  return estadoPareja && estadoPareja !== 'fuera' ? CADA.juntos : CADA.sola;
}
function programar() {
  clearTimeout(reloj);
  if (!sesion || document.hidden) return;
  reloj = setTimeout(latir, intervalo());
}

async function latir() {
  clearTimeout(reloj);
  if (!sesion || document.hidden || latiendo) return;
  latiendo = true;
  try {
    procesar(await api.presencia(estadoMio()));
  } catch (e) {
    if (e.estado === 401) { pararPresencia(); return; }
  } finally {
    latiendo = false;
  }
  programar();
}

function procesar(r) {
  if (!sesion) return;
  if (Array.isArray(r.reacciones)) reacciones = r.reacciones;
  fotitoEspera = r.fotito || 0;
  fotitoDesde = Date.now();
  const nuevo = r.pareja && r.pareja.enLinea ? r.pareja.estado : 'fuera';
  const n = sesion.pareja.nombre;
  if (estadoPareja === null) {
    if (nuevo === 'dibujando') avisito(`✏️ ${n} está dibujando ahora mismo`);
    else if (nuevo === 'app') avisito(`💚 ${n} también está aquí`);
  } else if (nuevo !== estadoPareja) {
    if (nuevo === 'fuera') avisito(`🌙 ${n} salió de la app`);
    else if (estadoPareja === 'fuera') avisito(nuevo === 'dibujando' ? `✏️ ${n} entró y está dibujando` : `💚 ${n} entró a la app`);
    else if (nuevo === 'dibujando') avisito(`✏️ ${n} empezó a dibujar`);
    else avisito(`🎨 ${n} dejó de dibujar`);
  }
  estadoPareja = nuevo;
  pintarPestana();
  if (panel) panel.actualizar();
  for (const s of r.senales || []) {
    activoHasta = Date.now() + 60000;
    if (s.tipo === 'reaccion') mostrarReaccion(s.texto);
    else if (s.tipo === 'mensaje') mostrarMensaje(s.texto);
    else if (s.tipo === 'imagen' && s.imagen) mostrarImagen(s.imagen);
    else continue;
    guardarReciente(s);
  }
  if ((r.senales || []).length) { pintarPestana(); if (panel) panel.recientes(); }
}

// ------------------------------------------------------------------ la pestañita
let pestana = null;
let cuentaPestana = null;
let relojRecientes = null;
function pintarPestana() {
  const juntos = estadoPareja && estadoPareja !== 'fuera';
  const hayRecientes = vigentes().length > 0;
  // si ya no hay nada que ver, que se vaya cuando venzan los recientes
  clearTimeout(relojRecientes);
  if (hayRecientes) relojRecientes = setTimeout(pintarPestana, DURAN_RECIENTES - (Date.now() - Math.min(...vigentes().map((x) => x.cuando))) + 500);
  if (!juntos && !hayRecientes) {
    if (pestana) { pestana.classList.remove('visible'); const p = pestana; pestana = null; setTimeout(() => p.remove(), 400); }
    if (panel) panel.cerrar();
    return;
  }
  if (!pestana) {
    cuentaPestana = h('span', { class: 'pres-pestana-cuenta', 'aria-hidden': 'true' });
    pestana = h('button', { type: 'button', class: 'pres-pestana', onclick: () => abrirPanel() },
      caritaDe(sesion.pareja, 'chica'), h('span', { class: 'pres-pestana-punto', 'aria-hidden': 'true' }), cuentaPestana);
    document.body.append(pestana);
    requestAnimationFrame(() => pestana && pestana.classList.add('visible'));
  }
  pestana.classList.toggle('dibujando', estadoPareja === 'dibujando');
  pestana.classList.toggle('fuera', !juntos);
  cuentaPestana.textContent = sinVer ? String(sinVer) : '';
  cuentaPestana.hidden = !sinVer;
  const n = sesion.pareja.nombre;
  pestana.setAttribute('aria-label', juntos
    ? `${n} está en línea: toca para mandarle algo${sinVer ? ` (te mandó ${sinVer} cosa${sinVer > 1 ? 's' : ''})` : ''}`
    : `Lo último que te mandó ${n}`);
  if (panel) panel.actualizar();
}

// Ver una fotito en grande (se cierra tocando).
function verGrande(src) {
  const capa = h('div', { class: 'pres-grande', role: 'dialog', 'aria-label': `Fotito de ${sesion.pareja.nombre}` }, h('img', { src, alt: `Fotito de ${sesion.pareja.nombre}` }));
  const cerrar = () => { capa.classList.remove('visible'); setTimeout(() => capa.remove(), 300); document.removeEventListener('keydown', tecla); };
  const tecla = (e) => { if (e.key === 'Escape') cerrar(); };
  capa.addEventListener('click', cerrar);
  document.addEventListener('keydown', tecla);
  document.body.append(capa);
  requestAnimationFrame(() => capa.classList.add('visible'));
}

// ------------------------------------------------------------------ el panel
function achicar(archivo) {
  return new Promise((ok, mal) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 520 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      ok(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('imagen')); };
    img.src = url;
  });
}

function abrirPanel() {
  if (panel) return;
  const n = sesion.pareja.nombre;
  const estado = h('p', { class: 'pres-panel-estado' });
  const nota = h('p', { class: 'pres-panel-nota', role: 'status' });
  const avisar = (texto) => { nota.textContent = texto; nota.classList.remove('salta'); void nota.offsetWidth; nota.classList.add('salta'); };
  const mandar = async (cuerpo, okTexto) => {
    activoHasta = Date.now() + 60000;
    try {
      await api.senal(cuerpo);
      avisar(okTexto);
      setTimeout(latir, 1500);
      return true;
    } catch (e) {
      const err = e.datos && e.datos.error;
      if (err === 'no_esta') avisar(`${n} ya no está en línea 🌙`);
      else if (err === 'espera') { fotitoEspera = e.datos.segundos; fotitoDesde = Date.now(); avisar('Todavía no: espera un ratito para otra fotito ⏳'); } else avisar('No se pudo mandar 😿');
      return false;
    }
  };

  const botones = reacciones.map((emoji) => {
    const b = h('button', { type: 'button', class: 'pres-emoji', 'aria-label': `Mandar ${emoji}` }, emoji);
    b.addEventListener('click', async () => {
      b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta');
      await mandar({ tipo: 'reaccion', texto: emoji }, `¡${emoji} le llegó a ${n}!`);
    });
    return b;
  });

  const campo = h('input', { class: 'campo pres-campo', type: 'text', maxlength: '80', placeholder: 'Un mensajito que pasa y se va…', enterkeyhint: 'send' });
  const enviar = h('button', { type: 'submit', class: 'boton fresa chico' }, 'Mandar');
  const form = h('form', { class: 'pres-form' }, campo, enviar);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const texto = campo.value.trim();
    if (!texto) return;
    enviar.disabled = true;
    if (await mandar({ tipo: 'mensaje', texto }, `💬 Ya lo vio pasar ${n}`)) campo.value = '';
    enviar.disabled = false;
  });

  const botonFoto = h('button', { type: 'button', class: 'boton blanco chico pres-foto-boton' });
  const pintarFoto = () => {
    const falta = Math.max(0, fotitoEspera - Math.floor((Date.now() - fotitoDesde) / 1000));
    botonFoto.disabled = falta > 0;
    botonFoto.textContent = falta > 0 ? `📷 Otra fotito en ${Math.floor(falta / 60)}:${String(falta % 60).padStart(2, '0')}` : '📷 Mandar una fotito';
  };
  pintarFoto();
  const relojFoto = setInterval(pintarFoto, 1000);
  botonFoto.addEventListener('click', () => {
    const input = h('input', { type: 'file', accept: 'image/*', hidden: true });
    document.body.append(input);
    input.addEventListener('change', async () => {
      const archivo = input.files && input.files[0];
      input.remove();
      if (!archivo) return;
      botonFoto.disabled = true;
      botonFoto.textContent = 'Mandando…';
      try {
        const imagen = await achicar(archivo);
        if (await mandar({ tipo: 'imagen', imagen }, `📷 ¡Le llegó tu fotito a ${n}!`)) { fotitoEspera = 180; fotitoDesde = Date.now(); }
      } catch { avisar('Esa imagen no se pudo usar 😿'); }
      pintarFoto();
    }, { once: true });
    input.click();
  });

  // lo último que te mandó (las 2 últimas, la más nueva arriba)
  const listaRecientes = h('div', { class: 'pres-recientes' });
  const seccionRecientes = h('section', { class: 'pres-recientes-caja' },
    h('p', { class: 'pres-panel-titulo' }, 'Lo último que te mandó'), listaRecientes,
    h('p', { class: 'pres-panel-ayuda' }, 'Las 2 últimas, por si pasaron muy rápido. Solo aquí y por un ratito.'));
  const pintarRecientes = () => {
    const lista = vigentes().slice().reverse();
    seccionRecientes.hidden = !lista.length;
    listaRecientes.replaceChildren(...lista.map((x) => {
      const cuando = h('small', { class: 'pres-reciente-cuando' }, hace(x.cuando));
      if (x.tipo === 'imagen') {
        return h('button', { type: 'button', class: 'pres-reciente imagen', 'aria-label': `Ver la fotito de ${n} en grande`, onclick: () => verGrande(x.imagen) }, h('img', { src: x.imagen, alt: '' }), h('span', null, h('b', null, '📷 Una fotito (tócala)'), cuando));
      }
      if (x.tipo === 'reaccion') return h('div', { class: 'pres-reciente reaccion' }, h('span', { class: 'pres-reciente-emoji' }, x.texto), h('span', null, h('b', null, 'Una reacción'), cuando));
      return h('div', { class: 'pres-reciente mensaje' }, h('p', null, x.texto), cuando);
    }));
  };
  // (si tu pareja ya se fue, solo se ve lo último que te mandó)
  const paraMandar = h('div', { class: 'pres-mandar' },
    h('p', { class: 'pres-panel-titulo' }, 'Mándale una reacción'),
    h('div', { class: 'pres-emojis' }, botones),
    h('p', { class: 'pres-panel-titulo' }, 'Un mensajito'),
    form,
    h('p', { class: 'pres-panel-ayuda' }, 'Le sale arriba en su pantalla y se va. No se guarda en ningún lado.'),
    botonFoto,
    nota);

  const cerrarBoton = h('button', { type: 'button', class: 'pres-cerrar', 'aria-label': 'Cerrar' }, '×');
  const el = h('aside', { class: 'pres-panel', role: 'dialog', 'aria-label': `Jugar con ${n}` },
    h('header', { class: 'pres-panel-cabeza' }, caritaDe(sesion.pareja, 'chica'), h('div', null, h('strong', null, n), estado), cerrarBoton),
    seccionRecientes,
    paraMandar);
  document.body.append(el);
  requestAnimationFrame(() => el.classList.add('abierto'));
  if (pestana) pestana.classList.add('oculta');

  // (tocar afuera lo cierra; la fotito en grande no cuenta como "afuera")
  const fuera = (e) => { if (!el.contains(e.target) && !e.target.closest('.pres-grande') && e.target !== pestana && !(pestana && pestana.contains(e.target))) cerrar(); };
  const tecla = (e) => { if (e.key === 'Escape') cerrar(); };
  setTimeout(() => document.addEventListener('pointerdown', fuera), 0);
  document.addEventListener('keydown', tecla);
  function cerrar() {
    if (!panel) return;
    panel = null;
    clearInterval(relojFoto);
    document.removeEventListener('pointerdown', fuera);
    document.removeEventListener('keydown', tecla);
    clearInterval(relojCuando);
    el.classList.remove('abierto');
    setTimeout(() => el.remove(), 400);
    if (pestana) pestana.classList.remove('oculta');
    pintarPestana();
    programar();
  }
  cerrarBoton.addEventListener('click', cerrar);
  panel = {
    cerrar,
    actualizar() {
      const juntos = estadoPareja && estadoPareja !== 'fuera';
      estado.textContent = !juntos ? '🌙 salió de la app' : estadoPareja === 'dibujando' ? '✏️ está dibujando' : '💚 en línea';
      estado.classList.toggle('fuera', !juntos);
      paraMandar.hidden = !juntos;
    },
    recientes() { sinVer = 0; pintarRecientes(); if (cuentaPestana) cuentaPestana.hidden = true; },
  };
  panel.actualizar();
  panel.recientes();
  // (el "hace X min" se va actualizando)
  const relojCuando = setInterval(pintarRecientes, 30000);
  latir(); // de una vez, y desde ahora cada 5 s mientras esté abierto
}

// ------------------------------------------------------------------ prender y apagar
function alVerse() {
  if (!sesion) return;
  if (document.hidden) {
    clearTimeout(reloj);
    // "me fui", sin esperar respuesta (el teléfono puede cerrar la app enseguida)
    try { navigator.sendBeacon('/api/presencia', new Blob([JSON.stringify({ estado: 'fuera' })], { type: 'application/json' })); } catch { /* nada */ }
  } else {
    latir();
  }
}
// Al entrar o salir de la pantalla de dibujar, se avisa de una vez.
let ultimoModo = null;
const observador = new MutationObserver(() => {
  const m = estadoMio();
  if (m !== ultimoModo) { ultimoModo = m; if (sesion) setTimeout(latir, 300); }
});

export function iniciarPresencia(s) {
  if (sesion && sesion.yo.id === s.yo.id) return;
  pararPresencia();
  sesion = s;
  estadoPareja = null;
  ultimoModo = estadoMio();
  document.addEventListener('visibilitychange', alVerse);
  observador.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  setTimeout(latir, 1200);
}

export function pararPresencia() {
  if (!sesion) return;
  clearTimeout(reloj);
  document.removeEventListener('visibilitychange', alVerse);
  observador.disconnect();
  if (panel) panel.cerrar();
  if (pestana) { pestana.remove(); pestana = null; }
  clearTimeout(relojRecientes);
  recientes = [];
  sinVer = 0;
  sesion = null;
  estadoPareja = null;
}
