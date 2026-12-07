// 🧚 Lumi, el hada del tiempo: la que cuida a Momentos mientras duerme.
//
// Sale volando del relojito (con su canción sonando), cuenta cómo funciona Momentos,
// explica cómo dar permiso a las fotos y al micrófono en iPhone/iPad (con un botón para
// probar el micrófono ahí mismo) y, tiernita y apenada, pregunta si quieres despertarlo.
// Aquí están sus piezas: el dibujo, cómo aparece y se va, la pregunta con botones, la
// guía de permisos y la hojita para subir la foto que lo despierta.

import { h } from '../ui.js';
import { raizDeGalaxia, crearEncima, escribir, chispitas, quieto } from './marco.js';
import { pop, sesionDeAudio } from './sonido.js';
import { botonFoto } from './momento.js';

export const NOMBRE_HADA = 'Lumi';

// ------------------------------------------------------------------ el dibujo
// Una bolita de luz con alitas: un corazón de luz tibia (crema y rosadito) con su halo, un
// destello de cuatro puntas que gira despacito, pizquitas de brillo alrededor y dos pares
// de alitas transparentes que aletean rapidísimo. No tiene carita: lo que siente se nota
// en su luz. Triste se pone azulita, se agacha y se le cae una lagrimita de luz; contenta,
// late fuerte y salta.
let dibujos = 0;
export function hadaSvg({ mini = false } = {}) {
  dibujos += 1;
  const n = `hd${dibujos}`; // (ids únicos: puede haber dos a la vez, la grande y la del diálogo)
  const el = h('span', { class: `gx-hada-dibujo ${mini ? 'chiquita' : ''}` });
  el.innerHTML = `<svg viewBox="0 0 140 160" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <radialGradient id="${n}h"><stop offset="0" stop-color="#fff6c9" stop-opacity=".95"/><stop offset=".3" stop-color="#ffd6f2" stop-opacity=".5"/><stop offset=".62" stop-color="#e3c9ff" stop-opacity=".16"/><stop offset="1" stop-color="#cfe1ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${n}f"><stop offset="0" stop-color="#eef7ff" stop-opacity=".95"/><stop offset=".3" stop-color="#a9d2ff" stop-opacity=".5"/><stop offset=".62" stop-color="#8fb0ff" stop-opacity=".16"/><stop offset="1" stop-color="#8fc4ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${n}n" cx=".42" cy=".38" r=".62"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#fff8dc"/><stop offset=".8" stop-color="#ffd9ec"/><stop offset="1" stop-color="#ffbfe0"/></radialGradient>
      <radialGradient id="${n}m" cx=".42" cy=".38" r=".62"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#e8f4ff"/><stop offset=".8" stop-color="#bcdcff"/><stop offset="1" stop-color="#9cc8ff"/></radialGradient>
      <radialGradient id="${n}a" gradientUnits="userSpaceOnUse" cx="70" cy="80" r="58"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".5" stop-color="#e6f1ff" stop-opacity=".6"/><stop offset="1" stop-color="#d7c4ff" stop-opacity=".3"/></radialGradient>
    </defs>
    <g class="hada-halo">
      <circle class="hada-halo-tibio" cx="70" cy="80" r="64" fill="url(#${n}h)"/>
      <circle class="hada-halo-frio" cx="70" cy="80" r="64" fill="url(#${n}f)"/>
    </g>
    <g stroke="#c9b8ff" stroke-width="1.6" stroke-opacity=".9">
      <g class="hada-ala izq">
        <path d="M64 77C52 58 34 36 20 38 8 40 14 60 30 70c10 6 22 10 34 11z" fill="url(#${n}a)"/>
        <path d="M64 86C50 90 34 100 30 112c-3 9 6 12 14 6 9-7 16-18 20-29z" fill="url(#${n}a)"/>
        <path d="M61 77Q42 58 24 45M61 87Q46 98 37 112" stroke="#fff" stroke-width="1.3" stroke-opacity=".8"/>
      </g>
      <g class="hada-ala der">
        <path d="M76 77c12-19 30-41 44-39 12 2 6 22-10 32-10 6-22 10-34 11z" fill="url(#${n}a)"/>
        <path d="M76 86c14 4 30 14 34 26 3 9-6 12-14 6-9-7-16-18-20-29z" fill="url(#${n}a)"/>
        <path d="M79 77q19-19 37-32M79 87q15 11 24 25" stroke="#fff" stroke-width="1.3" stroke-opacity=".8"/>
      </g>
    </g>
    <g class="hada-destello" fill="#fffdf0">
      <path d="M70 40l2.6 37.4L110 80l-37.4 2.6L70 120l-2.6-37.4L30 80l37.4-2.6z" fill-opacity=".55"/>
      <path d="M70 58l1.5 20.5L92 80l-20.5 1.5L70 102l-1.5-20.5L48 80l20.5-1.5z" transform="rotate(45 70 80)" fill-opacity=".45"/>
    </g>
    <circle class="hada-aura" cx="70" cy="80" r="24" fill="#fff" fill-opacity=".38"/>
    <circle class="hada-nucleo" cx="70" cy="80" r="18" fill="url(#${n}n)"/>
    <circle class="hada-nucleo-frio" cx="70" cy="80" r="18" fill="url(#${n}m)"/>
    <ellipse cx="64" cy="73.5" rx="5.5" ry="3.6" fill="#fff" transform="rotate(-32 64 73.5)"/>
    <circle cx="76.5" cy="87" r="1.8" fill="#fff" fill-opacity=".8"/>
    <path class="hada-lagrima" d="M70 101q-3.6 5-3.6 7.4a3.6 3.6 0 0 0 7.2 0q0-2.4-3.6-7.4z" fill="#e6f2ff" stroke="#8fc4ff" stroke-width="1.2"/>
    <g class="hada-pizcas" fill="#fff">
      <circle cx="104" cy="50" r="2.2"/><circle cx="34" cy="116" r="1.8"/><circle cx="110" cy="112" r="1.5"/><circle cx="30" cy="50" r="1.4"/>
    </g>
  </svg>`;
  return el;
}

