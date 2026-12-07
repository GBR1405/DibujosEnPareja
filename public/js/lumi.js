// 🌙 Las visitas de Lumi en la pantalla de Hoy: cuando alguien la está pasando mal, Lumi
// (el hada de la galaxia) llega a acompañarla con un mensajito de su pareja.
//
// Cada visita sale solo para `para`, cada vez que entra a la app, hasta que diga que ya
// está mejor (eso se guarda en el servidor y le llega un aviso a su pareja). Si cierra la
// app antes, o dice que todavía no, vuelve a salir la próxima vez.
//
// Cómo es: una noche estrellada con una luna enorme (vía láctea, estrellas fugaces,
// montañas, un lago donde se refleja la luna, una colina con su árbol y su columpio,
// florecitas que brillan y luciérnagas); Lumi, una bolita de luz con alitas, llega volando
// desde la luna y le
// habla (al primer toque para seguir, empieza a sonar su canción: musica-1.mp3). Le trae
// una carta de su pareja, que baja de la luna. Le pregunta si ya está mejor; si no, va
// por una máscara de perrito nube (Cinnamoroll) para hacerla reír, juegan a reventar las
// nubecitas grises que tapan la luna, respiran juntas… y le pregunta otra vez.
//
// Para ver una visita de ensayo, sin guardar nada: ?lumi en la dirección.

import { h } from './ui.js';
import { api } from './api.js';

export const VISITAS = [
  {
    id: 'animo-luna',
    para: 'dos',
    // el mensajito de su pareja (tal cual lo escribió)
    nota: 'La luna está hermosa, ¿verdad? Amor, yo te amo y lo menos que quiero es que te sientas mal, espero que todo salga a mejor, sabes que te quiero, toda esta app la hice especialmente para ti, para que puedas dibujar, despejarte y especialmente estar un ratito juntos',
  },
];

// ¿Toca una visita? (la primera que sea para mí y que todavía no terminó)
export function visitaPendiente(sesion, { ensayo = false } = {}) {
  if (ensayo) return VISITAS[0];
  const hechas = sesion.lumi || [];
  return VISITAS.find((v) => v.para === sesion.yo.id && !hechas.includes(v.id)) || null;
}

// Lo que dice Lumi.
const DICE = {
  hola: (yo, pareja) => [
    `¡Hola, ${yo.nombre}! ✨ Soy Lumi, un hadita que vive en esta app.`,
    `${pareja.nombre} me contó que hoy te sientes sentimental… y vine volando a acompañarte un ratito 💛`,
    'Está bien sentirse así. No tienes que estar bien todo el tiempo: los días nublados también son parte del cielo ☁️',
    'Lo que sientes importa, y tú importas muchísimo. No estás sola: aquí estoy yo… y está alguien que te quiere un montón.',
    `${pareja.nombre} me pidió que te trajera algo. Mira la luna… 🌙`,
  ],
  despues: [
    '¿Ves? Hay alguien que piensa en ti todo el tiempo 🥹',
    'Eres dulce, eres valiente y dibujas cosas que hacen sonreír a quien las ve 🎨',
    'Y posponer un dibujo está bien: descansa, abrázate fuerte y tómate tu tiempo. El lápiz te va a esperar igual de feliz ✏️',
  ],
  voy: ['Está bien, no hay ninguna prisa 💛', 'Mmm… ¡ya sé! ¡Espérame un segundito!'],
  mascara: (pareja) => [
    '¡Tarán! ✨ ¡Soy Cinnamoroll! …bueno, casi 🤭',
    `${pareja.nombre} me dijo que te encanta. ¿Me queda bien? ☁️`,
    '¡Las orejas no me dejan ver nada! Jiji 😆',
  ],
  juego: ['Ahora ayúdame con algo: unas nubecitas grises están tapando la luna.', '¡Revienta todas para que vuelva a brillar! ☁️'],
  ganaste: ['¡Lo lograste! 🌙✨', '¿Ves? Las nubes siempre se van… aunque a veces tarden un poquito.', 'Una cosita más: respiremos juntas, despacito. Sigue la bolita de luz.'],
  mejor: (pareja) => [
    '¡Qué alegría! ✨',
    `Le voy a contar a ${pareja.nombre} que ya estás mejor. Va a estar feliz 💛`,
    'Y recuerda: aquí estoy cuando me necesites. ¡Te quiero mucho! 🌙',
  ],
  todavia: (pareja) => [
    'Está bien, de verdad. A veces el corazón necesita más tiempo, y eso también está bien 💛',
    `Te dejo un abrazo enorme de mi parte… y otro de parte de ${pareja.nombre} 🫂`,
    `Vuelvo a visitarte la próxima vez que entres. Y si quieres, escríbele a ${pareja.nombre}: le encantaría saber de ti 💌`,
  ],
};

