// ZAPATO 3D: construye cada modelo de zapato sobre una horma, con costuras, cordones, hebillas, suela y tacón.
const Zapato3D = (() => {
  const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const tabla = (T, s) => { if (s <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (s <= T[i][0]) { const [a, b] = T[i - 1], [c, d] = T[i], t = (s - a) / (c - a); return b + (d - b) * (t * t * (3 - 2 * t) * .5 + t * .5); } return T[T.length - 1][1]; };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), css = (c, k = 1) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(v * k))))})`, luz = (c) => c[0] * .3 + c[1] * .59 + c[2] * .11;
  // ancho de la horma (mitad, cm) del talón a la punta
  const PUNTAS = {
    almendra: [[0, 0], [.02, 1.7], [.06, 2.7], [.14, 3.35], [.3, 3.25], [.45, 3.8], [.6, 4.75], [.7, 4.95], [.8, 4.5], [.89, 3.45], [.95, 2.3], [.985, 1.2], [1, 0]],
    redonda: [[0, 0], [.02, 1.8], [.06, 2.9], [.14, 3.5], [.3, 3.5], [.45, 4.1], [.6, 4.95], [.72, 5.2], [.83, 4.95], [.91, 4.1], [.96, 2.9], [.99, 1.4], [1, 0]],
    fina: [[0, 0], [.02, 1.6], [.06, 2.6], [.14, 3.2], [.3, 3.05], [.45, 3.6], [.6, 4.55], [.69, 4.65], [.79, 4], [.89, 2.75], [.95, 1.75], [.985, .95], [1, 0]],
    dama: [[0, 0], [.02, 1.3], [.06, 2.1], [.14, 2.65], [.3, 2.3], [.45, 2.7], [.6, 3.7], [.69, 3.9], [.79, 3.4], [.89, 2.3], [.95, 1.35], [.985, .7], [1, 0]],
    bailarina: [[0, 0], [.02, 1.4], [.06, 2.2], [.14, 2.7], [.3, 2.5], [.45, 2.95], [.6, 3.8], [.71, 4.05], [.82, 3.75], [.91, 2.95], [.96, 2], [.99, 1], [1, 0]]
  };
  const BAJO = [[0, 7.4], [.12, 6.6], [.24, 5.9], [.33, 7], [.385, 10], [.39, 99]], LOAF = [[0, 7], [.12, 6.1], [.3, 5.4], [.44, 6.1], [.5, 8], [.505, 99]], ALTO = [[0, 99]], SALON = [[0, 6.6], [.1, 5.4], [.3, 3.5], [.55, 2.7], [.7, 2.5], [.735, 3.4], [.74, 99]];
  const M = {
    oxford: { punta: 'almendra', corte: 'oxford', cordon: 5, cap: 1 }, brogue: { punta: 'almendra', corte: 'oxford', cordon: 5, ala: 1 }, bicolor: { punta: 'almendra', corte: 'oxford', cordon: 5, ala: 1, dos: 1 },
    liso: { punta: 'almendra', corte: 'liso', cordon: 5 }, derby: { punta: 'redonda', corte: 'derby', cordon: 4 }, monk: { punta: 'almendra', cap: 1, correas: [[.5, 0], [.585, 0]] }, monk1: { punta: 'almendra', correas: [[.55, 1]] },
    mocasin: { punta: 'redonda', borde: LOAF, mocasin: 1, antifaz: 1 }, borlas: { punta: 'almendra', borde: LOAF, mocasin: 1, borlas: 1 }, chelsea: { punta: 'almendra', borde: ALTO, elastico: 1 }, bota: { punta: 'redonda', borde: ALTO, corte: 'derby', cordon: 8, cap: 1, gruesa: 1 },
    tenis: { punta: 'redonda', corte: 'derby', cordon: 6, tenis: 1 }, tacon: { punta: 'dama', borde: SALON, tacon: 8.6 }, kitten: { punta: 'dama', borde: SALON, tacon: 4.6 }, plano: { punta: 'bailarina', borde: SALON, tacon: .9, lazo: 1 }
  };

  function horma(m, L) {
    const ancho = PUNTAS[m.punta], e = L / 29.4, dama = !!m.tacon, talon = dama ? m.tacon : m.tenis ? 2.6 : 2.7, planta = dama ? .35 : m.tenis ? 2 : m.gruesa ? 1.5 : 1;
    const alto = [[0, 14.5], [.3, 14.5], [.36, 13.4], [.43, 10.2], [.52, 7.9], [.62, 6.3], [.74, 5], [.85, 4.2], [.93, 3.4], [.98, 2.2], [1, 0]], fino = [[0, 14.5], [.26, 14.5], [.34, 11.8], [.45, 8.2], [.58, 5.7], [.7, 4.2], [.82, 3.1], [.92, 2.3], [.98, 1.3], [1, 0]];
    const w = (s) => tabla(ancho, s) * (dama ? L / 25 : e), base = (s) => planta + (talon - planta) * (1 - (dama ? suave(.14, .66, s) : suave(.24, .52, s))) + suave(.78, 1, s) * (dama ? .25 : .55), h = (s) => tabla(dama ? fino : alto, s) * (dama ? .96 : 1), cen = (s) => Math.sin(s * 3.1) * .35 - suave(.6, 1, s) * .8;
    const p = (s, a, o = 0) => {
      const f = a * Math.PI / 2, H = h(s), ws = w(s), columna = suave(.5, .34, s), n = Math.sin(f), c = Math.cos(f), y = H * Math.pow(Math.max(0, c), .72 + columna * .25), estre = 1 - columna * (dama ? .24 : .12) * Math.min(1, y / 8) - (1 - columna) * .04, x = Math.sign(n) * ws * Math.pow(Math.abs(n), .74) * estre * (1 + .05 * Math.sin(Math.min(1, y / 4) * 3.14));
      return [cen(s) + x * (1 + o / Math.max(1.4, ws)), base(s) + y + o * c, s * L + columna * suave(3, 11, y) * (dama ? 2.6 : 1.4) * suave(.34, 0, s) + (s > .85 ? o * (s - .85) * 5 : s < .06 ? -o * .7 : 0)];
    };
    return { p, w, base, h, cen, talon, planta, L };
  }

  async function pintar(m, H, d) {
    const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), r = document.createElement('canvas'); r.width = r.height = N; const b = r.getContext('2d');
    const col = rgb(d.colorZapato).map((v) => Math.max(v, 17)), os = luz(col) < 60, hilo = os ? 'rgba(255,255,255,.085)' : 'rgba(0,0,0,.26)', sec = m.dos ? (luz(col) > 170 ? [70, 42, 28] : [236, 230, 216]) : col, media = m.tacon ? rgb(d.piel) : rgb(d.tela).map((v) => v * .55 + 6);
    const im = x.createImageData(N, N), rb = b.createImageData(N, N), tb = m.borde || BAJO, gam = d.acabado === 'gamuza', K = 128, dentro = new Uint8Array(K * K);
    // la altura de la horma se mide en una malla de 257 puntos y entre ellos se promedia: medir cada punto tardaba más de un segundo
    const G = 256, alt = new Float32Array((G + 1) * (G + 1)); for (let i = 0, p = 0; i <= G; i++) { if (!(i & 7)) await Tintas.turno(); for (let j = 0, s = i / G, o = H.base(s) + Math.min(99, tabla(tb, s)); j <= G; j++) alt[p++] = H.p(s, j / G * 2 - 1)[1] - o; }
    for (let i = 0, Y = 0; Y < N; Y++) { if (!(Y & 15)) await Tintas.turno(); const s = Y / (N - 1), v0 = Math.min(G - 1, s * G | 0), fv = s * G - v0, fila = v0 * (G + 1), punta = 1 - .2 * suave(.87, 1, s) - .16 * suave(.12, 0, s); for (let X = 0; X < N; X++, i += 4) {
      const u = X / (N - 1) * G, h0 = Math.min(G - 1, u | 0), fu = u - h0, p = fila + h0, a = X / (N - 1) * 2 - 1, q0 = alt[p] + (alt[p + 1] - alt[p]) * fu, q1 = alt[p + G + 1] + (alt[p + G + 2] - alt[p + G + 1]) * fu, q = q0 + (q1 - q0) * fv, z = q < 0, n = Math.random(); let k, t;
      if (z) { t = col; k = .93 + n * (gam ? .16 : .05); if (!gam) k *= punta - .13 * suave(.82, 1, Math.abs(a)); if (q > -.42) k *= q > -.16 ? 1.12 : .72; }
      else { t = media; k = m.tacon ? .97 : .85 + ((X >> 2) % 3 ? .12 : 0); if (q < .5) k *= .6 + q * .8; }
      for (let e = 0; e < 3; e++) im.data[i + e] = t[e] * k; im.data[i + 3] = 255; const v = z ? 150 + (gam ? n * 34 : n * 5) : 70; rb.data[i] = rb.data[i + 1] = rb.data[i + 2] = v; rb.data[i + 3] = 255;
    } }
    x.putImageData(im, 0, 0); b.putImageData(rb, 0, 0);
    const u = (a, s) => [(a + 1) / 2 * N, s * N], via = (pts) => { const p = new Path2D(); p.moveTo(...u(...pts[0])); for (let i = 1; i < pts.length - 1; i++) { const q = u(...pts[i]), z = u(...pts[i + 1]); p.quadraticCurveTo(...q, ...(i === pts.length - 2 ? z : [(q[0] + z[0]) / 2, (q[1] + z[1]) / 2])); } if (pts.length === 2) p.lineTo(...u(...pts[1])); return p; };
    const cost = (p, doble = 1) => { x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 4; x.stroke(p); b.strokeStyle = '#404040'; b.lineWidth = 7; b.stroke(p); x.setLineDash([6, 4]); x.strokeStyle = hilo; x.lineWidth = 2; for (let i = 1; i <= doble; i++) { x.save(); x.translate(0, -8 * i); x.stroke(p); x.restore(); } x.setLineDash([]); };
    const picado = (p, dy) => { for (const [g, e] of [[x, 'rgba(0,0,0,.72)'], [b, '#000']]) { g.save(); g.translate(0, dy); g.lineCap = 'round'; g.setLineDash([.1, 17]); g.strokeStyle = e; g.lineWidth = 9; g.stroke(p); g.translate(0, dy > 0 ? 9 : -9); g.setLineDash([.1, 8.5]); g.lineWidth = 4; g.stroke(p); g.restore(); } };
    const llena = (p, t, v) => { if (t) { x.fillStyle = css(t, .95); x.fill(p); } if (v) { b.fillStyle = `rgb(${v},${v},${v})`; b.fill(p); } };
    const espejo = (pts) => [...pts.map(([a, s]) => [-a, s]).reverse(), ...pts.slice(pts[0][0] === 0 ? 1 : 0)];
    if (m.ala) {
      const ala = espejo([[0, .705], [.12, .76], [.28, .815], [.5, .79], [.72, .66], [.88, .54], [1, .47]]), z = via(ala), f = new Path2D(z); f.lineTo(...u(1, 1)); f.lineTo(...u(-1, 1)); f.closePath();
      if (m.dos) { const g = x.globalCompositeOperation; const med = via(espejo([[0, .37], [.34, .34], [.62, .25], [1, .22]])), mm = new Path2D(med); mm.lineTo(...u(1, 1)); mm.lineTo(...u(-1, 1)); mm.closePath(); x.save(); x.clip(mm); x.globalAlpha = .96; x.fillStyle = css(sec, .95); x.fillRect(0, .2 * N, N, N); x.restore(); x.globalCompositeOperation = g; }
      llena(f, col, 190); cost(z, 0); picado(z, 14); for (const [a, s, R] of [[0, .9, 9], [-.16, .905, 6], [.16, .905, 6], [-.09, .925, 6], [.09, .925, 6], [0, .872, 6], [0, .945, 6], [-.12, .88, 5], [.12, .88, 5]]) { const [p, q] = u(a, s); x.fillStyle = 'rgba(0,0,0,.75)'; x.beginPath(); x.arc(p, q, R, 0, 7); x.fill(); b.fillStyle = '#000'; b.beginPath(); b.arc(p, q, R, 0, 7); b.fill(); }
    }
    if (m.cap) { const z = via([[-1, .77], [-.5, .8], [0, .81], [.5, .8], [1, .77]]), f = new Path2D(z); f.lineTo(...u(1, 1)); f.lineTo(...u(-1, 1)); f.closePath(); llena(f, null, 178); cost(z, 2); }
    if (m.corte === 'oxford') { const z = via(espejo([[0, .665], [.22, .655], [.42, .56], [.7, .43], [1, .36]])); cost(z, 2); if (m.ala) picado(z, -20); cost(via([[0, .38], [0, .64]]), 0); for (const s of [-1, 1]) cost(via([[s * .16, .38], [s * .17, .62], [0, .655]]), 0); }
    if (m.corte === 'liso') { cost(via([[0, .38], [0, .63]]), 0); for (const s of [-1, 1]) cost(via([[s * .15, .38], [s * .16, .61], [0, .64]]), 0); }
    if (m.corte === 'derby') { const ini = m.borde === ALTO ? .02 : .38, g = new Path2D(); for (const s of [-1, 1]) { const p = via([[s * .07, ini], [s * .07, .6], [s * .12, .655], [s * .36, .64], [s * .52, .52], [s * .74, .46], [s * 1, .44]]), q = new Path2D(p); q.lineTo(...u(s, ini)); q.closePath(); llena(q, null, 205); cost(p, 1); g.addPath(p); } }
    if (!m.tacon && !m.tenis && !m.borde) for (const s of [-1, 1]) cost(via([[s * .25, .0], [s * .6, .07], [s * .75, .16], [s * 1, .2]]), 1);
    if (m.mocasin) { const z = via(espejo([[0, .865], [.22, .862], [.44, .82], [.5, .72], [.48, .6], [.47, .5]]).slice()); x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 9; x.stroke(z); b.strokeStyle = '#f0f0f0'; b.lineWidth = 15; b.stroke(z); x.strokeStyle = css(col, 1.18); x.lineWidth = 11; x.setLineDash([12, 5]); x.stroke(z); x.setLineDash([]);
      if (m.antifaz) { const f = via([[-1, .56], [-.5, .545], [0, .55], [.5, .545], [1, .56]]), g = new Path2D(f); g.lineTo(...u(1, .63)); for (const [a, s] of [[.5, .625], [0, .635], [-.5, .625], [-1, .63]]) g.lineTo(...u(a, s)); g.closePath(); x.save(); x.shadowColor = '#000a'; x.shadowBlur = 9; x.fillStyle = css(col, 1.03); x.fill(g); x.restore(); b.fillStyle = '#ececec'; b.fill(g); x.strokeStyle = hilo; x.lineWidth = 2; x.setLineDash([6, 4]); x.stroke(g); x.setLineDash([]); const t = [[-.19, .58], [0, .572], [.19, .58], [.15, .604], [0, .598], [-.15, .604]], o = new Path2D(); t.forEach((q, i) => o[i ? 'lineTo' : 'moveTo'](...u(...q))); o.closePath(); x.fillStyle = '#080808'; x.fill(o); b.fillStyle = '#222'; b.fill(o); } }
    if (m.elastico) for (const s of [-1, 1]) { const o = new Path2D(); const P = [[.27, .3], [.36, .37], [.7, .33], [.84, .25], [.72, .16], [.3, .13]]; P.forEach(([a, t], i) => o[i ? 'lineTo' : 'moveTo'](...u(a * s, t))); o.closePath(); x.fillStyle = css(col, os ? .8 : .42); x.fill(o); x.save(); x.clip(o); b.save(); b.clip(o); for (let i = 0; i < N; i += 9) { x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(i, 0, 4, N); b.fillStyle = '#333'; b.fillRect(i, 0, 4, N); } x.restore(); b.restore(); cost(o, 0); }
    if (m.tenis) { for (const s of [-1, 1]) { cost(via([[s * .62, .6], [s * .72, .74], [s * .45, .84], [0, .855]]), 1); cost(via([[s * .4, .03], [s * .55, .12], [s * 1, .15]]), 1); } for (const a of [-.3, -.18, 0, .18, .3]) for (const s of [.77, .795]) { const [p, q] = u(a, s); x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.arc(p, q, 4.5, 0, 7); x.fill(); } }
    return { c, r };
  }

  // dibujo del cuero y la media; los dos pies usan el mismo
  const dibujo = async (T, d, L) => { const m = M[d.zapato] || M.oxford, { c, r } = await pintar(m, horma(m, L), d), tex = (k, sr) => { const t = new T.CanvasTexture(k); if (sr) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }; return { map: tex(c, 1), bumpMap: tex(r) }; };
  function construir(T, d, L, piel) {
    const m = M[d.zapato] || M.oxford, H = horma(m, L), g = new T.Group(), NA = 72, NS = 110, pos = [], uv = [], ix = [], alto = (s, a) => tabla(m.borde || BAJO, s);
    for (let i = 0; i <= NS; i++) for (let j = 0; j <= NA; j++) { const t = i / NS, s = t < .12 ? t * t / .12 * .5 + t * .5 : t > .88 ? 1 - ((1 - t) ** 2 / .12 * .5 + (1 - t) * .5) : t, a = j / NA * 2 - 1, q = H.p(s, a), e = q[1] - H.base(s) - alto(s, a), o = e < 0 ? .16 * suave(0, -.35, e) : -.12; pos.push(...H.p(s, a, o)); uv.push((a + 1) / 2, 1 - s); if (i && j) { const k = i * (NA + 1) + j; ix.push(k, k - NA - 1, k - 1, k - 1, k - NA - 1, k - NA - 2); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(ix); geo.computeVertexNormals();
    const ac = { piel: { roughness: .44, clearcoat: .28, clearcoatRoughness: .34 }, charol: { roughness: .14, clearcoat: 1, clearcoatRoughness: .03 }, gamuza: { roughness: .97, clearcoat: 0, sheen: .6, sheenColor: new T.Color(d.colorZapato), sheenRoughness: .6 } }[d.acabado];
    const cuero = new T.MeshPhysicalMaterial({ ...piel, bumpScale: 2.2, side: T.DoubleSide, ...ac }), liso = (color, o = {}) => new T.MeshPhysicalMaterial({ color, side: T.DoubleSide, roughness: .5, ...o });
    const pon = (geo, mat) => { const o = new T.Mesh(geo, mat); o.castShadow = o.receiveShadow = true; g.add(o); return o; }; pon(geo, cuero); g.userData.cuero = cuero;
    const colSuela = { negra: '#151517', cuero: '#a8743f', blanca: '#f4f2ec', roja: '#b3121d' }[d.suela] || '#151517', canto = liso(m.tenis ? '#f4f2ec' : colSuela === '#b3121d' ? '#151517' : colSuela, { roughness: m.tenis ? .75 : .45 }), abajo = liso(colSuela, { roughness: .4 });
    // suela: sigue el contorno de la horma
    const n = 90, vira = m.tacon ? .04 : m.tenis ? .34 : m.gruesa ? .55 : .4, gr = m.tacon ? .32 : m.tenis ? H.planta : m.gruesa ? 1.2 : .75, lado = (s, k, o) => [H.cen(s) + k * (H.w(s) + o * (1 - Math.abs(2 * s - 1) ** 14)), s * L + (s > .5 ? 1 : -1) * o * Math.abs(2 * s - 1) ** 14];
    const aros = (filas) => { const p = [], i2 = [], anillo = []; for (let i = 0; i <= n; i++) { const t = i / n; anillo.push([.5 - Math.cos(t * Math.PI) / 2, 1]); } for (let i = n - 1; i > 0; i--) anillo.push([.5 - Math.cos(i / n * Math.PI) / 2, -1]); const K = anillo.length; filas.forEach((f) => anillo.forEach(([s, k]) => { const [x, z] = lado(s, k, f.o); p.push(x, f.y(s), z); })); for (let f = 1; f < filas.length; f++) for (let j = 0; j < K; j++) { const a = (f - 1) * K + j, b = (f - 1) * K + (j + 1) % K, c = a + K, e = b + K; i2.push(a, c, b, b, c, e); } const tapa = (f, inv) => { for (let j = 1; j < n; j++) { const a = f * K + j, b = f * K + (K - j) % K, c = f * K + j + 1, e = f * K + (K - j - 1) % K; inv ? i2.push(a, b, c, b, e, c) : i2.push(a, c, b, b, c, e); } }; return { p, i2, tapa }; };
    const malla = ({ p, i2 }, mat, plano) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setIndex(i2); const z = plano ? q.toNonIndexed() : q; z.computeVertexNormals(); return pon(z, mat); };
    { const a = aros([{ o: -.25, y: (s) => H.base(s) + .1 }, { o: vira, y: (s) => H.base(s) + .06 }, { o: vira + .03, y: (s) => H.base(s) - gr * .5 }, { o: vira - .03, y: (s) => Math.max(.02, H.base(s) - gr) }]); malla(a, canto, 1); const f = aros([{ o: vira - .05, y: (s) => Math.max(.015, H.base(s) - gr) }]); f.tapa(0, true); malla(f, abajo, 1); }
    if (m.tacon && m.tacon > 2) { // tacón fino
      const p = [], i2 = [], F = 14, K = 20, hT = m.tacon - .1; for (let f = 0; f <= F; f++) { const t = f / F, R = (m.tacon > 6 ? .42 : .55) + 2 * Math.pow(1 - t, 3.2), cz = L * .035 + 1.1 + (1 - t) * .9 * (1 - t) + t * .35; for (let k = 0; k < K; k++) { const a = k / K * 6.283, fr = Math.cos(a) > 0 ? .8 : 1; p.push(H.cen(0) + Math.sin(a) * R * .92, hT * (1 - t) + (1 - t) ** 6 * -Math.max(0, Math.cos(a)) * 1.1, cz + Math.cos(a) * R * fr); if (f) { const q = f * K + k, w = f * K + (k + 1) % K; i2.push(q - K, q, w - K, w - K, q, w); } } } malla({ p, i2 }, cuero.clone()).material.map = null; g.children[g.children.length - 1].material.color.set(d.colorZapato); g.children[g.children.length - 1].material.bumpMap = null;
    } else if (!m.tenis) { // tacón bloque
      const z1 = .27, p = [], i2 = [], lin = []; for (let i = 0; i <= 20; i++) lin.push([z1 * (1 - i / 20) ** 1.6, 1]); for (let i = 19; i >= 0; i--) lin.push([z1 * (1 - i / 20) ** 1.6, -1]); const K = lin.length; for (const [f, o] of [[0, vira + .02], [1, vira - .12]]) lin.forEach(([s, k]) => { const [x, z] = lado(s, k, o); p.push(x, f ? 0 : H.base(s) - gr + .03, z); }); for (let j = 0; j < K; j++) { const a = j, b = (j + 1) % K; i2.push(a, b, a + K, b, b + K, a + K); } malla({ p, i2 }, canto, 1);
    }
    // piezas que van sobre la horma
    const tubo = (pts, R, mat) => pon(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q))), Math.max(8, pts.length * 4), R, 7), mat), oro = liso('#d9b765', { metalness: 1, roughness: .22 });
    if (m.cordon) {
      const clara = luz(rgb(d.colorZapato)) > 170 || m.tenis, mat = liso(clara ? '#f2f0ea' : new T.Color(d.colorZapato).multiplyScalar(.6), { roughness: .85 }), s0 = m.borde === ALTO ? .25 : .4, s1 = m.corte === 'derby' ? .61 : .62, R = m.tenis ? .2 : .09, ab = m.corte === 'derby' ? .17 : .12, ojal = liso(m.gruesa || m.tenis ? '#8d8d8d' : '#1a1a1a', { metalness: m.gruesa ? 1 : 0, roughness: .4 });
      for (let i = 0; i < m.cordon; i++) { const s = s1 - (s1 - s0) * i / (m.cordon - 1), q = []; for (let k = -4; k <= 4; k++) q.push(H.p(s + (m.tenis ? k * .0022 : 0), k / 4 * ab, .3 + .1 * (1 - Math.abs(k) / 4))); tubo(q, R, mat); for (const k of [-1, 1]) { const o = pon(new T.SphereGeometry(R * 1.25, 10, 8), ojal); o.scale.set(1, .45, 1); o.position.set(...H.p(s, k * ab, .2)); } }
      const s = s0 + .004, no = H.p(s, 0, .55); for (const k of [-1, 1]) { tubo([no, H.p(s + .03, k * .16, 1.25), H.p(s + .075, k * .3, .75), H.p(s + .06, k * .17, .5), no], R * .85, mat); tubo([no, H.p(s + .04, k * .1, .8), H.p(s + .1, k * .2, .4), H.p(s + .145, k * .25, .32)], R * .8, mat); } const nu = pon(new T.SphereGeometry(R * 1.7, 12, 10), mat); nu.scale.set(1.25, .7, 1); nu.position.set(...no);
    }
    for (const [s, sola] of m.correas || []) { // correa con hebilla
      const an = sola ? .05 : .031, a0 = -.62, a1 = .58, p = [], i2 = []; for (let i = 0; i <= 40; i++) { const a = a0 + (a1 - a0) * i / 40, k = s - Math.abs(a) * .12 + (a > 0 ? a * .03 : 0); for (const [e, o] of [[-1, .1], [-.9, .36], [.9, .36], [1, .1]]) p.push(...H.p(k + e * an, a, o)); if (i) for (let j = 0; j < 3; j++) { const q = i * 4 + j; i2.push(q - 4, q, q - 3, q - 3, q, q + 1); } } const cor = cuero.clone(); cor.map = cor.bumpMap = null; cor.color.set(d.colorZapato).lerp(new T.Color('#ffffff'), .03); malla({ p, i2 }, cor);
      const ah = .42, k = s - ah * .12 + ah * .03, w = .085, z = an * .82; tubo([[-1, -1], [-1, 0], [-1, 1], [0, 1.04], [1, 1], [1, 0], [1, -1], [0, -1.04], [-1, -1]].map(([x, y]) => H.p(k + y * z, ah + x * w, .48)), .11, oro); tubo([H.p(k, ah + w, .52), H.p(k, ah, .62), H.p(k, ah - w * 1.1, .5)], .07, oro);
    }
    if (m.borlas) { const mat = cuero.clone(); mat.map = mat.bumpMap = null; mat.color.set(d.colorZapato); tubo([-5, -3, -1, 1, 3, 5].map((k) => H.p(.535 - Math.abs(k) * .006, k * .1, .32)), .16, mat); for (const k of [-1, 1]) { tubo([H.p(.53, 0, .45), H.p(.55, k * .06, .7), H.p(.6, k * .13, .55)], .14, mat); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, q = H.p(.6, k * .13, .55), z = H.p(.695, k * .19, .4); tubo([q, [(q[0] + z[0]) / 2 + Math.cos(a) * .3, (q[1] + z[1]) / 2 + Math.sin(a) * .22 + .1, (q[2] + z[2]) / 2], [z[0] + Math.cos(a) * .55, z[1] + Math.sin(a) * .22 + .12, z[2]]], .11, mat); } } }
    if (m.lazo) { const mat = cuero.clone(); mat.map = mat.bumpMap = null; mat.color.set(d.colorZapato); for (const k of [-1, 1]) tubo([H.p(.75, 0, .2), H.p(.735, k * .18, .42), H.p(.75, k * .3, .3), H.p(.77, k * .18, .3), H.p(.75, 0, .2)], .15, mat); const n2 = pon(new T.SphereGeometry(.3, 12, 8), mat); n2.position.set(...H.p(.75, 0, .25)); }
    if (m.elastico) { const mat = cuero.clone(); mat.map = mat.bumpMap = null; mat.color.set(d.colorZapato); const q = H.p(.01, 0, 0); tubo([[q[0], 11.5, -.1], [q[0], 14.5, -.9], [q[0], 16, -.1]], .2, mat); }
    return g;
  }
  return { construir, dibujo, MODELOS: M };
})();
