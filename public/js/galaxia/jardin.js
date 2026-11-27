// 🌱 Nuestra plantita: un planetita con una planta que es de los dos.
//
//   - Cada quien la puede regar UNA vez al día (y colgarle una hojita con un mensajito
//     para el otro). Crece con los días en que alguien la riega: semillita, brotecito, dos
//     hojitas… hasta el árbol de las estrellas (textos.js, JARDIN.etapas).
//   - Cada día que la riegan LOS DOS le sale una flor.
//   - Si nadie la riega en un par de días le da sed y se pone tristecita (nunca se muere).
//   - Después de regarla, la plantita les propone algo lindo para hacer ese día (la misma
//     "misión" para los dos).
//   - El cielo de atrás cambia con la hora de Costa Rica: de día, de tarde y de noche (con
//     luciérnagas).
//
// La planta se dibuja en SVG y siempre sale igual para los mismos días (las ramas, las
// hojas y las flores tienen su lugar fijo): así se ve crecer de verdad, día a día.

import { h, svg } from '../ui.js';
import { api } from '../api.js';
import { fechaCorta, diasEntre, sumarDias } from '../comun.js';
import { crearPanel, crearEncima, chispitas, esperar, quieto, azar } from './marco.js';
import { JARDIN } from './textos.js';
import { arpegio, pop, campanita, fiu } from './sonido.js';

const BASE = { x: 200, y: 344 }; // donde nace la planta (en el SVG de 400 x 440)
const VERDES = ['#7fd6a0', '#5cc488', '#9be3b4', '#6fcf97', '#86dcae'];
const SEDIENTAS = ['#c3cf86', '#b2c477', '#d0d79a', '#b9c97f', '#c8cf8c'];
const PETALOS = ['#ffb3d1', '#ffd36b', '#c9b0ff', '#9fd8ff', '#ff9fb8', '#ffc7a8'];

// ------------------------------------------------------------------ azar con semilla
// Siempre los mismos números (así la planta no cambia de forma de un día a otro).
function generador(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (texto) => [...texto].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);

// ------------------------------------------------------------------ el plano del árbol
// Las ramas de la planta adulta (fijas). Cada una nace un día (cuántos días regados hacen
// falta) y crece durante los días siguientes.
const RAMAS = (() => {
  const r = generador(20261127);
  const nacen = [5, 6, 8, 10, 12, 14, 17, 20, 24, 28, 33, 39];
  const lista = nacen.map((nace, i) => ({
    id: `r${i}`,
    padre: 'tronco',
    t: Math.min(0.94, 0.4 + 0.52 * (i / (nacen.length - 1)) + (r() - 0.5) * 0.05),
    lado: i % 2 ? 1 : -1,
    ang: (24 + r() * 30) * (Math.PI / 180),
    largo: (78 + r() * 46) * (1 - 0.32 * (i / nacen.length)),
    curva: 0.18 + r() * 0.2,
    nace,
  }));
  // ramitas que salen de las ramas (más adelante)
  for (let i = 0; i < 9; i += 1) {
    const p = lista[i];
    lista.push({
      id: `${p.id}b`, padre: p.id, t: 0.5 + r() * 0.2, lado: p.lado, ang: p.ang + (30 + r() * 20) * (Math.PI / 180),
      largo: p.largo * (0.42 + r() * 0.12), curva: 0.2, nace: p.nace + 9 + Math.floor(r() * 4),
    });
  }
  return lista;
})();

// Los lugares donde van las hojas (y las flores y las hojitas con mensaje), cada uno con
// el día en que aparece su hoja. `f`: qué tan lejos sobre su rama (0 = la base).
const LUGARES = (() => {
  const r = generador(424242);
  const lista = [
    { soporte: 'tronco', f: 1, lado: -1, nace: 1, punta: true },
    { soporte: 'tronco', f: 1, lado: 1, nace: 1, punta: true },
    { soporte: 'tronco', f: 0.82, lado: 1, nace: 2 },
    { soporte: 'tronco', f: 0.7, lado: -1, nace: 3 },
    { soporte: 'tronco', f: 0.93, lado: 1, nace: 4 },
    { soporte: 'tronco', f: 0.6, lado: 1, nace: 6 },
    { soporte: 'tronco', f: 0.52, lado: -1, nace: 9 },
  ];
  for (const rama of RAMAS) {
    const fs = rama.padre === 'tronco' ? [0.4, 0.62, 0.82, 1, 1] : [0.55, 1, 1];
    fs.forEach((f, k) => lista.push({ soporte: rama.id, f: Math.min(1, f + (r() - 0.5) * 0.06), lado: k % 2 ? 1 : -1, nace: rama.nace + k, punta: f === 1 }));
  }
  lista.forEach((l, i) => { l.i = i; l.giro = (r() - 0.5) * 0.5; l.tam = 0.85 + r() * 0.45; l.tono = Math.floor(r() * 5); });
  return lista.sort((a, b) => a.nace - b.nace || a.i - b.i);
})();