const SOBRE = `<svg viewBox="0 0 120 84" aria-hidden="true" fill="none" stroke="#3a2745" stroke-width="3" stroke-linejoin="round">
  <rect x="4" y="18" width="112" height="62" rx="10" fill="#fff6f9"/>
  <path d="M6 76l42-28M114 76L72 48" stroke-width="2.4"/>
  <path class="solapa" d="M6 22l54 38 54-38c-2-3-4-4-8-4H14c-4 0-6 1-8 4z" fill="#ffd6e3"/>
  <path d="M60 52c-7-5-11-9-11-13 0-4 4-6 7-4 2 1 3 3 4 4 1-1 2-3 4-4 3-2 7 0 7 4 0 4-4 8-11 13z" fill="#ff6f91" stroke-width="2.4"/>
</svg>`;
const NUBE = `<svg viewBox="0 0 84 56" aria-hidden="true" fill="none" stroke="#3a2745" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
  <path d="M18 50a13 13 0 0 1-1-26 17 17 0 0 1 32-8 14 14 0 0 1 22 14 10 10 0 0 1-2 20z" fill="#bdb8cf"/>
  <path d="M30 32q3 3 6 0M48 32q3 3 6 0" stroke-width="2.4"/>
  <path d="M38 41q4-3 8 0" stroke-width="2.4"/>
  <path d="M27 36q-2 3-2 4a2 2 0 0 0 4 0q0-1-2-4z" fill="#8fc4ff" stroke-width="1.4"/>
</svg>`;

function estilosGalaxia() {
  if (document.querySelector('link[href="/galaxia.css"]')) return Promise.resolve();
  return new Promise((ok) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = '/galaxia.css';
    l.onload = ok;
    l.onerror = ok;
    document.head.append(l);
  });
}

