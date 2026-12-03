// La casa (#/casa): su casita en 2.5D, la alcancía 🪙, el modo edición (como en los Sims),
// la tienda, el patio, las mascotas 🐾 y el editor del personaje (#/casa/personaje). La
// escena 3D está en escena.js.
//
// Todo cabe en la pantalla, sin scroll: arriba el título, el cariño, las monedas y el
// interruptor del modo edición; en medio la casa (con el selector de áreas —2º piso, 1er
// piso, patio—, el botón de los deseos del día, los avisos y la narración encima); abajo
// una barrita de acciones.
//
// Modo edición: se ve la cuadrícula y lo que está puesto se arrastra con el dedo (se
// guarda solito al soltarlo); si lo tocas, salen sus botoncitos (girar, guardar, vender,
// cambiar el dibujo del cuadro). Lo nuevo sale de la tienda, un modal con cuatro pestañas
// (Comprar · Mis cosas · Cuarto · Mascotas): lo eliges, aparece en la casa, lo arrastras
// (verde = cabe, rojo = no) y lo compras.
//
// La vida en la casa 💞 (lib/vida.js): el cariño (con niveles), el deseo del día de cada
// quien, las salidas (parque, cine, café, estrellas: escena.js + lugares.js), las acciones
// que se le mandan a tu personaje (tocándolo), las mascotas (tocándolas: acariciar, un
// premio, jugar) y los eventos que pasan solos.

import { api, urlAvatar, urlDibujo } from '../api.js';
import { h, aviso, hoja, confirmar, chispas, lluviaDeCorazones } from '../ui.js';
import { icono } from '../iconos.js';
import { app, barraNav, cargarImagen, fechaCorta, navegar, caritaDe } from '../comun.js';
import { ponerRacha } from '../racha.js';
import { crearEscena } from './escena.js';
import { dibujarGuia, dibujarCuerpoBase, ANCHO as ANCHO_P, ALTO as ALTO_P } from './plantilla.js';

const PATIO = 2; // el "piso" del patio
const CATEGORIAS = [['muebles', 'Muebles', '🛋️'], ['deco', 'Decoración', '🪴'], ['jardin', 'Jardín', '🌳'], ['pared', 'Paredes', '🖼️']];
const MOTIVOS = { dibujo: '✏️ Dibujo', pareja: '💛 Dibujaron los dos', reto: '🏆 Reto de la semana', pregunta: '💭 Pregunta del día', carta: '💌 Cartita', racha: '🔥 Racha', venta: '🪙 Venta', deseo: '💭 Deseo cumplido', salida: '🚪 Salida', adopcion: '🐾 Adopción', mascota: '🐾 Cuidar a la mascota', prueba: '🧪' };
// Las acciones del menú de tu personaje.
const ACCIONES = [['bailar', '💃', 'Bailar juntos'], ['besito', '😘', 'Un besito'], ['regalo', '🎁', 'Una sorpresita'], ['abrazo', '🤗', 'Un abrazo'], ['saludar', '👋', 'Saludar']];
const DEL_CUARTO = new Set(['pintura', 'piso', 'casa']);

// La imagen del personaje de cada quien: la que dibujó, o la de fábrica.
async function imagenDePersonaje(cuenta, v) {
  if (v) {
    try { return await cargarImagen(urlAvatar(cuenta.id, v)); } catch { /* la de fábrica */ }
  }
  return dibujarCuerpoBase(cuenta);
}