// Qué tan grande está la planta con `n` días regados.
const altoTronco = (n) => (n <= 0 ? 0 : 46 + 228 * (1 - Math.exp(-(n - 1) / 22)));
const anchoTronco = (n) => 3.2 + 9 * (1 - Math.exp(-n / 28));
const crecida = (n, nace, dias = 9) => Math.max(0, Math.min(1, (n - nace + 1) / dias));

// Un punto sobre una curva cuadrática (y hacia dónde va).
function sobreCurva(p0, p1, p2, t) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    dx: 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
    dy: 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y),
  };
}
// Una rama con grosor que se adelgaza hacia la punta (como polígono relleno).
function ramaGorda(p0, p1, p2, w0, w1, pasos = 12) {
  const izq = [];
  const der = [];
  for (let i = 0; i <= pasos; i += 1) {
    const t = i / pasos;
    const p = sobreCurva(p0, p1, p2, t);
    const l = Math.hypot(p.dx, p.dy) || 1;
    const nx = -p.dy / l;
    const ny = p.dx / l;
    const w = (w0 + (w1 - w0) * t) / 2;
    izq.push(`${(p.x + nx * w).toFixed(1)} ${(p.y + ny * w).toFixed(1)}`);
    der.push(`${(p.x - nx * w).toFixed(1)} ${(p.y - ny * w).toFixed(1)}`);
  }
  return `M${izq.join('L')}A${(w1 / 2).toFixed(1)} ${(w1 / 2).toFixed(1)} 0 0 1 ${der[der.length - 1]}L${der.reverse().join('L')}Z`;
}

// ------------------------------------------------------------------ las cuentas
function cuentas(riegos, hoy) {
  const porDia = new Map();
  for (const r of riegos) {
    if (!porDia.has(r.fecha)) porDia.set(r.fecha, {});
    porDia.get(r.fecha)[r.quien] = r;
  }
  const dias = [...porDia.keys()].sort();
  const n = dias.length;
  const juntos = dias.filter((d) => Object.keys(porDia.get(d)).length >= 2).length;
  const ultimo = dias[dias.length - 1] || null;
  const sinRegar = ultimo ? diasEntre(ultimo, hoy) : 0;
  // racha: días seguidos (hasta hoy o hasta ayer)
  let racha = 0;
  let d = porDia.has(hoy) ? hoy : sumarDias(hoy, -1);
  while (porDia.has(d)) { racha += 1; d = sumarDias(d, -1); }
  const notas = riegos.filter((r) => r.nota);
  return { porDia, n, juntos, sinRegar, racha, notas, deHoy: porDia.get(hoy) || {} };
}
const etapaDe = (n) => {
  let i = 0;
  JARDIN.etapas.forEach((e, k) => { if (n >= e.desde) i = k; });
  return i;
};
const sedDe = (sinRegar, n) => (n === 0 ? 0 : Math.min(4, Math.max(0, sinRegar)));

