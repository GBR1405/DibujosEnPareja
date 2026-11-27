// El movimiento de la interfaz (los estilos están en pulido.css):
//
//   - entrarPantalla: cuando se abre una pantalla, sus partes entran en cascada (una
//     detrás de otra, subiendo y desenfocándose). Solo la primera vez: si la pantalla se
//     vuelve a pintar (por ejemplo Hoy, cada rato), no se repite.
//   - pildoraNav: la pastilla amarilla de la barra de abajo se desliza desde la sección
//     de antes hasta la nueva.

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// El cielo de algodón de atrás (auroras pastel que se mueven despacito y estrellitas).
if (!document.querySelector('.algodon-cielo')) {
  const cielo = document.createElement('div');
  cielo.className = 'algodon-cielo';
  cielo.setAttribute('aria-hidden', 'true');
  document.body.prepend(cielo);
}

export function entrarPantalla(raiz) {
  if (quieto()) return;
  const pantalla = raiz.querySelector(':scope > .pantalla');
  if (!pantalla) return;
  [...pantalla.children].slice(0, 14).forEach((el, i) => {
    el.style.setProperty('--i', String(i));
    el.classList.add('aparece');
    el.addEventListener('animationend', function fin(e) {
      if (e.target !== el) return;
      el.classList.remove('aparece');
      el.removeEventListener('animationend', fin);
    });
  });
}

// La barra de abajo se vuelve a crear en cada pantalla: aquí se recuerda dónde estaba la
// pastilla para que se deslice desde ahí.
let antes = null;
export function pildoraNav(nav) {
  const pildora = document.createElement('span');
  pildora.className = 'nav-pildora';
  pildora.setAttribute('aria-hidden', 'true');
  nav.prepend(pildora);
  const colocar = (r, animar) => {
    pildora.style.transition = animar ? '' : 'none';
    pildora.style.width = `${r.w}px`;
    pildora.style.height = `${r.h}px`;
    pildora.style.transform = `translate(${r.x}px, ${r.y}px)`;
  };
  const medir = () => {
    const activo = nav.querySelector('.nav-item.activa');
    if (!activo) return null;
    return { x: activo.offsetLeft, y: activo.offsetTop, w: activo.offsetWidth, h: activo.offsetHeight };
  };
  const listo = () => {
    if (!nav.isConnected) { requestAnimationFrame(listo); return; }
    const r = medir();
    if (!r) { pildora.remove(); return; }
    nav.classList.add('con-pildora');
    if (antes && !quieto()) {
      colocar(antes, false);
      void pildora.offsetWidth;
      requestAnimationFrame(() => colocar(r, true));
    } else colocar(r, false);
    antes = r;
  };
  requestAnimationFrame(listo);
  // si cambia el tamaño de la pantalla (girar el teléfono), se vuelve a acomodar
  const observador = new ResizeObserver(() => {
    if (!nav.isConnected) { observador.disconnect(); return; }
    const r = medir();
    if (r) { colocar(r, false); antes = r; }
  });
  observador.observe(nav);
  return nav;
}
