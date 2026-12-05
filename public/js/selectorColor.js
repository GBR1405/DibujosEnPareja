// Elegir un color a mano. Es de la app (no el selector del navegador, que en iPhone y
// iPad no se deja abrir desde un botón), así que funciona igual en todos lados.
//
// Se abre con el color que ya tenías puesto: para cambiar de tono solo hay que moverlo un
// poquito, sin adivinar. Tiene:
//   - "Antes" y "Ahora", uno al lado del otro (tocar "Antes" lo devuelve);
//   - el cuadro: de lado, más o menos intenso; de arriba a abajo, más claro u oscuro;
//   - la barra del arcoíris (qué color);
//   - los tonos del mismo color, de clarito a oscuro, para tocar uno directo;
//   - el código (#ff6f91), por si lo sabes.

import { h, hoja } from './ui.js';

const HEX = /^#?([0-9a-f]{6})$/i;
const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function aRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const aHex = (r, g, b) => `#${[r, g, b].map((x) => Math.round(limitar(x, 0, 255)).toString(16).padStart(2, '0')).join('')}`;

function rgbAHsv([r, g, b]) {
  const R = r / 255; const G = g / 255; const B = b / 255;
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const d = max - min;
  let t = 0;
  if (d) {
    if (max === R) t = ((G - B) / d) % 6;
    else if (max === G) t = (B - R) / d + 2;
    else t = (R - G) / d + 4;
    t *= 60;
    if (t < 0) t += 360;
  }
  return { t, s: max ? d / max : 0, v: max };
}
function hsvAHex(t, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs(((t / 60) % 2) - 1));
  const m = v - c;
  const [r, g, b] = t < 60 ? [c, x, 0] : t < 120 ? [x, c, 0] : t < 180 ? [0, c, x] : t < 240 ? [0, x, c] : t < 300 ? [x, 0, c] : [c, 0, x];
  return aHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
// Mezcla dos colores (k = 0: el primero; 1: el segundo).
const mezclar = (a, b, k) => { const x = aRgb(a); const y = aRgb(b); return aHex(...x.map((v, i) => v + (y[i] - v) * k)); };

// Arrastrar adentro de un elemento: avisa la posición (de 0 a 1) al tocar y al mover.
function arrastrable(el, alMover) {
  let activo = null;
  const mover = (e) => {
    const r = el.getBoundingClientRect();
    alMover(limitar((e.clientX - r.left) / r.width), limitar((e.clientY - r.top) / r.height));
  };
  el.addEventListener('pointerdown', (e) => {
    activo = e.pointerId;
    try { el.setPointerCapture(e.pointerId); } catch { /* nada */ }
    mover(e);
    e.preventDefault();
  });
  el.addEventListener('pointermove', (e) => { if (e.pointerId === activo) mover(e); });
  const soltar = (e) => { if (e.pointerId === activo) activo = null; };
  el.addEventListener('pointerup', soltar);
  el.addEventListener('pointercancel', soltar);
}

// Abre el selector. `inicial`: el color de ahora. `alElegir(hex)`: cuando toca "Usar".
export function elegirColor({ inicial = '#ff6f91', alElegir }) {
  const base = HEX.test(inicial) ? `#${HEX.exec(inicial)[1].toLowerCase()}` : '#ff6f91';
  let { t, s, v } = rgbAHsv(aRgb(base));
  let actual = base;

  const ahora = h('button', { type: 'button', class: 'sc-ahora', 'aria-label': 'El color nuevo' }, h('small', null, 'Ahora'));
  const antes = h('button', { type: 'button', class: 'sc-antes', style: { background: base }, 'aria-label': 'Volver al color de antes', onclick: () => ponerHex(base) }, h('small', null, 'Antes'));
  const miraCaja = h('span', { class: 'sc-mira' });
  const caja = h('div', { class: 'sc-caja', role: 'slider', 'aria-label': 'Intensidad y luz del color' }, miraCaja);
  const miraBarra = h('span', { class: 'sc-mira' });
  const barra = h('div', { class: 'sc-barra', role: 'slider', 'aria-label': 'El color (arcoíris)' }, miraBarra);
  const tonos = h('div', { class: 'sc-tonos', role: 'group', 'aria-label': 'Tonos del mismo color' });
  const codigo = h('input', {
    type: 'text', class: 'campo sc-codigo', inputmode: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', maxlength: '7', 'aria-label': 'Código del color',
  });
  codigo.addEventListener('input', () => { const m = HEX.exec(codigo.value.trim()); if (m) ponerHex(`#${m[1].toLowerCase()}`, { sinCodigo: true }); });

  // Los tonos: el color de ahora en el medio, más clarito a la izquierda y más oscuro a la derecha.
  function pintarTonos() {
    const lista = [0.8, 0.6, 0.4, 0.2, 0, 0.18, 0.36, 0.54, 0.7].map((k, i) => (i < 4 ? mezclar(actual, '#ffffff', k) : i === 4 ? actual : mezclar(actual, '#1c1424', k)));
    tonos.replaceChildren(...lista.map((hex, i) => h('button', {
      type: 'button', class: `sc-tono ${i === 4 ? 'activo' : ''}`, style: { '--tono': hex }, 'aria-label': i < 4 ? 'Más clarito' : i > 4 ? 'Más oscuro' : 'Este', onclick: () => ponerHex(hex),
    })));
  }

  function pintar({ sinCodigo = false, sinTonos = false } = {}) {
    actual = hsvAHex(t, s, v);
    caja.style.setProperty('--tono', String(Math.round(t)));
    miraCaja.style.left = `${s * 100}%`;
    miraCaja.style.top = `${(1 - v) * 100}%`;
    miraCaja.style.setProperty('--color', actual);
    miraBarra.style.left = `${(t / 360) * 100}%`;
    miraBarra.style.setProperty('--color', hsvAHex(t, 1, 1));
    ahora.style.background = actual;
    ahora.classList.toggle('oscuro', v < 0.55 || (s > 0.6 && t > 200 && t < 290));
    if (!sinCodigo) codigo.value = actual;
    if (!sinTonos) pintarTonos();
  }
  function ponerHex(hex, opciones = {}) {
    ({ t, s, v } = rgbAHsv(aRgb(hex)));
    pintar(opciones);
  }

  // mientras arrastra, los tonos esperan a que suelte (si no, se mueven debajo del dedo)
  arrastrable(caja, (x, y) => { s = x; v = 1 - y; pintar({ sinTonos: true }); });
  arrastrable(barra, (x) => { t = Math.min(359.9, x * 360); pintar({ sinTonos: true }); });
  for (const el of [caja, barra]) el.addEventListener('pointerup', () => pintarTonos());

  const contenido = h('div', { class: 'sc' },
    h('div', { class: 'sc-vista' }, antes, ahora),
    caja,
    barra,
    h('p', { class: 'sc-titulo' }, 'Tonos de este color'),
    tonos,
    h('label', { class: 'sc-fila' }, h('span', null, 'Código'), codigo));
  pintar();
  hoja({
    titulo: 'Elige un color 🎨',
    clase: 'hoja-color',
    contenido,
    acciones: [
      { texto: 'Cancelar', clase: 'blanco' },
      { texto: 'Usar este color', clase: 'fresa', onClick: () => alElegir(actual) },
    ],
  });
}
