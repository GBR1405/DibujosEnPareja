// La vida en la casa 💞: lo que hace que valga la pena entrar todos los días.
//
//   - Cariño: una medida de la relación que sube con lo que hacen juntos (salir, cumplir
//     deseos, ver momentos bonitos). Tiene niveles con nombre.
//   - Deseos del día: cada personaje tiene uno distinto cada día (el mismo en los dos
//     teléfonos). Cumplirlo da monedas y cariño, una vez por día.
//   - Salidas: un picnic en el parque, ir al cine, al café o a ver las estrellas. La primera salida del
//     día da monedas; cada lugar distinto, un poquito de cariño.
//   - Eventos: lo que pasa solito en la casa (flores, bailes, besitos…). El primero del día
//     suma cariño.
//
// Todo se anota con una clave única (como la alcancía), así nada se cuenta dos veces.

const SALIDAS = [
  { id: 'patio', nombre: 'Picnic en el parque', emoji: '🧺', lugar: 'El parque' },
  { id: 'cine', nombre: 'Ir al cine', emoji: '🎬', lugar: 'El cine' },
  { id: 'cafe', nombre: 'Cita en el café', emoji: '☕', lugar: 'El café' },
  { id: 'estrellas', nombre: 'Ver las estrellas', emoji: '🔭', lugar: 'La colina' },
];

// `salida`: se cumple yendo a ese lugar. `accion`: se cumple con esa acción en la casa.
const DESEOS = [
  { id: 'cine', texto: 'quiere ir al cine', emoji: '🎬', salida: 'cine' },
  { id: 'patio', texto: 'quiere un picnic en el parque', emoji: '🧺', salida: 'patio' },
  { id: 'cafe', texto: 'quiere una cita en el café', emoji: '☕', salida: 'cafe' },
  { id: 'estrellas', texto: 'quiere ver las estrellas', emoji: '🔭', salida: 'estrellas' },
  { id: 'abrazo', texto: 'quiere un abrazo largo', emoji: '🤗', accion: 'abrazo' },
  { id: 'bailar', texto: 'quiere bailar contigo', emoji: '💃', accion: 'bailar' },
  { id: 'besito', texto: 'quiere un besito', emoji: '😘', accion: 'besito' },
  { id: 'regalo', texto: 'quiere una sorpresita', emoji: '🎁', accion: 'regalo' },
];

const NIVELES = [
  { desde: 0, nombre: 'Recién conocidos' },
  { desde: 10, nombre: 'Amigos cercanos' },
  { desde: 25, nombre: 'Novios' },
  { desde: 50, nombre: 'Inseparables' },
  { desde: 90, nombre: 'Almas gemelas' },
  { desde: 150, nombre: 'Amor de película' },
];

const PREMIOS = {
  deseo: { monedas: 8, carino: 2 },
  salida: { monedas: 10, carino: 3 },  // la primera salida del día
  lugar: { carino: 1 },                // cada lugar distinto, una vez al día
  evento: { carino: 1 },               // el primer evento del día
  mascota: { monedas: 3, carino: 1 },  // cuidar a cada mascota, una vez al día
};

// Un número "al azar" pero fijo para el mismo texto.
function hash(texto) {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

// El deseo de `quien` el día `fecha` (distinto al de su pareja ese día).
function deseoDe(fecha, quien, otra) {
  const a = hash(`${fecha}|${quien}`) % DESEOS.length;
  if (!otra) return DESEOS[a];
  const b = hash(`${fecha}|${otra}`) % DESEOS.length;
  // si a los dos les tocó lo mismo, el que va segundo (por id) toma el siguiente
  if (a === b && quien > otra) return DESEOS[(a + 1) % DESEOS.length];
  return DESEOS[a];
}

function nivelDe(carino) {
  let i = 0;
  NIVELES.forEach((n, k) => { if (carino >= n.desde) i = k; });
  const sig = NIVELES[i + 1] || null;
  return { nivel: i + 1, nombre: NIVELES[i].nombre, desde: NIVELES[i].desde, siguiente: sig ? sig.desde : null, siguienteNombre: sig ? sig.nombre : null };
}

module.exports = { SALIDAS, DESEOS, NIVELES, PREMIOS, deseoDe, nivelDe, salidaDe: (id) => SALIDAS.find((s) => s.id === id) || null };