// ------------------------------------------------------------------ el cielo
// Por capas, de atrás para adelante: la vía láctea, las estrellas (y unas grandes de cuatro
// puntas), un planetita con anillo, neblina que pasa, la luna (con cráteres y su anillo de
// luz), estrellas fugaces de vez en cuando, las montañas, el lago con el reflejo de la luna
// (que se apaga cuando las nubes la tapan), la colina con su árbol y su columpio,
// florecitas que brillan y luciérnagas.
const azar = (a, b) => a + Math.random() * (b - a);
const DESTELLO = '<svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0-10 1.5-1.5 10 0 1.5 1.5 0 10-1.5 1.5-10 0-1.5-1.5z" fill="#fff6c9"/></svg>';
const PLANETA = `<svg viewBox="0 0 64 44" aria-hidden="true" fill="none" stroke-linecap="round">
  <defs><radialGradient id="lumiPlaneta" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#ffeaf4"/><stop offset=".5" stop-color="#ffb3d1"/><stop offset="1" stop-color="#b68cf0"/></radialGradient></defs>
  <g transform="rotate(-14 32 22)">
    <ellipse cx="32" cy="22" rx="27" ry="6" stroke="#fff3c4" stroke-opacity=".45" stroke-width="2.4"/>
    <circle cx="32" cy="22" r="13" fill="url(#lumiPlaneta)"/>
    <path d="M22 16q10-5 20 0" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
    <path d="M5 22A27 6 0 0 0 59 22" stroke="#fff3c4" stroke-opacity=".85" stroke-width="2.4"/>
  </g>
</svg>`;
const MONTES = `<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="lumiMonteLejos" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4699"/><stop offset="1" stop-color="#2a2768"/></linearGradient>
    <linearGradient id="lumiMonteCerca" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d2a72"/><stop offset="1" stop-color="#1b1848"/></linearGradient>
  </defs>
  <path d="M0 52L22 40Q27 36 32 40L48 50L72 26Q78 20 84 26L104 44L124 36L148 14Q155 8 162 14L188 40L210 32L236 8Q243 2 250 8L276 36L298 28L322 12Q329 6 336 12L360 34L382 24Q388 20 394 25L400 30V100H0z" fill="url(#lumiMonteLejos)"/>
  <path d="M0 52L22 40Q27 36 32 40L48 50L72 26Q78 20 84 26L104 44L124 36L148 14Q155 8 162 14L188 40L210 32L236 8Q243 2 250 8L276 36L298 28L322 12Q329 6 336 12L360 34L382 24Q388 20 394 25L400 30" fill="none" stroke="#fff1c2" stroke-opacity=".22" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
  <path d="M0 76L24 62Q30 58 36 62L58 72L86 54Q92 50 98 54L124 68L150 58L176 44Q182 40 188 44L214 64L240 58L266 48Q272 44 278 48L306 66L332 58L356 50Q362 46 368 50L400 62V100H0z" fill="url(#lumiMonteCerca)"/>
  <path d="M0 76L24 62Q30 58 36 62L58 72L86 54Q92 50 98 54L124 68L150 58L176 44Q182 40 188 44L214 64L240 58L266 48Q272 44 278 48L306 66L332 58L356 50Q362 46 368 50L400 62" fill="none" stroke="#fff1c2" stroke-opacity=".12" stroke-width="1.2" vector-effect="non-scaling-stroke"/>
</svg>`;
const COLINA = `<svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="lumiColina" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d1a52"/><stop offset="1" stop-color="#0d0b27"/></linearGradient></defs>
  <path d="M0 30Q50 52 110 40T240 46Q300 30 400 18V100H0z" fill="#17143f"/>
  <path d="M0 22Q70 6 150 34T300 48Q350 50 400 42V100H0z" fill="url(#lumiColina)"/>
  <path d="M0 22Q70 6 150 34T300 48Q350 50 400 42" fill="none" stroke="#fff1c2" stroke-opacity=".2" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
</svg>`;
const ARBOL = `<svg viewBox="0 0 120 140" aria-hidden="true" fill="none" stroke-linecap="round">
  <path d="M51 140c3-24 3-44-1-62l8-2c4 20 4 42 8 64z" fill="#100d2c"/>
  <path d="M57 86c9-8 22-13 35-15v4c-12 2-24 7-33 15z" fill="#100d2c"/>
  <g class="lumi-columpio">
    <path d="M73 74v38M89 72v40" stroke="#3b3680" stroke-width="1.6"/>
    <rect x="68" y="110" width="26" height="4.5" rx="2.2" fill="#3b3680"/>
  </g>
  <g fill="#15123a">
    <circle cx="44" cy="52" r="26"/><circle cx="68" cy="38" r="24"/><circle cx="86" cy="58" r="20"/><circle cx="30" cy="72" r="16"/><circle cx="58" cy="68" r="20"/>
  </g>
  <path d="M59.8 15.4A24 24 0 0 1 92 38M99.3 45.1A20 20 0 0 1 99.3 70.9M40 26.3A26 26 0 0 1 56 29" stroke="#fff1c2" stroke-opacity=".32" stroke-width="2"/>
  <g class="lumi-lucecitas" fill="#ffd36b"><circle cx="40" cy="46" r="2"/><circle cx="66" cy="30" r="1.8"/><circle cx="82" cy="54" r="2"/><circle cx="52" cy="66" r="1.7"/><circle cx="30" cy="68" r="1.6"/></g>
</svg>`;
const FLOR = (color) => `<svg viewBox="0 0 20 30" aria-hidden="true" fill="none" stroke-linecap="round">
  <path d="M10 30q-1.5-8 0-17M10 24q-4-2-6-6M10 21q3-1 5-4" stroke="#4a4592" stroke-width="1.4"/>
  <g fill="${color}"><circle cx="10" cy="6.4" r="3.2"/><circle cx="13.4" cy="8.9" r="3.2"/><circle cx="12.1" cy="12.9" r="3.2"/><circle cx="7.9" cy="12.9" r="3.2"/><circle cx="6.6" cy="8.9" r="3.2"/></g>
  <circle cx="10" cy="10" r="2.1" fill="#fff6c9"/>
</svg>`;

