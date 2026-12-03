// El paso entre páginas: al ir de una sección a otra, la pantalla se cubre un ratito con
// un velo de algodón que dice a dónde vas (con su ícono) y un lapicito que garabatea
// abajo del nombre. El velo se va cuando la página nueva ya está lista, así el cambio no
// es de golpe y no se ve la pantalla a medio armar. Si tarda (la casa, que carga su 3D),
// el lapicito sigue garabateando mientras.
//
// La galaxia no lo usa: para entrar y salir de ella están el despegue, la grieta y su
// propio telón. Con "reducir movimiento" no aparece.

import { h } from './ui.js';
import { icono } from './iconos.js';
import { ICONOS } from './emoji.js';

const DESTINOS = {
  hoy: { nombre: 'Hoy', icono: 'hoy', dice: 'lo de hoy', color: '#ffcf4a' },
  calendario: { nombre: 'Calendario', icono: 'calendario', dice: 'nuestros días', color: '#8fc4ff' },
  casa: { nombre: 'La casita', icono: 'casa', dice: 'nuestro hogar', color: '#ffb3c7' },
  'casa/personaje': { nombre: 'Tu personaje', icono: 'personaje', dice: 'a dibujarte', color: '#cbb8ff' },
  nosotros: { nombre: 'Nosotros', icono: 'nosotros', dice: 'lo nuestro', color: '#7fdcc0' },
  dibujar: { nombre: '¡A dibujar!', icono: 'pluma', dice: 'el lápiz está listo', color: '#ff8fab' },
  reto: { nombre: 'El reto', icono: 'reto', dice: 'de la semana', color: '#ffc79e' },
  'reto/dibujar': { nombre: '¡A dibujar!', icono: 'pluma', dice: 'el reto de la semana', color: '#ff8fab' },
};

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const MINIMO = 430; // ms que se queda, como mínimo, desde que se cubre (para que se alcance a leer)
const ENTRA = 170; // ms que tarda en cubrir

// La clave de una ruta: 'casa/personaje' y 'reto/dibujar' cuentan como páginas aparte;
// 'dibujar/2026-11-30' es la misma página de dibujar.
export function claveDe(ruta, parametro) {
  if (parametro && DESTINOS[`${ruta}/${parametro}`]) return `${ruta}/${parametro}`;
  return ruta;
}

// ¿Se pone el telón al ir de `antes` a `ahora`? Devuelve el destino o null.
export function telonPara(antes, ahora) {
  if (!antes || antes === ahora || quieto()) return null;
  if (antes === 'galaxia' || ahora === 'galaxia') return null;
  return DESTINOS[ahora] || null;
}

let el = null;
let turno = 0;
let desde = 0;
let reloj = 0;

function tarjeta(d) {
  const lapiz = h('span', { class: 'tp-lapiz' });
  lapiz.innerHTML = ICONOS['✏'];
  const garabato = h('span', { class: 'tp-garabato' }, lapiz);
  garabato.insertAdjacentHTML('afterbegin',
    '<svg viewBox="0 0 180 26" aria-hidden="true"><path class="tp-trazo" pathLength="100" d="M6 15c10-11 18-11 24 0s14 11 24 0 16-11 24 0 15 11 24 0 16-11 24 0 15 11 24 0 14-8 20-3"/></svg>');
  return h('div', { class: 'tp-tarjeta', style: { '--tp-color': d.color } },
    h('span', { class: 'tp-icono' }, icono(d.icono)),
    h('strong', { class: 'tp-nombre' }, d.nombre),
    h('span', { class: 'tp-dice' }, d.dice),
    garabato);
}

// Cubre la pantalla con el destino. Devuelve (cuando ya cubrió) el turno, para cerrarlo.
export function abrirTelon(d) {
  turno += 1;
  const mio = turno;
  clearTimeout(reloj);
  if (!el) {
    el = h('div', { class: 'telon-pagina', 'aria-hidden': 'true' });
    document.body.append(el);
  }
  const yaCubria = el.classList.contains('esta');
  el.replaceChildren(tarjeta(d));
  el.classList.remove('se-va', 'esperando');
  if (!yaCubria) { void el.offsetWidth; el.classList.add('esta'); }
  desde = performance.now();
  reloj = setTimeout(() => { if (mio === turno) el.classList.add('esperando'); }, 1100);
  return new Promise((ok) => { setTimeout(() => ok(mio), yaCubria ? 0 : ENTRA); });
}

// Quita el telón (si sigue siendo de este turno). Resuelve cuando empieza a irse.
export function cerrarTelon(mio) {
  if (!el || mio !== turno) return Promise.resolve(false);
  const falta = Math.max(0, MINIMO - (performance.now() - desde));
  return new Promise((ok) => {
    setTimeout(() => {
      if (mio !== turno) { ok(false); return; }
      clearTimeout(reloj);
      el.classList.remove('esta');
      el.classList.add('se-va');
      ok(true);
      reloj = setTimeout(() => { if (mio === turno) el.classList.remove('se-va', 'esperando'); }, 420);
    }, falta);
  });
}

// Si llega otra navegación sin telón propio mientras está puesto: la nueva se queda con
// él (se va cuando ella termine). Para la galaxia, en cambio, se quita ya.
export function seguirTelon() {
  if (!el || !el.classList.contains('esta')) return 0;
  turno += 1;
  return turno;
}
export function soltarTelon() {
  const t = seguirTelon();
  if (t) cerrarTelon(t);
}
