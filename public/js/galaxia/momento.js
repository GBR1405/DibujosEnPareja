// ⏳ Momentos (el planeta reloj): cada quien comparte una foto o una nota de voz, con un
// textito, que dura 24 horas y luego desaparece sola. Es "tu momento de ahora": uno por
// persona, y uno nuevo reemplaza al anterior.
//
// La nota de voz se graba en WAV (16 kHz, mono) en el mismo teléfono, sin MediaRecorder:
// así suena igual en iPhone y en Android. Como mucho 45 segundos.
//
// En iPhone/iPad: el botón de la foto es una etiqueta con el campo de archivo adentro (así
// lo abre el sistema directo; un "clic" desde el código a veces no abre nada), y el audio
// para grabar se prende dentro del mismo toque, antes de pedir el micrófono (si no, iOS lo
// deja callado y la nota sale vacía).

import { h } from '../ui.js';
import { api, urlMomento } from '../api.js';
import { crearPanel, crearEncima, chispitas, quieto } from './marco.js';
import { arpegio, pop, campanita, sesionDeAudio } from './sonido.js';

const TAU = Math.PI * 2;

// Cuánto le queda (en palabras).
function queda(vence) {
  const ms = new Date(vence).getTime() - Date.now();
  if (ms <= 0) return 'Ya se fue ✨';
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (h >= 1) return `Queda${h === 1 && m === 0 ? '' : 'n'} ${h} h ${m ? `${m} min` : ''}`.trim();
  return m <= 1 ? '¡Le queda menos de un minuto!' : `Quedan ${m} min`;
}
const fraccion = (m) => {
  const total = new Date(m.vence).getTime() - new Date(m.creado).getTime();
  return Math.max(0, Math.min(1, (new Date(m.vence).getTime() - Date.now()) / total));
};

// ------------------------------------------------------------------ grabar en WAV
// Graba del micrófono, muestra el volumen y entrega un WAV de 16 kHz (mono, 16 bits).
async function grabadora({ alNivel, maxSegundos }) {
  // (todo esto antes del primer `await`: así cuenta como parte del toque)
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx();
  const prendido = ctx.resume().catch(() => {});
  sesionDeAudio('play-and-record');
  let flujo;
  try {
    flujo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  } catch (e) {
    ctx.close().catch(() => {});
    sesionDeAudio('playback');
    throw e;
  }
  await prendido;
  if (ctx.state !== 'running') await ctx.resume().catch(() => {});
  const fuente = ctx.createMediaStreamSource(flujo);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const trozos = [];
  let muestras = 0;
  let parar = null;
  const limite = maxSegundos * ctx.sampleRate;
  proc.onaudioprocess = (e) => {
    const d = e.inputBuffer.getChannelData(0);
    trozos.push(new Float32Array(d));
    muestras += d.length;
    let s = 0;
    for (let i = 0; i < d.length; i += 16) s += d[i] * d[i];
    alNivel(Math.min(1, Math.sqrt(s / (d.length / 16)) * 4), muestras / ctx.sampleRate);
    if (muestras >= limite && parar) parar();
  };
  const silencio = ctx.createGain();
  silencio.gain.value = 0;
  fuente.connect(proc);
  proc.connect(silencio);
  silencio.connect(ctx.destination);

  return {
    terminar: () => new Promise((ok) => {
      parar = null;
      proc.disconnect();
      fuente.disconnect();
      for (const t of flujo.getTracks()) t.stop();
      const origen = ctx.sampleRate;
      ctx.close().catch(() => {});
      sesionDeAudio('playback');
      // juntar y bajar a 16 kHz
      const todo = new Float32Array(muestras);
      let o = 0;
      for (const t of trozos) { todo.set(t, o); o += t.length; }
      const destino = 16000;
      const n = Math.floor((todo.length * destino) / origen);
      const pcm = new Int16Array(n);
      const paso = origen / destino;
      for (let i = 0; i < n; i += 1) {
        const a = Math.floor(i * paso);
        const b = Math.min(todo.length, Math.floor((i + 1) * paso));
        let s = 0;
        for (let j = a; j < b; j += 1) s += todo[j];
        const v = b > a ? s / (b - a) : todo[a] || 0;
        pcm[i] = Math.max(-32768, Math.min(32767, Math.round(v * 32767)));
      }
      ok({ wav: aWav(pcm, destino), segundos: n / destino });
    }),
    alLimite(f) { parar = f; },
    cancelar() { try { proc.disconnect(); fuente.disconnect(); } catch { /* ya */ } for (const t of flujo.getTracks()) t.stop(); ctx.close().catch(() => {}); sesionDeAudio('playback'); },
  };
}
function aWav(pcm, frecuencia) {
  const buf = new ArrayBuffer(44 + pcm.length * 2);
  const v = new DataView(buf);
  const texto = (o, s) => { for (let i = 0; i < s.length; i += 1) v.setUint8(o + i, s.charCodeAt(i)); };
  texto(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); texto(8, 'WAVE');
  texto(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, frecuencia, true); v.setUint32(28, frecuencia * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  texto(36, 'data'); v.setUint32(40, pcm.length * 2, true);
  new Int16Array(buf, 44).set(pcm);
  return new Blob([buf], { type: 'audio/wav' });
}
const aDataUrl = (blob) => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = mal; r.readAsDataURL(blob); });

