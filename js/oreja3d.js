// OREJA 3D: pabellón esculpido (borde, pliegue interior, hueco, trago y lóbulo) colocado a la altura de las cejas y la nariz.
const Oreja3D = (() => {
  // contorno visto de lado, con la cara hacia la derecha; alto total = 1
  const C = [[-.02, .5], [-.16, .465], [-.265, .35], [-.305, .18], [-.285, 0], [-.225, -.17], [-.15, -.32], [-.075, -.45], [.01, -.5], [.085, -.465], [.12, -.37], [.13, -.25], [.14, -.12], [.15, .02], [.15, .17], [.145, .31], [.085, .445]];
  const CENTRO = [-.05, -.02], A = 120, R = 34;
  const contorno = (t) => { const n = C.length, f = t * n, i = Math.floor(f), u = f - i, p = [-1, 0, 1, 2].map((k) => C[(i + k + n) % n]); return [0, 1].map((q) => .5 * (2 * p[1][q] + (p[2][q] - p[0][q]) * u + (2 * p[0][q] - 5 * p[1][q] + 4 * p[2][q] - p[3][q]) * u * u + (3 * p[1][q] - p[0][q] - 3 * p[2][q] + p[3][q]) * u ** 3)); };
  const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const aLinea = (L, x, y) => { let m = 9; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - (c - a) * t, y - b - (d - b) * t)); } return m; };
  const g = (d, w) => Math.exp(-((d / w) ** 2));
  const PLIEGUE = [[-.02, .33], [-.11, .24], [-.155, .1], [-.145, -.05], [-.095, -.17], [-.03, -.215]], RAMA = [[.07, .2], [-.04, .185], [-.13, .13]], RAIZ = [[.15, .2], [.09, .1], [.0, .055]];
  function relieve(x, y, d) { // altura y sombra de cada punto; d = distancia al borde
    const aro = suave(-.36, -.2, y) * (1 - suave(.06, .14, x) * (1 - suave(.2, .36, y))), hueco = g(Math.hypot((x - .03) / 1, (y + .045) / 1.25), .105), surco = g(d - .085, .03) * aro;
    const h = .4 * g(d - .03, .036) * aro - .12 * surco + .34 * g(aLinea(PLIEGUE, x, y), .042) + .2 * g(aLinea(RAMA, x, y), .032) + .2 * g(aLinea(RAIZ, x, y), .03) - .62 * hueco + .3 * g(Math.hypot(x - .115, (y + .035) / 1.5), .042) + .2 * g(Math.hypot(x + .015, y + .225), .045) + .16 * g(Math.hypot(x - .0, (y + .38) / 1.1), .1);
    return [h, 1 - .5 * hueco - .24 * surco - .12 * g(Math.hypot(x + .03, y - .24), .05)];
  }
  const hecho = []; // el relieve es el mismo en todas las orejas: se calcula una vez
  // P: puntos de la cara ya colocados; K: cráneo. Devuelve las dos orejas en una sola geometría.
  function crear(T, P, K) {
    const arriba = (P[105][1] + P[334][1]) / 2 + .1, abajo = P[2][1] - .5, alto = Math.max(5.9, Math.min(6.7, arriba - abajo)), cy = (arriba + abajo) / 2, cz = K.c[2] - .9, pos = [], col = [], ind = [];
    const borde = Array.from({ length: A }, (_, i) => contorno(i / A)), dist = (x, y) => { let m = 9; for (let i = 0; i < A; i++) { const [a, b] = borde[i], [c, d] = borde[(i + 1) % A], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - (c - a) * t, y - b - (d - b) * t)); } return m; };
    const piel = (y, z) => { const dy = (y - K.c[1]) * (y < K.c[1] ? .62 : 1) / K.r[1], dz = (z - K.c[2]) / K.r[2]; return K.r[0] * Math.sqrt(Math.max(.1, 1 - dy * dy - dz * dz)); };
    const base = piel(cy + .5, cz + 1), ab = .34, inc = -.16; // cuánto se abre y cuánto se inclina hacia atrás
    for (const s of [-1, 1]) {
      const b0 = pos.length / 3, N = R + 5;
      for (let k = 0; k <= N; k++) for (let a = 0; a < A; a++) {
        const f = Math.min(1, k / R), [bx, by] = borde[a]; let x = CENTRO[0] + (bx - CENTRO[0]) * f, y = CENTRO[1] + (by - CENTRO[1]) * f, c = hecho[k * A + a] ||= { r: relieve(x, y, dist(x, y)), d: -1 }, [h, l] = c.r;
        if (k > R) { const e = (k - R) / 5; h += -.12 * Math.min(1, e * 2) - 1.5 * e * e; x += (CENTRO[0] + .08 - x) * .42 * e * e + (x - CENTRO[0]) * .03 * Math.sin(e * 3.14); y += (CENTRO[1] - y) * .3 * e * e; l *= 1 - .4 * e; } // el borde da la vuelta hacia la cabeza
        const frente = suave(.07, .15, x) * suave(-.5, -.3, y); h *= 1 - frente * .75;
        const X = x * alto, Y = y * alto, fr = .15 * alto - X, sale = h + fr * Math.sin(ab) * .95 + .12 - frente * .3, z1 = -fr * Math.cos(ab) + .15 * alto, zi = z1 * Math.cos(inc) + Y * Math.sin(inc), yi = Y * Math.cos(inc) - z1 * Math.sin(inc);
        pos.push(s * (base - (base - piel(cy + yi, cz + zi)) * suave(-.6, -.1, -fr / alto) + sale), cy + yi, cz + zi + .6); const rojo = 1 + .05 * suave(.1, 0, c.d < 0 ? c.d = dist(x, y) : c.d); col.push(l * rojo, l * (.96 + .04 * l), l * (.93 + .07 * l));
      }
      for (let k = 0; k < N; k++) for (let a = 0; a < A; a++) { const p = b0 + k * A + a, q = b0 + k * A + (a + 1) % A, u = p + A, v = q + A; s > 0 ? ind.push(p, u, q, q, u, v) : ind.push(p, q, u, q, v, u); }
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('color', new T.Float32BufferAttribute(col, 3)); G.setIndex(ind); G.computeVertexNormals();
    return G;
  }
  return { crear };
})();
