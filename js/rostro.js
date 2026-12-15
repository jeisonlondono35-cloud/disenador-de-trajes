// ROSTRO: encuentra 468 puntos de la cara en una foto y con ellos modela la cabeza 3D.
// El análisis ocurre en el navegador; la foto no se envía a ningún servidor.
const Rostro = (() => {
  const LIB = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/';
  const OVALO = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
  const MEJILLAS = [50, 280, 205, 425, 101, 330, 151];
  let red;

  const conLimite = (p, ms) => Promise.race([p, new Promise((_, mal) => setTimeout(() => mal(new Error('tiempo agotado')), ms))]);
  async function detectar(canvas) {
    red ||= new Promise((ok, mal) => {
      const s = document.createElement('script'); s.src = LIB + 'face_mesh.js'; s.onerror = mal;
      s.onload = () => { const f = new FaceMesh({ locateFile: (n) => LIB + n }); f.setOptions({ staticImageMode: true, maxNumFaces: 1, refineLandmarks: false, minDetectionConfidence: .4 }); ok(f); };
      document.head.append(s);
    });
    try {
      const f = await red;
      return await conLimite(new Promise((ok, mal) => { f.onResults((r) => ok(r.multiFaceLandmarks?.[0] || null)); f.send({ image: canvas }).catch(mal); }), 45000);
    } catch (e) { red = null; throw e; }
  }

  const aHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const OJO_D = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246], OJO_I = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466];
  const BOCA = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
  const paso = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // Mide piel, pelo y barba en la foto (zonas sin barba: frente, pómulos y mejillas altas).
  function medirColores(im, cara) {
    const N = im.width, D = im.data, e = N / 640, L = (c) => c[0] * .3 + c[1] * .59 + c[2] * .11;
    const zona = (x, y, r) => { const o = []; for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) { const X = Math.round(x * e + i), Y = Math.round(y * e + j); if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const q = (Y * N + X) * 4; o.push([D[q], D[q + 1], D[q + 2]]); } return o; };
    const prom = (v) => [0, 1, 2].map((q) => v.reduce((s, c) => s + c[q], 0) / (v.length || 1));
    const med = (v) => v.map(L).sort((a, b) => a - b)[v.length >> 1] || 0, GR = [[9, 151, 107, 336], [50, 101, 117, 118, 36], [280, 330, 346, 347, 266]].map((is) => { const z = is.flatMap((i) => zona(cara[i][0], cara[i][1], 8)); return [z, med(z)]; }), tope = Math.max(...GR.map((g) => g[1])); // si media cara está en sombra, el tono sale del lado con luz
    const p = GR.filter((g) => g[1] > tope * .9).flatMap((g) => g[0]).sort((a, b) => L(a) - L(b)), piel = prom(p.slice(p.length * .4 | 0, p.length * .8 | 0));
    const [f, b] = [cara[10], cara[152]], u = [f[0] - b[0], f[1] - b[1]];
    const cab = [.1, .15, .2].flatMap((k) => zona(f[0] + u[0] * k, f[1] + u[1] * k, 16)).sort((a, b) => L(a) - L(b)), pelo = prom(cab.slice(cab.length * .15 | 0, cab.length * .6 | 0));
    const ba = prom([199, 175, 152, 171, 396].flatMap((i) => zona(cara[i][0], cara[i][1], 7)));
    if (piel[0] / Math.max(1, piel[2]) < 1.12 && Math.abs(piel[0] - piel[1]) < 10) { const l = L(piel); [1, .79, .64].forEach((r, q) => { piel[q] = l * r / (.3 + .79 * .59 + .64 * .11); }); } // foto en blanco y negro: se pone un tono de piel natural con la misma claridad
    { const l = L(piel), g = Math.min(piel[1], piel[0] / 1.24), b = Math.min(piel[2], piel[0] / 1.5), k = l / (piel[0] * .3 + g * .59 + b * .11); piel[0] *= k; piel[1] = g * k; piel[2] = b * k; } // una luz verdosa o azulada en la foto no cambia el tono de la piel
    return { piel: aHex(piel), pelo: aHex(L(pelo) < L(piel) * .8 ? pelo.map((v) => v * .9) : pelo), barba: L(ba) < L(piel) * .6 ? ba : null, rgb: piel, peinado: medirPeinado(im, cara, L(pelo), L(piel)) };
  }

  // Compara lo que se ve arriba y a los lados de la cara con el color del pelo para proponer un peinado.
  function medirPeinado(im, cara, lp, ls) {
    const N = im.width, D = im.data, e = N / 640, f = cara[10], b = cara[152], alto = Math.hypot(f[0] - b[0], f[1] - b[1]), u = [(f[0] - b[0]) / alto, (f[1] - b[1]) / alto], l = [-u[1], u[0]], an = Math.hypot(cara[454][0] - cara[234][0], cara[454][1] - cara[234][1]) / 2;
    if (lp > ls * .72) return 'calvo';
    const es = (x, y) => { x = Math.round(x * e); y = Math.round(y * e); if (x < 0 || y < 0 || x >= N || y >= N) return 0; const j = (y * N + x) * 4; return D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11 < lp + (ls - lp) * .38 ? 1 : 0; };
    const c = (p, q, k) => [p[0] + u[0] * k * alto + l[0] * q * an, p[1] + u[1] * k * alto + l[1] * q * an]; let arriba = 0; for (let k = .02; k < .6; k += .01) arriba += [-.25, 0, .25].reduce((s, q) => s + es(...c(f, q, k)), 0) / 3 * .01;
    const lados = (p, k0, k1, q0, q1) => [-1, 1].map((s) => { let n = 0, t = 0; for (let k = k0; k < k1; k += .03) for (let q = q0; q < q1; q += .05) { n += es(...c(p, q * s, k)); t++; } return n / t; });
    const abajo = Math.min(...lados(b, -.05, .12, .95, 1.35)), oreja = Math.min(...lados(cara[168], -.1, .25, 1.15, 1.5));
    if (abajo > .55 && oreja > .4) return 'largo'; if (oreja > .6) return arriba > .3 ? 'afro' : 'rizado'; if (arriba < .05) return 'calvo'; return arriba > .24 ? 'copete' : 'corto';
  }

  const CEJA_D = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46], CEJA_I = [300, 293, 334, 296, 336, 285, 295, 282, 283, 276], LABIO = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146], FOSAS = [98, 97, 2, 326, 327];
  // Enfoque suave: realza poros, cejas y pestañas sin tocar el fondo.
  function afinar(im, N, O, e) {
    const D = im.data, L = new Float32Array(N * N); for (let i = 0, j = 0; i < L.length; i++, j += 4) L[i] = D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11;
    for (let y = 2; y < N - 2; y++) for (let x = 2; x < N - 2; x++) { if (O.r(x / e, y / e) > 1.05) continue; const i = y * N + x, b = (L[i - 2] + L[i + 2] + L[i - 2 * N] + L[i + 2 * N] + L[i - 1 - N] + L[i + 1 - N] + L[i - 1 + N] + L[i + 1 + N]) / 8, h = Math.max(-16, Math.min(16, (L[i] - b) * .3)), k = (L[i] + h) / Math.max(1, L[i]); for (let q = 0; q < 3; q++) D[i * 4 + q] *= k; }
  }
  // Limpia las sombras de la foto y lleva el borde de la cara al tono del cuello, para que no se note la unión.
  async function tratar(foto, cara, tono) {
    const N = Math.max(640, Math.min(1280, foto.width)), e = N / 640, c = lz(N), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(foto, 0, 0, N, N);
    const im = x.getImageData(0, 0, N, N), D = im.data, m = medirColores(im, cara), T = tono ? escalar(m.rgb, tono) : m.rgb, lt = T[0] * .3 + T[1] * .59 + T[2] * .11, O = ovalo(cara), st = 1 - T[2] / T[0];
    // La foto trae su propia luz pintada encima. Se separa en dos: la luz (suave, cambia despacio y tiñe) y la piel (poros, arrugas, barba).
    // La luz se quita del todo, color por color, y la piel queda intacta; la luz de verdad la pone después la escena.
    const G = 160, k = 640 / G, fuera = lz(G), y = fuera.getContext('2d', { willReadFrequently: true }); y.scale(1 / k, 1 / k); y.fillStyle = y.strokeStyle = '#fff'; y.lineJoin = 'round';
    for (const [P, g] of [[CEJA_D, 11], [CEJA_I, 11], [OJO_D, 13], [OJO_I, 13], [LABIO, 5], [FOSAS, 6]]) { y.lineWidth = g; y.beginPath(); P.forEach((i, j) => y[j ? 'lineTo' : 'moveTo'](cara[i][0], cara[i][1])); y.closePath(); y.fill(); y.stroke(); }
    const F = y.getImageData(0, 0, G, G).data, yb = cara[61][1] * .55 + cara[2][1] * .45, w4 = new Float32Array(G * G * 4);
    for (let Y = 0; Y < N; Y += 2) for (let X = 0; X < N; X += 2) {
      const j = (Y * N + X) * 4, a = X / e, b = Y / e, i = (b / k | 0) * G + (a / k | 0); if (F[i * 4 + 3] > 90 || O.r(a, b) > 1.03) continue;
      const l = D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11, sat = 1 - D[j + 2] / Math.max(1, D[j]); // en la sombra la piel sigue teniendo color; la barba es gris
      const piel = paso(.12, .3, l / lt) * paso(.75, 1.05, sat / st), w = b > yb ? Math.max(paso(.5, .8, l / lt), piel) : Math.max(paso(.3, .55, l / lt), piel); if (w < .02) continue;
      for (let q = 0; q < 3; q++) w4[i * 4 + q] += D[j + q] * w; w4[i * 4 + 3] += w;
    }
    const difunde = (A, v) => { for (let n = 0; n < v; n++) for (const [p, u] of [[1, G], [G, 1]]) { const B = new Float32Array(A.length); for (let a = 0; a < G; a++) for (let b = 0; b < G; b++) { const i = (a * u + b * p) * 4, i0 = b ? i - p * 4 : i, i1 = b < G - 1 ? i + p * 4 : i; for (let q = 0; q < 4; q++) B[i + q] = (A[i0 + q] + A[i1 + q] + A[i + q] * 2) / 4; } A = B; } return A; };
    const fino = difunde(w4, 10); await Tintas.turno(); const medio = difunde(fino, 50); await Tintas.turno(); const ancho = difunde(medio, 400); await Tintas.turno(); // donde no hay piel a la vista (cejas, barba) manda la luz de los alrededores
    const gan = new Float32Array(G * G * 3); for (let i = 0; i < G * G; i++) { const a = i * 4, f = paso(.5, 4, fino[a + 3]), g = paso(.3, 2, medio[a + 3]); for (let q = 0; q < 3; q++) { const va = (A) => A[a + 3] > 1e-5 ? A[a + q] / A[a + 3] : T[q], z = va(fino) * f + (va(medio) * g + va(ancho) * (1 - g)) * (1 - f); gan[i * 3 + q] = Math.max(.45, Math.min(4, T[q] / Math.max(4, z))); } }
    const el = (L, gr) => { const X = L.map((i) => cara[i][0]), Y = L.map((i) => cara[i][1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), a = (x1 - x0) / 2 * gr, b = Math.max((y1 - y0) / 2 * gr, a * .34); return (x, y) => paso(1.25, .85, Math.hypot((x - (x0 + x1) / 2) / a, (y - (y0 + y1) / 2) / b)); };
    const LB = [T[0] * 1.07, T[1] * .89, T[2] * .92], ll = LB[0] * .3 + LB[1] * .59 + LB[2] * .11; LB.forEach((v, q) => { LB[q] = v / ll; }); // color natural de labio para ese tono de piel
    const boca = el([61, 291, 0, 17], .95), ojos = [el([33, 133, 159, 145], 1.05), el([362, 263, 386, 374], 1.05)], al = lz(N), ax = al.getContext('2d'), ai = ax.createImageData(N, N);
    for (let Y = 0; Y < N; Y++) { if (!(Y & 7)) await Tintas.turno(); for (let X = 0; X < N; X++) {
      const a = X / e, b = Y / e, r = O.r(a, b), j = (Y * N + X) * 4; if (r > 1.3) continue;
      const gx = Math.max(0, Math.min(G - 1.001, a / k - .5)), gy = Math.max(0, Math.min(G - 1.001, b / k - .5)), u0 = gx | 0, v0 = gy | 0, u = gx - u0, v = gy - v0, i = (v0 * G + u0) * 3, l0 = D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11;
      const ma = boca(a, b), mo = Math.max(ojos[0](a, b), ojos[1](a, b)), f = .94 * (1 - .4 * mo) * (1 - .2 * ma), gr = gan[i] * .3 + gan[i + 1] * .59 + gan[i + 2] * .11, osc = paso(.55, .2, l0 / lt), sa = paso(.7, 1, (1 - D[j + 2] / Math.max(1, D[j])) / st); let l = 0; const z = [0, 0, 0];
      for (let q = 0; q < 3; q++) { const g = (gan[i + q] * (1 - u) + gan[i + 3 + q] * u) * (1 - v) + (gan[i + G * 3 + q] * (1 - u) + gan[i + G * 3 + 3 + q] * u) * v, h = g + (Math.min(gr, 1.7) - g) * Math.max(mo, osc * .8); z[q] = D[j + q] * (1 + (h - 1) * f); }
      l = z[0] * .3 + z[1] * .59 + z[2] * .11; const tope = lt * 1.1; let s = l > tope && mo < .4 ? (tope + (l - tope) * .35) / l : l < lt * .95 ? 1 + (Math.pow(lt * .95 / Math.max(1, l), .42) - 1) * sa * (1 - mo) * (1 - ma) * paso(.2, .5, l / lt) : 1; l *= s; // bajan los brillos quemados y los restos de sombra
      const cr = (.74 - .1 * ma + .18 * paso(1.25, 2, gr)) * (1 - mo); for (let q = 0; q < 3; q++) { const w = z[q] * s, m1 = l * T[q] / lt, m2 = l * LB[q], me = m1 + (m2 - m1) * ma; D[j + q] = ai.data[j + q] = Math.max(0, Math.min(255, w + (me - w) * cr + (l - w) * .4 * mo)); } // el color se acerca un poco al de la piel
      let alfa = 1 - paso(.86, .985, r); if (m.barba && b > O.cy + .3 * O.R[270]) alfa = Math.max(alfa, (1 - paso(.5, .78, l0 / lt)) * (1 - paso(1.1, 1.2, r))); // la barba sale del óvalo: se conserva el pelo que cuelga bajo el mentón
      ai.data[j + 3] = 255 * alfa;
    } }
    await alisar(im, N, e, O, F, G, k, lt, st, m.barba); afinar(im, N, O, e); 
    x.putImageData(im, 0, 0); ax.putImageData(ai, 0, 0);
    return { lisa: c, borde: al, ...m };
  }

  // Quita las manchas de sombra que la foto deja en mejillas, frente y mentón (luz dura, sudor, piel brillante a parches).
  // Compara la piel cerca (unos milímetros) con la piel alrededor (unos centímetros): lo que está más oscuro que sus alrededores
  // y no es ojo, ceja, boca, fosa ni barba, se aclara en parte. Así quedan las arrugas finas y los poros, pero no los parches.
  async function alisar(im, N, e, O, F, G, k, lt, st, barba) {
    const D = im.data, w = new Uint8ClampedArray(N * N * 4);
    for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) {
      const j = (Y * N + X) * 4, a = X / e, b = Y / e, r = O.r(a, b), l = D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11; w[j] = w[j + 1] = w[j + 2] = l; if (r > 1.02) continue;
      const fe = F[((Math.min(G - 1, b / k | 0)) * G + Math.min(G - 1, a / k | 0)) * 4 + 3] / 255, sat = (1 - D[j + 2] / Math.max(1, D[j])) / st, piel = paso(.55, .85, sat) * paso(.15, .35, l / lt) * (barba ? paso(.35, .6, l / lt) : 1);
      w[j + 3] = 255 * piel * (1 - fe) * paso(1.02, .9, r);
    }
    const c = lz(N), x = c.getContext('2d'); x.putImageData(new ImageData(w, N, N), 0, 0); await Tintas.turno();
    const borra = (rad) => { const o = lz(N), y = o.getContext('2d', { willReadFrequently: true }); y.filter = `blur(${rad}px)`; y.drawImage(c, 0, 0); return y.getImageData(0, 0, N, N).data; };
    const cerca = borra(Math.max(3, N * .011)), lejos = borra(N * .045); await Tintas.turno();
    if (lejos[(N / 2 * N + N / 2) * 4 + 3] === undefined) return;
    for (let i = 0, j = 0; i < N * N; i++, j += 4) {
      const pe = w[j + 3] / 255; if (pe < .05 || cerca[j + 3] < 40 || lejos[j + 3] < 40) continue;
      const g = lejos[j] / Math.max(4, cerca[j]); if (g <= 1.02) continue;
      const f = Math.pow(Math.min(1.45, g), .7 * pe * paso(40, 140, cerca[j + 3])); for (let q = 0; q < 3; q++) D[j + q] = Math.min(255, D[j + q] * f);
    }
  }

  // Lleva un color a la claridad de otro tono (hex) si este es más claro: la foto con sombra no oscurece la cara.
  const escalar = (c, h) => { const t = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), L = (v) => v[0] * .3 + v[1] * .59 + v[2] * .11, k = Math.min(1.5, L(t) / Math.max(1, L(c))); return k > 1.06 ? c.map((v) => v * k) : c; };
  // Muestra de poros: un pedazo parejo de piel de la foto, sin color ni sombras, que se repite sin cortes. Con ella se visten los lados, las orejas y el cuello.
  function poros(foto, cara) {
    const N = foto.width, x = foto.getContext('2d', { willReadFrequently: true }), R = Math.hypot(cara[234][0] - cara[454][0], cara[234][1] - cara[454][1]) / 640 * .075 * N | 0, V = 2 * R; let me = 1e9, S = null;
    for (const i of [50, 280, 101, 330, 151]) { const D = x.getImageData((cara[i][0] / 640 * N | 0) - R, (cara[i][1] / 640 * N | 0) - R, V, V).data; let s = 0, q = 0, n = 0; for (let j = 0; j < D.length; j += 4) { const l = D[j + 1]; s += l; q += l * l; n++; } const va = Math.sqrt(Math.max(0, q / n - (s / n) ** 2)) / (s / n) * (i === 151 ? 1.3 : 1); if (va < me) { me = va; S = D; } }
    const L = new Float32Array(V * V); for (let i = 0; i < L.length; i++) L[i] = Math.log(S[i * 4] * .3 + S[i * 4 + 1] * .59 + S[i * 4 + 2] * .11 + 4); const b = Math.max(2, R / 9 | 0), cl = (v) => Math.max(0, Math.min(V - 1, v)); let B = L; for (const p of [1, V, 1, V]) { const C = new Float32Array(L.length); for (let y = 0; y < V; y++) for (let X = 0; X < V; X++) { let t = 0; for (let k = -b; k <= b; k++) t += B[p === 1 ? y * V + cl(X + k) : cl(y + k) * V + X]; C[y * V + X] = t / (2 * b + 1); } B = C; }
    let sd = 0; const H = L.map((v, i) => v - B[i]); for (const v of H) sd += v * v; sd = Math.sqrt(sd / H.length) || 1; const k = Math.min(3, Math.max(.6, .035 / sd)), f = V * .3 | 0, W = V - f, o = lz(256), t = lz(W), z = t.getContext('2d'), I = z.createImageData(W, W), en = (X, y) => H[y * V + X];
    for (let y = 0; y < W; y++) for (let X = 0; X < W; X++) { const u = X < f ? X / f : 1, v = y < f ? y / f : 1, fi = (Y) => u < 1 ? (en(X, Y) * u + en(X + W, Y) * (1 - u)) / Math.hypot(u, 1 - u) : en(X, Y), h = (v < 1 ? (fi(y) * v + fi(y + W) * (1 - v)) / Math.hypot(v, 1 - v) : fi(y)) * k, j = (y * W + X) * 4; I.data[j] = I.data[j + 1] = I.data[j + 2] = 128 + Math.max(-.2, Math.min(.2, h)) * 600; I.data[j + 3] = 255; }
    z.putImageData(I, 0, 0); const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(t, 0, 0, 256, 256); return o;
  }

  // Malla propia de la cara: los 468 puntos de la foto en 3D, con ojos y boca incluidos.
  function malla(cara, D, ref) {
    const P = ref.p.map((p, i) => [p[0] + D[i][0], p[1] + D[i][1], p[2] + D[i][2]]), U = cara.map((c) => [c[0] / 640, 1 - c[1] / 640]), T = ref.tri.slice();
    for (const [anillo, sale] of [[OJO_D, .28], [OJO_I, .28], [BOCA, .05]]) {
      const n = P.length, pr = (A) => A[0].map((_, q) => anillo.reduce((s, i) => s + A[i][q], 0) / anillo.length), c = pr(P); c[2] += sale; P.push(c); U.push(pr(U));
      anillo.forEach((i, j) => T.push(n, i, anillo[(j + 1) % anillo.length]));
    }
    for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [P[T[i]], P[T[i + 1]], P[T[i + 2]]]; if ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) < 0) [T[i + 1], T[i + 2]] = [T[i + 2], T[i + 1]]; }
    return { p: P.flat(), u: U.flat(), i: T };
  }

  // Separa pelo, cara y fondo. Devuelve una máscara pequeña: R = pelo, G = cara y barba, B = fondo.
  const SEG = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14', MODELO = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite';
  let seg, accesorios = null;
  const lz = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const datos = (im, n) => { const x = lz(n).getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n, n); return x.getImageData(0, 0, n, n); };
  async function segmentar(foto) {
    seg ||= (async () => { if (window.Module) window.Module = undefined; /* el detector de rostros deja un global que choca con este */ const K = await import(SEG + '/vision_bundle.mjs'), f = await K.FilesetResolver.forVisionTasks(SEG + '/wasm'); return K.ImageSegmenter.createFromOptions(f, { baseOptions: { modelAssetPath: MODELO }, runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false }); })();
    try {
      const S = await conLimite(seg, 60000), c = lz(640); c.getContext('2d').drawImage(foto, 0, 0, 640, 640);
      const r = S.segment(c), m = r.confidenceMasks, w = m[0].width, h = m[0].height, [fo, pe, , ca, , ot] = m.map((v) => v.getAsFloat32Array()), q = lz(w, h), x = q.getContext('2d'), I = x.createImageData(w, h);
      for (let i = 0; i < w * h; i++) { I.data[i * 4] = pe[i] * 255; I.data[i * 4 + 1] = Math.min(1, ca[i] + ot[i] * .5) * 255; I.data[i * 4 + 2] = fo[i] * 255; I.data[i * 4 + 3] = 255; }
      accesorios = { w, h, m: ot.slice() }; x.putImageData(I, 0, 0); r.close?.(); const z = lz(400); z.getContext('2d').drawImage(q, 0, 0, 400, 400); return z.toDataURL('image/webp', .9);
    } catch (e) { seg = null; console.warn('Recorte:', e); return ''; }
  }

  // Mezcla fina: alfa del pelo mechón por mechón usando el contraste con el fondo.
  async function matizar(foto, mascara, cara, N) {
    const I = datos(foto, N), D = I.data, M = datos(mascara, N).data, L = (j) => D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11, e = N / 640, pelo = new Float32Array(N * N), piel = new Float32Array(N * N);
    let sp = [0, 0, 0], np = 0; for (let j = 0; j < D.length; j += 16) if (M[j] > 235) { for (let q = 0; q < 3; q++) sp[q] += D[j + q]; np++; } sp = sp.map((v) => v / Math.max(1, np)); const lp = sp[0] * .3 + sp[1] * .59 + sp[2] * .11;
    // luz del fondo cercana a cada punto
    const G = 32, k = N / G; let g = new Float32Array(G * G * 2); for (let y = 0; y < N; y += 3) for (let x = 0; x < N; x += 3) { const j = (y * N + x) * 4; if (M[j + 2] > 240) { const i = ((y / k | 0) * G + (x / k | 0)) * 2; g[i] += L(j); g[i + 1]++; } }
    for (let v = 0; v < 8; v++) { const h = g.slice(); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + a >= 0 && y + b >= 0 && x + a < G && y + b < G) for (let q = 0; q < 2; q++) h[(y * G + x) * 2 + q] += g[((y + b) * G + x + a) * 2 + q] * .25; g = h; }
    for (let y = 0; y < N; y++) { if (!(y & 15)) await Tintas.turno(); for (let x = 0; x < N; x++) {
      const i = y * N + x, j = i * 4; let h = M[j] / 255; const f = M[j + 2] / 255, z = ((y / k | 0) * G + (x / k | 0)) * 2, lf = g[z + 1] ? g[z] / g[z + 1] : 0;
      if (lf - lp > 45 && f > .02 && f < .995 && M[j] + M[j + 2] > 120) { const a = Math.max(0, Math.min(1, (lf * .93 - L(j)) / (lf * .93 - lp * 1.25))); h = Math.max(h * a, a * paso(.995, .75, f)); }
      pelo[i] = h; piel[i] = M[j + 1] / 255;
      if (h > .02 && h < .98 && f > .02) { const w = (1 - h) * .9 * paso(.35, .8, h / (h + piel[i] + .02)); for (let q = 0; q < 3; q++) D[j + q] += (sp[q] - D[j + q]) * w; } // quita el color de la pared pegado al pelo
    } }
    return { I, D, pelo, piel, colorPelo: sp, lp, hayPelo: np > 300 };
  }

  // Radio del óvalo de la cara en cada dirección, en puntos de la foto.
  function ovalo(cara) {
    const ov = OVALO.map((i) => cara[i]), cx = ov.reduce((s, p) => s + p[0], 0) / ov.length, cy = ov.reduce((s, p) => s + p[1], 0) / ov.length, pts = ov.map((p) => [Math.atan2(p[1] - cy, p[0] - cx) * 180 / Math.PI + 180, Math.hypot(p[0] - cx, p[1] - cy)]).sort((a, b) => a[0] - b[0]), R = new Float32Array(361);
    for (let a = 0; a <= 360; a++) { let i = pts.findIndex((p) => p[0] >= a); if (i < 0) i = 0; const q = pts[i], p = pts[(i + pts.length - 1) % pts.length], d = (q[0] - p[0] + 360) % 360 || 1, t = ((a - p[0] + 360) % 360) / d; R[a] = p[1] + (q[1] - p[1]) * t; }
    return { cx, cy, R, r: (x, y) => Math.hypot(x - cx, y - cy) / R[Math.round(Math.atan2(y - cy, x - cx) * 180 / Math.PI + 180)] };
  }

  // Textura de la cabeza para el 3D: la foto con transparencia. conPelo = false deja solo cara y barba.
  async function texturaCabeza(foto, mascara, cara, conPelo, lisa) {
    const N = Math.min(1024, Math.max(640, foto.width)), m = await matizar(lisa, mascara, cara, N), O = ovalo(cara), e = N / 640, t = medirColores(datos(foto, 640), cara).rgb, lt = t[0] * .3 + t[1] * .59 + t[2] * .11, c = lz(N), D = m.D;
    // con otro peinado se quita el flequillo de la foto: hasta dónde baja el pelo en cada columna
    const c0 = new Float32Array(N).fill(-99), bajo = new Float32Array(N); if (!conPelo) { const tope = (O.cy - O.R[90] * .42) * e; for (let x = 0; x < N; x++) for (let y = 0; y < tope; y++) if (m.pelo[y * N + x] > .12) c0[x] = y / e; const v = Math.round(9 * e), c1 = c0.map((_, x) => Math.max(...c0.subarray(Math.max(0, x - v), x + v + 1))); for (let x = 0; x < N; x++) { const t = c1.subarray(Math.max(0, x - v), x + v + 1); bajo[x] = t.reduce((s, q) => s + q, 0) / t.length; } }
    for (let y = 0, i = 0; y < N; y++) { if (!(y & 7)) await Tintas.turno(); for (let x = 0; x < N; x++, i++) {
      const j = i * 4, X = x / e, Y = y / e, r = O.r(X, Y), l = D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11, lado = Math.abs(X - O.cx) / Math.max(1, Math.abs(Y - O.cy)) > .8;
      if (conPelo && m.pelo[i] > .35 && m.piel[i] < .4) { const t = m.lp * 1.6 + 14; if (l > t) for (let q = 0; q < 3; q++) D[j + q] *= t / l; } // sin reflejos de la pared en el pelo
      const barba = m.piel[i] * (1 - paso(.42, .62, l / lt)) * (Y > O.cy ? 1 : 0), p = conPelo ? m.pelo[i] : m.pelo[i] * (1 - paso(.8, .95, r)), borde = 1 - paso(lado ? .9 : .95, lado ? 1.01 : 1.05, r);
      const sen = (O.cy - Y) / Math.max(1, Math.hypot(X - O.cx, Y - O.cy)), fin = (sen > 0 ? paso(.8, .5, sen) : paso(.62, .36, -sen)) * paso(.93, 1.12, r); // a los lados la foto se funde con la piel del modelo
      const baja = paso(.25, .45, -sen) * paso(.88, .96, r); // bajo la mandíbula solo queda la barba, sin pared
      D[j + 3] = 255 * Math.max(barba, paso(.3, .75, p + m.piel[i]) * (1 - baja), r < .84 ? 1 : 0) * (1 - fin) * (conPelo ? 1 : paso(2, 16, Y - bajo[x]));
    } }
    c.getContext('2d').putImageData(m.I, 0, 0); return c;
  }

  // Recorte para el dibujo: la misma cabeza con acabado de ilustración.
  async function recortar(foto, mascara, cara) {
    const N = 640, m = await matizar(foto, mascara, cara, N), D = m.D, O = ovalo(cara); let x0 = N, x1 = 0, y0 = N, y1 = 0;
    const V = new Uint8ClampedArray(D); // filtro de pincel: cada punto toma el color del sector más parejo que lo rodea
    // solo la mancha unida a la cara; fuera puntos sueltos
    const de = new Uint8Array(N * N), cola = [Math.round(O.cy) * N + Math.round(O.cx)]; de[cola[0]] = 1; while (cola.length) { const i = cola.pop(); for (const q of [i + 1, i - 1, i + N, i - N]) if (q >= 0 && q < N * N && !de[q] && m.pelo[q] + m.piel[q] > .22) { de[q] = 1; cola.push(q); } }
    for (let i = 0; i < N * N; i++) if (!de[i]) m.pelo[i] = m.piel[i] = 0;
    const R = 2; for (let y = R; y < N - R; y++) for (let x = R; x < N - R; x++) { const i = y * N + x; if (m.pelo[i] + m.piel[i] < .05) continue; let mejor = 1e9, c = null; for (const [a, b] of [[-R, -R], [0, -R], [-R, 0], [0, 0]]) { let s = [0, 0, 0], l1 = 0, l2 = 0, n = 0; for (let v = 0; v <= R; v++) for (let u = 0; u <= R; u++) { const j = ((y + b + v) * N + x + a + u) * 4, l = V[j] * .3 + V[j + 1] * .59 + V[j + 2] * .11; s[0] += V[j]; s[1] += V[j + 1]; s[2] += V[j + 2]; l1 += l; l2 += l * l; n++; } const va = l2 / n - (l1 / n) ** 2; if (va < mejor) { mejor = va; c = s.map((q) => q / n); } } const j = i * 4; for (let q = 0; q < 3; q++) D[j + q] = (c[q] * .72 + V[j + q] * .28 - 118) * 1.07 + 124; }
    for (let i = 0; i < N * N; i++) { const a = Math.min(1, m.pelo[i] + m.piel[i]); D[i * 4 + 3] = 255 * paso(.25, .8, a); if (a > .5) { const x = i % N, y = i / N | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
    if (x1 <= x0) return null; x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(N, x1 + 5); y1 = Math.min(N, y1 + 5);
    const c = lz(N); c.getContext('2d').putImageData(m.I, 0, 0); const w = x1 - x0, h = y1 - y0, k = Math.min(1, 440 / h), o = lz(Math.round(w * k), Math.round(h * k)), g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, x0, y0, w, h, 0, 0, o.width, o.height);
    const A = cara[33], B = cara[263], s = 46 / Math.hypot(A[0] - B[0], A[1] - B[1]), n = (v) => +v.toFixed(1); return { v: 2, src: o.toDataURL('image/webp', .88), x: n(200 + (x0 - (A[0] + B[0]) / 2) * s), y: n(88 + (y0 - (A[1] + B[1]) / 2) * s), w: n(w * s), h: n(h * s) };
  }

  // Malla de la cabeza de la foto: la cara con sus 468 puntos y, alrededor, el pelo y la barba envolviendo el cráneo hasta la silueta real.
  function mallaCabeza(cara, D, ref, ancho, K, tex, norma, soloPelo) {
    const { p, u, i } = malla(cara, D, ref), T = soloPelo ? [] : i, P = []; for (let i = 0; i < p.length; i += 3) P.push(p.slice(i, i + 3));
    const { f, mx, my, e } = encajar(cara, ref), N = tex.width, al = tex.getContext('2d').getImageData(0, 0, N, N).data, O = ovalo(cara), S = 4, AN = OVALO.length * S, RI = 9, U = u.slice(), q0 = P.length;
    const toma = (x, y) => { x = Math.round(x * N / 640); y = Math.round(y * N / 640); return x < 0 || y < 0 || x >= N || y >= N ? 0 : al[(y * N + x) * 4 + 3]; }, al3 = (x, y, z) => { const q = f([x - mx, my - y, -z]); return [q[0] * ancho, q[1]]; };
    const dir = []; for (let a = 0; a < AN; a++) { const i = OVALO[a / S | 0], j = OVALO[((a / S | 0) + 1) % OVALO.length], t = a % S / S, m = (A, B, n) => Array.from({ length: n }, (_, q) => A[q] + (B[q] - A[q]) * t), b = m(cara[i], cara[j], 3), B = m(P[i], P[j], 3); let s = 1; for (let r = 1; r < 1.95 && r - s < .07; r += .012) if (toma(O.cx + (b[0] - O.cx) * r, O.cy + (b[1] - O.cy) * r) > 90) s = r; dir.push({ b, B, s }); }
    for (let v = 0; v < 2; v++) { const c = dir.map((d) => d.s); dir.forEach((d, i) => { d.s = Math.max(c[i], (c[(i + 1) % AN] + c[(i + AN - 1) % AN]) / 2); }); } // silueta suave
    let alto = -99, lado = 0; const usa = [], tapas = [], bo = P.map(() => 1);
    dir.forEach(({ b, B, s }) => {
      const arr = (O.cy - b[1]) / O.R[90], sub = Math.max(0, arr), tapa = Math.max(paso(.3, .6, arr), paso(.3, .6, -arr)), fin = 1.002 + (s + .05 - 1.002) * tapa; usa.push(tapa > 0); tapas.push(Math.max(tapa, paso(.05, .25, -arr))); const [bx, by] = al3(b[0], b[1], b[2]);
      for (let k = 1; k <= RI; k++) {
        const t = k / RI, r = 1 + (fin - 1) * t, x = O.cx + (b[0] - O.cx) * r, y = O.cy + (b[1] - O.cy) * r, zf = sub > .15 ? K.c[2] - .5 : arr < -.3 ? B[2] - 3 : Math.min(B[2], K.c[2] + 2.5), z = B[2] + (zf - B[2]) * (1 - Math.sqrt(Math.max(0, 1 - t * t))), zp = b[2] + (B[2] - z) / e, [X, Y] = al3(x, y, zp);
        let q = [B[0] + X - bx, B[1] + Y - by, z]; if (arr > -.2) { const n = norma(K, q), min = 1.025; if (n < min && q[1] > K.c[1] - 2) q = [q[0] * min / n, K.c[1] + (q[1] - K.c[1]) * min / n, K.c[2] + (q[2] - K.c[2]) * min / n]; }
        P.push(q); bo.push(tapa); U.push(x / 640, 1 - y / 640); if (toma(x, y) > 120) { alto = Math.max(alto, q[1]); if (q[1] > K.c[1] + 2) lado = Math.max(lado, Math.abs(q[0])); }
      }
    });
    const id = (a, k) => q0 + (a % AN) * RI + k - 1, pone = (a, b, c) => { const [A, B, C] = [P[a], P[b], P[c]], n = [(B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])], o = n[0] * A[0] + n[1] * (A[1] - K.c[1]) + n[2] * (A[2] - K.c[2] + 3); o < 0 ? T.push(a, c, b) : T.push(a, b, c); };
    // anillo propio sobre el borde del óvalo, para no dejar grietas entre la cara y el pelo
    const b0 = P.length; dir.forEach(({ b, B }, i) => { P.push(B.slice()); bo.push(tapas[i]); U.push(b[0] / 640, 1 - b[1] / 640); }); OVALO.forEach((v, i) => { bo[v] = tapas[i * S]; });
    for (let a = 0; a < AN; a++) { if (!usa[a] && !usa[(a + 1) % AN]) continue; const A = b0 + a, B = b0 + (a + 1) % AN; pone(A, id(a, 1), B); pone(B, id(a, 1), id(a + 1, 1)); for (let k = 1; k < RI; k++) { pone(id(a, k), id(a, k + 1), id(a + 1, k)); pone(id(a + 1, k), id(a, k + 1), id(a + 1, k + 1)); } }
    return { p: P.flat(), u: U, i: T, b: bo, grosor: { alto: Math.max(.5, Math.min(5, alto - K.c[1] - K.r[1])), lado: Math.max(.3, Math.min(4, lado - K.r[0])) } };
  }

  // Añade a un diseño con foto la máscara y el recorte de la cabeza.
  async function completar(foto, cara) {
    const mascara = await segmentar(foto); if (!mascara) return { mascara: '', recorte: null };
    const im = new Image(); await new Promise((ok, mal) => { im.onload = ok; im.onerror = mal; im.src = mascara; }); return { mascara, recorte: await recortar(foto, im, cara) };
  }

  // Detector que aguanta la cabeza girada (hasta unos 55 grados). Prueba la foto entera y luego más cerca.
  // También dice la pose de la cabeza y los gestos (boca abierta, ojos cerrados, sonrisa).
  let mirador;
  const mirar = () => mirador ||= (async () => { if (window.Module) window.Module = undefined; const K = await import(SEG + '/vision_bundle.mjs'), f = await K.FilesetResolver.forVisionTasks(SEG + '/wasm'); return K.FaceLandmarker.createFromOptions(f, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task' }, runningMode: 'IMAGE', numFaces: 4, minFaceDetectionConfidence: .3, minFacePresenceConfidence: .3, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true }); })().catch((e) => { mirador = null; throw e; });
  function leerCara(F, o) { // la cara más grande y centrada de la imagen
    const R = F.detect(o); let me = -1, k = -1; R.faceLandmarks.forEach((L, i) => { const a = Math.hypot((L[10].x - L[152].x) * o.width, (L[10].y - L[152].y) * o.height) + Math.hypot((L[234].x - L[454].x) * o.width, (L[234].y - L[454].y) * o.height), v = a * (1 - .5 * Math.hypot(L[4].x - .5, L[4].y - .5)); if (v > me) { me = v; k = i; } });
    if (k < 0) return null; const g = {}; for (const c of R.faceBlendshapes?.[k]?.categories || []) g[c.categoryName] = c.score;
    const m = R.facialTransformationMatrixes?.[k]?.data, ge = (v) => v * 180 / Math.PI, pose = m ? { gira: ge(Math.atan2(m[8], Math.hypot(m[9], m[10]))), sube: ge(Math.atan2(-m[9], m[10])) } : null;
    return { P: R.faceLandmarks[k].slice(0, 468).map((p) => [p.x * o.width, p.y * o.height, p.z * o.width]), g, pose, n: R.faceLandmarks.length };
  }
  // foto entera y luego cada vez más cerca, por si la cara sale pequeña o en una esquina
  async function buscarCara(c, hondo = true) {
    const F = await conLimite(mirar(), 60000), w = c.width, h = c.height, M = Math.max(w, h), m = Math.min(w, h), V = [[M, (w - M) / 2, (h - M) / 2], [m, (w - m) / 2, 0], [m, (w - m) / 2, (h - m) / 2], [m * .65, (w - m * .65) / 2, h * .05], [m * .65, (w - m * .65) / 2, (h - m * .65) / 2]];
    if (hondo) for (const l of [m * .5, m * .3]) for (let y = 0; y <= h - l + 1; y += Math.max(1, (h - l) / Math.ceil((h - l) / (l * .62)))) for (let x = 0; x <= w - l + 1; x += Math.max(1, (w - l) / Math.ceil((w - l) / (l * .62)))) V.push([l, x, y]);
    for (const [s, x0, y0] of V) { const o = lz(768), x = o.getContext('2d'); x.fillStyle = '#888'; x.fillRect(0, 0, 768, 768); x.imageSmoothingQuality = 'high'; x.drawImage(c, -x0 * 768 / s, -y0 * 768 / s, w * 768 / s, h * 768 / s); const R = leerCara(F, o); if (R) { R.P = R.P.map((p) => [p[0] * s / 768 + x0, p[1] * s / 768 + y0, p[2] * s / 768]); return R; } }
    return null;
  }
  const detectarLado = async (c) => (await buscarCara(c, false))?.P || null;
  const cargar = (src) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
  const recorte = (c, cx, cy, lado, N = 640) => { const k = N / lado, o = lz(N), x = o.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#888'; x.fillRect(0, 0, N, N); x.imageSmoothingQuality = 'high'; x.drawImage(c, (lado / 2 - cx) * k, (lado / 2 - cy) * k, c.width * k, c.height * k); return o; };
  // Foto de un lado: averigua sola hacia dónde mira la cara y cuánto está girada, y la deja lista para ajustar la cabeza.
  // Devuelve { clave, lado }; clave: 'pd'/'pi' perfil, 'td'/'ti' tres cuartos (d = mira a la derecha de la foto).
  async function prepararLado(img) {
    const e = Math.min(1, 1600 / Math.max(img.width, img.height)), w = Math.round(img.width * e), h = Math.round(img.height * e), c = lz(w, h); c.getContext('2d').drawImage(img, 0, 0, w, h);
    let P = null, giro = 90, sg = 0; try { P = await detectarLado(c); } catch (x) { mirador = null; console.warn('Lado:', x); return { motivo: 'sinred' }; }
    if (P) { const q = (P[1][0] - P[234][0]) / ((P[454][0] - P[234][0]) || 1) - .5; giro = Math.abs(Math.atan2(P[454][2] - P[234][2], P[454][0] - P[234][0])) * 57.3; sg = q > 0 ? 1 : -1; if (giro < 17 && Math.abs(q) < .17) return { motivo: 'defrente', giro }; }
    if (!P || giro > 58) { const r = await perfilEntero(c, P, sg); if (r.lado || !P) return r; } // muy de lado los puntos ya no son de fiar: manda la silueta
    const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, lado = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 1.8, N = 640, k = N / lado, o = recorte(c, cx, cy, lado);
    const cara = P.map(([a, b, z]) => [(a - cx) * k + N / 2, (b - cy) * k + N / 2, z * k].map((v) => Math.round(v * 10) / 10)), mascara = await segmentar(o); if (!mascara) return { motivo: 'sinred' };
    return { clave: (giro > 58 ? 'p' : 't') + (sg > 0 ? 'd' : 'i'), lado: { foto: o.toDataURL('image/jpeg', .84), cara, mascara, sg, giro: Math.round(giro) } };
  }
  // Perfil completo: no se ven los dos ojos, así que se lee la línea de frente, nariz, boca y mentón contra la pared.
  async function perfilEntero(c, P, sg) {
    let o = null, ma = '', M = null, cx = c.width / 2, cy = c.height / 2, lado = Math.max(c.width, c.height);
    if (P) { const ys = P.map((p) => p[1]), xs = P.map((p) => p[0]); cx = (Math.min(...xs) + Math.max(...xs)) / 2; cy = (Math.min(...ys) + Math.max(...ys)) / 2; lado = (Math.max(...ys) - Math.min(...ys)) * 2; }
    for (let v = P ? 1 : 0; v < 3; v++) { // se acerca hasta que la cabeza ocupa la foto
      o = recorte(c, cx, cy, lado); ma = await segmentar(o); if (!ma) return { motivo: 'sinred' }; M = datos(await cargar(ma), 320).data; if (v === 2) break;
      let n = 0, sx = 0, sy = 0, yy = 0; for (let i = 0; i < M.length; i += 4) if (M[i + 1] > 140 || M[i] > 140) { const y = (i >> 2) / 320 | 0, x = (i >> 2) % 320; n++; sx += x; sy += y; yy += y * y; } if (n < 120) return { motivo: 'sincara' };
      sx /= n; sy /= n; const r = Math.sqrt(yy / n - sy * sy) * 7.2, f = lado / 320; cx += (sx - 160) * f; cy += (sy - 160) * f; lado = Math.max(60, r * f);
    }
    const N = 640, D = datos(o, N).data, K = datos(await cargar(ma), N).data, en = (x, y, q) => K[((y | 0) * N + Math.max(0, Math.min(N - 1, x | 0))) * 4 + q];
    let np = 0, xp = 0, nc = 0, xc = 0; for (let y = 0; y < N; y += 3) for (let x = 0; x < N; x += 3) { if (en(x, y, 0) > 140) { nc++; xc += x; } else if (en(x, y, 1) > 140) { np++; xp += x; } } if (np < 900) return { motivo: 'sincara' };
    const leer = (s) => { // recorre cada fila desde la pared hacia la cara hasta tocar piel
      const L = []; for (let y = 4; y < N - 4; y += 4) { let x = s > 0 ? N - 2 : 1; while (x > 0 && x < N - 1 && en(x, y, 2) > 127) x -= s; if (x <= 2 || x >= N - 3) continue; const a = en(x, y, 2), b = en(x + s, y, 2), X = x + s * (b > a ? Math.max(0, Math.min(1, (127.5 - a) / (b - a))) : 0); if (en(x - s * 7, y, 1) < 128 || en(x - s * 7, y, 0) > 90) continue; L.push([X, y]); }
      const G = []; for (const p of L) { const g = G[G.length - 1], u = g?.[g.length - 1]; if (u && p[1] - u[1] <= 8 && Math.abs(p[0] - u[0]) < 46) g.push(p); else G.push([p]); } return G.sort((a, b) => b.length - a.length)[0] || [];
    }, quiebre = (L) => { let t = 0; for (let i = 6; i < L.length - 6; i++) t += Math.abs(L[i + 6][0] + L[i - 6][0] - 2 * L[i][0]); return t / Math.max(1, L.length); };
    if (nc > np * .12) sg = xp / np > xc / nc ? 1 : -1; else if (!sg) sg = quiebre(leer(1)) > quiebre(leer(-1)) ? 1 : -1;
    const L = leer(sg), sua = (q) => [D[q], D[q + 1], D[q + 2]];
    // la máscara es gruesa: el borde exacto es donde más cambia el color cerca de ella
    const F = L.map(([x, y]) => { let m = 0, W = 0; for (let u = -7; u <= 7; u++) { let g = 0; for (const v of [-2, 0, 2]) { const j = ((y + v) * N + Math.max(3, Math.min(N - 4, Math.round(x + u)))) * 4, a = sua(j - 8), b = sua(j + 8); g += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); } const w = g * g * Math.exp(-u * u / 24); m += u * w; W += w; } return [x + (W > 4000 ? m / W : 0), y]; });
    const linea = F.map((p, i) => { const v = F.slice(Math.max(0, i - 2), i + 3).map((q) => q[0]).sort((a, b) => a - b); return [+(v[v.length >> 1] * .6 + p[0] * .4).toFixed(1), p[1]]; }); if (linea.length < 26) return { motivo: 'sinborde' };
    return { clave: 'p' + (sg > 0 ? 'd' : 'i'), lado: { foto: o.toDataURL('image/jpeg', .84), linea, mascara: ma, sg, giro: 90 } };
  }
  // Piel de una foto de lado. Cada foto trae otra luz, así que solo se toma el detalle (poros, lunares, barba) y el tono lo pone la piel ya igualada a la foto de frente.
  function texturaLado(foto, mascara, tono) {
    const N = 640, c = lz(N), I = datos(foto, N), D = I.data, M = datos(mascara, N).data, t = [1, 3, 5].map((i, q) => parseInt(tono.slice(i, i + 2), 16) * [1, .986, .967][q]), H = new Uint32Array(256), L = (j) => D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11; let n = 0;
    for (let i = 0; i < D.length; i += 4) if (M[i + 1] > 225 && M[i] < 30) { n++; H[L(i) | 0]++; } let me = 0; for (let s = 0; me < 255 && (s += H[me]) < n * .55; me++); me = Math.max(20, me);
    const f = lz(N), fx = f.getContext('2d'), J = fx.createImageData(N, N), W = lz(N), wx = W.getContext('2d'), V = wx.createImageData(N, N); for (let i = 0; i < D.length; i += 4) { const a = 255 * paso(.55, .9, M[i + 1] / 255) * (1 - paso(.1, .4, M[i] / 255)), l = L(i) / me; J.data[i + 3] = a; for (let q = 0; q < 3; q++) V.data[i + q] = D[i + q]; V.data[i + 3] = a * paso(.5, .72, l) * (1 - paso(1.5, 1.9, l)); } fx.putImageData(J, 0, 0); wx.putImageData(V, 0, 0);
    const bo = (o, r) => { const g = lz(N), x = g.getContext('2d', { willReadFrequently: true }); x.filter = `blur(${r}px)`; x.drawImage(o, 0, 0); return x.getImageData(0, 0, N, N).data; }, A = bo(f, 7), B = bo(W, 16), E = bo(W, 60);
    for (let i = 0; i < D.length; i += 4) { const x = (i >> 2) % N, y = (i >> 2) / N | 0, b = Math.min(x, y, N - 1 - x, N - 1 - y), k = paso(20, 90, B[i + 3]), k2 = paso(4, 20, E[i + 3]); for (let q = 0; q < 3; q++) { const lejos = E[i + q] * k2 + me * (1 - k2), luz = Math.max(12, B[i + q] * k + lejos * (1 - k)); D[i + q] = t[q] * Math.min(1.35, D[i + q] / luz); } D[i + 3] = 255 * paso(.5, .98, A[i + 3] / 255) * paso(3, 14, b); } c.getContext('2d').putImageData(I, 0, 0); return c;
  }
  // Dice, en un punto de una foto, cuánto hay de pelo (máscara) y qué tan oscuro es: 0 = se ve la piel (rapado), 1 = pelo tupido.
  function lectorPelo(foto, mascara) {
    const N = 640, D = datos(foto, N).data, M = datos(mascara, N).data, L = (j) => D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11, p = [], s = []; for (let i = 0; i < D.length; i += 12) { if (M[i] > 225) p.push(L(i)); else if (M[i + 1] > 225) s.push(L(i)); } if (p.length < 150 || s.length < 300) return null;
    p.sort((a, b) => a - b); s.sort((a, b) => a - b); const os = p[p.length * .2 | 0], cl = s[s.length * .55 | 0]; const mide = cl - os > 25 && os < cl * .5; // con pelo claro o foto muy oscura no se distingue lo rapado
    const lee = (u, v) => { const x = Math.round(u * N), y = Math.round((1 - v) * N); if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return null; let l = 0, h = 0, n = 0; for (let b = -4; b <= 4; b += 2) for (let a = -4; a <= 4; a += 2) { const j = ((y + b) * N + x + a) * 4; l += L(j); h += M[j]; n++; } return { pelo: h / n / 255, oscuro: Math.max(0, Math.min(1, (cl * .92 - l / n) / (cl * .92 - os * 1.1))) }; }; lee.mide = mide; return lee;
  }

  // Busca la cara con paciencia: foto entera, más cerca, acostada o de cabeza. Luego la vuelve a medir de cerca varias veces, sobre la foto original
  // y no sobre la copia reducida, con pequeños giros y al derecho y al revés, y se queda con la medida central: así cada punto queda firme.
  // Devuelve los puntos con la cara derecha y M, la matriz que lleva la foto original hasta ahí.
  async function leerFrente(c, img, e, luz) {
    let sube = luz.sube;
    const caja = (P) => { const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, l: Math.max(x1 - x0, y1 - y0) }; }, va = (M, P) => { const k = Math.hypot(M.a, M.b); return P.map(([x, y, z]) => [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f, z * k]); };
    const giro = (g, cx, cy, l, n) => new DOMMatrix().translate(n / 2, n / 2).scale(n / l).rotate(g * 180 / Math.PI).translate(-cx, -cy), inclinada = (P) => Math.atan2(P[263][1] - P[33][1], P[263][0] - P[33][0]);
    let M = new DOMMatrix().scale(e), P = null, falla = null, viejo = false, n = 1, dato = null; const L = Math.max(c.width, c.height);
    const leer = async (o, hondo) => { if (!viejo) try { return hondo === undefined ? leerCara(await conLimite(mirar(), 60000), o) : await buscarCara(o, hondo); } catch (x) { console.warn('Detector:', x); viejo = true; } const q = await detectar(o); return q && { P: q.map((p) => [p.x * o.width, p.y * o.height, p.z * o.width]), n: 1 }; };
    for (const hondo of [false, true]) { for (const g of [0, -Math.PI / 2, Math.PI / 2, Math.PI]) {
      const G = g ? giro(g, c.width / 2, c.height / 2, L, L) : new DOMMatrix(); let o = c; if (g) { o = lz(L); const x = o.getContext('2d'); x.fillStyle = '#888'; x.fillRect(0, 0, L, L); x.setTransform(G); x.drawImage(c, 0, 0); }
      let R = null; try { R = await leer(o, hondo); } catch (x) { falla = x; break; }
      if (R && Math.abs(inclinada(R.P)) > 1.1) { R = null; continue; } // la leyó acostada: se gira la foto y se busca otra vez
      if (R) { P = R.P; n = R.n; dato = R; M = G.multiply(M); break; }
    } if (P || falla) break; }
    if (!P) return { P: null, falla };
    if (sube > 1.06 && luz) { // la luz se vuelve a medir alrededor de la cara: lo que importa es ella, no el resto de la foto
      const b = caja(P), n = 240, o = lz(n), x = o.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#888'; x.fillRect(0, 0, n, n); x.setTransform(giro(0, b.cx, b.cy, b.l * 1.9, n).multiply(M)); x.drawImage(img, 0, 0); const q = emparejarLuz(o); if (q.sube < sube) { luz.sube = sube = q.sube; luz.alto = q.alto; }
    }
    { // un detector también 've' caras de cabeza: se lee de las dos formas y gana la que da lo mismo de cerca y de lejos
      const b = caja(P), g0 = inclinada(P), duda = async (g) => { const L = []; for (const z of [1.5, 2]) { const o = lz(512), x = o.getContext('2d', { willReadFrequently: true }), Q = giro(g, b.cx, b.cy, b.l * z, 512); x.imageSmoothingQuality = 'high'; x.setTransform(Q.multiply(M)); x.drawImage(img, 0, 0); x.resetTransform(); if (sube > 1.06) aclarar(o, sube); const R = await leer(o).catch(() => null); if (!R) return [9, null]; L.push(va(Q.inverse(), R.P)); } return [L[0].reduce((s, p, i) => s + Math.hypot(p[0] - L[1][i][0], p[1] - L[1][i][1]), 0) / 468 / b.l, L[0]]; };
      const [a, A] = await duda(-g0), [z, Z] = await duda(Math.PI - g0); if (Z && z < a) P = Z;
    }
    for (let vuelta = 0; vuelta < 2; vuelta++) { // se endereza y se mide; la segunda vez ya parte de una cara derecha y centrada
      const b0 = caja(P), g0 = inclinada(P); { const E = giro(-g0, b0.cx, b0.cy, 1, 1).translateSelf(0, 0); M = new DOMMatrix().translate(b0.cx, b0.cy).multiply(new DOMMatrix().translate(-.5, -.5)).multiply(E).multiply(M); P = va(new DOMMatrix().translate(b0.cx - .5, b0.cy - .5).multiply(E), P); }
      const b = caja(P), V = [], G = []; for (const [g, z, dx, es] of vuelta ? [[0, 1.45, 0], [.06, 1.6, .03], [-.06, 1.6, -.03], [0, 1.85, 0], [0, 1.6, 0, 1], [.04, 1.75, 0, 1], [-.04, 1.5, 0, 1]] : [[0, 1.6, 0], [0, 1.9, 0]]) try {
        const N = 1024, o = lz(N), x = o.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#888'; x.fillRect(0, 0, N, N); x.imageSmoothingQuality = 'high'; let Q = giro(g, b.cx + dx * b.l, b.cy, b.l * z, N); if (es) Q = new DOMMatrix([-1, 0, 0, 1, N, 0]).multiply(Q); x.setTransform(Q.multiply(M)); x.drawImage(img, 0, 0); x.resetTransform(); if (sube > 1.06) aclarar(o, sube);
        const R = await leer(o); if (!R) continue; if (es) R.P = ESPEJO.map((i) => R.P[i]); if (R.g) G.push(R); V.push(va(Q.inverse(), R.P)); await Tintas.turno();
      } catch { break; }
      if (V.length) P = P.map((_, i) => [0, 1, 2].map((q) => { const v = V.map((p) => p[i][q]).sort((x, y) => x - y), h = v.length >> 1; return v.length % 2 ? v[h] : (v[h - 1] + v[h]) / 2; }));
      if (G.length) { const me = (f) => { const v = G.map(f).sort((x, y) => x - y); return v[v.length >> 1]; }; dato = { g: Object.fromEntries(Object.keys(G[0].g).map((k) => [k, me((R) => R.g[k])])), pose: G[0].pose && { gira: G[0].pose.gira, sube: G[0].pose.sube } }; }
    }
    return { P, M, n, ...dato && { gesto: dato.g, pose: dato.pose } };
  }
  // pareja de cada punto al otro lado de la cara, para medir también con la foto al revés
  const ESPEJO = [0,1,2,248,4,5,6,249,8,9,10,11,12,13,14,15,16,17,18,19,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,265,266,267,268,269,270,271,272,273,274,275,276,277,278,279,280,281,282,283,284,285,286,287,288,289,290,291,292,293,294,295,296,297,298,299,300,301,302,303,304,305,306,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,94,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,354,355,356,357,358,359,360,361,362,363,364,365,366,367,368,369,370,371,372,373,374,375,376,377,378,379,151,152,380,381,382,383,384,385,386,387,388,389,390,164,391,392,393,168,394,395,396,397,398,399,175,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,416,417,418,195,419,197,420,199,200,421,422,423,424,425,426,427,428,429,430,431,432,433,434,435,436,437,438,439,440,441,442,443,444,445,446,447,448,449,450,451,452,453,454,455,456,457,458,459,460,461,462,463,464,465,466,467,3,7,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130,131,132,133,134,135,136,137,138,139,140,141,142,143,144,145,146,147,148,149,150,153,154,155,156,157,158,159,160,161,162,163,165,166,167,169,170,171,172,173,174,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,196,198,201,202,203,204,205,206,207,208,209,210,211,212,213,214,215,216,217,218,219,220,221,222,223,224,225,226,227,228,229,230,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,247];
  function aclarar(c, sube) { const x = c.getContext('2d', { willReadFrequently: true }), I = x.getImageData(0, 0, c.width, c.height), D = I.data, T = Uint8ClampedArray.from({ length: 256 }, (_, i) => { const v = i * sube; return v < 205 ? v : 205 + 50 * (1 - Math.exp(-(v - 205) / 50)); }); for (let i = 0; i < D.length; i++) if (i % 4 < 3) D[i] = T[D[i]]; x.putImageData(I, 0, 0); }
  // Corrige una foto oscura o con luz muy amarilla o azul. Se guía por lo más claro de toda la foto, no por la piel: así no aclara a una persona morena.
  function emparejarLuz(c) {
    const x = c.getContext('2d', { willReadFrequently: true }), I = x.getImageData(0, 0, c.width, c.height), D = I.data, H = new Uint32Array(256), L = (i) => D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11; let n = 0;
    for (let i = 0; i < D.length; i += 28) { if (D[i] === 136 && D[i + 1] === 136 && D[i + 2] === 136) continue; H[L(i) | 0]++; n++; }
    const pc = (p) => { let s = 0, v = 0; while (v < 255 && (s += H[v]) < n * p) v++; return v; }, alto = pc(.96), sube = alto < 140 ? Math.min(4, 205 / Math.max(45, alto)) : 1, s = [0, 0, 0]; let k = 0;
    for (let i = 0; i < D.length; i += 28) { const l = L(i), a = Math.max(D[i], D[i + 1], D[i + 2]), b = Math.min(D[i], D[i + 1], D[i + 2]); if (l < alto * .86 || a > 250 || (a - b) / a > .3) continue; for (let q = 0; q < 3; q++) s[q] += D[i + q]; k++; }
    const g = [1, 1, 1]; if (k > n * .01) { const m = (s[0] + s[1] + s[2]) / 3; for (let q = 0; q < 3; q++) g[q] = Math.max(.88, Math.min(1.14, 1 + (m / s[q] - 1) * .7)); }
    if (sube > 1.06) aclarar(c, sube);
    return { alto, sube, g };
  }
  // Deja la cara con luz pareja, como si la foto fuera de estudio. Compara cada punto con su espejo al otro lado de la cara:
  // la piel (y la barba) es igual en los dos, así que la diferencia es sombra y se quita. Luego baja los brillos y corrige el tinte sin volver gris la piel.
  function pulir(c, cara, g) {
    const N = c.width, e = N / 640, x = c.getContext('2d', { willReadFrequently: true }), I = x.getImageData(0, 0, N, N), D = I.data, lum = (j) => D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11, G = 48;
    const A = cara[10], B = cara[152], al = Math.hypot(B[0] - A[0], B[1] - A[1]), v = [(B[0] - A[0]) / al, (B[1] - A[1]) / al], h = [v[1], -v[0]], eje = [10, 168, 4, 152].map((i) => { const q = cara[i]; return [((q[0] - A[0]) * v[0] + (q[1] - A[1]) * v[1]) / al, (q[0] - A[0]) * h[0] + (q[1] - A[1]) * h[1]]; });
    const centro = (t) => { t = Math.max(0, Math.min(1, t)); for (let i = 1; i < eje.length; i++) if (t <= eje[i][0] || i === eje.length - 1) { const [a, b] = [eje[i - 1], eje[i]], k = Math.min(1, Math.max(0, (t - a[0]) / ((b[0] - a[0]) || 1))); return a[1] + (b[1] - a[1]) * k; } };
    // ancho de la cara a cada altura, medido por lado con el óvalo
    const W = [1, -1].map((s) => { const o = OVALO.map((i) => { const q = cara[i], t = ((q[0] - A[0]) * v[0] + (q[1] - A[1]) * v[1]) / al; return [t, ((q[0] - A[0]) * h[0] + (q[1] - A[1]) * h[1] - centro(t)) * s]; }).filter((q) => q[1] > 2).sort((a, b) => a[0] - b[0]); return (t) => { t = Math.max(.22, Math.min(.8, t)); let i = o.findIndex((q) => q[0] >= t); if (i < 0) i = o.length - 1; const b = o[i], a = o[Math.max(0, i - 1)], k = b[0] > a[0] ? Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))) : 1; return Math.max(14, a[1] + (b[1] - a[1]) * k); }; });
    const pto = (t, u) => { const w = centro(t) + u * W[u > 0 ? 0 : 1](t); return [A[0] + v[0] * al * t + h[0] * w, A[1] + v[1] * al * t + h[1] * w]; };
    const M = [0, 1].map(() => new Float32Array(G * G)); for (let s = 0; s < 2; s++) for (let i = 0; i < G; i++) for (let k = 0; k < G; k++) { const [X, Y] = pto((i + .5) / G, (k + .5) / G * .97 * (s ? -1 : 1)); let t = 0, n = 0; for (let b = -4; b <= 4; b += 2) for (let a = -4; a <= 4; a += 2) { const xx = Math.round((X + a) * e), yy = Math.round((Y + b) * e); if (xx < 0 || yy < 0 || xx >= N || yy >= N) continue; t += Math.log(lum((yy * N + xx) * 4) + 6); n++; } M[s][i * G + k] = n ? t / n : 4; }
    const difu = (Q, n) => { for (let w = 0; w < n; w++) { const R = Q.slice(); for (let i = 0; i < G; i++) for (let k = 0; k < G; k++) { let t = 0, c = 0; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = i + a, z = Math.abs(k + b); if (y < 0 || y >= G || z >= G) continue; t += Q[y * G + z]; c++; } R[i * G + k] = t / c; } Q = R; } return Q; };
    const cru = M[0].map((q, i) => Math.max(-1.3, Math.min(1.3, q - M[1][i]))), fr = Math.round(G * .2); for (let k = 0; k < G; k++) { let t = 0; for (let i = fr; i < fr + 4; i++) t += cru[i * G + k] / 4; for (let i = 0; i < fr; i++) cru[i * G + k] = t; } // arriba manda la frente: el pelo no es igual a los dos lados
    const dif = difu(cru, 16), sombra = dif.reduce((s, q) => s + Math.abs(q), 0) / dif.length, en = (Q, t, u) => { const y = Math.max(0, Math.min(G - 1.001, t * G - .5)), z = Math.max(0, Math.min(G - 1.001, u / .97 * G - .5)), a = y | 0, b = z | 0, p = y - a, q = z - b; return (Q[a * G + b] * (1 - q) + Q[a * G + b + 1] * q) * (1 - p) + (Q[(a + 1) * G + b] * (1 - q) + Q[(a + 1) * G + b + 1] * q) * p; };
    for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) {
      const a = X / e - A[0], b = Y / e - A[1], t = (a * v[0] + b * v[1]) / al; if (t < -.45 || t > 1.45) continue; const w = a * h[0] + b * h[1] - centro(t), tt = Math.max(0, Math.min(1, t)), u = Math.abs(w) / W[w > 0 ? 0 : 1](tt), f = paso(1.5, 1.02, u) * paso(1.4, 1.05, t) * paso(-.42, -.05, t); if (f <= 0) continue;
      const q = en(dif, tt, Math.min(.96, u)) * (w > 0 ? 1 : -1) * paso(0, .16, u), k = Math.exp(-q * (q < 0 ? .72 : .3) * f), j = (Y * N + X) * 4; for (let z = 0; z < 3; z++) D[j + z] *= k;
    }
    let m = medirColores(I, cara).rgb; const r0 = m[0] / m[1], b0 = m[1] / m[2]; let s = 0; // tinte: se corrige solo hasta donde la piel sigue siendo piel
    for (let k = 1; k > 0; k -= .1) { const z = g.map((q) => 1 + (q - 1) * k), rg = r0 * z[0] / z[1], gb = b0 * z[1] / z[2]; if ((rg >= 1.2 || rg >= r0) && (gb >= 1.16 || gb >= b0)) { s = k; break; } }
    const z = g.map((q) => 1 + (q - 1) * s); { const rg = r0 * z[0] / z[1], gb = b0 * z[1] / z[2]; if (rg < 1.16) { const k = Math.sqrt(1.16 / Math.max(1, rg)); z[0] *= k; z[2] /= k; } if (gb < 1.12) z[2] *= Math.max(.82, gb / 1.12); }
    m = m.map((q, i) => q * z[i]); const lm = m[0] * .3 + m[1] * .59 + m[2] * .11, lim = lm * 1.1;
    for (let j = 0, i = 0; i < N * N; i++, j += 4) {
      const X = i % N / e, Y = (i / N | 0) / e, t = ((X - A[0]) * v[0] + (Y - A[1]) * v[1]) / al; for (let q = 0; q < 3; q++) D[j + q] = D[j + q] * z[q]; if (t < -.1 || t > 1.1) continue;
      const l = lum(j); if (l > lim) { const w = (X - A[0]) * h[0] + (Y - A[1]) * h[1] - centro(t), u = Math.abs(w) / W[w > 0 ? 0 : 1](Math.max(0, Math.min(1, t))), f = paso(1.12, .9, u) * paso(1.1, .95, t) * paso(-.1, .12, t); if (f <= 0) continue; const ojo = OJOS.some(([ox, oy, r]) => (X - cara[ox][0]) ** 2 + (Y - cara[ox][1]) ** 2 < (Math.hypot(cara[oy][0] - cara[r][0], cara[oy][1] - cara[r][1]) * .62) ** 2); if (ojo) continue; const n = lim + (l - lim) * .42, k = n / l, mez = Math.min(.6, (l - lim) / lim) * f; for (let q = 0; q < 3; q++) D[j + q] = D[j + q] * (1 + (k - 1) * f) * (1 - mez) + m[q] / lm * n * mez; }
    }
    x.putImageData(I, 0, 0); return sombra;
  }
  const OJOS = [[159, 33, 133], [145, 33, 133], [386, 362, 263], [374, 362, 263], [13, 61, 291]];
  // Qué le falta a la foto para que la cara salga mejor. Cada aviso dice qué hacer.
  function revisar(o, cara, ancho, luz, F = {}) {
    const N = o.width, e = N / 640, D = o.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, N, N).data, L = (x, y) => { const j = ((y | 0) * N + (x | 0)) * 4; return D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11 || 0; }, di = (a, b) => Math.hypot(cara[a][0] - cara[b][0], cara[a][1] - cara[b][1]), av = [];
    const zona = (is) => { let s = 0, n = 0; for (const i of is) for (let y = -6; y <= 6; y += 3) for (let x = -6; x <= 6; x += 3) { s += L(cara[i][0] * e + x, cara[i][1] * e + y); n++; } return s / n; }, iz = zona([50, 101, 118]), de = zona([280, 330, 347]);
    let s = 0, n = 0; for (const [a, b] of [[33, 133], [362, 263], [61, 291]]) { const x0 = Math.min(cara[a][0], cara[b][0]) * e, x1 = Math.max(cara[a][0], cara[b][0]) * e, y = (cara[a][1] + cara[b][1]) / 2 * e, h = (x1 - x0) * .3; for (let Y = y - h; Y < y + h; Y += 1) for (let X = x0; X < x1; X += 1) { s += Math.abs(L(X - 1, Y) + L(X + 1, Y) + L(X, Y - 1) + L(X, Y + 1) - 4 * L(X, Y)); n++; } }
    const nitida = s / n / Math.max(30, (iz + de) / 2) * 100, ge = F.gesto, po = F.pose, gira = (cara[1][0] - (cara[234][0] + cara[454][0]) / 2) / di(234, 454), boca = di(13, 14) / di(10, 152), ojos = (di(159, 145) + di(386, 374)) / (di(33, 133) + di(263, 362));
    const A = accesorios, lente = A ? Math.max(...[[168, 6], [226, 226], [446, 446], [193, 417]].map(([a, b]) => { const x = (cara[a][0] + cara[b][0]) / 2, y = (cara[a][1] + cara[b][1]) / 2; return A.m[(y / 640 * A.h | 0) * A.w + (x / 640 * A.w | 0)] || 0; })) : 0;
    if (ancho < 230) av.push('La cara sale pequeña: toma la foto más cerca.');
    if (nitida < 1.6) av.push('La foto está borrosa: apoya el celular y enfoca los ojos.');
    if (luz.alto < 150) av.push('La foto está oscura: ponte frente a una ventana.');
    if (Math.min(iz, de) / Math.max(iz, de) < .62) av.push('Un lado de la cara quedó en sombra: busca luz de frente.');
    if (po ? Math.abs(po.gira) > 13 : Math.abs(gira) > .085) av.push('La cabeza está girada: mira derecho a la cámara.');
    if (po && Math.abs(po.sube) > 17) av.push(po.sube > 0 ? 'La cámara está muy abajo o la cabeza muy arriba: ponla a la altura de los ojos.' : 'La cabeza está agachada: pon la cámara a la altura de los ojos.');
    if (ge ? ge.jawOpen > .2 : boca > .055) av.push('La boca está abierta: ciérrala para que los labios salgan bien.');
    else if (ge && (ge.mouthSmileLeft + ge.mouthSmileRight) / 2 > .5) av.push('Está sonriendo: con la cara seria queda más natural.');
    if (ge ? Math.min(ge.eyeBlinkLeft, ge.eyeBlinkRight) > .5 : ojos < .17) av.push('Los ojos salen casi cerrados.');
    if (lente > .45) av.push('Parece que tiene lentes: sin ellos los ojos quedan mejor.');
    if (F.n > 1) av.push('Hay varias personas: se usó la cara más grande.');
    return { av, nitida, gira, boca, ojos, lente, luz: luz.alto, sombra: Math.min(iz, de) / Math.max(iz, de) };
  }

  // Prepara la foto: la recorta alrededor de la cara y devuelve lo que el diseño necesita guardar.
  async function preparar(img, avance = () => {}) {
    const e = Math.min(1, 1800 / Math.max(img.width, img.height)), w0 = Math.round(img.width * e), h0 = Math.round(img.height * e); let w = w0, h = h0;
    let c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
    let P = null, error = null; avance('Buscando la cara…'); const luz = emparejarLuz(c);
    let F = {}; try { F = await leerFrente(c, img, e, luz); P = F.P; error = F.falla; } catch (x) { error = x; } if (error) console.warn('Rostro:', error);
    const N = 640, o = document.createElement('canvas'); o.width = o.height = N; const x = o.getContext('2d', { willReadFrequently: true });
    if (!P) {
      const m = Math.min(w, h); x.drawImage(c, (w - m) / 2, (h - m) / 2, m, m, 0, 0, N, N);
      return { foto: o.toDataURL('image/jpeg', .85), cara: null, mascara: '', recorte: null, fz: 1, fx: 0, fy: 0, motivo: error ? 'sinred' : 'sincara' };
    }
    const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, lado = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 1.75, k = N / lado;
    const cara = P.map(([a, b, z]) => [(a - cx) * k + N / 2, (b - cy) * k + N / 2, z * k].map((v) => Math.round(v * 10) / 10));
    const real = lado / Math.hypot(F.M.a, F.M.b), G = real > 1150 ? 1280 : 960, gr = lz(G), gx = gr.getContext('2d', { willReadFrequently: true }), kg = G / lado; gx.fillStyle = '#888'; gx.fillRect(0, 0, G, G); gx.imageSmoothingQuality = 'high'; // el recorte sale de la foto original, con toda su nitidez
    gx.setTransform(new DOMMatrix().scale(kg).translate(lado / 2 - cx, lado / 2 - cy).multiply(F.M)); gx.drawImage(img, 0, 0); gx.resetTransform(); if (luz.sube > 1.06) aclarar(gr, luz.sube);
    const crudo = lz(G); crudo.getContext('2d').drawImage(gr, 0, 0); pulir(gr, cara, luz.g); x.drawImage(gr, 0, 0, N, N); const m = medirColores(x.getImageData(0, 0, N, N), cara);
    avance('Midiendo la cara…', o, cara); const extra = await completar(gr, cara), calidad = revisar(crudo, cara, Math.hypot(P[234][0] - P[454][0], P[234][1] - P[454][1]) / Math.hypot(F.M.a, F.M.b), luz, F);
    avance('Armando la cabeza…');
    // encuadre automático para el boceto
    const A = cara[33], B = cara[263], dist = Math.hypot(A[0] - B[0], A[1] - B[1]), fz = Math.max(.6, Math.min(4, 46 / (dist / N * 136))), t = 136 * fz;
    return { avisos: calidad.av, calidad, foto: gr.toDataURL('image/jpeg', .86), cara, ...extra, piel: m.piel, pielFoto: m.piel, colorPelo: m.pelo, peinado: extra.mascara ? 'foto' : m.peinado, fz: +fz.toFixed(2), fx: Math.round(-((A[0] + B[0]) / 2 / N - .5) * t), fy: Math.round(-((A[1] + B[1]) / 2 / N - .5) * t) };
  }

  // Cámara en vivo: dice qué corregir en cada momento. Devuelve {ok, dice, P}.
  async function mirarVivo(c, lado) { // lado: ya hay foto de frente y se pide girar; signo = hacia dónde fue el giro anterior
    const R = leerCara(await mirar(), c); if (!R) return { dice: 'Pon la cara dentro del óvalo' }; const { P, g, pose } = R, N = c.width, al = Math.hypot(P[10][0] - P[152][0], P[10][1] - P[152][1]) / N, cx = (P[234][0] + P[454][0]) / 2 / N, cy = (P[10][1] + P[152][1]) / 2 / N;
    const D = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, N, N).data, lu = (is) => { let s = 0, n = 0; for (const i of is) for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const j = (((P[i][1] | 0) + y) * N + (P[i][0] | 0) + x) * 4; if (D[j] === undefined) continue; s += D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11; n++; } return s / (n || 1); }, a = lu([50, 101, 118]), b = lu([280, 330, 347]), in2 = Math.atan2(P[263][1] - P[33][1], P[263][0] - P[33][0]);
    if (lado && pose) { const s = Math.sign(pose.gira), a = Math.abs(pose.gira), otro = lado.signo && s === lado.signo && a > 12; const t = otro ? 'Ahora hacia el otro lado' : a < 26 ? (lado.signo ? 'Ahora gira hacia el otro lado' : 'Gira la cabeza despacio hacia un lado') : a > 52 ? 'Un poco menos' : Math.abs(pose.sube) > 20 ? 'No inclines la cabeza' : ''; return { ok: !t, dice: t || 'Ahí, quédate quieto', signo: s, P }; }
    const dice = al < .42 ? 'Acércate un poco' : al > .74 ? 'Aléjate un poco' : Math.abs(cx - .5) > .09 || Math.abs(cy - .5) > .11 ? 'Centra la cara en el óvalo' : pose && Math.abs(pose.gira) > 8 ? 'Mira derecho a la cámara' : pose && Math.abs(pose.sube) > 14 ? (pose.sube > 0 ? 'Baja un poco el mentón' : 'Sube un poco el mentón') : Math.abs(in2) > .12 ? 'Endereza la cabeza' : Math.max(a, b) < 55 ? 'Falta luz: ponte frente a una ventana' : Math.min(a, b) / Math.max(a, b) < .5 ? 'Un lado está en sombra: gira hacia la luz' : g.jawOpen > .15 ? 'Cierra la boca' : (g.mouthSmileLeft + g.mouthSmileRight) / 2 > .55 ? 'Sin sonreír, cara tranquila' : Math.min(g.eyeBlinkLeft, g.eyeBlinkRight) > .5 ? 'Abre los ojos' : '';
    return { ok: !dice, dice: dice || 'Perfecto, quédate quieto', P };
  }

  // Semejanza (giro, escala y traslado) que mejor lleva los puntos A sobre B. Método de Horn.
  function alinear(A, B) {
    const n = A.length, m = (P) => [0, 1, 2].map((q) => P.reduce((s, p) => s + p[q], 0) / n), a = m(A), b = m(B), S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let va = 0, vb = 0;
    for (let i = 0; i < n; i++) for (let r = 0; r < 3; r++) { const u = A[i][r] - a[r], v = B[i][r] - b[r]; va += u * u; vb += v * v; for (let c = 0; c < 3; c++) S[r][c] += u * (B[i][c] - b[c]); }
    const [[xx, xy, xz], [yx, yy, yz], [zx, zy, zz]] = S, t = Math.sqrt(va * vb) * 2;
    const K = [[xx + yy + zz + t, yz - zy, zx - xz, xy - yx], [yz - zy, xx - yy - zz + t, xy + yx, zx + xz], [zx - xz, xy + yx, yy - xx - zz + t, yz + zy], [xy - yx, zx + xz, yz + zy, zz - xx - yy + t]];
    let q = [1, .01, .01, .01]; for (let i = 0; i < 300; i++) { const r = K.map((f) => f.reduce((s, v, j) => s + v * q[j], 0)), l = Math.hypot(...r); q = r.map((v) => v / l); }
    const [w, x, y, z] = q, R = [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]], e = Math.sqrt(vb / va);
    return (p) => R.map((f, r) => b[r] + e * (f[0] * (p[0] - a[0]) + f[1] * (p[1] - a[1]) + f[2] * (p[2] - a[2])));
  }

  // Lleva la cara de la foto al tamaño del modelo.
  function encajar(cara, ref) {
    const n = cara.length, mx = cara.reduce((s, p) => s + p[0], 0) / n, my = cara.reduce((s, p) => s + p[1], 0) / n, A = cara.map(([x, y, z]) => { return [x - mx, my - y, -z]; }), f = alinear(A, ref.mp), o = f([0, 0, 0]), q = f([100, 0, 0]);
    return { A, f, mx, my, e: Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]) / 100 };
  }
  // Matriz que dice qué punto de la foto le toca a cada punto de la cabeza del modelo, visto de frente.
  function proyector(T, cara, P) { // mínimos cuadrados con los 468 puntos ya colocados
    const X = P.map((p) => [p[0], p[1] - 165, p[2], 1]), A = [0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => X.reduce((t, v) => t + v[i] * v[j], 0))), I = new T.Matrix4().set(...A.flat()).invert(), fila = (f) => new T.Vector4(...[0, 1, 2, 3].map((i) => X.reduce((t, v, n) => t + v[i] * f(cara[n]), 0))).applyMatrix4(I), u = fila((c) => c[0] / 640), v = fila((c) => 1 - c[1] / 640);
    return new T.Matrix4().set(u.x, u.y, u.z, u.w - u.y * 165, v.x, v.y, v.z, v.w - v.y * 165, 0, 0, 1, 0, 0, 0, 0, 1);
  }
  // Cuánto se mueve cada punto de la cara del modelo para parecerse a la foto (cm).
  function diferencias(cara, ref, ancho = 1) {
    const { A, f } = encajar(cara, ref);
    return A.map((p, i) => { const q = f(p), d = [q[0] * ancho - ref.p[i][0], q[1] - ref.p[i][1], (q[2] - ref.mp[i][2]) * .85], l = Math.hypot(...d), k = l > 5 ? 5 / l : 1; return d.map((v) => v * k); });
  }
  // Lleva esas diferencias a todos los vértices cercanos, apagándose hacia la nuca y el cuello.
  // Dónde está el iris dentro de cada ojo de la foto, medido desde el centro de los párpados y en anchos de ojo.
  // Busca el disco más oscuro dentro de la abertura; el párpado de arriba suele tapar un poco, así que se ayuda con el de abajo.
  function iris(foto, cara) {
    const N = 640, D = datos(foto, N).data, L = (x, y) => { const j = ((y | 0) * N + (x | 0)) * 4; return D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11; };
    return [[OJO_D, 33, 133, 159, 145], [OJO_I, 263, 362, 386, 374]].map(([an, a, b, t, u]) => {
      const A = cara[a], B = cara[b], w = Math.hypot(A[0] - B[0], A[1] - B[1]); if (w < 8) return [0, 0];
      const sx = B[0] > A[0] ? 1 : -1, ex = [(B[0] - A[0]) / w, (B[1] - A[1]) / w], ey = [-ex[1] * sx, ex[0] * sx], c = [(A[0] + B[0] + cara[t][0] + cara[u][0]) / 4, (A[1] + B[1] + cara[t][1] + cara[u][1]) / 4];
      const loc = (p) => [(p[0] - c[0]) * ex[0] + (p[1] - c[1]) * ex[1], (p[0] - c[0]) * ey[0] + (p[1] - c[1]) * ey[1]], pol = an.map((i) => loc(cara[i])), arr = loc(cara[t])[1], aba = loc(cara[u])[1];
      const dentro = (x, y) => { let s = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const [xi, yi] = pol[i], [xj, yj] = pol[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) s = !s; } return s; };
      const muestras = []; let lo = 1e9, hi = 0; const st = Math.max(.5, w / 60);
      for (let y = arr - 2; y <= aba + 2; y += st) for (let x = -w / 2; x <= w / 2; x += st) if (dentro(x, y)) { const l = L(c[0] + ex[0] * x + ey[0] * y, c[1] + ex[1] * x + ey[1] * y); muestras.push([x, y, l]); lo = Math.min(lo, l); hi = Math.max(hi, l); }
      if (muestras.length < 30 || hi - lo < 25) return [0, 0];
      const r = w * .21; let mejor = null, me = 1e9;
      for (let cy = arr - r * .2; cy <= aba + r * .2; cy += st) for (let cx = -w * .3; cx <= w * .3; cx += st) { let s = 0, n = 0; for (const [x, y, l] of muestras) if ((x - cx) ** 2 + (y - cy) ** 2 < r * r) { s += l; n++; } if (n < muestras.length * .12) continue; const v = s / n + (hi - lo) * .25 * (Math.abs(cy - (aba - r * .9)) / r) ** 2; if (v < me) { me = v; mejor = [cx, cy]; } }
      if (!mejor) return [0, 0];
      const ox = Math.max(-.2, Math.min(.2, mejor[0] / w)), oy = Math.max(-.14, Math.min(.14, mejor[1] / w)); return [ex[0] * ox + ey[0] * oy, ex[1] * ox + ey[1] * oy];
    });
  }
  function mover(base, D, ref, rigido, hondo = 1, ir = null) {
    const o = new Float32Array(base), P = ref.p, n = P.length, ox = OVALO.map((i) => P[i]), mx = ox.reduce((s, p) => s + p[0], 0) / ox.length, my = ox.reduce((s, p) => s + p[1], 0) / ox.length, rx = Math.max(...ox.map((p) => p[0])) - mx, ry = Math.max(...ox.map((p) => p[1])) - my, frente = Math.min(...ox.map((p) => p[2])) - .5;
    const en = (x, y, z, s) => { let a = 0, b = 0, c = 0, w = 0, m = 1e9; for (let i = 0; i < n; i++) { const r = (P[i][0] - x) ** 2 + (P[i][1] - y) ** 2 + (P[i][2] - z) ** 2; if (r < m) m = r; } for (let i = 0; i < n; i++) { const r = (P[i][0] - x) ** 2 + (P[i][1] - y) ** 2 + (P[i][2] - z) ** 2, g = Math.exp((m - r) / (2 * s * s)); a += D[i][0] * g; b += D[i][1] * g; c += D[i][2] * g; w += g; } const f = Math.exp(-m / 16) / w; return [a * f, b * f, c * f]; };
    if (rigido) { // cada ojo se mueve entero, sin deformarse
      for (const s of [-1, 1]) { const ids = []; let c = [0, 0, 0]; for (let i = 0; i < base.length; i += 3) if (Math.sign(base[i]) === s && base[i + 2] > ref.ojoZ) { ids.push(i); for (let q = 0; q < 3; q++) c[q] += base[i + q]; } if (!ids.length) continue; c = c.map((v) => v / ids.length); const anillo = s < 0 ? [33, 133, 159, 145] : [263, 362, 386, 374], d = [0, 1, 2].map((q) => anillo.reduce((t, j) => t + D[j][q], 0) / 4); if (ir) { const k = s < 0 ? 0 : 1, p = (j) => [0, 1].map((q) => P[j][q] + D[j][q]), w = Math.hypot(p(anillo[0])[0] - p(anillo[1])[0], p(anillo[0])[1] - p(anillo[1])[1]); d[0] += ir[k][0] * w; d[1] -= ir[k][1] * w; } for (const i of ids) { for (let q = 0; q < 3; q++) o[i + q] += d[q]; o[i + 2] -= 1.6 * hondo; } }
      return o;
    }
    for (let i = 0; i < base.length; i += 3) { const d = en(base[i], base[i + 1], base[i + 2], .75); o[i] += d[0]; o[i + 1] += d[1]; o[i + 2] += d[2]; if (base[i + 2] > frente) o[i + 2] -= .55 * hondo * (1 - paso(.72, .95, Math.hypot((base[i] - mx) / rx, (base[i + 1] - my) / ry))); }
    return o;
  }

  // Pega la piel de la foto sobre la textura de la cabeza, triángulo por triángulo.
  function vestir(x, foto, cara, ref, N) {
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), e = foto.width / 640;
    const U = ref.p.map((p) => [p[3] * N, (1 - p[4]) * N]), T = ref.tri;
    for (let i = 0; i < T.length; i += 3) {
      const s = [cara[T[i]], cara[T[i + 1]], cara[T[i + 2]]], d = [U[T[i]], U[T[i + 1]], U[T[i + 2]]];
      const det = (s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[2][0] - s[0][0]) * (s[1][1] - s[0][1]); if (Math.abs(det) < 1e-3) continue;
      const M = [0, 1].map((q) => { const a = d[1][q] - d[0][q], b = d[2][q] - d[0][q], u = (a * (s[2][1] - s[0][1]) - b * (s[1][1] - s[0][1])) / det, v = (b * (s[1][0] - s[0][0]) - a * (s[2][0] - s[0][0])) / det; return [u, v, d[0][q] - u * s[0][0] - v * s[0][1]]; });
      const mx = (d[0][0] + d[1][0] + d[2][0]) / 3, my = (d[0][1] + d[1][1] + d[2][1]) / 3;
      g.save(); g.beginPath(); // un poco más grande para que no se vean uniones
      d.forEach(([a, b], j) => { const l = Math.hypot(a - mx, b - my) || 1, k = 1 + 1.6 / l; g[j ? 'lineTo' : 'moveTo'](mx + (a - mx) * k, my + (b - my) * k); });
      g.clip(); g.setTransform(M[0][0], M[1][0], M[0][1], M[1][1], M[0][2], M[1][2]); g.drawImage(foto, 0, 0, foto.width / e, foto.height / e); g.restore();
    }
    // borde difuminado siguiendo el óvalo de la cara
    const n = 48, m = document.createElement('canvas'); m.width = m.height = n; const y = m.getContext('2d'), ov = OVALO.map((i) => U[i]), cx = ov.reduce((s, p) => s + p[0], 0) / ov.length, cy = ov.reduce((s, p) => s + p[1], 0) / ov.length;
    y.beginPath(); ov.forEach(([a, b], j) => y[j ? 'lineTo' : 'moveTo']((cx + (a - cx) * .86) * n / N, (cy + (b - cy) * .88) * n / N)); y.fill();
    g.globalCompositeOperation = 'destination-in'; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, N, N);
    x.drawImage(c, 0, 0);
  }
  // barba que sigue por debajo de la mandíbula
  function barbaBaja(x, N, c) {
    const S = N / 800, g = x.createRadialGradient(0, 0, .35, 0, 0, 1); g.addColorStop(0, `rgba(${c.map(Math.round)},.8)`); g.addColorStop(1, `rgba(${c.map(Math.round)},0)`);
    x.save(); x.setTransform(105 * S, 0, 0, 46 * S, 400 * S, 372 * S); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore();
    for (let i = 0; i < 2600; i++) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()), X = (400 + Math.cos(a) * r * 98) * S, Y = (372 + Math.sin(a) * r * 42) * S, k = .5 + Math.random() * 1.1; x.strokeStyle = `rgba(${c.map((v) => Math.round(v * k))},${.55 * (1 - r * r)})`; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (Math.random() - .5) * 12, Y + 8 + Math.random() * 14); x.stroke(); }
  }
  // Dice en qué puntos de la cara hay barba en la foto, y de qué color.
  function lectorBarba(foto, cara) {
    const N = 640, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(foto, 0, 0, N, N); const im = x.getImageData(0, 0, N, N), D = im.data, m = medirColores(im, cara), L = m.rgb[0] * .3 + m.rgb[1] * .59 + m.rgb[2] * .11;
    let n = 0, t = 0; const luz = (X, Y) => { const j = ((Math.max(0, Math.min(N - 1, Y | 0))) * N + Math.max(0, Math.min(N - 1, X | 0))) * 4; return [D[j], D[j + 1], D[j + 2]]; };
    for (const i of [199, 175, 152, 171, 396, 57, 287, 164, 167, 393, 135, 364, 200, 18]) { const q = luz(...cara[i]); t++; if (q[0] * .3 + q[1] * .59 + q[2] * .11 < L * .55) n++; }
    if (n < 4) return null; const baja = [199, 175, 152, 171, 396, 135, 364, 200].filter((i) => { const q = luz(...cara[i]); return q[0] * .3 + q[1] * .59 + q[2] * .11 < L * .6; }).length / 8;
    const lee = (id, k) => { const X = id.reduce((s, j, e) => s + cara[j][0] * k[e], 0), Y = id.reduce((s, j, e) => s + cara[j][1] * k[e], 0); let s = [0, 0, 0], q = 0; for (let j = -3; j <= 3; j += 3) for (let i = -3; i <= 3; i += 3) { const p = luz(X + i, Y + j); for (let e = 0; e < 3; e++) s[e] += p[e]; q++; } s = s.map((v) => v / q); const l = s[0] * .3 + s[1] * .59 + s[2] * .11, f = 1 - paso(.27, .5, l / L); return f < .05 ? null : { c: s.map((v) => v * .9), fuerza: f }; }; lee.baja = baja; return lee;
  }
  return { mirarVivo, listoVivo: mirar, poros, prepararLado, texturaLado, lectorPelo, alinear, proyector, completar, texturaCabeza, mallaCabeza, lectorBarba, preparar, diferencias, mover, iris, vestir, tratar, malla, barbaBaja, medirColores, MEJILLAS };
})();