// Achica una foto en el teléfono antes de mandarla (máximo 1600 px).
export async function achicar(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = url; });
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k);
    c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// El botón para elegir una foto: una etiqueta con el campo de archivo adentro (en iPhone y
// iPad así se abre la galería directo). `alElegir(dataUrl)` cuando ya está achicada.
export function botonFoto(contenido, { clase = 'gx-boton dorado', alElegir, alFallar } = {}) {
  const input = h('input', { type: 'file', accept: 'image/*', class: 'gx-oculto', tabindex: '-1' });
  input.addEventListener('change', async () => {
    const archivo = input.files && input.files[0];
    input.value = '';
    if (!archivo) return;
    try { alElegir(await achicar(archivo)); } catch { if (alFallar) alFallar(); }
  });
  return h('label', { class: `${clase} mo-foto-boton`, role: 'button', tabindex: '0', onclick: () => pop({ alto: 1.2 }) }, contenido, input);
}

// ------------------------------------------------------------------ el reproductor de voz
function reproductor(src, { clase = '' } = {}) {
  const audio = new Audio();
  audio.preload = 'metadata';
  audio.src = src;
  const barras = h('div', { class: 'mo-ondas', 'aria-hidden': 'true' }, Array.from({ length: 28 }, (_, i) => h('span', { style: { '--a': `${(0.3 + Math.abs(Math.sin(i * 1.7) * 0.5 + Math.sin(i * 0.6) * 0.25)).toFixed(2)}` } })));
  const boton = h('button', { type: 'button', class: 'mo-play', 'aria-label': 'Escuchar' }, '▶');
  const tiempo = h('span', { class: 'mo-tiempo' }, '0:00');
  const el = h('div', { class: `mo-voz ${clase}` }, boton, barras, tiempo);
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  audio.addEventListener('loadedmetadata', () => { if (Number.isFinite(audio.duration)) tiempo.textContent = fmt(audio.duration); });
  audio.addEventListener('timeupdate', () => {
    const k = audio.duration ? audio.currentTime / audio.duration : 0;
    [...barras.children].forEach((b, i) => b.classList.toggle('ya', i < k * barras.children.length));
    tiempo.textContent = fmt(audio.currentTime);
  });
  audio.addEventListener('ended', () => { el.classList.remove('sonando'); boton.textContent = '▶'; for (const b of barras.children) b.classList.remove('ya'); });
  boton.addEventListener('click', () => {
    if (audio.paused) { audio.play().catch(() => {}); el.classList.add('sonando'); boton.textContent = '❚❚'; boton.setAttribute('aria-label', 'Pausar'); }
    else { audio.pause(); el.classList.remove('sonando'); boton.textContent = '▶'; boton.setAttribute('aria-label', 'Escuchar'); }
  });
  return { el, parar: () => { audio.pause(); audio.src = ''; } };
}