// ------------------------------------------------------------------ dibujar la planta
// Devuelve el SVG de la planta. `nuevos`: desde qué índice las hojas/flores son nuevas
// (para que crezcan con animación).
function dibujarPlanta({ n, juntos, notas, sed, cuentasPorId }, nuevos = {}) {
  const verdes = sed >= 2 ? SEDIENTAS : VERDES;
  const caida = sed >= 4 ? 0.14 : sed >= 2 ? 0.06 : 0; // se agacha si tiene sed
  if (n === 0) {
    return `<g class="jd-planta">
      <ellipse cx="${BASE.x}" cy="${BASE.y + 2}" rx="34" ry="10" fill="#8a5a3c"/>
      <ellipse cx="${BASE.x}" cy="${BASE.y - 1}" rx="28" ry="7" fill="#a5714c"/>
      <g class="jd-semilla"><ellipse cx="${BASE.x}" cy="${BASE.y - 6}" rx="9" ry="6.5" fill="#d9a066" stroke="#6b4429" stroke-width="2"/>
      <path d="M${BASE.x - 3} ${BASE.y - 9} q3 -3 6 0" stroke="#6b4429" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
    </g>`;
  }
  const H = altoTronco(n);
  const W = anchoTronco(n);
  const r = generador(99);
  const curva = (r() - 0.5) * 0.22;
  const p0 = { x: BASE.x, y: BASE.y };
  const p2 = { x: BASE.x + H * (curva * 0.6 + caida * 0.9), y: BASE.y - H * (1 - caida * 0.4) };
  const p1 = { x: BASE.x + H * curva, y: BASE.y - H * 0.55 };
  const escala = 0.55 + 0.45 * Math.min(1, n / 40);

  // los soportes: el tronco y las ramas que ya nacieron (cada rama, en su propio grupo)
  const soportes = new Map();
  soportes.set('tronco', { punto: (f) => sobreCurva(p0, p1, p2, f), hijos: [], hojas: [] });
  const visibles = RAMAS.filter((rm) => n >= rm.nace && (rm.padre === 'tronco' || n >= RAMAS.find((x) => x.id === rm.padre).nace));
  for (const rm of visibles) {
    const padre = soportes.get(rm.padre);
    if (!padre) continue;
    const at = padre.punto(rm.t);
    const L = rm.largo * escala * crecida(n, rm.nace) * (rm.padre === 'tronco' ? 1 : 0.95);
    if (L < 2) continue;
    // ángulo (con y hacia abajo, como en el SVG): hacia su lado y hacia arriba, y un poco
    // más caída si tiene sed
    const sube = Math.min(rm.ang, 1.4);
    const a = (rm.lado > 0 ? -sube : Math.PI + sube) + rm.lado * caida * 1.2;
    const fin = { x: Math.cos(a) * L, y: Math.sin(a) * L };
    const ctrl = { x: fin.x * 0.5 - Math.sin(a) * L * rm.curva * rm.lado, y: fin.y * 0.5 + Math.cos(a) * L * rm.curva * rm.lado };
    const o = { x: 0, y: 0 };
    const grosorPadre = rm.padre === 'tronco' ? W * (1 - rm.t * 0.6) : 2.6;
    const w0 = Math.max(1.6, Math.min(grosorPadre * 0.72, 1.6 + L * 0.06));
    soportes.set(rm.id, {
      rama: rm, at, L, d: ramaGorda(o, ctrl, fin, w0, Math.max(1, w0 * 0.35)),
      punto: (f) => sobreCurva(o, ctrl, fin, f), hijos: [], hojas: [],
    });
    padre.hijos.push(rm.id);
  }

  // las hojas
  const lugares = LUGARES.filter((l) => l.nace <= n && soportes.has(l.soporte));
  const hoja = (l, k) => {
    const sop = soportes.get(l.soporte);
    const p = sop.punto(l.f);
    const dir = Math.atan2(p.dy, p.dx) * (180 / Math.PI);
    const ang = dir + (l.punta ? l.lado * 32 : l.lado * 62) + l.giro * 30 + 90 + caida * 140 * l.lado;
    const t = l.tam * (0.8 + 0.3 * Math.min(1, n / 20)) * (l.soporte === 'tronco' && n < 8 ? 1.45 : 1);
    const color = verdes[l.tono];
    const nueva = nuevos.hojas != null && k >= nuevos.hojas;
    return `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${t.toFixed(2)})"><g class="jd-hoja${nueva ? ' nueva' : ''}" style="--d:${(l.i % 7) * 0.37}s">
      <path d="M0 0C6 -4 10 -12 0 -22C-10 -12 -6 -4 0 0Z" fill="${color}"/><path d="M0 -1L0 -17" stroke="rgba(30,90,60,.35)" stroke-width="1.1" stroke-linecap="round"/></g></g>`;
  };
  lugares.forEach((l, k) => soportes.get(l.soporte).hojas.push(hoja(l, k)));

  // las copas (para que se vea frondoso cuando ya es arbolito)
  const copas = [];
  if (n >= 15) {
    for (const [id, sop] of soportes) {
      if (id === 'tronco' || sop.rama.padre !== 'tronco') continue;
      const k = crecida(n, sop.rama.nace + 4, 12);
      if (k <= 0) continue;
      const fin = sop.punto(1);
      copas.push({ id, html: `<circle cx="${fin.x.toFixed(1)}" cy="${fin.y.toFixed(1)}" r="${(14 + 16 * k * escala).toFixed(1)}" fill="url(#jd-copa)" opacity="${(0.55 + 0.4 * k).toFixed(2)}"/>` });
    }
  }

  // las flores (una por cada día que la regaron los dos) y las frutitas de estrella
  const flores = [];
  const total = lugares.length;
  for (let k = 0; k < Math.min(juntos, 40); k += 1) {
    const idx = Math.min(total - 1, Math.floor(k * 1.6) + 1);
    const l = lugares[idx];
    if (!l) break;
    const nueva = nuevos.flores != null && k >= nuevos.flores;
    const c = PETALOS[(l.i + k) % PETALOS.length];
    const p = soportes.get(l.soporte).punto(Math.min(1, l.f + 0.02));
    const tam = 0.75 + (l.tam - 0.85) * 0.6;
    flores.push({
      soporte: l.soporte,
      html: `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${tam.toFixed(2)})"><g class="jd-flor${nueva ? ' nueva' : ''}" style="--d:${(k % 5) * 0.5}s">
        ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5.5" rx="3.6" ry="5.4" fill="${c}" transform="rotate(${a + l.i * 13})"/>`).join('')}
        <circle r="3.4" fill="#ffe9a8" stroke="#f0b443" stroke-width="1"/></g></g>`,
    });
  }
  if (n >= 60) {
    lugares.filter((l, k) => l.punta && k % 3 === 0).slice(0, 12).forEach((l, k) => {
      const p = soportes.get(l.soporte).punto(1);
      flores.push({ soporte: l.soporte, html: `<g transform="translate(${p.x.toFixed(1)} ${(p.y + 9).toFixed(1)})"><g class="jd-fruta" style="--d:${k * 0.4}s"><path d="M0 -7Q1 -1 7 0Q1 1 0 7Q-1 1 -7 0Q-1 -1 0 -7Z" fill="#fff3c4"/></g></g>` });
    });
  }

  // las hojitas con mensaje (las últimas 20): cuelgan de un hilito
  const colgadas = [];
  const desde = Math.max(0, notas.length - 20);
  notas.slice(desde).forEach((nota, j) => {
    const k = desde + j;
    const idx = Math.min(total - 1, Math.floor(k * 1.7) + 2);
    const l = lugares[idx];
    if (!l) return;
    const p = soportes.get(l.soporte).punto(Math.max(0.3, l.f - 0.08));
    const hilo = 10 + ((l.i * 7) % 9);
    const color = cuentasPorId[nota.quien]?.color || '#ff9fc6';
    const nueva = nuevos.notas != null && k >= nuevos.notas;
    colgadas.push({
      soporte: l.soporte,
      html: `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><g class="jd-colgada${nueva ? ' nueva' : ''}" data-nota="${k}" tabindex="0" role="button" aria-label="Hojita de ${cuentasPorId[nota.quien]?.nombre || ''}" style="--d:${(k % 6) * 0.45}s">
        <line x1="0" y1="0" x2="0" y2="${hilo}" stroke="rgba(255,255,255,.75)" stroke-width="1"/>
        <g transform="translate(0 ${hilo})"><circle r="13" fill="transparent"/><path d="M0 12C-9 6 -11 1 -9 -3C-7 -7 -2 -6 0 -2C2 -6 7 -7 9 -3C11 1 9 6 0 12Z" fill="${color}" stroke="#fff" stroke-width="1.6"/>
        <path d="M-4 -1Q-3 -3 -1 -2" stroke="rgba(255,255,255,.8)" stroke-width="1.4" fill="none" stroke-linecap="round"/></g></g></g>`,
    });
  });

  // armar el SVG: cada rama en su grupo (se mece sobre su base) con sus hijos adentro
  const extras = (id) => [...flores.filter((f) => f.soporte === id), ...colgadas.filter((c) => c.soporte === id)].map((x) => x.html).join('');
  const armarRama = (id) => {
    const sop = soportes.get(id);
    const nueva = nuevos.ramas != null && !nuevos.ramas.has(id);
    return `<g transform="translate(${sop.at.x.toFixed(1)} ${sop.at.y.toFixed(1)})"><g class="jd-rama${nueva ? ' nueva' : ''}" style="--d:${(sop.rama.nace % 5) * 0.6}s">
      <path d="${sop.d}" fill="url(#jd-madera)"/>
      ${sop.hijos.map(armarRama).join('')}${sop.hojas.join('')}${extras(id)}</g></g>`;
  };
  const tronco = soportes.get('tronco');
  return `<g class="jd-planta${caida ? ' sedienta' : ''}">
    <ellipse cx="${BASE.x}" cy="${BASE.y + 3}" rx="${18 + W * 2}" ry="6" fill="rgba(60,40,30,.3)"/>
    ${copas.map((c) => c.html).join('')}
    <path d="${ramaGorda(p0, p1, p2, W, Math.max(1.6, W * 0.32))}" fill="url(#jd-madera)"/>
    ${tronco.hijos.map(armarRama).join('')}
    ${tronco.hojas.join('')}${extras('tronco')}
  </g>`;
}

const DEFINICIONES = `<defs>
  <linearGradient id="jd-madera" x1="0" x2="1"><stop offset="0" stop-color="#9a6a48"/><stop offset=".55" stop-color="#b98560"/><stop offset="1" stop-color="#8a5a3c"/></linearGradient>
  <radialGradient id="jd-copa" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#b6efc8"/><stop offset=".7" stop-color="#7fd6a0"/><stop offset="1" stop-color="#5cc488" stop-opacity=".2"/></radialGradient>
  <radialGradient id="jd-tierra" cx=".5" cy=".08" r=".9"><stop offset="0" stop-color="#9fe6b8"/><stop offset=".35" stop-color="#6fcf97"/><stop offset="1" stop-color="#2f7f63"/></radialGradient>
</defs>`;

// El planetita (el piso): pasto, unas florcitas y el letrero.
function dibujarPlanetita(r, juntos, dia) {
  const pasto = [];
  for (let i = 0; i < 26; i += 1) {
    const a = -Math.PI / 2 + (i / 25 - 0.5) * 1.5;
    const x = 200 + Math.cos(a) * 302;
    const y = 646 + Math.sin(a) * 302;
    const g = (Math.atan2(y - 646, x - 200) + Math.PI / 2) * (180 / Math.PI);
    const alto = 7 + r() * 8;
    pasto.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)}l-3 1q2 -${alto.toFixed(0)} 3 -${(alto + 2).toFixed(0)}q1 ${(alto - 2).toFixed(0)} 3 ${(alto + 1).toFixed(0)}z" fill="#4fb383" transform="rotate(${g.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`);
  }
  const florcitas = [];
  for (let i = 0; i < Math.min(10, 2 + Math.floor(juntos / 3)); i += 1) {
    const a = -Math.PI / 2 + (r() - 0.5) * 1.3;
    const x = 200 + Math.cos(a) * 298;
    const y = 646 + Math.sin(a) * 298;
    if (Math.abs(x - 200) < 46) continue;
    florcitas.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 0v-9" stroke="#3f9f78" stroke-width="1.6"/><circle cy="-10" r="3.2" fill="${PETALOS[i % PETALOS.length]}"/><circle cy="-10" r="1.2" fill="#fff6c9"/></g>`);
  }
  return `<circle cx="200" cy="646" r="302" fill="url(#jd-tierra)"/>
    <path d="M60 420 Q200 380 340 420" stroke="rgba(255,255,255,.12)" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="120" cy="400" r="8" fill="rgba(40,110,80,.25)"/><circle cx="292" cy="414" r="11" fill="rgba(40,110,80,.22)"/><circle cx="252" cy="392" r="5" fill="rgba(40,110,80,.25)"/>
    ${pasto.join('')}${florcitas.join('')}
    <g class="jd-letrero" transform="translate(318 352) rotate(6)">
      <path d="M0 0v28" stroke="#8a5a3c" stroke-width="4" stroke-linecap="round"/>
      <rect x="-26" y="-22" width="52" height="24" rx="6" fill="#f3d3a8" stroke="#8a5a3c" stroke-width="2.4"/>
      <text x="0" y="-5" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="16" fill="#6b4429">día ${dia}</text>
    </g>`;
}

