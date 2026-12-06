// 🌙 Las visitas de Lumi en la pantalla de Hoy: cuando alguien la está pasando mal, Lumi
// (el hada de la galaxia) llega a acompañarla con un mensajito de su pareja.
//
// Cada visita sale solo para `para`, cada vez que entra a la app, hasta que diga que ya
// está mejor (eso se guarda en el servidor y le llega un aviso a su pareja). Si cierra la
// app antes, o dice que todavía no, vuelve a salir la próxima vez.
//
// Cómo es: el cielo de noche con una luna enorme; Lumi llega volando desde la luna y le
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

  // ---- el cielo de noche, con su luna
  const luna = h('div', { class: 'lumi-luna', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'));
  const estrellas = h('div', { class: 'lumi-estrellas', 'aria-hidden': 'true' }, Array.from({ length: 46 }, () => h('i', {
    style: { left: `${(Math.random() * 100).toFixed(1)}%`, top: `${(Math.random() * 78).toFixed(1)}%`, '--t': `${(1.6 + Math.random() * 2.6).toFixed(1)}s`, '--r': `${(Math.random() * 3).toFixed(1)}s`, '--tam': `${(1.5 + Math.random() * 2.5).toFixed(1)}px` },
  })));
  const capa = h('div', { class: 'lumi-escena', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Lumi vino a verte' }, estrellas, luna);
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