// La máscara de perrito nube (Cinnamoroll, el favorito de Eli): carita blanca, ojos
// celestes, cachetes rosados, un rizo en la frente y las orejotas largas que se mecen. Va
// encima de la bolita de luz (mismo lienzo de 140 x 160), con su elástico: la luz se le
// escapa por los bordes.
function mascaraSvg() {
  const el = h('span', { class: 'gx-hada-mascara', 'aria-hidden': 'true' });
  el.innerHTML = `<svg viewBox="0 0 140 160" fill="none" stroke="#3a2745" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <g transform="translate(70 81) scale(.9) translate(-70 -60)">
    <path d="M45 60q25-10 50 0" stroke="#ff8fb1" stroke-width="2.2"/>
    <g class="mascara-oreja izq"><path d="M52 44c-16-2-28 8-31 26-2 15 4 25 13 24 11-1 15-16 18-34z" fill="#ffffff"/><path d="M44 54c-8 2-13 9-14 18" stroke="#cfe1ff" stroke-width="2.4"/></g>
    <g class="mascara-oreja der"><path d="M88 44c16-2 28 8 31 26 2 15-4 25-13 24-11-1-15-16-18-34z" fill="#ffffff"/><path d="M96 54c8 2 13 9 14 18" stroke="#cfe1ff" stroke-width="2.4"/></g>
    <ellipse cx="70" cy="60" rx="27" ry="24" fill="#ffffff"/>
    <path d="M66 39c1-6 9-7 10-2 1 4-5 5-6 2" stroke-width="2.4"/>
    <ellipse cx="61" cy="61" rx="3.8" ry="4.8" fill="#4f8fe0" stroke="none"/><ellipse cx="79" cy="61" rx="3.8" ry="4.8" fill="#4f8fe0" stroke="none"/>
    <circle cx="62.2" cy="59.2" r="1.4" fill="#fff" stroke="none"/><circle cx="80.2" cy="59.2" r="1.4" fill="#fff" stroke="none"/>
    <ellipse cx="53.5" cy="69" rx="4.6" ry="2.6" fill="#ffb3c7" stroke="none"/><ellipse cx="86.5" cy="69" rx="4.6" ry="2.6" fill="#ffb3c7" stroke="none"/>
    <path d="M66.5 70q3.5 3 7 0" stroke-width="2.2"/>
    </g>
  </svg>`;
  return el;
}