// El reloj alrededor de un momento: un anillo que se va vaciando en 24 horas.
function anillo(m) {
  const k = fraccion(m);
  const r = 46;
  const largo = TAU * r;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('class', 'mo-anillo');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<circle cx="50" cy="50" r="${r}" class="mo-anillo-fondo"/>
    <circle cx="50" cy="50" r="${r}" class="mo-anillo-lleno" stroke-dasharray="${largo.toFixed(1)}" stroke-dashoffset="${(largo * (1 - k)).toFixed(1)}" style="--largo:${largo.toFixed(1)}"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * TAU; return `<line x1="${50 + Math.sin(a) * 41}" y1="${50 - Math.cos(a) * 41}" x2="${50 + Math.sin(a) * (i % 3 ? 43 : 39)}" y2="${50 - Math.cos(a) * (i % 3 ? 43 : 39)}" class="mo-marca"/>`; }).join('')}`;
  return svg;
}

// ================================================================== el panel
export function abrir(ctx) {
  const { datos, yo, pareja, desde, alCambiar, alCerrar } = ctx;
  const limpiezas = [];
  const panel = crearPanel({
    clase: 'gx-panel-momento', titulo: 'Momentos', desde,
    alCerrar: () => { for (const f of limpiezas) f(); clearInterval(reloj); if (alCerrar) alCerrar(); },
  });
  const deQuien = (q) => (datos.momentos || []).find((m) => m.quien === q && new Date(m.vence) > new Date()) || null;

  const suyo = h('section', { class: 'mo-tarjeta suya' });
  const mio = h('section', { class: 'mo-tarjeta mia' });
  panel.cuerpo.append(
    h('p', { class: 'mo-intro' }, 'Lo que compartas aquí dura 24 horas… y luego se va, como un suspiro. ⏳'),
    suyo, mio);

  function pintarMomento(caja, m, cuenta, esMio) {
    const v = m.creado;
    const contenido = m.tipo === 'foto'
      ? h('img', { class: 'mo-foto', src: urlMomento(cuenta.id, v), alt: m.texto || `Momento de ${cuenta.nombre}`, draggable: 'false' })
      : (() => { const r = reproductor(urlMomento(cuenta.id, v)); limpiezas.push(r.parar); return h('div', { class: 'mo-foto mo-foto-voz' }, h('span', { class: 'mo-mic', 'aria-hidden': 'true' }, '🎙️'), r.el); })();
    return [
      h('p', { class: 'mo-quien', style: { '--color': cuenta.color } }, esMio ? 'Tu momento' : `El momento de ${cuenta.nombre}`, !esMio && !m.visto && h('span', { class: 'mo-nuevo' }, 'nuevo')),
      h('div', { class: 'mo-reloj' }, anillo(m), h('div', { class: 'mo-ventana' }, contenido)),
      m.texto && h('p', { class: 'mo-texto' }, m.texto),
      h('p', { class: 'mo-queda', 'data-vence': m.vence }, `⏳ ${queda(m.vence)}`),
    ].filter(Boolean);
  }

  function pintar() {
    for (const f of limpiezas.splice(0)) f();
    const m1 = deQuien(pareja.id);
    suyo.replaceChildren(...(m1
      ? pintarMomento(suyo, m1, pareja, false)
      : [h('p', { class: 'mo-quien', style: { '--color': pareja.color } }, `El momento de ${pareja.nombre}`),
        h('div', { class: 'mo-reloj vacio' }, h('span', { class: 'mo-vacio-icono', 'aria-hidden': 'true' }, '🕰️')),
        h('p', { class: 'mo-queda' }, `${pareja.nombre} no ha compartido nada en las últimas 24 horas.`)]));
    if (m1 && !m1.visto) { m1.visto = new Date().toISOString(); alCambiar(); }

    const m2 = deQuien(yo.id);
    const acciones = h('div', { class: 'gx-fila' },
      botonFoto('📷 Foto', { alElegir: (dataUrl) => mostrarFoto(dataUrl) }),
      h('button', { type: 'button', class: 'gx-boton', onclick: () => grabar() }, '🎙️ Nota de voz'));
    if (m2) {
      mio.replaceChildren(...pintarMomento(mio, m2, yo, true),
        h('p', { class: 'mo-ayuda' }, 'Si compartes otro, reemplaza a este.'), acciones,
        h('button', { type: 'button', class: 'gx-boton blanco chico mo-borrar', onclick: () => borrar() }, 'Quitarlo ya'));
    } else {
      mio.replaceChildren(
        h('p', { class: 'mo-quien', style: { '--color': yo.color } }, 'Tu momento'),
        h('p', { class: 'mo-ayuda' }, `¿Qué estás haciendo ahora? Mándale a ${pareja.nombre} una foto o tu voz.`),
        acciones);
    }
  }
  pintar();
  // el reloj corre: cada medio minuto se actualiza cuánto queda (y se va si venció)
  const reloj = setInterval(() => {
    for (const p of panel.el.querySelectorAll('.mo-queda[data-vence]')) {
      if (new Date(p.dataset.vence) <= new Date()) { pintar(); return; }
      p.textContent = `⏳ ${queda(p.dataset.vence)}`;
    }
  }, 30000);

  // ---- compartir
  async function compartir(cuerpo, boton) {
    boton.disabled = true;
    boton.textContent = 'Mandando…';
    try {
      const r = await api.compartirMomento(cuerpo);
      datos.momentos = [...(datos.momentos || []).filter((m) => m.quien !== yo.id), r.momento];
      alCambiar();
      return true;
    } catch (e) {
      boton.disabled = false;
      boton.textContent = 'Compartir ⏳';
      const err = e.datos && e.datos.error;
      const aviso = boton.parentElement.parentElement.querySelector('.mo-error');
      if (aviso) aviso.textContent = err === 'audio_invalido' ? 'La nota de voz es muy larga o no se grabó bien.' : err === 'foto_invalida' ? 'Esa imagen no se pudo usar 😿' : 'No se pudo mandar 😿 Revisa tu conexión.';
      return false;
    }
  }
  function celebrar(desdeEl) {
    const r = desdeEl.getBoundingClientRect();
    chispitas(r.left + r.width / 2, r.top + r.height / 2, { cantidad: 14, lejos: 80, colores: ['#ffd36b', '#fff3c4', '#cfe1ff', '#ffc4ec'] });
    arpegio([0, 4, 7, 11], { separacion: 0.08, volumen: 0.18 });
    pintar();
    if (!quieto()) mio.animate([{ transform: 'scale(.94)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.2,1.4,.4,1)' });
  }
  function hojaCompartir({ titulo, vista, cuerpo, alCerrar: alSalir }) {
    const campo = h('input', { class: 'gx-campo', type: 'text', maxlength: String((datos.largos && datos.largos.momento) || 120), placeholder: 'Un textito (si quieres)…' });
    const boton = h('button', { type: 'submit', class: 'gx-boton dorado' }, 'Compartir ⏳');
    const capa = crearEncima({ clase: 'mo-capa', etiqueta: titulo, alCerrar: alSalir });
    capa.el.append(h('form', {
      class: 'gx-hoja-oscura mo-form',
      onsubmit: async (e) => {
        e.preventDefault();
        if (await compartir({ ...cuerpo(), texto: campo.value.trim() || undefined }, boton)) { capa.cerrar(); celebrar(mio); }
      },
    }, h('p', { class: 'gx-hoja-titulo' }, titulo), vista, campo, h('p', { class: 'mo-error', role: 'alert' }),
    h('div', { class: 'gx-fila' }, h('button', { type: 'button', class: 'gx-boton blanco chico', onclick: () => capa.cerrar() }, 'Cancelar'), boton)));
  }

  function mostrarFoto(dataUrl) {
    hojaCompartir({
      titulo: '📷 Tu momento',
      vista: h('div', { class: 'mo-previa' }, h('img', { src: dataUrl, alt: '' })),
      cuerpo: () => ({ tipo: 'foto', datos: dataUrl }),
    });
  }

  async function grabar() {
    pop({ alto: 1.2 });
    const max = (datos.momento && datos.momento.maxSegundos) || 45;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      const capa = crearEncima({ clase: 'mo-capa', etiqueta: 'Sin micrófono' });
      capa.el.append(h('div', { class: 'gx-hoja-oscura' }, h('p', { class: 'gx-hoja-titulo' }, '🎙️'), h('p', { class: 'mo-ayuda' }, 'Este teléfono no deja usar el micrófono aquí. Prueba con la app instalada (o con https).'), h('div', { class: 'gx-fila' }, h('button', { type: 'button', class: 'gx-boton', onclick: () => capa.cerrar() }, 'Ok'))));
      return;
    }
    let g = null;
    const nivel = h('div', { class: 'mo-nivel', 'aria-hidden': 'true' }, Array.from({ length: 9 }, () => h('span')));
    const cuenta = h('p', { class: 'mo-cuenta' }, `0:00 / 0:${max}`);
    const boton = h('button', { type: 'button', class: 'mo-grabar', 'aria-label': 'Empezar a grabar' }, h('span'));
    const zona = h('div', { class: 'mo-grabadora' }, nivel, boton, cuenta, h('p', { class: 'mo-ayuda' }, 'Toca para grabar. Toca otra vez para terminar.'));
    const capa = crearEncima({ clase: 'mo-capa', etiqueta: 'Grabar nota de voz', alCerrar: () => { if (g) g.cancelar(); } });
    capa.el.append(h('div', { class: 'gx-hoja-oscura mo-form' }, h('p', { class: 'gx-hoja-titulo' }, '🎙️ Tu voz'), zona,
      h('div', { class: 'gx-fila' }, h('button', { type: 'button', class: 'gx-boton blanco chico', onclick: () => capa.cerrar() }, 'Cancelar'))));
    const barras = [...nivel.children];
    const terminar = async () => {
      if (!g) return;
      const r = await g.terminar();
      g = null;
      boton.classList.remove('grabando');
      campanita(9, { volumen: 0.1 });
      if (r.segundos < 0.6) { cuenta.textContent = 'Muy cortita… intenta otra vez'; return; }
      const dataUrl = await aDataUrl(r.wav);
      const url = URL.createObjectURL(r.wav);
      const rep = reproductor(url, { clase: 'previa' });
      capa.cerrar();
      hojaCompartir({
        titulo: '🎙️ Tu momento',
        vista: rep.el,
        cuerpo: () => ({ tipo: 'voz', datos: dataUrl }),
        alCerrar: () => { rep.parar(); URL.revokeObjectURL(url); },
      });
    };
    boton.addEventListener('click', async () => {
      if (g) { terminar(); return; }
      try {
        g = await grabadora({
          maxSegundos: max,
          alNivel: (k, s) => {
            barras.forEach((b, i) => b.style.setProperty('--k', Math.max(0.12, k * (1 - Math.abs(i - 4) * 0.16) + Math.random() * 0.08).toFixed(2)));
            cuenta.textContent = `0:${String(Math.floor(s)).padStart(2, '0')} / 0:${max}`;
          },
        });
        g.alLimite(terminar);
        boton.classList.add('grabando');
        boton.setAttribute('aria-label', 'Terminar de grabar');
        campanita(5, { volumen: 0.1 });
      } catch {
        cuenta.textContent = 'No se pudo usar el micrófono 😿 Revisa el permiso.';
      }
    });
  }

  async function borrar() {
    try { await api.borrarMomento(); } catch { /* ya no estaba */ }
    datos.momentos = (datos.momentos || []).filter((m) => m.quien !== yo.id);
    alCambiar();
    pop({ alto: 0.8 });
    pintar();
  }

  return panel;
}

// Para el cielo: ¿hay un momento nuevo de la pareja que todavía no vi?
export function hayNuevo(momentos, yoId) {
  return (momentos || []).some((m) => m.quien !== yoId && !m.visto && new Date(m.vence) > new Date());
}