export async function pantallaCasa(cont, vigente) {
  const datos = await api.casa();
  if (!vigente()) return undefined;
  const { yo, pareja } = app.sesion;
  const tipos = new Map(datos.catalogo.map((m) => [m.id, m]));
  const tiposMascota = new Map((datos.tiposMascota || []).map((t) => [t.id, t]));
  datos.mascotas = datos.mascotas || [];
  const LADO = datos.lado;
  const esc = datos.escalera;

  // ---- lo que va cambiando
  let modo = 'ver'; // 'ver' | 'decorar'
  let enSalida = false;
  let pestana = 'comprar';
  let categoria = 'muebles';
  let sel = null; // { id, tipo, nuevo, guardado, original, guardando, cabe }
  let vida = datos.vida;

  // ================================================================ la pantalla
  const monedas = h('button', { type: 'button', class: 'monedas-chip grande', onclick: () => verAlcancia() });
  const chipCarino = h('button', { type: 'button', class: 'carino-chip', onclick: () => verCarino() });
  const interruptor = h('button', {
    type: 'button', class: 'modo-edicion', role: 'switch', 'aria-checked': 'false',
    onclick: () => (modo === 'decorar' ? salirDecorar() : entrarDecorar()),
  }, icono('mover'), h('span', { class: 'modo-edicion-texto' }, 'Modo edición'), h('span', { class: 'modo-edicion-perilla', 'aria-hidden': 'true' }));
  const botonDeseos = h('button', { type: 'button', class: 'casa-deseos', onclick: () => verDeseos() });
  const evento = h('p', { class: 'vida-evento', 'aria-live': 'polite' });
  const menu = h('div', { class: 'vida-menu', hidden: true, role: 'menu' });
  const selectorPiso = h('div', { class: 'casa-pisos', role: 'group', 'aria-label': 'Qué parte de la casa ver' });
  const flotante = h('div', { class: 'casa-flotante', hidden: true });
  const ayuda = h('p', { class: 'casa-ayuda', 'aria-live': 'polite' });
  const lugarEscena = h('div', { class: 'casa-escena', 'aria-label': 'La casa. Toca el piso para que tu personaje camine hasta allá.' }, selectorPiso, botonDeseos, flotante, evento, menu, ayuda);
  const barra = h('div', { class: 'casa-barra' });
  const pantalla = h('main', { class: 'pantalla casa' },
    h('header', { class: 'casa-cabecera' },
      h('div', { class: 'casa-titulo' }, h('h1', { class: 'cabecera-grande' }, 'Nuestra casa'), h('p', { class: 'casa-afinando' }, 'Estoy afinando algunas cosas :p')),
      monedas, chipCarino, interruptor),
    lugarEscena, barra);
  cont.append(pantalla, barraNav('casa'));

  const escena = crearEscena(lugarEscena, { lado: LADO, catalogo: datos.catalogo, pisos: datos.pisos, escalera: esc, patio: datos.patio, puerta: datos.puerta });
  escena.ponerCuarto(datos.ajustes, datos.pisos, datos.patio);

  // ---- los muebles (los cuadros con su dibujo)
  async function fotoDeCuadro(m) {
    if (!m.dibujo) return null;
    const [fecha, quien] = m.dibujo.split('/');
    try { return await cargarImagen(urlDibujo(fecha, quien, 'casa')); } catch { return null; }
  }
  function ponerUno(m) {
    escena.ponerMueble(m);
    if (m.tipo === 'cuadro' && m.dibujo) fotoDeCuadro(m).then((img) => { if (img) escena.ponerFotoEn(m.id, img); });
  }
  for (const m of datos.muebles) ponerUno(m);
  for (const m of datos.mascotas) escena.ponerMascota(m);

  // ---- los personajes
  Promise.all([yo, pareja].map(async (c) => ({ c, img: await imagenDePersonaje(c, datos.avatares[c.id]) }))).then((lista) => {
    if (!vigente()) return;
    for (const { c, img } of lista) escena.ponerPersonaje(img, c, datos.animo[c.id] || {});
    const p = datos.animo[pareja.id] || {};
    setTimeout(() => {
      if (p.pospuso) escena.tocarPersonaje(pareja.id, p.pospuso === 'mal' ? '🤒' : '💼');
      else escena.tocarPersonaje(yo.id, '👋');
    }, 900);
  });

  const pintarMonedas = () => { monedas.replaceChildren('🪙 ', String(datos.monedas)); };
  pintarMonedas();

  // ---- el letrerito de abajo de la escena (consejos, lo que hay que hacer, la narración)
  let relojAyuda = null;
  function decir(texto, { fija = false, narra = false } = {}) {
    clearTimeout(relojAyuda);
    if (!texto) { ayuda.classList.remove('visible', 'narra'); return; }
    const igual = ayuda.textContent === texto && ayuda.classList.contains('visible');
    ayuda.textContent = texto;
    ayuda.classList.toggle('narra', narra);
    if (!igual) { ayuda.classList.remove('visible'); void ayuda.offsetWidth; ayuda.classList.add('visible'); }
    if (!fija) relojAyuda = setTimeout(() => ayuda.classList.remove('visible'), 5200);
  }

  // ---- las áreas: 2º piso, 1er piso y patio
  function pintarPisos() {
    const areas = [datos.pisos >= 2 && [1, '2º piso'], [0, datos.pisos >= 2 ? '1er piso' : 'Adentro'], datos.patio && [PATIO, 'Patio']].filter(Boolean);
    selectorPiso.hidden = areas.length < 2 || enSalida;
    selectorPiso.replaceChildren(...areas.map(([p, nombre]) => h('button', {
      type: 'button', class: `casa-piso ${p === PATIO ? 'es-patio' : ''} ${escena.piso === p ? 'activo' : ''}`, 'aria-pressed': escena.piso === p,
      onclick: () => irArea(p),
    }, p === PATIO ? '🌳 ' : '', nombre)));
  }
  function irArea(p) {
    if (escena.viajando || escena.piso === p) return;
    if (sel) cancelar();
    cerrarMenu();
    escena.verArea(p);
    escena.limpiarMarcas();
    pintarPisos();
  }
  pintarPisos();

  // ================================================================ la barrita de abajo
  const guardadosCount = () => datos.muebles.filter((m) => m.x == null).length;

  function pintarBarra() {
    pintarFlotante();
    const editando = modo === 'decorar';
    interruptor.classList.toggle('activo', editando);
    interruptor.setAttribute('aria-checked', String(editando));
    interruptor.disabled = enSalida;
    botonDeseos.hidden = enSalida || editando;
    lugarEscena.classList.toggle('editando', editando);
    const b = (texto, ic, alTocar, clase = '') => h('button', { type: 'button', class: `casa-accion ${clase}`, onclick: alTocar },
      typeof ic === 'string' ? h('span', { class: 'casa-accion-ic', 'aria-hidden': 'true' }, ic) : ic, h('span', null, texto));
    if (enSalida) {
      barra.replaceChildren(b('Volver a casa', '🏠', () => escena.volverACasa(), 'ancha'));
      return;
    }
    if (!editando) {
      barra.replaceChildren(
        b('Salir', '🚪', () => elegirSalida(), 'fresa'),
        b('Tienda', '🛍️', () => abrirTienda('comprar'), 'sol'),
        b('Mi personaje', icono('personaje'), () => navegar('casa/personaje')));
      return;
    }
    const n = guardadosCount();
    barra.replaceChildren(
      b('Tienda', '🛍️', () => abrirTienda('comprar'), 'sol'),
      b(n ? `Mis cosas (${n})` : 'Mis cosas', '📦', () => abrirTienda('caja')),
      b('Cuarto', '🎨', () => abrirTienda('cuarto')),
      b('Listo', icono('check'), salirDecorar, 'menta'));
    decir(sel
      ? (sel.nuevo ? 'Arrástralo hasta donde lo quieras y toca «Comprar».' : sel.guardado ? 'Arrástralo hasta donde lo quieras y toca «Poner».' : 'Arrástralo para moverlo (se guarda solito al soltarlo).')
      : 'Arrastra lo que quieras mover, o saca algo nuevo de la tienda 🛍️', { fija: true });
  }

  function entrarDecorar() {
    if (enSalida) return;
    cerrarMenu();
    modo = 'decorar';
    escena.verRejilla(true);
    pintarBarra();
  }
  function salirDecorar() {
    if (sel) cancelar();
    modo = 'ver';
    escena.verRejilla(false);
    escena.limpiarMarcas();
    decir('');
    pintarBarra();
  }

  // ================================================================ la tienda 🛍️
  let tienda = null; // { cerrar, cuerpo }
  function abrirTienda(cual = pestana) {
    pestana = cual;
    cerrarMenu();
    const cuerpo = h('div', { class: 'tienda' });
    const { cerrar } = hoja({ titulo: '🛍️ Tienda', clase: 'hoja-tienda hoja-tienda-casa', contenido: cuerpo, acciones: [{ texto: 'Cerrar', clase: 'blanco' }], alCerrar: () => { tienda = null; } });
    tienda = { cerrar, cuerpo };
    pintarTienda();
  }
  const cerrarTienda = () => { if (tienda) tienda.cerrar(); };

  function pintarTienda() {
    if (!tienda) return;
    const n = guardadosCount();
    const pestanas = [['comprar', '🛍️ Comprar'], ['caja', `📦 Mis cosas${n ? ` (${n})` : ''}`], ['cuarto', '🎨 Cuarto'], ['mascotas', '🐾 Mascotas']];
    const cabeza = h('div', { class: 'tienda-pestanas', role: 'tablist' },
      pestanas.map(([id, texto]) => h('button', { type: 'button', role: 'tab', class: `chip ${pestana === id ? 'activa' : ''}`, 'aria-selected': pestana === id, onclick: () => { pestana = id; pintarTienda(); } }, texto)));
    const saldo = h('p', { class: 'tienda-saldo' }, `Tienen 🪙 ${datos.monedas}`);
    let cats = null;
    let nota = null;
    let lista = [];
    if (pestana === 'comprar') {
      cats = h('div', { class: 'decorar-cats' }, CATEGORIAS.map(([id, nombre, emoji]) => h('button', {
        type: 'button', class: `chip ${categoria === id ? 'activa' : ''}`, onclick: () => { categoria = id; pintarTienda(); },
      }, `${emoji} ${nombre}`)));
      if (categoria === 'jardin') nota = h('p', { class: 'tienda-nota' }, datos.patio ? '🌳 Para el patio (aunque también se pueden poner adentro).' : '🌳 Se ven lindas en el patio (está en «Cuarto»), pero también se pueden poner adentro.');
      if (categoria === 'pared') nota = h('p', { class: 'tienda-nota' }, 'Van colgadas en las paredes de adentro.');
      lista = datos.catalogo.filter((m) => m.cat === categoria).map((t) => tarjeta(t, {
        precio: `🪙 ${t.precio}`, caro: datos.monedas < t.precio,
        alTocar: () => (datos.monedas < t.precio ? aviso(`Les faltan ${t.precio - datos.monedas} 🪙. ¡A dibujar! ✏️`) : elegirNuevo(t)),
      }));
    } else if (pestana === 'caja') {
      const guardados = datos.muebles.filter((m) => m.x == null);
      lista = guardados.length
        ? guardados.map((m) => tarjeta(tipos.get(m.tipo), { precio: 'Ponerlo', alTocar: () => elegirGuardado(m) }))
        : [h('p', { class: 'decorar-vacio' }, 'Aquí aparece lo que guarden. ¡Por ahora nada! 📦')];
    } else if (pestana === 'cuarto') {
      lista = datos.catalogo.filter((m) => DEL_CUARTO.has(m.cat)).map((t) => {
        const tiene = datos.tiene.includes(t.id);
        const puesto = (t.cat === 'pintura' || t.cat === 'piso') ? datos.ajustes[t.cat] === t.id : tiene;
        return tarjeta(t, {
          muestra: true,
          precio: t.cat === 'casa' && tiene ? '✓ Ir' : puesto ? '✓ Puesto' : tiene ? 'Ponerlo' : t.precio ? `🪙 ${t.precio}` : 'Gratis',
          caro: !tiene && datos.monedas < t.precio,
          puesto,
          alTocar: () => cambiarCuarto(t),
        });
      });
    } else {
      nota = h('p', { class: 'tienda-nota' }, `Viven en la casa (y en el patio): siguen a sus dueños, juegan y duermen la siesta. Tóquenlas para mimarlas: cuidar a cada una da +${vida.premios.mascota?.monedas ?? 3} 🪙 y +${vida.premios.mascota?.carino ?? 1} 💞 al día.`);
      lista = [...tiposMascota.values()].map((t) => {
        const suya = datos.mascotas.find((m) => m.tipo === t.id);
        return h('div', { class: `tienda-item mascota-item ${suya ? 'puesto' : ''}` },
          h('img', { class: 'tienda-foto', src: escena.fotoMascota(t.id), alt: '', draggable: 'false' }),
          h('span', { class: 'tienda-nombre' }, suya ? suya.nombre : t.nombre),
          h('small', { class: 'mascota-tipo' }, suya ? `Su ${t.nombre.toLowerCase()} 💕` : 'Busca hogar'),
          suya
            ? h('button', { type: 'button', class: 'boton chico blanco', onclick: () => renombrar(suya) }, '✏️ Nombre')
            : h('button', { type: 'button', class: `boton chico ${datos.monedas < t.precio ? 'blanco' : 'fresa'}`, onclick: () => adoptar(t) }, `Adoptar · 🪙 ${t.precio}`));
      });
    }
    tienda.cuerpo.replaceChildren(...[saldo, cabeza, cats, nota, h('div', { class: 'tienda-rejilla' }, lista)].filter(Boolean));
  }

  function tarjeta(t, { precio, caro = false, puesto = false, muestra = false, alTocar }) {
    const cuantos = datos.muebles.filter((m) => m.tipo === t.id).length;
    return h('button', { type: 'button', class: `tienda-item ${caro ? 'caro' : ''} ${puesto ? 'puesto' : ''}`, onclick: alTocar, title: t.nombre },
      muestra
        ? h('span', { class: 'tienda-muestra', style: { '--tono': t.color } }, t.emoji)
        : h('img', { class: 'tienda-foto', src: escena.foto(t.id), alt: '', draggable: 'false' }),
      h('span', { class: 'tienda-nombre' }, t.nombre),
      h('span', { class: 'tienda-precio' }, precio),
      cuantos > 0 && !muestra && pestana === 'comprar' && h('span', { class: 'tienda-tienen' }, `×${cuantos}`));
  }

  // Lo que se elige en la tienda aparece en la casa, en modo edición, para acomodarlo.
  function prepararPara(t) {
    cerrarTienda();
    if (t.cat === 'pared' && escena.piso === PATIO) irArea(0); // en el patio no hay paredes
    if (modo !== 'decorar') entrarDecorar();
  }
  function elegirNuevo(t) { prepararPara(t); empezarNuevo(t); }
  function elegirGuardado(m) { prepararPara(tipos.get(m.tipo)); empezarGuardado(m); }

  // ================================================================ decorar
  // ---- ¿cabe? (las mismas reglas que el servidor, para pintar verde o rojo)
  const enEscalera = (x, z, piso) => piso < PATIO && datos.pisos >= 2 && esc && x === esc.x && z >= esc.desde && z <= esc.hasta;
  const enPuerta = (x, z, piso) => datos.patio && (piso === 0 || piso === PATIO) && x === datos.puerta.x && z === datos.puerta.z;
  function cabe(dato) {
    const t = tipos.get(dato.tipo);
    const piso = dato.piso || 0;
    if (t.cat === 'pared') {
      if (piso === PATIO) return false;
      if (dato.x < 0 || dato.x + t.w > LADO) return false;
      if (datos.patio && piso === 0 && dato.pared === 'der' && dato.x <= datos.puerta.x && datos.puerta.x < dato.x + t.w) return false;
      return !datos.muebles.some((m) => m.id !== dato.id && m.x != null && (m.piso || 0) === piso && m.pared === dato.pared && tipos.get(m.tipo).cat === 'pared'
        && dato.x < m.x + tipos.get(m.tipo).w && m.x < dato.x + t.w);
    }
    const celdas = escena.casillasDe(dato);
    if (celdas.some(([x, z]) => x >= LADO || z >= LADO || x < 0 || z < 0 || enEscalera(x, z, piso) || enPuerta(x, z, piso))) return false;
    const ocupadas = new Set();
    for (const m of datos.muebles) {
      if (m.id === dato.id || m.x == null || (m.piso || 0) !== piso) continue;
      const o = tipos.get(m.tipo);
      if (o.cat === 'pared' || Boolean(o.plano) !== Boolean(t.plano)) continue;
      for (const [x, z] of escena.casillasDe(m)) ocupadas.add(`${x},${z}`);
    }
    return celdas.every(([x, z]) => !ocupadas.has(`${x},${z}`));
  }
  function revisar() {
    if (!sel) return false;
    const e = escena.mueble(sel.id);
    const ok = cabe(e.dato);
    if (tipos.get(e.dato.tipo).cat === 'pared') escena.limpiarMarcas();
    else escena.marcar(escena.casillasDe(e.dato), ok, e.dato.piso || 0);
    sel.cabe = ok;
    pintarFlotante();
    return ok;
  }

  // El primer lugar libre del área que se está mirando (cerca del centro).
  function primerLugar(t, id) {
    const piso = t.cat === 'pared' && escena.piso === PATIO ? 0 : escena.piso;
    if (t.cat === 'pared') {
      for (const pared of ['der', 'izq']) {
        for (let x = 0; x <= LADO - t.w; x += 1) {
          const d = { id, tipo: t.id, x, z: 0, rot: 0, pared, piso };
          if (cabe(d)) return d;
        }
      }
      return { id, tipo: t.id, x: 0, z: 0, rot: 0, pared: 'der', piso };
    }
    const centro = (LADO - 1) / 2;
    const opciones = [];
    for (let x = 0; x <= LADO - t.w; x += 1) for (let z = 0; z <= LADO - t.d; z += 1) opciones.push({ x, z, d: Math.hypot(x + t.w / 2 - centro - 0.5, z + t.d / 2 - centro - 0.5) });
    opciones.sort((a, b) => a.d - b.d);
    for (const o of opciones) {
      const d = { id, tipo: t.id, x: o.x, z: o.z, rot: 0, pared: null, piso };
      if (cabe(d)) return d;
    }
    return { id, tipo: t.id, x: 0, z: 0, rot: 0, pared: null, piso };
  }

  function seleccionar(id, extra = {}) {
    const e = escena.mueble(id);
    sel = { id, tipo: e.dato.tipo, original: { ...e.dato }, ...extra };
    escena.seleccionar(id);
    revisar();
    pintarBarra();
  }

  function empezarNuevo(t) {
    if (sel) cancelar();
    const id = `nuevo-${Date.now()}`;
    escena.ponerMueble(primerLugar(t, id));
    seleccionar(id, { nuevo: true });
  }
  function empezarGuardado(m) {
    if (sel) cancelar();
    const lugar = primerLugar(tipos.get(m.tipo), m.id);
    escena.moverMueble(m.id, lugar);
    seleccionar(m.id, { guardado: true });
    sel.original = { ...m };
  }

  function moverA(casilla, pared) {
    const e = escena.mueble(sel.id);
    const t = tipos.get(e.dato.tipo);
    if (t.cat === 'pared') {
      if (!pared) return;
      const x = Math.max(0, Math.min(LADO - t.w, Math.round(pared.pos - t.w / 2)));
      escena.moverMueble(sel.id, { x, pared: pared.pared, z: 0, rot: 0, piso: pared.piso });
    } else {
      if (!casilla) return;
      const girado = e.dato.rot % 2 === 1;
      const we = girado ? t.d : t.w;
      const de = girado ? t.w : t.d;
      // el dedo queda en el centro del mueble
      const x = Math.max(0, Math.min(LADO - we, Math.round(casilla.fx - we / 2)));
      const z = Math.max(0, Math.min(LADO - de, Math.round(casilla.fz - de / 2)));
      if (x === e.dato.x && z === e.dato.z && casilla.p === (e.dato.piso || 0)) return;
      escena.moverMueble(sel.id, { x, z, piso: casilla.p });
    }
    revisar();
  }

  async function girar() {
    const e = escena.mueble(sel.id);
    const t = tipos.get(e.dato.tipo);
    if (t.cat === 'pared') return;
    const rot = (e.dato.rot + 1) % 4;
    const girado = rot % 2 === 1;
    const we = girado ? t.d : t.w;
    const de = girado ? t.w : t.d;
    escena.moverMueble(sel.id, { rot, x: Math.min(e.dato.x, LADO - we), z: Math.min(e.dato.z, LADO - de) });
    if (revisar() && !sel.nuevo && !sel.guardado) await guardarLugar();
  }

  // Deja todo como estaba (lo nuevo desaparece, lo guardado vuelve a la caja).
  function cancelar() {
    if (!sel) return;
    const { id, nuevo, guardado, original } = sel;
    escena.seleccionar(null);
    if (nuevo) escena.quitarMueble(id);
    else if (guardado) escena.moverMueble(id, { x: null });
    else escena.moverMueble(id, original);
    sel = null;
    escena.limpiarMarcas();
    pintarBarra();
  }

  // Lo que ya estaba puesto se guarda solito al soltarlo (si cabe).
  async function guardarLugar() {
    if (!sel || sel.nuevo || sel.guardado) return;
    const { dato } = escena.mueble(sel.id);
    if (!cabe(dato)) {
      aviso('Ahí no cabe 😅 Vuelve a su lugar.');
      escena.moverMueble(sel.id, sel.original);
      revisar();
      return;
    }
    try {
      await api.poner({ id: dato.id, x: dato.x, z: dato.z, rot: dato.rot, pared: dato.pared, piso: dato.piso || 0 });
      Object.assign(datos.muebles.find((m) => m.id === dato.id), { x: dato.x, z: dato.z, rot: dato.rot, pared: dato.pared, piso: dato.piso || 0 });
      sel.original = { ...dato };
    } catch (e) {
      aviso(e.datos?.error === 'lugar_ocupado' ? 'Ahí ya hay algo (quizá lo acaba de poner tu pareja).' : 'No se pudo guardar. Revisa la conexión.');
      escena.moverMueble(sel.id, sel.original);
      revisar();
    }
  }

  // Comprar lo nuevo / poner lo guardado, en el lugar donde quedó.
  async function confirmar() {
    if (!sel || sel.guardando) return;
    if (!revisar()) { aviso('Ahí no cabe: muévelo a un lugar verde 😅'); return; }
    const { dato } = escena.mueble(sel.id);
    const t = tipos.get(dato.tipo);
    const lugar = { x: dato.x, z: dato.z, rot: dato.rot, pared: dato.pared, piso: dato.piso || 0 };
    sel.guardando = true;
    try {
      if (sel.nuevo) {
        const r = await api.comprar(t.id);
        await api.poner({ id: r.id, ...lugar });
        datos.monedas = r.monedas;
        pintarMonedas();
        escena.seleccionar(null);
        escena.quitarMueble(sel.id);
        const nuevo = { id: r.id, tipo: t.id, ...lugar, dibujo: null, quien: yo.id };
        datos.muebles.push(nuevo);
        ponerUno(nuevo);
        chispas('🪙', monedas, 6);
        aviso(`¡Listo! ${t.nombre} ya está en ${lugar.piso === PATIO ? 'el patio' : 'la casa'} ✨`, 2400);
      } else {
        await api.poner({ id: sel.id, ...lugar });
        Object.assign(datos.muebles.find((m) => m.id === sel.id), lugar);
        escena.seleccionar(null);
      }
      sel = null;
      escena.limpiarMarcas();
      pintarBarra();
    } catch (e) {
      sel.guardando = false;
      if (e.datos?.error === 'sin_monedas') { datos.monedas = e.datos.monedas; pintarMonedas(); aviso('No les alcanza 😿'); return; }
      aviso(e.datos?.error === 'lugar_ocupado' ? 'Ahí ya hay algo. Prueba en otro lugar.' : 'No se pudo. Revisa la conexión.');
    }
  }

  async function guardarEnCaja() {
    const id = sel.id;
    try {
      await api.guardarMueble(id);
      escena.seleccionar(null);
      escena.moverMueble(id, { x: null });
      datos.muebles.find((m) => m.id === id).x = null;
      sel = null;
      escena.limpiarMarcas();
      pintarBarra();
      aviso('Guardado en «Mis cosas» 📦');
    } catch { aviso('No se pudo guardar. Revisa la conexión.'); }
  }

  async function vender() {
    const id = sel.id;
    const t = tipos.get(sel.tipo);
    const si = await confirmar_({ titulo: `¿Vender ${t.nombre.toLowerCase()}?`, texto: `Les devuelven ${Math.floor(t.precio / 2)} 🪙 (la mitad de lo que costó).`, no: 'No', si: 'Vender' });
    if (!si) return;
    try {
      const r = await api.vender(id);
      escena.seleccionar(null);
      escena.quitarMueble(id);
      datos.muebles = datos.muebles.filter((m) => m.id !== id);
      datos.monedas = r.monedas;
      pintarMonedas();
      sel = null;
      escena.limpiarMarcas();
      pintarBarra();
    } catch { aviso('No se pudo vender. Revisa la conexión.'); }
  }

  // ---- los botoncitos encima del mueble seleccionado
  function pintarFlotante() {
    if (!sel) { flotante.hidden = true; return; }
    const t = tipos.get(sel.tipo);
    const b = (ic, texto, alTocar, clase = '') => h('button', { type: 'button', class: `flotante-boton ${clase}`, onclick: alTocar, 'aria-label': texto, title: texto }, icono(ic), h('span', null, texto));
    const botones = [];
    if (t.cat !== 'pared') botones.push(b('girar', 'Girar', girar));
    if (sel.nuevo) botones.push(b('check', `Comprar 🪙${t.precio}`, confirmar, `principal ${sel.cabe ? '' : 'no'}`), b('cerrar', 'Quitar', cancelar));
    else if (sel.guardado) botones.push(b('check', 'Poner', confirmar, `principal ${sel.cabe ? '' : 'no'}`), b('cerrar', 'Quitar', cancelar));
    else {
      if (t.id === 'cuadro') botones.push(b('postal', 'Dibujo', () => elegirDibujo(sel.id)));
      botones.push(b('caja', 'Guardar', guardarEnCaja), b('moneda', 'Vender', vender), b('check', 'Listo', () => { if (!sel.cabe) cancelar(); else { escena.seleccionar(null); sel = null; escena.limpiarMarcas(); pintarBarra(); } }, 'principal'));
    }
    flotante.replaceChildren(...botones);
    flotante.hidden = false;
  }
  escena.alCuadro(() => {
    if (!sel || flotante.hidden) return;
    const p = escena.pantallaDe(sel.id);
    if (!p) return;
    const w = flotante.offsetWidth;
    const x = Math.max(6, Math.min(lugarEscena.clientWidth - w - 6, p.x - w / 2));
    const y = Math.max(6, p.y - flotante.offsetHeight - 14);
    flotante.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  });

  // ---- pintura, piso, segundo piso y patio
  async function cambiarCuarto(t) {
    const tiene = datos.tiene.includes(t.id);
    if (t.cat === 'casa') {
      const esPatio = t.id === 'patio';
      const area = esPatio ? PATIO : 1;
      if (tiene) { cerrarTienda(); irArea(area); return; }
      if (datos.monedas < t.precio) { aviso(`Les faltan ${t.precio - datos.monedas} 🪙 para ${esPatio ? 'el patio' : 'el segundo piso'}. ¡A dibujar! ✏️`); return; }
      const si = await confirmar_(esPatio
        ? { titulo: '¿Comprar el patio? 🌳', texto: `Cuesta ${t.precio} 🪙. Trae una puerta al fondo de la pared derecha del primer piso (si hay algo ahí, se guarda en «Mis cosas»). Afuera hay pasto, una cerquita y lugar para el jardín y las mascotas.`, no: 'Ahora no', si: '¡Comprarlo!' }
        : { titulo: '¿Comprar el segundo piso? 🏠', texto: `Cuesta ${t.precio} 🪙. Trae una escalera junto a la pared izquierda: si hay algo ahí, se guarda en «Mis cosas».`, no: 'Ahora no', si: '¡Comprarlo!' });
      if (!si) return;
      try {
        const r = await api.comprar(t.id);
        datos.monedas = r.monedas;
        datos.tiene.push(t.id);
        if (esPatio) datos.patio = true; else datos.pisos = 2;
        for (const id of r.guardados || []) { escena.moverMueble(id, { x: null }); datos.muebles.find((m) => m.id === id).x = null; }
        if (sel) cancelar();
        escena.ponerCuarto(datos.ajustes, datos.pisos, datos.patio);
        cerrarTienda();
        escena.verArea(area);
        pintarPisos();
        pintarMonedas();
        pintarBarra();
        chispas(esPatio ? '🌳' : '🏠', monedas, 6);
        aviso(esPatio ? '¡Ya tienen patio! 🌳 Sus personajes y mascotas pueden salir por la puerta.' : '¡Ya tienen segundo piso! 🏠 Arriba hay espacio para decorar.', 3800);
      } catch { aviso('No se pudo comprar. Revisa la conexión.'); }
      return;
    }
    if (datos.ajustes[t.cat] === t.id) return;
    try {
      if (tiene) await api.cuarto(t.id);
      else {
        if (datos.monedas < t.precio) { aviso(`Les faltan ${t.precio - datos.monedas} 🪙.`); return; }
        const r = await api.comprar(t.id);
        datos.monedas = r.monedas;
        datos.tiene.push(t.id);
        pintarMonedas();
      }
      datos.ajustes[t.cat] = t.id;
      escena.ponerCuarto(datos.ajustes, datos.pisos, datos.patio);
      pintarTienda();
    } catch { aviso('No se pudo cambiar. Revisa la conexión.'); }
  }

  // ================================================================ las mascotas 🐾
  function pedirNombre({ titulo, valor = '', si = 'Listo' }) {
    return new Promise((ok) => {
      let resultado = null;
      const entrada = h('input', { type: 'text', class: 'campo', maxlength: String(datos.nombreMax || 20), value: valor, 'aria-label': 'Nombre', autocomplete: 'off', enterkeyhint: 'done' });
      const { cerrar } = hoja({
        titulo,
        contenido: h('div', { class: 'hoja-nombre' }, entrada),
        acciones: [{ texto: 'Mejor no', clase: 'blanco' }, { texto: si, clase: 'fresa', onClick: () => { resultado = entrada.value.trim() || null; } }],
        alCerrar: () => ok(resultado),
      });
      entrada.addEventListener('keydown', (e) => { if (e.key === 'Enter') { resultado = entrada.value.trim() || null; cerrar(); } });
      setTimeout(() => { entrada.focus(); entrada.select(); }, 280);
    });
  }
  async function adoptar(t) {
    if (datos.monedas < t.precio) { aviso(`Les faltan ${t.precio - datos.monedas} 🪙 para adoptarlo. ¡A dibujar! ✏️`); return; }
    const nombre = await pedirNombre({ titulo: `¿Cómo se va a llamar su ${t.nombre.toLowerCase()}? ${t.emoji}`, valor: t.sugerido || '', si: `Adoptar · 🪙 ${t.precio}` });
    if (!nombre) return;
    try {
      const r = await api.adoptar(t.id, nombre);
      datos.monedas = r.monedas;
      datos.mascotas.push(r.mascota);
      pintarMonedas();
      cerrarTienda();
      escena.ponerMascota(r.mascota, { area: escena.piso });
      setTimeout(() => { escena.tocarMascota(r.mascota.id); lluviaDeCorazones(16); }, 450);
      aviso(`¡${r.mascota.nombre} ya vive con ustedes! 🐾`, 3400);
    } catch (e) {
      if (e.datos?.error === 'sin_monedas') { datos.monedas = e.datos.monedas; pintarMonedas(); aviso('No les alcanza 😿'); return; }
      aviso(e.datos?.error === 'ya_la_tienen' ? 'Ya tienen uno 💕' : e.datos?.error === 'nombre_invalido' ? 'Ese nombre no sirve: de 1 a 20 letras.' : 'No se pudo adoptar. Revisa la conexión.');
    }
  }
  async function renombrar(m) {
    const nombre = await pedirNombre({ titulo: `Un nombre nuevo para ${m.nombre}`, valor: m.nombre, si: 'Guardar' });
    if (!nombre || nombre === m.nombre) return;
    try {
      await api.nombrarMascota(m.id, nombre);
      m.nombre = nombre;
      escena.nombrarMascota(m.id, nombre);
      pintarTienda();
    } catch { aviso('No se pudo cambiar el nombre.'); }
  }
  // Tocar a una mascota: da un saltito y sale su menú (acariciar, un premio, jugar).
  function abrirMenuMascota(id) {
    const m = datos.mascotas.find((x) => x.id === id);
    if (!m) return;
    const gatito = m.tipo === 'siames';
    abrirMenu([['acariciar', '🥰', 'Acariciar'], ['premio', gatito ? '🐟' : '🦴', 'Un premio'], ['jugar', gatito ? '🧶' : '🎾', 'Jugar']].map(([tipo, emoji, texto]) => ({
      emoji, texto,
      alTocar: () => { escena.mimarMascota(yo.id, id, tipo); cuidarMascota(m); },
    })), `${gatito ? '🐱' : '🐶'} ${m.nombre}`);
  }
  function cuidarMascota(m) {
    if ((vida.mascotasHoy || []).includes(m.id)) return;
    vida.mascotasHoy = [...(vida.mascotasHoy || []), m.id];
    setTimeout(() => premiar({ tipo: 'mascota', id: m.id }, `🐾 ¡${m.nombre} está feliz!`), 2600);
  }

  // ================================================================ tocar la casa
  let toque = null; // { x, y, movio, arrastrando }
  escena.lienzo.addEventListener('pointerdown', (e) => {
    if (enSalida) return;
    cerrarMenu();
    toque = { x: e.clientX, y: e.clientY, movio: false, arrastrando: false };
    if (modo !== 'decorar') return;
    const que = escena.queHay(e);
    if (sel && (sel.nuevo || sel.guardado || que.mueble === sel.id)) {
      toque.arrastrando = true;
    } else if (que.mueble != null && escena.mueble(que.mueble)) {
      if (sel) { if (!sel.cabe) cancelar(); else { escena.seleccionar(null); sel = null; } }
      seleccionar(que.mueble);
      toque.arrastrando = true;
    }
    if (toque.arrastrando) { try { escena.lienzo.setPointerCapture(e.pointerId); } catch { /* nada */ } }
  });
  escena.lienzo.addEventListener('pointermove', (e) => {
    if (!toque) return;
    if (!toque.movio && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 8) toque.movio = true;
    if (modo === 'decorar' && toque.arrastrando && toque.movio && sel) {
      const que = escena.queHay(e, { soloPiso: true });
      moverA(que.casilla, que.pared);
    }
  });
  escena.lienzo.addEventListener('pointerup', async (e) => {
    const t = toque;
    toque = null;
    if (!t) return;
    if (modo === 'decorar') {
      if (t.arrastrando && t.movio) await guardarLugar();
      else if (!t.arrastrando && !t.movio && sel && !sel.nuevo && !sel.guardado) {
        // tocar el piso vacío suelta el mueble
        if (!sel.cabe) cancelar(); else { escena.seleccionar(null); sel = null; escena.limpiarMarcas(); pintarBarra(); }
      }
      return;
    }
    if (t.movio) return;
    const que = escena.queHay(e);
    if (que.personaje) {
      if (que.personaje === yo.id) {
        const a = datos.animo[yo.id] || {};
        escena.tocarPersonaje(yo.id, a.pospuso ? (a.pospuso === 'mal' ? '🤒' : '💼') : '😊');
        abrirMenuPersonaje();
      } else {
        // tocar a tu pareja: tu personaje va a darle un abrazo
        escena.irAbrazar(yo.id, pareja.id);
        escena.tocarPersonaje(pareja.id, '💛');
        const a = datos.animo[pareja.id] || {};
        aviso(a.pospuso ? `${pareja.nombre} ${a.pospuso === 'mal' ? 'no se siente bien hoy 🤒' : 'está ocupado hoy 💼'}. ¡Un abracito!` : `¡Abrazo para ${pareja.nombre}! 🤗`, 2200);
      }
      return;
    }
    if (que.mascota != null) {
      if (escena.tocarMascota(que.mascota)) abrirMenuMascota(que.mascota);
      return;
    }
    // ☁️ Easter egg: si tocas al perrito nube, sale volando con sus orejas.
    if (que.mueble != null && escena.volarPerrito(que.mueble)) {
      aviso(['☁️ ¡Wiii! ¡Está volando con sus orejitas!', '☁️ Shh… es un perrito nube', '☁️ ¡Se fue a dar una vueltita por el cielo!'][Math.floor(Math.random() * 3)], 2400);
      chispas('☁️', lugarEscena, 6);
      return;
    }
    if (que.mueble != null && escena.mandarAUsar(yo.id, que.mueble)) return;
    if (que.casilla) escena.llamar(yo.id, que.casilla);
  });
  escena.lienzo.addEventListener('pointercancel', () => { toque = null; });

  // ================================================================ la vida en la casa 💞
  const nombreDe = (id) => (id === yo.id ? yo.nombre : pareja.nombre);
  const cuentaDe = (id) => (id === yo.id ? yo : pareja);

  function pintarCarino() {
    const n = vida.nivel;
    const k = n.siguiente ? (vida.carino - n.desde) / (n.siguiente - n.desde) : 1;
    chipCarino.replaceChildren(h('span', { class: 'carino-corazon', 'aria-hidden': 'true' }, '💞'), h('span', { class: 'carino-texto' }, h('strong', null, `Nv ${n.nivel}`), h('small', null, n.nombre)), h('span', { class: 'carino-barra', 'aria-hidden': 'true' }, h('i', { style: { width: `${Math.round(Math.max(0.05, k) * 100)}%` } })));
    chipCarino.setAttribute('aria-label', `Cariño: nivel ${n.nivel}, ${n.nombre}. Toca para ver más.`);
  }

  // ---- los deseos del día (un botoncito encima de la casa; se ven en una hoja)
  let hojaDeseos = null;
  function tarjetasDeseos() {
    return [pareja.id, yo.id].map((id) => {
      const d = vida.deseos[id];
      if (!d) return null;
      const quien = cuentaDe(id);
      return h('article', { class: `deseo ${d.cumplido ? 'cumplido' : ''}`, style: { '--color': quien.color } },
        h('span', { class: 'deseo-cara' }, caritaDe(quien, 'chica')),
        h('p', { class: 'deseo-texto' }, h('small', null, '💭 Deseo de hoy'), `${quien.nombre} ${d.texto} ${d.emoji}`),
        d.cumplido
          ? h('span', { class: 'deseo-hecho' }, '✓ Cumplido')
          : h('button', { type: 'button', class: 'boton chico sol', onclick: () => { if (hojaDeseos) hojaDeseos.cerrar(); cumplirDeseo(id); } }, d.salida ? '¡Vamos!' : '¡Hacerlo!'));
    }).filter(Boolean);
  }
  function pintarDeseos() {
    const faltan = [pareja.id, yo.id].filter((id) => vida.deseos[id] && !vida.deseos[id].cumplido).length;
    botonDeseos.replaceChildren(h('span', { class: 'casa-deseos-ic', 'aria-hidden': 'true' }, '💭'), h('span', { class: `casa-deseos-n ${faltan ? '' : 'listo'}`, 'aria-hidden': 'true' }, faltan ? String(faltan) : '✓'));
    botonDeseos.setAttribute('aria-label', faltan ? `Los deseos de hoy: faltan ${faltan}` : 'Los deseos de hoy: ¡cumplidos!');
    botonDeseos.classList.toggle('pendiente', faltan > 0);
    escena.ponerDeseos(Object.fromEntries(Object.entries(vida.deseos).filter(([, d]) => !d.cumplido).map(([id, d]) => [id, d.emoji])));
    if (hojaDeseos) hojaDeseos.cuerpo.replaceChildren(...tarjetasDeseos());
  }
  function verDeseos() {
    cerrarMenu();
    const cuerpo = h('div', { class: 'vida-deseos' }, ...tarjetasDeseos());
    const { cerrar } = hoja({
      titulo: '💭 Los deseos de hoy',
      contenido: h('div', null, h('p', { class: 'hoja-texto' }, `Cada quien tiene uno distinto cada día. Cumplirlo da +${vida.premios.deseo.monedas} 🪙 y +${vida.premios.deseo.carino} 💞.`), cuerpo),
      acciones: [{ texto: 'Cerrar', clase: 'blanco' }],
      alCerrar: () => { hojaDeseos = null; },
    });
    hojaDeseos = { cerrar, cuerpo };
  }

  async function premiar(cuerpo, quePaso) {
    try {
      const r = await api.vida(cuerpo);
      vida = r.vida;
      datos.monedas = r.monedas;
      pintarMonedas();
      pintarCarino();
      pintarDeseos();
      const partes = [];
      if (r.ganado.monedas) partes.push(`+${r.ganado.monedas} 🪙`);
      if (r.ganado.carino) partes.push(`+${r.ganado.carino} 💞`);
      if (partes.length) {
        aviso(`${quePaso} ${partes.join(' · ')}`, 3000);
        chispas('💞', chipCarino, 6);
      }
      if (r.subioDeNivel) {
        setTimeout(() => {
          lluviaDeCorazones(26);
          hoja({ titulo: '💞 ¡Subieron de nivel!', contenido: h('div', { class: 'hoja-carino' }, h('p', { class: 'carino-nuevo' }, vida.nivel.nombre), h('p', { class: 'hoja-texto' }, `Ahora ${yo.nombre} y ${pareja.nombre} son «${vida.nivel.nombre}» 🥰`)), acciones: [{ texto: '¡Awww! 💕', clase: 'fresa' }] });
        }, 900);
      }
    } catch { /* sin premio, no pasa nada */ }
  }

  function cumplirDeseo(id) {
    const d = vida.deseos[id];
    if (!d || d.cumplido) return;
    if (d.salida) { irDeSalida(d.salida); return; }
    // si el deseo es de tu pareja, se lo cumple tu personaje; si es tuyo, el de tu pareja
    const hace = id === pareja.id ? yo.id : pareja.id;
    escena.accion(hace, d.accion);
    setTimeout(() => premiar({ tipo: 'deseo', id: d.id, quien: id }, `💭 ¡Deseo de ${nombreDe(id)} cumplido!`), 2600);
  }

  // ---- salir de la casa
  function elegirSalida() {
    cerrarMenu();
    let cerrar = () => {};
    ({ cerrar } = hoja({
      titulo: '🚪 ¿A dónde van?',
      clase: 'hoja-salidas',
      contenido: h('div', null,
        h('p', { class: 'hoja-texto' }, vida.salidaHoy ? 'Ya salieron hoy, pero pueden volver a salir cuando quieran 💕' : `La primera salida del día da +${vida.premios.salida.monedas} 🪙 y cariño 💞`),
        h('div', { class: 'salidas' }, vida.salidas.map((x, i) => h('button', {
          type: 'button', class: `salida salida-${x.id}`, style: { '--i': i },
          onclick: () => { cerrar(); irDeSalida(x.id); },
        }, h('span', { class: 'salida-emoji', 'aria-hidden': 'true' }, x.emoji), h('strong', null, x.nombre), x.hoy && h('small', null, '✓ hoy'))))),
      acciones: [{ texto: 'Mejor no', clase: 'blanco' }],
    }));
  }

  async function irDeSalida(id) {
    if (enSalida) return;
    if (modo === 'decorar') salirDecorar();
    cerrarMenu();
    enSalida = true;
    lugarEscena.classList.add('en-salida');
    pintarPisos();
    pintarBarra();
    let cancelado = false;
    const original = escena.volverACasa;
    escena.volverACasa = () => { cancelado = true; original(); };
    await escena.salir(id, { orden: [yo.id, pareja.id], alNarrar: (texto) => decir(texto, { fija: true, narra: true }) });
    escena.volverACasa = original;
    enSalida = false;
    lugarEscena.classList.remove('en-salida');
    decir('');
    pintarPisos();
    pintarBarra();
    if (!cancelado) {
      const deseoCumplido = Object.entries(vida.deseos).find(([, d]) => d.salida === id && !d.cumplido);
      await premiar({ tipo: 'salida', id }, '🏠 ¡Qué linda salida!');
      if (deseoCumplido) premiar({ tipo: 'deseo', id: deseoCumplido[1].id, quien: deseoCumplido[0] }, `💭 ¡Deseo de ${nombreDe(deseoCumplido[0])} cumplido!`);
    }
  }

  // ---- el menú de abajo (de tu personaje o de una mascota)
  let relojMenu = null;
  function abrirMenu(opciones, titulo = null) {
    if (enSalida || modo === 'decorar') return;
    decir('');
    menu.replaceChildren(...[
      titulo && h('span', { class: 'vida-menu-titulo' }, titulo),
      ...opciones.map(({ emoji, texto, alTocar }) => h('button', {
        type: 'button', class: 'vida-menu-boton', role: 'menuitem', 'aria-label': texto, title: texto,
        onclick: () => { cerrarMenu(); alTocar(); },
      }, h('span', null, emoji), h('small', null, texto))),
    ].filter(Boolean));
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add('abierto'));
    clearTimeout(relojMenu);
    relojMenu = setTimeout(cerrarMenu, 6000);
  }
  function cerrarMenu() { clearTimeout(relojMenu); menu.classList.remove('abierto'); menu.hidden = true; }
  function abrirMenuPersonaje() {
    abrirMenu(ACCIONES.map(([id, emoji, texto]) => ({
      emoji, texto,
      alTocar: () => {
        escena.accion(yo.id, id);
        // si era el deseo de tu pareja, ¡cumplido!
        const d = vida.deseos[pareja.id];
        if (d && !d.cumplido && d.accion === id) setTimeout(() => premiar({ tipo: 'deseo', id: d.id, quien: pareja.id }, `💭 ¡Deseo de ${pareja.nombre} cumplido!`), 2600);
      },
    })));
  }

  // ---- lo que pasa solito
  let relojEvento = null;
  escena.alEvento((texto) => {
    evento.textContent = texto;
    evento.classList.remove('visible');
    void evento.offsetWidth;
    evento.classList.add('visible');
    clearTimeout(relojEvento);
    relojEvento = setTimeout(() => evento.classList.remove('visible'), 4200);
    if (!vida.eventoHoy) { vida.eventoHoy = true; premiar({ tipo: 'evento' }, '💞 ¡Qué momento tan bonito!'); }
  });

  function verCarino() {
    const n = vida.nivel;
    const P = vida.premios;
    hoja({
      titulo: `💞 Nivel ${n.nivel}: ${n.nombre}`,
      clase: 'hoja-carino',
      contenido: h('div', null,
        h('p', { class: 'hoja-texto' }, n.siguiente ? `Llevan ${vida.carino} de cariño. A los ${n.siguiente} serán «${n.siguienteNombre}».` : `¡Llevan ${vida.carino} de cariño! Llegaron a lo más alto 💖`),
        h('ol', { class: 'carino-niveles' }, vida.niveles.map((x, i) => h('li', { class: i + 1 <= n.nivel ? 'logrado' : '' }, h('span', null, i + 1 <= n.nivel ? '💖' : '🤍'), h('strong', null, x.nombre), h('small', null, `${x.desde}`)))),
        h('p', { class: 'subtitulo' }, 'Cómo sube'),
        h('ul', { class: 'ganancias' },
          h('li', null, `💭 Cumplir el deseo del día de cada quien: +${P.deseo.carino} (y +${P.deseo.monedas} 🪙)`),
          h('li', null, `🚪 Salir juntos: +${P.salida.carino} la primera del día (y +${P.salida.monedas} 🪙), +${P.lugar.carino} por cada lugar distinto`),
          P.mascota && h('li', null, `🐾 Cuidar a cada mascota: +${P.mascota.carino} al día (y +${P.mascota.monedas} 🪙)`),
          h('li', null, `💐 Ver un momento bonito en la casa: +${P.evento.carino} al día`))),
      acciones: [{ texto: '¡A quererse! 💕', clase: 'fresa' }],
    });
  }

  pintarCarino();
  pintarDeseos();

  // ================================================================ hojas
  function verAlcancia() {
    const g = datos.ganancias;
    hoja({
      titulo: `🪙 ${datos.monedas} monedas`,
      clase: 'hoja-alcancia',
      contenido: h('div', null,
        h('p', { class: 'hoja-texto' }, 'La alcancía es de los dos. Se llena así:'),
        h('ul', { class: 'ganancias' },
          h('li', null, `✏️ Cada dibujo: +${g.dibujo}`), h('li', null, `💛 Si dibujan los dos el mismo día: +${g.pareja}`),
          h('li', null, `🏆 Reto de la semana: +${g.reto}`), h('li', null, `🔥 Cada 7 días de racha: +${g.semana}`),
          h('li', null, `💭 Pregunta del día: +${g.pregunta}`), h('li', null, `💌 Una cartita al día: +${g.carta}`)),
        datos.movimientos.length > 0 && h('p', { class: 'subtitulo' }, 'Lo último'),
        h('ul', { class: 'movimientos' }, datos.movimientos.map((m) => {
          const compra = m.motivo.startsWith('compra:');
          const nombre = compra ? `🛍️ ${(tipos.get(m.motivo.slice(7)) || { nombre: 'Compra' }).nombre}` : MOTIVOS[m.motivo] || m.motivo;
          const quien = m.quien ? ` · ${m.quien === yo.id ? yo.nombre : pareja.nombre}` : '';
          return h('li', { class: m.cantidad < 0 ? 'gasto' : 'ganancia' }, h('span', null, `${nombre}${quien}`), h('strong', null, `${m.cantidad > 0 ? '+' : ''}${m.cantidad}`));
        }))),
      acciones: [{ texto: '¡A dibujar para ganar más!', clase: 'sol' }],
    });
  }

  // Elegir qué dibujo va en el cuadro (de este mes y el anterior).
  async function elegirDibujo(id) {
    const hoyDatos = await api.hoy().catch(() => null);
    if (!hoyDatos) return;
    const [a, m] = hoyDatos.fecha.split('-').map(Number);
    const meses = [`${a}-${String(m).padStart(2, '0')}`];
    if (m > 1) meses.push(`${a}-${String(m - 1).padStart(2, '0')}`);
    const dias = (await Promise.all(meses.map((x) => api.mes(x).catch(() => ({ dias: [] }))))).flatMap((r) => r.dias).reverse();
    const opciones = [];
    for (const d of dias) {
      if (d.yo) opciones.push({ fecha: d.fecha, quien: yo.id, mini: d.yo.mini, nombre: yo.nombre, tema: d.tema });
      if (d.pareja && d.pareja.visible) opciones.push({ fecha: d.fecha, quien: pareja.id, mini: d.pareja.mini, nombre: pareja.nombre, tema: d.tema });
    }
    let cerrar = () => {};
    ({ cerrar } = hoja({
      titulo: '¿Qué dibujo va en el cuadro?',
      clase: 'hoja-tienda',
      contenido: opciones.length
        ? h('div', { class: 'cuadro-rejilla' }, opciones.map((o) => h('button', {
          type: 'button', class: 'cuadro-opcion', 'aria-label': `${o.nombre}, ${fechaCorta(o.fecha)}: ${o.tema}`,
          onclick: async () => {
            try {
              await api.cuadro({ id, fecha: o.fecha, quien: o.quien });
              datos.muebles.find((x) => x.id === id).dibujo = `${o.fecha}/${o.quien}`;
              const img = await cargarImagen(urlDibujo(o.fecha, o.quien, 'casa'));
              escena.ponerFotoEn(id, img);
              cerrar();
            } catch { aviso('No se pudo poner ese dibujo.'); }
          },
        }, h('img', { src: o.mini, alt: '' }), h('span', null, `${o.nombre} · ${fechaCorta(o.fecha)}`))))
        : h('p', { class: 'vacio' }, 'Todavía no hay dibujos para colgar.'),
      acciones: [{ texto: 'Cerrar', clase: 'blanco' }],
    }));
  }

  pintarBarra();
  if (!datos.muebles.length) setTimeout(() => aviso(`¡Su casita está vacía! Tienen ${datos.monedas} 🪙: abran la tienda 🛍️`, 4200), 1200);
  else setTimeout(() => { if (modo === 'ver' && !enSalida) decir('Toca el piso y tu personaje camina hasta allá. Toca un mueble, a tu pareja, a tu personaje o a una mascota 💛'); }, 1300);
  api.hoy().then((d) => ponerRacha(d.nivelRacha)).catch(() => {});

  return () => { cerrarTienda(); escena.destruir(); };
}