const REGADERA = `<svg class="jd-regadera" viewBox="0 0 120 90" aria-hidden="true">
  <path d="M30 34h46a6 6 0 0 1 6 6v30a12 12 0 0 1-12 12H36a12 12 0 0 1-12-12V40a6 6 0 0 1 6-6Z" fill="#8fc4ff" stroke="#3a2745" stroke-width="3.4" stroke-linejoin="round"/>
  <path d="M82 46l26-18" stroke="#3a2745" stroke-width="12" stroke-linecap="round"/><path d="M82 46l26-18" stroke="#8fc4ff" stroke-width="6" stroke-linecap="round"/>
  <path d="M104 22l10 12" stroke="#3a2745" stroke-width="5" stroke-linecap="round"/>
  <path d="M38 34c0-16 30-16 30 0" fill="none" stroke="#3a2745" stroke-width="4"/>
  <path d="M36 52h40" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>
  <circle cx="52" cy="64" r="5" fill="#ff9fc6"/></svg>`;

// La hora del cielo de atrás (en Costa Rica).
function horaDelCielo() {
  const hora = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Costa_Rica', hour: '2-digit', hourCycle: 'h23' }).format(new Date()));
  if (hora >= 6 && hora < 16) return 'dia';
  if (hora >= 16 && hora < 19) return 'tarde';
  return 'noche';
}

