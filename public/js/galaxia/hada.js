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
// Como todo en la app: contorno de tinta ciruela, colores pastel, un brillito. Tiene
// alitas (que aletean), varita con estrellita y dos caritas (contenta y triste).
export function hadaSvg({ mini = false } = {}) {
  const el = h('span', { class: `gx-hada-dibujo ${mini ? 'chiquita' : ''}` });
  el.innerHTML = `<svg viewBox="0 0 140 160" aria-hidden="true" fill="none" stroke="#3a2745" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="70" cy="84" r="64" fill="url(#hadaBrillo${mini ? 'M' : ''})" stroke="none"/>
    <defs><radialGradient id="hadaBrillo${mini ? 'M' : ''}"><stop offset="0" stop-color="#fff6c9" stop-opacity=".75"/><stop offset=".55" stop-color="#ffd6f2" stop-opacity=".25"/><stop offset="1" stop-color="#cfe1ff" stop-opacity="0"/></radialGradient></defs>
    <g class="hada-ala izq">
      <path d="M64 86C40 44 8 52 16 84c5 20 30 18 48 8z" fill="#d6ebff" fill-opacity=".9"/>
      <path d="M62 96c-22 4-34 26-20 32 12 5 20-12 22-26z" fill="#ead9ff" fill-opacity=".9"/>
      <circle cx="30" cy="74" r="3" fill="#fff" stroke="none"/><circle cx="42" cy="66" r="2" fill="#fff" stroke="none"/>
    </g>
    <g class="hada-ala der">
      <path d="M76 86c24-42 56-34 48-2-5 20-30 18-48 8z" fill="#d6ebff" fill-opacity=".9"/>
      <path d="M78 96c22 4 34 26 20 32-12 5-20-12-22-26z" fill="#ead9ff" fill-opacity=".9"/>
      <circle cx="110" cy="74" r="3" fill="#fff" stroke="none"/><circle cx="98" cy="66" r="2" fill="#fff" stroke="none"/>
    </g>
    <path d="M63 124v12M77 124v12" stroke-width="4"/>
    <ellipse cx="61" cy="139" rx="6" ry="4" fill="#ff8fb1"/><ellipse cx="79" cy="139" rx="6" ry="4" fill="#ff8fb1"/>
    <path d="M70 82c-14 0-20 14-26 40 10 7 42 7 52 0-6-26-12-40-26-40z" fill="#ffb3c7"/>
    <path d="M46 116c4 4 8 4 12 0 4 4 8 4 12 0 4 4 8 4 12 0 4 4 8 4 12 0" stroke="#ff6f91" stroke-width="2.4"/>
    <path d="M62 86c4 3 12 3 16 0" stroke-width="2.4"/>
    <circle cx="70" cy="100" r="2.6" fill="#ffd86b" stroke="none"/><circle cx="70" cy="108" r="2.6" fill="#ffd86b" stroke="none"/>
    <path d="M57 92c-6 6-8 14-6 20" stroke-width="5" stroke="#ffe9dc"/><path d="M57 92c-6 6-8 14-6 20"/>
    <g class="hada-varita">
      <path d="M83 92c8-2 14-10 16-18" stroke-width="5" stroke="#ffe9dc"/><path d="M83 92c8-2 14-10 16-18"/>
      <path d="M99 74l10-20" stroke-width="3.2"/>
      <path d="M110 40l3.6 7.4 8.2 1.2-6 5.7 1.4 8.1-7.2-3.8-7.3 3.8 1.4-8.1-6-5.7 8.2-1.2z" fill="#ffd86b"/>
      <circle cx="104" cy="44" r="2" fill="#fff" stroke="none"/>
    </g>
    <circle cx="70" cy="60" r="23" fill="#ffe9dc"/>
    <path d="M47 58c0-16 10-25 23-25s23 9 23 25c-6-8-12-10-15-8-3-6-12-6-16 0-5-2-11 0-15 8z" fill="#cbb8ff"/>
    <circle cx="70" cy="30" r="8" fill="#cbb8ff"/>
    <path d="M82 31l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z" fill="#ffd86b" stroke-width="2"/>
    <g class="hada-cara-feliz">
      <ellipse cx="62" cy="62" rx="2.8" ry="3.8" fill="#3a2745" stroke="none"/><ellipse cx="78" cy="62" rx="2.8" ry="3.8" fill="#3a2745" stroke="none"/>
      <circle cx="63" cy="60.6" r="1.1" fill="#fff" stroke="none"/><circle cx="79" cy="60.6" r="1.1" fill="#fff" stroke="none"/>
      <path d="M65 70q5 4 10 0" stroke-width="2.4"/>
    </g>
    <g class="hada-cara-triste">
      <path d="M58.5 63q3.5-3 7 0M74.5 63q3.5-3 7 0" stroke-width="2.4"/>
      <path d="M65.5 72q4.5-3 9 0" stroke-width="2.4"/>
      <path d="M59 68q-2.6 3.4-2.6 5a2.6 2.6 0 0 0 5.2 0q0-1.6-2.6-5z" fill="#8fc4ff" stroke-width="1.6"/>
    </g>
    <ellipse cx="56" cy="68" rx="4" ry="2.4" fill="#ff8fb1" fill-opacity=".7" stroke="none"/><ellipse cx="84" cy="68" rx="4" ry="2.4" fill="#ff8fb1" fill-opacity=".7" stroke="none"/>
  </svg>`;
  return el;
}

