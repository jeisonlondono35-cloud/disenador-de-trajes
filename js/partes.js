// PARTES: cada pedazo del traje que se puede cambiar. Se elige tocándolo en el modelo 3D, por su nombre o en la lista.
// v = acercamiento de la cámara; s = qué prendas se ven; p = punto sobre el cuerpo [a los lados, altura de 0 a 1, hacia el frente]; l = lado del nombre
const PARTES = [
  { id: 'tela', n: 'Tela y color', v: 'torso', s: 'cerrado', p: [-20, .68, 2], l: -1, q: 'Toca un color y míralo en el traje.' },
  { id: 'corte', n: 'Corte del saco', v: 'torso', s: 'cerrado', p: [-12, .6, 9], l: -1, q: 'Cómo marca la cintura y los hombros.' },
  { id: 'solapa', n: 'Solapa', v: 'pecho', s: 'cerrado', p: [-7.5, .755, 12], l: -1, q: 'El doblez del frente. Es lo que más cambia el carácter del saco.' },
  { id: 'botones', n: 'Botones', v: 'torso', s: 'cerrado', p: [3, .632, 13], l: 1, q: 'Cuántos lleva el saco y de qué son.' },
  { id: 'bolsillos', n: 'Bolsillos', v: 'torso', s: 'cerrado', p: [13, .565, 9], l: 1, q: 'Los de los lados del saco.' },
  { id: 'camisa', n: 'Camisa', v: 'pecho', s: 'cerrado', p: [-3.4, .822, 9], l: -1, q: 'El color que se ve entre las solapas y en los puños.' },
  { id: 'corbata', n: 'Corbata', v: 'pecho', s: 'cerrado', p: [0, .765, 13], l: 1, q: 'Corbata, moño o cuello abierto.' },
  { id: 'panuelo', n: 'Pañuelo y flor', v: 'pecho', s: 'cerrado', p: [13.8, .768, 11], l: 1, q: 'El toque de color en el pecho.' },
  { id: 'chaleco', n: 'Chaleco', v: 'torso', s: 'sin', q: 'Con chaleco el traje es de tres piezas.' },
  { id: 'pantalon', n: 'Pantalón', v: 'pierna', s: 'camisa', p: [-9, .31, 8], l: -1, q: 'Aquí se ve sin el saco, para notar el cambio en la pierna.' },
  { id: 'zapatos', n: 'Zapatos', v: 'pies', s: 'cerrado', p: [13, .035, 12], l: 1, q: 'Modelo, color y suela.' },
  { id: 'interior', n: 'Por dentro', v: 'torso', s: 'interior', q: 'La parte que solo conoce el dueño. El saco se abre para que la veas.' },
  { id: 'iniciales', n: 'Iniciales', v: 'torso', s: 'cerrado', q: 'Un bordado que hace el traje de una sola persona.' }
];
// Los nombres alrededor de la persona: un punto sobre la prenda, una línea fina y el nombre al lado.
const Puntos = (() => {
  const CON = PARTES.filter((q) => q.p); let caja, svg, el = [], firma = '', activa = '', abierto = false, cerca = '', elegir, puede = () => true, abajo = null;
  const iniciar = (donde, tres, alElegir, sePuede) => {
    caja = donde; elegir = alElegir; puede = sePuede; caja.innerHTML = '<svg aria-hidden="true"></svg>' + CON.map((q) => `<button type="button" data-parte="${q.id}" aria-label="Cambiar ${q.n.toLowerCase()}">${q.n}</button>`).join(''); svg = caja.firstChild;
    svg.innerHTML = CON.map(() => '<g><path/><circle r="8"/><circle class="c" r="3.5"/></g>').join(''); el = CON.map((q, i) => ({ q, b: caja.children[i + 1], g: svg.children[i] }));
    // un toque sin arrastrar escoge la parte que quedó debajo del dedo
    tres.addEventListener('pointerdown', (e) => { abajo = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null; });
    tres.addEventListener('pointerup', (e) => { if (!abajo || Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) > 7 || performance.now() - abajo[2] > 500) return; const id = en(e, tres); if (id) elegir(id); });
    tres.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') return; const id = en(e, tres) || ''; tres.style.cursor = id ? 'pointer' : ''; marcar(id); }); tres.addEventListener('pointerleave', () => marcar(''));
  };
  const marcar = (id) => { if (id === cerca) return; cerca = id; for (const o of el) { const si = o.q.id === id; o.b.classList.toggle('cerca', si); o.g.classList.toggle('cerca', si); } };
  function en(e, tres) {
    if (!puede()) return ''; const r = tres.getBoundingClientRect(), c = Vista3D.cuerpoEn((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); if (!c) return ''; const [x, y, frente] = c, a = Math.abs(x);
    if (y > 1.02 || y < -.02 || a > (y > .86 ? 12 : y > .45 ? 32 : 24)) return ''; if (y > .865) return 'persona'; if (y < .075) return 'zapatos'; if (y < .47) return a > 22 ? '' : 'pantalon'; if (abierto) return a > 17 ? 'camisa' : y > .6 && a < 4 ? 'corbata' : 'camisa'; if (!frente) return 'tela'; if (a > 17.5) return 'tela';
    let m = 1e9, id = 'tela'; for (const { q } of el) { if (['pantalon', 'zapatos', 'tela'].includes(q.id)) continue; const k = Math.hypot(q.id === 'botones' ? x * 1.2 : Math.abs(q.p[0]) > 5 && ['solapa', 'bolsillos', 'corte'].includes(q.id) ? a - Math.abs(q.p[0]) : x - q.p[0], (y - q.p[1]) * 178); if (k < m) { m = k; id = q.id; } } return id;
  }
  // se llama en cada cuadro: si la cámara no se movió, no hace nada
  function seguir() {
    if (!caja || caja.hidden) return; const r = Vista3D.enPantalla(CON.map((q) => q.p)); if (!r) return; const { w, h, p, frente, zoom } = r, f = [w, h, frente > .3, zoom, abierto, activa, ...p.map((q) => q.map(Math.round))].join(); if (f === firma) return; firma = f;
    const angosto = w < 600, solo = angosto && !zoom ? false : angosto, D = Math.min(zoom ? w / 2 - 128 : h * .235, w / 2 - (angosto ? 98 : 130)), cx = r.cx, ve = frente > .3;
    const lista = el.map((o, i) => ({ o, x: p[i][0], y: p[i][1], ok: ve && (!abierto || ['camisa', 'corbata', 'pantalon', 'zapatos'].includes(o.q.id)) && p[i][0] > 8 && p[i][0] < w - 8 && p[i][1] > (angosto ? 20 : 70) && p[i][1] < h - 14 }));
    for (const lado of [-1, 1]) { const L = lista.filter((q) => q.ok && q.o.q.l === lado).sort((a, b) => a.y - b.y), paso = angosto ? 31 : 44, tope = angosto ? 56 : 84; let y = tope; for (const q of L) { q.ty = Math.max(y, q.y); y = q.ty + paso; } let pie = h - 22; for (let i = L.length - 1; i >= 0; i--) { L[i].ty = Math.min(L[i].ty, pie); pie = L[i].ty - paso; } }
    for (const { o, x, y, ok, ty } of lista) { const si = o.q.id === activa; o.b.classList.toggle('va', ok && !solo); o.g.classList.toggle('va', ok); o.g.classList.toggle('si', si); if (si) o.b.setAttribute('aria-current', 'true'); else o.b.removeAttribute('aria-current'); if (!ok) continue; const tx = cx + o.q.l * D;
      o.b.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) translate(${o.q.l < 0 ? '-100%' : '0'},-50%)`; o.g.children[0].setAttribute('d', solo ? '' : `M${x.toFixed(1)} ${y.toFixed(1)}L${(tx - o.q.l * 16).toFixed(1)} ${ty.toFixed(1)}H${tx.toFixed(1)}`); for (const k of [1, 2]) { o.g.children[k].setAttribute('cx', x.toFixed(1)); o.g.children[k].setAttribute('cy', y.toFixed(1)); } }
  }
  return { iniciar, seguir, set abierto(v) { abierto = v; }, set activa(v) { activa = v; firma = ''; seguir(); }, set ver(v) { if (caja) { caja.hidden = !v; firma = ''; if (v) seguir(); } } };
})();
