// La campanita 🔔 de arriba (en Hoy): ahí viven los avisos que antes ocupaban la pantalla
// (el reto de la semana, el aviso de fin de año, activar los avisos del teléfono…). Al
// tocarla se abre un modal con todo. Tiene un puntito cuando hay algo nuevo que todavía
// no se vio, o mientras el reto de la semana esté esperando tu turno.
//
// Lo que ya se vio se recuerda en este aparato (localStorage), por cuenta.

import { h } from './ui.js';
import { icono } from './iconos.js';

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// `items`: [{ id, emoji, titulo, cuerpo (elemento), pendiente (deja el puntito hasta que
// se haga), nuevo? (false = no cuenta como novedad: siempre visto) }]
export function crearCampana(cuenta) {
  const clave = `garabatos-campana-${cuenta.id}`;
  const leer = () => { try { return new Set(JSON.parse(localStorage.getItem(clave) || '[]')); } catch { return new Set(); } };
  const guardar = (s) => { try { localStorage.setItem(clave, JSON.stringify([...s].slice(-60))); } catch { /* sin almacenamiento */ } };

  let items = [];
  const punto = h('span', { class: 'campana-punto', 'aria-hidden': 'true' });
  const boton = h('button', { type: 'button', class: 'campana', 'aria-label': 'Avisos', onclick: () => abrir() }, icono('campana'), punto);

  const esNuevo = (i, vistos) => i.pendiente || (i.nuevo !== false && !vistos.has(i.id));
  function pintarPunto() {
    const vistos = leer();
    const hay = items.some((i) => esNuevo(i, vistos));
    punto.hidden = !hay;
    boton.classList.toggle('con-algo', hay);
    boton.setAttribute('aria-label', hay ? 'Avisos (hay algo nuevo)' : 'Avisos');
  }

  function actualizar(lista) {
    items = lista.filter(Boolean);
    pintarPunto();
  }

  let abierto = null;
  function abrir() {
    if (abierto) return;
    const vistos = leer();
    const anterior = document.activeElement;
    const tarjetas = items.map((i, n) => h('li', { class: `campana-item ${esNuevo(i, vistos) ? 'cm-nuevo' : ''} ${i.pendiente ? 'cm-por-hacer' : ''} ${i.clase || ''}`, style: { '--i': n } },
      h('div', { class: 'campana-item-cabeza' },
        h('span', { class: 'campana-item-emoji', 'aria-hidden': 'true' }, i.emoji),
        h('strong', null, i.titulo),
        esNuevo(i, vistos) && h('span', { class: 'campana-item-marca' }, i.pendiente ? 'te toca' : 'nuevo')),
      i.cuerpo));
    const cerrarBoton = h('button', { type: 'button', class: 'campana-cerrar', 'aria-label': 'Cerrar' }, '×');
    const panel = h('section', { class: 'campana-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Avisos', tabindex: '-1' },
      h('header', { class: 'campana-panel-cabeza' },
        h('span', { class: 'campana-panel-icono', 'aria-hidden': 'true' }, icono('campana')),
        h('h2', null, 'Avisos'),
        cerrarBoton),
      items.length
        ? h('ul', { class: 'campana-lista' }, tarjetas)
        : h('p', { class: 'campana-vacio' }, 'Todo tranquilo por aquí ✨'));
    const fondo = h('div', { class: 'campana-fondo' }, panel);
    document.body.append(fondo);
    requestAnimationFrame(() => fondo.classList.add('abierto'));
    panel.focus({ preventScroll: true });

    // lo que no es "pendiente" queda como visto
    for (const i of items) if (!i.pendiente && i.nuevo !== false) vistos.add(i.id);
    guardar(vistos);
    pintarPunto();

    const alTeclado = (e) => { if (e.key === 'Escape') cerrar(); };
    function cerrar() {
      if (!abierto) return;
      abierto = null;
      document.removeEventListener('keydown', alTeclado);
      fondo.classList.remove('abierto');
      fondo.classList.add('se-va');
      // los elementos (como el de los avisos del teléfono) se devuelven sanos: se sacan del modal
      setTimeout(() => { fondo.remove(); if (anterior && anterior.focus) anterior.focus({ preventScroll: true }); }, quieto() ? 0 : 320);
    }
    document.addEventListener('keydown', alTeclado);
    fondo.addEventListener('click', (e) => { if (e.target === fondo) cerrar(); });
    cerrarBoton.addEventListener('click', cerrar);
    // tocar algo que lleva a otra pantalla (el reto) cierra el modal
    panel.addEventListener('click', (e) => { if (e.target.closest('a[href]')) cerrar(); });
    abierto = { cerrar };
  }

  return { boton, actualizar, cerrar: () => abierto && abierto.cerrar() };
}