// ------------------------------------------------------------------ aparecer y irse
// El hada grande, flotando arriba del diálogo. Sale volando desde `desde` (el reloj).
export function aparecerHada({ desde = null } = {}) {
  const dibujo = hadaSvg();
  const el = h('div', { class: 'gx-hada', 'aria-hidden': 'true' }, h('div', { class: 'gx-hada-cuerpo' }, dibujo));
  raizDeGalaxia().append(el);
  let polvo = null;
  const bolita = () => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.52 };
  };
  if (!quieto()) {
    const r = el.getBoundingClientRect();
    const dx = desde ? desde.x - (r.left + r.width / 2) : 0;
    const dy = desde ? desde.y - (r.top + r.height / 2) : -200;
    el.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(.15) rotate(-25deg)`, opacity: 0 },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.55 - 60}px) scale(.7) rotate(12deg)`, opacity: 1, offset: 0.55 },
      { transform: 'translate(0, 0) scale(1) rotate(0)', opacity: 1 },
    ], { duration: 1500, easing: 'cubic-bezier(.3, .8, .3, 1)', fill: 'backwards' });
    // va soltando polvito de luz
    polvo = setInterval(() => { const p = bolita(); chispitas(p.x, p.y, { cantidad: 2, lejos: 34, tam: 8, colores: ['#fff6c9', '#ffd6f5', '#cfe1ff'] }); }, 520);
    setTimeout(() => { const p = bolita(); chispitas(p.x, p.y, { cantidad: 14, lejos: 70, tam: 13 }); }, 1450);
  }
  return {
    el,
    animo(cual) { el.classList.toggle('triste', cual === 'triste'); el.classList.toggle('feliz', cual === 'feliz'); },
    // una vueltita de alegría (con chispitas)
    festejar() {
      el.classList.remove('gira');
      void el.offsetWidth;
      el.classList.add('gira');
      const r = el.getBoundingClientRect();
      chispitas(r.left + r.width / 2, r.top + r.height / 2, { cantidad: 18, lejos: 90, tam: 14, colores: ['#ffd36b', '#fff3c4', '#ffc4ec', '#cfe1ff'] });
    },
    irse() {
      clearInterval(polvo);
      return new Promise((ok) => {
        if (quieto()) { el.remove(); ok(); return; }
        const a = el.animate([
          { transform: 'translate(0, 0) scale(1) rotate(0)', opacity: 1 },
          { transform: 'translate(40px, -60px) scale(.8) rotate(10deg)', opacity: 1, offset: 0.35 },
          { transform: `translate(${Math.min(220, window.innerWidth * 0.4)}px, -${Math.round(window.innerHeight * 0.6)}px) scale(.2) rotate(30deg)`, opacity: 0 },
        ], { duration: 1300, easing: 'cubic-bezier(.5, 0, .7, .4)', fill: 'forwards' });
        a.onfinish = () => { el.remove(); ok(); };
      });
    },
    quitar() { clearInterval(polvo); el.remove(); },
    // se pone (o se quita) la máscara de perrito nube
    mascara(si = true) {
      const cuerpo = el.querySelector('.gx-hada-cuerpo');
      const ya = cuerpo.querySelector('.gx-hada-mascara');
      if (si && !ya) cuerpo.append(mascaraSvg());
      if (!si && ya) ya.remove();
    },
  };
}

