// El despegue 🚀: el botón de galaxia de Hoy lleva al rincón de las estrellas sin romper
// la pantalla. La cámara "sube" a toda velocidad: la pantalla tiembla, se cae hacia abajo
// y se desenfoca; el cielo pasa de rosadito a celeste, a azul, a noche; las nubes pasan
// zumbando, salen líneas de velocidad, aparecen las estrellas estiradas… y al llegar al
// espacio frena, las estrellas se vuelven puntitos y aparece la galaxia.
//
// Todo en un <canvas> encima de la app. La galaxia (sus datos y el 3D) se prepara desde
// que se toca el botón y se arma cuando el cielo ya está oscuro, así no se nota.

import { navegar } from '../comun.js';
import { marcarLlegada } from './grieta.js';
import * as sonido from './sonido.js';

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const azar = (a, b) => a + Math.random() * (b - a);
const limitar = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = (k) => k * k * (3 - 2 * k);

// Colores del cielo según la altura (0 = el suelo de la app, 1 = el espacio).
const CIELO = [
  [0, [255, 227, 240]], [0.18, [196, 224, 255]], [0.38, [120, 170, 255]], [0.58, [72, 80, 200]],
  [0.76, [28, 26, 90]], [1, [5, 8, 22]],
];
function colorEn(a) {
  const k = limitar(a);
  for (let i = 1; i < CIELO.length; i += 1) {
    const [p1, c1] = CIELO[i];
    const [p0, c0] = CIELO[i - 1];
    if (k <= p1) {
      const t = (k - p0) / (p1 - p0);
      return `rgb(${c0.map((v, j) => Math.round(v + (c1[j] - v) * t)).join(',')})`;
    }
  }
  return 'rgb(5,8,22)';
}

// Espera a que la galaxia tenga su 3D pintado (o se rinde en un ratito).
function galaxiaLista(maximo = 1600) {
  const t0 = performance.now();
  return new Promise((ok) => {
    let despues = -1;
    const mirar = () => {
      if (document.querySelector('.galaxia .gx-lienzo, .galaxia.sin-3d') && despues < 0) despues = 3;
      if (despues === 0 || performance.now() - t0 > maximo) { ok(); return; }
      if (despues > 0) despues -= 1;
      requestAnimationFrame(mirar);
    };
    requestAnimationFrame(mirar);
  });
}

// Para que el botón ya tenga lista la galaxia cuando lo toquen (lo llama Hoy).
let preparada = null;
export function prepararGalaxia() {
  if (!preparada) {
    preparada = import('./galaxia.js')
      .then((m) => { m.cargarEstilos(); return import('./cielo.js'); })
      .catch(() => { preparada = null; });
  }
  return preparada;
}

