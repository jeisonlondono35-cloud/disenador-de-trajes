// CABEZA 3D: ajusta la cabeza de Google GNM (cráneo, orejas, mandíbula y cuello) a los puntos de una foto de frente y hasta cuatro de los lados (tres cuartos y perfil).
const Cabeza3D = (() => {
  const LEJOS = 45, TOPE = .5, TOPE_LINEA = .35; let Z; const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const bytes = (s) => { const b = atob(s), n = b.length, r = new Uint8Array(n); for (let i = 0; i < n; i++) r[i] = b.charCodeAt(i); return r; };
  function abrir() {
    if (Z) return Z; const C = window.CABEZA3D, v = new Uint16Array(bytes(C.v).buffer), [a, b] = C.caja, V = new Float32Array(C.n * 3); for (let i = 0; i < V.length; i++) V[i] = a[i % 3] + v[i] / 65535 * (b[i % 3] - a[i % 3]);
    const B = new Int8Array(bytes(C.b).buffer), t = new Uint16Array(bytes(C.t).buffer), zona = bytes(C.zona), P = C.puntos.map((p) => { // unos puntos del párpado de abajo caen en el fondo del ojo: se llevan al borde de la piel
      const q = [0, 1, 2].map((c) => V[p[0] * 3 + c] * (1 - p[3] - p[4]) + V[p[1] * 3 + c] * p[3] + V[p[2] * 3 + c] * p[4]); if (q[2] > 2 || Math.abs(q[0]) > 5.5) return p; let m = 1e9, v = 0; for (let i = 0; i < C.n; i++) if (!zona[i] && V[i * 3 + 2] > 8) { const d = (V[i * 3] - q[0]) ** 2 + (V[i * 3 + 1] - q[1]) ** 2; if (d < m) { m = d; v = i; } } return [v, v, v, 0, 0]; }), pun = (X, o, f = 1) => P.map(([i, j, k, s, u]) => [0, 1, 2].map((q) => (X[o + i * 3 + q] * (1 - s - u) + X[o + j * 3 + q] * s + X[o + k * 3 + q] * u) * f));
    const N = normales(V, t);
    return Z = { n: C.n, k: C.k, V, B, e: C.e, t, zona, S: pun(V, 0), R: C.e.map((e, i) => pun(B, i * C.n * 3, e)), N: pun(N, 0) };
  }
  function normales(V, t) { const N = new Float32Array(V.length); for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [t[i] * 3, t[i + 1] * 3, t[i + 2] * 3], ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const p of [a, b, c]) for (let q = 0; q < 3; q++) N[p + q] += n[q]; } for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } return N; }
  const matriz = (f) => { const o = f([0, 0, 0]); return { o, c: [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((v) => f(v).map((x, i) => x - o[i])) }; };
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], uni = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  function resolver(A, b) { const n = b.length; for (let i = 0; i < n; i++) { let p = i; for (let j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let j = i + 1; j < n; j++) { const f = A[j][i] / A[i][i]; if (!f) continue; for (let k = i; k < n; k++) A[j][k] -= f * A[i][k]; b[j] -= f * b[i]; } } for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) b[i] -= A[i][k] * b[k]; b[i] /= A[i][i]; } return b; }

  // Línea de perfil del modelo vista con cierto giro: por cada altura, el punto que más sale hacia adelante.
  function lineaModelo(X, zona, pu, giro, sg) {
    const c = Math.cos(giro), s = Math.sin(giro), y0 = pu[152][1] - .8, y1 = pu[10][1] + 1.5, p = .3, n = Math.ceil((y1 - y0) / p), L = Array(n).fill(null);
    for (let i = 0; i < X.length; i += 3) { if (zona[i / 3] || X[i + 1] < y0 || X[i + 1] >= y1) continue; const h = sg * X[i] * c + X[i + 2] * s, b = (X[i + 1] - y0) / p | 0; if (!L[b] || h > L[b][0]) L[b] = [h, X[i + 1], i / 3]; }
    const q = L.filter(Boolean); return q.filter((a, i) => { const u = q[i - 1], v = q[i + 1]; if (!u || !v) return 1; const t = (a[1] - u[1]) / ((v[1] - u[1]) || 1); return a[0] > u[0] + (v[0] - u[0]) * t - .12; }); // sin los que quedaron hundidos por falta de puntos en esa altura
  }
  const cerca = (L, q) => { let m = 1e9, r = null; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l)), x = a[0] + dx * t, y = a[1] + dy * t, d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < m) { m = d; const k = Math.sqrt(l); r = { p: [x, y], n: [dy / k, -dx / k], i: t < .5 ? a[2] : b[2] }; } } r.d = Math.sqrt(m); return r; };
  // Posibles puntas de nariz en la línea de la foto: lo que más sobresale en la parte media.
  function narices(Q0) {
    const Q = Q0.slice().sort((a, b) => b[1] - a[1]), n = Q.length, H = Q[0][1] - Q[n - 1][1], alto = (y) => Q.reduce((m, q) => Math.abs(q[1] - y) < Math.abs(m[1] - y) ? q : m), s = Q.map((q) => { const y = q[1]; if (y > Q[0][1] - H * .2 || y < Q[n - 1][1] + H * .1) return -1e9; const a = alto(y + H * .15), b = alto(y - H * .1); return q[0] - a[0] - (b[0] - a[0]) * (y - a[1]) / ((b[1] - a[1]) || 1); });
    return Q.map((q, i) => [q, s[i]]).filter(([q, v]) => v > 0 && !Q.some((p, j) => Math.abs(p[1] - q[1]) < H * .08 && s[j] > v)).sort((a, b) => b[1] - a[1]).slice(0, 3).map((v) => v[0]);
  }
  // Acomoda la línea de perfil de la foto sobre la del modelo. El tamaño y la altura salen de dónde suben y bajan las curvas
  // (frente, puente, nariz, boca), no de cuánto sobresalen: eso es justo lo que falta medir.
  function calzarLinea(L, C, ini, peso, yn) {
    const PA = .25, tabla = (Q) => { const q = Q.slice().sort((a, b) => a[1] - b[1]); return (y) => { if (y < q[0][1] || y > q[q.length - 1][1]) return NaN; let a = 0, b = q.length - 1; while (b - a > 1) { const m = a + b >> 1; q[m][1] <= y ? a = m : b = m; } return q[a][0] + (q[b][0] - q[a][0]) * (y - q[a][1]) / ((q[b][1] - q[a][1]) || 1); }; };
    const hL = tabla(L), yL = L.map((q) => q[1]), y0 = Math.min(...yL) + .4, y1 = Math.max(...yL) - .4, ys = []; for (let y = y0; y <= y1; y += PA) ys.push(y); const vL = ys.map(hL), w = ys.map(peso), sL = ys.map((y) => (hL(y + .35) - hL(y - .35)) / .7), tL = L.reduce((m, q) => Math.abs(q[1] - yn) < 1 && q[0] > m[0] ? q : m, [-1e9, yn]), puntas = ini ? [ini.tC] : narices(C), yC = C.map((q) => q[1]), e0 = (y1 - y0) / (Math.max(...yC) - Math.min(...yC));
    const giros = ini ? [-.03, 0, .03].map((v) => ini.g + v) : [-.24, -.16, -.08, 0, .08, .16, .24], tam = ini ? [-.04, -.02, 0, .02, .04].map((v) => ini.e * (1 + v)) : Array.from({ length: 17 }, (_, i) => e0 * (.66 + i * .05)), sube = ini ? [-.2, -.1, 0, .1, .2] : [-.75, -.5, -.25, 0, .25, .5, .75]; let mejor = null;
    for (const tC of puntas) for (const g of giros) {
      const c = Math.cos(g), s = Math.sin(g), R = C.map(([x, y]) => [(x - tC[0]) * c - (y - tC[1]) * s, (x - tC[0]) * s + (y - tC[1]) * c]), hC = tabla(R);
      for (const e of tam) { const p = .35 / e; for (const u0 of sube) { const u = (ini ? ini.u : 0) + u0; let W = 0, T = 0, a = 0, b = 0, aa = 0, bb = 0, ab = 0; const V = [];
        for (let i = 0; i < ys.length; i++) { T += w[i]; const y = (ys[i] - tL[1] - u) / e, A = hC(y + p), B = hC(y - p), z = (A - B) / p / 2; if (!(Math.abs(z) < 99) || !(Math.abs(sL[i]) < 99)) continue; const m = Math.max(-2.5, Math.min(2.5, z)), n = Math.max(-2.5, Math.min(2.5, sL[i])); W += w[i]; a += w[i] * m; b += w[i] * n; aa += w[i] * m * m; bb += w[i] * n * n; ab += w[i] * m * n; V.push([vL[i] - hC(y) * e, w[i]]); }
        if (W < T * .6) continue; const co = (ab - a * b / W) / Math.sqrt((aa - a * a / W) * (bb - b * b / W) + 1e-9); V.sort((x, y) => x[0] - y[0]); let q = 0, x = 0; for (const v of V) { q += v[1]; if (q >= W / 2) { x = v[0]; break; } } const er = V.reduce((s, v) => s + v[1] * Math.min(1.5, Math.abs(v[0] - x)), 0) / W, no = co * (.7 + .3 * W / T) - er * .35 - Math.abs(g) * .25;
        if (!mejor || no > mejor.no) mejor = { no, co, tC, g, e, u, x, error: er + (1 - co) * .6 }; } }
    }
    if (!mejor) return null; const { g, e, u, x, tC } = mejor, a = e * Math.cos(g), b = e * Math.sin(g), f = { ...mejor, a, b, x: x - a * tC[0] + b * tC[1], y: tL[1] + u - b * tC[0] - a * tC[1] }; f.lleva = (c) => [f.a * c[0] - f.b * c[1] + f.x, f.b * c[0] + f.a * c[1] + f.y]; return f;
  }
  // En una foto de lado el detector acierta ojos, cejas, nariz y boca; el contorno de la cara lo adivina y no se usa.
  const FIRMES = new Float32Array(468).fill(.15); for (const i of [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]) FIRMES[i] = 0;
  for (const i of [1, 2, 4, 5, 6, 168, 195, 197, 98, 327, 48, 278, 19, 94, 115, 344, 220, 440, 45, 275, 61, 291, 0, 17, 13, 14, 37, 267, 84, 314, 39, 269, 181, 405, 33, 133, 362, 263, 159, 145, 386, 374, 160, 158, 385, 387, 144, 153, 380, 373, 70, 63, 105, 66, 107, 336, 296, 334, 293, 300, 9, 8]) FIRMES[i] = 1;
  // Giro, tamaño y lugar de la cabeza en una foto de lado usando solo lo que se ve en ella (la profundidad que estima el detector no es de fiar).
  function posarVista(a, S, N, f) {
    const { c } = matriz(f), e = Math.hypot(...c[0]); let R = [0, 1, 2].map((r) => c[r].map((v) => v / e)), s = 1 / e, t; const n = a.length, med = (g) => a.reduce((z, _, i) => z + g(i), 0) / n;
    const rot = (w, M) => { const l = Math.hypot(...w) || 1e-9, [x, y, z] = w.map((v) => v / l), C = Math.cos(l), D = Math.sin(l), k = 1 - C, Q = [[C + x * x * k, x * y * k - z * D, x * z * k + y * D], [y * x * k + z * D, C + y * y * k, y * z * k - x * D], [z * x * k - y * D, z * y * k + x * D, C + z * z * k]]; return Q.map((q) => [0, 1, 2].map((j) => q[0] * M[0][j] + q[1] * M[1][j] + q[2] * M[2][j])); };
    t = [0, 1, 2].map((q) => med((i) => a[i][q]) - s * med((i) => punto(R[q], S[i])));
    for (let it = 0; it < 15; it++) {
      const G = Array.from({ length: 6 }, () => new Float64Array(6)), b = new Float64Array(6);
      for (let i = 0; i < n; i++) { const w0 = FIRMES[i] * suave(.1, .4, punto(R[2], N[i])); if (!w0) continue; const q = R.map((r) => punto(r, S[i]) * s), dx = a[i][0] - q[0] - t[0], dy = a[i][1] - q[1] - t[1], w = w0 / (1 + (dx * dx + dy * dy) / (s * s * .25)); for (const [J, d] of [[[0, q[2], -q[1], q[0], 1, 0], dx], [[-q[2], 0, q[0], q[1], 0, 1], dy]]) for (let j = 0; j < 6; j++) { b[j] += w * J[j] * d; for (let l = 0; l < 6; l++) G[j][l] += w * J[j] * J[l]; } }
      for (let j = 0; j < 6; j++) G[j][j] *= 1.0001; const x = resolver(G, b); R = rot([x[0], x[1], x[2]], R); s *= Math.exp(Math.max(-.2, Math.min(.2, x[3]))); t[0] += x[4]; t[1] += x[5];
    }
    t[2] = med((i) => a[i][2]) - s * med((i) => punto(R[2], S[i]));
    return (p) => { const q = p.map((v, j) => (v - t[j]) / s); return [0, 1, 2].map((j) => R[0][j] * q[0] + R[1][j] * q[1] + R[2][j] * q[2]); };
  }

  // vistas: la primera es la de frente; cada una { cara } con 468 puntos [x, y, z] en fotos de 640, o { linea, sg } si es perfil completo. ref: cara del cuerpo. cuello: {y, z, r} del cuerpo.
  async function ajustar(T, todas, ref, ancho, cuello, barba = false, rigor = 3) {
    const vistas = todas.filter((v) => v.cara).map((v) => v.cara), PF = todas.filter((v) => !v.cara && v.linea?.length > 20).map((v) => ({ sg: v.sg, C: v.linea.map(([x, y]) => [v.sg * (x - 320), 320 - y]) }));
    // Una foto de cerca agranda la nariz y angosta mandíbula y orejas. Se deshace según la distancia a la cámara (cm): selfie de frente, foto de lado.
    const lente = vistas.map((v, i) => { const an = Math.hypot(...[0, 1, 2].map((q) => v[234][q] - v[454][q])), z0 = -(v[234][2] + v[454][2]) / 2 * .5 - v[1][2] * .5; return { D: an / 14.5 * (i ? 70 : LEJOS), z0 }; });
    const M = abrir(), { n, k, V, B, e, R, S: S0 } = M, A = vistas.map((v, i) => v.map(([x, y, z]) => { const s = 1 - (-z - lente[i].z0) / lente[i].D; return [(x - 320) * s, (320 - y) * s, -z]; })), m = S0.length; let be = new Float64Array(k), S = S0, F, E;
    const poner = (a, v) => { const f = Rostro.alinear(a, S); return v ? posarVista(a, S, M.N, f) : f; };
    const cuerpo = () => { const X = V.slice(); for (let j = 0; j < k; j++) { const f = be[j] * e[j], o = j * n * 3; if (f) for (let i = 0; i < X.length; i++) X[i] += f * B[o + i]; } return X; };
    // con barba, la línea de la boca para abajo es pelo y no mentón: casi no cuenta
    const peso = (y) => barba ? .04 + .96 * suave(S[2][1] - .6, S[2][1] + .3, y) : 1, eje = (P) => { const c = Math.cos(P.giro), s = Math.sin(P.giro) * P.sg; return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
    const mirar = (X) => { for (const P of PF) { if (!P.f) { let m = null; for (const g of [90, 80, 70]) { const L = lineaModelo(X, M.zona, S, g / 57.3, P.sg), f = calzarLinea(L, P.C, null, peso, S[1][1]) || { a: 1, b: 0, x: 0, y: 0, error: 9, lleva: (c) => c }; f.error += (90 - g) * .006; if (!m || f.error < m.f.error) m = { f, giro: g / 57.3 }; } Object.assign(P, m); } P.L = lineaModelo(X, M.zona, S, P.giro, P.sg); P.f = calzarLinea(P.L, P.C, P.f, peso, S[1][1]) || P.f; P.E = eje(P); } };
    for (let it = 0; it < (PF.length ? 9 : 6); it++) {
      F = A.map(poner); E = F.map((f) => matriz(f).c.map(uni));
      await Tintas.turno(); const G = Array.from({ length: k }, () => new Float64Array(k)), b = new Float64Array(k), J = new Float64Array(k);
      A.forEach((a, v) => { for (let i = 0; i < m; i++) { const q = F[v](a[i]), d = [q[0] - S0[i][0], q[1] - S0[i][1], q[2] - S0[i][2]], ve = suave(.02, .3, punto(M.N[i], E[v][2])); if (ve < .02) continue; for (let x = 0; x < 3; x++) { const w = (x < 2 ? 1 : v ? 0 : .05) * ve * (v ? FIRMES[i] * 1.5 : 1), u = E[v][x], r = punto(d, u); for (let j = 0; j < k; j++) J[j] = punto(R[j][i], u); for (let j = 0; j < k; j++) { const t = J[j] * w; b[j] += t * r; const g = G[j]; for (let l = 0; l <= j; l++) g[l] += t * J[l]; } } } });
      if (PF.length && it > 2) { mirar(cuerpo()); for (const P of PF) for (const c of P.C) { // la línea de perfil manda en la profundidad de frente, nariz y mentón
        const q = P.f.lleva(c), r = cerca(P.L, q), w = 5 * peso(r.p[1]) / (1 + (r.d / .5) ** 2); if (r.d > 1.6 || w < .02) continue; const u = [P.E[0][0] * P.sg * r.n[0], r.n[1], P.E[0][2] * P.sg * r.n[0]]; let a = (q[0] - r.p[0]) * r.n[0] + (q[1] - r.p[1]) * r.n[1];
        for (let j = 0; j < k; j++) { const o = (j * n + r.i) * 3; J[j] = e[j] * (B[o] * u[0] + B[o + 1] * u[1] + B[o + 2] * u[2]); a += be[j] * J[j]; } for (let j = 0; j < k; j++) { const t = J[j] * w; b[j] += t * a; const g = G[j]; for (let l = 0; l <= j; l++) g[l] += t * J[l]; } } }
      for (let j = 0; j < k; j++) { for (let l = 0; l < j; l++) G[l][j] = G[j][l]; G[j][j] += rigor; } be = resolver(G, b);
      S = S0.map((p, i) => { const q = p.slice(); for (let j = 0; j < k; j++) for (let x = 0; x < 3; x++) q[x] += be[j] * R[j][i][x]; return q; });
    }
    F = A.map(poner); E = F.map((f) => matriz(f).c.map(uni));
    const X = cuerpo(); if (PF.length) mirar(X);
    // una foto de otra persona, con gesto o mal leída no debe torcer la cabeza: se deja por fuera y se ajusta sin ella
    const falla = []; for (let v = 1; v < A.length; v++) { let s = 0, w = 0; for (let i = 0; i < m; i++) { const ve = FIRMES[i] * suave(.15, .4, punto(M.N[i], E[v][2])); if (!ve) continue; const q = F[v](A[v][i]), d = q.map((x, j) => x - S[i][j]); s += ve * (punto(d, E[v][0]) ** 2 + punto(d, E[v][1]) ** 2); w += ve; } falla.push(Math.sqrt(s / w)); }
    const conCara = todas.filter((v) => v.cara), conLinea = todas.filter((v) => !v.cara && v.linea?.length > 20), malas = [...conCara.filter((_, i) => i && falla[i - 1] > TOPE), ...conLinea.filter((_, i) => PF[i].f.error > TOPE_LINEA)];
    if (malas.length) { const G = await ajustar(T, todas.filter((v) => !malas.includes(v)), ref, ancho, cuello, barba, rigor); G.malas.push(...malas); return G; }
    // lo que falta para calzar exacto con la foto de frente, solo en el plano de la foto
    const res = S.map((s, i) => { const q = F[0](A[0][i]), d = [q[0] - s[0], q[1] - s[1], q[2] - s[2]], a = punto(d, E[0][0]), b = punto(d, E[0][1]); const ve = suave(-.25, .45, punto(M.N[i], E[0][2])); return [0, 1, 2].map((x) => (E[0][0][x] * a + E[0][1][x] * b) * ve); }); // de canto manda la forma del modelo, para no arrugar la mejilla
    // lo que las fotos de los lados dicen de la profundidad, que de frente no se ve
    if (A.length > 1 || PF.length) {
      const z = E[0][2], hondo = S.map((s, i) => { let a = 0, b = .5; const pon = (u, r, w) => { const c = punto(u, z); a += w * c * (r - punto(u, res[i])); b += w * c * c; }; for (let v = 1; v < A.length; v++) { const ve = .5 * FIRMES[i] * suave(.2, .6, punto(M.N[i], E[v][2])); if (!ve) continue; const q = F[v](A[v][i]), d = q.map((x, j) => x - s[j]); pon(E[v][0], punto(d, E[v][0]), ve); pon(E[v][1], punto(d, E[v][1]), ve); }
        if (Math.abs(s[0]) < 1) for (const P of PF) { const h = [P.sg * punto(P.E[0], s), s[1]]; let m = 1e9, g = null; for (const c of P.C) { const q = P.f.lleva(c), d = Math.hypot(q[0] - h[0], (q[1] - h[1]) * 2); if (d < m) { m = d; g = q; } } if (m < 1.2) pon(P.E[0].map((x) => x * P.sg), g[0] - h[0], 2.5 * peso(s[1]) * (1 - Math.abs(s[0]))); } return [a, b]; });
      S.forEach((s, i) => { let a = 0, w = 0; S.forEach((t, j) => { const g = Math.exp(-((s[0] - t[0]) ** 2 + (s[1] - t[1]) ** 2 + (s[2] - t[2]) ** 2) / .3); a += g * hondo[j][0]; w += g * hondo[j][1]; }); a = Math.max(-1.2, Math.min(1.2, a / w)); w = 1; for (let x = 0; x < 3; x++) res[i][x] += z[x] * a / w; });
    }
    for (let i = 0; i < X.length; i += 3) { if (!(i % 384)) await Tintas.turno(); if (X[i + 2] < 1.5 || M.zona[i / 3] === 1) continue; let w = 0, d = [0, 0, 0], mi = 1e9; const c = []; for (let j = 0; j < m; j++) { const r = (S[j][0] - X[i]) ** 2 + (S[j][1] - X[i + 1]) ** 2 + (S[j][2] - X[i + 2]) ** 2; c.push(r); if (r < mi) mi = r; } if (mi > 40) continue; for (let j = 0; j < m; j++) { const g = Math.exp((mi - c[j]) / .9); if (g < 1e-4) continue; w += g; for (let x = 0; x < 3; x++) d[x] += res[j][x] * g; } const f = Math.exp(-mi / 8) / w; for (let x = 0; x < 3; x++) X[i + x] += d[x] * f; }
    S = S.map((s, i) => s.map((v, x) => v + res[i][x]));
    for (let v = 1; v < A.length; v++) { F[v] = posarVista(A[v], S, M.N, F[v]); E[v] = matriz(F[v]).c.map(uni); }
    if (PF.length) mirar(X); for (const P of PF) { F.push(([x, y, z]) => { const [h, v] = P.f.lleva([P.sg * x, y]), s = Math.hypot(P.f.a, P.f.b) * z; return [0, 1, 2].map((q) => P.E[0][q] * P.sg * h + P.E[1][q] * v + P.E[2][q] * s); }); E.push(P.E); lente.push({ D: 1e6, z0: 0 }); }
    // al marco del cuerpo
    const al = Rostro.alinear(S, ref.p.map((p) => p.slice(0, 3))), a4 = (f) => { const { o, c } = matriz(f); return new T.Matrix4().set(c[0][0], c[1][0], c[2][0], o[0], c[0][1], c[1][1], c[2][1], o[1], c[0][2], c[1][2], c[2][2], o[2], 0, 0, 0, 1); }, ej = ref.p[152], ES = 1, MW = new T.Matrix4().set(ancho * ES, 0, 0, 0, 0, ES, 0, ej[1] * (1 - ES), 0, 0, ES, cuello.z * (1 - ES), 0, 0, 0, 1).multiply(a4(al)), v = new T.Vector3();
    const P = new Float32Array(X.length); for (let i = 0; i < X.length; i += 3) v.set(X[i], X[i + 1], X[i + 2]).applyMatrix4(MW).toArray(P, i);
    const puntos = S.map((s) => v.set(...s).applyMatrix4(MW).toArray()), uv = new T.Matrix4().set(1 / 640, 0, 0, .5, 0, 1 / 640, 0, .5, 0, 0, 1, 0, 0, 0, 0, 1), pro = F.map((f, i) => { const { D, z0 } = lente[i]; return new T.Matrix4().multiplyMatrices(uv, new T.Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -1 / D, 1 + z0 / D)).multiply(new T.Matrix4().multiplyMatrices(MW, a4(f)).invert()); }), dir = E.map((x) => v.set(...x[2]).transformDirection(MW).toArray());
    // el cuello se ensancha hasta el del cuerpo y baja dentro de la camisa
    const or = []; for (let i = 0; i < n; i++) if (M.zona[i] === 1 && P[i * 3] > 0) or.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); const lim = (q) => { const s = or.map((p) => p[q]); return [Math.min(...s), Math.max(...s)]; }, oreja = { x: lim(0), y: lim(1), z: lim(2) };
    const men = puntos[152][1], base = cuello.y + 1, banda = []; let y0 = 1e9; for (let i = 0; i < P.length; i += 3) if (!M.zona[i / 3]) { y0 = Math.min(y0, P[i + 1]); if (Math.abs(P[i + 1] - base) < 1.2 && Math.abs(P[i]) < 7.5) banda.push([P[i], P[i + 2]]); }
    const zs = banda.map((p) => p[1]), za = Math.min(...zs), zb = Math.max(...zs), rx = Math.max(...banda.map((p) => Math.abs(p[0]))), sx = cuello.r / rx, sz = 2 * cuello.rz / (zb - za), zm = (za + zb) / 2;
    for (let i = 0; i < P.length; i += 3) {
      if (M.zona[i / 3] === 3) continue; const y = P[i + 1], tope = men + .3 + (oreja.y[0] + 1 - men) * suave(zm + 3, zm - 3, P[i + 2]), t = y < tope ? 1 - suave(base, tope, y) : 0; if (!t) continue;
      P[i] *= 1 + (sx - 1) * t; P[i + 2] += (cuello.z + (P[i + 2] - zm) * sz - P[i + 2]) * t;
      if (y >= base && y < men) { const dx = P[i] / cuello.r, dz = (P[i + 2] - cuello.z) / cuello.rz, h = Math.hypot(dx, dz), q = 1.03 + (y - base) * .12; if (h > q && P[i + 2] < 8) { P[i] *= q / h; P[i + 2] = cuello.z + (P[i + 2] - cuello.z) * q / h; } }
      if (y < base) { const dx = P[i] / cuello.r, dz = (P[i + 2] - cuello.z) / cuello.rz, h = Math.hypot(dx, dz); if (h > 1.02) { P[i] /= h / 1.02; P[i + 2] = cuello.z + (P[i + 2] - cuello.z) / h * 1.02; } { const a = 1 - .34 * suave(-.4, 2.4, (base - y) / Math.max(.1, base - y0) * 6); P[i] *= a; P[i + 2] = cuello.z + (P[i + 2] - cuello.z) * a; } P[i + 1] = base - (base - y) / Math.max(.1, base - y0) * 6; }
    }
    // medidas del cráneo, para que el pelo nazca donde toca
    const cr = { x: 0, a: 1e9, b: -1e9, y: -1e9 }; for (let i = 0; i < P.length; i += 3) if (!M.zona[i / 3] && P[i + 1] > oreja.y[1]) { cr.x = Math.max(cr.x, Math.abs(P[i])); cr.a = Math.min(cr.a, P[i + 2]); cr.b = Math.max(cr.b, P[i + 2]); cr.y = Math.max(cr.y, P[i + 1]); }
    return { P, be, orden: [...conCara, ...conLinea], malas: [], lineas: PF.map((p) => ({ L: p.L, C: p.C.map(p.f.lleva), giro: p.giro * 57.3 })), calce: [...falla, ...PF.map((p) => p.f.error)],  t: M.t, zona: M.zona, puntos, pro, dir, oreja, craneo: cr };
  }
  // sombra natural en pliegues (orejas, ojos, nariz)
  function sombra(P, N, t) {
    const n = P.length / 3, ve = Array.from({ length: n }, () => new Set()); for (let i = 0; i < t.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { ve[t[i + a]].add(t[i + b]); ve[t[i + b]].add(t[i + a]); }
    let Q = P.slice(); const s = new Float32Array(n); for (let k = 1; k <= 8; k++) { const R = Q.slice(); for (let i = 0; i < n; i++) { const v = ve[i]; if (!v.size) continue; for (let x = 0; x < 3; x++) { let a = 0; for (const j of v) a += Q[j * 3 + x]; R[i * 3 + x] = a / v.size; } } Q = R; if (k === 3 || k === 8) for (let i = 0; i < n; i++) s[i] = Math.max(s[i], (Q[i * 3] - P[i * 3]) * N[i * 3] + (Q[i * 3 + 1] - P[i * 3 + 1]) * N[i * 3 + 1] + (Q[i * 3 + 2] - P[i * 3 + 2]) * N[i * 3 + 2]); }
    const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const o = Math.min(.55, Math.max(0, s[i] - .02) * 2.4); c[i * 3] = 1 - o * .85; c[i * 3 + 1] = 1 - o; c[i * 3 + 2] = 1 - o * 1.05; } return c;
  }
  // distancia del centro a la piel en cada dirección: el pelo nace sobre la cabeza real
  function mapa(K, A) {
    const W = 72, H = 36, M = new Float32Array(W * H), pe = new Float32Array(W * H), [cx, cy, cz] = K.c;
    for (let i = 0; i < A.zona.length; i++) { if (A.zona[i]) continue; const x = A.P[i * 3] - cx, y = A.P[i * 3 + 1] - cy, z = A.P[i * 3 + 2] - cz, r = Math.hypot(x, y, z), te = Math.acos(y / r) / Math.PI * (H - 1), f = (Math.atan2(x, z) / (2 * Math.PI) + 1) % 1 * W, an = 1 / Math.max(.12, Math.sin(te / (H - 1) * Math.PI)); for (let b = Math.max(0, Math.floor(te - 2)); b <= Math.min(H - 1, te + 2); b++) for (let a = Math.floor(f - 2 * an); a <= f + 2 * an; a++) { const w = Math.exp(-((b - te) ** 2 + ((a - f) / an) ** 2) * 1.6), q = b * W + (a % W + W) % W; M[q] += r * w; pe[q] += w; } }
    for (let q = 0; q < M.length; q++) M[q] = pe[q] > 1e-3 ? M[q] / pe[q] : 0; for (let v = 0; v < 12; v++) for (let q = 0; q < M.length; q++) if (!M[q]) { let s = 0, c = 0; for (const d of [-1, 1, -W, W]) { const p = M[q + d]; if (p) { s += p; c++; } } if (c) M[q] = s / c; }
    return (x, y, z) => { const r = Math.hypot(x, y, z) || 1, te = Math.acos(Math.max(-1, Math.min(1, y / r))) / Math.PI * (H - 1), f = (Math.atan2(x, z) / (2 * Math.PI) + 1) % 1 * W, b = Math.min(H - 2, te | 0), a = f | 0, u = f - a, t = te - b, g = (i, j) => M[j * W + i % W]; return (g(a, b) * (1 - u) + g(a + 1, b) * u) * (1 - t) + (g(a, b + 1) * (1 - u) + g(a + 1, b + 1) * u) * t; };
  }
  return { ajustar, sombra, mapa, normales };
})();
