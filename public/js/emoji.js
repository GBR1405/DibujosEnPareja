// Los íconos de Garabatos: en vez de emojis (que cambian según el teléfono), un set
// propio dibujado como el resto de la app: contorno de tinta ciruela, rellenos pastel y
// un brillito, como stickers. Así todos los ven igual.
//
//   - ICONOS: cada emoji que usa la app → su dibujo (SVG de 32 x 32).
//   - Un observador convierte solo cualquier emoji que aparezca en la pantalla (en textos,
//     botones, avisos…) en su ícono. Así no hay que tocar cada texto, y lo nuevo también.
//   - Para los dibujos en <canvas> (los globitos de la casa, la postal…): imagenIcono(),
//     dibujarConIconos() y segmentar().
//
// Si un emoji no tiene ícono, se queda como emoji.

import { carita } from './iconos.js';

const T = '#3a2745'; // la tinta
const K = {
  am: '#ffd86b', amo: '#ffc43d', fr: '#ff6f91', ro: '#ffb3c7', rj: '#ff5d6c', ce: '#8fc4ff', az: '#5e9bff',
  la: '#cbb8ff', mo: '#a98bff', me: '#7fdcc0', ve: '#7fd08a', vo: '#3f9a5a', du: '#ffc79e', na: '#ff9f5a',
  cr: '#fffdf7', bl: '#ffffff', gr: '#d6d0e2', go: '#8a8399', ma: '#d39a66', mao: '#8a5a3c', ne: '#2f2638', bo: '#7a2e46',
};