// La máscara de perrito nube (Cinnamoroll, el favorito de Eli): carita blanca, ojos
// celestes, cachetes rosados, un rizo en la frente y las orejotas largas que se mecen. Va
// encima de la cabeza del hada (mismo lienzo de 140 x 160), con su elástico.
function mascaraSvg() {
  const el = h('span', { class: 'gx-hada-mascara', 'aria-hidden': 'true' });
  el.innerHTML = `<svg viewBox="0 0 140 160" fill="none" stroke="#3a2745" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
    <path d="M45 60q25-10 50 0" stroke="#ff8fb1" stroke-width="2.2"/>
    <g class="mascara-oreja izq"><path d="M52 44c-16-2-28 8-31 26-2 15 4 25 13 24 11-1 15-16 18-34z" fill="#ffffff"/><path d="M44 54c-8 2-13 9-14 18" stroke="#cfe1ff" stroke-width="2.4"/></g>
    <g class="mascara-oreja der"><path d="M88 44c16-2 28 8 31 26 2 15-4 25-13 24-11-1-15-16-18-34z" fill="#ffffff"/><path d="M96 54c8 2 13 9 14 18" stroke="#cfe1ff" stroke-width="2.4"/></g>
    <ellipse cx="70" cy="60" rx="27" ry="24" fill="#ffffff"/>
    <path d="M66 39c1-6 9-7 10-2 1 4-5 5-6 2" stroke-width="2.4"/>
    <ellipse cx="61" cy="61" rx="3.8" ry="4.8" fill="#4f8fe0" stroke="none"/><ellipse cx="79" cy="61" rx="3.8" ry="4.8" fill="#4f8fe0" stroke="none"/>
    <circle cx="62.2" cy="59.2" r="1.4" fill="#fff" stroke="none"/><circle cx="80.2" cy="59.2" r="1.4" fill="#fff" stroke="none"/>
    <ellipse cx="53.5" cy="69" rx="4.6" ry="2.6" fill="#ffb3c7" stroke="none"/><ellipse cx="86.5" cy="69" rx="4.6" ry="2.6" fill="#ffb3c7" stroke="none"/>
    <path d="M66.5 70q3.5 3 7 0" stroke-width="2.2"/>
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
  const varita = () => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width * 0.79, y: r.top + r.height * 0.3 };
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
    // va soltando polvito de hada desde la varita
    polvo = setInterval(() => { const p = varita(); chispitas(p.x, p.y, { cantidad: 2, lejos: 26, tam: 8, colores: ['#fff6c9', '#ffd6f5', '#cfe1ff'] }); }, 520);
    setTimeout(() => { const p = varita(); chispitas(p.x, p.y, { cantidad: 14, lejos: 70, tam: 13 }); }, 1450);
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