function conDibujo(clase, svg, estilo) {
  const el = h('div', { class: clase, 'aria-hidden': 'true', style: estilo });
  el.innerHTML = svg;
  return el;
}

function nocheEstrellada(quieto) {
  const via = h('div', { class: 'lumi-via', 'aria-hidden': 'true' });
  const estrellas = h('div', { class: 'lumi-estrellas', 'aria-hidden': 'true' }, Array.from({ length: 60 }, () => h('i', {
    style: { left: `${azar(0, 100).toFixed(1)}%`, top: `${azar(0, 64).toFixed(1)}%`, '--t': `${azar(1.6, 4.2).toFixed(1)}s`, '--r': `${azar(0, 3).toFixed(1)}s`, '--tam': `${azar(1.5, 4).toFixed(1)}px` },
  })));
  // (lejos de la luna, arriba a la derecha)
  const destellos = h('div', { class: 'lumi-destellos', 'aria-hidden': 'true' }, [[8, 12, 16], [31, 5, 11], [47, 26, 13], [20, 38, 10], [90, 44, 12], [64, 42, 9], [10, 50, 11]]
    .map(([x, y, t], i) => conDibujo('', DESTELLO, { left: `${x}%`, top: `${y}%`, '--tam': `${t}px`, '--r': `${(i * 0.7) % 3}s` })));
  const planeta = conDibujo('lumi-planeta', PLANETA);
  const bruma = h('div', { class: 'lumi-bruma', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
  const luna = h('div', { class: 'lumi-luna', 'aria-hidden': 'true' }, Array.from({ length: 6 }, () => h('i')));
  const fugaces = h('div', { class: 'lumi-fugaces', 'aria-hidden': 'true' });
  const montes = conDibujo('lumi-montes', MONTES);
  const lago = h('div', { class: 'lumi-lago', 'aria-hidden': 'true' }, h('div', { class: 'lumi-reflejo' }));
  const colina = conDibujo('lumi-colina', COLINA);
  const arbol = conDibujo('lumi-arbol', ARBOL);
  const flores = h('div', { class: 'lumi-flores', 'aria-hidden': 'true' }, [[18, 9, 22, '#ffb3d1'], [26, 6, 16, '#fff3a0'], [43, 4, 20, '#cfe1ff'], [59, 6, 18, '#ffb3d1'], [71, 3, 24, '#e3c9ff'], [84, 7, 18, '#fff3a0'], [93, 3, 15, '#ffb3d1']]
    .map(([x, y, t, color], i) => conDibujo('', FLOR(color), { left: `${x}%`, bottom: `${y}%`, width: `${t}px`, '--r': `${-(i * 0.9).toFixed(1)}s`, '--brillo': color })));
  const luciernagas = h('div', { class: 'lumi-luciernagas', 'aria-hidden': 'true' }, Array.from({ length: 14 }, () => h('i', {
    style: { left: `${azar(4, 96).toFixed(1)}%`, bottom: `${azar(4, 36).toFixed(1)}%`, '--dx': `${azar(-40, 40).toFixed(0)}px`, '--dy': `${azar(-50, -10).toFixed(0)}px`, '--t': `${azar(5, 9).toFixed(1)}s`, '--r': `${azar(-9, 0).toFixed(1)}s`, '--b': `${azar(1.2, 2.6).toFixed(1)}s` },
  })));

  // estrellas fugaces, de vez en cuando
  let reloj = null;
  const fugaz = () => {
    const f = h('i', { style: { left: `${azar(30, 96).toFixed(1)}%`, top: `${azar(2, 30).toFixed(1)}%` } });
    fugaces.append(f);
    const ang = azar(145, 165);
    const lejos = azar(180, 320);
    const a = f.animate([
      { transform: `rotate(${ang}deg) translateX(0) scaleX(.3)`, opacity: 0 },
      { transform: `rotate(${ang}deg) translateX(${lejos * 0.25}px) scaleX(1)`, opacity: 1, offset: 0.25 },
      { transform: `rotate(${ang}deg) translateX(${lejos}px) scaleX(.6)`, opacity: 0 },
    ], { duration: azar(900, 1400), easing: 'cubic-bezier(.3, 0, .7, 1)' });
    a.onfinish = () => f.remove();
    reloj = setTimeout(fugaz, azar(3500, 8000));
  };
  if (!quieto) reloj = setTimeout(fugaz, 2500);

  return {
    partes: [via, estrellas, destellos, planeta, bruma, luna, fugaces, montes, lago, colina, arbol, flores, luciernagas],
    luna,
    parar: () => clearTimeout(reloj),
  };
}

let enCurso = false;
// La visita, de punta a punta. `ensayo`: no guarda nada.
export async function visitaDeLumi(sesion, visita, { ensayo = false } = {}) {
  if (enCurso) return;
  enCurso = true;
  const [marco, hadas, sonido] = await Promise.all([
    import('./galaxia/marco.js'), import('./galaxia/hada.js'), import('./galaxia/sonido.js'), estilosGalaxia(),
  ]);
  const { yo, pareja } = sesion;
  const { esperar, chispitas } = marco;

  // ---- la noche estrellada, con su luna
  const cielo = nocheEstrellada(marco.quieto());
  const { luna } = cielo;
  const capa = h('div', { class: 'lumi-escena', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Lumi vino a verte' }, cielo.partes);
  document.body.append(capa);
  marco.ponerRaiz(capa);
  requestAnimationFrame(() => requestAnimationFrame(() => capa.classList.add('abierta')));

  // ---- su canción: empieza con el primer toque (en iPhone tiene que ser dentro de un toque)
  const musica = new Audio('/galaxia/musica-1.mp3');
  musica.preload = 'auto';
  musica.loop = true;
  let sonando = false;
  const prender = () => {
    sonido.desbloquear();
    if (sonando) return;
    sonando = true;
    musica.play().catch(() => { sonando = false; });
  };
  capa.addEventListener('touchend', prender, { capture: true, passive: true });
  capa.addEventListener('click', prender, { capture: true });
  const apagarMusica = () => new Promise((ok) => {
    let v = 1;
    const t = setInterval(() => {
      v = Math.max(0, v - 0.08);
      try { musica.volume = v; } catch { /* en iPhone no se puede bajar: se pausa al final */ }
      if (v <= 0) { clearInterval(t); musica.pause(); ok(); }
    }, 90);
  });

  const decir = (lineas) => marco.dialogo(lineas, { quien: 'Lumi', figura: hadas.hadaSvg({ mini: true }), sinSaltar: true, clase: 'gx-dialogo-hada' });
  const centroLuna = () => { const r = luna.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  let hada = null;
  try {
    await esperar(1000);
    hada = hadas.aparecerHada({ desde: centroLuna() });
    await esperar(1400);
    await decir(DICE.hola(yo, pareja));
    await carta({ capa, luna, marco, sonido, texto: visita.nota, para: yo.nombre, firma: pareja.nombre });
    await decir(DICE.despues);
    let r = await hadas.preguntar({
      texto: '¿Ya te sientes un poquito mejor? 🌙',
      opciones: [{ texto: 'Sí, ya estoy mejor 💛', valor: 'si', clase: 'dorado' }, { texto: 'Todavía no', valor: 'no', clase: 'blanco' }],
    });
    if (r === 'no') {
      // va por una máscara de perrito nube, para hacerla reír
      hada.animo('triste');
      await decir(DICE.voy);
      hada.animo(null);
      await hada.irse();
      await esperar(900);
      hada = hadas.aparecerHada({ desde: { x: window.innerWidth + 80, y: window.innerHeight * 0.15 } });
      hada.mascara(true);
      hada.animo('feliz');
      setTimeout(() => sonido.arpegio([7, 4, 9, 7, 11, 12], { separacion: 0.09, volumen: 0.16 }), 1300);
      await esperar(1600);
      await decir(DICE.mascara(pareja));
      hada.animo(null);
      // el jueguito: reventar las nubecitas grises que tapan la luna
      await decir(DICE.juego);
      await juegoNubes({ capa, luna, marco, sonido });
      hada.festejar();
      await decir(DICE.ganaste);
      await respirar({ capa, sonido });
      r = await hadas.preguntar({
        texto: '¿Y ahora? ¿Te sientes un poquito mejor? 💛',
        opciones: [{ texto: 'Sí, un poquito mejor 💛', valor: 'si', clase: 'dorado' }, { texto: 'Todavía no', valor: 'no', clase: 'blanco' }],
      });
    }
    if (r === 'si') {
      // ¡ya está mejor! No vuelve a salir (y a su pareja le llega un aviso)
      sesion.lumi = [...(sesion.lumi || []), visita.id];
      if (!ensayo) api.lumiListo(visita.id).catch(() => {});
      hada.animo('feliz');
      hada.festejar();
      sonido.arpegio([0, 4, 7, 11, 12], { separacion: 0.09, volumen: 0.2 });
      const c = centroLuna();
      chispitas(c.x, c.y, { cantidad: 24, lejos: 140, tam: 16, colores: ['#ffd36b', '#fff3c4', '#ffb3c7', '#ff6f91'] });
      await decir(DICE.mejor(pareja));
    } else {
      hada.animo('triste');
      await decir(DICE.todavia(pareja));
    }
    hada.animo(null);
    await hada.irse();
  } finally {
    if (hada) hada.quitar();
    cielo.parar();
    capa.classList.add('se-va');
    await Promise.all([apagarMusica(), esperar(800)]);
    capa.remove();
    marco.ponerRaiz(null);
    enCurso = false;
  }
}

// ------------------------------------------------------------------ la carta
// Un sobre baja de la luna, se abre y sale la carta (se escribe letra por letra; tocarla
// la termina). Se cumple al tocar "Gracias".
function carta({ capa, luna, marco, sonido, texto, para, firma }) {
  return new Promise((ok) => {
    luna.classList.add('brilla');
    sonido.campanita(9, { volumen: 0.12, duracion: 2.4 });
    const sobre = h('div', { class: 'lumi-sobre', 'aria-hidden': 'true' });
    sobre.innerHTML = SOBRE;
    capa.append(sobre);
    const r = luna.getBoundingClientRect();
    const s = sobre.getBoundingClientRect();
    const dx = r.left + r.width / 2 - (s.left + s.width / 2);
    const dy = r.top + r.height / 2 - (s.top + s.height / 2);
    const abrir = () => {
      sobre.classList.add('abierto');
      sonido.pop({ alto: 1.1 });
      setTimeout(() => {
        sobre.remove();
        const p = s.left + s.width / 2;
        marco.chispitas(p, s.top + s.height / 2, { cantidad: 16, lejos: 90, tam: 13, colores: ['#ffd6e3', '#fff3c4', '#ff8fb1'] });
        papel();
      }, 650);
    };
    if (marco.quieto()) abrir();
    else {
      const a = sobre.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(.15) rotate(-24deg)`, opacity: 0 },
        { transform: `translate(${dx * 0.4}px, ${dy * 0.4}px) scale(.7) rotate(10deg)`, opacity: 1, offset: 0.5 },
        { transform: 'translate(0, 0) scale(1) rotate(0)', opacity: 1 },
      ], { duration: 1700, easing: 'cubic-bezier(.3, .8, .3, 1)', fill: 'both' });
      a.onfinish = abrir;
    }
    function papel() {
      const t = h('p', { class: 'lumi-carta-texto' });
      const boton = h('button', { type: 'button', class: 'gx-boton dorado lumi-carta-boton' }, 'Gracias 💛');
      const hoja = h('div', { class: 'lumi-carta', role: 'document' },
        h('p', { class: 'lumi-carta-para' }, `Para ${para} 💌`), t, h('p', { class: 'lumi-carta-firma' }, `— ${firma} 💛`), boton);
      capa.append(hoja);
      requestAnimationFrame(() => requestAnimationFrame(() => hoja.classList.add('abierta')));
      const e = marco.escribir(t, texto, { velocidad: 36, voz: false });
      hoja.addEventListener('click', (ev) => { if (ev.target !== boton) e.completar(); });
      e.listo.then(() => boton.classList.add('visible'));
      boton.addEventListener('click', () => {
        sonido.campanita(11, { volumen: 0.12, duracion: 2 });
        hoja.classList.add('se-va');
        luna.classList.remove('brilla');
        setTimeout(() => { hoja.remove(); ok(); }, 500);
      });
    }
  });
}

// ------------------------------------------------------------------ las nubecitas
// Nubecitas grises (tristes) tapan la luna: cada una que revientas se vuelve un corazón y
// la luna brilla un poquito más. Al reventarlas todas, la luna queda brillando.
function juegoNubes({ capa, luna, marco, sonido, cuantas = 9 }) {
  return new Promise((ok) => {
    luna.classList.add('tapada');
    luna.style.setProperty('--claridad', '0');
    const zona = h('div', { class: 'lumi-nubes' });
    const cuenta = h('p', { class: 'lumi-cuenta', 'aria-live': 'polite' }, `☁️ 0 / ${cuantas}`);
    const saltar = h('button', { type: 'button', class: 'lumi-saltar', onclick: () => terminar() }, 'Saltar');
    capa.append(zona, cuenta, saltar);
    let rotas = 0;
    for (let i = 0; i < cuantas; i += 1) {
      const n = h('button', {
        type: 'button', class: 'lumi-nube', 'aria-label': 'Nubecita gris',
        // repartidas en una cuadrícula de 3 x 3 (con un poquito de azar), para que no se encimen
        style: { left: `${(4 + (i % 3) * 25 + Math.random() * 9).toFixed(1)}%`, top: `${(15 + Math.floor(i / 3) * 17 + Math.random() * 6).toFixed(1)}%`, '--d': `${(2.6 + Math.random() * 2.4).toFixed(1)}s`, '--x': `${Math.round(6 + Math.random() * 14)}px`, '--i': i },
      });
      n.innerHTML = NUBE;
      n.addEventListener('click', () => reventar(n));
      zona.append(n);
    }
    function reventar(n) {
      if (n.classList.contains('pum')) return;
      n.classList.add('pum');
      rotas += 1;
      sonido.pop({ alto: 1 + rotas * 0.07 });
      sonido.campanita([0, 2, 4, 5, 7, 9, 11, 12, 14][(rotas - 1) % 9], { volumen: 0.12, duracion: 1.4 });
      const r = n.getBoundingClientRect();
      marco.chispitas(r.left + r.width / 2, r.top + r.height / 2, { cantidad: 10, lejos: 60, tam: 13, colores: ['#ffd6f2', '#fff3c4', '#ffb3c7', '#cfe1ff'] });
      const corazon = h('span', { class: 'lumi-corazon', style: { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px` } }, '💛');
      capa.append(corazon);
      setTimeout(() => corazon.remove(), 1400);
      setTimeout(() => n.remove(), 450);
      cuenta.textContent = `☁️ ${rotas} / ${cuantas}`;
      luna.style.setProperty('--claridad', String(rotas / cuantas));
      if (navigator.vibrate) navigator.vibrate(12);
      if (rotas >= cuantas) setTimeout(terminar, 700);
    }
    let fin = false;
    function terminar() {
      if (fin) return;
      fin = true;
      luna.classList.remove('tapada');
      luna.classList.add('brilla');
      sonido.arpegio([0, 4, 7, 12, 16], { separacion: 0.1, volumen: 0.2 });
      zona.classList.add('se-va');
      cuenta.remove();
      saltar.remove();
      setTimeout(() => { zona.remove(); luna.classList.remove('brilla'); }, 2600);
      ok();
    }
  });
}

// ------------------------------------------------------------------ respirar
// Una bolita de luz que crece (inhala) y se achica (exhala), 4 segundos cada una.
function respirar({ capa, sonido, veces = 3 }) {
  return new Promise((ok) => {
    const bola = h('div', { class: 'lumi-respira', 'aria-hidden': 'true' });
    const texto = h('p', { class: 'lumi-respira-texto', 'aria-live': 'polite' }, 'Inhala…');
    const saltar = h('button', { type: 'button', class: 'lumi-saltar', onclick: () => fin() }, 'Saltar');
    capa.append(bola, texto, saltar);
    let i = 0;
    let reloj = null;
    let listo = false;
    const paso = () => {
      if (i >= veces * 2) { fin(); return; }
      const inhala = i % 2 === 0;
      bola.classList.toggle('grande', inhala);
      texto.textContent = inhala ? 'Inhala…' : 'Exhala…';
      sonido.campanita(inhala ? 4 : 0, { volumen: 0.07, duracion: 3.6 });
      i += 1;
      reloj = setTimeout(paso, 4000);
    };
    reloj = setTimeout(paso, 300);
    function fin() {
      if (listo) return;
      listo = true;
      clearTimeout(reloj);
      bola.classList.add('se-va');
      texto.classList.add('se-va');
      saltar.remove();
      setTimeout(() => { bola.remove(); texto.remove(); ok(); }, 700);
    }
  });
}
