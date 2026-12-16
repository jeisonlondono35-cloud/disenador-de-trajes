// DIAPOSITIVAS: lo primero que se ve. Cada capítulo explica los tipos de una cosa (trajes, chalecos, pantalones…), uno por pantalla;
// al elegir se pasa al siguiente y al final el traje aparece en 3D con todo puesto.
// Va aparte y de primero para que aparezca sin esperar al modelo 3D. Los textos están en EXPO y DIAPOS (js/catalogo.js) y las fotos en img/.
const Expo = (() => {
  const $ = (s) => document.querySelector(s), E = $('#expo'), main = $('main'), quieto = () => document.documentElement.classList.contains('quieto') || matchMedia('(prefers-reduced-motion: reduce)').matches, SUAVE = 'cubic-bezier(.22,1,.36,1)';
  const CAP = [{ k: 'traje', n: 'Traje', t: 'Tipos de traje', ops: EXPO.map((t) => ({ v: t.id, n: t.n, q: t.q, para: t.para, como: t.como, favor: t.favor, evita: t.evita, mira: t.mira, traje: t })) }, ...DIAPOS];
  const ORDEN = CAP.flatMap((c) => c.ops.map((o) => c.k + '-' + o.v)), foto = (c, o) => `img/${c.k}-${o.v}.webp`;
  let elegir = null, pendiente = null, reloj, ic = 0, io = 0, traje = null, cambios = {}, visto = 0, capa = 0, pide = 0;
  // el pantalón «del corte» se muestra como el tipo que de verdad lleva ese corte
  const puesto = (k) => { if (k === 'traje') return traje?.id; const v = cambios[k] ?? traje?.l[k]; return k === 'pantalon' && v === 'igual' ? { clasico: 'recto', holgado: 'amplio' }[traje.l.estilo] || 'entubado' : v; };
  const hay = (c) => c.k !== 'chaleco' || puesto('pieza') === '3', sigue = (i, s) => { do i += s; while (CAP[i] && !hay(CAP[i])); return i; };
  const anima = (el, de, ms, espera = 0) => quieto() ? null : el.animate(de, { duration: ms, delay: espera, easing: SUAVE, fill: 'backwards' });

  let abre = false; // en los trajes se puede ver el saco cerrado o abierto
  function pintar(sentido, cambia, ponerse) {
    const c = CAP[ic], o = c.ops[io], P = puesto(c.k), ultimo = !CAP[sigue(ic, 1)], ab = abre && c.k === 'traje';
    $('#abreSeg').hidden = c.k !== 'traje'; for (const b of $('#abreSeg').children) b.setAttribute('aria-pressed', (b.dataset.abre === '1') === abre);
    $('#expoCap').textContent = c.t; $('#expoT').textContent = o.n; $('#expoQ').textContent = o.q;
    $('#expoD').innerHTML = [['Ideal para', o.para], ['Cómo llevarlo', o.como], ['Le favorece', o.favor], ['Mejor evítalo si', o.evita], ['Consejo', o.mira]].filter((f) => f[1]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    corre();
    $('#expoN').textContent = ic && P === o.v ? 'Así viene tu traje' : `${io + 1} de ${c.ops.length}`;
    $('#elige').textContent = ultimo ? 'Elegir y verlo en 3D' : ic && P === o.v ? 'Dejarlo así' : 'Me quedo con este'; $('#atras').hidden = !ic;
    if (cambia || !$('#minis').firstChild) {
      $('#minis').innerHTML = c.ops.map((q, i) => { const n = ORDEN.indexOf(c.k + '-' + q.v); return `<li><button type="button" data-op="${i}" aria-label="${q.n}"><i style="background-position:${n % 8 / 7 * 100}% ${(n / 8 | 0) / (Math.ceil(ORDEN.length / 8) - 1) * 100}%"></i></button></li>`; }).join('');
      $('#caps').innerHTML = CAP.map((q, i) => hay(q) ? `<li><button type="button" data-cap="${i}" ${i === ic ? 'aria-current="step"' : ''} ${i > visto ? 'disabled' : ''} class="${i < ic ? 'ya' : ''}">${q.n}</button></li>` : '').join('');
    }
    for (const b of $('#minis').querySelectorAll('button')) { const si = +b.dataset.op === io; b.setAttribute('aria-pressed', si); if (si && sentido !== undefined) { const L = $('#minis'); L.scrollTo({ left: b.parentNode.offsetLeft - L.clientWidth / 2 + 28, behavior: quieto() ? 'auto' : 'smooth' }); } }
    // la foto nueva entra cuando ya está lista, para que nunca se vea vacía
    // en los trajes de tres piezas se ve primero el chaleco y luego el saco se pone encima
    const A = E.querySelectorAll('.pers:not(.saco)'), S = E.querySelector('.pers.saco'), tres = !ab && ((c.k === 'traje' && o.traje.l.pieza === '3') || (c.k === 'pieza' && o.v === '3')), yo = ++pide, nueva = new Image(); nueva.src = tres ? foto(c, o).replace('.webp', '-sin.webp') : ab ? foto(c, o).replace('.webp', '-abierto.webp') : foto(c, o); if (tres) new Image().src = foto(c, o);
    const pone = () => {
      if (yo !== pide) return; const va = A[capa], ll = A[capa ^= 1]; ll.src = nueva.src; ll.dataset.de = c.k; ll.alt = ''; va.getAnimations().forEach((a) => a.cancel()); ll.getAnimations().forEach((a) => a.cancel()); ll.style.opacity = 1; va.style.opacity = 0;
      { const sv = +S.style.opacity; S.getAnimations().forEach((a) => a.cancel()); if (!tres) { S.style.opacity = 0; if (sv && !quieto()) S.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: SUAVE }); } }
      if (tres) { S.src = foto(c, o); S.dataset.de = c.k; S.style.opacity = 1; if (!quieto()) S.animate([{ clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-1.2%) scale(1.01)', filter: 'brightness(1.25)' }, { clipPath: 'inset(0 0 55% 0)', offset: .55, filter: 'brightness(1.08)' }, { clipPath: 'inset(0 0 0% 0)', transform: 'none', filter: 'none' }], { duration: 1700, delay: ponerse ? 350 : 1100, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'backwards' }); }
      const dx = (sentido || 0) * 7;
      if (va.src) anima(va, cambia ? [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.04)' }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dx}%)` }], 420);
      anima(ll, cambia || !dx ? [{ opacity: 0, transform: 'scale(.965)' }, { opacity: 1, transform: 'none' }] : [{ opacity: 0, transform: `translateX(${dx}%)` }, { opacity: 1, transform: 'none' }], 720, 60);
    };
    nueva.decode().then(pone, pone);
    if (sentido !== undefined) E.querySelectorAll('.dice>*').forEach((x, i) => anima(x, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 620, i * 45));
    for (const s of [1, -1]) { const q = c.ops[(io + s + c.ops.length) % c.ops.length]; setTimeout(() => { if (yo === pide) new Image().src = ab ? foto(c, q).replace('.webp', '-abierto.webp') : foto(c, q); }, 350); }
  }
  // el botón lleva fondo solo cuando el texto pasa por debajo de él (pantallas bajas)
  function corre() { const z = E.querySelector('.azul'); z.classList.toggle('corre', z.scrollHeight > z.clientHeight + 2); }
  addEventListener('resize', corre);
  const mover = (s) => { const n = CAP[ic].ops.length; io = (io + s + n) % n; pintar(s); };
  const capitulo = (i, s = 1) => { ic = i; visto = Math.max(visto, i); const v = puesto(CAP[i].k); io = Math.max(0, CAP[i].ops.findIndex((o) => o.v === v)); pintar(s, true); $('#expoT').focus({ preventScroll: true }); };
  let eligiendo = false;
  function tomar() { // un sello de «Elegido» confirma la elección antes de pasar al siguiente capítulo
    if (eligiendo) return; if (quieto()) return tomarYa(); eligiendo = true; E.classList.add('elegido'); E.querySelectorAll('.pers').forEach((p) => +p.style.opacity > 0 && p.animate([{ transform: 'none' }, { transform: 'scale(1.035)' }, { transform: 'none' }], { duration: 700, easing: SUAVE }));
    setTimeout(() => { E.classList.remove('elegido'); eligiendo = false; tomarYa(); }, 820);
  }
  function tomarYa() {
    const c = CAP[ic], o = c.ops[io]; if (c.k === 'traje') { if (traje !== o.traje) { traje = o.traje; cambios = {}; visto = 0; } if (abre) cambios.saco = 'abierto'; else delete cambios.saco; } else cambios[c.k] = o.v;
    const n = sigue(ic, 1); if (CAP[n]) capitulo(n); else manda({ traje, cambios });
  }
  function manda(que) { cerrar(); if (elegir) elegir(que); else pendiente = que; }
  function cerrar() { if (E.hidden) return; main.inert = false; clearTimeout(reloj); if (quieto()) { E.hidden = true; return; } E.classList.add('sale'); reloj = setTimeout(() => { E.hidden = true; E.classList.remove('sale'); }, 900); }
  function abrir(d, sigueD) {
    clearTimeout(reloj); E.classList.remove('sale'); $('#seguir').hidden = !sigueD; if (!E.hidden) return; E.hidden = false; main.inert = true;
    traje = EXPO.find((t) => t.id === d?.expo) || null; cambios = {}; if (traje) for (const c of DIAPOS) if (d[c.k] !== undefined) cambios[c.k] = d[c.k]; visto = traje ? CAP.length : 0; capitulo(0, 0);
  }
  main.inert = true; pintar();
  E.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); const t = b.dataset;
    if (t.op) { const n = +t.op; if (n !== io) { const s = n > io ? 1 : -1; io = n; pintar(s); } } else if (t.cap) { const n = +t.cap; capitulo(n, n < ic ? -1 : 1); }
    else if (t.abre) { const v = t.abre === '1'; if (v !== abre) { abre = v; pintar(undefined, false, true); } } else if (t.mueve) mover(+t.mueve); else if (b.id === 'elige') tomar(); else if (b.id === 'atras') capitulo(sigue(ic, -1), -1);
    else if (t.ir === 'ya') manda({ traje: traje || CAP[0].ops[io].traje, cambios }); else if (t.ir) manda({ ir: t.ir }); });
  E.addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); mover(s); } });
  { // con el dedo: la foto sigue el gesto y pasa a la siguiente
    const Z = E.querySelector('.sala'); let x0 = null, y0, dx = 0; const suelta = () => { if (x0 === null) return; x0 = null; const p = E.querySelectorAll('.pers:not(.saco)')[capa]; if (Math.abs(dx) > 44) mover(dx < 0 ? 1 : -1); else if (dx && !quieto()) p.animate([{ transform: `translateX(${dx * .5}px)` }, { transform: 'none' }], { duration: 380, easing: SUAVE }); p.style.transform = ''; dx = 0; };
    Z.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; x0 = e.clientX; y0 = e.clientY; dx = 0; }); addEventListener('pointermove', (e) => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) < 6) return; E.querySelectorAll('.pers:not(.saco)')[capa].style.transform = `translateX(${dx * .5}px)`; }, { passive: true }); addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
  }
  return { abrir, cerrar, poner: (q) => elegir?.(q), get abierta() { return !E.hidden; }, al(fn) { elegir = fn; if (pendiente) fn(pendiente); pendiente = null; } };
})();
