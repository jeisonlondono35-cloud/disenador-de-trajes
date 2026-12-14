// Forma real de cada lugar: convierte la foto de 360° en un cuarto con piso, paredes y muebles de pie.
// Los ángulos son grados dentro de la foto: [rumbo, caída bajo el horizonte]. La distancia sale de la altura de la cámara.
// pared = donde la pared toca el piso; cosas = muebles: b borde de abajo, t borde de arriba, d caída de las patas (si no es b), oscuro = solo lo oscuro se recorta (hojas)
// persona = [rumbo, centímetros] hacia donde se para la persona, para que quede en lo despejado
const Lugar3D = (() => {
  const ALTO = 165, G = Math.PI / 180;
  const FORMAS = {
    lounge: {
      techo: 290, persona: [185, 115],
      pared: [[0, 15], [12, 14], [20, 12], [60, 11], [100, 11], [112, 15], [121, 18], [122, 22], [137, 22], [138, 17], [150, 16], [175, 15], [180, 20], [188, 20], [195, 17], [205, 12], [212, 9], [265, 9], [290, 13], [305, 15], [321, 17], [324, 20], [348, 18]],
      cosas: [
        { b: [[244, 12.5], [248.5, 17], [255, 15]], t: [[244, 10.5], [255, 12]], d: 16 }, { b: [[260, 10], [261, 15.5], [270, 15.5], [271.5, 5]], t: [[260, 8], [266, 5.5], [268, 4], [271.5, 4]], d: 15.5 },
        { b: [[268, 18], [272, 20], [285, 19]], t: [[268, 17], [274, 14], [285, 14]], d: 19 }, { b: [[369, 16], [376, 18], [388, 13]], t: [[369, 14.5], [374, 11], [388, 11.5]], d: 17 },
        { b: [[419, 9], [421, 15.5], [432, 15], [441, 12]], t: [[419, 7.5], [421, 4.7], [436, 4.5], [441, 8]], d: 15.5 }, { b: [[292, 13.5], [297, 19], [306, 20], [309.5, 15]], t: [[292, 12], [297, 5.5], [309.5, 6]], d: 19.5 },
        { b: [[219, 15.5], [235, 15.5]], t: [[219, 13.5], [223, 10.5], [234, 10.5], [235, 14]], d: 21 }, { b: [[151, 21], [158, 22], [178, 19.5]], t: [[151, 4], [178, 8]] },
        { b: [[193.5, 8], [195.5, 20], [200, 20.5], [209, 22.5], [211, 18], [218, 13.5]], t: [[193.5, 7], [197, 6], [206, 5], [210, 8], [218, 9.5]], d: [[193.5, 20], [209, 22.5], [218, 14]] },
        { b: [[284, 17.5], [286, 22.5], [302, 25.5], [306.5, 17]], t: [[284, 16.5], [288, 14.5], [306.5, 15.5]], d: 24 }, { b: [[310.5, 23], [312, 24.5], [321, 24]], t: [[310.5, 14], [313, 12.5], [321, 12.5]] },
        { b: [[387.5, 26], [410.5, 28]], t: [[387.5, 15], [390, 14], [398, 9.5], [402, 6.5], [409, 7.5], [410.5, 9]] },
        { b: [[344, 12], [346, 21], [352, 25], [360, 29], [370, 34], [377, 38], [380, 33], [387.5, 28], [389.5, 20]], t: [[344, 10], [350, 10], [353, 9], [358, 13], [363, 14], [365, 11], [374, 18], [380, 18], [384, 17], [387, 16.5], [389.5, 18]], d: [[344, 21], [377, 36], [389.5, 28]] },
        { b: [[219, 15.5], [220.5, 24], [222, 30], [234, 30], [236, 22], [237, 16]], t: [[219, 14.5], [237, 14.7]], d: 30 },
        { b: [[429, 17], [430.5, 27], [442, 34.5], [455, 29], [465, 22], [469, 19]], t: [[429, 16], [432, 15], [437, 15], [438, 11.5], [443, 11], [450, 10], [457, 9], [469, 7.5]], d: [[429, 27], [442, 34], [469, 19]] },
        { b: [[114.5, 38], [125, 39], [135.5, 41]], t: [[114.5, 18], [122, 13], [135.5, 13]] }, { b: [[325, 47.5], [335, 47], [349.3, 43.5]], t: [[325, 11], [333, 11], [340, 16], [349.3, 23]] },
        { b: [[251.5, 30], [253, 33], [262, 40], [270, 45], [280, 49], [290, 51.5], [300, 53.2], [311, 54], [313.5, 53], [315, 45]], t: [[251.5, 14], [258, 15], [263, 13.5], [271, 20], [280, 20], [288, 23.5], [297, 25], [309, 27.5], [311, 24], [313, 23.5], [315, 23.5]], d: [[251.5, 32], [262, 40], [270, 45], [290, 51.5], [315, 53]] }]
    },
    capilla: {
      techo: 420, persona: [300, 70],
      pared: [[0, 14], [20, 13], [40, 12], [90, 14], [107, 17], [109, 21], [127, 23], [140, 25], [175, 28], [251, 28.5], [270, 25.5], [290, 23], [308, 22], [309.5, 15], [330, 14]],
      cosas: [
        { b: [[40, 30], [60, 31.5], [75, 32.5], [98.5, 34]], t: [[40, 9], [98.5, 9]] }, { b: [[100, 28], [109, 28]], t: [[100, 9], [109, 9]] }, { b: [[370, 27], [378, 26]], t: [[370, 8], [378, 8]] },
        { b: [[309, 24], [320, 26], [330, 28], [340, 31], [350, 32], [358, 34], [369.5, 35]], t: [[309, 10], [330, 8.5], [369.5, 7.5]] },
        { b: [[174, 23], [175, 23], [175.1, 33], [190, 35], [212, 37.8], [230, 37], [250.9, 33], [251, 23], [253, 23]], t: [[174, 20.5], [178, 17.8], [212, 19.8], [249, 17.8], [253, 22]], d: [[174, 33], [190, 35], [212, 37.8], [253, 33]] },
        { b: [[125.5, 36], [128, 37.3], [133, 37.3], [150, 39], [158, 37.5], [166, 39], [169.5, 37.5]], t: [[125.5, 35], [129, 21], [133.5, 17], [136.5, 17], [137, 11], [144, 11.5], [148, 12.5], [155, 12.5], [156, 17], [160, 17.5], [163, 23], [165, 33], [169.5, 36]], d: 38 },
        { b: [[160, 53.5], [174, 53.5]], t: [[160, 12.5], [174, 12.5]] }, { b: [[154, 14], [158, 17.3], [176, 17.5], [180, 14]], t: [[154, 12], [180, 12]], d: 53.5 }]
    },
    salon: {
      techo: 400, persona: [200, 110],
      pared: [[3, 10], [4.5, 26], [12, 26], [52, 26], [62, 29], [80, 29], [100, 27], [113, 24], [114, 17], [121, 17], [122, 19], [131, 18], [146, 11], [147, 9.5], [185, 9.5], [200, 17], [213, 20], [222, 24], [240, 27], [255, 28], [270, 29], [281, 28], [292, 24], [301, 21], [315, 24], [325, 28], [329, 26.5], [330.5, 10]],
      cosas: [
        { b: [[11.5, 21], [18, 25], [18.5, 30], [20.5, 30], [21, 27], [25.5, 31], [26, 37], [32, 39], [33, 34.5], [37, 36], [41, 34.5], [42, 43.5], [45.5, 44], [46, 34], [48.5, 30], [51.5, 26]], t: [[11.5, 17.5], [14, 16], [14.5, 12.5], [24, 11], [35, 10], [48, 10], [50.5, 12], [51.5, 15.5]], d: 40 },
        { b: [[7, 34], [7.3, 40], [9, 40], [9.5, 35], [13.3, 41], [13.5, 48], [15.5, 48], [16, 40], [22, 37.5], [23, 45], [24.5, 45]], t: [[7, 30], [15, 28], [24.5, 34.5]], d: 44 }]
    },
    palacio: {
      techo: 400, persona: [330, 60],
      pared: [[0, 28], [2, 22], [22, 16], [32, 17.5], [58, 18], [72, 20], [85, 23], [95, 30], [104, 33.5], [110, 31], [116, 25], [117, 15], [150, 15], [165, 25], [176, 32.5], [177, 43], [202, 43.5], [208, 33], [208.5, 12], [240.5, 12], [241, 32], [247, 43], [272, 44.5], [272.5, 32.5], [285, 27], [296, 20], [299, 16], [320, 14], [333.5, 16], [334, 25], [341, 33], [345, 33], [352, 31]],
      cosas: [
        { b: [[1.5, 27], [7.5, 28.8], [15, 25], [23.5, 18.5]], t: [[1.5, 10], [13, 7.5], [18, 7], [23.5, 8.5]] }, { b: [[71, 20.5], [83, 28], [90, 29]], t: [[71, 9], [80, 8.5], [90, 12]], d: [[71, 20.5], [90, 29]] },
        { b: [[64, 17.5], [70, 18.5], [78, 21], [85, 19], [86, 27], [92, 27], [93, 19], [98, 10], [104, 13], [108, 8], [111.5, 2]], t: [[64, 14], [68, 10], [71, 3], [73, -5], [77, -3], [81, -1], [84, -4], [96, -3.5], [99, 0], [100, -5], [105, -6], [111.5, 1]], d: 39, oscuro: 1 },
        { b: [[82.3, 30], [83, 37], [88, 39.5], [94, 38.5], [95, 30]], t: [[82.3, 27], [86, 26], [95, 28.5]], d: 38.8 }]
    },
    iglesia: {
      techo: 360, persona: [215, 40],
      pared: [[0, 28], [12, 24], [25, 27], [40, 27.5], [60, 26], [80, 22], [100, 17], [117, 16], [118, 9], [145, 9], [146, 15], [165, 19], [180, 21.5], [200, 25], [222, 26.5], [240, 25.5], [256, 23], [270, 29], [284, 35.5], [292, 31], [293, 20], [305, 13], [322, 13], [333, 15], [334, 25], [345, 36], [350, 34]],
      cosas: [{ b: [[285, 38.5], [295, 38.5]], t: [[285, 12], [295, 12]] }, { b: [[173, 24.5], [179.5, 24.5]], t: [[173, 11], [179.5, 11]] }]
    },
    mar: {
      techo: 2600, persona: [195, 70],
      pared: [[17, 15.4], [19, 26], [24, 28.5], [45, 28], [68, 25], [95, 31], [123, 32.5], [125, 46], [128, 50], [140, 47], [160, 40], [175, 30], [187, 22], [195, 23], [211, 24], [213, 15.4]],
      cosas: [
        { b: [[40, 20], [42, 39], [46, 46.5], [52, 48], [58, 46], [62, 56], [72, 59], [75, 58], [82, 50], [90, 53], [96, 58], [98, 57], [101, 48], [103.3, 25]], t: [[40, 16.5], [42, 17], [44, 18], [49, 17.5], [49.5, 13], [58, 12], [58.5, 16], [62, 16], [67, 18], [67.5, 13], [76, 14.5], [77, 15], [87.5, 17.5], [88, 23], [96.5, 25], [97.5, 30], [101, 28], [102, 23], [103.3, 23]], d: 50 }]
    }
  };
  // por dónde entra la luz del día: [rumbo desde, hasta, caída arriba, abajo, ovalada]
  const VENTANAS = {
    lounge: [[175.3, 182, -10, 13], [216, 224.5, -4, 5.5], [226.2, 232, -5.5, 4.5], [232, 236.7, -5.5, 10], [241.3, 249.7, -5.5, 9], [251, 258, -4, 3.5], [263.5, 266.5, -2, 4]],
    salon: [[192, 196, -13, 6], [207, 219, -19, 10], [239, 264, -23, 12.5]],
    capilla: [[187.5, 238, -32.5, 17.3, 1], [24.5, 41, -14, 12], [24, 32.5, -25, -21], [45.5, 50, -25, -21]]
  };
  // valor de una línea de puntos en el rumbo a
  function en(L, a, vuelta) {
    const n = L.length; if (vuelta) { const x = L[0][0]; a = ((a - x) % 360 + 360) % 360 + x; } else if (a < L[0][0] || a > L[n - 1][0]) return null;
    for (let i = 0; i < n; i++) { const p = L[i], q = i + 1 < n ? L[i + 1] : vuelta ? [L[0][0] + 360, L[0][1]] : p; if (a >= p[0] && a <= q[0]) return p[1] + (q[1] - p[1]) * (q[0] > p[0] ? (a - p[0]) / (q[0] - p[0]) : 0); }
    return L[n - 1][1];
  }
  function construir(T, textura, nombre, giro) {
    const F = FORMAS[nombre], pos = [], uv = [], idx = [], cas = [], r = (p) => ALTO / Math.tan(p * G), caida = (d) => Math.atan(ALTO / d) / G;
    const tapa = (a, p) => { for (const c of F.cosas) for (const x of [a, a + 360]) { const b = en(c.b, x), t = en(c.t, x); if (b !== null && t !== null && p <= b + .6 && p >= t - .6) return [b, t]; } return null; };
    // lo que el mueble tapaba se rellena con el piso o la pared que tiene al lado
    const suelo = (a, p) => { for (let i = 0; i < 6; i++) { const c = tapa(a, p); if (!c) return p; const R = r(c[0] + 1.2), d = r(Math.max(p, .5)), f = Math.abs(((d - R) / (R * .45)) % 2); p = caida(R - R * .45 * (f > 1 ? 2 - f : f)); } return p; };
    const muro = (a, p) => { for (let i = 0; i < 8; i++) { const c = tapa(a, p); if (!c) return p; p = c[1] - 1; } return p; };
    const poner = (a, d, y, p, al = 1, tipo = 0) => { cas.push(al, tipo); pos.push(-Math.cos(a * G) * d, y, -Math.sin(a * G) * d); uv.push(a / 360, .5 - p / 180); };
    const tejer = (ini, filas, cols) => { for (let i = 0; i < cols - 1; i++) for (let j = 0; j < filas - 1; j++) { const q = ini + i * filas + j, s = q + filas; idx.push(q, q + 1, s, s, q + 1, s + 1); } };
    const A = [...new Set([...Array.from({ length: 361 }, (_, i) => i), ...F.pared.flatMap(([a]) => [a - .5, a, a + .5])])].filter((a) => a >= 0 && a <= 360).sort((x, y) => x - y);
    let ini = 0; const nf = 36, nw = 30, nt = 12;
    for (const a of A) {
      const pb = en(F.pared, a, 1), R = r(pb), sube = Math.atan((F.techo - ALTO) / R) / G, salto = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].some((s) => Math.abs(Math.log(r(en(F.pared, a + s + .5, 1)) / r(en(F.pared, a + s - .5, 1)))) / G > 3) ? 1 : 0;
      for (let j = 0; j < nf; j++) { const d = R * Math.pow(j / (nf - 1), 1.4), p = d < .01 ? 90 : caida(d); poner(a, d, 0, suelo(a, p)); }
      for (let j = 0; j < nw; j++) { const p = pb - (pb + sube) * j / (nw - 1); poner(a, R, ALTO - R * Math.tan(p * G), muro(a, p), 1, salto); }
      for (let j = 0; j < nt; j++) { const p = -sube - (90 - sube) * j / (nt - 1); poner(a, j === nt - 1 ? 0 : (F.techo - ALTO) / Math.tan(-p * G), F.techo, p); }
    }
    tejer(0, nf + nw + nt, A.length);
    // el piso sigue detrás de la cámara
    ini = pos.length / 3; const ne = 20;
    for (const a of A) { const R = r(en(F.pared, a, 1)); for (let j = 0; j < ne; j++) { const d = R + (2200 - R) * Math.pow(j / (ne - 1), 2), f = Math.abs(((d - R) / (R * .55)) % 2); poner(a, d, -.6, suelo(a, caida(R * .97 - R * .55 * (f > 1 ? 2 - f : f)))); } }
    tejer(ini, ne, A.length);
    for (const c of F.cosas) {
      ini = pos.length / 3; const a0 = c.b[0][0], a1 = c.b[c.b.length - 1][0], m = 18, Q = new Set([...c.b, ...c.t].map((q) => q[0])); for (let a = a0; a < a1; a += .5) Q.add(a); Q.add(a0 + .4); Q.add(a1 - .4); const q = [...Q].filter((a) => a >= a0 && a <= a1).sort((x, y) => x - y), n = q.length;
      // el contorno se difumina para que no se vea recortado
      for (let i = 0; i < n; i++) { const a = q[i], b = en(c.b, a), t = en(c.t, a), d = r(Array.isArray(c.d) ? en(c.d, a) ?? b : c.d || b), lado = Math.min(1, (a - a0) / .4, (a1 - a) / .4); for (let j = 0; j < m; j++) { const p = j === 0 ? b + .3 : j === m - 1 ? t - .35 : b + (t - b) * (j - 1) / (m - 3); poner(a, d, Math.max(.05, ALTO - d * Math.tan(p * G)), p, j && j < m - 1 ? lado : 0, c.oscuro ? 2 : 0); } }
      tejer(ini, m, n);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('cas', new T.Float32BufferAttribute(cas, 2)); g.setIndex(idx);
    textura.wrapS = T.RepeatWrapping;
    const o = new T.Mesh(g, new T.MeshBasicMaterial({ map: textura, toneMapped: false, side: T.BackSide, blending: T.CustomBlending, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor }));
    // una esquina que queda entre la cámara y la persona no se dibuja
    o.material.onBeforeCompile = (h) => { h.vertexShader = 'attribute vec2 cas; varying vec3 vCas;\n' + h.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCas = vec3(cas, (viewMatrix * vec4(0., 0., 0., 1.)).z - mvPosition.z);'); h.fragmentShader = 'varying vec3 vCas;\n' + h.fragmentShader.replace('#include <opaque_fragment>', 'if (vCas.y > .3 && vCas.y < 1.2 && vCas.z < -10.) discard;\n#include <opaque_fragment>\ngl_FragColor.a = vCas.x; if (vCas.y > 1.5) gl_FragColor.a *= 1. - smoothstep(.1, .28, dot(diffuseColor.rgb, vec3(.3, .59, .11))); if (gl_FragColor.a < .02) discard;'); };
    const [s, q] = F.persona, x = -Math.cos(s * G) * q, z = -Math.sin(s * G) * q, c = Math.cos(giro), e = Math.sin(giro);
    o.rotation.y = giro; o.position.set(-(x * c + z * e), 0, -(-x * e + z * c)); o.frustumCulled = false;
    o.onAfterRender = (R) => R.clearDepth(); // el cuarto nunca tapa a la persona
    return o;
  }
  return { FORMAS, VENTANAS, construir };
})();
