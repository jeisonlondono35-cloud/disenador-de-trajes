// SALONES: los lugares donde se para la persona. No son fotos: la pared y el piso se dibujan una vez en la tarjeta gráfica
// y después solo se miran, así que abren al instante, no gastan datos y siempre se ven nítidos. Medidas en centímetros.
const Salones3D = (() => {
  const R = 620, ALTO = 480, VUELTA = 2 * Math.PI * R;
  // muro: 0 molduras, 1 arcos, 2 listones, 3 estuco con sol, 4 ventanal. n = cuántas veces se repite el dibujo en la vuelta completa
  // lampara = luz propia; brillo = cuánto refleja el piso; giro = qué parte queda detrás de la persona
  const TIPO = {
    capilla: { muro: 1, n: 14, pared: '#ded8cd', otro: '#efe9df', piso: '#cfc8bc', vetas: .5, losa: 1, brillo: .42, luz: '#fff0d8', lampara: '#ffdca6', centro: 0 },
    palacio: { muro: 0, n: 20, pared: '#b9c5d3', otro: '#c6d0dc', piso: '#8b735a', vetas: .5, losa: 2, brillo: .34, luz: '#fff8ec', lampara: '#ffe9c8', centro: 0 },
    salon: { muro: 0, n: 20, pared: '#123a6e', otro: '#16437d', piso: '#20242c', vetas: .4, losa: 1, brillo: .62, luz: '#ffe9c6', lampara: '#ffc983', centro: 0 },
    lounge: { muro: 2, n: 14, pared: '#4a3122', otro: '#5c3e2b', piso: '#1d1a19', vetas: .5, losa: 1, brillo: .6, luz: '#ffe2bb', lampara: '#ffb765', centro: 0 },
    sastreria: { muro: 2, n: 14, pared: '#0f3565', otro: '#154581', piso: '#a89a88', vetas: .35, losa: 2, brillo: .3, luz: '#f4f7ff', lampara: '#dbe9ff', centro: 0 },
    terraza: { muro: 4, n: 2, pared: '#2a3340', otro: '#39434f', piso: '#6d747d', vetas: .4, losa: 1, brillo: .5, luz: '#f2f6ff', lampara: '#ffd9a0', centro: .06 },
    mar: { muro: 3, n: 2, pared: '#dcc7a8', otro: '#e6d4b8', piso: '#c9b596', vetas: .3, losa: 1, brillo: .16, luz: '#fff0d6', lampara: '#ffe3b4', centro: .1, hoja: 1 },
    iglesia: { muro: 3, n: 2, pared: '#aeb3b9', otro: '#b9bec4', piso: '#80858c', vetas: .35, losa: 0, brillo: .3, luz: '#f3f5f8', lampara: '#f6f2ea', centro: .1, hoja: 0 }
  };
  const RUIDO = `float az(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float nu(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }
    float fb(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * nu(p); p = p * 2.03 + 17.; a *= .5; } return s; }\n`;
  const PARED = `uniform vec3 uPared, uOtro, uLamp; uniform float uW, uNoche, uHoja; varying vec2 vU;\n${RUIDO}
    float caja(vec2 p, vec2 c, vec2 b) { vec2 d = abs(p - c) - b; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
    float mold(float d) { return 2.2 * exp(-pow(d / 1.5, 2.)) + 1.1 * exp(-pow((d - 4.) / 1., 2.)) + .9 * smoothstep(-1.2, -4., d); } // moldura de dos cordones con el tablero algo salido
    float corn(float y) { return 1.6 * smoothstep(13.5, 12.5, y) + .8 * exp(-pow((y - 14.) / 1., 2.)) + 1.8 * exp(-pow((y - 88.) / 2.2, 2.)) + .8 * exp(-pow((y - 83.) / .9, 2.)) + 3. * smoothstep(372., 380., y) + 2.4 * smoothstep(390., 402., y); }
    float arco(vec2 p) { return p.y < 225. ? abs(p.x) - 78. : length(vec2(p.x, p.y - 225.)) - 78.; }
    float alto(vec2 p) {
      #if MURO == 0
        return corn(p.y) + mold(caja(p, vec2(0., 230.), vec2(uW * .5 - 17., 124.))) + mold(caja(p, vec2(0., 48.), vec2(uW * .5 - 17., 25.)));
      #elif MURO == 1
        float d = arco(p), b = smoothstep(-1.5, 2.5, d); return b * (4. + 1.6 * smoothstep(13.5, 12.5, p.y) + 1.8 * exp(-pow((d - 3.) / 1.6, 2.)) + 1.4 * exp(-pow((d - 11.) / 1., 2.)) + 3. * smoothstep(372., 380., p.y) + 2.4 * smoothstep(390., 402., p.y));
      #elif MURO == 2
        float x = abs(fract(p.x / 11.6) - .5) * 11.6; return 5. * smoothstep(4., 3.1, x);
      #else
        return (fb(p * .05) + .5 * fb(p * .16 + 8.)) * 1.5 + 1.2 * smoothstep(9.5, 9., p.y);
      #endif
    }
    float hoja(vec2 p, vec2 o, float g, float r) { p -= o; float a = atan(p.y, p.x) - g, l = length(p); a = mod(a + 3.1416, 6.2832) - 3.1416; float k = cos(a * 21.), f = r * (.74 + .26 * cos(a * .9)) * smoothstep(2.5, 1.9, abs(a)); return smoothstep(-.55, .35, k + .9 * (1. - l / max(1., f)) - .5) * smoothstep(f, f * .9, l); }
    vec3 afuera(vec2 p) { // la ciudad detrás del vidrio
      float y = p.y / 480.; vec3 c = mix(mix(vec3(.80, .86, .92), vec3(.40, .57, .77), smoothstep(.2, 1., y)), mix(vec3(.10, .12, .22), vec3(.012, .022, .06), smoothstep(.2, .9, y)), uNoche); c += (fb(vec2(p.x * .004, p.y * .012)) - .45) * mix(.16, .02, uNoche);
      for (int i = 0; i < 3; i++) { float f = float(i), w = 92. - f * 14., n = uW / w, m = floor(n), x = (p.x / uW + .5) * m + f * .37, id = mod(floor(x), m), q = fract(x), h = 185. - f * 42. + 150. * pow(az(vec2(id, f + 3.)), 1.7) - 50. * step(.82, az(vec2(id, f + 9.))), bo = .02 + .03 * az(vec2(id, 4.)), s = smoothstep(bo, bo + .012, q) * smoothstep(1. - bo, 1. - bo - .012, q) * smoothstep(h + 1.2, h - 1.2, p.y);
        vec3 e = mix(mix(vec3(.66, .74, .83), vec3(.34, .43, .54), f * .5), mix(vec3(.05, .065, .12), vec3(.02, .026, .05), f * .5), uNoche); e *= .86 + .28 * az(vec2(id, 7. + f)); e *= mix(1., .9 + .2 * q, 1.);
        vec2 v = vec2(q * w / 5., p.y / 7.5); vec2 iv = floor(v), fv = fract(v); float ve = smoothstep(.12, .2, fv.x) * smoothstep(.88, .8, fv.x) * smoothstep(.2, .28, fv.y) * smoothstep(.85, .77, fv.y), pr = step(.66, az(iv + id * 13. + f * 31.));
        e += ve * mix(vec3(.05, .07, .09) * (.4 + az(iv + 3.)), mix(vec3(1., .74, .40), vec3(.75, .86, 1.), step(.8, az(iv + 5.))) * pr * (.45 + .8 * az(iv + 9.)), uNoche);
        e = mix(e, mix(vec3(.74, .80, .87), vec3(.07, .08, .15), uNoche), (.5 - f * .18) * smoothstep(330., 60., p.y)); c = mix(c, e, s); }
      return c; }
    void main() {
      vec2 p = vec2((vU.x - .5) * uW, vU.y * 480.); float h = alto(p), e = .35; vec3 n = normalize(vec3(h - alto(p + vec2(e, 0.)), h - alto(p + vec2(0., e)), e * 1.6)), a = mix(uPared, uOtro, fb(p * vec2(.013, .009) + 3.));
      float sombra = 0.; for (int i = 0; i < 8; i++) { float g = float(i) * .785; sombra += max(0., alto(p + vec2(cos(g), sin(g)) * 4.) - h); } sombra = 1. / (1. + sombra * .055);
      float dia = mix(1., .26, uNoche), bano = exp(-pow(p.x / (uW * .30), 2.)) * smoothstep(60., 370., p.y) * (1. - .35 * smoothstep(340., 400., p.y));
      float l = dot(n, normalize(vec3(-.42, .62, .75))) * 1.32; vec3 c;
      #if MURO == 0
        c = a * l * sombra * (dia * (.60 + .16 * smoothstep(0., 240., p.y)) + 0.) + a * uLamp * (max(0., dot(n, normalize(vec3(0., .8, .5)))) * 1.9) * sombra * bano * mix(.55, .95, uNoche);
      #elif MURO == 1
        float d = arco(p), den = smoothstep(.5, -.5, d); vec3 muro = a * l * sombra * dia * (.62 + .14 * smoothstep(0., 260., p.y)) + a * uLamp * smoothstep(46., 0., d) * .10 * mix(1., 1.6, uNoche);
        float cur = p.x / 78., cue = .50 - .30 * cur + .12 * cur * cur, foco = exp(-pow(p.x / 46., 2.)) * smoothstep(-40., 300., p.y); // nicho curvo con un foco arriba
        vec3 nicho = a * dia * cue * (.72 + .2 * smoothstep(0., 280., p.y)) + a * uLamp * foco * mix(.62, .85, uNoche); nicho *= smoothstep(0., -9., d) * .35 + .65; c = mix(muro, nicho, den);
      #elif MURO == 2
        float lis = smoothstep(3.9, 3.2, abs(fract(p.x / 11.6) - .5) * 11.6), id = floor(p.x / 11.6), ve = fb(vec2(p.x * .55 + id * 9., p.y * .011 + id * 5.)); a *= .62 + .8 * ve + .25 * (az(vec2(id, 2.)) - .5);
        float xt = abs(p.x), ti = smoothstep(1.7, 1.1, xt), res = exp(-xt / 30.) * .9 + exp(-xt / 95.) * .34; c = a * l * mix(.16, 1., lis) * sombra * dia * .55 + a * uLamp * res * mix(.25, 1., lis) * mix(1.15, 1.5, uNoche); c = mix(c, uLamp * mix(1.15, 1.35, uNoche), ti * smoothstep(18., 20., p.y));
        c *= mix(.5, 1., smoothstep(9.5, 10.5, p.y));
      #elif MURO == 3
        vec2 q = vec2(p.x + p.y * .42 - 60., p.y * .94 + p.x * .10); float so = 0.; for (int i = 0; i < 2; i++) for (int j = 0; j < 3; j++) so = max(so, smoothstep(5., -5., caja(q, vec2(-58. + float(i) * 116. , 92. + float(j) * 100.), vec2(50., 43.))));
        if (uHoja > .5) { vec2 z = p + (vec2(fb(p * .02), fb(p * .02 + 9.)) - .5) * 14.; so *= 1. - .78 * max(hoja(z, vec2(-190., 330.), -.45, 210.), max(hoja(z, vec2(150., 400.), -2.35, 220.), hoja(z, vec2(160., 60.), 2.4, 150.))); }
        c = a * l * dia * (.60 + .16 * smoothstep(0., 300., p.y)) + a * uLamp * so * l * mix(uHoja > .5 ? .62 : .34, .10, uNoche) + a * uLamp * exp(-length((p - vec2(0., 250.)) / vec2(230., 210.))) * .5 * uNoche;
      #else
        float x = mod(p.x + uW * .5, 244.) - 122., ma = min(122. - abs(x), min(p.y - 12., 420. - p.y)), tr = abs(p.y - 318.), vi = smoothstep(4., 4.8, ma) * smoothstep(1.8, 2.5, tr); c = a * dia * (.42 + .3 * smoothstep(4., 0., ma) + .2 * smoothstep(1.8, 0., tr)); vec3 f = afuera(p); f += vec3(.05) * smoothstep(.5, .0, abs(fract((x + p.y * .55) / 244.) - .5)) * (1. - uNoche); c = mix(c, f, vi);
      #endif
      c *= .55 + .45 * smoothstep(0., 34., p.y) ; c *= 1. - .18 * smoothstep(300., 480., p.y);
      gl_FragColor = vec4(c, 1.);
    }`;
  const SUELO = `uniform vec3 uPiso; uniform float uVetas; varying vec2 vU;\n${RUIDO}
    void main() { vec2 p = vU * 480.; vec3 c = uPiso; float j = 0.;
      #if LOSA == 1
        vec2 i = floor(p / 120.), q = fract(p / 120.) * 120., o = vec2(az(i), az(i + 7.)) * 90.; float w = fb((q + o * 9.) * .022), v = abs(fb((q + o * 9.) * .014 + w * 1.6) - .5); c *= .90 + .12 * az(i + 2.) + (w - .5) * .28 * uVetas; c += (dot(uPiso, vec3(.33)) < .2 ? 1. : -.5) * uVetas * .10 * pow(1. - min(1., v * 13.), 3.); j = min(min(q.x, 120. - q.x), min(q.y, 120. - q.y));
      #elif LOSA == 2
        float f = floor(p.x / 15.), y = p.y + 480. * az(vec2(f, 1.)), k = floor(y / 160.), id = az(vec2(f, mod(k, 3.))); vec2 q = vec2(mod(p.x, 15.), mod(y, 160.)); float v = fb(vec2(q.x * .5 + id * 60., q.y * .018 + id * 30.)); c *= .80 + .22 * id + (v - .5) * 1.1 * uVetas; j = min(min(q.x, 15. - q.x), min(q.y, 160. - q.y)) * 1.6;
      #else
        c *= .95; j = 9.;
      #endif
      c *= mix(.62, 1., smoothstep(.15, .6, j)); gl_FragColor = vec4(c, 1.); }`;
  const hechos = new Map();
  function hornear(T, ren, frag, def, uni, w, h, rx) {
    const rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: rx ? T.RepeatWrapping : T.ClampToEdgeWrapping, depthBuffer: false, anisotropy: 8 });
    const e = new T.Scene(), c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), m = new T.ShaderMaterial({ defines: def, uniforms: uni, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: frag, depthTest: false, depthWrite: false, toneMapped: false }), q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; e.add(q);
    return { rt, e, c, async pinta() { await ren.compileAsync(e, c); const a = ren.getRenderTarget(), s = ren.shadowMap.needsUpdate; ren.setRenderTarget(rt); ren.render(e, c); ren.setRenderTarget(a); ren.shadowMap.needsUpdate = s; m.dispose(); q.geometry.dispose(); return rt.texture; } };
  }
  function pintado(T, ren, id, noche, chico) {
    const k = id + noche; if (hechos.has(k)) return hechos.get(k); const o = TIPO[id], col = (h) => ({ value: new T.Color(h) }), W = VUELTA / o.n, ancho = (o.n > 8 ? 1024 : 4096) / (chico ? 2 : 1), alto = 1024 / (o.n > 8 && !chico ? .5 : 1);
    const p = (async () => { const a = await hornear(T, ren, PARED, { MURO: o.muro }, { uPared: col(o.pared), uOtro: col(o.otro), uLamp: col(o.lampara), uW: { value: W }, uNoche: { value: noche ? 1 : 0 }, uHoja: { value: o.hoja || 0 } }, ancho, alto).pinta(); await new Promise((r) => setTimeout(r, 0));
      const b = await hornear(T, ren, SUELO, { LOSA: o.losa }, { uPiso: col(o.piso), uVetas: { value: o.vetas } }, chico ? 1024 : 2048, chico ? 1024 : 2048, 1).pinta(); return [a, b]; })(); hechos.set(k, p); p.catch(() => hechos.delete(k)); return p;
  }
  // Cada punto de la pantalla busca dónde toca la pared redonda o el piso; el piso refleja la pared según el ángulo.
  async function crear(T, ren, id, noche, chico) {
    const o = TIPO[id], [a, b] = await pintado(T, ren, id, noche, chico), U = { uA: { value: a }, uB: { value: b }, uN: { value: o.n }, uC: { value: o.centro }, uBri: { value: o.brillo }, uLuz: { value: new T.Color(o.luz) }, uNoche: { value: noche ? 1 : 0 }, uEntra: { value: 1 } };
    const m = new T.Mesh(new T.SphereGeometry(100, 48, 32), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, depthTest: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec3 vD; varying vec4 vPan; void main() { vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.); vPan = gl_Position; }',
      fragmentShader: `uniform sampler2D uA, uB; uniform float uN, uC, uBri, uNoche, uEntra; uniform vec3 uLuz; varying vec3 vD; varying vec4 vPan;\n${RUIDO}
        const float R = ${R}.;
        float corre(vec3 o, vec3 d) { float a = dot(d.xz, d.xz), b = dot(o.xz, d.xz), c = dot(o.xz, o.xz) - R * R; return (-b + sqrt(max(0., b * b - a * c))) / max(1e-5, a); }
        vec3 pared(vec3 p, float lod) { float u = atan(p.x, -p.z) / 6.283185 * uN + .5 + uC; vec2 q = vec2(u, clamp(p.y / 480., .002, .998)); vec2 s = vec2(textureSize(uA, 0)), g = vec2(fract(u) , q.y); // se mide sin el salto de la vuelta
          vec2 k = p.xz / R; vec2 du = vec2(dFdx(k.x) * -k.y + dFdx(k.y) * k.x, dFdy(k.x) * -k.y + dFdy(k.y) * k.x) / 6.283185 * uN; float m = .5 * log2(max(max(du.x * du.x, du.y * du.y) * s.x * s.x, max(pow(dFdx(q.y), 2.), pow(dFdy(q.y), 2.)) * s.y * s.y)); return textureLod(uA, q, max(0., m) + lod).rgb; }
        void main() { vec3 d = normalize(vD), o = cameraPosition; float t = corre(o, d); vec3 p = o + d * t, c = pared(p, .9), r = reflect(d, vec3(0., 1., 0.)); float tp = d.y < -1e-4 ? -o.y / d.y : 1e6; vec3 s = o + d * min(tp, 5000.); vec3 w = s + r * corre(s, r); vec3 ref = pared(w, 2.6 + 2. * smoothstep(0., 200., w.y)); vec3 pi = texture2D(uB, s.xz / 480.).rgb;
          if (tp < t) { float l = length(s.xz), foco = exp(-l * l / 62000.), fr = uBri * (.22 + .78 * pow(1. - clamp(-d.y, 0., 1.), 3.)); pi *= uLuz * (mix(.52, .15, uNoche) + foco * mix(.50, .42, uNoche)); pi *= .45 + .55 * smoothstep(R, R - 90., l); c = mix(pi, ref, fr) ; }
          vec2 v = vPan.xy / vPan.w; float rr = length(v * vec2(.8, 1.)) + (nu(v * 5. + 3.) - .5) * .18, k = uEntra < 1. ? smoothstep(0., .22, uEntra * 1.75 - rr) : 1.; c *= 1. - .14 * dot(v, v);
          gl_FragColor = vec4(c, k);
          #include <colorspace_fragment>
          gl_FragColor.rgb += (az(gl_FragCoord.xy) - .5) / 255.;
        }` }));
    m.frustumCulled = false; m.userData.aire = U; m.userData.guardado = true; await ren.compileAsync(m, new T.PerspectiveCamera()).catch(() => {}); return m;
  }
  return { TIPO, crear };
})();
