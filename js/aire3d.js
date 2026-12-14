// AIRE: lo que hace que el lugar se sienta vivo. Desenfoque de lente detrás de la persona, agua, hojas, nubes y velas que se mueven,
// polvo en la luz, pétalos, luciérnagas, reflejo en el piso y el telón del estudio.
const Aire3D = (() => {
  // zonas con movimiento de cada foto: [rumbo desde, hasta, caída desde, hasta, tipo]. 1 agua, 2 hojas, 3 nubes, 4 luz de velas y lámparas
  const ZONAS = {
    mar: [[213, 375, -.2, 4.2, 1], [213, 375, 4.5, 22, 2], [228, 372, -70, -6, 3]], terraza: [[0, 360, -80, -9, 3]], palacio: [[60, 112, -8, 16, 2]],
    jardin: [[10, 122, -26, 22, 2], [205, 325, -26, 22, 2], [95, 215, -24, 14, 4]], ciudad: [[0, 78, 1.5, 24, 1], [292, 360, 1.5, 24, 1]], malecon: [[0, 360, -80, -12, 3]], plaza: [[0, 360, -80, -42, 3], [0, 360, -20, 30, 4]],
    iglesia: [[110, 160, -70, -42, 4]], salon: [[145, 188, -55, -20, 4]], lounge: [[0, 130, -25, 5, 4]]
  };
  // qué flota en el aire, y qué tan brillante es el piso (0 = alfombra)
  const FLOTA = { lounge: 'polvo', salon: 'polvo', palacio: 'polvo', iglesia: 'polvo', capilla: 'petalos', jardin: 'luces' };
  const PISO = { salon: .75, palacio: .75, iglesia: .5, ciudad: .6, plaza: .8, malecon: .2, mar: .15, jardin: .1, estudio: .5 };
  const reloj = { value: 0 };
  const RUIDO = `float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float nube(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar(i), azar(i + vec2(1., 0.)), f.x), mix(azar(i + vec2(0., 1.)), azar(i + 1.), f.x), f.y); }\n`;

  // Dos copias borrosas del panorama, como las ve un lente abierto: las luces se vuelven discos.
  const R1 = .0065, R2 = .024; // radio del disco, en radianes
  let lente = null; // se arma una sola vez
  async function borrosas(T, ren, t, pausa) {
    const mat = lente ||= new T.ShaderMaterial({ uniforms: { uT: { value: null }, uR: { value: 0 }, uN: { value: 0 } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `uniform sampler2D uT; uniform float uR, uN; varying vec2 vU; void main() { vec3 s = vec3(0.); float w = 0., lat = cos((vU.y - .5) * 3.14159);
        for (int i = 0; i < 90; i++) { if (float(i) >= uN) break; float f = float(i) + .5, r = sqrt(f / uN) * uR, a = f * 2.39996; vec3 c = texture2D(uT, vU + vec2(cos(a) * r / max(.12, lat) / 6.28318, sin(a) * r / 3.14159)).rgb; float l = dot(c, vec3(.3, .59, .11)), k = 1. + 5. * pow(l, 5.); s += c * k; w += mix(1., k, .82); }
        gl_FragColor = vec4(s / w, 1.); }` });
    mat.uniforms.uT.value = t; const q = new T.Mesh(new T.PlaneGeometry(2, 2), mat), e = new T.Scene(), cam = new T.Camera(); q.frustumCulled = false; e.add(q); const sal = [];
    for (const [n, r, m] of [[2048, R1, 30], [1024, R2, 64]]) { const rt = new T.WebGLRenderTarget(n, n / 2, { depthBuffer: false, wrapS: T.RepeatWrapping, colorSpace: T.SRGBColorSpace }); mat.uniforms.uR.value = r; mat.uniforms.uN.value = m; const antes = ren.getRenderTarget(); ren.setRenderTarget(rt); ren.render(e, cam); ren.setRenderTarget(antes); sal.push(rt); await pausa?.(); }
    q.geometry.dispose(); return sal;
  }

  // cada zona escribe solo las cuentas que necesita, para que el equipo no trabaje de más
  const n2 = (v) => Number(v).toFixed(4);
  const zona = ([a, b, c, d, tipo]) => {
    const orilla = Math.min(4, (d - c) * .3), f = b - a > 359 ? `smoothstep(0., 4., ca - ${n2(c)}) * smoothstep(0., 8., ${n2(d)} - ca)` : `smoothstep(0., 3., r2 - ${n2(a)}) * smoothstep(0., 3., ${n2(b)} - r2) * smoothstep(0., ${n2(orilla)}, ca - ${n2(c)}) * smoothstep(0., ${n2(orilla)}, ${n2(d)} - ca)`;
    return `if (ca > ${n2(c)} && ca < ${n2(d)}) { float r2 = ru < ${n2(a)} ? ru + 360. : ru, f = ${f}; if (f > 0.) { ` + [,
      'float e = 1. / (1. + ca * .5); vec2 p = vec2(ru * 2.2, ca * 9. * e); float a = nube(p + vec2(uReloj * .35, -uReloj * .9)) + nube(p * 2.3 - vec2(uReloj * .5, uReloj * 1.3)) - 1.; uv2 += vec2(a * .00045, a * .0016) * f; sol += f * pow(nube(vec2(ru * 9., ca * 26. - uReloj * 1.6)) * nube(vec2(ru * 6. + uReloj, ca * 14.)), 3.) * .7 * smoothstep(.9, 2.4, ca);',
      'vec3 c0 = texture2D(uB1, vMapUv).rgb; float verde = smoothstep(.0, .05, c0.g - c0.b) * smoothstep(-.06, .0, c0.g - c0.r * .92), v = nube(vec2(ru * .22 - uReloj * .45, ca * .18)); uv2 += vec2(sin(uReloj * 1.7 + ru * 1.4 + ca) + sin(uReloj * 2.9 + ru * 3.1), cos(uReloj * 2.1 + ru * 2.) * .6) * .00022 * (.25 + 1.6 * v * v) * f * verde;',
      'nub = max(nub, f);',
      'float l = dot(texture2D(uB1, vMapUv).rgb, vec3(.3, .59, .11)), z = floor(ru / 5.) * 3.7; sol += f * smoothstep(.35, .9, l) * (sin(uReloj * 7.3 + z) + sin(uReloj * 11.9 + z * 2.)) * .035 * l;'][tipo] + ' } }';
  };

  // Le agrega a un fondo el desenfoque, el movimiento y la entrada en círculo.
  async function desenfocar(T, ren, o, t, pausa) { const b = await borrosas(T, ren, t, pausa), U = o.userData.aire; U.uB1.value = b[0].texture; U.uB2.value = b[1].texture; o.userData.soltar = () => b.forEach((r) => r.dispose()); }
  function vestir(T, o, nombre) {
    const Z = ZONAS[nombre] || [], U = o.userData.aire = { uB1: { value: null }, uB2: { value: null }, uEntra: { value: 1 }, uReloj: reloj };
    const antes = o.material.onBeforeCompile;
    o.material.customProgramCacheKey = () => o.geometry.attributes.cas ? 'cuarto' + nombre : 'cielo' + nombre;
    o.material.onBeforeCompile = (h, r) => {
      antes?.call(o.material, h, r); Object.assign(h.uniforms, U);
      h.vertexShader = 'varying vec2 vProf; varying vec4 vPan;\n' + h.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvProf = vec2(-(viewMatrix * vec4(0., 0., 0., 1.)).z, -mvPosition.z);').replace(/}\s*$/, 'vPan = gl_Position; }');
      h.fragmentShader = `uniform sampler2D uB1, uB2; uniform float uEntra, uReloj; varying vec2 vProf; varying vec4 vPan;\n${RUIDO}` + h.fragmentShader
        .replace('#include <map_pars_fragment>', `#include <map_pars_fragment>
        vec3 lente(vec2 u, float n) { vec3 a = texture2D(uB1, u).rgb; if (n < 1.) return mix(texture2D(map, u).rgb, a, smoothstep(0., 1., n)); return mix(a, texture2D(uB2, u).rgb, n - 1.); }\n`)
        .replace('#include <map_fragment>', `
          float coc = 2.3 * abs(1. / vProf.x - 1. / max(20., vProf.y)), niv = coc < ${R1} ? coc / ${R1} : min(2., 1. + (coc - ${R1}) / ${R2 - R1});
          vec2 uv2 = vMapUv; float ru = fract(vMapUv.x) * 360., ca = (.5 - vMapUv.y) * 180., sol = 0., nub = 0.;
          ${Z.map(zona).join('\n          ')}
          vec3 col = lente(uv2, niv);
          ${Z.some((z) => z[4] === 3) ? `if (nub > 0.) { float fa = fract(uReloj / 46.), fb = fract(fa + .5); vec3 a = lente(uv2 - vec2((fa - .5) * .022, 0.), niv), b = lente(uv2 - vec2((fb - .5) * .022, 0.), niv); col = mix(col, mix(a, b, abs(fa - .5) * 2.), nub); }` : ''}
          diffuseColor.rgb *= col * (1. + sol) + vec3(1., .95, .85) * max(0., sol) * .12;`)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          { vec2 p = vPan.xy / vPan.w; float r = length(p * vec2(.8, 1.)) + (nube(p * 5. + 3.) - .5) * .18, k = smoothstep(0., .22, uEntra * 1.75 - r); if (uEntra < 1.) { if (k < .01) discard; gl_FragColor.a *= k; } }`);
    };
    if (!o.geometry.attributes.cas) Object.assign(o.material, { blending: T.CustomBlending, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor });
    o.material.needsUpdate = true; return o;
  }

  // Telón del estudio: piso y pared sin esquina, pintado a mano, con un foco de luz detrás de la persona.
  function telon(T, color) {
    const perfil = []; for (let i = 0; i <= 10; i++) perfil.push([i * 32, 0]); for (let i = 1; i <= 16; i++) { const a = i / 16 * Math.PI / 2; perfil.push([320 + Math.sin(a) * 190, 190 - Math.cos(a) * 190]); } for (let i = 1; i <= 8; i++) perfil.push([510, 190 + i * 130]);
    const g = new T.LatheGeometry(perfil.map((p) => new T.Vector2(...p)), 72), U = { uColor: { value: new T.Color(color) }, uEntra: { value: 1 }, uNoche: { value: 0 }, uAtras: { value: new T.Vector3(0, 0, -1) } };
    const o = new T.Mesh(g, new T.ShaderMaterial({ uniforms: U, side: T.BackSide, depthWrite: false, depthTest: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec3 vP; varying vec4 vPan; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); vPan = gl_Position; }',
      fragmentShader: `uniform vec3 uColor, uAtras; uniform float uEntra, uNoche; varying vec3 vP; varying vec4 vPan;\n${RUIDO}
        void main() { float h = vP.y; vec3 q = vP * .011; float m = 0., pe = .5; for (int i = 0; i < 3; i++) { m += pe * (nube(q.xy + q.z * .6) + nube(q.zy + 9. - q.x * .5)) * .5; q *= 2.3; pe *= .55; } m = (m - .44) * 1.5 + .5;
          vec3 c = uColor * (.8 + .4 * m); float foco = exp(-(pow(length(vP - uAtras * 480. - vec3(0., 150., 0.)) / 300., 2.))), suelo = smoothstep(330., 120., length(vP.xz)) * step(h, 1.);
          float l = mix(.5, .16, uNoche) + foco * mix(.95, .62, uNoche) + suelo * mix(.28, .3, uNoche); c = c * l + foco * .035; c *= 1. - .12 * smoothstep(0., 60., h) * smoothstep(190., 60., h);
          vec2 p = vPan.xy / vPan.w; float r = length(p * vec2(.8, 1.)) + (nube(p * 5. + 3.) - .5) * .18, k = uEntra < 1. ? smoothstep(0., .22, uEntra * 1.75 - r) : 1.; c *= 1. - .16 * dot(p, p);
          gl_FragColor = vec4(c + (azar(gl_FragCoord.xy) - .5) / 255., k);
          #include <colorspace_fragment>
        }` }));
    o.frustumCulled = false; o.userData.aire = U; o.userData.telon = 1; o.onBeforeRender = (r, s, c) => { o.scale.setScalar(Math.max(1, Math.hypot(c.position.x, c.position.z) / 470)); o.updateMatrixWorld(); U.uAtras.value.set(-c.position.x, 0, -c.position.z).normalize(); }; return o;
  }

  // Lo que flota: se calcula en la tarjeta gráfica, así que no le cuesta nada al equipo.
  function flotar(T, tipo, noche, pr) {
    const n = { polvo: 130, petalos: 46, luces: 34 }[tipo], s = new Float32Array(n * 4); let a = 7; const r = () => (a = a * 16807 % 2147483647) / 2147483647; for (let i = 0; i < s.length; i++) s[i] = r();
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('s', new T.BufferAttribute(s, 4));
    const U = { uReloj: reloj, uK: { value: 0 }, uPx: pr }, caso = { polvo: 0, petalos: 1, luces: 2 }[tipo];
    const o = new T.Points(g, new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: caso === 1 ? T.NormalBlending : T.AdditiveBlending,
      vertexShader: `attribute vec4 s; uniform float uReloj, uPx; varying vec4 vS; varying float vA; void main() { vS = s; float t = uReloj; vec3 p; float tam;
        ${caso === 0 ? 'p = vec3((s.x - .5) * 420. + sin(t * .13 + s.w * 40.) * 22., mod(s.y * 260. + t * (1.2 + 2.6 * s.z), 260.), (s.z - .5) * 420. + cos(t * .11 + s.x * 40.) * 22.); tam = .45 + s.w * .75; vA = (.35 + .65 * sin(t * (.4 + s.w) + s.x * 60.)) * smoothstep(0., 30., p.y) * smoothstep(260., 200., p.y);'
          : caso === 1 ? 'float y = mod(s.y * 340. - t * (15. + 11. * s.z), 340.); p = vec3((s.x - .5) * 460. + sin(t * .8 + s.w * 30.) * 16., y, (s.z - .5) * 460. + cos(t * .7 + s.x * 30.) * 16.); tam = 2.1 + s.w * 1.5; vA = smoothstep(0., 8., y) * smoothstep(340., 300., y);'
            : 'p = vec3((s.x - .5) * 620. + sin(t * .4 + s.w * 30.) * 34., 18. + s.y * 120. + sin(t * .55 + s.x * 30.) * 14., (s.z - .5) * 620. + cos(t * .35 + s.y * 30.) * 34.); tam = 3.4; vA = pow(max(0., sin(t * (.7 + s.w * .6) + s.x * 60.)), 3.);'}
        float cerca = length(p.xz); vA *= smoothstep(26., 60., cerca); vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(13. * uPx, tam * projectionMatrix[1][1] * uPx * 420. / -v.z); vA *= smoothstep(40., 110., -v.z); }`,
      fragmentShader: `uniform float uReloj, uK; varying vec4 vS; varying float vA; void main() { vec2 p = gl_PointCoord * 2. - 1.; float a; vec3 c;
        ${caso === 0 ? `a = exp(-dot(p, p) * 4.) * ${noche ? '.2' : '.34'}; c = ${noche ? 'vec3(1., .78, .5)' : 'vec3(1., .95, .82)'};`
          : caso === 1 ? 'float g = uReloj * (1. + vS.x) + vS.w * 20., e = .3 + .7 * abs(sin(uReloj * (.9 + vS.z) + vS.y * 20.)); p = mat2(cos(g), -sin(g), sin(g), cos(g)) * p; p.y /= e; float d = length(p * vec2(1.25 + .35 * p.y, 1.)); a = smoothstep(.95, .8, d); c = mix(vec3(.97, .95, .93), vec3(.96, .8, .81), vS.w) * (.72 + .28 * e) * (1. - .14 * smoothstep(0., .9, d));'
            : 'float d = length(p); a = exp(-d * d * 22.) + exp(-d * d * 4.) * .28; c = vec3(1., .86, .42);'}
        gl_FragColor = vec4(c, a * vA * uK); }` })); o.frustumCulled = false; o.renderOrder = 6; o.userData.U = U; return o;
  }

  // Reflejo en pisos lisos: la persona se dibuja otra vez desde debajo del piso, pequeña y cada tercer cuadro.
  function espejo(T) {
    const rt = new T.WebGLRenderTarget(384, 384, { type: T.HalfFloatType, samples: 0 }), v = new T.PerspectiveCamera(), U = { uE: { value: rt.texture }, uM: { value: new T.Matrix4() }, uK: { value: 0 }, uHay: { value: 0 }, uTam: { value: new T.Vector2(1, 1) } };
    const o = new T.Mesh(new T.PlaneGeometry(520, 520), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'uniform mat4 uM; varying vec4 vE; varying vec3 vP; void main() { vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vE = uM * w; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D uE; uniform float uK, uHay; varying vec4 vE; varying vec3 vP; void main() { vec2 u = vE.xy / vE.w * .5 + .5; float d = length(vP.xz), b = .0012 + d * .00009; vec4 s = vec4(0.); for (int i = 0; i < 16; i++) { float f = float(i) + .5, r = sqrt(f / 16.) * b, a = f * 2.4; s += texture2D(uE, u + vec2(cos(a), sin(a) * 1.7) * r); } s /= 16.;
        vec3 ve = normalize(cameraPosition - vP); float fr = .5 + .5 * pow(1. - abs(ve.y), 3.); gl_FragColor = vec4(min(s.rgb, vec3(1.)), s.a) * uK * uHay * fr * exp(-d / 62.);
        #include <colorspace_fragment>
      }` })); o.rotation.x = -Math.PI / 2; o.position.y = .12; o.renderOrder = -4; o.visible = false;
    let turno = 0, aspecto = 0, listo = null; o.userData.hay = false;
    // el reflejo usa su propia versión de cada material: se prepara antes, para que el primer reflejo no congele la imagen
    o.userData.alistar = (ren, esc, cam) => listo ||= (async () => { const a = ren.getRenderTarget(); ren.setRenderTarget(rt); const p = ren.compileAsync(esc, cam); ren.setRenderTarget(a); o.visible = true; const q = ren.compileAsync(o, cam, esc); o.visible = false; await Promise.all([p, q]).catch(() => {}); o.userData.hay = true; })();
    o.userData.tomar = (ren, esc, cam, ctr, grupo, fuera, cada) => {
      if (!grupo || turno++ % cada) return; const al = Math.round(Math.min(640, ren.domElement.height * .55)), an = Math.round(al * cam.aspect); if (aspecto !== al + an / 1e4) { aspecto = al + an / 1e4; rt.setSize(an, al); }
      v.copy(cam, false); v.position.set(cam.position.x, -cam.position.y, cam.position.z); v.up.set(0, -1, 0); v.lookAt(ctr.target.x, -ctr.target.y, ctr.target.z); v.projectionMatrix.copy(cam.projectionMatrix); v.projectionMatrixInverse.copy(cam.projectionMatrixInverse); v.updateMatrixWorld(); U.uM.value.multiplyMatrices(v.projectionMatrix, v.matrixWorldInverse);
      const vis = fuera.filter((q) => q && q.visible), so = ren.shadowMap.autoUpdate, tm = ren.toneMapping; vis.forEach((q) => { q.visible = false; }); ren.shadowMap.autoUpdate = false; ren.setRenderTarget(rt); ren.setClearColor(0, 0); ren.clear(); ren.render(esc, v); ren.setRenderTarget(null); ren.shadowMap.autoUpdate = so; ren.toneMapping = tm; vis.forEach((q) => { q.visible = true; });
    };
    return o;
  }
  // Sombra en el piso: nítida junto a los zapatos y más suave a medida que se aleja, como la de una lámpara grande.
  function sombra(mat) {
    mat.onBeforeCompile = (h) => {
      h.vertexShader = 'varying vec2 vPiso;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPiso = position.xy;');
      h.fragmentShader = 'varying vec2 vPiso;\n' + h.fragmentShader.replace('#include <shadowmask_pars_fragment>', `float getShadowMask() {
        #if NUM_DIR_LIGHT_SHADOWS > 0
          vec3 c = vDirectionalShadowCoord[0].xyz / vDirectionalShadowCoord[0].w; if (c.z > 1. || c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1.) return 1.;
          float r = .0012 + length(vPiso) * .00017, g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283, s = 0.;
          for (int i = 0; i < 5; i++) { float a = float(i) * 1.2566 + g; s += texture2DCompare(directionalShadowMap[0], c.xy + vec2(cos(a), sin(a)) * r * (i == 0 ? 0. : .9), c.z - .0006); } if (s > 4.99) return 1.; s = 0.; // lejos de la sombra no hace falta más
          for (int i = 0; i < 16; i++) { float f = float(i) + .5, q = sqrt(f / 16.) * r, a = f * 2.39996 + g; s += texture2DCompare(directionalShadowMap[0], c.xy + vec2(cos(a), sin(a)) * q, c.z - .0006); }
          return mix(1., s / 16., 1. - .45 * smoothstep(20., 170., length(vPiso)));
        #else
          return 1.;
        #endif
      }`); }; return mat; }
  return { sombra, ZONAS, FLOTA, PISO, reloj, vestir, desenfocar, telon, flotar, espejo };
})();