// La misión del día (la misma para los dos).
const misionDe = (fecha) => JARDIN.misiones[hash(fecha) % JARDIN.misiones.length];

// ================================================================== el panel
export function abrir(ctx) {
  const { datos, yo, pareja, desde, alCambiar, alCerrar } = ctx;
  const hoy = datos.hoy;
  const porId = { [yo.id]: yo, [pareja.id]: pareja };
  let estado = cuentas(datos.jardin.riegos, hoy);

  const panel = crearPanel({ clase: 'gx-panel-jardin', titulo: 'Nuestra plantita', desde, alCerrar });
  const cielo = horaDelCielo();

  // ---- la escena
  const svgPlanta = svg(`<svg class="jd-svg" viewBox="0 0 400 440" aria-hidden="true">${DEFINICIONES}<g class="jd-piso"></g><g class="jd-viva"></g></svg>`);
  const piso = svgPlanta.querySelector('.jd-piso');
  const viva = svgPlanta.querySelector('.jd-viva');
  const regadera = svg(REGADERA);
  const gotas = h('div', { class: 'jd-gotas', 'aria-hidden': 'true' });
  const burbuja = h('p', { class: 'jd-burbuja', role: 'status' });
  const adornos = h('div', { class: 'jd-adornos', 'aria-hidden': 'true' });
  if (cielo === 'noche') {
    for (let i = 0; i < 14; i += 1) adornos.append(h('span', { class: 'jd-luciernaga', style: { left: `${azar(8, 92)}%`, top: `${azar(18, 70)}%`, '--d': `${azar(0, 6).toFixed(2)}s`, '--dx': `${azar(-30, 30).toFixed(0)}px`, '--dy': `${azar(-26, 16).toFixed(0)}px` } }));
    for (let i = 0; i < 26; i += 1) adornos.append(h('span', { class: 'jd-estrellita', style: { left: `${azar(2, 98)}%`, top: `${azar(2, 40)}%`, '--d': `${azar(0, 4).toFixed(2)}s` } }));
  } else {
    for (let i = 0; i < 3; i += 1) adornos.append(h('span', { class: 'jd-nube', style: { top: `${8 + i * 11}%`, '--d': `${-i * 14}s`, '--t': `${38 + i * 9}s`, '--s': `${0.7 + i * 0.25}` } }));
  }
  adornos.append(h('span', { class: `jd-astro ${cielo === 'noche' ? 'luna' : 'sol'}` }));
  const escena = h('div', { class: `jd-escena cielo-${cielo}` }, adornos, svgPlanta, gotas, regadera, burbuja);
  escena.addEventListener('click', (e) => {
    const g = e.target.closest('.jd-colgada');
    if (g) { verNota(Number(g.dataset.nota)); return; }
    if (e.target.closest('.jd-planta')) tocarPlanta(e);
  });
  escena.addEventListener('keydown', (e) => {
    const g = e.target.closest('.jd-colgada');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); verNota(Number(g.dataset.nota)); }
  });

  // ---- lo de abajo
  const nombreEtapa = h('p', { class: 'jd-etapa' });
  const dice = h('p', { class: 'jd-dice' });
  const barra = h('span', { class: 'jd-barra-llena' });
  const falta = h('p', { class: 'jd-falta' });
  const chips = h('div', { class: 'jd-chips' });
  const numeros = h('div', { class: 'jd-numeros' });
  const boton = h('button', { type: 'button', class: 'gx-boton dorado jd-regar', onclick: () => pedirRiego() });
  const mision = h('div', { class: 'jd-mision', hidden: true });
  const listaNotas = h('div', { class: 'jd-notas' });
  panel.cuerpo.append(
    escena,
    h('div', { class: 'jd-info' },
      nombreEtapa, dice,
      h('div', { class: 'jd-barra', 'aria-hidden': 'true' }, barra), falta,
      chips, numeros, boton, mision),
    h('h3', { class: 'jd-subtitulo' }, '🌿 Hojitas colgadas'),
    listaNotas,
  );

  let previo = null; // lo que había antes de regar (para animar solo lo nuevo)
  let anterior = { lugares: 0, flores: 0, notas: 0, ramas: new Set() };
  function medir() {
    const n = estado.n;
    return {
      lugares: LUGARES.filter((l) => l.nace <= n).length,
      flores: Math.min(estado.juntos, 40),
      notas: estado.notas.length,
      ramas: new Set(RAMAS.filter((rm) => n >= rm.nace).map((rm) => rm.id)),
    };
  }

  function pintar({ animar = false } = {}) {
    const { n, juntos, notas, sinRegar, racha, deHoy } = estado;
    const sed = sedDe(sinRegar, n);
    const nuevos = animar && previo ? { hojas: previo.lugares, flores: previo.flores, notas: previo.notas, ramas: previo.ramas } : {};
    piso.innerHTML = dibujarPlanetita(generador(5), juntos, Math.max(1, n));
    viva.innerHTML = dibujarPlanta({ n, juntos, notas, sed, cuentasPorId: porId }, nuevos);
    escena.classList.toggle('sed', sed >= 2);
    anterior = medir();

    const i = etapaDe(n);
    const etapa = JARDIN.etapas[i];
    const sig = JARDIN.etapas[i + 1];
    nombreEtapa.textContent = etapa.nombre;
    dice.textContent = `«${JARDIN.sed[sed] || etapa.dice}»`;
    if (sig) {
      const k = (n - etapa.desde) / (sig.desde - etapa.desde);
      barra.style.width = `${Math.round(Math.max(0.04, k) * 100)}%`;
      const faltan = sig.desde - n;
      falta.textContent = `Faltan ${faltan} ${faltan === 1 ? 'día' : 'días'} regada para: ${sig.nombre.toLowerCase()}`;
    } else {
      barra.style.width = '100%';
      falta.textContent = '¡Llegó a lo más alto! Ahora solo sigue floreciendo ✨';
    }

    const chip = (c) => {
      const listo = Boolean(deHoy[c.id]);
      return h('span', { class: `jd-chip ${listo ? 'listo' : ''}`, style: { '--color': c.color } },
        h('span', { class: 'jd-chip-punto', 'aria-hidden': 'true' }, listo ? '💧' : '⏳'),
        `${c.id === yo.id ? 'Tú' : c.nombre} ${listo ? (c.id === yo.id ? 'ya la regaste' : 'ya la regó') : 'todavía no'}`);
    };
    chips.replaceChildren(chip(yo), chip(pareja));
    if (deHoy[yo.id] && deHoy[pareja.id]) chips.append(h('span', { class: 'jd-chip flor' }, '🌸 ¡Hoy le salió una flor!'));

    const numero = (valor, texto) => h('div', { class: 'jd-numero' }, h('strong', null, String(valor)), h('span', null, texto));
    numeros.replaceChildren(
      numero(n, n === 1 ? 'día regada' : 'días regada'),
      numero(juntos, juntos === 1 ? 'flor' : 'flores'),
      numero(racha, racha === 1 ? 'día seguido' : 'días seguidos'));

    const yaRegue = Boolean(deHoy[yo.id]);
    boton.disabled = yaRegue;
    boton.replaceChildren(yaRegue ? '✓ Ya la regaste hoy' : '💧 Regar la plantita');
    if (yaRegue) {
      mision.hidden = false;
      mision.replaceChildren(
        h('p', { class: 'jd-mision-titulo' }, '🌱 La plantita les propone hoy:'),
        h('p', { class: 'jd-mision-texto' }, misionDe(hoy)),
        h('p', { class: 'jd-mision-pie' }, 'Mañana la puedes regar otra vez.'));
    } else mision.hidden = true;

    // las hojitas, de la más nueva a la más vieja
    if (!notas.length) {
      listaNotas.replaceChildren(h('p', { class: 'gx-vacio' }, `Todavía no hay hojitas. Cuando la riegues, puedes colgarle una con un mensajito para ${pareja.nombre}. 🌿`));
    } else {
      listaNotas.replaceChildren(...notas.slice().reverse().slice(0, 60).map((nota) => {
        const c = porId[nota.quien] || yo;
        return h('article', { class: 'jd-nota', style: { '--color': c.color } },
          h('p', { class: 'jd-nota-texto' }, nota.nota),
          h('p', { class: 'jd-nota-pie' }, `${c.id === yo.id ? 'Tú' : c.nombre} · ${fechaCorta(nota.fecha)}`));
      }));
    }
  }
  pintar();

  // la burbujita de la plantita
  let relojBurbuja = null;
  function decir(texto, ms = 3200) {
    burbuja.textContent = texto;
    burbuja.classList.add('visible');
    clearTimeout(relojBurbuja);
    relojBurbuja = setTimeout(() => burbuja.classList.remove('visible'), ms);
  }
  const sed0 = sedDe(estado.sinRegar, estado.n);
  setTimeout(() => {
    if (panel.estaCerrado()) return;
    if (!estado.deHoy[yo.id]) decir(sed0 >= 2 ? JARDIN.sed[sed0] : estado.n === 0 ? '¿Me das un poquito de agua? 💧' : `¡Hola, ${yo.nombre}! ¿Me riegas hoy? 💧`);
    else if (estado.deHoy[pareja.id]) decir('Hoy me regaron los dos 🥰');
    else decir(`Gracias por el agüita 💛 Ahora falta ${pareja.nombre}`);
  }, 700);

  // tocar la planta: se mece y dice algo
  const MIMOS = ['¡Jiji, cosquillas! 🌿', '¿Ya viste cuánto he crecido?', '💚', 'Me gusta cuando vienen los dos', 'Shhh… estoy haciendo fotosíntesis ☀️', 'Cada hojita es un día de ustedes'];
  function tocarPlanta(e) {
    const p = viva.querySelector('.jd-planta');
    if (!p) return;
    p.classList.remove('mimo');
    void p.getBoundingClientRect();
    p.classList.add('mimo');
    pop({ alto: 1.1, volumen: 0.07 });
    chispitas(e.clientX, e.clientY, { cantidad: 6, lejos: 36, tam: 10, colores: ['#b6efc8', '#fff6c9', '#ffd6f5'] });
    decir(MIMOS[Math.floor(Math.random() * MIMOS.length)], 2200);
  }

  // ver una hojita con mensaje
  function verNota(k) {
    const nota = estado.notas[k];
    if (!nota) return;
    const c = porId[nota.quien] || yo;
    campanita(8, { volumen: 0.12 });
    const capa = crearEncima({ clase: 'jd-ver-nota', etiqueta: 'Hojita' });
    capa.el.append(h('div', { class: 'jd-ver-nota-caja', style: { '--color': c.color } },
      h('div', { class: 'jd-ver-nota-corazon', 'aria-hidden': 'true' }, '🌿'),
      h('p', { class: 'jd-ver-nota-texto' }, nota.nota),
      h('p', { class: 'jd-ver-nota-pie' }, `${c.id === yo.id ? 'La colgaste tú' : `De ${c.nombre}`} · ${fechaCorta(nota.fecha)}`),
      h('button', { type: 'button', class: 'gx-boton', onclick: () => capa.cerrar() }, '💚')));
  }

  // ---- regar
  function pedirRiego() {
    if (estado.deHoy[yo.id]) return;
    pop({ alto: 1.2 });
    const campo = h('textarea', { class: 'gx-campo', rows: 3, maxlength: String(datos.largos.hoja || 90), placeholder: `Algo cortito para cuando ${pareja.nombre} la vea… (si quieres)` });
    const cuenta = h('span', { class: 'gx-cuenta' });
    const pintarCuenta = () => { cuenta.textContent = `${[...campo.value].length}/${datos.largos.hoja || 90}`; };
    campo.addEventListener('input', pintarCuenta);
    pintarCuenta();
    const capa = crearEncima({ clase: 'jd-regar-capa', etiqueta: 'Regar la plantita' });
    const listo = (conNota) => { const nota = conNota ? campo.value.trim() : ''; capa.cerrar(); regar(nota); };
    capa.el.append(h('form', { class: 'gx-hoja-oscura jd-form', onsubmit: (e) => { e.preventDefault(); listo(true); } },
      h('p', { class: 'gx-hoja-titulo' }, '💧 Regar la plantita'),
      h('label', { class: 'gx-etiqueta-campo' }, `¿Le cuelgas una hojita a ${pareja.nombre}?`),
      campo, cuenta,
      h('div', { class: 'gx-fila' },
        h('button', { type: 'button', class: 'gx-boton blanco chico', onclick: () => listo(false) }, 'Solo regar'),
        h('button', { type: 'submit', class: 'gx-boton dorado' }, 'Regar 💧'))));
    setTimeout(() => campo.focus({ preventScroll: true }), 250);
  }

  let regando = false;
  async function regar(nota) {
    if (regando) return;
    regando = true;
    boton.disabled = true;
    const animacion = animarRiego();
    let r;
    try {
      r = await api.regar(nota || null);
    } catch (e) {
      if (e.estado === 409) r = null;
      else {
        await animacion;
        regando = false;
        boton.disabled = false;
        decir('Ay, no me llegó el agua 😿 Revisa tu conexión.', 3600);
        return;
      }
    }
    await animacion;
    if (panel.estaCerrado()) return;
    const antes = estado;
    if (r && r.riegos) datos.jardin.riegos = r.riegos;
    else {
      // ya la había regado (desde otro aparato): se recarga lo de la galaxia
      try { datos.jardin = (await api.galaxia()).jardin; } catch { /* se queda como estaba */ }
    }
    previo = anterior;
    estado = cuentas(datos.jardin.riegos, hoy);
    pintar({ animar: true });
    regando = false;
    alCambiar();
    const centro = svgPlanta.getBoundingClientRect();
    chispitas(centro.left + centro.width / 2, centro.top + centro.height * 0.55, { cantidad: 14, lejos: 90, colores: ['#b6efc8', '#9fd8ff', '#fff6c9', '#ffd6f5'] });
    const subio = etapaDe(estado.n) > etapaDe(antes.n);
    const flor = estado.juntos > antes.juntos;
    if (subio) {
      arpegio([0, 2, 4, 7, 9, 11], { separacion: 0.09, volumen: 0.2 });
      decir(`✨ ¡Creció! Ahora es ${JARDIN.etapas[etapaDe(estado.n)].nombre.toLowerCase()}`, 4200);
    } else if (flor) {
      arpegio([0, 4, 7, 11], { separacion: 0.1, volumen: 0.2 });
      decir('🌸 ¡Me regaron los dos hoy! Me salió una flor', 4200);
    } else {
      arpegio([2, 4, 7], { separacion: 0.08, volumen: 0.16 });
      decir(nota ? `Le colgué tu hojita a ${pareja.nombre} 🌿` : '¡Gracias! Glu, glu, glu 💧', 3400);
    }
    if (flor || subio) {
      const { confeti } = await import('../../vendor/confeti.js');
      const { confetiSeguro } = await import('./grieta.js');
      const { disparar, quitar } = confetiSeguro(confeti, 80);
      disparar({ particleCount: 70, spread: 80, origin: { y: 0.45 }, colors: ['#ffb3d1', '#ffd36b', '#b6efc8', '#c9b0ff', '#ffffff'], shapes: ['circle'] }).then(quitar, quitar);
    }
    setTimeout(() => { if (!panel.estaCerrado()) mision.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth', block: 'nearest' }); }, 900);
  }

  // La regadera entra, se inclina, caen las gotitas y la planta se estira.
  async function animarRiego() {
    fiu({ desde: 500, hasta: 900, duracion: 0.3, volumen: 0.06 });
    if (quieto()) { await esperar(200); return; }
    escena.classList.add('regando');
    gotas.style.setProperty('--caida', `${Math.round(escena.clientHeight * 0.5)}px`);
    gotas.replaceChildren(...Array.from({ length: 22 }, (_, i) => h('span', {
      class: 'jd-gota', style: { left: `${azar(-26, 26).toFixed(0)}px`, '--d': `${(0.45 + i * 0.05 + azar(0, 0.08)).toFixed(2)}s`, '--x': `${azar(-10, 10).toFixed(0)}px` },
    })));
    for (let i = 0; i < 7; i += 1) setTimeout(() => pop({ alto: 1.6 + Math.random() * 0.7, volumen: 0.04 }), 600 + i * 150);
    await esperar(1700);
    const p = viva.querySelector('.jd-planta');
    if (p) { p.classList.remove('mimo'); void p.getBoundingClientRect(); p.classList.add('mimo'); }
    await esperar(500);
    escena.classList.remove('regando');
    gotas.replaceChildren();
  }

  return panel;
}

// Para el planeta del cielo: qué tan grande está la plantita y si tiene sed.
export function resumenJardin(riegos, hoy) {
  const c = cuentas(riegos || [], hoy);
  return { n: c.n, juntos: c.juntos, sed: sedDe(c.sinRegar, c.n), etapa: etapaDe(c.n) };
}
