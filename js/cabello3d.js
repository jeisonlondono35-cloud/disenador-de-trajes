// CABELLO 3D: peinados y barba hechos con miles de mechones sobre el cráneo.
const Cabello3D = (() => {
  const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const azar = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const uni = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // nacimiento del pelo: altura respecto a la frente según el ángulo (0 = frente, 180 = nuca)
  const LINEA = [[0, .1], [25, .3], [42, -.1], [52, -1.6], [58, -4], [63, -7], [67, -8.2], [77, -8.2], [82, -4.6], [94, -3.5], [104, -4], [111, -6.5], [119, -10.4], [134, -12.4], [180, -13.4]];
  let TABLA = LINEA;
  // con la cabeza ajustada a la foto, la línea rodea la oreja donde quedó
  const rodear = (K, o) => { if (!o) { TABLA = LINEA; return; } const an = (x, z) => Math.atan2(x, z - K.c[2]) * 57.3, a = Math.max(76, an(o.x[0], o.z[1])), b = Math.max(a + 14, an(o.x[1], o.z[0])), t = o.y[1] - K.y10; TABLA = [[0, .1], [25, .3], [42, -.1], [51, -1.6], [56, -3.4], [a - 15, t - 1.2], [a - 12, t - 3], [a - 3, t - 3.2], [a + 1, t + .1], [b - 3, t + .5], [b + 5, t - .6], [b + 11, t - 4], [b + 24, -11.6], [180, -12.8]]; };
  const linea = (g) => { g = Math.abs(g); for (let i = 1; i < TABLA.length; i++) if (g <= TABLA[i][0]) { const [a, b] = TABLA[i - 1], [c, e] = TABLA[i]; return b + (e - b) * (g - a) / (c - a); } return -13.4; };

  // cráneo a partir de los puntos de la cara (ya deformados por la foto)
  function craneo(P) {
    const f = P[10], zb = f[2] - 19.6, rz = (f[2] - zb) / 1.824, cz = zb + rz, ry = 10.6, cy = f[1] - 6, t = [162, 389].map((i) => Math.abs(P[i][0]) / Math.sqrt(Math.max(.2, 1 - ((P[i][1] - cy) / ry) ** 2 - ((P[i][2] - cz) / rz) ** 2)));
    return { c: [0, cy, cz], r: [(t[0] + t[1]) / 2 + .12, ry, rz], y10: f[1] };
  }
  // distancia normalizada al cráneo (1 = en la piel); por debajo se alarga hacia la nuca
  const norma = (K, p) => { if (K.mapa) return Math.hypot(p[0] - K.c[0], p[1] - K.c[1], p[2] - K.c[2]) / K.mapa(p[0] - K.c[0], p[1] - K.c[1], p[2] - K.c[2]); const dy = (p[1] - K.c[1]) * (p[1] < K.c[1] ? .62 : 1); return Math.hypot((p[0] - K.c[0]) / K.r[0], dy / K.r[1], (p[2] - K.c[2]) / K.r[2]); };

  // Cada peinado dice, para un punto del cráneo: largo, cuánto se levanta, hacia dónde va, caída, onda y rizo.
  // a: ángulo en grados, s: lado (-1/1), alto: 0 en los lados, 1 arriba
  const ESTILOS = {
    // corto y despeinado, con puntas: el largo de arriba sale de la altura que el pelo tiene en la foto
    foto: (q) => { const p = q.r(); return { L: (.7 + (1.2 + q.alza * .42) * q.alto * (.9 + p * .14)) * q.talla, up: (.46 + .05 * q.alto * p) * (1 - .2 * q.borde), dir: [.22 + q.r() * .6 - .3, -.42 * (1 - q.alto) + .1 * q.borde, (.36 + .4 * q.r()) * q.alto - .25 * (1 - q.alto)], g: .3 + .55 * q.borde * q.r(), junta: .16 + .3 * q.alto * q.r() }; },
    corto: (q) => { const b = q.borde * (q.r() < .5 ? .25 + q.r() * .75 : 0); return { L: .9 + 1.9 * q.alto + 1.3 * b, up: .6 - .25 * b, dir: [q.r() * .8 - .5, -.12 * (1 - q.alto) - .35 * b, .85 * q.alto * (.4 + b) + .05], g: .45 + .9 * b, junta: .24 + .3 * q.r() }; },
    degradado: (q) => ({ L: .28 + 2.7 * q.alto, up: .85, dir: [q.r() * .4 - .2, .05, -.5 * q.alto + q.r() * .3], g: .2, junta: .12 + .22 * q.r() }),
    lado: (q) => { const p = q.x > 3.1 ? 1 : -1; return { L: 1.6 + 7 * q.alto, up: .5, dir: [p * (.95 * q.alto + .05), -.5 * (1 - q.alto), q.frente * .25 - .4], g: 1.3, junta: .8, pega: 1, cae: [.4, 1], espesor: .03 * q.alto }; },
    atras: (q) => ({ L: 3 + 6.5 * q.alto, up: .55 * q.alto + .1, dir: [0, -.25 * (1 - q.alto), -1], g: .4, junta: .84, pega: 1, cae: [.6, 1.4], espesor: .035 * q.alto }),
    copete: (q) => ({ L: .5 + (4 + 2.2 * q.frente) * q.alto, up: (.5 + 1.5 * q.frente) * q.alto + .3, dir: [-.2, -.1 * (1 - q.alto), -1 * q.alto], g: .1, junta: .2 + .52 * q.alto, pega: 1, cae: [.9, 2], espesor: .2 * q.frente * q.alto }),
    rizado: (q) => ({ L: 3 + 3 * q.alto, up: .8, dir: [(q.r() - .5) * .7, -.1 - .2 * (1 - q.alto), q.r() * .6 - .2], g: .6, junta: .35, rizo: .55, vueltas: 2.2 }),
    afro: (q) => ({ L: 4.7, up: 1, dir: [q.r() * .3 - .15, .08, q.r() * .3 - .15], g: 0, junta: .04, rizo: .5, vueltas: 4.5 }),
    // rizos sueltos arriba con los lados bajos, y crespo corto pegado a la cabeza
    rizos: (q) => ({ L: .5 + 3.6 * q.alto, up: .75, dir: [(q.r() - .5) * .9, -.1, q.r() * .9 - .25], g: .5, junta: .5, rizo: .1 + .34 * q.alto, vueltas: 4.2 }),
    crespo: (q) => ({ L: .5 + .95 * q.alto, up: 1, dir: [q.r() * .7 - .35, .05, q.r() * .7 - .35], g: 0, junta: .3, rizo: .06 + .12 * q.alto, vueltas: 9 }),
    bob: (q) => ({ L: 13 + 4.5 * q.alto, up: .2, dir: [q.s * q.alto, -.5, q.frente * -.45 - .1], g: 1.5, junta: .6, corte: 12, pega: 1, cae: [.15, .5], espesor: .07 }),
    largo: (q) => ({ L: 33 + 4 * q.alto, up: .18, dir: [q.s * q.alto, -.45, -.2 - q.frente * .55], g: 1.6, junta: .6, pega: 1, cae: [.06, .25], espesor: .05 }),
    ondulado: (q) => ({ L: 34 + 4 * q.alto, up: .28, dir: [q.s * q.alto, -.45, -.18 - q.frente * .5], g: 1.5, junta: .55, pega: 1, cae: [.06, .25], espesor: .08, onda: .95, vueltas: 3.2 }),
    recogido: (q) => ({ L: 17, up: .03, hacia: [0, 1.5, -12.2], g: 0, junta: .85, mono: 1 }),
    coleta: (q) => ({ L: 17, up: .03, hacia: [0, 4.6, -11.4], g: 0, junta: .88, cola: 1 }),
    calvo: (q) => ({ L: .17, up: 1, dir: [0, 0, .2], g: 0, junta: 0 }),
    liso: () => null
  };

  // Convierte curvas en cintas finas con color por mechón.
  function cintas(T, curvas, centro) {
    // las hebras van revueltas: así, de lejos o en la sombra, basta con dibujar una parte y no quedan huecos
    curvas = curvas.slice(); { let s = 7; for (let i = curvas.length - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [curvas[i], curvas[j]] = [curvas[j], curvas[i]]; } }
    let nv = 0, ni = 0; for (const c of curvas) { nv += c.p.length * 2; ni += (c.p.length - 1) * 6; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), R = new Float32Array(nv * 3), H = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Uint32Array(ni); let v = 0, k = 0;
    for (const c of curvas) {
      const n = c.p.length, r0 = c.p[0];
      for (let j = 0; j < n; j++) {
        const p = c.p[j], a = c.p[Math.max(0, j - 1)], b = c.p[Math.min(n - 1, j + 1)], t = uni([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), o = c.n || uni([p[0] - centro[0], (p[1] - centro[1]) * .6, p[2] - centro[2]]), s = uni(cruz(t, o)), q = j / (n - 1), w = c.w * (q > .6 ? 1 - (q - .6) * 2.1 : 1), m = uni([o[0] - t[0] * .25 + s[0] * c.giro, o[1] - t[1] * .25 + s[1] * c.giro + .12, o[2] - t[2] * .25 + s[2] * c.giro]);
        for (const e of [-1, 1]) { for (let x = 0; x < 3; x++) { P[v * 3 + x] = p[x] + s[x] * w * e; N[v * 3 + x] = m[x]; R[v * 3 + x] = r0[x]; H[v * 3 + x] = t[x]; C[v * 3 + x] = c.c[x] * (c.raiz + (1 - c.raiz) * Math.min(1, q * 2.4)); } v++; }
        if (j) { I[k++] = v - 4; I[k++] = v - 3; I[k++] = v - 2; I[k++] = v - 3; I[k++] = v - 1; I[k++] = v - 2; }
      }
    }
    const g = new T.BufferGeometry(), A = (a, q) => new T.BufferAttribute(a, q);
    g.setAttribute('position', A(P, 3)); g.setAttribute('normal', A(N, 3)); g.setAttribute('raiz', A(R, 3)); g.setAttribute('hebra', A(H, 3)); g.setAttribute('color', A(C, 3)); g.setIndex(A(I, 1)); return g;
  }

  // peinado completo. cuello: {y, z} de la base del cuello, para que el pelo largo caiga sobre los hombros
  const CORTOS = ['foto', 'corto', 'degradado', 'copete', 'lado', 'atras', 'rizado', 'rizos', 'crespo'];
  async function peinado(T, K, tipo, color, { largo = 1, cuello, pocos, grosor, lados, orillaFoto, sobra }) {
    const talla = sobra === undefined ? 1 : Math.max(.16, Math.min(1.7, (sobra + 1.2) / 1.7)); // de rapado a melena alta, medido en la foto
    const E = ESTILOS[tipo] || ESTILOS.corto, r = azar(7), [cx, cy, cz] = K.c; if (!E({ r, alto: 1, frente: 0, borde: 0, s: 1, x: 0 })) return null;
    const deFoto = tipo === 'foto' && grosor, capa = (p, w) => { if (!deFoto) return p; const a = suave(K.y10 - 3.2, K.y10 + 2.2, p[1]), baja = suave(cy - 8, cy - 1, p[1]), g = (grosor.lado * .3 * baja + (grosor.alto * .42 - grosor.lado * .3) * a) * w * Math.min(1, talla), n = fuera(p); return [p[0] + n[0] * g, p[1] + n[1] * g, p[2] + n[2] * g]; };
    const punto = (u, w) => { const y = 1 - 1.75 * u, f = w * 6.2832, h = Math.sqrt(Math.max(0, 1 - y * y)), d = [Math.sin(f) * h, y, Math.cos(f) * h], e = 1 / norma(K, [cx + d[0] * K.r[0], cy + d[1] * K.r[1], cz + d[2] * K.r[2]]); return [cx + d[0] * K.r[0] * e, cy + d[1] * K.r[1] * e, cz + d[2] * K.r[2] * e]; };
    const fuera = (p) => uni([(p[0] - cx) / K.r[0] ** 2, (p[1] - cy) / K.r[1] ** 2, (p[2] - cz) / K.r[2] ** 2]);
    const nace = (p, m = 0) => p[1] > K.y10 + linea(Math.atan2(p[0], p[2] - cz) * 57.3) + m;
    const atras = K.mapa ? K.mapa(0, 4.6, -11.4) * 1.05 / 12.29 : 1; // qué tan atrás queda la nuca en esta cabeza
    const bajoNuca = cuello.y, SEG = { foto: 5, calvo: 2, corto: 5, degradado: 5, copete: 6, crespo: 6, rizos: 9, afro: 15 }[tipo] || (['largo', 'ondulado', 'bob'].includes(tipo) ? 14 : 9);
    const curva = (p0) => {
      const n = fuera(p0), a = Math.atan2(p0[0], p0[2] - cz) * 57.3, q = { r, a, s: p0[0] < .25 ? -1 : 1, x: p0[0], alto: deFoto ? suave(K.y10 - 2, K.y10 + 1.4, p0[1]) : suave(K.y10 - .6, K.y10 + 2.6, p0[1]), frente: suave(cz - 1, cz + 8, p0[2]), borde: suave(cz + 5, cz + 8.4, p0[2]), alza: grosor?.alto || 2, talla }, e = E(q), largoBase = tipo === 'calvo' ? 1 : largo;
      const L = e.L * largoBase * (.86 + r() * .28), h = L / SEG, o = [p0.slice()]; let p = p0.slice(), f = r() * 6.28; const lateral = uni(cruz(n, [.1, 1, .2])), otro = cruz(n, lateral);
      for (let j = 1; j <= SEG; j++) {
        const t = j / SEG; let d;
        if (e.hacia) { const m = [e.hacia[0] - p[0] + cx, cy + e.hacia[1] * atras - p[1], cz + e.hacia[2] * atras - p[2]], l = Math.hypot(...m); if (l < .9) { o.push(p.slice()); continue; } d = m.map((v) => v / l); }
        else if (e.pega) { // peinado pegado: avanza sobre la superficie de la cabeza y luego cae
          const cae = suave(e.cae?.[0] ?? .1, e.cae?.[1] ?? .45, t), m = fuera(p), sube = e.up * Math.max(0, 1 - t * 3); d = [0, 1, 2].map((x) => e.dir[x] * (1 - cae * .9) + (x === 1 ? -e.g * cae : 0)); const o = d[0] * m[0] + d[1] * m[1] + d[2] * m[2]; if (p[1] > cy - 5) d = d.map((v, x) => v - m[x] * o * (o > 0 ? .97 : .2)); d = d.map((v, x) => v + m[x] * sube); }
        else d = [n[0] * e.up * (1 - t * .55) + e.dir[0], n[1] * e.up * (1 - t * .55) + e.dir[1] - e.g * t, n[2] * e.up * (1 - t * .55) + e.dir[2]];
        d = uni(d); p = [p[0] + d[0] * h, p[1] + d[1] * h, p[2] + d[2] * h];
        // no atraviesa el cráneo, el cuello ni los hombros
        const k = norma(K, p), min = 1.012 + (e.hacia ? .03 : .02 + .05 * Math.min(1, L / 12)) * (1 - Math.abs(2 * t - 1) * .3) + (e.espesor || 0); if (k < min && p[1] > cy - 9) { const m = min / k; p = [cx + (p[0] - cx) * m, p[1] > cy ? cy + (p[1] - cy) * m : p[1], cz + (p[2] - cz) * m]; }
        // despeja la cara
        if (L > 9 && !e.hacia && p[1] < K.y10 - 1 && p[2] > cz + 2.6) { p[2] += (cz + 2.6 - p[2]) * .5; p[0] += q.s * .25; }
        if (L > 6 && p[1] < cy - 6) { const dx = p[0], dz = p[2] - cuello.z, m = Math.hypot(dx, dz) || 1; if (m < 7.4) { p[0] = dx / m * 7.4; p[2] = cuello.z + dz / m * 7.4; } const tx = p[0] / 21.5, ty = (p[1] - (bajoNuca - 14)) / 16.5, tz = (p[2] - cuello.z - 1) / 12.5, b = Math.hypot(tx, ty, tz); if (b < 1.03) { p[0] *= 1 + (1.03 / b - 1) * .4; p[2] = cuello.z + 1 + (p[2] - cuello.z - 1) * 1.03 / b; if (ty > .7) p[1] = bajoNuca - 14 + (p[1] - bajoNuca + 14) * 1.03 / b; } }
        const c = p.slice();
        if (e.rizo) { const w = f + t * e.vueltas * 6.28 * (L / 6), A = e.rizo * Math.min(1, t * 3); for (let x = 0; x < 3; x++) c[x] += (lateral[x] * Math.cos(w) + otro[x] * Math.sin(w)) * A; }
        if (e.onda) { const w = t * e.vueltas * 6.28 + q.s * 1.2 + p0[2] * .25, A = e.onda * suave(.15, .5, t); c[0] += Math.sin(w) * A * .7; c[2] += Math.cos(w) * A * .7; }
        if (e.corte && c[1] < K.y10 - e.corte - 2) c[1] = K.y10 - e.corte - 2 + r() * .3;
        o.push(c);
      }
      return { p: o, e, q };
    };
    const guias = [], NG = (pocos ? 420 : 700) * ({ corto: 2.2, degradado: 2.4, foto: 2.8, rizos: 1.7, crespo: 2.4, copete: 1.6 }[tipo] || 1); for (let i = 0; i < NG; i++) { if (!(i & 31)) await Tintas.turno(); const p = punto((i + .5) / NG, i * .618034 % 1); if (nace(p, -.3)) guias.push(curva(p)); }
    const NH = { foto: 52000, corto: 34000, degradado: 34000, calvo: 30000, afro: 17000, rizado: 24000, rizos: 30000, crespo: 36000, atras: 24000, lado: 24000, copete: 26000, largo: 15000, ondulado: 15000, bob: 14000 }[tipo] || 13000, H = pocos ? NH * .55 : NH, salida = [], ancho = { foto: .021, corto: .026, degradado: .026, calvo: .017, afro: .05, rizado: .05, rizos: .036, crespo: .03, atras: .036, lado: .036, copete: .034 }[tipo] || .05;
    const mecha = (pts, n, w, raiz = .55, hondo = 1) => { const k = (.72 + r() * .5) * hondo, t = r() < .12 ? 1.25 : 1; salida.push({ p: pts, n, w: w * (.7 + r() * .6), giro: (r() - .5) * .9, raiz, c: color.map((v) => v * k * t) }); };
    const CE = 2, celdas = new Map(), cel = (x, y, z) => x * 4096 + y * 64 + z, en = (v) => Math.floor(v / CE) + 32; for (const c of guias) { const a = c.p[0], [x, y, z] = [en(a[0]), en(a[1] - cy), en(a[2] - cz)]; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const q = cel(x + i, y + j, z + k); (celdas.get(q) || celdas.set(q, []).get(q)).push(c); } }
    const cerca = (p) => celdas.get(cel(en(p[0]), en(p[1] - cy), en(p[2] - cz))) || guias;
    for (let i = 0; i < H; i++) {
      if (!(i & 255)) await Tintas.turno(); const p = punto((i + r()) / H, r()), orilla = p[1] - K.y10 - linea(Math.atan2(p[0], p[2] - cz) * 57.3); if (orilla < -.25 + r() * .55) continue;
      const lado = Math.abs(Math.atan2(p[0], p[2] - cz)) * 57.3, fina = CORTOS.includes(tipo) ? 1 - suave(46, 60, lado) * (1 - suave(0, 3.6, orilla)) : 1; if (r() > .5 + .5 * fina) continue; // degradado de barbería en lados y nuca
      const tupe = lados && lado > 44 ? 1 - (1 - lados(p[1])) * suave(44, 58, lado) : 1; if (tupe < 1 && r() > suave(.5, .92, tupe)) continue; if (orillaFoto && orilla < 4 && !orillaFoto(p)) continue;
      let g = null, m = 1e9; for (const c of cerca(p)) { const a = c.p[0], d = (a[0] - p[0]) ** 2 + (a[1] - p[1]) ** 2 + (a[2] - p[2]) ** 2 + (c.q.s !== (p[0] < .25 ? -1 : 1) && ['largo', 'ondulado', 'bob'].includes(tipo) ? 9 : 0); if (d < m) { m = d; g = c; } } if (!g) continue;
      const a = g.p[0], f = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], j0 = g.e.junta, des = (r() - .5) * .5, corta = (.2 + .8 * fina) * (.16 + .84 * suave(.5, 1, tupe)) * (orilla < 1 ? .55 + .45 * Math.max(0, orilla) : .8 + r() * .25), n = g.p.length - 1, pts = [];
      for (let j = 0; j <= n; j++) { const t = j / n * corta, u = t * n, i0 = Math.min(n - 1, u | 0), w = u - i0, A = g.p[i0], B = g.p[i0 + 1], ab = 1 - j0 * t, e = t * des; pts.push([A[0] + (B[0] - A[0]) * w + f[0] * ab + e * f[2] * .6, A[1] + (B[1] - A[1]) * w + f[1] * ab + e * .5, A[2] + (B[2] - A[2]) * w + f[2] * ab - e * f[0] * .6]); }
      let hondo = 1; if (deFoto) { const w = Math.pow(r(), .6) * fina * suave(.4, 1, tupe); hondo = .4 + .75 * w; const q = capa(p, w), h = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; for (const c of pts) for (let x = 0; x < 3; x++) c[x] += h[x]; }
      const fl = lado < 50 && CORTOS.includes(tipo) ? 1 - suave(-.2, 1.1, orilla) : 0; if (r() < fl * .62) continue; mecha(pts, null, ancho * (.36 + .64 * fina) * (1 - .55 * fl), .42, hondo); // el nacimiento del pelo es fino y disparejo
    }
    const e0 = E({ r, alto: 1, frente: 0, s: 1, x: 0 });
    if (e0.mono) { const c = [cx, cy + 1.5, cz - 13.2]; for (let i = 0; i < 1500; i++) { const ax = uni([r() - .5, r() - .5, (r() - .5) * .6]), b = uni(cruz(ax, [.3, 1, .2])), d = cruz(ax, b), R = 3.3 + r() * .5, f = r() * 6.28, pts = []; for (let j = 0; j < 8; j++) { const w = f + j * .32; pts.push([0, 1, 2].map((x) => c[x] + (b[x] * Math.cos(w) + d[x] * Math.sin(w)) * R * (x === 2 ? .85 : 1))); } const m = pts[4]; mecha(pts, uni([m[0] - c[0], m[1] - c[1], m[2] - c[2]]), .09, .8); } }
    if (e0.cola) { const c = [cx, cy + 4.6 * atras, cz - 11.6 * atras]; for (let i = 0; i < 2600; i++) { const a = r() * 6.28, R = Math.sqrt(r()), pts = [], L = (24 + r() * 6) * largo; let p = [c[0] + Math.cos(a) * R * .9, c[1] + Math.sin(a) * R * .9, c[2]]; for (let j = 0; j <= 12; j++) { pts.push(p.slice()); const t = j / 12, h = L / 12, d = uni([Math.cos(a) * R * .28 * (1 - t), .35 - t * 4, -1.1 + t * 1.9 + Math.sin(a) * R * .1]); p = [p[0] + d[0] * h, p[1] + d[1] * h, Math.min(p[2] + d[2] * h, K.mapa ? c[2] - .5 + (cuello.z - 9 - R - c[2]) * (1 - suave(bajoNuca + 1, cy + 1, p[1])) : p[1] < bajoNuca + 4 ? cuello.z - 10.5 - R : cuello.z - 8)]; } mecha(pts, uni([Math.cos(a) * R, .1, -1 + R * .4]), .085, .9); } }
    await Tintas.turno(); return cintas(T, salida, [cx, cy - 3, cz]);
  }

  // Barba: nace de los triángulos de la cara. Con foto, sale donde la foto tiene barba y con su color.
  function barba(T, P, tri, tipo, color, foto, lados, conCejas) {
    const r = azar(11), salida = [], w = (Math.abs(P[234][0]) + Math.abs(P[454][0])) / 2, y0 = P[152][1], yN = P[2][1], areas = []; let total = 0;
    for (let i = 0; i < tri.length; i += 3) { const [a, b, c] = [P[tri[i]], P[tri[i + 1]], P[tri[i + 2]]], s = (a[1] + b[1] + c[1]) / 3 < yN + (Math.abs(a[0]) > w * .84 ? 4.6 : 1.2) ? Math.hypot(...cruz([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]])) / 2 : 0; total += s; areas.push(total); }
    const n = tipo === 'no' ? 0 : foto ? 24000 : 30000, LS = P[0][1], LI = P[17][1], ml = (P[61][0] - P[291][0]) / 2;
    for (let i = 0; i < n; i++) {
      const q = r() * total; let a = 0, b = areas.length - 1; while (a < b) { const m = (a + b) >> 1; areas[m] < q ? a = m + 1 : b = m; }
      let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const id = [tri[a * 3], tri[a * 3 + 1], tri[a * 3 + 2]], k = [1 - u - v, u, v], p = [0, 1, 2].map((x) => id.reduce((s, j, e) => s + P[j][x] * k[e], 0));
      let fx = Math.abs(p[0] - P[152][0]) / w, fy = (p[1] - y0) / (yN - y0), c = color, densa = 1;
      const boca = ((p[0] - (P[61][0] + P[291][0]) / 2) / (Math.abs(ml) * 1.06)) ** 2 + ((p[1] - (LS + LI) / 2) / ((LS - LI) / 2 * 1.05)) ** 2 < 1; if (boca) continue;
      if (foto) { const f = foto(id, k); if (!f || r() > f.fuerza) continue; c = f.c; densa = f.fuerza; }
      else {
        const jx = (r() - .5) * .1, jy = (r() - .5) * .12; fx += jx; fy += jy; const big = fy > .6 && fy < .97 && fx < .46, perilla = fy < .55 && fx < .4, cerco = fx > .38 && fx < .5 && fy > .3 && fy < .8, lado = fy < .34 + 1.05 * Math.max(0, fx - .36) + (r() - .5) * .07;
        if (!({ bigote: big, candado: big || perilla || cerco, corta: big || lado || perilla, completa: big || lado || perilla, sombra: big || lado || perilla }[tipo])) continue;
      }
      const men = Math.max(0, 1 - fy * 1.7), L = { sombra: .18, bigote: 1, candado: .6 + men * .7, corta: .55 + men * .5, completa: .75 + men * 1.25, foto: .3 + men * .7 }[tipo] * (.7 + r() * .6) * (.5 + densa * .5) * (r() < .12 ? 1.5 : 1), vx = (r() - .5) * .9, vy = (r() - .5) * .5, ri = r() * 6.28, rk = foto ? .09 + r() * .13 : .1;
      const o = uni([p[0] * .9, (p[1] - y0 - 6) * .25, p[2] - P[234][2]]), s = Math.sign(p[0]) || 1, enBig = fy > .6 && fx < .5, pts = [p]; let z = p;
      for (let j = 1; j <= 4; j++) { const t = j / 4, d = uni([o[0] * .55 * (1 - t) + (enBig ? s * .7 : 0) + vx + Math.cos(ri + t * 5) * rk, o[1] * .3 - .55 - t * .5 + vy, o[2] * .6 * (1 - t * .6) + Math.sin(ri + t * 5) * rk]); z = [z[0] + d[0] * L / 4, z[1] + d[1] * L / 4, z[2] + d[2] * L / 4]; pts.push(z); }
      const g = .75 + r() * .6; salida.push({ p: pts, n: o, w: (foto ? .0095 : .0075) + r() * .006, giro: (r() - .5), raiz: .8, c: c.map((x) => x * g) });
    }
    // con foto, la barba sigue por la mandíbula hasta la patilla
    for (const { p, f, c } of lados || []) for (let i = 0; i < 10; i++) {
      const q = p.map((v, x) => v + (r() - .5) * (x === 1 ? .5 : .42)), o = uni([q[0], (q[1] - y0 - 6) * .25, q[2] - P[234][2] + 3]), baja = suave(.75, .2, Math.abs(q[0]) / w) * suave(y0 + 1.6, y0 - .2, q[1]), L = (.28 + .4 * f + .45 * baja) * (.45 + r() * .95) * suave(0, .5, f), vx = (r() - .5) * .8, ri = r() * 6.28; if (r() > f * suave(.05, .4, f)) continue;
      const pts = [q]; let z = q; for (let j = 1; j <= 3; j++) { const t = j / 3, d = uni([o[0] * .4 * (1 - t) + vx * .6 + Math.cos(ri + t * 4) * .1, -.75, o[2] * .4 * (1 - t) + .15 + .35 * baja + Math.sin(ri + t * 4) * .1]); z = z.map((v, x) => v + d[x] * L / 3); pts.push(z); }
      const g = .75 + r() * .6; salida.push({ p: pts, n: o, w: (.011 + r() * .007) * (.45 + .55 * suave(.1, .7, f)), giro: r() - .5, raiz: .8, c: c.map((x) => x * g) });
    }
    // cejas de los modelos: filas de pelitos entre el borde de arriba y el de abajo de la ceja
    if (conCejas) for (const [ab, ar] of [[[55, 65, 52, 53, 46], [107, 66, 105, 63, 70]], [[285, 295, 282, 283, 276], [336, 296, 334, 293, 300]]]) for (let i = 0; i < 420; i++) {
      const u = r() * .97, v = r(), k = Math.min(3, u * 4 | 0), t = u * 4 - k, en = (L) => P[L[k]].map((q, x) => q + (P[L[k + 1]][x] - q) * t), A = en(ab), B = en(ar), s = Math.sign(A[0]), borde = Math.abs(v - .5) * 2, punta = suave(.62, 1, u); if (r() < borde * borde * .85 || borde > 1 - punta * .6 || r() < .55 * suave(.12, 0, u)) continue;
      const g = -.3 + .86 * v - .16 * suave(.3, 0, u), p = A.map((q, x) => q + (B[x] - q) * g), o = uni([p[0] * .5, .25, 4]), L = (.36 + r() * .3) * (1 - .35 * punta), sube = (.95 - 1.15 * suave(0, .55, u)) * (1 - v * .9) - v * .28 * u, pts = [p]; let z = p;
      for (let j = 1; j <= 3; j++) { const d = uni([s * (.25 + suave(0, .3, u)), sube - j * .1 + (r() - .5) * .2, -.1 - .55 * u]); z = z.map((q, x) => q + d[x] * L / 3 + o[x] * .018); pts.push(z); }
      const h = .65 + r() * .5; salida.push({ p: pts.map((q) => q.map((w, x) => w + o[x] * .05)), n: o, w: .0045 + r() * .004, giro: (r() - .5) * .6, raiz: .9, c: color.map((x) => x * h + .003) });
    }
    return salida.length ? cintas(T, salida, [0, y0 + 6, P[234][2]]) : null;
  }
  return { craneo, norma, linea, rodear, peinado, barba, ESTILOS };
})();