// `confirmar` de ui.js (aquí "confirmar" es comprar lo que se está poniendo).
const confirmar_ = confirmar;

// ------------------------------------------------------------------ el editor del personaje
export async function modoPersonaje() {
  const { yo } = app.sesion;
  const datos = await api.casa();
  const guia = dibujarGuia();
  const actual = datos.avatares[yo.id] ? await cargarImagen(urlAvatar(yo.id, datos.avatares[yo.id])).catch(() => null) : null;
  return {
    chip: { texto: '🏠 Tu personaje', clase: 'reto', alTocar: () => aviso('Dibújate encima del monito gordito: cabeza, panza, bracitos y piernitas. ¡Así se va a mover en la casa!', 5200) },
    borrador: `personaje-${yo.id}`,
    lienzo: { ancho: ANCHO_P, alto: ALTO_P, papel: null, guia },
    textoTerminar: 'Guardar',
    alEntrar: 'Dibújate encima del monito: cada parte se mueve sola en la casa 🕺',
    volver: 'casa',
    radio: false,
    extras: [{
      texto: 'Cuerpo base', icono: 'cuerpo',
      async alTocar(lienzo) {
        const si = await confirmar({ titulo: '¿Poner el cuerpo de base?', texto: `Pone a tu ${yo.carita === 'mapache' ? 'mapache' : yo.carita === 'siames' ? 'gato siamés' : 'animalito'} en la capa de abajo, para que le dibujes ropita, peinado o lo que quieras encima.`, no: 'No', si: 'Ponerlo' });
        if (!si) return;
        lienzo.ponerImagen(await dibujarCuerpoBase(yo), 0);
        lienzo.elegirCapa(1);
        aviso('Listo: ahora estás en la capa de arriba ✏️');
      },
    }],
    async preparar(lienzo) {
      // Si ya tenía personaje (y no hay borrador), se empieza desde ese.
      if (actual && lienzo.estaVacio()) lienzo.cargarCapas([actual, null]);
    },
    async terminar(lienzo, ui) {
      ui.ocupado(true, 'Guardando…');
      try {
        await api.avatar(lienzo.exportarFinal({ ancho: 480, alto: 640 }));
        aviso('¡Tu personaje ya vive en la casa! 🏠', 3200);
        return true;
      } catch {
        aviso('No se pudo guardar. Revisa la conexión e inténtalo otra vez.', 4200);
        return false;
      }
    },
  };
}