// ------------------------------------------------------------------ piezas
const svg = (cuerpo) => `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${T}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${cuerpo}</svg>`;
const c = (cx, cy, r, fill = 'none', x = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${x}/>`;
const e = (cx, cy, rx, ry, fill = 'none', x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${x}/>`;
const p = (d, fill = 'none', x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
const r = (x, y, w, h, rx, fill = 'none', ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${ex}/>`;
const SN = 'stroke="none"';
const fino = (w = 1.4) => `stroke-width="${w}"`;
// el brillito de sticker
const b = (x, y, rx = 2.4, ry = 1.3, giro = -35) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" stroke="none" opacity=".75" transform="rotate(${giro} ${x} ${y})"/>`;
const mover = (x, y, s, cuerpo) => `<g transform="translate(${x} ${y}) scale(${s})">${cuerpo}</g>`;

const CORAZON = 'M16 27.5C7.5 22 4 16.5 5.6 11.6 7.3 6.6 13.4 6.2 16 10.6 18.6 6.2 24.7 6.6 26.4 11.6 28 16.5 24.5 22 16 27.5Z';
const corazon = (fill, extra = '') => svg(p(CORAZON, fill) + b(10.6, 11.6) + extra);
const corazonChico = (x, y, s, fill = K.fr) => mover(x - 16 * s, y - 16 * s, s, p(CORAZON, fill, `stroke-width="${(2 / s).toFixed(2)}"`));
const ESTRELLA = 'M16 4.6l3.3 6.9 7.5 1-5.5 5.3 1.4 7.5L16 21.7l-6.7 3.6 1.4-7.5L5.2 12.5l7.5-1z';
const estrellaChica = (x, y, s, fill = K.amo) => mover(x - 16 * s, y - 16 * s, s, p(ESTRELLA, fill, `stroke-width="${(2 / s).toFixed(2)}"`));
const destello = (cx, cy, R, fill = K.amo) => p(`M${cx} ${cy - R}Q${cx + R * 0.2} ${cy - R * 0.2} ${cx + R} ${cy}Q${cx + R * 0.2} ${cy + R * 0.2} ${cx} ${cy + R}Q${cx - R * 0.2} ${cy + R * 0.2} ${cx - R} ${cy}Q${cx - R * 0.2} ${cy - R * 0.2} ${cx} ${cy - R}Z`, fill, fino(1.5));
const gota = (x, y, s = 1, fill = K.ce) => p(`M${x} ${y}q${-3.4 * s} ${4.6 * s} ${-3.4 * s} ${6.8 * s}a${3.4 * s} ${3.4 * s} 0 0 0 ${6.8 * s} 0q0-${2.2 * s}-${3.4 * s}-${6.8 * s}z`, fill, fino(1.6));
const nube = (fill = K.bl, x = 0, y = 0) => p(`M${8 + x} ${24 + y}a5 5 0 0 1-.6-10 6.5 6.5 0 0 1 12.4-2.6A5.6 5.6 0 1 1 24 24z`, fill);

// ---- las caritas (todas con la misma cara base)
const OJOS = {
  punto: e(11.8, 14, 1.5, 2.1, T, SN) + e(20.2, 14, 1.5, 2.1, T, SN) + c(12.3, 13.1, 0.55, '#fff', SN) + c(20.7, 13.1, 0.55, '#fff', SN),
  feliz: p('M9.6 14.6q2.2-2.8 4.4 0M18 14.6q2.2-2.8 4.4 0'),
  cerrado: p('M9.8 14.2h4M18.2 14.2h4'),
  dormido: p('M9.6 13.4q2.2 2.6 4.4 0M18 13.4q2.2 2.6 4.4 0'),
  corazon: corazonChico(11.8, 14, 0.26) + corazonChico(20.2, 14, 0.26),
  estrella: estrellaChica(11.8, 14, 0.26) + estrellaChica(20.2, 14, 0.26),
  x: p('M10.3 12.4l3 3m0-3l-3 3M18.7 12.4l3 3m0-3l-3 3'),
  espiral: c(11.8, 14, 2.4) + c(11.8, 14, 0.7, T, SN) + c(20.2, 14, 2.4) + c(20.2, 14, 0.7, T, SN),
  grandes: c(11.8, 13.6, 2.6, '#fff', fino(1.6)) + c(20.2, 13.6, 2.6, '#fff', fino(1.6)) + c(11.8, 13.9, 1.2, T, SN) + c(20.2, 13.9, 1.2, T, SN),
  guino: e(11.8, 14, 1.5, 2.1, T, SN) + p('M18 14.6q2.2-2.8 4.4 0'),
  triste: e(11.8, 14.6, 1.4, 1.9, T, SN) + e(20.2, 14.6, 1.4, 1.9, T, SN) + p('M9.4 11.4l3.4-1.4M22.6 11.4l-3.4-1.4', 'none', fino(1.6)),
  enojado: e(11.8, 14.6, 1.4, 1.7, T, SN) + e(20.2, 14.6, 1.4, 1.7, T, SN) + p('M9.4 10.4l3.8 1.6M22.6 10.4l-3.8 1.6', 'none', fino(1.8)),
  lado: c(11.8, 13.8, 2.4, '#fff', fino(1.5)) + c(20.2, 13.8, 2.4, '#fff', fino(1.5)) + c(13, 14, 1.1, T, SN) + c(21.4, 14, 1.1, T, SN),
  llanto: p('M9.6 13.4q2.2 2.6 4.4 0M18 13.4q2.2 2.6 4.4 0'),
  apretados: p('M10 12.4l3.4 1.8-3.4 1.8M22 12.4l-3.4 1.8 3.4 1.8'),
  lentes: c(11.8, 14, 3.4, 'rgba(255,255,255,.5)', fino(1.6)) + c(20.2, 14, 3.4, 'rgba(255,255,255,.5)', fino(1.6)) + p('M15.2 14h1.6', 'none', fino(1.6)) + c(11.8, 14, 1.1, T, SN) + c(20.2, 14, 1.1, T, SN),
  brillo: e(11.8, 14, 2, 2.4, T, SN) + e(20.2, 14, 2, 2.4, T, SN) + c(12.6, 12.9, 0.9, '#fff', SN) + c(21, 12.9, 0.9, '#fff', SN) + c(11.2, 15.2, 0.45, '#fff', SN) + c(19.6, 15.2, 0.45, '#fff', SN),
};
const BOCAS = {
  sonrisa: p('M11.6 19.4q4.4 4 8.8 0'),
  grande: p('M10.4 18.4h11.2q-.8 6.2-5.6 6.2t-5.6-6.2z', K.bo) + p('M13 22.8q3-1.8 6 0q-1 1.8-3 1.8t-3-1.8z', K.fr, SN),
  o: e(16, 21, 2, 2.6, K.bo),
  oChica: e(16, 21, 1.3, 1.7, K.bo),
  linea: p('M12.4 21h7.2'),
  triste: p('M11.8 22.6q4.2-3.6 8.4 0'),
  beso: p('M15 18.6q2.6.9 0 2q2.6 1.1 0 2.2'),
  lengua: p('M11.6 19.2q4.4 4 8.8 0') + p('M16.6 21.4q.2 3 2 3t1.8-3', K.fr, fino(1.4)),
  mueca: r(10.4, 18.6, 11.2, 4.6, 2, '#fff') + p('M10.4 20.9h11.2M13.2 18.6v4.6M16 18.6v4.6M18.8 18.6v4.6', 'none', fino(1.1)),
  ondulada: p('M11 21.2q1.3-1.6 2.5 0t2.5 0t2.5 0t2.5 0'),
  bostezo: e(16, 21.4, 2.8, 3.2, K.bo) + e(16, 23, 1.6, 1, K.fr, SN),
  ninguna: '',
  sonrisita: p('M13.2 19.6q2.8 2.2 5.6 0'),
};
function cara({ fondo = K.am, ojos = 'punto', boca = 'sonrisa', mejillas = true, debajo = '', encima = '' } = {}) {
  return svg(debajo + c(16, 16.4, 12.4, fondo) + b(10.6, 9.6, 3, 1.6) + OJOS[ojos] + BOCAS[boca]
    + (mejillas ? e(8.6, 19, 2.1, 1.3, '#ff8fb1', `${SN} opacity=".65"`) + e(23.4, 19, 2.1, 1.3, '#ff8fb1', `${SN} opacity=".65"`) : '') + encima);
}
const lagrima = (x, y) => gota(x, y, 0.55, K.ce);
const lagrimas = p('M10.8 17v7.4', 'none', `stroke="${K.ce}" stroke-width="2.6"`) + p('M21.2 17v7.4', 'none', `stroke="${K.ce}" stroke-width="2.6"`);
const sudor = gota(25.4, 6.4, 0.6, K.ce);
const orejasGato = (fill) => p('M6.6 12.4L7 3.6l7 4.6M25.4 12.4L25 3.6l-7 4.6', fill);
const MANO = K.am;
const manita = (x, y, s = 1, giro = 0) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${s})">${p('M-3 3.4c-1.4-1.6-1.8-4.4-.8-6.2.8-1.4 2-.8 2.2.4v-2.4c0-1.4 2-1.4 2 0v.6c0-1.4 2-1.4 2 0v.8c.2-1.2 1.9-1.1 1.9.2v3.6c0 2.6-1.8 4.6-4 4.6-1.4 0-2.4-.6-3.3-1.6z', MANO, fino(1.5 / s))}</g>`;

// ---- una manito grande (para 👋 👏 🤞 👉 ✍ 💪)
const MANO_GRANDE = 'M11 28c-3-1.8-5-5.6-5-9.6l.4-3c.4-1.5 2.6-1.5 2.8.2l.3 2.9V8.6c0-1.7 2.6-1.7 2.6 0v6.6V6.8c0-1.7 2.7-1.7 2.7 0v8.4V8c0-1.7 2.6-1.7 2.6 0v8.4l1.8-2.5c1.1-1.5 3.4-.6 2.8 1.3l-2.6 7.6C19.2 25.8 17 28 13.8 28z';

// el gatito y el mapache son las mismas caritas de la app
const animalito = (tipo, color) => carita(tipo, color).replace('class="carita"', 'xmlns="http://www.w3.org/2000/svg"');

// ------------------------------------------------------------------ los íconos
export const ICONOS = {
  // ---- corazones
  '💛': corazon(K.amo),
  '❤': corazon(K.rj),
  '♥': corazon(K.rj),
  '💚': corazon(K.ve),
  '🤍': corazon(K.bl),
  '💜': corazon(K.mo),
  '💖': corazon(K.fr, destello(25.5, 6.5, 3.4, K.am) + destello(6, 23, 2.4, K.am)),
  '💗': svg(p('M16 25.4C9 20.8 6.2 16.2 7.5 12.2 8.9 8.1 13.9 7.8 16 11.4 18.1 7.8 23.1 8.1 24.5 12.2 25.8 16.2 23 20.8 16 25.4Z', K.ro) + p('M16 21.4c-3.6-2.5-5-4.9-4.3-7 .7-2.1 3.2-2.3 4.3-.4 1.1-1.9 3.6-1.7 4.3.4.7 2.1-.7 4.5-4.3 7z', K.fr, fino(1.5)) + p('M3.6 9.4l2 1.2M28.4 9.4l-2 1.2M5 20l2-.8M27 20l-2-.8', 'none', fino(1.6))),
  '💕': svg(mover(-2, 4, 0.72, p(CORAZON, K.fr, 'stroke-width="2.8"')) + mover(11, -1, 0.56, p(CORAZON, K.ro, 'stroke-width="3.4"')) + b(7, 14, 2, 1)),
  '💞': svg(mover(-1, 6, 0.62, p(CORAZON, K.fr, 'stroke-width="3.2"')) + mover(11, 0, 0.56, p(CORAZON, K.ro, 'stroke-width="3.4"')) + p('M25 26q4-6-1-10M7 4q-4 6 1 10', 'none', `stroke-dasharray="2 2.6" ${fino(1.5)}`)),
  '💝': svg(p(CORAZON, K.fr) + p('M16 10.6v16.6M5.6 15.4h20.8', 'none', `stroke="${K.amo}" stroke-width="2.6"`) + p('M16 10.4c-2-3-5.6-3.8-5-1.4.4 1.6 3.4 1.8 5 1.4 1.6.4 4.6.2 5-1.4.6-2.4-3-1.6-5 1.4z', K.amo, fino(1.5))),
  '💋': svg(p('M4.4 15.6c2.6-3.6 6.6-5.6 9-4 1.2.8 2.4.8 3.6 0 2.4-1.6 6.4.4 9 4-3 4.8-6.8 7-11 7s-7.6-2.2-10.6-7z', K.fr) + p('M4.4 15.6q11.6 2.4 23.2 0', 'none', fino(1.6)) + b(9, 13.4, 2, 0.9)),
  '💌': svg(r(4, 8, 24, 17, 3, K.cr) + p('M4.6 9.4L16 18l11.4-8.6') + mover(10.4, 12.6, 0.35, p(CORAZON, K.fr, 'stroke-width="4.4"'))),
  // ---- estrellas y brillos
  '✨': svg(destello(13, 15, 9, K.amo) + destello(25, 7, 4.2, K.am) + destello(24.5, 24.5, 3.4, K.ro)),
  '⭐': svg(p(ESTRELLA, K.amo) + b(12.4, 11.4, 2, 1)),
  '🌟': svg(p('M16 1.6v2.6M30 13l-2.4.8M2 13l2.4.8M24.6 28.4l-1.4-2.2M7.4 28.4l1.4-2.2', 'none', `stroke="${K.amo}" stroke-width="2.4"`) + p(ESTRELLA, K.am) + b(12.4, 11.4, 2, 1)),
  '💫': svg(p('M4 22q4-12 16-12', 'none', `stroke="${K.la}" stroke-width="3"`) + mover(10, 2, 0.6, p(ESTRELLA, K.amo, 'stroke-width="3.3"')) + destello(7, 9, 2.6, K.am)),
  '🌠': svg(p('M3 27L14 16', 'none', `stroke="${K.ce}" stroke-width="3.4"`) + p('M6 29l6-6M2 24l5-5', 'none', `stroke="${K.la}" stroke-width="1.6"`) + mover(10, 2, 0.66, p(ESTRELLA, K.amo, 'stroke-width="3"'))),
  // ---- el cielo
  '☁': svg(nube(K.bl) + b(11, 13, 2, 1.1)),
  '🌧': svg(nube(K.gr, 0, -5) + p('M10 23l-1.6 4M16 23l-1.6 4M22 23l-1.6 4', 'none', `stroke="${K.az}" stroke-width="2.2"`)),
  '❄': svg(p('M16 4v24M5.6 10l20.8 12M26.4 10L5.6 22M13 6.6l3 2.6 3-2.6M13 25.4l3-2.6 3 2.6', 'none', `stroke="${K.az}" stroke-width="2.4"`)),
  '☀': svg(c(16, 16, 6.6, K.amo) + p('M16 3v3.4M16 25.6V29M3 16h3.4M25.6 16H29M6.8 6.8l2.4 2.4M22.8 22.8l2.4 2.4M6.8 25.2l2.4-2.4M22.8 9.2l2.4-2.4', 'none', `stroke="${K.amo}" stroke-width="2.4"`) + b(13.6, 13.4, 1.8, 1)),
  '🌤': svg(c(12, 12, 6, K.amo) + p('M12 2.6v2.4M2.6 12H5M5.4 5.4l1.7 1.7M18.6 5.4l-1.7 1.7', 'none', `stroke="${K.amo}" stroke-width="2.2"`) + nube(K.bl, 3, 3)),
  '🌙': svg(p('M20.6 4.4a11.6 11.6 0 1 0 7 17.2A9.4 9.4 0 1 1 20.6 4.4z', K.am) + b(9.6, 12.6, 2, 1.1) + destello(26, 8, 2.4, K.am)),
  '☾': svg(p('M20.6 4.4a11.6 11.6 0 1 0 7 17.2A9.4 9.4 0 1 1 20.6 4.4z', K.am)),
  '🌈': svg(p('M3.6 24a12.4 12.4 0 0 1 24.8 0', 'none', `stroke="${K.fr}" stroke-width="3.6"`) + p('M7.4 24a8.6 8.6 0 0 1 17.2 0', 'none', `stroke="${K.amo}" stroke-width="3.4"`) + p('M11 24a5 5 0 0 1 10 0', 'none', `stroke="${K.ce}" stroke-width="3.2"`) + e(6.4, 25, 4.6, 2.9, K.bl, fino(1.6)) + e(25.6, 25, 4.6, 2.9, K.bl, fino(1.6))),
  '🌌': svg(r(3, 3, 26, 26, 6, '#2b2a6e') + p('M4 22q12-4 24-14', 'none', `stroke="${K.la}" stroke-width="4" opacity=".6"`) + destello(10, 10, 2.6, K.am) + destello(22, 22, 2, K.bl) + c(22, 9, 0.9, K.bl, SN) + c(9, 21, 0.9, K.bl, SN)),
  '🪐': svg(c(16, 16, 8, K.la) + p('M3.6 21c-1.6-2.8 4.4-6.8 12.4-9s14.4-2.4 16 .4', 'none', `stroke="${K.amo}" stroke-width="2.6"`) + p('M28.4 11c1.6 2.8-4.4 6.8-12.4 9', 'none', `stroke="${K.amo}" stroke-width="2.6"`) + b(12.6, 11.6, 2, 1.1)),
  '🌆': svg(r(3, 4, 26, 24, 5, '#ffb59a') + c(16, 17, 5, K.am, SN) + p('M4 28V18h5v-4h5v6h4v-8h5v6h5v10z', K.mo, fino(1.6))),
  '💧': svg(p('M16 3.6Q7.6 14 7.6 19.4a8.4 8.4 0 0 0 16.8 0Q24.4 14 16 3.6z', K.ce) + b(12.6, 18.4, 1.6, 2.4, 20)),
  '🔥': svg(p('M16 29c-5.6 0-9-3.8-9-8.6 0-5 4.2-7.4 4.2-12.4 2.6 1.2 4 3.6 4 6 1-1.6 1.6-4 1.2-7 4.6 2.8 7.6 7.4 7.6 13.4 0 4.8-3.4 8.6-8 8.6z', K.na) + p('M16 28c-2.4 0-4-1.8-4-4.2 0-2.6 2.2-3.8 2.4-6.4 2.8 1.6 5.6 3.6 5.6 6.6 0 2.4-1.6 4-4 4z', K.am, fino(1.5))),
  '🌀': svg(p('M16 16m-2 0a2 2 0 1 1 4 0 4 4 0 1 1-8 0 6 6 0 1 1 12 0 8 8 0 1 1-16 0 10 10 0 0 1 10-10', 'none', `stroke="${K.az}" stroke-width="2.6"`)),
  // ---- plantitas
  '🌱': svg(p('M16 28V16', 'none', `stroke="${K.vo}" stroke-width="2.4"`) + p('M16 17c-1-5-5.6-7-10-6 .4 4.6 4.6 7.4 10 6z', K.ve) + p('M16 15.4c.6-5 5-7.6 9.8-7 .2 4.8-4.2 8-9.8 7z', K.me) + p('M10 28h12', 'none', `stroke="${K.mao}" stroke-width="2.4"`)),
  '🌿': svg(p('M8 28C10 18 15 10 25 4', 'none', `stroke="${K.vo}" stroke-width="2.2"`) + e(12.5, 15, 3.4, 1.9, K.ve, 'transform="rotate(-55 12.5 15)"') + e(17.6, 10.6, 3.4, 1.9, K.me, 'transform="rotate(-35 17.6 10.6)"') + e(17.4, 19, 3.4, 1.9, K.ve, 'transform="rotate(-15 17.4 19)"') + e(22.6, 13.6, 3.2, 1.8, K.me, 'transform="rotate(5 22.6 13.6)"')),
  '🌸': svg([0, 72, 144, 216, 288].map((a) => e(16, 9.4, 4.2, 5.4, K.ro, `transform="rotate(${a} 16 16)"`)).join('') + c(16, 16, 3, K.am) + b(13, 9.4, 1.6, 0.9)),
  '🌺': svg([0, 72, 144, 216, 288].map((a) => e(16, 9.2, 4.6, 5.8, K.fr, `transform="rotate(${a} 16 16)"`)).join('') + c(16, 16, 2.4, K.am) + p('M16 16l4-6', 'none', fino(1.4))),
  '💐': svg(p('M11 18l5 10 5-10z', K.la) + c(11, 11, 4, K.ro) + c(21, 11, 4, K.am) + c(16, 7, 4, K.fr) + c(16, 15, 3.6, K.ce) + p('M13.4 23.6h5.2', 'none', `stroke="${K.fr}" stroke-width="2.4"`)),
  '🌴': svg(p('M16 29q2-9 0-16', 'none', `stroke="${K.mao}" stroke-width="3"`) + p('M16 13C12 8 6 8 3 11c4-1 8 0 13 2zM16 13c4-5 10-5 13-2-4-1-8 0-13 2zM16 13c-1-5 1-9 5-11-2 4-3 7-5 11zM16 13c-3-4-8-5-10-3', K.ve, fino(1.6))),
  '🪴': svg(p('M9 19h14l-2 9H11z', K.na) + p('M16 19c-1-6-4-9-9-9 0 5 3 8 9 9zM16 19c1-7 5-11 10-11 0 6-4 10-10 11z', K.ve) + p('M16 19V9', 'none', `stroke="${K.vo}"`)),
  '🎄': svg(p('M16 3l7 9h-3l5 7h-3l5 7H5l5-7H7l5-7H9z', K.ve) + r(14, 26, 4, 3, 1, K.mao) + c(13, 14, 1.2, K.rj, SN) + c(19, 19, 1.2, K.am, SN) + c(12, 22, 1.2, K.ce, SN) + c(21, 23, 1.2, K.fr, SN) + destello(16, 3.4, 2.4, K.amo)),
  // ---- comida
  '☕': svg(p('M6 12h16v7a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z', K.cr) + p('M22 14h2a3 3 0 0 1 0 6h-2.4') + p('M10 4.6q-1.4 2 0 3.6M15 4.6q-1.4 2 0 3.6', 'none', `stroke="${K.go}" ${fino(1.6)}`) + p('M7.4 15h13.2', 'none', `stroke="${K.mao}" stroke-width="2.4"`) + b(10, 19, 1.6, 0.9)),
  '🍰': svg(p('M4 22l18-12 6 6v8H4z', K.cr) + p('M4 22l18-12 6 6', K.ro) + p('M4 22h24', 'none') + c(22, 7, 2.4, K.rj) + p('M4 26h24', 'none', `stroke="${K.ro}" stroke-width="2"`)),
  '🍫': svg(r(6, 4, 20, 24, 3, K.mao) + p('M6 12h20M6 20h20M16 4v24', 'none', `stroke="#6b4429" ${fino(1.5)}`) + p('M6 20l20-8v16H6z', K.la, fino(1.6)) + b(10, 8, 1.6, 0.9)),
  '🍓': svg(p('M16 29c-6-3-10-9-9-15 1-4 5-5 9-3 4-2 8-1 9 3 1 6-3 12-9 15z', K.rj) + p('M10 9l2-4 2 2 2-4 2 4 2-2 2 4', K.ve, fino(1.6)) + [[12, 16], [19, 15], [16, 20], [12, 22], [20, 21]].map(([x, y]) => e(x, y, 0.6, 0.9, K.am, SN)).join('') + b(11, 13, 1.6, 0.9)),
  '🍪': svg(c(16, 16, 12, K.ma) + [[11, 11], [20, 10], [13, 19], [21, 18], [17, 24], [9, 16]].map(([x, y]) => c(x, y, 1.6, K.mao, SN)).join('') + b(10.5, 8.6, 2, 1)),
  '🥞': svg(e(16, 24, 12, 3.4, K.ma) + e(16, 19, 11, 3.2, K.du) + e(16, 14, 10, 3, K.ma) + p('M12 12h8l-1 4', K.am, fino(1.5)) + p('M8 14q0 4 1 8', 'none', `stroke="${K.amo}" stroke-width="2.2"`)),
  '🧁': svg(p('M8 17h16l-2 11H10z', K.ce) + p('M10 17c-3 0-3-5 1-5 0-4 4-6 6-3 2-3 7-1 6 3 4 0 4 5 1 5z', K.ro) + p('M12 20l1 8M16 20v8M20 20l-1 8', 'none', fino(1.3)) + c(17, 6.6, 1.8, K.rj)),
  '🍝': svg(p('M4 17h24a12 9 0 0 1-24 0z', K.cr) + p('M7 17q2-6 5 0t5 0t5 0t4 0', K.am, fino(1.6)) + c(13, 13, 2, K.rj) + c(19, 13, 1.8, K.rj) + p('M22 4l-4 10M26 6l-6 9', 'none', `stroke="${K.go}" ${fino(1.6)}`)),
  '🍷': svg(p('M9 4h14q1 9-7 11-8-2-7-11z', K.bl) + p('M9.6 9h12.8q-.4 5-6.4 6-6-1-6.4-6z', K.bo, SN) + p('M16 15v10M11 28h10')),
  '🫖': svg(p('M7 25.4h18c1.8-6.6-1.6-12.4-9-12.4S5.2 18.8 7 25.4z', K.ce) + p('M11 13.2q5-5.4 10 0', K.ro, fino(1.6)) + c(16, 8.2, 1.6, K.ro, fino(1.5)) + p('M24.6 18.6l4.6-4.4', 'none', fino(2.6)) + p('M7.4 16.4q-4.8-.4-4.2 4.4.4 2.4 3.8 2.6', 'none') + p('M9 19.6h14', 'none', `stroke="${K.cr}" stroke-width="2"`) + b(11, 17, 1.6, 0.9)),
  '🥪': svg(p('M4.6 25L16 6.6 27.4 25z', K.du) + p('M8.6 22.4L16 10.6l7.4 11.8z', K.cr, fino(1.4)) + p('M7.4 19.6h17.2', 'none', `stroke="${K.ve}" stroke-width="2.6"`) + p('M8.8 17h14.4', 'none', `stroke="${K.rj}" stroke-width="2.2"`)),
  '🍿': svg(p('M7 13h18l-3 15H10z', K.cr) + p('M11 13l1 15M16 13v15M21 13l-1 15', 'none', `stroke="${K.rj}" stroke-width="2.2"`) + [[9, 11], [13, 8], [18, 8], [22, 11], [16, 11], [11, 6], [20, 5]].map(([x, y]) => c(x, y, 2.6, K.cr, fino(1.4))).join('')),
  '🥤': svg(p('M9 10h14l-2 18H11z', K.fr) + r(8, 8, 16, 3, 1.5, K.cr) + p('M17 8l3-6h4', 'none', `stroke="${K.ce}" stroke-width="2.4"`) + p('M10 16h12', 'none', `stroke="${K.cr}" stroke-width="2"`)),
  '🧋': svg(p('M9 11h14l-2 17H11z', K.du) + r(8, 9, 16, 3, 1.5, K.cr) + [[13, 24], [17, 25], [19, 22], [14, 21]].map(([x, y]) => c(x, y, 1.5, K.ne, SN)).join('') + p('M18 9l2-7', 'none', `stroke="${K.ro}" stroke-width="2.6"`)),
  '🧃': svg(r(8, 7, 14, 21, 3, K.ve) + r(11, 13, 8, 9, 2, K.cr) + p('M18 7V3h4', 'none', `stroke="${K.fr}" stroke-width="2.2"`) + c(15, 17.6, 2.2, K.amo, SN)),
  '🍬': svg(e(16, 16, 7, 5.6, K.fr) + p('M9 16L3 11v10zM23 16l6-5v10z', K.ro) + p('M13 12q2 4 0 8M18 12q2 4 0 8', 'none', `stroke="${K.cr}" stroke-width="1.8"`)),
  '🥐': svg(p('M3 20c2-8 8-12 13-12s11 4 13 12c-3 1-5-1-6-3-1 3-4 4-7 4s-6-1-7-4c-1 2-3 4-6 3z', K.amo) + p('M12 10l2 10M20 10l-2 10', 'none', `stroke="${K.ma}" ${fino(1.6)}`)),
  '🍳': svg(c(14, 17, 10, K.go) + p('M23 22l6 6', 'none', `stroke="${K.ne}" stroke-width="3.4"`) + p('M8 16c0-4 4-5 6-3 3-2 7 0 6 4 0 3-4 5-7 4-3 1-5-2-5-5z', K.bl, fino(1.6)) + c(14, 16.6, 2.6, K.amo)),
  '🍽': svg(c(16, 17, 9, K.bl) + c(16, 17, 5.6, 'none', `stroke="${K.gr}"`) + p('M3 6v8M5 6v8M3 10h2M4 14v14M28 6c-2 2-2 6 0 8v14', 'none', fino(1.6))),
  // ---- cositas de la app
  '✏': svg(p('M6 26l1.4-6L21 6.4l4.6 4.6L12 24.6z', K.amo) + p('M21 6.4l2-2a2.4 2.4 0 0 1 3.4 0l1.2 1.2a2.4 2.4 0 0 1 0 3.4l-2 2', K.fr) + p('M7.4 20l4.6 4.6M6 26l1.4-6 4.6 4.6z', K.du, fino(1.6)) + p('M18.6 8.8l4.6 4.6', 'none', fino(1.6))),
  '🪙': svg(c(16, 16, 12, K.amo) + c(16, 16, 8.4, K.am, fino(1.6)) + p('M16 11v10M13 13.4h4.4a1.8 1.8 0 0 1 0 3.6h-2.8a1.8 1.8 0 0 0 0 3.6H19', 'none', `stroke="#b8860b" ${fino(1.6)}`) + b(10, 9.4, 2, 1)),
  '🧊': svg(p('M5.6 11L16 5.8 26.4 11 16 16.2z', '#eefaff') + p('M5.6 11L16 16.2v11L5.6 22z', '#b4e2ff') + p('M26.4 11L16 16.2v11L26.4 22z', '#80c6f4') + p('M8.6 14.4v5', 'none', 'stroke="#fff" stroke-width="2.2"') + p('M19 23.6l4-2', 'none', 'stroke="#fff" stroke-width="1.8" opacity=".7"') + destello(25.6, 5.4, 3.4, K.bl)),
  '🎟': svg(p('M4 9h24v4a3 3 0 0 0 0 6v4H4v-4a3 3 0 0 0 0-6z', K.fr) + p('M20 9v14', 'none', `stroke-dasharray="2 2.2" ${fino(1.5)}`) + estrellaChica(12, 16, 0.3, K.am)),
  '🎨': svg(p('M16 4C9 4 4 9 4 15.4 4 22 9 28 15 28c2.6 0 3-2 2-3.6-1-1.6 0-3.4 2-3.4h3c3.4 0 6-2.6 6-6C28 8.6 22.6 4 16 4z', K.cr) + c(10, 14, 2, K.fr) + c(14, 9, 2, K.amo) + c(20, 9, 2, K.ce) + c(24, 14, 2, K.ve) + c(10.6, 20.4, 2, K.la)),
  '📷': svg(r(4, 9, 24, 17, 4, K.la) + p('M11 9l2-3.4h6L21 9', K.la) + c(16, 17.4, 5.2, K.cr) + c(16, 17.4, 2.4, K.ce) + c(24, 13, 1.2, K.am, SN) + b(9, 13, 1.6, 0.9)),
  '📸': svg(r(4, 10, 24, 16, 4, K.la) + p('M11 10l2-3.4h6L21 10', K.la) + c(16, 18, 5, K.cr) + c(16, 18, 2.2, K.ce) + destello(26, 5, 3.4, K.am)),
  '🏠': svg(p('M5 15L16 5l11 10', K.fr) + p('M8 13.4V27h16V13.4', K.cr) + r(13.6, 19, 4.8, 8, 1.2, K.du) + r(19, 16, 3, 3, 0.8, K.ce, fino(1.4)) + p('M21 6v4', 'none', fino(2.4))),
  '💭': svg(p('M8 18a5 5 0 0 1 0-10 7 7 0 0 1 13-2 6 6 0 1 1 3 12z', K.bl) + c(9, 23, 2.2, K.bl) + c(5, 27.4, 1.3, K.bl)),
  '💬': svg(p('M6 5h20a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3H14l-6 5v-5H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z', K.bl) + c(11, 13.4, 1.3, T, SN) + c(16, 13.4, 1.3, T, SN) + c(21, 13.4, 1.3, T, SN)),
  '⏳': svg(p('M8 4h16M8 28h16') + p('M9.6 4c0 6 6.4 8 6.4 12 0-4 6.4-6 6.4-12zM9.6 28c0-6 6.4-8 6.4-12 0 4 6.4 6 6.4 12z', '#e6f3ff') + p('M12 26q4-3 8 0z', K.amo, fino(1.3)) + p('M13 7.6h6l-3 4z', K.amo, fino(1.3))),
  '⏰': svg(c(16, 18, 10, K.cr) + p('M16 12v6l4 2.6', 'none', fino(2.2)) + p('M4.6 9.4a4 4 0 0 1 5.4-5.4M27.4 9.4a4 4 0 0 0-5.4-5.4', K.ro) + p('M9 27l-2 2M23 27l2 2')),
  '🕰': svg(p('M6 28V14a10 10 0 0 1 20 0v14z', K.ma) + c(16, 14, 6.4, K.cr) + p('M16 10.4V14l2.4 1.6', 'none', fino(1.8)) + r(12, 22, 8, 3, 1.2, K.amo, fino(1.4))),
  '🔭': svg(p('M4 14l18-8 3 6-18 8z', K.la) + p('M22 6l3-1.4 3 6L25 12', K.amo) + p('M12 17l-4 11M14 17l4 11', 'none', `stroke="${K.mao}" stroke-width="2.2"`) + b(9, 13, 2, 0.9, -24)),
  '🎲': svg(r(5, 5, 22, 22, 5, K.cr) + [[10.6, 10.6], [21.4, 10.6], [16, 16], [10.6, 21.4], [21.4, 21.4]].map(([x, y]) => c(x, y, 1.8, K.fr, SN)).join('') + b(9, 8, 1.6, 0.8)),
  '🎁': svg(r(5, 12, 22, 16, 2.4, K.fr) + r(3.6, 9, 24.8, 5, 2, K.ro) + p('M16 9v19', 'none', `stroke="${K.amo}" stroke-width="3"`) + p('M16 9c-3-5-8-6-7.6-2.4.4 2.6 4.8 2.6 7.6 2.4 2.8.2 7.2.2 7.6-2.4C24 3 19 4 16 9z', K.amo, fino(1.6))),
  '🧠': svg(p('M16 6.6c-2-2.6-6.6-2-7.4 1.4-3.4.4-4.8 4-3 6.6-2 2.6-.6 6.4 2.6 7 .4 3.4 4.4 5 7.8 3', K.ro) + p('M16 6.6c2-2.6 6.6-2 7.4 1.4 3.4.4 4.8 4 3 6.6 2 2.6.6 6.4-2.6 7-.4 3.4-4.4 5-7.8 3V6.6z', K.ro) + p('M10 12q2 2 0 4M22 12q-2 2 0 4M12 20q2-1 3 1M20 20q-2-1-3 1', 'none', fino(1.4))),
  '✂': svg(c(8, 23, 4, K.fr) + c(24, 23, 4, K.fr) + p('M10.6 20L23 4M21.4 20L9 4', 'none', `stroke="${K.go}" stroke-width="2.4"`)),
  '🚪': svg(r(7, 3, 18, 25, 2, K.ma) + r(10, 6, 12, 8, 1.4, K.du, fino(1.4)) + r(10, 17, 12, 8, 1.4, K.du, fino(1.4)) + c(20.6, 16, 1.2, K.amo) + p('M4 28h24')),
  '🎵': svg(p('M12 24V7l12-3v16', 'none', fino(2.4)) + e(9, 24, 4, 3.2, K.mo, 'transform="rotate(-20 9 24)"') + e(21, 20.4, 4, 3.2, K.mo, 'transform="rotate(-20 21 20.4)"')),
  '🎶': svg(p('M10 25V9l6-2v14', 'none', fino(2.2)) + e(7.6, 25, 3.2, 2.6, K.fr, 'transform="rotate(-20 7.6 25)"') + e(13.6, 21, 3.2, 2.6, K.fr, 'transform="rotate(-20 13.6 21)"') + p('M22 22V8l6-2v4', 'none', fino(2.2)) + e(19.6, 22, 3.2, 2.6, K.ce, 'transform="rotate(-20 19.6 22)"')),
  '🎬': svg(r(4, 12, 24, 15, 2.4, K.ne) + p('M4 12l1.4-6 22.6 0-1.4 6z', K.cr) + p('M9 6l-2 6M15 6l-2 6M21 6l-2 6', 'none', fino(1.8)) + p('M8 18h16M8 22h10', 'none', `stroke="${K.cr}" ${fino(1.6)}`)),
  '⏸': svg(c(16, 16, 12, K.la) + r(11.4, 10, 3, 12, 1.2, T, SN) + r(17.6, 10, 3, 12, 1.2, T, SN)),
  '🧺': svg(p('M4 14h24l-3 13H7z', K.ma) + p('M9 14q7-12 14 0', 'none', `stroke="${K.mao}" stroke-width="2.4"`) + p('M6 19h20M11 14l1 13M16 14v13M21 14l-1 13', 'none', `stroke="${K.mao}" ${fino(1.4)}`) + p('M3 14h26', 'none', fino(2.4))),
  '🎙': svg(r(11, 3, 10, 16, 5, K.la) + p('M7 14a9 9 0 0 0 18 0M16 23v5M11 28h10', 'none') + p('M11 9h4M11 13h4', 'none', fino(1.4)) + b(14, 6.4, 1.4, 0.8)),
  '🖼': svg(r(4, 5, 24, 22, 3, K.ma) + r(8, 9, 16, 14, 1.4, K.ce) + p('M8 23l5-7 4 5 3-3 4 5z', K.ve, fino(1.4)) + c(19, 13, 1.8, K.am, fino(1.2))),
  '🚀': svg(p('M16 3c5 4 7 10 5 18h-10C9 13 11 7 16 3z', K.cr) + c(16, 12, 2.8, K.ce) + p('M11 17l-5 5 5 0M21 17l5 5-5 0', K.fr, fino(1.6)) + p('M13 21q3 8 6 0', K.amo, fino(1.6))),
  '📖': svg(p('M16 8c-4-3-9-3-12-1v18c3-2 8-2 12 1z', K.cr) + p('M16 8c4-3 9-3 12-1v18c-3-2-8-2-12 1z', K.cr) + p('M16 8v18') + p('M7 12h5M7 16h5M20 12h5M20 16h5', 'none', `stroke="${K.gr}" ${fino(1.6)}`)),
  '📚': svg(r(4, 8, 6, 20, 1.4, K.fr) + r(10, 5, 6, 23, 1.4, K.ce) + p('M17 9l5-2 6 19-5 2z', K.amo) + p('M3 28h26')),
  '🏆': svg(p('M9 4h14v7a7 7 0 0 1-14 0z', K.amo) + p('M9 7H5q0 6 5 7M23 7h4q0 6-5 7', 'none') + p('M16 18v5M10 28h12l-1-5H11z', K.amo) + estrellaChica(16, 10, 0.26, K.cr) + b(12, 8, 1.4, 0.8)),
  '📅': svg(r(4, 6, 24, 22, 3, K.cr) + p('M4 13h24', 'none') + r(4, 6, 24, 7, 3, K.fr) + p('M10 3v6M22 3v6') + [[10, 18], [16, 18], [22, 18], [10, 23], [16, 23]].map(([x, y]) => c(x, y, 1.2, K.go, SN)).join('')),
  '🔍': svg(c(13, 13, 8, '#e6f3ff') + p('M19 19l8 8', 'none', fino(3)) + b(10, 10, 2, 1)),
  '🛍': svg(p('M6 10h14l1 18H5z', K.fr) + p('M14 13h13l1 15H13z', K.ce) + p('M9 13V9a4 4 0 0 1 8 0v4M18 15v-3a3 3 0 0 1 6 0v3', 'none')),
  '📦': svg(p('M4 10l12-5 12 5v13l-12 6-12-6z', K.ma) + p('M4 10l12 5 12-5M16 15v14', 'none') + p('M9 7.6l12 5', 'none', `stroke="${K.du}" stroke-width="2.6"`)),
  '🕯': svg(r(11, 12, 10, 16, 2, K.cr) + p('M16 12V9', 'none') + p('M16 2.6q-3 3.4 0 6 3-2.6 0-6z', K.amo, fino(1.4)) + p('M11 16q2 2 0 4', 'none', `stroke="${K.gr}" ${fino(1.4)}`)),
  '📮': svg(p('M8 28V12a8 8 0 0 1 16 0v16z', K.rj) + r(11, 12, 10, 3, 1.4, K.ne, SN) + p('M6 28h20')),
  '🔔': svg(p('M8.5 22.5V15a7.5 7.5 0 0 1 15 0v7.5l2.2 2.7H6.3z', K.amo) + p('M13.3 27.5a2.9 2.9 0 0 0 5.4 0M16 5v2.5') + b(12, 12, 1.4, 2.2, 20)),
  '🔕': svg(p('M8.5 22.5V15a7.5 7.5 0 0 1 15 0v7.5l2.2 2.7H6.3z', K.gr) + p('M13.3 27.5a2.9 2.9 0 0 0 5.4 0M5 5l22 22', 'none')),
  '🔒': svg(r(7, 14, 18, 14, 3, K.amo) + p('M11 14V10a5 5 0 0 1 10 0v4', 'none', fino(2.4)) + c(16, 21, 1.8, T, SN)),
  '🛋': svg(r(6, 14, 20, 8, 3, K.ce) + r(3, 15, 5, 10, 2, K.ce) + r(24, 15, 5, 10, 2, K.ce) + r(7, 10, 18, 7, 3, K.ce) + p('M6 25v3M26 25v3')),
  '🎹': svg(r(3, 9, 26, 15, 2.4, K.cr) + p('M7.6 9v15M12.2 9v15M16.8 9v15M21.4 9v15M26 9v15', 'none', fino(1.3)) + [6.2, 10.8, 19.9, 24.5].map((x) => r(x - 1, 9, 2.6, 8, 0.6, K.ne, SN)).join('')),
  '🕹': svg(r(4, 20, 24, 8, 3, K.la) + p('M16 20v-9', 'none', fino(2.6)) + c(16, 8, 4, K.fr) + c(23, 24, 1.6, K.amo, fino(1.3))),
  '🎮': svg(p('M8 9h16a6 6 0 0 1 6 7l-1 6a3.4 3.4 0 0 1-6 1.6L21 21H11l-2 2.6A3.4 3.4 0 0 1 3 22l-1-6a6 6 0 0 1 6-7z', K.la) + p('M9 13v5M6.5 15.5h5', 'none') + c(21, 14, 1.4, K.fr, SN) + c(24, 17, 1.4, K.amo, SN)),
  '🖌': svg(p('M20 4l8 8-9 9-8-8z', K.ce) + p('M11 13l8 8-3 3c-3 3-8 3-11 4 1-3 1-8 4-11z', K.fr) + p('M18 6l8 8', 'none', fino(1.4))),
  '🖍': svg(p('M8 26l-2-2 14-14 4 4-14 14z', K.fr) + p('M20 10l3-5 4 4-5 3', K.ro) + p('M11 21l4-4', 'none', `stroke="${K.cr}" ${fino(1.4)}`)),
  '📺': svg(r(4, 8, 24, 17, 3, K.la) + r(7, 11, 18, 11, 1.8, K.ce) + p('M12 3l4 5 4-5M10 28h12', 'none') + b(10, 14, 1.6, 0.9)),
  '🐠': svg(p('M4 16c4-7 14-8 19-1-5 7-15 6-19 1z', K.amo) + p('M23 15l6-5v12z', K.na) + p('M11 11q2 5 0 9M15 10q2 6 0 11', 'none', `stroke="${K.na}" ${fino(1.6)}`) + c(8.6, 14.4, 1.2, T, SN)),
  '🪞': svg(e(16, 13, 8, 10, '#dff1ff') + p('M16 23v5M11 28h10') + p('M12 9l4-3M12 14l7-6', 'none', `stroke="#fff" stroke-width="2"`)),
  '🫙': svg(p('M9 10h14v14a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z', '#e6f3ff') + r(10, 5, 12, 5, 1.6, K.ma) + destello(14, 19, 3, K.am) + destello(19, 23, 2, K.ro)),
  '🎧': svg(p('M5 20v-4a11 11 0 0 1 22 0v4', 'none', fino(2.4)) + r(3, 18, 6, 9, 2.6, K.fr) + r(23, 18, 6, 9, 2.6, K.fr)),
  '🪵': svg(r(3, 11, 24, 10, 5, K.ma) + e(26, 16, 3.4, 5, K.du) + e(26, 16, 1.4, 2.2, 'none', fino(1.3)) + p('M7 14h10M9 18h10', 'none', `stroke="${K.mao}" ${fino(1.4)}`)),
  '⚠': svg(p('M16 4L3 27h26z', K.amo) + p('M16 12v7', 'none', fino(2.6)) + c(16, 23, 1.4, T, SN)),
  '📱': svg(r(9, 3, 14, 26, 3.4, K.la) + r(11.4, 6.4, 9.2, 17, 1.4, K.ce, fino(1.4)) + p('M15 26h2', 'none', fino(2))),
  '📲': svg(r(11, 3, 13, 26, 3.4, K.la) + r(13.2, 6.4, 8.6, 17, 1.4, K.ce, fino(1.4)) + p('M3 16h7M7 13l3 3-3 3', 'none', `stroke="${K.fr}" stroke-width="2.4"`)),
  '💻': svg(r(6, 6, 20, 14, 2, K.la) + r(8.6, 8.4, 14.8, 9.4, 1, K.ce, fino(1.3)) + p('M3 24h26l-2-4H5z', K.gr)),
  '⚙': svg(p('M13.6 3h4.8l.8 3.6 2.6 1.4 3.4-1.4 2.4 4.2-2.6 2.6v2.8l2.6 2.6-2.4 4.2-3.4-1.4-2.6 1.4-.8 3.6h-4.8l-.8-3.6-2.6-1.4-3.4 1.4-2.4-4.2 2.6-2.6v-2.8L4.4 11.8l2.4-4.2 3.4 1.4 2.6-1.4z', K.gr) + c(16, 16, 4, K.cr)),
  '🪣': svg(p('M6 11h20l-2.6 17H8.6z', K.ce) + e(16, 11, 10, 3, '#dff1ff') + p('M6 11q10-12 20 0', 'none', fino(1.6))),
  '🎀': svg(p('M16 16c-5-6-12-7-12-1s7 5 12 1zM16 16c5-6 12-7 12-1s-7 5-12 1z', K.fr) + p('M14 17l-4 10 4-2 2 3 1-11', K.ro, fino(1.6)) + c(16, 16, 2.6, K.ro)),
  '🧪': svg(p('M12 3h8M13 3v16a3 3 0 0 0 6 0V3', '#e6f3ff') + p('M13 14h6v5a3 3 0 0 1-6 0z', K.me, fino(1.4))),
  '🧦': svg(p('M10 3h10v12l5 5a4 4 0 0 1-6 6l-8-8a5 5 0 0 1-1-3z', K.fr) + p('M10 7h10', 'none', `stroke="${K.cr}" stroke-width="2.6"`) + p('M21 20l3 3', 'none', `stroke="${K.cr}" stroke-width="2.4"`)),
  '🪶': svg(p('M6 27C8 15 15 6 27 4c-2 12-10 19-21 23z', K.la) + p('M6 27l14-16M12 18l-4-1M15 14l-4-2', 'none', fino(1.5))),
  '🛏': svg(r(3, 16, 26, 7, 2, K.cr) + r(3, 9, 5, 18, 1.6, K.ma) + r(9, 12, 7, 4, 2, K.bl) + r(14, 14, 15, 9, 2, K.ro) + p('M27 23v4')),
  '💺': svg(p('M10 4h9l2 15H11z', K.fr) + r(9, 18, 15, 5, 2, K.fr) + p('M12 23l-2 5M21 23l2 5')),
  '🪑': svg(p('M10 3v15M22 3v15', 'none') + r(10, 4, 12, 7, 1.6, K.ma) + r(8, 17, 16, 4, 1.6, K.ma) + p('M9 21v7M23 21v7')),
  '🗄': svg(r(6, 4, 20, 24, 2, K.ma) + p('M6 12h20M6 20h20', 'none') + p('M14 8h4M14 16h4M14 24h4', 'none', fino(2.2))),
  '💡': svg(p('M16 3a8 8 0 0 0-5 14.2V21h10v-3.8A8 8 0 0 0 16 3z', K.am) + p('M12 24h8M13 27.4h6', 'none', fino(2.2)) + p('M14 15l2 3 2-3', 'none', `stroke="${K.amo}" ${fino(1.5)}`) + b(12.4, 8.6, 1.4, 2.2, 30)),
  '🪢': svg(p('M4 22c6 0 8-12 14-12s6 8 2 8-4-8 2-10 6 4 6 4', 'none', `stroke="${K.ma}" stroke-width="3.4"`)),
  '🏁': svg(p('M6 29V4', 'none', fino(2.4)) + r(6, 4, 20, 13, 1, K.bl) + [[6, 4], [14, 4], [10, 8.4], [18, 8.4], [6, 12.6], [14, 12.6], [22, 4], [22, 12.6]].map(([x, y]) => r(x, y, 4, 4.4, 0, T, SN)).join('')),
  '🎷': svg(p('M20 3l-6 3v14a5 5 0 0 1-10 0v-2', 'none', `stroke="${K.amo}" stroke-width="4"`) + p('M2 17l6-1 1 6z', K.amo, fino(1.5)) + p('M14 9h4M14 13h4', 'none', fino(1.6))),
  '🎻': svg(p('M16 12c-4 0-7 2-6 6-2 2-2 6 1 8s7 2 10 0 3-6 1-8c1-4-2-6-6-6z', K.ma) + p('M16 12V3M16 16v9', 'none') + p('M14 20h4', 'none', fino(1.5))),
  '🎸': svg(p('M13 14c-4-1-8 2-8 6s4 8 8 8 7-4 6-8c3-2 2-5-1-5z', K.fr) + p('M17 16L28 5', 'none', `stroke="${K.ma}" stroke-width="2.6"`) + c(12, 21, 2.2, K.ne, SN)),
  '🎉': svg(p('M4 28l6-17 11 11z', K.amo) + p('M7 20l5 5M9 14l9 9', 'none', `stroke="${K.fr}" ${fino(1.6)}`) + p('M18 4l1 4M26 7l-3 3M28 15l-4 1', 'none', `stroke="${K.ce}" stroke-width="2.2"`) + c(22, 4, 1.4, K.fr, SN) + c(28, 11, 1.4, K.la, SN)),
  '💼': svg(r(4, 10, 24, 16, 3, K.ma) + p('M12 10V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3M4 16h24') + r(14, 14, 4, 4, 1, K.amo, fino(1.4))),
  '🟪': svg(r(5, 5, 22, 22, 5, K.la)),
  '🟣': svg(c(16, 16, 11, K.mo)),
  '🟠': svg(c(16, 16, 11, K.na)),
  '🟩': svg(r(5, 5, 22, 22, 5, K.ve)),
  '💤': svg('<text x="3" y="27" font-size="16" font-family="Bagel, sans-serif" fill="#8fc4ff" stroke="#3a2745" stroke-width="1.4" paint-order="stroke">Z</text><text x="15" y="17" font-size="11" font-family="Bagel, sans-serif" fill="#cbb8ff" stroke="#3a2745" stroke-width="1.2" paint-order="stroke">z</text><text x="23" y="9" font-size="8" font-family="Bagel, sans-serif" fill="#ffb3c7" stroke="#3a2745" stroke-width="1" paint-order="stroke">z</text>'),
  '💢': svg(p('M13 4v6q0 3-3 3H4M19 4v6q0 3 3 3h6M13 28v-6q0-3-3-3H4M19 28v-6q0-3 3-3h6', 'none', `stroke="${K.rj}" stroke-width="3.2"`)),
  '🇨🇷': svg(r(3, 6, 26, 20, 3, K.az) + r(3, 9.4, 26, 13.2, 0, K.bl, SN) + r(3, 13, 26, 6, 0, K.rj, SN) + r(3, 6, 26, 20, 3, 'none')),
  // ---- animalitos y amigos
  '🐶': svg(p('M7 13L7.4 3.8l6.6 5.4M25 13l-.4-9.2L18 9.2', '#f3a24e') + p('M8.6 11.4l-.2-4.6 3.4 2.8M23.4 11.4l.2-4.6-3.4 2.8', K.ro, SN) + c(16, 17.4, 11.2, '#f3a24e') + e(16, 22, 6.2, 4.6, K.cr) + e(11.6, 15.8, 1.6, 2.1, T, SN) + e(20.4, 15.8, 1.6, 2.1, T, SN) + c(12.1, 15, 0.55, '#fff', SN) + c(20.9, 15, 0.55, '#fff', SN) + e(16, 19.6, 2.1, 1.5, T, SN) + p('M13.8 22.6q2.2 1.8 4.4 0', 'none', fino(1.5)) + e(8.4, 20, 1.9, 1.2, '#ff8fb1', `${SN} opacity=".65"`) + e(23.6, 20, 1.9, 1.2, '#ff8fb1', `${SN} opacity=".65"`) + b(10.4, 10.6, 2.4, 1.2)),
  '🐾': svg([[10.5, 20, 1, K.fr], [21.5, 10.5, 0.85, K.ro]].map(([x, y, k, col]) => e(x, y + 2.4 * k, 3.4 * k, 2.8 * k, col, fino(1.5)) + [[-3.4, -1.4], [-1.2, -3.6], [1.3, -3.6], [3.5, -1.4]].map(([dx, dy]) => e(x + dx * k, y + dy * k, 1.35 * k, 1.6 * k, col, fino(1.4))).join('')).join('')),
  '🌳': svg(r(14, 18, 4, 10, 1.6, K.mao) + c(10.5, 14.5, 6, K.ve) + c(21.5, 14.5, 6, K.ve) + c(16, 9.5, 7.2, '#8fd88a') + c(12, 12, 1.2, K.fr, SN) + c(20, 9, 1.2, K.fr, SN) + c(21, 16, 1.2, K.fr, SN) + p('M9 28h14', 'none') + b(12.4, 6.8, 2, 1)),
  '🦴': svg(`<g transform="rotate(-40 16 16)">${c(8.4, 13.2, 3, K.cr) + c(8.4, 18.8, 3, K.cr) + c(23.6, 13.2, 3, K.cr) + c(23.6, 18.8, 3, K.cr) + r(8.6, 13.4, 14.8, 5.2, 2.6, K.cr) + r(8.4, 14.2, 15.2, 3.6, 1.8, K.cr, SN)}</g>` + b(11, 10, 1.6, 0.8)),
  '🎾': svg(c(16, 16, 11, '#d9f05f') + p('M7.4 9q5.8 7-.2 14.6M24.6 9q-5.8 7 .2 14.6', 'none', 'stroke="#fff" stroke-width="2.4"') + c(16, 16, 11) + b(11.6, 10.4, 2.4, 1.2)),
  '🧶': svg(c(15, 16.5, 10.5, K.ro) + p('M7 12.6q8 4.2 16-.4M5.6 18.6q9.4 4 18.6-.6M9.6 24.8q5.8-9.6 1.6-17.2M19.4 26.4q-4.2-10 2.4-18', 'none', `stroke="${K.fr}" ${fino(1.5)}`) + p('M23.6 23.6q4 1.4 4.6 5.4', 'none', fino(1.6)) + b(10.6, 10.6, 2.2, 1.1)),
  '🐟': svg(p('M3.6 16c4-6.4 13.4-7.4 18.6-1-5.2 6.4-14.6 5.4-18.6 1z', K.ce) + p('M21.6 15.2l6.8-5.4v12.8z', K.az) + p('M11 11q2 5 0 10M15 10.6q2 5.4 0 10.8', 'none', `stroke="${K.az}" ${fino(1.4)}`) + c(7.8, 14.6, 1.2, T, SN) + b(9, 12, 1.6, 0.8)),
  '🧸': svg(c(8, 8, 3.6, K.ma) + c(24, 8, 3.6, K.ma) + c(16, 14, 8, K.ma) + e(16, 16.6, 3.6, 2.6, K.du) + c(16, 15.6, 1, T, SN) + c(12.6, 12.4, 1.1, T, SN) + c(19.4, 12.4, 1.1, T, SN) + e(16, 26, 7, 4.6, K.ma) + b(11, 9, 1.6, 0.9)),
  '🐰': svg(e(11, 8, 2.6, 6.4, K.bl) + e(21, 8, 2.6, 6.4, K.bl) + e(11, 8, 1.1, 4, K.ro, SN) + e(21, 8, 1.1, 4, K.ro, SN) + c(16, 19, 9, K.bl) + c(12.6, 18, 1.2, T, SN) + c(19.4, 18, 1.2, T, SN) + p('M15 21.4h2l-1 1.2z', K.fr, fino(1.2)) + e(9.4, 21.6, 1.8, 1.1, '#ff8fb1', `${SN} opacity=".6"`) + e(22.6, 21.6, 1.8, 1.1, '#ff8fb1', `${SN} opacity=".6"`)),
  '🐳': svg(p('M3 17c0-6 6-9 13-9 8 0 12 5 12 10 0 4-4 7-11 7H9c-4 0-6-4-6-8z', K.ce) + p('M3 17q8 3 14 0', '#e6f3ff', fino(1.5)) + c(21, 14, 1.2, T, SN) + p('M11 8q-1-4 2-5M11 8q-3-3-6-2', 'none', `stroke="${K.ce}" stroke-width="2"`)),
  '👻': svg(p('M6 28V15a10 10 0 0 1 20 0v13l-3.4-2.6L19.4 28 16 25.4 12.6 28l-3.2-2.6z', K.bl) + e(12.4, 15, 1.6, 2.2, T, SN) + e(19.6, 15, 1.6, 2.2, T, SN) + e(16, 20.6, 1.6, 2, K.bo) + b(10, 9, 2, 1)),
  '🐱': animalito('gato', K.du),
  '🦝': animalito('mapache', '#b9b2c6'),
  '🫂': svg(c(11, 10, 5, K.la) + c(21, 11, 5, K.ce) + p('M3 28c0-7 4-11 8-11s5 2 6 4M29 28c0-6-3-10-8-10-3 0-5 2-6 5', K.la) + p('M13 21q3 3 8-1', 'none', `stroke="${K.ce}" stroke-width="3"`)),
  '🏃': svg(c(19, 6, 3.4, K.am) + p('M18 10l-4 8 5 3-2 7M14 18l-6 2M17 12l5 3 3-2M15 13l-5 0-2 3', 'none', `stroke="${K.fr}" stroke-width="3"`) + p('M24 20h5M22 24h5', 'none', `stroke="${K.ce}" ${fino(1.6)}`)),
  '💃': svg(c(16, 5.6, 3.4, K.am) + p('M16 9l-1 7M15 11l-6-4M16 11l6 3', 'none', `stroke="${K.am}" stroke-width="2.6"`) + p('M15 15l-8 13h16z', K.fr) + p('M13 28l-1 3M18 28l2 3', 'none', fino(2))),
  '🕺': svg(c(15, 5.6, 3.4, K.am) + p('M15 9v9M15 11l7-5M15 12l-6 4', 'none', `stroke="${K.ce}" stroke-width="3"`) + p('M15 18l-5 10M15 18l6 6 3-2', 'none', `stroke="${K.mo}" stroke-width="3"`)),
  '👋': svg(p(MANO_GRANDE, MANO) + p('M24 6q3 2 3 6M26 3q4 3 4 8', 'none', `stroke="${K.ce}" ${fino(1.6)}`)),
  '👏': svg(mover(-4, 0, 0.9, p(MANO_GRANDE, MANO, 'stroke-width="2.2"')) + mover(8, 2, 0.9, p(MANO_GRANDE, K.du, 'stroke-width="2.2"')) + p('M25 3l1 3M29 7l-3 1M27 12l-2-1', 'none', `stroke="${K.amo}" stroke-width="2"`)),
  '🤞': svg(p('M10 28c-3-2-4-5-4-9l1-5c.4-1.6 2.6-1.4 2.6.4V8c0-1.6 2.6-1.6 2.6 0v6l3-10c.5-1.6 3-1 2.6.7l-2 9 2.6-5c.8-1.4 3-.6 2.4 1l-2.2 6.4 1-.6c1.6-.8 3 .8 2 2.4l-3.4 6C18.6 26.6 16 28 13 28z', MANO) + p('M14 14l-1.6-7', 'none', fino(1.5))),
  '👉': svg(r(3.6, 12, 14, 14.6, 5.4, MANO) + r(11, 11.4, 17.6, 5.6, 2.8, MANO) + p('M10.6 20.2h6.4M10.6 23.6h5', 'none', fino(1.5)) + b(16, 13.4, 2, 0.8, 0)),
  '✍': svg(p('M4 28h14', 'none', `stroke="${K.gr}"`) + p('M8 26l2-5 14-14 3 3-14 14z', K.amo) + mover(10, 8, 0.6, p(MANO_GRANDE, MANO, 'stroke-width="3.2"'))),
  '💪': svg(p('M6 26c-2-6 0-14 4-18 2-2 5-2 6 0l-2 4c-1 2-3 2-3 4 4-4 12-3 14 2 2 6-2 10-8 10z', MANO) + p('M15 17q3-2 6 0', 'none', fino(1.6))),
  '👀': svg(e(10, 16, 6, 8, K.bl) + e(22, 16, 6, 8, K.bl) + c(12, 17, 3, T, SN) + c(24, 17, 3, T, SN) + c(13, 15.6, 1, '#fff', SN) + c(25, 15.6, 1, '#fff', SN)),
  '🙈': svg(c(16, 16, 12, K.ma) + e(16, 20, 7, 5.4, K.du) + manita(10.6, 13, 1.25, 10) + manita(21.4, 13, 1.25, -10) + p('M13.6 23q2.4 1.6 4.8 0', 'none', fino(1.6))),
  '😿': svg(orejasGato('#f6ead6') + c(16, 17, 11.6, '#f6ead6') + e(16, 21, 4.6, 3.4, '#e7d3bd', SN) + p('M10 15.4q2-1.4 4 0M18 15.4q2-1.4 4 0') + p('M13.6 23.4q2.4-2 4.8 0') + lagrima(11, 17.6) + p('M4 18h5M4 21h5M28 18h-5M28 21h-5', 'none', fino(1.3))),
  // ---- caritas
  '🥰': cara({ ojos: 'feliz', boca: 'sonrisa', encima: corazonChico(5, 6, 0.24) + corazonChico(27, 9, 0.22, K.ro) + corazonChico(26, 26, 0.2) }),
  '😂': cara({ ojos: 'apretados', boca: 'grande', encima: lagrima(7.4, 13) + lagrima(24.6, 13) }),
  '🤣': svg(`<g transform="rotate(-24 16 16)">${cara({ ojos: 'apretados', boca: 'grande', encima: lagrima(7.4, 13) + lagrima(24.6, 13) }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`),
  '😘': cara({ ojos: 'guino', boca: 'beso', encima: corazonChico(24.6, 21.4, 0.26) }),
  '😚': cara({ ojos: 'dormido', boca: 'beso' }),
  '🤗': cara({ ojos: 'feliz', boca: 'sonrisa', encima: manita(6.6, 22, 1.1, 30) + manita(25.4, 22, 1.1, -30) }),
  '🤔': cara({ ojos: 'punto', boca: 'ondulada', mejillas: false, encima: p('M9.4 10.6l3.4-1M19 9.6l3.6 1.6', 'none', fino(1.6)) + manita(20, 25.4, 1.1, -20) }),
  '😊': cara({ ojos: 'feliz', boca: 'sonrisa' }),
  '🙂': cara({ ojos: 'punto', boca: 'sonrisita', mejillas: false }),
  '😌': cara({ ojos: 'dormido', boca: 'sonrisita' }),
  '😮': cara({ ojos: 'grandes', boca: 'o', mejillas: false }),
  '😋': cara({ ojos: 'feliz', boca: 'lengua' }),
  '😳': cara({ ojos: 'grandes', boca: 'oChica', encima: e(8.6, 19.4, 2.8, 1.8, K.rj, `${SN} opacity=".6"`) + e(23.4, 19.4, 2.8, 1.8, K.rj, `${SN} opacity=".6"`) }),
  '😐': cara({ ojos: 'punto', boca: 'linea', mejillas: false }),
  '😅': cara({ ojos: 'feliz', boca: 'grande', encima: sudor }),
  '😍': cara({ ojos: 'corazon', boca: 'grande' }),
  '😆': cara({ ojos: 'apretados', boca: 'grande' }),
  '😱': cara({ fondo: '#e9e4ff', ojos: 'grandes', boca: 'o', mejillas: false, encima: manita(5.4, 22, 1.1, 20) + manita(26.6, 22, 1.1, -20) }),
  '😨': cara({ fondo: '#dfe6ff', ojos: 'grandes', boca: 'ondulada', mejillas: false, encima: sudor + p('M9 7h14', 'none', `stroke="${K.ce}" stroke-width="2.4" stroke-dasharray="2 2"`) }),
  '😭': cara({ ojos: 'llanto', boca: 'grande', mejillas: false, encima: lagrimas }),
  '🤩': cara({ ojos: 'estrella', boca: 'grande' }),
  '🤭': cara({ ojos: 'feliz', boca: 'ninguna', encima: manita(16.4, 22, 1.2, 0) }),
  '🤫': cara({ ojos: 'punto', boca: 'beso', mejillas: false, encima: r(14.6, 15, 2.8, 10, 1.4, MANO, fino(1.5)) }),
  '🤒': cara({ fondo: '#ffd7c2', ojos: 'triste', boca: 'linea', encima: p('M17 21l9-3', 'none', `stroke="${K.cr}" stroke-width="3.6"`) + p('M17 21l9-3', 'none', fino(1)) + c(25.6, 18.2, 1.3, K.rj, SN) }),
  '🥺': cara({ ojos: 'brillo', boca: 'triste' }),
  '🥹': cara({ ojos: 'brillo', boca: 'sonrisa', encima: lagrima(9.6, 16.6) + lagrima(22.4, 16.6) }),
  '😕': cara({ ojos: 'punto', boca: 'ondulada', mejillas: false }),
  '🙁': cara({ ojos: 'punto', boca: 'triste', mejillas: false }),
  '😟': cara({ ojos: 'triste', boca: 'triste', mejillas: false }),
  '😣': cara({ ojos: 'apretados', boca: 'ondulada', mejillas: false }),
  '😖': cara({ ojos: 'apretados', boca: 'ondulada', mejillas: false, encima: sudor }),
  '😫': cara({ ojos: 'apretados', boca: 'o', mejillas: false }),
  '😩': cara({ ojos: 'triste', boca: 'o', mejillas: false }),
  '🤢': cara({ fondo: '#b8e6a6', ojos: 'apretados', boca: 'ondulada', mejillas: false }),
  '😶': cara({ ojos: 'punto', boca: 'ninguna', mejillas: false }),
  '😬': cara({ ojos: 'punto', boca: 'mueca', mejillas: false }),
  '😓': cara({ ojos: 'dormido', boca: 'triste', mejillas: false, encima: sudor }),
  '😵': cara({ ojos: 'x', boca: 'o', mejillas: false }),
  '😵‍💫': cara({ ojos: 'espiral', boca: 'ondulada', mejillas: false, encima: destello(6, 6, 2.4, K.am) + destello(26, 5, 2, K.am) }),
  '🥵': cara({ fondo: '#ff9b7a', ojos: 'apretados', boca: 'lengua', mejillas: false, encima: sudor + gota(6.6, 7, 0.5, K.ce) }),
  '🤯': cara({ ojos: 'grandes', boca: 'o', mejillas: false, encima: p('M8 6l-3-4 5 1 2-3 2 3 3-3 1 3 4-2-1 4 4 1', K.na, fino(1.5)) }),
  '😉': cara({ ojos: 'guino', boca: 'sonrisa' }),
  '🤓': cara({ ojos: 'lentes', boca: 'mueca', mejillas: false }),
  '🥱': cara({ ojos: 'dormido', boca: 'bostezo', mejillas: false, encima: manita(21, 23, 1.1, -10) }),
  '😤': cara({ ojos: 'enojado', boca: 'linea', encima: p('M8 25q-3 0-4 2M24 25q3 0 4 2', 'none', `stroke="${K.gr}" stroke-width="2.4"`) }),
  '🎅': svg(p('M6 16c0-7 4-12 13-12 4 0 7 3 7 6l-3 1', K.rj) + c(24.6, 12.6, 2.6, K.bl) + c(16, 21, 7.6, K.du) + p('M8 16h16', 'none', `stroke="${K.bl}" stroke-width="4"`) + p('M9 21c0 6 3 9 7 9s7-3 7-9q-7 4-14 0z', K.bl, fino(1.6)) + c(13, 19.6, 1, T, SN) + c(19, 19.6, 1, T, SN)),
};
// Los que van como texto (flechas, palomitas, ✦…) no se tocan: se ven bien en cualquier teléfono.

// ------------------------------------------------------------------ buscar emojis en un texto
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const CLAVES = Object.keys(ICONOS).sort((a, b) => b.length - a.length);
// cada carácter puede venir con el "selector de emoji" (U+FE0F) atrás
const PATRON = new RegExp(CLAVES.map((k) => Array.from(k).map((ch) => `${escapar(ch)}\\uFE0F?`).join('')).join('|'), 'gu');
const HAY = new RegExp(PATRON.source, 'u');
const limpio = (s) => s.replace(/️/g, '');

// Parte un texto en pedazos: [{ texto }, { emoji }, …]
export function segmentar(texto) {
  const partes = [];
  let i = 0;
  PATRON.lastIndex = 0;
  for (let m = PATRON.exec(texto); m; m = PATRON.exec(texto)) {
    if (m.index > i) partes.push({ texto: texto.slice(i, m.index) });
    partes.push({ emoji: limpio(m[0]) });
    i = m.index + m[0].length;
  }
  if (i < texto.length) partes.push({ texto: texto.slice(i) });
  return partes;
}
export const tieneEmoji = (texto) => typeof texto === 'string' && HAY.test(texto);

// ------------------------------------------------------------------ en la pantalla
const moldes = new Map();
function iconoEl(emoji) {
  let molde = moldes.get(emoji);
  if (!molde) {
    molde = document.createElement('span');
    molde.className = 'emo';
    molde.setAttribute('role', 'img');
    molde.setAttribute('aria-label', emoji);
    molde.innerHTML = ICONOS[emoji];
    moldes.set(emoji, molde);
  }
  return molde.cloneNode(true);
}
// Un texto con sus emojis ya cambiados por íconos (para armar elementos a mano).
export function conIconos(texto) {
  const f = document.createDocumentFragment();
  for (const parte of segmentar(String(texto))) f.append(parte.emoji ? iconoEl(parte.emoji) : document.createTextNode(parte.texto));
  return f;
}

const SALTAR = new Set(['TEXTAREA', 'INPUT', 'OPTION', 'TITLE', 'SCRIPT', 'STYLE', 'NOSCRIPT']);
function saltar(nodo) {
  const el = nodo.parentElement;
  if (!el || SALTAR.has(el.tagName) || el.namespaceURI === 'http://www.w3.org/2000/svg') return true;
  return Boolean(el.closest('.sin-iconos, [contenteditable="true"], .emo'));
}
function convertirTexto(nodo) {
  if (!nodo.isConnected || !tieneEmoji(nodo.nodeValue) || saltar(nodo)) return;
  nodo.replaceWith(conIconos(nodo.nodeValue));
}
export function convertir(raiz) {
  if (raiz.nodeType === Node.TEXT_NODE) { convertirTexto(raiz); return; }
  if (raiz.nodeType !== Node.ELEMENT_NODE && raiz.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
  const textos = [];
  const andar = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (tieneEmoji(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
  for (let n = andar.nextNode(); n; n = andar.nextNode()) textos.push(n);
  for (const n of textos) convertirTexto(n);
}

// Desde que carga la app, todo emoji que aparezca se vuelve ícono.
let observador = null;
export function vigilarEmojis(raiz = document.body) {
  if (observador) return;
  convertir(raiz);
  observador = new MutationObserver((cambios) => {
    for (const c2 of cambios) {
      if (c2.type === 'characterData') convertirTexto(c2.target);
      else for (const n of c2.addedNodes) convertir(n);
    }
  });
  observador.observe(raiz, { childList: true, subtree: true, characterData: true });
}

// ------------------------------------------------------------------ en un <canvas>
const imagenes = new Map();
// La imagen de un ícono (una promesa; se guarda para la próxima vez).
export function imagenIcono(emoji) {
  const k = limpio(emoji);
  if (!ICONOS[k] || !ICONOS[k].startsWith('<svg')) return null;
  if (!imagenes.has(k)) {
    const img = new Image();
    const lista = new Promise((ok) => { img.onload = () => ok(img); img.onerror = () => ok(null); });
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ICONOS[k].replace('<svg ', '<svg width="128" height="128" '))}`;
    imagenes.set(k, { img, lista });
  }
  return imagenes.get(k);
}
// ¿Ya están listas las imágenes de todos los emojis de este texto?
export function iconosListos(texto) {
  const pendientes = segmentar(texto).filter((x) => x.emoji).map((x) => imagenIcono(x.emoji)).filter(Boolean);
  return Promise.all(pendientes.map((x) => x.lista));
}
// Mide un texto con íconos (tam = alto de la letra en px).
export function medirConIconos(ctx, texto, tam) {
  let w = 0;
  for (const parte of segmentar(texto)) w += parte.emoji ? tam * 1.15 : ctx.measureText(parte.texto).width;
  return w;
}
// Escribe un texto con sus íconos, centrado en (x, y) (con la fuente que ya tenga ctx).
// Los íconos que todavía no cargaron salen como emoji (devuelve false si faltó alguno).
export function dibujarConIconos(ctx, texto, x, y, tam) {
  const ancho = medirConIconos(ctx, texto, tam);
  let cx = x - ancho / 2;
  let completo = true;
  const alin = ctx.textAlign;
  ctx.textAlign = 'left';
  for (const parte of segmentar(texto)) {
    if (parte.emoji) {
      const i = imagenIcono(parte.emoji);
      if (i && i.img.complete && i.img.naturalWidth) ctx.drawImage(i.img, cx + tam * 0.03, y - tam * 0.56, tam * 1.1, tam * 1.1);
      else { completo = false; ctx.fillText(parte.emoji, cx, y); }
      cx += tam * 1.15;
    } else {
      ctx.fillText(parte.texto, cx, y);
      cx += ctx.measureText(parte.texto).width;
    }
  }
  ctx.textAlign = alin;
  return completo;
}
