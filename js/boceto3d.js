// BOCETO: dibuja el modelo 3D como un figurín de sastre, a lápiz y acuarela sobre papel.
// Toma la imagen del modelo y en tres pasadas la pasa a color, la pinta a brochazos y le traza las líneas.
const Boceto3D = (() => {
  const VERT = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  // 1: de luz a color de pantalla, con el mismo tono que usa la vista 3D
  const COLOR = `uniform sampler2D tA; varying vec2 vU;
    void main(){ vec3 c = texture2D(tA, vU).rgb; float x = min(c.r, min(c.g, c.b)); c -= (x < .08 ? x - 6.25 * x * x : .04) * .3; float p = max(c.r, max(c.g, c.b));
      if (p >= .76) { float d = .24, n = 1. - d * d / (p + d - .76); c *= n / p; c = mix(c, vec3(n), 1. - 1. / (.15 * (p - n) + 1.)); }
      c = max(c, 0.); gl_FragColor = vec4(mix(c * 12.92, 1.055 * pow(c, vec3(.41666)) - .055, step(.0031308, c)), 1.); }`;
  // 2: brochazos: cada punto toma el color del sector más parejo que lo rodea
  const PINCEL = `uniform sampler2D tA; uniform vec2 uPx; uniform float uR; varying vec2 vU;
    void sector(vec2 s, inout float mejor, inout vec3 col){ vec3 m = vec3(0.), q = vec3(0.); for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec3 c = texture2D(tA, vU + vec2(float(i), float(j)) * s * uPx * uR).rgb; m += c; q += c * c; } m /= 16.; q = abs(q / 16. - m * m); float v = q.r + q.g + q.b; if (v < mejor) { mejor = v; col = m; } }
    void main(){ float b = 9.; vec3 c = vec3(0.); sector(vec2(1., 1.), b, c); sector(vec2(-1., 1.), b, c); sector(vec2(1., -1.), b, c); sector(vec2(-1., -1.), b, c); gl_FragColor = vec4(c, 1.); }`;
  // 3: papel, aguada y lápiz
  const DIBUJO = `uniform sampler2D tA, tZ; uniform vec2 uPx, uTam; uniform float uK, uCerca, uLejos, uPaso, uTan; uniform vec3 uTinte; varying vec2 vU;
    float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
    float fbm(vec2 p){ return n(p) * .5 + n(p * 2.03 + 7.1) * .27 + n(p * 4.1 + 3.7) * .15 + n(p * 8.3) * .08; }
    float z(vec2 u){ float d = texture2D(tZ, u).x; return d > .99999 ? 2000. : uCerca * uLejos / (uLejos - d * (uLejos - uCerca)); }
    float l(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
    float lu(vec2 u){ return l(texture2D(tA, u).rgb); }
    vec3 pos(vec2 u, float d){ return vec3((u * 2. - 1.) * vec2(uTam.x / uTam.y, 1.) * uTan * d, -d); }
    float trama(vec2 p, float a, float paso, float grueso){ float s = sin(a), c = cos(a); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y); p.y += (n(p * .03) - .5) * 4.; float f = abs(fract(p.y / paso) - .5) * paso; return smoothstep(grueso, grueso - .8, f) * smoothstep(.22, .55, n(vec2(p.x * .03, floor(p.y / paso) * 7.3))); }
    void main(){
      vec2 p = vU * uTam / uK; // en puntos de pantalla: el trazo mide igual en todo equipo
      vec2 temblor = (vec2(n(p * .07), n(p * .07 + 31.)) - .5) * 1.5 + (vec2(n(p * .35), n(p * .35 + 9.)) - .5) * .3, u = vU + temblor * uPx * uK;
      vec2 e = uPx * uK; float d0 = z(u);
      // papel
      float fibra = fbm(p * .55) * .6 + n(p * vec2(1.3, .5)) * .4; vec3 papel = vec3(.972, .955, .915) - (fibra - .5) * .05;
      // aguada suelta detrás de la persona
      vec2 q = (vU - vec2(.5, .53)) * vec2(uTam.x / uTam.y, 1.); float borde = length(q * vec2(1.75, .95)) + (fbm(p * .009) - .5) * .3, ag = smoothstep(.5, .3, borde) * .75 + smoothstep(.475, .455, borde) * .25, orilla = smoothstep(.022, 0., abs(borde - .462)) * .3;
      float ent = smoothstep(.15, .75, uPaso + (fbm(p * .02) - .5) * .3);
      vec3 fondo = papel * mix(vec3(1.), mix(vec3(1.), uTinte, .35 + .75 * fbm(p * .014 + 4.)), clamp(ag * .7 + orilla, 0., 1.) * ent);
      // figura
      vec2 uc = vU + (vec2(n(p * .05 + 3.), n(p * .05 + 17.)) - .5) * 5. * e; float dc = z(uc), fig = step(dc, 1999.), figL = step(d0, 1999.); vec3 c = texture2D(tA, uc).rgb;
      float sombraPiso = (1. - fig) * smoothstep(.03, .5, 1. - l(c));
      fondo *= mix(vec3(1.), vec3(.5, .54, .66), sombraPiso * .6 * ent);
      // volumen a partir de la profundidad, para poner la trama donde no da la luz
      vec2 g = e * 2.5; float zl = z(u - vec2(g.x, 0.)), zr = z(u + vec2(g.x, 0.)), zb = z(u - vec2(0., g.y)), zt = z(u + vec2(0., g.y));
      vec3 dx = pos(u + vec2(g.x, 0.), zr) - pos(u - vec2(g.x, 0.), zl), dy = pos(u + vec2(0., g.y), zt) - pos(u - vec2(0., g.y), zb); vec3 N = normalize(cross(dx, dy)); float lado = dot(N, normalize(vec3(-.55, .45, .7))); // luz desde arriba a la izquierda
      float sucio = step(30., max(abs(zr - zl), abs(zt - zb))); lado = mix(lado, .6, sucio);
      // color: más claro donde da la luz, con manchas de agua y grano
      float lum = l(c); float agua = fbm(p * .022 + 11.), grano = fbm(p * .9), piel = smoothstep(.06, .16, c.r - c.b) * smoothstep(.16, .3, c.r) * step(c.b, c.g + .04); agua = mix(agua, .4, piel); c = mix(vec3(lum), c, mix(1.08, .86, piel)); c = mix(c, c + .035, piel);
            c *= .9 + .24 * smoothstep(.2, .95, lado); c = mix(c, papel, .04 + .16 * smoothstep(.7, 1., lado) * (.6 + .4 * agua) + .05 * smoothstep(.5, .9, agua)); // el papel se asoma donde da la luz c *= 1. + (grano - .5) * .13;
      c = mix(c, c * .86, smoothstep(.42, .46, agua) * smoothstep(.5, .46, agua) * .12 * (1. - smoothstep(.6, .9, lum)));
      vec3 tinta = vec3(.105, .115, .155); float oscuro = smoothstep(.42, .1, lum);
      float tr = max(trama(p, .85, 5.2, 1.15) * smoothstep(.42, .05, lado), trama(p, .55, 4.6, 1.1) * smoothstep(.1, -.3, lado)) * .34; vec3 raya = mix(tinta, mix(c * .35, c * 1.0 + .16, 0.), oscuro);
      vec3 col = mix(fondo, mix(papel, c * mix(vec3(1.), papel, .5), smoothstep(.3, .9, uPaso + (fbm(p * .03 + 2.) - .5) * .4)), fig); col = mix(col, raya, tr * fig * smoothstep(.2, .6, uPaso));
      col = mix(col, tinta, trama(p, .12, 4.4, 1.) * sombraPiso * .28 * ent);
      // líneas: contorno y pliegues por profundidad; costuras, ojos y solapas por diferencia de tono
      vec2 a = e * .95; float z1 = z(u + vec2(a.x, 0.)), z2 = z(u - vec2(a.x, 0.)), z3 = z(u + vec2(0., a.y)), z4 = z(u - vec2(0., a.y)); float zm = min(d0, min(min(z1, z2), min(z3, z4)));
      float corte = max(abs(z1 + z2 - 2. * d0), abs(z3 + z4 - 2. * d0)), cm = zm * uTan * 2. / uTam.y * uK; // cuántos cm mide un punto
      float lz = smoothstep(1.2 + cm * 3., 2.6 + cm * 7., corte), sil = smoothstep(200., 900., corte), z5 = z(u + vec2(1.6, -1.1) * e * (1.2 + n(p * .02) * 1.4)), sil2 = smoothstep(200., 900., abs(z5 - d0)) * .45 * smoothstep(.35, .7, n(p * .012 + 21.)); // segundo trazo suelto en el contorno
      vec2 b = e * 1.15; float q1 = lu(u + vec2(-b.x, b.y)), q2 = lu(u + vec2(0., b.y)), q3 = lu(u + b), q4 = lu(u + vec2(-b.x, 0.)), q6 = lu(u + vec2(b.x, 0.)), q7 = lu(u - b), q8 = lu(u + vec2(0., -b.y)), q9 = lu(u + vec2(b.x, -b.y));
      float sx = q3 + 2. * q6 + q9 - q1 - 2. * q4 - q7, sy = q1 + 2. * q2 + q3 - q7 - 2. * q8 - q9, med = (q1 + q2 + q3 + q4 + q6 + q7 + q8 + q9) / 8.;
      float lc = smoothstep(.34, .95, length(vec2(sx, sy)) / (med + .13)) * figL * step(zm, 1999.);
      float presion = .62 + .5 * n(p * .045 + 5.), gastado = .72 + .28 * smoothstep(.25, .6, n(p * vec2(1.1, 1.1)));
      float linea = clamp(max(max(max(lz * .95, sil), sil2), lc * .62) * presion * gastado, 0., 1.) * smoothstep(0., .45, uPaso + (n(p * .01) - .5) * .3);
      col = mix(col, tinta, linea * .92);
      gl_FragColor = vec4(col, 1.); }`;
  let T, ren, A, B, C, cam, esc, malla, M;
  function armar(t, r) {
    T = t; ren = r; const rt = (o) => new T.WebGLRenderTarget(4, 4, { depthBuffer: false, generateMipmaps: false, ...o });
    A = rt({ type: T.HalfFloatType, depthBuffer: true, samples: 4 }); A.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); B = rt(); C = rt();
    const u = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }])), mat = (fragmentShader, uniforms) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms: u(uniforms), depthTest: false, depthWrite: false, toneMapped: false });
    M = [mat(COLOR, { tA: A.texture }), mat(PINCEL, { tA: B.texture, uPx: new T.Vector2(), uR: 1 }), mat(DIBUJO, { tA: C.texture, tZ: A.depthTexture, uPx: new T.Vector2(), uTam: new T.Vector2(), uK: 1, uCerca: 1, uLejos: 9, uPaso: 1, uTan: 1, uTinte: new T.Color('#b9c8dc') })];
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); esc = new T.Scene(); malla = new T.Mesh(new T.PlaneGeometry(2, 2), M[0]); malla.frustumCulled = false; esc.add(malla);
  }
  const tam = { x: 0, y: 0 };
  return {
    paso: 1, tinte: '#b9c8dc',
    // dibuja la escena; «antes» esconde el lugar y «luego» lo devuelve
    pintar(t, r, escena, camara, antes, luego) {
      if (!M) armar(t, r); const v = r.getDrawingBufferSize(new T.Vector2());
      if (v.x !== tam.x || v.y !== tam.y) { tam.x = v.x; tam.y = v.y; [A, B, C].forEach((q) => q.setSize(v.x, v.y)); M.forEach((m) => { m.uniforms.uPx?.value.set(1 / v.x, 1 / v.y); m.uniforms.uTam?.value.copy(v); }); }
      const k = r.getPixelRatio() * Math.max(.5, Math.min(1, v.y / r.getPixelRatio() / 820)), D = M[2].uniforms; M[1].uniforms.uR.value = Math.max(.6, k * .42); D.uK.value = k; D.uCerca.value = camara.near; D.uLejos.value = camara.far; D.uTan.value = Math.tan(camara.fov * Math.PI / 360); D.uPaso.value = this.paso; D.uTinte.value.set(this.tinte).convertLinearToSRGB(); { const q = D.uTinte.value, m = (q.r + q.g + q.b) / 3, M1 = Math.max(q.r, q.g, q.b); for (const c of ['r', 'g', 'b']) q[c] = Math.min(1, Math.max(.3, .86 + (q[c] - m) * 2.1 + (m - M1) * .5)); };
      const cc = r.getClearColor(new T.Color()).clone(), ca = r.getClearAlpha(); antes(); r.setClearColor('#ffffff', 1); r.setRenderTarget(A); r.render(escena, camara); luego(); r.setClearColor(cc, ca);
      const sombra = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; [B, C, null].forEach((destino, i) => { malla.material = M[i]; r.setRenderTarget(destino); r.render(esc, cam); }); r.shadowMap.autoUpdate = sombra;
    }
  };
})();