// ------------------------------------------------------------------ preguntar
// Como un diálogo, pero al terminar de escribir salen botones. Devuelve el `valor` elegido.
export function preguntar({ texto, opciones, quien = NOMBRE_HADA }) {
  return new Promise((ok) => {
    const t = h('p', { class: 'gx-dialogo-texto' });
    const caja = h('div', { class: 'gx-dialogo gx-dialogo-hada con-opciones', role: 'dialog', 'aria-label': `${quien} te pregunta`, tabindex: '-1' });
    const botones = h('div', { class: 'gx-hada-opciones' }, opciones.map((o) => h('button', {
      type: 'button', class: `gx-boton ${o.clase || ''}`, onclick: (e) => { e.stopPropagation(); pop({ alto: 1.3 }); cerrar(o.valor); },
    }, o.texto)));
    caja.append(
      h('div', { class: 'gx-dialogo-avatar' }, hadaSvg({ mini: true })),
      h('div', { class: 'gx-dialogo-burbuja' }, h('p', { class: 'gx-dialogo-quien' }, quien), t, botones));
    raizDeGalaxia().append(caja);
    requestAnimationFrame(() => requestAnimationFrame(() => caja.classList.add('abierto')));
    const escrito = escribir(t, texto, { tono: 2 });
    caja.addEventListener('click', () => escrito.completar());
    escrito.listo.then(() => botones.classList.add('visible'));
    let fin = false;
    function cerrar(valor) {
      if (fin) return;
      fin = true;
      caja.classList.remove('abierto');
      caja.classList.add('cerrando');
      setTimeout(() => caja.remove(), 420);
      ok(valor);
    }
  });
}

// ------------------------------------------------------------------ la guía de permisos
// Cómo dar permiso a las fotos y al micrófono en iPhone/iPad, con un botón para probar el
// micrófono ahí mismo. Se cumple cuando la cierran.
export function guiaPermisos() {
  return new Promise((ok) => {
    const resultado = h('p', { class: 'gx-hada-prueba', role: 'status' });
    const paso = (icono, titulo, lineas) => h('section', { class: 'gx-hada-paso' },
      h('p', { class: 'gx-hada-paso-titulo' }, h('span', { 'aria-hidden': 'true' }, icono), titulo),
      h('ul', null, lineas.map((l) => h('li', null, l))));
    const capa = crearEncima({ clase: 'gx-hada-capa', etiqueta: 'Cómo dar permiso en iPhone o iPad', alCerrar: () => ok() });
    capa.el.append(h('div', { class: 'gx-hoja-oscura gx-hada-guia' },
      h('p', { class: 'gx-hoja-titulo' }, 'En tu iPhone o iPad 📱'),
      paso('📷', 'Para las fotos', [
        '«Elegir una foto» abre tu galería (o la cámara). Para eso no hace falta dar permiso.',
        'Si no se abre nada: cierra la app del todo (desliza hacia arriba) y ábrela otra vez.',
        'Si sigue sin abrir, entra desde Safari (no desde el ícono de la pantalla de inicio) y prueba ahí.',
      ]),
      paso('🎙️', 'Para tu voz', [
        'La primera vez sale «¿Permitir el micrófono?»: toca «Permitir».',
        'Si antes dijiste que no: Ajustes › Apps › Safari › Micrófono → «Permitir» (en iOS más viejito: Ajustes › Safari › Micrófono).',
        'O en Safari: toca «aA» en la barra de la dirección › Configuración del sitio web › Micrófono › Permitir.',
      ]),
      paso('🔄', 'Si la usas desde la pantalla de inicio', [
        'Después de cambiar un permiso, cierra la app y ábrela de nuevo para que lo note.',
      ]),
      h('div', { class: 'gx-fila' }, h('button', { type: 'button', class: 'gx-boton', onclick: () => probarMicro() }, '🎙️ Probar el micrófono')),
      resultado,
      h('div', { class: 'gx-fila' }, h('button', { type: 'button', class: 'gx-boton dorado', onclick: () => capa.cerrar() }, 'Entendido ✨'))));

    async function probarMicro() {
      resultado.className = 'gx-hada-prueba';
      resultado.textContent = 'Preguntando… (si sale el aviso, toca «Permitir»)';
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        resultado.textContent = 'Aquí no se puede usar el micrófono 😿 Prueba abriendo la app en Safari.';
        resultado.classList.add('mal');
        return;
      }
      sesionDeAudio('play-and-record');
      try {
        const flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
        for (const t of flujo.getTracks()) t.stop();
        resultado.textContent = '¡Funciona! El micrófono tiene permiso ✓';
        resultado.classList.add('bien');
      } catch (e) {
        resultado.textContent = e && e.name === 'NotAllowedError'
          ? 'Todavía no tiene permiso 😿 Sigue los pasos de arriba y prueba otra vez.'
          : 'No se pudo usar el micrófono 😿 Revisa que no lo esté usando otra app.';
        resultado.classList.add('mal');
      } finally {
        sesionDeAudio('playback');
      }
    }
  });
}