let enCurso = false;
export async function despegar() {
  if (enCurso) return;
  enCurso = true;
  // (el toque despierta el audio: así se escucha el zumbido)
  sonido.desbloquear();
  setTimeout(() => sonido.fiu({ desde: 140, hasta: 1500, duracion: 2.3, volumen: 0.11 }), 90);
  setTimeout(() => sonido.fiu({ desde: 900, hasta: 260, duracion: 1.1, volumen: 0.06 }), 2100);
  if (navigator.vibrate) navigator.vibrate([12, 40, 12, 40, 20, 30, 30]);
  // los datos y el 3D de la galaxia, de una vez
  const lista = prepararGalaxia().then(() => import('./galaxia.js')).then((m) => m.precargarDatos()).catch(() => {});

  if (quieto()) { await lista; marcarLlegada(); navegar('galaxia'); enCurso = false; return; }

  // (se mueven la pantalla y la barra por separado: la barra es fija y saltaría)
  const raiz = document.querySelector('#app > .pantalla') || document.getElementById('app');
  const nav = document.querySelector('#app > .nav');
  const W = window.innerWidth;
  const H = window.innerHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const lienzo = document.createElement('canvas');
  lienzo.className = 'despegue';
  lienzo.setAttribute('aria-hidden', 'true');
  lienzo.width = Math.round(W * dpr);
  lienzo.height = Math.round(H * dpr);
  document.body.append(lienzo);
  const x = lienzo.getContext('2d');
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  document.documentElement.classList.add('despegando');

  // nubes, líneas de velocidad y estrellas
  const nubes = Array.from({ length: 12 }, () => ({ x: azar(-0.1, 1.1) * W, y: azar(-1.4, 1) * H, r: azar(60, 150), sp: azar(0.7, 1.3) }));
  const lineas = Array.from({ length: 46 }, () => ({ x: azar(0, W), y: azar(0, H), largo: azar(60, 220), sp: azar(0.8, 1.6), ancho: azar(0.6, 1.8) }));
  const estrellas = Array.from({ length: 240 }, () => ({ x: azar(0, W), y: azar(0, H), sp: azar(0.4, 1.4), tam: azar(0.5, 1.9), fase: azar(0, 6.28), color: ['#ffffff', '#dfe8ff', '#ffe0f0', '#fff3c4', '#d6c4ff'][Math.floor(Math.random() * 5)] }));

  const t0 = performance.now();
  let antes = t0;
  let llegada = null; // cuando ya se fue a la galaxia (para frenar y desvanecer)
  let navegado = false;
  let terminado = false;

  // qué tan rápido va (0 a 1) y a qué altura (0 a 1), según el tiempo
  const velocidad = (s) => (s < 0.45 ? 0 : s < 1.3 ? suave((s - 0.45) / 0.85) : 1);
  const altura = (s) => limitar(suave(limitar((s - 0.45) / 1.45)));

  function cuadro(ahora) {
    if (terminado) return;
    const s = (ahora - t0) / 1000;
    const dt = Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;
    let v = velocidad(s);
    if (llegada) v *= limitar(1 - (ahora - llegada) / 900, 0.04, 1); // frena al llegar
    const a = altura(s);

    // la app: tiembla y luego se cae hacia abajo (la cámara sube)
    if (!navegado) {
      const temblor = s < 0.45 ? s / 0.45 * 3 : Math.max(0, 3 - (s - 0.45) * 4);
      const caida = s < 0.45 ? 0 : ((s - 0.45) / 1.1) ** 2.2 * H * 1.5;
      const tx = azar(-temblor, temblor);
      const ty = azar(-temblor, temblor) + caida;
      raiz.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${(1 - limitar(s - 0.45) * 0.06).toFixed(3)})`;
      raiz.style.filter = s > 0.45 ? `blur(${Math.min(8, (s - 0.45) * 9).toFixed(1)}px)` : '';
      if (nav) nav.style.transform = raiz.style.transform;
    }

    // el cielo
    x.globalCompositeOperation = 'source-over';
    x.globalAlpha = limitar((s - 0.3) / 0.4);
    const g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, colorEn(a + 0.22));
    g.addColorStop(1, colorEn(a));
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);

    // el brillo de abajo, al arrancar (como el fuego del cohete)
    const fuego = limitar(s / 0.4) * limitar(1 - (s - 0.6) / 0.8);
    if (fuego > 0) {
      x.globalAlpha = fuego;
      const f = x.createRadialGradient(W / 2, H * 1.05, 0, W / 2, H * 1.05, H * 0.6);
      f.addColorStop(0, 'rgba(255,240,220,.95)');
      f.addColorStop(0.3, 'rgba(255,170,200,.6)');
      f.addColorStop(1, 'rgba(255,170,200,0)');
      x.fillStyle = f;
      x.fillRect(0, 0, W, H);
    }

    // nubes que pasan zumbando (estiradas por la velocidad)
    const nubeA = limitar(1 - a / 0.55) * limitar((s - 0.35) / 0.3);
    if (nubeA > 0.01) {
      for (const n of nubes) {
        n.y += v * H * 2.4 * dt * n.sp;
        if (n.y - n.r * 3 > H) { n.y = -n.r * 2 - azar(0, H * 0.5); n.x = azar(-0.1, 1.1) * W; }
        const estira = 1 + v * 2.2;
        x.save();
        x.translate(n.x, n.y);
        x.scale(1, estira);
        const ng = x.createRadialGradient(0, 0, 0, 0, 0, n.r);
        ng.addColorStop(0, 'rgba(255,255,255,.95)');
        ng.addColorStop(0.55, 'rgba(255,255,255,.55)');
        ng.addColorStop(1, 'rgba(255,255,255,0)');
        x.globalAlpha = nubeA;
        x.fillStyle = ng;
        x.beginPath();
        x.arc(0, 0, n.r, 0, Math.PI * 2);
        x.fill();
        x.restore();
      }
    }

    // líneas de velocidad
    x.globalCompositeOperation = 'lighter';
    x.lineCap = 'round';
    for (const l of lineas) {
      l.y += v * H * 3.2 * dt * l.sp;
      if (l.y - l.largo > H) { l.y = azar(-H * 0.4, 0); l.x = azar(0, W); }
      x.globalAlpha = v * 0.4 * (a < 0.6 ? 1 : 0.6);
      x.strokeStyle = a < 0.45 ? 'rgba(255,255,255,1)' : 'rgba(200,210,255,1)';
      x.lineWidth = l.ancho;
      x.beginPath();
      x.moveTo(l.x, l.y);
      x.lineTo(l.x, l.y - l.largo * (0.3 + v));
      x.stroke();
    }

    // estrellas: estiradas con la velocidad, puntitos al frenar
    const estA = limitar((a - 0.42) / 0.3);
    if (estA > 0) {
      for (const e of estrellas) {
        e.y += (v * H * 2.8 + 6) * dt * e.sp;
        if (e.y > H + 40) { e.y = azar(-60, 0); e.x = azar(0, W); }
        const brillo = 0.7 + Math.sin(ahora * 0.004 + e.fase) * 0.3;
        x.globalAlpha = estA * brillo;
        x.strokeStyle = e.color;
        x.fillStyle = e.color;
        const largo = v * 120 * e.sp;
        if (largo > 2) {
          x.lineWidth = e.tam;
          x.beginPath();
          x.moveTo(e.x, e.y);
          x.lineTo(e.x, e.y - largo);
          x.stroke();
        } else {
          x.beginPath();
          x.arc(e.x, e.y, e.tam, 0, Math.PI * 2);
          x.fill();
        }
      }
    }
    x.globalAlpha = 1;

    // ¡ya es el espacio!: se va a la galaxia (se arma debajo del cielo oscuro)
    if (!navegado && s > 1.85) {
      navegado = true;
      raiz.style.transform = '';
      raiz.style.filter = '';
      if (nav) nav.style.transform = '';
      lista.then(() => {
        marcarLlegada();
        navegar('galaxia');
        return galaxiaLista();
      }).then(() => {
        llegada = performance.now();
        setTimeout(() => {
          lienzo.classList.add('fuera');
          setTimeout(terminar, 900);
        }, 450);
      });
    }
    requestAnimationFrame(cuadro);
  }
  function terminar() {
    terminado = true;
    lienzo.remove();
    document.documentElement.classList.remove('despegando');
    enCurso = false;
  }
  requestAnimationFrame(cuadro);
  // por si algo se traba: nunca más de 8 segundos
  setTimeout(() => { if (!terminado) { raiz.style.transform = ''; raiz.style.filter = ''; if (nav) nav.style.transform = ''; terminar(); } }, 8000);
}
