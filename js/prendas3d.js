// PRENDAS 3D: el saco y el chaleco como prendas sueltas, huecas, que se abren y se separan para ver el traje por capas y por dentro.
const Prendas3D = (() => {
  const TONOS = [['#c3a25a', 'Dorado'], ['#a9b0ba', 'Plata'], ['#ffffff', 'Blanco'], ['#b3283f', 'Rojo'], ['#1f2d4d', 'Azul marino'], ['#2c4436', 'Verde botella'], ['#17171a', 'Negro']];
  CAT.forro.push(['#1f2d4d', 'Azul marino'], ['#2c4436', 'Verde botella'], ['#8b8f96', 'Gris'], ['#b5562f', 'Cobre']);
  Object.assign(CAT, {
    forroDib: [['liso', 'Liso'], ['cachemir', 'Cachemir'], ['rayas', 'Rayas'], ['puntos', 'Puntos'], ['rombos', 'Rombos'], ['hojas', 'Hojas']],
    forroTipo: [['completo', 'Completo', 'Cubre todo por dentro'], ['medio', 'Medio forro', 'Más fresco para tierra caliente']],
    vivo: [['igual', 'Igual al forro'], ...TONOS],
    bolsIn: [['dos', 'Dos de pecho', 'Los de siempre'], ['lapicero', 'Con uno para lapicero', ''], ['celular', 'Con uno para el celular', '']],
    cierreIn: [['ribete', 'Sencillo'], ['punta', 'Con punta y botón', 'No se sale la billetera']],
    etiqueta: [['nombre', 'Con el nombre del cliente'], ['empresa', 'De la sastrería'], ['no', 'Sin etiqueta']],
    colorPantalon: [['igual', 'Igual al saco'], ['#1f2d4d', 'Azul marino'], ['#3d4046', 'Gris carbón'], ['#8b8f96', 'Gris perla'], ['#17171a', 'Negro'], ['#b08b62', 'Camel'], ['#d8cbb5', 'Arena']]
  });
  const BASE = { forroDib: 'liso', forroTipo: 'completo', vivo: 'igual', bolsIn: 'dos', cierreIn: 'ribete', etiqueta: 'nombre', colorPantalon: 'igual' };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), css = (c, k = 1, a = 1) => `rgba(${c.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join()},${a})`, luz = (c) => c[0] * .3 + c[1] * .59 + c[2] * .11;
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // --- dibujo del forro: baldosa que se repite. e = puntos por cm ---
  function baldosa(d, e) {
    const c = rgb(d.forro), cl = luz(c) < 120, m = c.map((v) => cl ? v + (255 - v) * .34 : v * .68), f = c.map((v) => cl ? v + (255 - v) * .62 : v * .45), n = Math.round(e * { cachemir: 5, rayas: 1.6, puntos: 1.3, rombos: 2.2, hojas: 3.6 }[d.forroDib] || e * 2), q = lienzo(n, n), x = q.getContext('2d'); x.fillStyle = d.forro; x.fillRect(0, 0, n, n); x.lineCap = x.lineJoin = 'round';
    const rep = (px, py, g, fn) => { for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { x.save(); x.translate((px + i) * n, (py + j) * n); x.rotate(g); x.scale(n, n); fn(); x.restore(); } };
    if (d.forroDib === 'rayas') { x.fillStyle = css(m); x.fillRect(0, 0, n * .12, n); x.fillStyle = css(f, 1, .5); x.fillRect(n * .5, 0, n * .04, n); }
    else if (d.forroDib === 'puntos') { x.fillStyle = css(f); for (const [a, b] of [[.25, .25], [.75, .75]]) { x.beginPath(); x.arc(a * n, b * n, n * .085, 0, 7); x.fill(); } }
    else if (d.forroDib === 'rombos') { x.strokeStyle = css(m); x.lineWidth = n * .035; x.beginPath(); x.moveTo(n / 2, 0); x.lineTo(n, n / 2); x.lineTo(n / 2, n); x.lineTo(0, n / 2); x.closePath(); x.stroke(); x.fillStyle = css(f); for (const [a, b] of [[.5, .5], [0, 0], [1, 1], [1, 0], [0, 1]]) { x.beginPath(); x.arc(a * n, b * n, n * .055, 0, 7); x.fill(); } }
    else if (d.forroDib === 'cachemir') {
      // gota de cachemir: contorno doble, festón y flor adentro
      const gota = (k) => { x.beginPath(); x.moveTo(.02 * k, .2 * k); x.bezierCurveTo(-.2 * k, .2 * k, -.22 * k, -.06 * k, -.06 * k, -.14 * k); x.bezierCurveTo(.06 * k, -.2 * k, .16 * k, -.24 * k, .1 * k, -.3 * k); x.bezierCurveTo(.28 * k, -.24 * k, .26 * k, .2 * k, .02 * k, .2 * k); x.closePath(); };
      const una = () => { gota(1); x.fillStyle = css(m, 1, .55); x.fill(); x.strokeStyle = css(f); x.lineWidth = .013; x.stroke(); gota(.7); x.setLineDash([.012, .03]); x.lineWidth = .018; x.stroke(); x.setLineDash([]); x.fillStyle = css(f); for (let i = 0; i < 6; i++) { const a = i * 1.047; x.beginPath(); x.ellipse(Math.cos(a) * .045, .05 + Math.sin(a) * .045, .026, .014, a, 0, 7); x.fill(); } x.fillStyle = css(c); x.beginPath(); x.arc(0, .05, .016, 0, 7); x.fill(); };
      rep(.28, .3, .3, una); rep(.76, .78, 3.5, una); x.fillStyle = css(m); for (const [a, b] of [[.76, .2], [.26, .74]]) rep(a, b, 0, () => { for (let i = 0; i < 5; i++) { const g = i * 1.257; x.beginPath(); x.ellipse(Math.cos(g) * .05, Math.sin(g) * .05, .034, .018, g, 0, 7); x.fill(); } }); for (const [a, b] of [[.52, .06], [.02, .54], [.5, .52]]) rep(a, b, 0, () => { x.beginPath(); x.arc(0, 0, .018, 0, 7); x.fill(); });
    } else if (d.forroDib === 'hojas') for (const [a, b, g] of [[.25, .28, .5], [.75, .72, -2.2]]) rep(a, b, g, () => { x.strokeStyle = css(f); x.lineWidth = .016; x.beginPath(); x.moveTo(0, .24); x.quadraticCurveTo(.05, 0, 0, -.22); x.stroke(); x.fillStyle = css(m); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { x.save(); x.translate(.02, .14 - i * .1); x.rotate(s * .9); x.beginPath(); x.ellipse(0, -.075, .028, .075, 0, 0, 7); x.fill(); x.restore(); } });
    return q;
  }

  // --- por dentro del saco, en centímetros. X = lo que se ve de izquierda a derecha con el saco abierto; y = altura ---
  const E = 20, AN = 54, Y0 = 82, AL = 76;
  const bordar = (x, t, cx, cy, alto, d, letra, ancho) => { const w = Math.ceil(ancho * 1.25), h = Math.ceil(alto * 2.4), c = lienzo(w, h); Detalles.bordar(c.getContext('2d'), t, w / 2, h / 2, alto, d.iniHilo, letra, ancho); x.drawImage(c, cx - w / 2, cy - h / 2); };
  // caras = [delanteros, espalda]; la que venga vacía no se pinta
  function pintarDentro(d, empresa, caras) {
    const px = (X) => (X + AN / 2) * E, py = (y) => (Y0 + AL - y) * E, hecho = [];
    const forro = baldosa(d, E), vivo = d.vivo === 'igual' ? rgb(d.forro).map((v) => v + (255 - v) * .4) : rgb(d.vivo), tela = rgb(d.tela).map((v) => Math.max(14, v)), tl = luz(tela) < 70;
    const pano = (x) => { const q = lienzo(8, 8), z = q.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { z.fillStyle = css(tela, (i + j) % 4 < 2 ? 1.02 : .9); z.fillRect(i, j, 1, 1); } return x.createPattern(q, 'repeat'); };
    const via = (x, pts) => { x.beginPath(); pts.forEach((p, i) => i ? p.length > 2 ? x.quadraticCurveTo(px(p[0]), py(p[1]), px(p[2]), py(p[3])) : x.lineTo(px(p[0]), py(p[1])) : x.moveTo(px(p[0]), py(p[1]))); };
    for (let k = 0; k < 2; k++) {
      if (!caras[k]) continue; const c = caras[k], x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.fillStyle = x.createPattern(forro, 'repeat'); x.fillRect(0, 0, c.width, c.height);
      // brillo de satín y pliegues suaves que caen
      for (let i = 0; i < 9; i++) { const a = (i + .5) / 9 * c.width + Math.sin(i * 5.1) * 40, w = 46 + 26 * Math.sin(i * 2.7), g = x.createLinearGradient(a - w, 0, a + w, 0); for (const [p, v] of [[0, 'rgba(255,255,255,0)'], [.38, 'rgba(255,255,255,.13)'], [.6, 'rgba(0,0,0,.14)'], [1, 'rgba(0,0,0,0)']]) g.addColorStop(p, v); x.fillStyle = g; x.fillRect(a - w, 0, w * 2, c.height); }
      if (k) { // espalda
        if (d.forroTipo === 'medio') { x.save(); via(x, [[-27, 80], [-27, 124], [-14, 132, 0, 126], [14, 132, 27, 124], [27, 80]]); x.closePath(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 14; x.fillStyle = pano(x); x.fill(); x.restore(); via(x, [[-27, 124], [-14, 132, 0, 126], [14, 132, 27, 124]]); x.strokeStyle = css(vivo); x.lineWidth = 8; x.stroke(); for (const X of [-9, 0, 9]) { via(x, [[X, 80], [X, 127]]); x.strokeStyle = css(vivo, .9); x.lineWidth = 5; x.stroke(); } }
        else { via(x, [[0, 80], [.3, 149]]); x.strokeStyle = 'rgba(0,0,0,.34)'; x.lineWidth = 5; x.stroke(); x.save(); x.translate(5, 0); x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 3; x.stroke(); x.restore(); }
        x.save(); via(x, [[-27, 160], [-27, 151.5], [0, 146, 27, 151.5], [27, 160]]); x.closePath(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 10; x.fillStyle = pano(x); x.fill(); x.restore(); via(x, [[-27, 151.5], [0, 146, 27, 151.5]]); x.strokeStyle = css(vivo); x.lineWidth = 6; x.stroke();
        x.strokeStyle = css(tela, tl ? 2.2 : .6); x.lineWidth = 9; x.lineCap = 'round'; via(x, [[-2.6, 150.4], [0, 148.6, 2.6, 150.4]]); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 2.5; x.stroke();
        const no = (d.nombre || '').trim(), L = d.etiqueta === 'no' ? null : d.etiqueta === 'empresa' || !no ? [empresa || 'Hecho a la medida', empresa ? 'Hecho a la medida' : ''] : [no.split(/\s+/).slice(0, 2).join(' '), 'Hecho a la medida para', 1];
        if (L) { const X = px(0), Y = py(141.4), w = 10.4 * E, h = 4.4 * E; x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 9; x.shadowOffsetY = 3; x.fillStyle = '#0d3466'; x.fillRect(X - w / 2, Y - h / 2, w, h); x.restore(); x.strokeStyle = '#aab6c6'; x.lineWidth = 2; x.strokeRect(X - w / 2 + 6, Y - h / 2 + 6, w - 12, h - 12); x.fillStyle = '#e6ebf2'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `500 ${1.45 * E}px Cinzel,Marcellus,Georgia,serif`; x.fillText(L[0], X, Y + (L[1] ? (L[2] ? .55 : -.5) * E : 0), w - 30); x.font = `500 ${.74 * E}px Figtree,system-ui,sans-serif`; x.fillStyle = '#b9c4d3'; if (L[1]) x.fillText(L[1], X, Y + (L[2] ? -1 : 1) * E, w - 30); }
        const g = x.createLinearGradient(0, 0, c.width, 0); g.addColorStop(0, 'rgba(0,0,0,.42)'); g.addColorStop(.25, 'rgba(0,0,0,0)'); g.addColorStop(.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); continue;
      }
      for (const s of [1, -1]) { // s = 1: lado izquierdo de la imagen
        const V = [[0, 160], [0, 78], [6.4 * s, 78], [5.8 * s, 100], [6.4 * s, 118, 10 * s, 136], [11 * s, 146, 9 * s, 160]]; x.save(); via(x, V); x.closePath(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 16; x.fillStyle = pano(x); x.fill(); x.restore();
        const b = V.slice(2); via(x, b); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 12; x.stroke(); x.strokeStyle = css(vivo); x.lineWidth = 7.5; x.stroke(); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 2; x.stroke();
        const bol = (X, y, w, gi, punta) => { x.save(); x.translate(px(X * s), py(y)); x.rotate(gi * s); w *= E; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 8; x.shadowOffsetY = 3; x.fillStyle = pano(x); x.fillRect(-w / 2, -.62 * E, w, 1.24 * E); x.shadowColor = 'transparent'; x.strokeStyle = css(vivo); x.lineWidth = 3; x.strokeRect(-w / 2, -.62 * E, w, 1.24 * E); x.fillStyle = 'rgba(0,0,0,.75)'; x.fillRect(-w / 2 + 4, -2, w - 8, 4.5);
          if (punta) { x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 9; x.shadowOffsetY = 4; x.fillStyle = x.createPattern(forro, 'repeat'); x.beginPath(); x.moveTo(-3.2 * E, -1); x.lineTo(3.2 * E, -1); x.lineTo(0, 3.4 * E); x.closePath(); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = css(vivo); x.lineWidth = 3.5; x.stroke(); x.fillStyle = '#e9e2d0'; x.beginPath(); x.arc(0, 2.1 * E, .55 * E, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 2; x.stroke(); x.fillStyle = '#3a3026'; for (const [i, j] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) x.fillRect(i - 1.4, 2.1 * E + j - 1.4, 2.8, 2.8); } x.restore(); };
        bol(17.2, 130, 12.4, .07, d.cierreIn === 'punta');
        if (d.bolsIn === 'lapicero' && s > 0) { bol(12.2, 119, 3.6, .05); x.save(); x.translate(px(12.2), py(120.4)); x.fillStyle = '#14161c'; x.fillRect(-7, -22, 14, 34); x.fillStyle = '#d2b36a'; x.fillRect(-7, -25, 14, 5); x.fillRect(-2, -20, 4.5, 34); x.restore(); }
        if (d.bolsIn === 'celular' && s > 0) bol(15.6, 108, 9.4, .04);
      }
      const ini = d.ini && d.iniLugar !== 'puno'; if (ini) bordar(x, d.ini, px(15.3), py(d.bolsIn === 'lapicero' ? 114 : 120.5), 4.2 * E, d, d.iniLetra, 10 * E);
      if (d.frase) { const p = d.frase.split(/\s+/), m = Math.ceil(p.length / 2), R = d.frase.length > 14 && p.length > 1 ? [p.slice(0, m).join(' '), p.slice(m).join(' ')] : [d.frase]; R.forEach((t, i) => bordar(x, t, px(-15.1), py(121 - i * 3.4), (R.length > 1 ? 2.7 : 3.1) * E, d, d.iniLetra === 'bloque' ? 'bloque' : 'cursiva', 11 * E)); }
      const g = x.createLinearGradient(0, 0, c.width, 0); g.addColorStop(0, 'rgba(0,0,0,.36)'); g.addColorStop(.16, 'rgba(0,0,0,0)'); g.addColorStop(.84, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.36)'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    }
  }
  const cuadros = {};
  // muestra pequeña para las tarjetas del panel
  const cuadro = (d, v) => { const id = v + d.forro; if (cuadros[id]) return cuadros[id]; const c = lienzo(150, 96), x = c.getContext('2d'); x.fillStyle = x.createPattern(baldosa({ ...d, forroDib: v }, 13), 'repeat'); x.fillRect(0, 0, 150, 96); const g = x.createLinearGradient(0, 0, 150, 96); g.addColorStop(.2, 'rgba(255,255,255,0)'); g.addColorStop(.45, 'rgba(255,255,255,.2)'); g.addColorStop(.7, 'rgba(0,0,0,.1)'); x.fillStyle = g; x.fillRect(0, 0, 150, 96); return cuadros[id] = c.toDataURL('image/jpeg', .88); };

  // --- piezas de la malla: el saco y el pantalón vienen como parches separados ---
  function islas(m) {
    if (m.islas) return m.islas; const G = m.geo.cuerpo, n = G.p.length / 3, N = m.N, pa = Int32Array.from({ length: n }, (_, i) => i), f = (i) => { while (pa[i] !== i) i = pa[i] = pa[pa[i]]; return i; };
    for (let t = 0; t < G.i.length; t += 3) { const a = f(G.i[t]); pa[f(G.i[t + 1])] = a; pa[f(G.i[t + 2])] = f(a); }
    const C = {}; for (let i = 0; i < n; i++) { const c = C[f(i)] ||= { n: 0, lo: 999, hi: -999, z: [0, 0, 0, 0, 0, 0] }; c.n++; c.lo = Math.min(c.lo, G.p[i * 3 + 1]); c.hi = Math.max(c.hi, G.p[i * 3 + 1]); c.z[m.zona[Math.min(N - 1, (1 - G.u[i * 2 + 1]) * N | 0) * N + Math.min(N - 1, G.u[i * 2] * N | 0)]]++; }
    for (const k in C) { const c = C[k], z = c.z.indexOf(Math.max(...c.z)); c.que = (z === 1 || z === 5) ? c.lo < 12 ? 'pantalon' : 'saco' : (z === 2 || z === 3) && c.hi < 152 && c.lo > 124 && c.lo < 140 ? 'saco' : ''; c.sol = c.que === 'saco' && c.n < 46 && c.lo > 115 && (z === 1 || z === 5); }
    const que = Array.from({ length: n }, (_, i) => C[f(i)].que); return m.islas = { que, pantalon: Float32Array.from(que, (q, i) => q === 'pantalon' ? 1 : C[f(i)].sol ? 2 : 0) };
  }

  // Corta el frente por la mitad y arma la prenda hueca con las medidas de la persona.
  function geometria(T, m, pos, nor, frente, sueltos) {
    const G = m.geo.cuerpo, que = islas(m).que, o = { position: [], normal: [], uv: [], brazo: [], cero: [], frente: [], lado: [] }, I = [], V = new Map(); let n = 0;
    const un = (i) => ({ position: [0, 1, 2].map((q) => pos[i * 3 + q] + (sueltos ? sueltos[i * 3 + q] : 0)), normal: [0, 1, 2].map((q) => nor[i * 3 + q]), uv: [G.u[i * 2], G.u[i * 2 + 1]], brazo: [G.b[i]], cero: [0, 1, 2].map((q) => G.p[i * 3 + q]), frente: [frente[i]] });
    const mez = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k].map((v, q) => v + (b[k][q] - v) * t)]));
    const pon = (v, s, clave) => { if (clave !== undefined) { const c = clave * 2 + (s > 0 ? 1 : 0); if (V.has(c)) return V.get(c); V.set(c, n); } for (const k in v) o[k].push(...v[k]); o.lado.push(s); return n++; };
    for (let t = 0; t < G.i.length; t += 3) {
      const a = [G.i[t], G.i[t + 1], G.i[t + 2]]; if (que[a[0]] !== 'saco') continue; const X = a.map((i) => G.p[i * 3]), delante = a.every((i) => G.b[i] < .3) && a.reduce((s, i) => s + G.p[i * 3 + 2], 0) > 0;
      if (!delante || Math.min(...X) > -1e-4 || Math.max(...X) < 1e-4) { const s = X[0] + X[1] + X[2] < 0 ? -1 : 1; I.push(...a.map((i) => pon(un(i), s, i))); continue; }
      for (const s of [-1, 1]) { const P = a.map(un), R = []; P.forEach((p, i) => { const q = P[(i + 1) % 3], A = p.cero[0] * s, B = q.cero[0] * s; if (A >= 0) R.push(p); if (A * B < 0) R.push(mez(p, q, A / (A - B))); }); if (R.length < 3) continue; const id = R.map((p) => pon(p, s)); for (let i = 1; i < id.length - 1; i++) I.push(id[0], id[i], id[i + 1]); }
    }
    const g = new T.BufferGeometry(), K = { uv: 2, brazo: 1, frente: 1, lado: 1 }; for (const k in o) g.setAttribute(k, new T.BufferAttribute(new Float32Array(o[k]), K[k] || 3)); g.setIndex(I); g.computeBoundingSphere(); return g;
  }
  // cuánto gira cada punto al abrir: todo el delantero, y menos cerca del hombro y del costado. Igual aquí y en la tarjeta de video
  const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const PUESTO = .62, ABRE = `attribute vec3 cero, puesta, puestaN; attribute float brazo, frente, lado; uniform float uAbre, uPuesto; uniform vec2 uBis; varying float vB, vF; varying vec3 vO, vEx, vEy;
    float gAng() { return uAbre * (1. - smoothstep(.95, 1.4, atan(abs(cero.x), cero.z + 1.))) * (1. - smoothstep(.05, .4, brazo)) * mix(.3 * (1. - uPuesto), 1., 1. - smoothstep(134. - 14. * uPuesto, 153. - 4. * uPuesto, cero.y)); }
    vec3 gGira(vec3 p, float a) { float c = cos(a), s = sin(a) * lado; return vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
    vec3 gAbre(vec3 p) { vec3 h = vec3(lado * uBis.x, 0., uBis.y); p = gGira(p - h, gAng()) + h; float ba = brazo * min(uAbre, 1.) * (1. - uPuesto) * (1. - smoothstep(134., 153., cero.y)); p.z = mix(p.z, p.z * .45 - 7., ba); return uPuesto > 0. ? mix(p, mix(position, puesta, uAbre / ${PUESTO}), uPuesto) : p; }
    vec3 gNor(vec3 n) { vec3 q = gGira(n, gAng()); return uPuesto > 0. ? normalize(mix(q, mix(n, puestaN, uAbre / ${PUESTO}), uPuesto)) : q; } // las mangas vacías caen planas hacia atrás\n`;
  function abrir(c, p, n, abre, bis, pu = 0) { const s = c[0] < -.01 ? -1 : c[0] > .01 ? 1 : -1, a = abre * (1 - suave(.95, 1.4, Math.atan2(Math.abs(c[0]), c[2] + 1))) * (.3 * (1 - pu) + (.7 + .3 * pu) * (1 - suave(134 - 14 * pu, 153 - 4 * pu, c[1]))), k = Math.cos(a), q = Math.sin(a) * s, g = ([x, y, z]) => [x * k + z * q, y, -x * q + z * k], r = g([p[0] - s * bis[0], p[1], p[2] - bis[1]]); return [[r[0] + s * bis[0], r[1], r[2] + bis[1]], g(n)]; }

  // el saco abierto y puesto: cada frente gira hacia su lado y cae siguiendo el contorno de la persona, sin atravesarla
  const ZC = -1, NT = 64, YA = 82, NY = 40; // contorno: 64 direcciones cada 2 cm de altura
  function contorno(p, b) {
    const R = new Float32Array(NT * NY), v = (i, j) => R[j * NT + (i + NT) % NT];
    for (let i = 0, k = 0; k < b.length; i += 3, k++) { if (b[k] > .1) continue; const j = Math.round((p[i + 1] - YA) / 2); if (j < 0 || j >= NY) continue; const x = p[i], z = p[i + 2] - ZC, t = (Math.round(Math.atan2(x, z) / 6.2832 * NT) + NT) % NT, q = j * NT + t; R[q] = Math.max(R[q], Math.hypot(x, z)); }
    for (let n = 0; n < 6; n++) { const c = R.slice(); for (let q = 0; q < c.length; q++) if (!c[q]) { const t = q % NT, j = q - t, L = [c[j + (t + 1) % NT], c[j + (t + NT - 1) % NT], c[q - NT] || 0, c[q + NT] || 0].filter(Boolean); if (L.length) R[q] = L.reduce((a, d) => a + d) / L.length; } }
    const c = R.map((_, q) => { const t = q % NT, j = (q - t) / NT; return Math.max(v(t, j), v(t - 1, j) - .3, v(t + 1, j) - .3, j ? v(t, j - 1) - .3 : 0, j < NY - 1 ? v(t, j + 1) - .3 : 0); });
    return (x, z, y) => { const t = ((Math.atan2(x, z - ZC) / 6.2832 * NT) + NT) % NT, g = Math.max(0, Math.min(NY - 1.001, (Math.max(y, 92) - YA) / 2)), i = Math.floor(t), j = Math.floor(g), f = t - i, h = g - j, w = (a, q) => c[q * NT + a % NT]; return (w(i, j) * (1 - f) + w(i + 1, j) * f) * (1 - h) + (w(i, j + 1) * (1 - f) + w(i + 1, j + 1) * f) * h; };
  }
  function poner(c, p, n, bis, R, brazo) {
    const [[x, y, z], N] = abrir(c, p, n, PUESTO, bis, 1), e = .3; if (brazo > .15 || c[2] < -2 || c[1] > 156) return [[p[0] + n[0] * e, p[1] + n[1] * e, p[2] + n[2] * e], n];
    const a = Math.acos(Math.max(-1, Math.min(1, 1 - ((x - p[0]) ** 2 + (z - p[2]) ** 2) / 200))), r = Math.hypot(x, z - ZC), R0 = R(x, z, y), w = suave(0, .25, a), libre = suave(-2, 3, c[2]) * (1 - brazo / .15), den = .8 * Math.min(0, Math.max(-1, (N[0] * x + N[2] * (z - ZC)) / r * 4 - .4)), lo = R0 + 1.6 + den, hi = R0 + 1.7 + den + 2.6 * suave(128, 96, y) + (1 - w) * 20, q = r + (Math.min(hi, Math.max(lo, r)) - r) * libre, o = e * (1 - libre);
    return [[x * q / r + n[0] * o, y, ZC + (z - ZC) * q / r + n[2] * o], N];
  }
  function vestir(T, G, R, bis) {
    const A = (k) => G.attributes[k].array, p = A('position'), n = A('normal'), c = A('cero'), b = A('brazo'), l = A('lado'), P = new Float32Array(p.length), N = new Float32Array(p.length);
    for (let i = 0, v = 0; i < p.length; i += 3, v++) { const q = (a) => [a[i], a[i + 1], a[i + 2]], k = q(c); if (Math.abs(k[0]) < .011) k[0] = .011 * l[v]; const r = poner(k, q(p), q(n), bis, R, b[v]); P.set(r[0], i); N.set(r[1], i); }
    G.setAttribute('puesta', new T.BufferAttribute(P, 3)); G.setAttribute('puestaN', new T.BufferAttribute(N, 3));
  }

  function material(T, m, chaleco, tx) {
    const U = { uAbre: { value: 0 }, uPuesto: { value: 0 }, uBis: { value: new T.Vector2(14, 2) }, uFr: { value: chaleco ? tx.frente : m.f[0].tc }, uRe: { value: chaleco ? tx.relieve : m.f[0].tr }, uCorte: { value: tx.corte }, uDentro: { value: tx.dentro }, uEspalda: { value: tx.espalda }, uForro: { value: new T.Color() }, uVer: { value: 1 } };
    const s = m.mat.traje, mat = new T.MeshPhysicalMaterial({ side: T.DoubleSide, map: s.map, normalMap: s.normalMap, normalScale: s.normalScale.clone(), specularIntensity: .45, roughness: .86, sheen: .35, sheenRoughness: .55 });
    const corta = chaleco ? `if (vB > .5 || (vO.z < 0. && vO.y < 97.4) || vO.y < 94.6 || (vO.y > 112. && abs(vO.x) > 15.7 - .9 * sin(clamp((vO.y - 118.) / 34., 0., 1.) * 3.1416))) discard;` : '';
    const boca = `${corta} if (vB < .3 && vO.z > 0. && texture2D(uCorte, vec2((vO.x + 20.) / 40., (vO.y - 84.) / 74.)).r < .5) discard;`;
    mat.customProgramCacheKey = () => 'prenda9' + (chaleco ? 1 : 0); mat.onBeforeCompile = (h) => {
      Object.assign(h.uniforms, U, s.userData.tela, { uBor: m.U.uBor, uDet: m.U.uDet, uChaleco: m.U.uChaleco, uIgual: m.U.uIgual, uPisoT: m.U.uPisoT, uEspR: m.U.uEspR, uEspCh: m.U.uEspCh, uHeb: m.U.uHeb });
      h.vertexShader = ABRE + h.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = gNor(objectNormal);').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = gAbre(transformed); vB = brazo; vF = frente; vO = cero; vEx = normalMatrix * gGira(vec3(1., 0., 0.), gAng()); vEy = normalMatrix * vec3(0., 1., 0.);');
      h.fragmentShader = 'uniform sampler2D uTela, uFr, uRe, uCorte, uDentro, uEspalda, uBor, uDet; uniform vec3 uTelaK, uFibra, uForro, uChaleco, uEspCh; uniform float uIgual, uPisoT, uEspR, uHeb, uAbre, uPuesto; varying float vB, vF; varying vec3 vO, vEx, vEy; vec2 gPu; float gPa, gRa, gDe, gBo;\n' + h.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          ${boca}${chaleco ? '' : ' if (!gl_FrontFacing && uPuesto > .5 && uAbre < .4 && vO.z > 0. && abs(vO.x) < 11.) discard;'} gPu = vec2((vO.x + 20.) / 40., (vO.y - 84.) / 74.); gPa = 0.; gRa = 0.; gBo = 0.; gDe = gl_FrontFacing ? 0. : 1.;
          if (gDe > .5) { // por dentro: el forro se estira siguiendo la curva del cuerpo
            float a = atan(vO.x, abs(vO.z) + .6), lod = log2(max(1., length(fwidth(vO)) * 18.)); vec2 w = vec2(.5 + (vO.z > 0. ? -1. : 1.) * a * 17. / 54., (vO.y - 82.) / 76.);
            vec3 c = vO.z > 0. ${chaleco ? '&& false ' : ''}? textureLod(uDentro, w, lod).rgb : textureLod(uEspalda, w, lod).rgb; diffuseColor.rgb = vB > .4 ? uForro * .9 : ${chaleco ? 'uForro * (.8 + .05 * sin((vO.x + vO.y) * 34.))' : 'c * (vO.z > 0. ? 1. : .86)'};
          } else {
            { float gK = clamp(texture2D(uDet, vMapUv).g * 2., uPisoT, 1.5), gS = clamp(textureLod(uDet, vMapUv, 1.6).g * 2., uPisoT, 1.5), gW = clamp(textureLod(uDet, vMapUv, 5.2).g * 2., uPisoT, 1.5), gE = vB < .4 && vO.z > 0. ? smoothstep(.05, .5, texture2D(uBor, gPu).r) : 0.; diffuseColor.rgb *= pow(mix(clamp(gS / gW, .5, 1.1), 1., gE) * mix(.95, gW, .14) / mix(gK, gW, gE), 2.2); }
            ${chaleco ? 'if (uIgual < .5) diffuseColor.rgb = uChaleco * pow(clamp(texture2D(uDet, vMapUv).g * 2., .45, 1.3), 1.8);' : ''}
            float den = step(0., gPu.x) * step(gPu.x, 1.) * step(0., gPu.y) * step(gPu.y, 1.) * smoothstep(${chaleco ? '-.05, .1' : '.12, .34'}, vF) * step(vB, .4); gBo = den * texture2D(uBor, gPu).r;
            if (den > 0.) { vec4 pa = texture2D(uFr, gPu); gPa = pa.a * den; if (pa.a > .01) diffuseColor.rgb = mix(diffuseColor.rgb, pa.rgb, gPa); gRa = texture2D(uRe, gPu).g * gPa; }
            diffuseColor.rgb *= max(.25, mix(1., texture2D(uTela, vMapUv * uTelaK.x).b * 1.99, uTelaK.z * (1. - .9 * gRa)));
            float ve = (texture2D(uTela, vMapUv * uTelaK.x * vec2(1.9, .16)).b + texture2D(uTela, vMapUv * uTelaK.x * vec2(.14, 1.7) + .4).b - 1.) * uFibra.x * (1. - gRa), vc = texture2D(uTela, vMapUv * uTelaK.x * 2.9 + .17).b - .5; diffuseColor.rgb *= max(.4, 1. + ve + vc * uFibra.y * (1. - .9 * gRa));
            ${chaleco ? 'if (uEspR > .5 && vO.z < -2.) { float hy = vO.y - 107.5, hx = abs(vO.x), ra = step(uEspR, 1.5); diffuseColor.rgb = uEspCh * mix(.9 + .05 * sin(vO.x * 38. + vO.y * 38.) + .04 * sin(vO.x * 38. - vO.y * 38.), .9 + .1 * sin(vO.y * 60.), ra); if (uHeb < .5) hy = 9.; if (abs(hy) < 1.25 && hx < 9.5) { diffuseColor.rgb *= abs(hy) > 1.05 ? .55 : 1.12; if (hx < 2. && (hx > 1.5 || abs(hy) > .9 || hx < .2)) diffuseColor.rgb = vec3(.62, .58, .5); } else if (abs(hy) < 1.7 && hx < 9.7) diffuseColor.rgb *= .72; else if (hx < .18) diffuseColor.rgb *= .6; gRa = .85 * ra; }' : ''}
          }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(roughnessFactor, mix(.86, .3, gRa), gPa), .5, gDe);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          normal = normalize(mix(normal, nonPerturbedNormal, max(max(gPa, gBo) * .88, gDe * .62)));
          if (gDe < .5) { vec2 te = texture2D(uTela, vMapUv * uTelaK.x).rg * 2. - 1.; normal = normalize(normal + tbn * vec3(te * uTelaK.y * (1. - .8 * gRa), 0.)); }
          if (gPa > .02) { vec2 e = vec2(1.6 / 1440., 1.6 / 2664.); normal = normalize(normal - (vEx * (texture2D(uRe, gPu + vec2(e.x, 0.)).r - texture2D(uRe, gPu - vec2(e.x, 0.)).r) + vEy * (texture2D(uRe, gPu + vec2(0., e.y)).r - texture2D(uRe, gPu - vec2(0., e.y)).r)) * 2.2 * gPa); }`);
    };
    const som = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); som.customProgramCacheKey = () => 'prendaS4' + (chaleco ? 1 : 0); som.onBeforeCompile = (h) => { Object.assign(h.uniforms, U); h.vertexShader = ABRE + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = gAbre(transformed); vB = brazo; vF = frente; vO = cero; vEx = vEy = vec3(0.);'); h.fragmentShader = 'uniform sampler2D uCorte; varying float vB, vF; varying vec3 vO, vEx, vEy;\n' + h.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n${boca}`); };
    return { mat, som, U };
  }
  return { BASE, E, AN, AL, pintarDentro, cuadro, islas, geometria, material, abrir, contorno, poner, vestir, PUESTO, lienzo };
})();