// ------------------------------------------------------------------ la foto que lo despierta
// La hojita para elegir una foto (y un textito) y compartirla: así despierta Momentos.
// `subir(dataUrl, texto)` → true, o un mensaje de error. Se cumple con true si la subió.
export function fotoParaDespertar({ subir, maxTexto = 120 }) {
  return new Promise((ok) => {
    let listo = false;
    let foto = null;
    const capa = crearEncima({ clase: 'mo-capa gx-hada-capa', etiqueta: 'Tu primer momento', alCerrar: () => ok(listo), cerrarAlFondo: false });
    const previa = h('div', { class: 'mo-previa gx-hada-previa' }, h('span', { class: 'gx-hada-previa-vacia', 'aria-hidden': 'true' }, '📷'));
    const campo = h('input', { class: 'gx-campo', type: 'text', maxlength: String(maxTexto), placeholder: 'Un textito (si quieres)…' });
    const error = h('p', { class: 'mo-error', role: 'alert' });
    const despertar = h('button', { type: 'submit', class: 'gx-boton dorado', disabled: true }, 'Despertar a Momentos ⏳');
    const etiqueta = h('span', null, '📷 Elegir una foto');
    const elegir = botonFoto(etiqueta, {
      clase: 'gx-boton',
      alElegir: (dataUrl) => {
        foto = dataUrl;
        error.textContent = '';
        previa.replaceChildren(h('img', { src: dataUrl, alt: '' }));
        despertar.disabled = false;
        etiqueta.textContent = '📷 Otra foto';
      },
      alFallar: () => { error.textContent = 'Esa imagen no se pudo abrir 😿 Prueba con otra.'; },
    });
    capa.el.append(h('form', {
      class: 'gx-hoja-oscura mo-form',
      onsubmit: async (e) => {
        e.preventDefault();
        if (!foto) return;
        despertar.disabled = true;
        despertar.textContent = 'Despertando…';
        const r = await subir(foto, campo.value.trim());
        if (r === true) { listo = true; capa.cerrar(); return; }
        error.textContent = r || 'No se pudo mandar 😿 Revisa tu conexión.';
        despertar.disabled = false;
        despertar.textContent = 'Despertar a Momentos ⏳';
      },
    },
    h('p', { class: 'gx-hoja-titulo' }, 'Tu primer momento'),
    previa,
    h('div', { class: 'gx-fila' }, elegir),
    campo,
    error,
    h('div', { class: 'gx-fila' }, h('button', { type: 'button', class: 'gx-boton blanco chico', onclick: () => capa.cerrar() }, 'Ahora no'), despertar)));
  });
}
