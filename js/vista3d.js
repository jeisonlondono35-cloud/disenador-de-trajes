// VISTA 3D: modelo humano realista con telas, colores y medidas del diseño.
// Las texturas usan un cuadro de 800 unidades para ubicar cada zona.
const Vista3D = (() => {
  const VERSION = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
  let T, OC, caja, ren, esc, cam, ctr, luz3, listo, grupo, pedido = 0, ult = null;
  let malas = [];
  const cuerpos = {}, ZONAS = ['piel', 'traje', 'camisa', 'corbata', 'zapato', 'solapa'];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  const guion = (src) => new Promise((ok, mal) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = mal; document.head.append(s); });
  const imagen = (src) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i); i.onerror = mal; i.src = src; });
  const lienzo = (n) => { const c = document.createElement('canvas'); c.width = c.height = n; return c; };
  const pixeles = (im, n) => { const x = lienzo(n).getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n, n); return x.getImageData(0, 0, n, n); };
  // --- animaciones ---
  let QUIETO = false;
  const anims = {}, curva = (t) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  // nitidez que se adapta al equipo: si la animación va lenta, baja un escalón
  // en movimiento manda la fluidez: si los cuadros tardan, se baja la nitidez mientras algo se mueve y al quedar quieto vuelve a verse nítido
  let nitidez = 1, agil = 1, techo = 1, calma = 32, ante = 0, lentos = 0, vistos = 0, media = 16, compas = 16, seguidos = 0, hasta = 0, tomado = false;
  const VA = { camara: 1, cine: 1, para: 1, telon: 1, fondo: 1, reflejo: 1 }, mover = (ms = 350) => { hasta = Math.max(hasta, performance.now() + ms); girarBucle(); };
  const cuidar = (t, mueve) => { const g = t - ante; ante = t; if (trazo || g > 900) return;
    if (mueve) { if (++seguidos < 4) return; media += (Math.min(g, 120) - media) * .12; const piso = Math.min(nitidez, media > 55 ? .58 : .7);
      if (seguidos > 14 && media > 23 && agil > piso) { techo = agil = Math.max(piso, agil - (media > 40 ? .35 : .18)); seguidos = 4; media = 18; }
      else if (seguidos > 240 && media < 17.6 && agil < nitidez) { agil = Math.min(nitidez, agil + .1); seguidos = 4; } return; }
    seguidos = 0; vistos++; if (g > 42) lentos++; if (g > 70) lentos += 2; if (vistos >= 45 || lentos > 24) { if (lentos > 18) { if (nitidez > 1) { nitidez = Math.max(1, nitidez - .3); agil = Math.min(agil, nitidez); } else calma = 75; } vistos = lentos = 0; } };
  let bucle = 0, previo = 0, tocaba = 0, pasarela = false;
  const reac = { t: -1e9, x: 0, y: 0 };
  const VIDA = { uCab: { value: null }, uCue: { value: null }, uResp: { value: 0 }, uBra: { value: 0 }, uBasta: { value: 1.2 }, uPar: { value: 0 }, uOjo: { value: null }, uMenV: { value: null } }, mira = { x: 0, y: 0, ax: 0, ay: 0 };
  const rebote = (t) => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; }, resorte = (t) => t >= 1 ? 1 : 1 - Math.exp(-6 * t) * Math.cos(11 * t);
  const animar = (id, ms, paso, ritmo) => { if (QUIETO) { delete anims[id]; paso(1); dibujar(); return; } paso((ritmo || curva)(0)); anims[id] = { va: 0, ms, paso, ritmo }; girarBucle(); }; // va = tiempo que lleva; si el equipo se traba un momento, la animación espera y no salta
  const girarBucle = () => { bucle ||= requestAnimationFrame(cuadro); };
  function cuadro(t) {
    bucle = 0; const activas = Object.keys(anims), mueve = activas.length > 0 || tomado || t < hasta || (pasarela && !QUIETO); cuidar(t, mueve);
    // un trabón suelto no hace saltar la animación, pero en un equipo lento sí avanza al ritmo del reloj
    const g = Math.max(0, t - tocaba), dt = Math.min(g, Math.max(50, compas * 1.6)); if (g < 900) compas += (g - compas) * .25; tocaba = t;
    if (mueve || t - previo > calma - 4) {
      const lapso = Math.min(100, t - previo), suaviza = 1 - Math.exp(-lapso / 190); nMueve = mueve;
      previo = t; if (!QUIETO) Aire3D.reloj.value = t / 1000 % 3600;
      for (const id of activas) { const a = anims[id], k = Math.min(1, a.va / a.ms); a.va += dt; a.paso((a.ritmo || curva)(k)); if (k >= 1 && anims[id] === a) delete anims[id]; }
      if (grupo) {
        if (pasarela && !QUIETO) vueltas += lapso * .00055;
        grupo.rotation.y = giro + vueltas + (QUIETO ? 0 : Math.sin(t / 2100) * .03); for (const k in sueltas) { const q = sueltas[k], i = k === 'saco' ? 0 : 1.7; q.g.rotation.y = vueltas + (QUIETO ? 0 : Math.sin(t / 2300 + i) * .07); q.g.position.y = (q.alto || 0) + (QUIETO ? 0 : Math.sin(t / 1500 + i) * .7); } grupo.rotation.z = QUIETO ? 0 : Math.sin(t / 2900) * .004 + Math.sin(t / 5300) * .003; if (sueltas.saco?.M.U.uPuesto.value > .5) { sueltas.saco.g.rotation.copy(grupo.rotation); sueltas.saco.g.position.y = sueltas.saco.alto || 0; } else if (sueltas.saco) sueltas.saco.g.rotation.z = 0;
        if (!QUIETO) { // respira, mueve un poco los brazos y sigue el cursor con la cabeza
          mira.ax += (mira.x - mira.ax) * suaviza; mira.ay += (mira.y - mira.ay) * suaviza; const q = ult?.vista === 'rostro' ? .6 : 1;
          if (t > parpadeo) { const k = (t - parpadeo) / 190; VIDA.uPar.value = k < 1 ? Math.sin(Math.min(1, k < .4 ? k / .8 : .5 + (k - .4) / 1.2) * Math.PI) : 0; if (k >= 1) parpadeo = t + (Math.random() < .15 ? 220 : 2400 + Math.random() * 3600); }
          const rk = (t - reac.t) / 1700, re = rk > 0 && rk < 1 ? Math.sin(Math.PI * Math.min(1, rk * 1.6)) ** 2 * (rk < .62 ? 1 : 1 - (rk - .62) / .38) : 0; // mira un momento la parte que cambió
          VIDA.uCab.value.set(mira.ax * .3 * q * (1 - re) + reac.x * re + Math.sin(t / 3300) * .035, mira.ay * .12 * q * (1 - re) + reac.y * re + Math.sin(t / 2500) * .012, Math.sin(t / 4100) * .012); VIDA.uResp.value = Math.sin(t / 1150) * .5 + .5; VIDA.uBra.value = ult?.d.pose && ult.d.pose !== 'natural' || ult?.d.saco === 'abierto' ? 0 : Math.sin(t / 1900) * .018;
        }
      }
      if (!anims.camara && !anims.cine) { ctr.dampingFactor = Math.min(.3, 1 - Math.exp(-lapso / 170)); ctr.update(); }
      turnoS++; ren.shadowMap.needsUpdate = activas.some((a) => !VA[a]) ? turnoS % 2 === 0 : turnoS % (mueve ? 6 : 3) === 0; pintado = t; if (!trazo || activas.length || pasarela) retratar(); // el boceto se queda quieto
    }
    if (!QUIETO && caja.offsetParent && !document.hidden) girarBucle();
  }
  let giro = 0, vueltas = 0, parpadeo = 3000, turnoS = 0, nMueve = false, pintado = 0;
  const dibujar = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; if (!grupo && !cielo) return; ren.shadowMap.needsUpdate = true; retratar(); }); };
  // al girar con el dedo o el mouse no se dibuja aparte: el ciclo va a toda velocidad mientras la cámara se mueva
  const girada = () => { if (QUIETO || trazo) dibujar(); else mover(260); };
  const pelos = (f) => { grupo?.traverse((o) => { if (o.userData.hebras) o.geometry.setDrawRange(0, Math.ceil(o.userData.hebras * f / 6) * 6); }); };
  // foto normal o boceto a lápiz; en el boceto no sale el lugar y la luz es siempre la del taller
  let trazo = false, suelo = null, fino = false, espera = 0; // fino: ya nadie lo mueve, se dibuja nítido
  // Cambiar el tamaño del lienzo congela la imagen mientras la tarjeta termina lo pendiente. Para bajar la nitidez
  // se dibuja en una esquina del mismo lienzo y se estira con CSS, que no cuesta nada.
  let parte = 1;
  function encajar(r, f) {
    const w = caja.clientWidth || 1, h = caja.clientHeight || 1, e = ren.domElement.style; if (ren.getPixelRatio() !== r) ren.setPixelRatio(r);
    f = f > .995 ? 1 : f; if (f !== parte) { parte = f; e.transformOrigin = '0 100%'; e.transform = f < 1 ? `scale(${1 / f})` : ''; }
    for (const p of ren.info.programs) if (!p.fijo) { p.fijo = true; p.usedTimes++; } // los sombreadores ya compilados se conservan: rehacerlos en cada cambio trababa la imagen
    const a = Math.round(w * f * r) / r, b = Math.round(h * f * r) / r; ren.setViewport(0, 0, a, b); ren.setScissor(0, 0, a, b); ren.setScissorTest(f < 1);
  }
  let alPintar = null;
  function retratar() {
    alPintar?.();
    const q = trazo ? (fino ? Math.max(1.8, Math.min(3, 1200 / (caja.clientHeight || 900))) : 1) : nMueve && !QUIETO ? Math.min(agil, nitidez) : nitidez; if (trazo) ren.shadowMap.needsUpdate = true; encajar(trazo ? q : nitidez, trazo ? 1 : q / nitidez);
    if (!trazo) { ren.setRenderTarget(null); const u = brillo3.material.uniforms.uK.value, si = u > .01 && brillo3.userData.hay && !anims.capas && !ult?.capas; brillo3.visible = false; if (si) { pelos(.2); brillo3.userData.tomar(ren, esc, cam, ctr, grupo, [cielo, aire, suelo, mancha3], nMueve || calma > 60 ? 4 : 3); brillo3.visible = true; } { const c = cam.position.distanceTo(ctr.target); pelos(trazo ? 1 : c > 330 ? .5 : c > 200 ? .75 : 1); } if (aire) aire.material.uniforms.uPx.value = ren.getPixelRatio() * parte * (caja.clientHeight || 900) / 900; ren.render(esc, cam); return; }
    if (!fino) { clearTimeout(espera); espera = setTimeout(() => { if (!trazo) return; fino = true; retratar(); fino = false; }, 280); }
    let g; Boceto3D.pintar(T, ren, esc, cam,
      () => { g = [esc.environment, esc.environmentIntensity, luz3.intensity, luz3.color.getHex(), borde3.intensity, cielo?.visible, aire?.visible, brillo3.visible]; if (aire) aire.visible = false; brillo3.visible = false; esc.environment = ambiente; esc.environmentIntensity = .62; luz3.intensity = 2.3; luz3.color.set('#fff9f2'); borde3.intensity = 1.2; if (cielo) cielo.visible = false; suelo.material.depthWrite = false; },
      () => { esc.environment = g[0]; esc.environmentIntensity = g[1]; luz3.intensity = g[2]; luz3.color.setHex(g[3]); borde3.intensity = g[4]; if (cielo) cielo.visible = g[5]; if (aire) aire.visible = g[6]; brillo3.visible = g[7]; suelo.material.depthWrite = true; });
  }

  async function iniciar(el) {
    caja = el; { const d = ult.d; for (const f of [d.cuerpo, d.cara && 'cabeza', 'poses', 'tela-' + (d.material || 'lana'), 'tela-algodon', 'tela-satin']) if (f) modelo(f).catch(() => {}); } // todo baja a la vez, sin esperar turno
    T = await import(VERSION + 'build/three.module.js'); VIDA.uCab.value = new T.Vector3(); VIDA.uMenV.value = new T.Vector4(-999, 0, 0, 0); VIDA.uCue.value = new T.Vector3(156, 164, 0); VIDA.uOjo.value = [0, 1].map(() => new T.Vector4(0, -99, 0, 1));
    addEventListener('pointermove', (e) => { const r = caja.getBoundingClientRect(); mira.x = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); mira.y = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - .7)); });
    ({ OrbitControls: OC } = await import(VERSION + 'examples/jsm/controls/OrbitControls.js'));
    const { RoomEnvironment } = await import(VERSION + 'examples/jsm/environments/RoomEnvironment.js');
    ren = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); { const lienzo3d = ren.domElement; lienzo3d.addEventListener('webglcontextlost', (e) => { e.preventDefault(); const c = document.getElementById('carga'); if (c) { c.textContent = 'Recuperando el modelo 3D…'; c.hidden = false; } }); lienzo3d.addEventListener('webglcontextrestored', () => location.reload()); } // si el equipo se queda sin memoria gráfica, se recupera solo en vez de quedar en negro
    ren.setPixelRatio(nitidez = agil = Math.max(1.4, Math.min(2, window.devicePixelRatio || 1)));
    // como el tono neutro de Khronos, pero sin oscurecer el canal menor: así un azul marino se ve marino y no azul rey
    T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 tonoBase( vec3 color );\nvec3 CustomToneMapping( vec3 color ) { vec3 c = tonoBase(color); float g = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - .5; return max(c + g * .016 * (sqrt(max(c, 0.)) + .02), 0.); } /* grano de foto muy leve */\nvec3 tonoBase( vec3 color ) { color *= toneMappingExposure; float x = min(color.r, min(color.g, color.b)); color -= (x < .08 ? x - 6.25 * x * x : .04) * .3; float p = max(color.r, max(color.g, color.b)); if (p < .76) return color; float d = .24, n = 1. - d * d / (p + d - .76); color *= n / p; return mix(color, vec3(n), 1. - 1. / (.15 * (p - n) + 1.)); }');
    ren.toneMapping = T.CustomToneMapping; ren.toneMappingExposure = 1;
    ren.debug.checkShaderErrors = location.search.includes('revisar'); ren.shadowMap.enabled = true; ren.shadowMap.autoUpdate = false; ren.shadowMap.needsUpdate = true; ren.shadowMap.type = T.PCFSoftShadowMap;
    el.append(ren.domElement);
    esc = new T.Scene();
    pm = new T.PMREMGenerator(ren); ambiente = pm.fromScene(new RoomEnvironment(), .03).texture; esc.environment = ambiente; esc.environmentIntensity = .5;
    luz3 = new T.DirectionalLight('#fff9f2', 2.1); luz3.position.set(130, 260, 220); luz3.target.position.set(0, 100, 0);
    luz3.castShadow = true; luz3.shadow.mapSize.set(2048, 2048); luz3.shadow.radius = 5; luz3.shadow.bias = -.0006; luz3.shadow.normalBias = .5;
    Object.assign(luz3.shadow.camera, { left: -110, right: 110, top: 130, bottom: -130, near: 50, far: 700 });
    const borde = new T.DirectionalLight('#e6ecfa', 1.7); borde.position.set(-180, 210, -200); borde3 = borde;
    const relleno = new T.DirectionalLight('#dfe8ff', .6); relleno.position.set(-220, 130, 180);
    esc.add(luz3, luz3.target, borde, relleno);
    const piso = new T.Mesh(new T.PlaneGeometry(900, 900), Aire3D.sombra(new T.ShadowMaterial({ opacity: .34 }))); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; esc.add(piso); suelo = piso;
    const c = lienzo(128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const mancha = new T.Mesh(new T.PlaneGeometry(85, 56), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); mancha.rotation.x = -Math.PI / 2; mancha.position.y = .2; esc.add(mancha); mancha3 = mancha; brillo3 = Aire3D.espejo(T); esc.add(brillo3);
    cam = new T.PerspectiveCamera(24, 1, 10, 4500);
    ctr = new OC(cam, ren.domElement); ctr.enablePan = false; ctr.enableDamping = true; ctr.dampingFactor = .07; ctr.minPolarAngle = .9; ctr.maxPolarAngle = 1.62; ctr.addEventListener('change', girada); ctr.addEventListener('end', () => { tomado = false; mover(600); }); ctr.addEventListener('start', () => { tomado = true; girarBucle(); delete anims.camara; });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) girarBucle(); });
    new ResizeObserver(() => { medir(); encuadrar(ult?.vista || 'todo', true); }).observe(el);
    medir();
  }
  function medir() { const w = caja.clientWidth || 1, h = caja.clientHeight || 1; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); if (grupo && brillo3) { ren.shadowMap.needsUpdate = true; retratar(); } else dibujar(); } // cambiar el tamaño borra el dibujo: se repone en el mismo cuadro

  let puesta = '';
  // dónde queda el puño izquierdo con las medidas de esta persona
  const mano = (H) => { const k = H / 181; return { x: 25.2 * k, y: 88.4 * k, z: 3.4 }; };
  // recorrido de cámara: cada toma va de un ángulo a otro y entre tomas hay un corte suave
  let rodando = 0;
  function cine(tomas, alEntrar, corte, fin) {
    const yo = ++rodando; delete anims.cine; clearTimeout(cine.reloj); if (ctr) ctr.enabled = !tomas; if (!tomas) { corte?.(false); puesta = ''; return; }
    const toma = (i) => { if (yo !== rodando) return; if (i >= tomas.length) { ctr.enabled = true; puesta = ''; corte(false); fin(); return; }
      const c = tomas[i]; puesta = ''; encuadrar(c.v, true); const q = ctr.target.clone(), s = new T.Spherical().setFromVector3(cam.position.clone().sub(q)), r0 = s.radius; corte(false); alEntrar(i); let va = false;
      animar('cine', c.ms, (k) => { if (yo !== rodando) return; cam.position.setFromSphericalCoords(r0 * (c.z[0] + (c.z[1] - c.z[0]) * k), s.phi, c.az[0] + (c.az[1] - c.az[0]) * k).add(q); cam.lookAt(q); if (k > 1 - 320 / c.ms && !va) { va = true; corte(true); } if (k >= 1) cine.reloj = setTimeout(() => toma(i + 1), 60); }, (t) => t + Math.sin(t * Math.PI * 2) * -.04); };
    corte(true); cine.reloj = setTimeout(() => toma(0), 320);
  }
  function encuadrar(v, fuerza) {
    if (!ult?.alto) return;
    const H = ult.alto, clave = v + Math.round(H); if (!fuerza && clave === puesta) return; puesta = clave;
    const m1 = v === 'mano' ? mano(H) : null, [y, alto, ancho] = m1 ? [m1.y, H * .1, 15] : v === 'boton' ? [H * .62, H * .26, 34] : v === 'rostro' ? [H * .915, H * .22, 34] : v === 'pecho' ? [H * .765, H * .33, 44] : v === 'pierna' ? [H * .3, H * .68, 70] : v === 'torso' ? [H * .7, H * .56, 70] : v === 'pies' ? [H * .075, H * .2, 52] : v === 'interior' ? [H * .66, H * .62, 92] : v === 'capas' ? [H * .56, H * 1.36, 172] : [H * .545, H * 1.25, 88];
    const dist = Math.max(alto, ancho / cam.aspect) / 2 / Math.tan(cam.fov * Math.PI / 360);
    const az = v === 'rostro' ? .1 : v === 'pies' ? .6 : m1 ? .55 : ctr.getAzimuthalAngle() || .3; ctr.minDistance = m1 ? 26 : 60; ctr.maxDistance = 1100;
    const p0 = cam.position.clone(), q0 = ctr.target0v || new T.Vector3(0, y, 0), p1 = new T.Vector3(Math.sin(az) * dist, y + dist * (v === 'pies' ? .32 : .03), Math.cos(az) * dist), q1 = new T.Vector3(m1?.x || 0, y, m1?.z || 0); if (m1) p1.add(new T.Vector3(m1.x, 0, m1.z));
    const e0 = new T.Spherical().setFromVector3(p0.clone().sub(q0)), e1 = new T.Spherical().setFromVector3(p1.clone().sub(q1)); e1.theta = e0.theta + Math.atan2(Math.sin(e1.theta - e0.theta), Math.cos(e1.theta - e0.theta));
    const paso = (k) => { ctr.target.lerpVectors(q0, q1, k); cam.position.setFromSphericalCoords(Math.exp(Math.log(e0.radius || 1) * (1 - k) + Math.log(e1.radius) * k), e0.phi + (e1.phi - e0.phi) * k, e0.theta + (e1.theta - e0.theta) * k).add(ctr.target); ctr.target0v = ctr.target.clone(); ctr.update(); };
    if (fuerza || !ctr.target0v) { delete anims.camara; paso(1); dibujar(); } else animar('camara', 1150, paso, (t) => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
  }

  // Parte cada triángulo en cuatro siguiendo la curva de la superficie: hombros, codos y manos sin esquinas.
  // Con zona, solo se parten los triángulos de esa altura; los vecinos se cosen para no dejar grietas.
  function suavizar(G, zona) {
    const n = G.p.length / 3, p = G.p.slice(), N = G.n.slice(), u = G.u.slice(), b = G.b.slice(), I = [], pares = (G.pares || []).slice(), hecho = new Map(), suma = new Map(), k = (i) => Math.round(G.p[i * 3] * 200) + ',' + Math.round(G.p[i * 3 + 1] * 200) + ',' + Math.round(G.p[i * 3 + 2] * 200), id = Array.from({ length: n }, (_, i) => k(i));
    for (let i = 0; i < n; i++) { const s = suma.get(id[i]) || [0, 0, 0]; for (let q = 0; q < 3; q++) s[q] += G.n[i * 3 + q]; suma.set(id[i], s); } for (const s of suma.values()) { const l = Math.hypot(...s) || 1; for (let q = 0; q < 3; q++) s[q] /= l; }
    const medio = (i, j) => {
      const c = i < j ? i + '_' + j : j + '_' + i; if (hecho.has(c)) return hecho.get(c); const v = p.length / 3, a = suma.get(id[i]), e = suma.get(id[j]), d = [0, 1, 2].map((q) => G.p[j * 3 + q] - G.p[i * 3 + q]), w1 = d[0] * a[0] + d[1] * a[1] + d[2] * a[2], w2 = -(d[0] * e[0] + d[1] * e[1] + d[2] * e[2]), f = suave(.1, .6, a[0] * e[0] + a[1] * e[1] + a[2] * e[2]) / 8, m = [0, 1, 2].map((q) => G.n[i * 3 + q] + G.n[j * 3 + q]), l = Math.hypot(...m) || 1;
      for (let q = 0; q < 3; q++) { p.push((G.p[i * 3 + q] + G.p[j * 3 + q]) / 2 - f * (w1 * a[q] + w2 * e[q])); N.push(m[q] / l); } for (let q = 0; q < 2; q++) u.push((G.u[i * 2 + q] + G.u[j * 2 + q]) / 2); b.push((G.b[i] + G.b[j]) / 2); pares.push(i, j); hecho.set(c, v); return v;
    };
    for (let t = 0; t < G.i.length; t += 3) { let [a, c, e] = [G.i[t], G.i[t + 1], G.i[t + 2]]; if (zona) { const va = (i, j) => zona(G.p[i * 3 + 1]) && zona(G.p[j * 3 + 1]); let k = [va(a, c), va(c, e), va(e, a)], q = k.filter(Boolean).length; if (!q) { I.push(a, c, e); continue; } if (q === 1) { while (!k[0]) { [a, c, e] = [c, e, a]; k = [k[1], k[2], k[0]]; } const x = medio(a, c); I.push(a, x, e, x, c, e); continue; } if (q === 2) { while (k[2]) { [a, c, e] = [c, e, a]; k = [k[1], k[2], k[0]]; } const x = medio(a, c), y = medio(c, e); I.push(a, x, y, a, y, e, x, c, y); continue; } } const x = medio(a, c), y = medio(c, e), z = medio(e, a); I.push(a, x, z, x, c, y, z, y, e, x, y, z); }
    return { ...G, p, n: N, u, b, i: I, pares, n0: G.n0 ?? n };
  }

  // Cómo quedaría el saco sin la tapa de los bolsillos, que en el modelo tiene volumen: esa zona se alisa hasta quedar al ras.
  function sinTapas(G) {
    const n = G.p.length / 3, id = new Int32Array(n), M = new Map(), P = []; for (let i = 0; i < n; i++) { const k = [0, 1, 2].map((q) => Math.round(G.p[i * 3 + q] * 100)).join(); if (!M.has(k)) { M.set(k, P.length); P.push([G.p[i * 3], G.p[i * 3 + 1], G.p[i * 3 + 2], G.b[i]]); } id[i] = M.get(k); }
    // cada lado se compara con una superficie curva suave, calculada con lo que rodea al bolsillo
    const A = P.map((p) => p.slice(0, 3)), zona = [], base = (t, y) => { y = (y - 106) / 10; return [1, t, y, t * t, t * y, y * y, t * t * t, t * t * y, t * y * y]; }, polar = ([x, y, z]) => [Math.atan2(Math.abs(x), z - 1), y, Math.hypot(x, z - 1)];
    const caja = (t, y) => suave(.5, .66, t) * suave(2.3, 2, t) * suave(97, 99.4, y) * suave(111.4, 109.6, y);
    for (const s of [-1, 1]) {
      const pts = []; P.forEach((p, i) => { if (p[3] > .3 || p[0] * s <= 0 || p[1] < 92 || p[1] > 119) return; const q = polar(p); if (q[0] > .3 && q[0] < 2.6) pts.push([i, ...q]); }); let co = null, usa = pts.filter(([, t, y]) => caja(t, y) < .02);
      for (let v = 0; v < 4; v++) { const K = 9, M2 = Array.from({ length: K }, () => new Float64Array(K + 1)); for (const [, t, y, r] of usa) { const f = base(t, y); for (let i = 0; i < K; i++) { for (let j = 0; j < K; j++) M2[i][j] += f[i] * f[j]; M2[i][K] += f[i] * r; } } for (let i = 0; i < K; i++) { M2[i][i] += 1e-4; let m = i; for (let j = i + 1; j < K; j++) if (Math.abs(M2[j][i]) > Math.abs(M2[m][i])) m = j; [M2[i], M2[m]] = [M2[m], M2[i]]; for (let j = 0; j < K; j++) if (j !== i) { const e = M2[j][i] / M2[i][i]; for (let q = i; q <= K; q++) M2[j][q] -= e * M2[i][q]; } }
        co = M2.map((f, i) => f[K] / f[i]); const err = (o) => Math.abs(o[3] - base(o[1], o[2]).reduce((q, f, i) => q + f * co[i], 0)), orden = usa.map(err).sort((q, w) => q - w), tope = Math.max(.25, orden[orden.length * .8 | 0]); usa = usa.filter((o) => err(o) <= tope); }
      for (const [i, t, y, r] of pts) { const w = caja(t, y); if (w < .01) continue; const r1 = base(t, y).reduce((q, f, k) => q + f * co[k], 0), e = (r + (r1 - r) * w) / r; A[i][0] = P[i][0] * e; A[i][2] = (P[i][2] - 1) * e + 1; zona.push(i); }
    }
    const N = P.map(() => [0, 0, 0]), en = new Set(zona); for (let t = 0; t < G.i.length; t += 3) { const [a, b, c] = [0, 1, 2].map((e) => id[G.i[t + e]]); if (!en.has(a) && !en.has(b) && !en.has(c)) continue; const u = [0, 1, 2].map((q) => A[b][q] - A[a][q]), w = [0, 1, 2].map((q) => A[c][q] - A[a][q]); let r = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; if (r[0] * A[a][0] + r[2] * (A[a][2] - 1) < 0) r = r.map((q) => -q); for (const e of [a, b, c]) for (let q = 0; q < 3; q++) N[e][q] += r[q]; }
    const d = [], nn = []; for (let i = 0; i < n; i++) { const j = id[i], si = en.has(j), l = Math.hypot(...N[j]) || 1; for (let q = 0; q < 3; q++) { d.push(si ? A[j][q] - P[j][q] : 0); nn.push(si ? N[j][q] / l : 0); } } return { d, n: nn };
  }

  // En mangas de camisa el pecho va liso: la solapa, que en el modelo tiene relieve, se lleva a una superficie suave.
  function pechoLiso(G, que, cinta) {
    const n = G.p.length / 3, K = 10, base = (x, y) => { const e = (x / 10) ** 2, v = (y - 134) / 12; return [1, v, v * v, v * v * v, e, e * v, e * v * v, e * e, e * e * v, e * e * e]; }, d = new Float32Array(n * 3), nn = new Float32Array(n * 3);
    let usa = []; for (let i = 0; i < n; i++) { const [x, y, z] = [0, 1, 2].map((q) => G.p[i * 3 + q]); if (que[i] === 'saco' && cinta[i] < 1.5 && G.b[i] < .2 && z > 2 && Math.abs(x) < 15.5 && y > 112 && y < 151) usa.push([base(x, y), z]); }
    let co; for (let v = 0; v < 4; v++) { const A = Array.from({ length: K }, () => new Float64Array(K + 1)); for (const [f, z] of usa) for (let i = 0; i < K; i++) { for (let j = 0; j < K; j++) A[i][j] += f[i] * f[j]; A[i][K] += f[i] * z; } for (let i = 0; i < K; i++) { A[i][i] += 1e-3; for (let j = 0; j < K; j++) if (j !== i) { const e = A[j][i] / A[i][i]; for (let q = i; q <= K; q++) A[j][q] -= e * A[i][q]; } } co = A.map((f, i) => f[K] / f[i]); const err = ([f, z]) => Math.abs(z - f.reduce((s, b, i) => s + b * co[i], 0)), o = usa.map(err).sort((a, b) => a - b), t = Math.max(.25, o[o.length * .85 | 0]); usa = usa.filter((u) => err(u) <= t); }
    const S = (x, y) => base(x, y).reduce((s, b, i) => s + b * co[i], 0);
    for (let i = 0; i < n; i++) { const [x, y, z] = [0, 1, 2].map((q) => G.p[i * 3 + q]); if (que[i] !== 'saco' || G.b[i] > .3 || z < 1) continue; const a = Math.abs(x), techo = 153.5 - Math.max(0, a - 6) * .3, w = suave(112, 118, y) * suave(techo, techo - 4, y) * suave(15, 11.5, a); if (w < .01) continue; d[i * 3 + 2] = (S(x, y) - z) * w; const u = -(S(x + .3, y) - S(x - .3, y)) / .6, v = -(S(x, y + .3) - S(x, y - .3)) / .6, l = Math.hypot(u, v, 1); nn.set([u / l * w, v / l * w, w / l], i * 3); }
    // sin el saco, la cintura del pantalón sale de la misma tela que las piernas: la pretina sube hasta la correa y lo que queda del saco se ajusta a ella
    const c = new Float32Array(n * 3), A = 48, Z = 1.5, perfil = new Float32Array(A), ang = (x, z) => Math.atan2(x, z + Z), M = Array.from({ length: A }, () => []); for (let i = 0; i < n; i++) { const [x, y, z] = [0, 1, 2].map((q) => G.p[i * 3 + q]); if (cinta[i] !== 1 || y < 80 || y > 93) continue; M[Math.round((ang(x, z) / 6.2832 + 1) * A) % A].push(Math.hypot(x, z + Z)); }
    const fuera = new Float32Array(A); for (let a = 0; a < A; a++) { const L = []; for (let k = -2; k <= 2; k++) for (const g of [a, A - a]) L.push(...M[(g + k + A) % A]); L.sort((p, q) => p - q); fuera[a] = L.length ? L[L.length * .88 | 0] : 0; } for (let a = 0; a < A; a++) { let s = 0, w = 0; for (let k = -3; k <= 3; k++) { const v = fuera[(a + k + A) % A], e = v ? Math.exp(-k * k / 4) : 0; s += v * e; w += e; } perfil[a] = s / (w || 1); }
    const R = (a) => { const t = (a / 6.2832 + 1) * A, i = Math.floor(t); return perfil[i % A] + (perfil[(i + 1) % A] - perfil[i % A]) * (t - i); };
    for (let i = 0; i < n; i++) { const [x, y, z] = [0, 1, 2].map((q) => G.p[i * 3 + q]), pa = cinta[i] === 1; if (G.b[i] > .3 || (que[i] !== 'saco' && !pa) || cinta[i] > 1.5 || y > 112 || y < 78) continue; const w = pa ? suave(76, 85, y) : 1 - suave(98, 111, y); if (w < .01) continue;
      const a = ang(x, z), r = Math.hypot(x, z + Z) || 1, dr = (R(a) + (pa ? -.35 * suave(85, 88, y) : .05) - r) * w, e = .07, k = (R(a + e) - R(a - e)) / (2 * e) / R(a), u = [Math.sin(a) - k * Math.cos(a), .06, Math.cos(a) + k * Math.sin(a)], l = Math.hypot(...u); c[i * 3] = x / r * dr; c[i * 3 + 1] = pa ? (97.9 - y) * suave(83, 87.6, y) : 0; c[i * 3 + 2] = (z + Z) / r * dr; nn.set(u.map((v) => v / l * w), i * 3); }
    return { d, c, n: nn };
  }

  // Quita las esquinas que quedan en el ruedo del pantalón y en los hombros: cada punto se acerca al promedio de sus vecinos.
  function relajar(G) {
    const n = G.p.length / 3, id = new Int32Array(n), M = new Map(), P = []; for (let i = 0; i < n; i++) { const k = [0, 1, 2].map((q) => Math.round(G.p[i * 3 + q] * 100)).join(); if (!M.has(k)) { M.set(k, P.length); P.push([G.p[i * 3], G.p[i * 3 + 1], G.p[i * 3 + 2]]); } id[i] = M.get(k); }
    const V = P.map(() => new Map()); for (let t = 0; t < G.i.length; t += 3) for (let e = 0; e < 3; e++) { const a = id[G.i[t + e]], b = id[G.i[t + (e + 1) % 3]]; V[a].set(b, (V[a].get(b) || 0) + 1); V[b].set(a, (V[b].get(a) || 0) + 1); }
    const w = P.map(([x, y], i) => { if ([...V[i].values()].some((c) => c === 1)) return 0; return y < 48 ? .6 * suave(6, 9, y) * suave(48, 42, y) : .5 * suave(14.5, 17, Math.abs(x)) * suave(100, 112, y) * suave(152, 147, y); });
    let A = P; for (let v = 0; v < 6; v++) { const k = v % 2 ? -.9 : 1; A = A.map((p, i) => { if (!w[i]) return p; const s = [0, 0, 0]; for (const j of V[i].keys()) for (let q = 0; q < 3; q++) s[q] += A[j][q]; return p.map((c, q) => c + (s[q] / V[i].size - c) * w[i] * k * .9); }); }
    return { ...G, p: G.p.map((_, i) => A[id[i / 3 | 0]][i % 3]) };
  }

  // La pierna del modelo venía abombada abajo y con esquinas: de la rodilla al ruedo se lleva a un tubo limpio, como pantalón planchado.
  function planchar(G) {
    const p = G.p.slice(), n = G.n.slice(), N = p.length / 3, pa = Int32Array.from({ length: N }, (_, i) => i), f = (i) => { while (pa[i] !== i) i = pa[i] = pa[pa[i]]; return i; }, alto = new Float32Array(N); // solo la tela: los zapatos del modelo no se tocan
    for (let t = 0; t < G.i.length; t += 3) { const a = f(G.i[t]); pa[f(G.i[t + 1])] = a; pa[f(G.i[t + 2])] = f(a); } for (let i = 0; i < N; i++) alto[f(i)] = Math.max(alto[f(i)], p[i * 3 + 1]);
    for (let i = 0; i < p.length; i += 3) { if (alto[f(i / 3)] < 60) continue;
      const x = p[i], y = p[i + 1], z = p[i + 2], s = Math.sign(x), w = y < 70 && G.b[i / 3] < .1 ? 1 - suave(44, 68, y) : 0; if (!w) continue; const t = Math.min(1, Math.max(0, (56 - y) / 50));
      const cx = 10.5 + 1.5 * t, cz = 1 - .7 * t, hx = 7.1 - .3 * t, hz = 8.8 - .1 * t, dx = Math.abs(x) - cx, dz = z - cz, r = Math.hypot(dx, dz) || 1, R = 1 / Math.hypot(dx / r / hx, dz / r / hz), q = r * (1 - w) + w * R * (1 + Math.max(-.07, Math.min(.06, (r / R - 1) * .3)));
      p[i] = s * (cx + dx / r * q); p[i + 2] = cz + dz / r * q; const u = [s * dx / hx / hx, .012, dz / hz / hz], l = Math.hypot(...u); if (u[0] * n[i] + u[2] * n[i + 2] > 0) { let m = 0; for (let k = 0; k < 3; k++) { n[i + k] += (u[k] / l - n[i + k]) * w * .85; m += n[i + k] ** 2; } m = Math.sqrt(m) || 1; for (let k = 0; k < 3; k++) n[i + k] /= m; }
    }
    return { ...G, p, n };
  }

  const una = {}, modelo = (f) => una[f] ||= guion(`modelos/${f}.js`).catch((e) => { delete una[f]; throw e; });
  // Cambia proporciones de la cara: nariz y labios más anchos o finos, pómulos, mandíbula, ojos. Cada número es cuánto crece (0.2 = 20 %).
  function rasgos(P, o) {
    const g = (v, a) => Math.exp(-((v / a) ** 2)), ala = (P[48][1] + P[278][1]) / 2, xa = Math.abs(P[48][0] - P[278][0]) / 2, lab = (P[13][1] + P[14][1]) / 2, ml = Math.abs(P[61][0] - P[291][0]) / 2, ojo = (P[33][1] + P[263][1]) / 2, xo = (Math.abs(P[159][0]) + Math.abs(P[386][0])) / 2, po = P[50][1], qu = P[172][1], me = P[152][1], an = Math.abs(P[234][0]);
    return P.map(([x, y, z]) => {
      const s = Math.sign(x), ax = Math.abs(x); let dx = 0, dy = 0, dz = 0;
      const na = g(y - ala, 1.15) * g(Math.max(0, ax - xa), .8); dx += x * (o.nariz || 0) * na; dz -= (o.nariz || 0) * .9 * na * (1 - Math.min(1, ax / xa)); dz += (o.puente || 0) * g(y - (ojo + ala) / 2 - .4, 1.4) * g(x, 1);
      const la = g(x / ml, .95) * g(y - lab, 1.7); dy += (y - lab) * (o.labios || 0) * la * g(y - lab, 1.5); dz += (o.labios || 0) * .55 * la; dx += x * (o.labios || 0) * .12 * la;
      dx += x * ((o.cara || 0) * suave(me - 1, qu, y) + (o.pomulo || 0) * g(y - po, 1.8) * suave(2.5, 5, ax) + (o.quijada || 0) * g(y - qu, 2.6) * suave(2, 4.5, ax)); dz += (o.pomulo || 0) * 3 * g(y - po, 1.5) * g(ax - 4.6, 1.8); dy -= (o.menton || 0) * g(y - me, 2.2) * g(x, 3.5);
      const oj = g(y - ojo, .9) * g(ax - xo, 1.9); dy += -(y - ojo) * (o.ojo || 0) * oj + (o.rasga || 0) * (ax - xo) * .12 * oj;
      return [dx, dy, dz].map((v) => Math.max(-1.1, Math.min(1.1, v))).map((v, q) => (q ? v : s * Math.abs(v) * Math.sign(v * s || 1)));
    });
  }
  // Los sombreadores se mandan a preparar todos a la vez apenas hay materiales, mientras se arma la cara y la tela.
  // Si no, la tarjeta los prepara uno por uno en el primer cuadro y la página se congela varios segundos.
  let tibio = null;
  function calentar(m) {
    const g = new T.Group(), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 0, 1, 0], 3)); for (const k of ['normal', 'color']) geo.setAttribute(k, new T.Float32BufferAttribute(9, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(6, 2));
    const pelo = m.matPelo(), F = (o) => new T.MeshPhysicalMaterial(o); for (const mat of [...Object.values(m.mat), pelo, F({ map: m.tC, bumpMap: m.tC, side: T.DoubleSide, clearcoat: .3 }), F({ side: T.DoubleSide }), F({}), F({ side: T.DoubleSide, sheen: 1 })]) g.add(new T.Mesh(geo, mat));
    const sg = new T.Group(); for (const o of m.mallas) if (o.customDepthMaterial) { const s = o.customDepthMaterial; s.map = o.material.map; s.side = o.material.side; sg.add(new T.Mesh(geo, s)); }
    for (const con of [1, 0]) for (const side of [T.BackSide, T.DoubleSide, T.FrontSide]) sg.add(new T.Mesh(geo, new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: con ? m.tC : null, side })));
    const rt = new T.WebGLRenderTarget(4, 4), L = [g]; ren.compile(g, cam, esc); ren.compile(esc, cam); ren.setRenderTarget(rt); ren.compile(sg, cam, esc); ren.setRenderTarget(null); L.push(sg);
    tibio = { L, pelo, rt, geo };
  }
  async function cargar(tipo, rostro) {
    await modelo(tipo); let mezcla = null, M = window.MODELO3D[tipo]; const im = {}; M = { ...M, geo: { ...M.geo, cuerpo: ((q) => tipo === 'caballero' ? planchar(q) : q)(relajar(suavizar(suavizar(M.geo.cuerpo), (y) => y < 48))) } };
    if (MEZCLAS[rostro]) { // cara nueva hecha con la forma y la piel de dos modelos
      const [a, b, , piel] = MEZCLAS[rostro], de = async (k) => { if (k === 'base') return { cara: M.cara, cabeza: M.geo.cabeza, img: { cabeza: M.img.cabeza, cabezaN: M.img.cabezaN } }; await modelo(k); return window.HOMBRE3D[k]; }, A = await de(a), B = await de(b), [ia, ib] = [await imagen(A.img.cabeza), await imagen(B.img.cabeza)], c = lienzo(2048), x = c.getContext('2d'); x.drawImage(ia, 0, 0, 2048, 2048); x.globalAlpha = piel; x.drawImage(ib, 0, 0, 2048, 2048);
      mezcla = B.cara.p.map((p, i) => [0, 1, 2].map((q) => (p[q] - A.cara.p[i][q]) * MEZCLAS[rostro][2])); M = { ...M, cara: A.cara, geo: { ...M.geo, cabeza: A.cabeza }, img: { ...M.img, cabezaN: A.img.cabezaN } }; im.cabeza = c; delete M.img.cabeza;
    } else if (rostro !== 'base') { await modelo(rostro); const H = window.HOMBRE3D[rostro]; M = { ...M, cara: H.cara, geo: { ...M.geo, cabeza: H.cabeza }, img: { ...M.img, ...H.img } }; }
    await Promise.all(Object.entries(M.img).map(async ([k, v]) => im[k] = await imagen(v)));
    if (RASGOS[rostro]) { const b = M.cara.p.map((p, i) => [0, 1, 2].map((q) => p[q] + (mezcla ? mezcla[i][q] : 0))), r = rasgos(b, RASGOS[rostro]); mezcla = r.map((v, i) => v.map((c, q) => c + (mezcla ? mezcla[i][q] : 0))); }
    const N = 2048, det = pixeles(im.detalle, N).data, zr = pixeles(im.zona, N).data, zona = new Uint8Array(N * N);
    for (let i = 0; i < zona.length; i++) zona[i] = Math.round(zr[i * 4] / 40);
    const m = { tipo, mezcla, cual: rostro, cara: M.cara, N, det, zona, cab: pixeles(im.cabeza, N), mallas: [], mat: {}, firma: {} };
    const tex = (c, color) => { const t = new T.CanvasTexture(c); if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    const nor = (i) => { const t = new T.Texture(i); t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t; };
    // la ropa se sube directo desde la memoria, sin pasar por un lienzo
    const cruda = () => { const t = plana(N, N, 1); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
    m.cK = lienzo(N); m.tC = cruda(); m.tK = tex(m.cK, 1);
    m.tV = cruda();
    // frente del saco (0), del chaleco (1) y los de la versión anterior, para la transición
    { const W = Frente3D.W, H = Frente3D.H; m.f = [0, 1].map(() => ({ tc: plana(W, H, 1), tr: plana(W / 2, H / 2), tv: plana(W, H, 1), trv: plana(W / 2, H / 2), id: '', idv: '', bot: null, botv: null })); }
    m.U = { uPrev: { value: m.tV }, uPaso: { value: 1 }, uDet: { value: nor(im.detalle) }, uSin: { value: 0 }, uMete: { value: 0 }, uSinG: { value: 0 }, uPinza: { value: 0 }, uPisoT: { value: .4 }, uMen: { value: new T.Vector4(0, 1, 0, 0) }, uTapa: { value: 0 }, uAbreC: { value: 0 }, uAoC: { value: .8 }, uHeb: { value: 1 }, uRecto: { value: 0 }, uEspR: { value: 0 }, uEspCh: { value: new T.Color() }, uCamisa: { value: new T.Color() }, uChaleco: { value: new T.Color() }, uIgual: { value: 1 }, uAlto: { value: 180 }, uAxila: { value: 17 }, uF0: { value: m.f[0].tc }, uF1: { value: m.f[1].tc }, uR0: { value: m.f[0].tr }, uR1: { value: m.f[1].tr }, uV0: { value: m.f[0].tv }, uV1: { value: m.f[1].tv }, uBor: { value: tex(Frente3D.borrador(tipo)) }, uRango: { value: new T.Vector2(-6, 186) }, uLinea: { value: null }, uCraneo: { value: new T.Vector4() }, uPelo: { value: new T.Color() }, uVello: { value: 0 }, uCorto: { value: 0 }, uFoto: { value: null }, uPro: { value: new T.Matrix4() }, uHayFoto: { value: 0 }, uPoro: { value: tex(lienzo(4)) }, uFoto2: { value: null }, uPro2: { value: [0, 1, 2, 3].map(() => new T.Matrix4()) }, uDir2: { value: [0, 1, 2, 3].map(() => new T.Vector3(0, 0, 1)) }, uEsp2: { value: 0 }, uRapa: { value: new Float32Array(12).fill(1) }, uRapaY: { value: new T.Vector2(160, 10) }, uHay2: { value: 0 }, uZOre: { value: 0 }, uIni: { value: null }, uLiso: { value: 0 }, uVuelta: { value: 0 }, uCam: { value: 0 }, uCamV: { value: 0 }, uPantalon: { value: new T.Color() }, uPanIgual: { value: 1 }, uCinto: { value: new T.Color() }, uFosa: { value: [0, 1].map(() => new T.Vector3(0, -99, 0)) } };
    m.U.uIni.value = tex(lienzo(4), 1);
    { const a = new Float32Array(128); for (let i = 0; i < 128; i++) a[i] = Cabello3D.linea(i / 127 * 180); const t = new T.DataTexture(a, 128, 1, T.RedFormat, T.FloatType); t.needsUpdate = true; m.U.uLinea.value = t; }
    const nC = nor(im.normal), nK = nor(im.cabezaN), F = (o) => new T.MeshPhysicalMaterial(o), n = (k) => new T.Vector2(k, k);
    const fr = [50, 280, 151].map((i) => { const [, , , u, v] = M.cara.p[i]; return m.cab.data[(((1 - v) * N | 0) * N + (u * N | 0)) * 4]; }).sort((a, b) => a - b)[1], claro = rostro === 'base' ? 1 : Math.min(1.12, fr / 208); // piel del modelo frente a la del modelo 1
    m.piel0 = rellenar(m.cab, tipo === 'dama', claro);
    m.mat = {
      traje: F({ side: T.DoubleSide, map: m.tC, normalMap: nC, normalScale: n(1.15), specularIntensity: .45, roughness: .86, sheen: .35, sheenRoughness: .55 }),
      solapa: F({ map: m.tC, normalMap: nC, specularIntensity: .45, roughness: .86, sheen: .3 }),
      camisa: F({ side: T.DoubleSide, color: new T.Color(.84, .84, .85), map: m.tC, normalMap: nC, normalScale: n(1.5), roughness: .82, specularIntensity: .35 }),
      corbata: F({ map: m.tC, normalMap: nC, roughness: .42, sheen: .5, sheenRoughness: .35 }),
      zapato: F({ map: m.tC, normalMap: nC, roughness: .34, clearcoat: .3, clearcoatRoughness: .25 }),
      piel: F({ map: m.tC, normalMap: nC, roughness: .6, sheen: .25, sheenColor: new T.Color('#ff9a7a'), sheenRoughness: .5 }),
      cabeza: F({ map: m.tK, normalMap: nK, normalScale: n(.9), roughness: .6, specularIntensity: .7 }),
      ojo: F({ map: m.tK, color: new T.Color(.62, .6, .59), roughness: .3, specularIntensity: .3, clearcoat: .55, clearcoatRoughness: .04, envMapIntensity: .55 }),
      cara: F({ map: tex(lienzo(640), 1), roughness: .6, specularIntensity: .6, transparent: true, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -200 })
    };
    for (const k in m.mat) m.mat[k].name = k;
    // La tela nueva sube por el cuerpo como una cinta; en el saco, además, se descubre el chaleco.
    // vida del cuerpo: respiración, brazos y giro de cabeza, igual en todas las piezas
    const viva = (h, piel) => {
      Object.assign(h.uniforms, VIDA);
      h.vertexShader = `attribute float brazo;uniform vec3 uCab,uCue;uniform float uResp,uBra,uBasta,uPar;uniform vec4 uOjo[2],uMenV;
        mat3 gira(vec3 a) { float c = cos(a.x), s = sin(a.x), d = cos(a.y), e = sin(a.y), f = cos(a.z), g = sin(a.z); return mat3(c, 0., -s, 0., 1., 0., s, 0., c) * mat3(1., 0., 0., 0., d, e, 0., -e, d) * mat3(f, g, 0., -g, f, 0., 0., 0., 1.); }\n` + h.vertexShader
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
          float kCab = smoothstep(uCue.x, uCue.y, position.y); mat3 mCab = gira(uCab * kCab); objectNormal = mCab * objectNormal;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          ${piel ? `if (uPar > 0. && ${piel}) for (int i = 0; i < 2; i++) { // parpadeo: el párpado de arriba baja hasta el de abajo; uOjo = centro, borde de arriba, abertura y medio ancho
            float dx = (position.x - uOjo[i].x) / uOjo[i].w, arco = max(0., 1. - dx * dx), borde = uOjo[i].y - uOjo[i].z * (1. - arco), sube = position.y - borde;
            float pw = smoothstep(1.15, .1, sube) * smoothstep(-.16, -.06, sube) * smoothstep(0., .25, arco) * step(uCue.z + 4., position.z); transformed.y -= uOjo[i].z * 1.14 * arco * pw * uPar; transformed.z += .1 * pw * uPar * arco; }` : ''}
          { float cy = position.y - uMenV.x - 1.1, cx = position.x / 2.9, fr = smoothstep(uMenV.y - 3.6, uMenV.y - 1.4, position.z), bm = exp(-cy * cy / 3.4 - cx * cx) * fr; transformed.z += 1.15 * bm; transformed.y -= .18 * bm * smoothstep(.5, -1.5, cy); } // mentón un poco más firme: de lado no se ve hundido
          vec3 pc = vec3(0., uCue.x, uCue.z); transformed = mCab * (transformed - pc) + pc;
          float pecho = exp(-pow((position.y - uCue.x + 24.) / 13., 2.)) * (1. - brazo); transformed.z += uResp * .42 * pecho * smoothstep(-4., 9., position.z); transformed.y += uResp * .16 * smoothstep(uCue.x - 34., uCue.x - 8., position.y);
          transformed.y += uBasta * (1. - smoothstep(4., 46., position.y));
          float ho = uCue.x - 13.; transformed.z += (ho - position.y) * uBra * brazo * sign(position.x);`);
    };
    m.viva = (mat, clave, extra) => { mat.customProgramCacheKey = () => 'viva' + clave; mat.onBeforeCompile = (h) => { viva(h, { craneo: 'aZona < .5', cabeza: 'true' }[clave]); extra?.(h); }; return mat; };
    m.crece = (mat, U) => m.viva(mat, 'pelo', (h) => { Object.assign(h.uniforms, U); h.vertexShader = 'attribute vec3 raiz,hebra;varying vec3 vHe;uniform float uCrece;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvHe = normalMatrix * hebra; transformed = mix(raiz, transformed, uCrece);').replace('vec3 pc =', 'vec3 pc ='); });
    // tela escaneada: cada pieza lleva su hilo. uTelaK = repeticiones, relieve, contraste del hilo
    const hilo = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); hilo.needsUpdate = true;
    const animable = (mat, saco) => {
      const tela = mat.userData.tela = { uTela: { value: hilo }, uTelaK: { value: new T.Vector3(6, 0, 0) }, uFibra: { value: new T.Vector3() } };
      mat.customProgramCacheKey = () => 'sastre29' + saco;
      mat.onBeforeCompile = (h) => {
        Object.assign(h.uniforms, m.U, tela);
        viva(h); h.vertexShader = h.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${saco ? 'transformed += sinTapa * uLiso + pechoD * uSin;' : 'transformed += normal * .24 * step(.8, brazo); // el puño queda por fuera de la muñeca'}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${saco ? 'if (uLiso > 0. && dot(lisoN, lisoN) > .1) objectNormal = normalize(mix(objectNormal, lisoN, uLiso)); float gPe = length(pechoN) * uSin; if (gPe > .01) objectNormal = normalize(mix(objectNormal, normalize(pechoN), gPe));' : ''}`); h.vertexShader = 'attribute vec3 sinTapa,lisoN,pechoD,pechoN;uniform float uLiso,uCam,uSin;attribute vec3 cero;attribute float frente,pant;varying float vB,vF,vPa;varying vec3 vQ,vO,vEx,vEy;\n' + h.vertexShader.replace('#include <project_vertex>', 'vB=brazo;vPa=pant;vQ=position;vO=cero;vF=frente;vEx=normalMatrix*vec3(1.,0.,0.);vEy=normalMatrix*vec3(0.,1.,0.);\n#include <project_vertex>');
        h.fragmentShader = 'uniform sampler2D uTela;uniform vec3 uTelaK,uFibra;uniform sampler2D uPrev,uDet;uniform sampler2D uIni;uniform float uPisoT,uPaso,uSin,uMete,uSinG,uTapa,uAbreC,uRecto,uEspR,uHeb,uIgual,uAlto,uAxila,uVuelta,uPinza,uCam,uCamV,uPanIgual;uniform vec3 uCamisa,uEspCh,uChaleco,uPantalon,uCinto;uniform sampler2D uF0,uF1,uR0,uR1,uV0,uV1,uBor;uniform vec2 uRango;varying float vB,vF,vPa;varying vec3 vQ,vO,vEx,vEy;vec2 gPu;float gPa,gCh,gBo,gRa;vec4 gRe;\n// al ponerse el saco: cuándo cubre cada parte (0 = primero). Manga derecha de la muñeca al hombro, luego la espalda, la izquierda y al final el frente\nfloat sacoFase(float h0) { if (uMete < .5) return 1. - clamp((150. * h0 - vQ.y) / (90. * h0), 0., 1.); float al = clamp((vO.y - 84.) / 66., 0., 1.); if (vB > .5 || (vO.y > 112. && abs(vO.x) > uAxila)) return 1. - (vO.x < 0. ? .04 + .3 * al : .5 + .3 * al); float fr = acos(clamp(-vO.z / max(length(vO.xz), .001), -1., 1.)) / 3.1416; return 1. - (.3 + .3 * fr + .12 * step(0., vO.x)); }\n' + h.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
          if (uAbreC > .5 && vO.z > 2. && vO.y > 140.6 && vO.y < 158.5 && abs(vO.x) < (vO.y < 147.6 ? 2. * (vO.y - 140.6) / 7. : 2. + 2.8 * (vO.y - 147.6) / 5.4) - .12) discard; // cuello abierto: la camisa se abre en V
          float cinta = mix(uRango.x, uRango.y, uPaso) + sin(vQ.x * .35 + vQ.z * .3) * 1.6;
          gPu = vec2((vO.x + 20.) / 40., (vO.y - 84.) / 74.); gCh = 0.; gPa = 0.; gRa = 0.;
          ${saco ? 'if (uSin > 0. && sacoFase(uAlto / 180.) < uSin * 1.02) gCh = 1.;' : 'if (uSin > .5) gCh = 1.;'}
          float den = step(0., gPu.x) * step(gPu.x, 1.) * step(0., gPu.y) * step(gPu.y, 1.) * mix(smoothstep(.12, .34, vF), smoothstep(-.05, .1, vF), gCh) * step(vB, mix(.4, .7, gCh));${saco ? '' : ' den *= 1. - smoothstep(150.6, 151.6, vO.y) * smoothstep(5.2, 5.7, abs(vO.x));'} // el cuello de la camisa no recibe el dibujo de la solapa
          gBo = den * texture2D(uBor, gPu).r;
          if (uPaso < 1. && vQ.y > cinta) { vec3 pv = texture2D(uPrev, vMapUv).rgb; if (min(pv.r, min(pv.g, pv.b)) < .9 || min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)) > .8) diffuseColor.rgb = pv; } // lo que no alcanzó a pintarse antes no se ve blanco
          ${saco ? `float gPan = pow(clamp(texture2D(uDet, vMapUv).g * 2., .45, 1.3), 1.8); if (vPa > .5 && vPa < 1.5 && uPanIgual < .5) diffuseColor.rgb = uPantalon * gPan;
          if (vPa > .5 && vPa < 1.5) { // se quitan las manchas de arrugas que traía la tela: del todo abajo y en la cintura, a medias en el muslo
            float gA = max(.55, max(.97 * smoothstep(64., 40., vO.y), .97 * uSin * smoothstep(76., 86., vO.y))), gK = clamp(texture2D(uDet, vMapUv).g * 2., uPisoT, 1.5), gL = mix(gK, .93, gA);
            if (uPanIgual < .5) diffuseColor.rgb = uPantalon * pow(gL, 2.); else diffuseColor.rgb *= pow(gL / gK, 2.2); }
          if (vPa < .5 || vPa > 1.5) { // el saco sin manchas: se quita la sombra ancha que traía pintada y se dejan costuras y bolsillos
            float gK = clamp(texture2D(uDet, vMapUv).g * 2., uPisoT, 1.5), gS = clamp(textureLod(uDet, vMapUv, 1.6).g * 2., uPisoT, 1.5), gW = clamp(textureLod(uDet, vMapUv, 5.2).g * 2., uPisoT, 1.5);
            float gE = smoothstep(.05, .5, gBo); diffuseColor.rgb *= pow(mix(clamp(gS / gW, .5, 1.1), 1., gE) * mix(.95, gW, .14) / mix(gK, gW, gE), 2.2); }
          float h0 = uAlto / 180.; float fase = sacoFase(h0); // el saco se pone desde los hombros hacia abajo (o brazo por brazo)
          if (uTapa > .5 && (vPa < .5 || vPa > 1.5) && (vB > .4 || (vO.z < -3. && vO.y > 99.))) discard; // con el saco abierto puesto, la espalda y las mangas son las del saco
          if (uSin > 0. && (uMete > .5 ? uSinG > .85 : fase < uSin * 1.02) && (vPa < .5 || vPa > 1.5) && vB < .3 && vQ.y < mix(96.9 - clamp(3.5 - abs(vQ.x) * .45, 0., 3.5) * (1. - uRecto) * step(0., vQ.z), 97.4 - 1.7 * step(abs(vQ.x), 2.5) * step(0., vQ.z), uCam) * h0 && vQ.y > 60. * h0) discard; // el faldón del saco no va con chaleco ni en camisa
          if (uSin > 0. && fase < uSin * 1.02 && vQ.y > 72. * h0) {
            float s = pow(clamp(texture2D(uDet, vMapUv).g * 2., .45, 1.3), 1.8);
            float cami = uPaso < 1. && vQ.y > cinta ? uCamV : uCam, bajo = mix((97. - clamp(3.5 - abs(vQ.x) * .45, 0., 3.5) * (1. - uRecto) * step(0., vQ.z)), 101.2, cami) * h0;
            float sisa = uAxila - .9 * sin(clamp((vQ.y / h0 - 118.) / 34., 0., 1.) * 3.1416);
            if (vB > .8 || (vQ.y > 112. * h0 && abs(vQ.x) > sisa)) diffuseColor.rgb = uCamisa * mix(.8, 1., min(s, 1.));
            else if (cami > .5 && vQ.y > bajo) diffuseColor.rgb = uCamisa * mix(.74, 1., min(s, 1.)) * (.82 + .18 * smoothstep(0., 2., vQ.y - bajo));
            else if (cami > .5 && vQ.y > bajo - 3.7 * h0) diffuseColor.rgb = uCinto * (1.15 - .5 * abs((bajo - vQ.y) / (3.7 * h0) - .4));
            else if (vQ.y > bajo) { if (uIgual < .5) diffuseColor.rgb = uChaleco * s; if (uEspR > .5 && vO.z < -2.) { float hy = vO.y - 107.5, hx = abs(vO.x), ra = step(uEspR, 1.5); diffuseColor.rgb = uEspCh * mix(.9 + .05 * sin(vO.x * 38. + vO.y * 38.) + .04 * sin(vO.x * 38. - vO.y * 38.), .9 + .1 * sin(vO.y * 60.), ra); if (uHeb < .5) hy = 9.; if (abs(hy) < 1.25 && hx < 9.5) { diffuseColor.rgb *= abs(hy) > 1.05 ? .55 : 1.12; if (hx < 2. && (hx > 1.5 || abs(hy) > .9 || hx < .2)) diffuseColor.rgb = vec3(.62, .58, .5); } else if (abs(hy) < 1.7 && hx < 9.7) diffuseColor.rgb *= .72; else if (hx < .18) diffuseColor.rgb *= .6; diffuseColor.rgb *= mix(.6, 1., smoothstep(-2., -2.4, vO.z)); gRa = .85 * ra; } diffuseColor.rgb *= smoothstep(0., .5, vQ.y - bajo) * .5 + .5; }
            else { if (uPanIgual < .5) diffuseColor.rgb = uPantalon * gPan; if (vPa < .5 || vPa > 1.5) diffuseColor.rgb /= mix(1., gPan, .9); diffuseColor.rgb *= mix(.6, 1., smoothstep(0., 4., bajo - mix(0., 3.7, cami) * h0 - vQ.y)); }
          }
          if (uSin > 0. && uSin < 1.) totalEmissiveRadiance += vec3(.75, .58, .26) * smoothstep(mix(.025, .012, uMete), 0., abs(fase - uSin * 1.02)) * step(.015, fase) * step(fase, .985) * mix(1., .45 * step(.5, vB + step(112., vO.y) * step(uAxila, abs(vO.x))), uMete);` : ''}
          if (den > 0.) {
            vec4 pa = gCh > .5 ? texture2D(uF1, gPu) : texture2D(uF0, gPu);
            if (uPaso < 1. && vQ.y > cinta) pa = gCh > .5 ? texture2D(uV1, gPu) : texture2D(uV0, gPu);
            gPa = pa.a * den; if (pa.a > .01) diffuseColor.rgb = mix(diffuseColor.rgb, pa.rgb, gPa);
            gRe = gCh > .5 ? texture2D(uR1, gPu) : texture2D(uR0, gPu); gRa = gRe.g * gPa;
          }
          diffuseColor.rgb *= max(.25, mix(1., texture2D(uTela, vMapUv * uTelaK.x).b * 1.99, uTelaK.z * (1. - .9 * gRa)));
          diffuseColor.rgb *= 1. + (texture2D(uTela, vMapUv * uTelaK.x * .137 + .31).b - .5) * .07 * uTelaK.z * (1. - gRa); // vetas suaves del paño
          { // hilo por hilo: ninguno queda igual al de al lado, y de cerca se ve la fibra
            float va = texture2D(uTela, vMapUv * uTelaK.x * vec2(1.9, .16)).b - .5, vb = texture2D(uTela, vMapUv * uTelaK.x * vec2(.14, 1.7) + .4).b - .5, vc = texture2D(uTela, vMapUv * uTelaK.x * 2.9 + .17).b - .5, lm = dot(diffuseColor.rgb, vec3(.3, .59, .11)), ve = (va + vb) * uFibra.x * (1. - gRa);
            diffuseColor.rgb *= max(.4, 1. + ve + vc * uFibra.y * (1. - .9 * gRa)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lm), clamp(ve * .35, -.1, .12)); }
          if (uPaso < 1.) { float dc = vQ.y - cinta; totalEmissiveRadiance += vec3(1., .8, .45) * (smoothstep(.9, 0., abs(dc)) * .8 + smoothstep(3.5, 0., -dc) * step(dc, 0.) * .05) * smoothstep(0., .06, uPaso) * smoothstep(1., .9, uPaso); }
          ${saco ? `if (uPinza > 0. && vPa > .5 && vPa < 1.5 && vO.z > 0.) { float ax = abs(vO.x), al = smoothstep(66., 82., vO.y); diffuseColor.rgb *= 1. - uPinza * al * (.5 * exp(-pow((ax - 5.6 - (96. - vO.y) * .03) / .2, 2.)) + .42 * exp(-pow((ax - 9. - (96. - vO.y) * .03) / .2, 2.))) ; diffuseColor.rgb *= 1. + uPinza * al * .14 * (exp(-pow((ax - 6.2) / .5, 2.)) + exp(-pow((ax - 9.6) / .5, 2.))); } if (uVuelta > 0. && vB < .3 && vQ.y < 30.) { float b = vQ.y - 12.2; diffuseColor.rgb *= 1. - uVuelta * (.62 * smoothstep(.55, .0, b) * smoothstep(-.12, .05, b) + .0) ; diffuseColor.rgb *= 1. + uVuelta * .16 * smoothstep(.25, .0, abs(b + .25)); }` : `if (vB > .8 && vO.x > 20. && vO.x * .565 + vO.z * .825 > 16.3) { // iniciales bordadas en el puño
            vec2 p = vec2(vO.x * .825 - vO.z * .565, vO.y) - vec2(23., 87.1); float ca = cos(.42), sa = sin(.42); p = vec2(p.x * ca + p.y * sa, -p.x * sa + p.y * ca); vec2 u = p / vec2(2.5, 1.25) + .5;
            if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1.) { vec4 s = texture2D(uIni, u); diffuseColor.rgb = mix(diffuseColor.rgb, s.rgb, s.a); } }`}`)
          .replace('#include <normal_fragment_begin>', 'bool gCara = gl_FrontFacing || (uSin > .5 && vO.z > 1. && abs(vO.x) < 15. && vO.y > 112. && vO.y < 154.);\n' + T.ShaderChunk.normal_fragment_begin.replaceAll('gl_FrontFacing', 'gCara'))
          .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_SHEEN\nif (gPa > .5 && uCam * uSin > .5) { material.sheenColor = vec3(0.); material.specularColor = vec3(.018); }\n#endif')
          .replace('#include <opaque_fragment>', 'if (uFibra.z > 0.) { float rz = 1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.); outgoingLight *= mix(1., mix(.82, 1.9, pow(rz, 1.7)), uFibra.z * (1. - gPa * gRa)); } // pelo del terciopelo: oscuro de frente, claro en los bordes\nif (!gCara) outgoingLight = vQ.y > uAlto * .816 ? uCamisa * (.2 + .3 * smoothstep(uAlto * .84, uAlto * .872, vQ.y)) : outgoingLight * .28;\n#include <opaque_fragment>')
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat gHi = texture2D(uTela, vMapUv * uTelaK.x).b; roughnessFactor = mix(roughnessFactor, mix(.86, .3, gRa), gPa); roughnessFactor = clamp(roughnessFactor + (.5 - gHi) * .5 * min(1., uTelaK.z) * (1. - gRa), .12, 1.);')
          .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          normal = normalize(mix(normal, nonPerturbedNormal, max(gPa, gBo * (1. - gCh)) * mix(.88, 1., gCh)));${saco ? '\n          if ((vPa > .5 && vPa < 1.5) || (uSin > .5 && vO.y < 98. && vB < .3)) normal = normalize(mix(normal, nonPerturbedNormal, max(.82 * smoothstep(60., 36., vO.y), .85 * uSin * smoothstep(80., 86., vO.y)))); // abajo y en la cintura la tela cae lisa' : ''}
          { vec2 te = texture2D(uTela, vMapUv * uTelaK.x).rg * 2. - 1.; normal = normalize(normal + tbn * vec3(te * uTelaK.y * (1. - .8 * gRa), 0.)); te = texture2D(uTela, vMapUv * uTelaK.x * 2.9 + .17).rg * 2. - 1.; normal = normalize(normal + tbn * vec3(te * uTelaK.y * uFibra.y * .8 * (1. - gRa), 0.)); }
          if (gPa > .02) { vec2 e = vec2(1.6 / 1440., 1.6 / 2664.); vec4 a0, a1, b0, b1;
            if (gCh > .5) { a0 = texture2D(uR1, gPu - vec2(e.x, 0.)); a1 = texture2D(uR1, gPu + vec2(e.x, 0.)); b0 = texture2D(uR1, gPu - vec2(0., e.y)); b1 = texture2D(uR1, gPu + vec2(0., e.y)); }
            else { a0 = texture2D(uR0, gPu - vec2(e.x, 0.)); a1 = texture2D(uR0, gPu + vec2(e.x, 0.)); b0 = texture2D(uR0, gPu - vec2(0., e.y)); b1 = texture2D(uR0, gPu + vec2(0., e.y)); }
            normal = normalize(normal - (vEx * (a1.r - a0.r) + vEy * (b1.r - b0.r)) * 2.2 * gPa); }`);
      };
    };
    for (const k of ['traje', 'solapa']) animable(m.mat[k], 1); for (const k of ['camisa', 'corbata', 'zapato']) animable(m.mat[k], 0);
    // tono propio del modelo, medido en los mismos puntos que se miden en la foto
    const ton = [[], [], []]; for (const i of Rostro.MEJILLAS) { const [, , , u, v] = M.cara.p[i], j = ((1 - v) * N | 0) * N + (u * N | 0); for (let q = 0; q < 3; q++) ton[q].push(m.cab.data[j * 4 + q]); }
    m.tono = ton.map((v) => v.sort((a, b) => a - b)[v.length >> 1]);
    // los mechones son láminas: se iluminan igual por ambos lados
    const parejo = (h) => { h.fragmentShader = h.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
    // brillo de cabello: la luz resbala a lo largo de cada hebra en dos bandas
    const brillo = (h) => { h.fragmentShader = 'varying vec3 vHe;\n' + h.fragmentShader.replace('#include <opaque_fragment>', `
      #if NUM_DIR_LIGHTS > 0
      { vec3 he = normalize(vHe), ve = normalize(vViewPosition); float som = clamp(dot(reflectedLight.directDiffuse, vec3(.33)) / max(.0005, dot(diffuseColor.rgb, vec3(.33))), 0., 1.);
        for (int i = 0; i < NUM_DIR_LIGHTS; i++) { vec3 hv = normalize(directionalLights[i].direction + ve); float a = dot(normalize(he + normal * .12), hv), b = dot(normalize(he - normal * .22), hv);
          float s1 = pow(max(0., 1. - a * a), 90.), s2 = pow(max(0., 1. - b * b), 22.), f = smoothstep(-.1, .5, dot(normal, directionalLights[i].direction));
          outgoingLight += dot(directionalLights[i].color, vec3(.333)) * vec3(1.06, 1., .92) * f * som * (s1 * .02 + s2 * (diffuseColor.rgb * .5 + .002)); } }
      #endif
      #include <opaque_fragment>`); };
    m.mat.oreja = F({ vertexColors: true, side: T.DoubleSide, roughness: .58, specularIntensity: .5 }); m.viva(m.mat.oreja, 'oreja', (h) => { h.fragmentShader = h.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor * vColor;'); });
    // cabeza ajustada a la foto: piel lisa con la foto de frente y, si hay, las de los lados proyectadas encima (las cuatro van juntas en una sola imagen)
    m.U.uFoto2.value = tex(lienzo(4), 1);
    m.mat.craneo = F({ vertexColors: true, roughness: .6, specularIntensity: .45, side: T.DoubleSide });
    // la luz entra un poco en la piel: donde empieza la sombra queda un borde rojizo
    const carne = (h, ext = '') => { h.fragmentShader = h.fragmentShader.replace('#include <opaque_fragment>', `
      #if NUM_DIR_LIGHTS > 0
      { float nl = dot(normal, directionalLights[0].direction), te = smoothstep(-.28, .06, nl) * (1. - smoothstep(.06, .5, nl)); outgoingLight += diffuseColor.rgb * directionalLights[0].color * vec3(.09, .018, .006) * te${ext}; }
      #endif
      if (!gl_FrontFacing) outgoingLight *= .16; // por dentro de la nariz y la boca no entra luz
      #include <opaque_fragment>`); };
    m.viva(m.mat.craneo, 'craneo', (h) => {
      Object.assign(h.uniforms, m.U); m.U.uFoto.value = m.mat.cara.map;
      h.vertexShader = 'attribute float aZona,aCue;varying float vZona,vCue;varying vec3 vQ,vNq;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvNq = normal; vZona = aZona; vCue = aCue; vQ = position;');
      h.fragmentShader = `uniform float uAbreC,uAoC;uniform sampler2D uLinea,uFoto,uFoto2;uniform vec4 uCraneo,uMen;uniform vec3 uPelo,uDir2[4],uFosa[2];uniform vec2 uRapaY;uniform float uRapa[12],uVello,uCorto,uHayFoto,uHay2,uEsp2,uZOre;uniform mat4 uPro,uPro2[4];varying vec3 vQ,vNq;varying float vZona,vCue;uniform sampler2D uPoro;vec3 gFo,gPi;float gPo = 0.;float gA,gSo,gNa,gAo,gAf;vec2 gUv;
        float azar3(vec3 p) { p = fract(floor(p) * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
        float grano(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(azar3(i), azar3(i + vec3(1., 0., 0.)), f.x), mix(azar3(i + vec3(0., 1., 0.)), azar3(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(azar3(i + vec3(0., 0., 1.)), azar3(i + vec3(1., 0., 1.)), f.x), mix(azar3(i + vec3(0., 1., 1.)), azar3(i + vec3(1.)), f.x), f.y), f.z); }\n` + h.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
          if (uAbreC > .5 && vQ.y < 152.35 && vZona < .5 && vCue > -.5) discard; vec3 gCol = vColor; // con el cuello abierto, la piel del pecho sigue desde aquí
          { float oreja = step(.5, vZona) * step(vZona, 1.5), an = abs(atan(vQ.x, vQ.z - uCraneo.z)) / 3.14159, li = uCraneo.x + texture2D(uLinea, vec2(an, .5)).r, at = smoothstep(.25, .34, an) * uCorto; vec3 n = normalize(vNq); mat3 gi = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6);
          { float a = grano(vQ * .7) - .5, b = grano(vQ * 2.3 + 9.) - .5, c = grano(vQ * 14.) - .5; float ro = exp(-pow(distance(vec3(abs(vQ.x), vQ.yz), vec3(5.4, uFosa[0].y + .6, uFosa[0].z - 4.)) / 3.2, 2.)); gPi = (1. + c * .11 + b * .10 + a * .06) * vec3(1. + a * .06 + ro * .05, 1. - a * .11 - b * .06 - ro * .05, 1. - a * .14 - b * .08 - ro * .06); diffuseColor.rgb *= gPi;
            if (uHayFoto > .5) { vec3 w = pow(abs(n), vec3(4.)); w /= w.x + w.y + w.z; gPo = 0.; for (int i = 0; i < 2; i++) { vec3 p = i == 0 ? vQ * .5 : gi * vQ * .43; gPo += (texture2D(uPoro, p.zy).r * w.x + texture2D(uPoro, p.xz).r * w.y + texture2D(uPoro, p.xy).r * w.z - .502) * .3; } diffuseColor.rgb *= 1. + gPo; } } // los poros de la mejilla siguen por los lados, el cuello y las orejas
          gSo = smoothstep(mix(-.35, -1.1, at), mix(.9, 2.6, at), vQ.y - li + (grano(gi * vQ * 24.) - .3) * 1.1) * uVello * (1. - oreja); { float h = clamp((vQ.y - uRapaY.x) / uRapaY.y, 0., 1.) * 11.; int i0 = int(min(floor(h), 10.)); float ra = mix(uRapa[i0], uRapa[i0 + 1], h - float(i0)); gSo *= mix(1., clamp(.16 + ra * .95 + (grano(gi * vQ * 33.) - .5) * .34, 0., 1.), smoothstep(.24, .33, an)); } diffuseColor.rgb = mix(diffuseColor.rgb, uPelo * .7, gSo);
          gFo = vec3(0.); gA = 0.;
          if (uHay2 > .5) { float W = 0., mx = 0.; for (int i = 0; i < 4; i++) { if (float(i) >= uHay2) break; float la = uEsp2 > .5 && vQ.x * uDir2[i].x < 0. ? -1. : 1., ca = dot(vec3(n.x * la, n.yz), uDir2[i]); vec4 pu = uPro2[i] * vec4(vQ.x * la, vQ.yz, 1.); vec2 u = clamp(pu.xy / pu.w, 0., 1.); vec4 f = texture2D(uFoto2, (u + vec2(i == 1 || i == 3 ? 1. : 0., i > 1 ? 1. : 0.)) * .5); float w = f.a * smoothstep(.12, .5, ca), p = w * ca * ca * ca * ca; gFo += f.rgb * p; W += p; mx = max(mx, w); } gFo /= max(W, 1e-4); gA = mx * .85 * smoothstep(uZOre + .2, uZOre + 1.5, vQ.z) * (1. - oreja); }
          vec4 pv = uPro * vec4(vQ, 1.); vec4 g = texture2D(uFoto, pv.xy / pv.w); float a1 = g.a * uHayFoto * (1. - oreja) * smoothstep(uCraneo.z - .5, uCraneo.z + 2., vQ.z) * mix(smoothstep(.12, .72, n.z), smoothstep(.3, .75, n.z), min(uHay2, 1.)); a1 = max(a1, g.a * uHayFoto * (1. - oreja) * (1. - smoothstep(.5, .85, abs(vQ.x) / uCraneo.y)) * smoothstep(uCraneo.w - .6, uCraneo.w + .4, vQ.y) * smoothstep(uCraneo.x + .5, uCraneo.x - 1., vQ.y) * smoothstep(uCraneo.z + 2., uCraneo.z + 3.5, vQ.z)); if (vZona > 1.5) a1 = 1.;
          gFo = mix(gFo, g.rgb, a1 / max(a1 + gA * (1. - a1), .001)); gA = (a1 + gA * (1. - a1)) * (1. - vCue) * smoothstep(uCraneo.w - 7.5, uCraneo.w - 5.8, vQ.y) * (1. - smoothstep(.3, .62, -normalize(vNq).y) * smoothstep(-4.2, -5.6, vQ.y - uFosa[0].y)); gNa = 1. - .55 * smoothstep(1.5, .35, min(distance(vQ, uFosa[0]), distance(vQ, uFosa[1]))) * (1. - gA) * uHayFoto;
          { float dj = mix(uMen.x, uMen.z, (uMen.y - vQ.z) / (uMen.y - uMen.w)) - vQ.y; gNa *= 1. - .62 * smoothstep(-.1, 1.1, dj) * (1. - .55 * smoothstep(2., 8., dj)) * (1. - oreja); } // sombra de la mandíbula sobre el cuello
          gAo = mix(1., clamp(dot(gCol, vec3(.333)), 0., 1.), .7); diffuseColor.rgb = mix(diffuseColor.rgb, gFo * .62 * gAo, gA) * gNa; gUv = pv.xy / pv.w; gAf = a1; }`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor *= 1. - .85 * gA * (1. - smoothstep(.03, .2, dot(gFo, vec3(.3, .59, .11))));') // lo oscuro de la foto (iris, cejas, bigote) no lleva velo de brillo
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= gCol * gPi * (1. + gPo) * (1. - gSo); totalEmissiveRadiance = mix(totalEmissiveRadiance * gNa, gFo * .22 * gAo * gNa, gA);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { float e = .05, p0 = grano(vQ * 11.), fr = 1. - gSo; vec3 d = vec3(grano((vQ + vec3(e, 0., 0.)) * 11.) - p0, grano((vQ + vec3(0., e, 0.)) * 11.) - p0, grano((vQ + vec3(0., 0., e)) * 11.) - p0); normal = normalize(normal - (viewMatrix * vec4(d, 0.)).xyz * .16 * fr); }
          if (gAf > .02) { // arrugas y poros de la foto con relieve de verdad: reciben la luz de la escena
            vec2 dx = dFdx(gUv) * 1.5, dy = dFdy(gUv) * 1.5; vec3 lu = vec3(.3, .59, .11); float h0 = dot(texture2D(uFoto, gUv).rgb, lu), hx = dot(texture2D(uFoto, gUv + dx).rgb, lu) - h0, hy = dot(texture2D(uFoto, gUv + dy).rgb, lu) - h0;
            vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1), fu = .06 * gAf * smoothstep(.02, .09, h0);
            vec3 gr = sign(det) * (clamp(hx, -.06, .06) * r1 + clamp(hy, -.06, .06) * r2) * fu; float lg = length(gr), tp = abs(det) * .55; if (lg > tp) gr *= tp / lg; if (abs(det) > 1e-9) normal = normalize(abs(det) * normal - gr); }`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          { float gr = grano(vQ * 5.) * .5 + grano(vQ * 17.) * .5, te = smoothstep(3.2, 0., abs(vQ.x)) * smoothstep(uCraneo.z + 4., uCraneo.z + 8., vQ.z); roughnessFactor = mix(.7, .46, te) + (gr - .5) * .22; if (vZona > 1.5 && vZona < 2.5) roughnessFactor = .14; }`); carne(h, ' * (1. - gSo)');
    });
    // manos: sombra donde entran al puño y sin la raya marcada del dorso
    m.viva(m.mat.piel, 'piel', (h) => {
      h.uniforms.uAlto = m.U.uAlto; h.vertexShader = 'attribute vec3 cero;varying vec3 vO;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = cero;');
      h.fragmentShader = 'uniform float uAlto;varying vec3 vO;\n' + h.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float gMu = (vO.y + (abs(vO.x) - 25.) * .16 - vO.z * .06) * 181. / uAlto; float gOs = mix(1., .3, smoothstep(83.2, 86.4, gMu)) * mix(1., .86, smoothstep(80.5, 84., gMu)); diffuseColor.rgb *= mix(vec3(1.), pow(vec3(gOs), vec3(.82, 1., 1.06)), step(15., abs(vO.x)));`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= gOs;').replace('#include <normal_fragment_maps>', T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * mix(1., .22, smoothstep(76.5, 78.5, gMu));'));
    });
    m.viva(m.mat.ojo, 'ojo'); m.viva(m.mat.cara, 'cara', (h) => { // el borde de la foto se disuelve en la cabeza
      h.vertexShader = 'attribute float aBorde;varying float vBorde;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBorde = aBorde;');
      h.fragmentShader = 'varying float vBorde;\n' + h.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= smoothstep(0., 1., vBorde);');
    });
    // cuero cabelludo: sombra de pelo que sigue el nacimiento real, sin el casco pintado del modelo
    m.viva(m.mat.cabeza, 'cabeza', (h) => {
      m.U.uFoto.value = m.mat.cara.map; h.vertexShader = 'varying vec3 vNq;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvNq = normal;');
      Object.assign(h.uniforms, m.U);
      h.vertexShader = 'varying vec3 vQ;\n' + h.vertexShader.replace('#include <project_vertex>', 'vQ=position;\n#include <project_vertex>');
      h.fragmentShader = 'uniform sampler2D uLinea;uniform vec4 uCraneo;uniform vec3 uPelo;uniform float uVello,uCorto;uniform sampler2D uFoto;uniform mat4 uPro;uniform float uHayFoto;varying vec3 vQ;varying vec3 vNq;vec4 gFo;float gPl,gSo;\n' + h.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
          gPl = clamp((1. - texture2D(map, vMapUv).a) * 2.1, 0., 1.);
          { float an = abs(atan(vQ.x, vQ.z - uCraneo.z)) / 3.14159, li = uCraneo.x + texture2D(uLinea, vec2(an, .5)).r, ru = fract(sin(dot(floor(vQ * 9.), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          float oreja = smoothstep(uCraneo.y + .5, uCraneo.y + 1.1, abs(vQ.x)) * step(vQ.y, uCraneo.x - 2.6);
          gSo = smoothstep(mix(-.35, -1.1, smoothstep(.25, .34, an) * uCorto), mix(.9, 2.6, smoothstep(.25, .34, an) * uCorto), vQ.y - li + ru * .5) * uVello * (1. - oreja); diffuseColor.rgb = mix(diffuseColor.rgb, uPelo * .7, gSo);
          vec4 pv = uPro * vec4(vQ, 1.); gFo = texture2D(uFoto, pv.xy / pv.w); float fr = smoothstep(.16, .62, normalize(vNq).z) * smoothstep(uCraneo.z - .5, uCraneo.z + 2.5, vQ.z); gFo.a *= fr * uHayFoto * (1. - smoothstep(uCraneo.y + .1, uCraneo.y + .7, abs(vQ.x)) * step(vQ.y, uCraneo.x - 2.6)); diffuseColor.rgb = mix(diffuseColor.rgb, gFo.rgb * .5, gFo.a); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n{ float te = smoothstep(3.2, 0., abs(vQ.x)) * smoothstep(uCraneo.z + 4., uCraneo.z + 8., vQ.z); roughnessFactor = mix(.72, .5, te) + (fract(sin(dot(floor(vQ * 16.), vec3(12.9898, 78.233, 37.719))) * 43758.5453) - .5) * .1; }')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= 1. - gSo; totalEmissiveRadiance = mix(totalEmissiveRadiance, gFo.rgb * .52, gFo.a);')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, gPl));'); carne(h, ' * (1. - gSo)');
    });
    const PIEL3 = ['piel', 'cabeza', 'cara']; m.mat.piel.emissiveMap = m.tC; m.mat.cabeza.emissiveMap = m.tK; m.mat.cara.emissiveMap = m.mat.cara.map; for (const k of PIEL3) { m.mat[k].emissive = new T.Color(.3, .3, .3); m.mat[k].color.setScalar(.72); } m.mat.cara.emissive.setScalar(.52); m.mat.cara.color.setScalar(.5); m.mat.cara.specularIntensity = .35; m.mat.cara.side = T.DoubleSide;
    m.matPelo = () => { const u = { uCrece: { value: 1 } }, mat = m.crece(F({ vertexColors: true, side: T.DoubleSide, roughness: .62, specularIntensity: .16 }), u), antes = mat.onBeforeCompile; mat.onBeforeCompile = (h) => { antes(h); parejo(h); brillo(h); }; mat.envMapIntensity = .35; mat.userData.u = u; return mat; };
    m.g = new T.Group();
    const malla = (P, indices, mat) => {
      const g = new T.BufferGeometry(), A = (a, k) => new T.BufferAttribute(new Float32Array(a), k);
      g.setAttribute('position', A(P.p, 3)); g.setAttribute('normal', A(P.n, 3)); g.setAttribute('uv', A(P.u, 2)); g.setAttribute('brazo', A(P.b, 1)); g.setIndex(indices); if (P === M.geo.cuerpo) g.setAttribute('pant', A(Prendas3D.islas(m).pantalon, 1)); g.setAttribute('cero', A(P.p, 3)); if (P === M.geo.cuerpo) { const L = P.liso ||= sinTapas(P); g.setAttribute('sinTapa', A(L.d, 3)); g.setAttribute('lisoN', A(L.n, 3)); const is = Prendas3D.islas(m), C = P.pecho ||= pechoLiso(P, is.que, is.pantalon); g.setAttribute('pechoD', A(C.d, 3)); g.setAttribute('pechoN', A(C.n, 3)); } g.setAttribute('frente', A(P.n.filter((_, i) => i % 3 === 2).map((f, i) => tipo === 'caballero' && Math.abs(P.p[i * 3]) < 8.4 && P.p[i * 3 + 1] > 118 && P.p[i * 3 + 1] < 158 && P.p[i * 3 + 2] > 5 ? Math.max(f, .5) : tipo === 'caballero' && P.b[i] < .3 && Math.abs(P.p[i * 3]) > 7 && P.p[i * 3 + 1] > 92 && P.p[i * 3 + 1] < 113 && P.p[i * 3 + 2] > -2.5 ? Math.max(f, .4) : f), 1));
      const o = new T.Mesh(g, mat); if (mat === m.mat.traje) { const s = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); s.onBeforeCompile = (h) => { Object.assign(h.uniforms, { uLiso: m.U.uLiso, uCam: m.U.uCam, uSin: m.U.uSin }); h.uniforms.uAlto = m.U.uAlto; h.vertexShader = 'attribute vec3 sinTapa,pechoD;attribute float pant,brazo;varying vec3 vK;uniform float uLiso,uCam,uSin;\n' + h.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = vec3(position.y, pant, brazo); transformed += sinTapa * uLiso + pechoD * uSin;'); h.fragmentShader = 'varying vec3 vK;uniform float uSin,uAlto;\n' + h.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nif (uSin > .5 && (vK.y < .5 || vK.y > 1.5) && vK.z < .3 && vK.x < 97. * uAlto / 180. && vK.x > 60. * uAlto / 180.) discard;'); }; o.customDepthMaterial = s; } // la sombra también sin tapa
      o.castShadow = true; o.receiveShadow = true; o.userData = { orig: new Float32Array(P.p), base: new Float32Array(P.p), zona: mat === m.mat.ojo ? 'ojo' : mat === m.mat.cabeza ? 'cabeza' : '', brazo: P.b }; m.g.add(o); m.mallas.push(o);
    };
    // cada triángulo va al material de la zona donde cae su centro
    m.geo = M.geo; const G = M.geo; const repartir = (P, fn) => { const r = {}; for (let i = 0; i < P.i.length; i += 3) { const t = P.i.slice(i, i + 3), u = (t.reduce((s, j) => s + P.u[j * 2], 0) / 3 % 1 + 1) % 1, v = ((1 - t.reduce((s, j) => s + P.u[j * 2 + 1], 0) / 3) % 1 + 1) % 1; (r[fn(u, v, t)] ||= []).push(...t); } for (const k in r) malla(P, r[k], m.mat[k]); };
    const bajo = (t) => t.every((j) => G.cuerpo.p[j * 3 + 1] < 15); // los pies del modelo se cambian por los del zapato nuevo
    repartir(G.cuerpo, (u, v, t) => bajo(t) && zona[Math.min(N - 1, v * N | 0) * N + Math.min(N - 1, u * N | 0)] === 0 ? 'zapato' : ZONAS[zona[Math.min(N - 1, v * N | 0) * N + Math.min(N - 1, u * N | 0)]]);
    repartir(G.cabeza, (u, v, t) => G.cabeza.p[t[0] * 3 + 1] < G.h.Head[1] + 14 && u * 800 > 157 && u * 800 < 282 && v * 800 > 672 ? 'ojo' : 'cabeza');
    const cy = G.h.Head[1] + 9, cz = G.h.Head[2] + 1, np = G.pelo.n; for (let i = 0; i < np.length; i += 3) { const a = [G.pelo.p[i], G.pelo.p[i + 1] - cy, G.pelo.p[i + 2] - cz], l = Math.hypot(...a) || 1; for (let q = 0; q < 3; q++) np[i + q] = a[q] / l; }
    m.mallas.forEach((o) => { if (o.material === m.mat.zapato) o.visible = false; }); VIDA.uCue.value.set(G.h.Neck[1] + 1.5, G.h.Head[1] + 5, G.h.Neck[2]);
    m.mapaXY = ubicar(G.cuerpo, N, tipo); m.liso = alisar(m); m.aj = ajuste(m, G.cuerpo, N); horma(m, G.cuerpo, zona, N);
    // qué tanto pelo hay en cada vértice de la cabeza, para poder recortarlo
    { const q = lienzo(64).getContext('2d', { willReadFrequently: true }); q.drawImage(im.cabeza, 0, 0, 64, 64); const D = q.getImageData(0, 0, 64, 64).data, [a, b] = (tipo === 'dama' ? [60, 110] : [95, 165]).map((x) => x * claro);
      m.vello = G.cabeza.b.map((_, i) => { const u = G.cabeza.u[i * 2] * 64 | 0, v = (1 - G.cabeza.u[i * 2 + 1]) * 64 | 0; return v > 37 || v < 0 || u < 0 || u > 63 ? 0 : 1 - suave(a, b, D[(v * 64 + u) * 4]); }); m.craneo = [0, G.h.Head[1] + 8, G.h.Head[2] + 1.5]; }
    let s = 0, c = 0; const p = G.cuerpo.p; for (let i = 0; i < p.length; i += 3) if (p[i + 1] > 18 && p[i + 1] < 40) { s += Math.abs(p[i]); c++; } m.eje = s / c;
    m.alto = 0; for (const q of [G.cabeza.p]) for (let i = 1; i < q.length; i += 3) m.alto = Math.max(m.alto, q[i]); m.U.uAlto.value = m.alto;
    if (!tibio) calentar(m); return m;
  }

  // Reconstruye la piel que el modelo trae tapada por pelo pintado, extendiendo el color de la piel vecina.
  function rellenar(cab, dama, claro = 1) {
    const n = 128, N = cab.width, q = N / n, A = cab.data; let g = new Float32Array(n * n * 4);
    for (let y = 0; y < N; y += 2) for (let x = 0; x < N; x += 2) { if (y > 1216 && x < 730) continue; const j = (y * N + x) * 4, w = suave((dama ? 88 : 140) * claro, (dama ? 125 : 175) * claro, A[j]); if (w < .5) continue; const k = ((y / q | 0) * n + (x / q | 0)) * 4; for (let e = 0; e < 3; e++) g[k + e] += A[j + e] * w; g[k + 3] += w; }
    const fijo = g.slice(); for (let i = 0; i < n * n; i++) if (g[i * 4 + 3] > 20) { const w = fijo[i * 4 + 3]; for (let e = 0; e < 4; e++) fijo[i * 4 + e] /= w; } else fijo.fill(0, i * 4, i * 4 + 4);
    g = fijo.slice(); for (let v = 0; v < 160; v++) { const h = g.slice(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4; if (fijo[k + 3] && v < 150) continue; let s = [0, 0, 0, 0]; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + i, b = y + j; if (a < 0 || b < 0 || a >= n || b >= n) continue; const z = (b * n + a) * 4; for (let e = 0; e < 4; e++) s[e] += g[z + e]; } if (s[3]) for (let e = 0; e < 3; e++) h[k + e] = s[e] / s[3]; h[k + 3] = s[3] ? 1 : 0; } g = h; }
    const c = lienzo(n), x = c.getContext('2d'), im = x.createImageData(n, n); for (let i = 0; i < n * n * 4; i++) im.data[i] = i % 4 === 3 ? 255 : g[i];
    // zona tapada por pelo, un poco más ancha para cubrir su borde
    const t = lienzo(n), tx = t.getContext('2d'), ti = tx.createImageData(n, n); for (let y = 0; y < n; y++) for (let X = 0; X < n; X++) { let v = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const p = X + a, q2 = y + b; if (p >= 0 && q2 >= 0 && p < n && q2 < n && !fijo[(q2 * n + p) * 4 + 3]) v = 1; } const k = (y * n + X) * 4; ti.data[k] = v * 255; ti.data[k + 3] = 255; } tx.putImageData(ti, 0, 0); x.putImageData(im, 0, 0); return { piel: pixeles(c, N).data, tapa: pixeles(t, N).data };
  }
  // Altura y posición frontal de cada punto de la textura: permite borrar las solapas originales sin cortar el dibujo de la tela.
  function ubicar(P, N, tipo) {
    const x = Frente3D.borrador(tipo).getContext('2d'), B = x.getImageData(0, 0, 400, 740).data, r = new Uint8Array(N * N);
    for (let i = 0; i < P.i.length; i += 3) {
      const t = P.i.slice(i, i + 3); if (t.some((j) => P.b[j] > .4) || t.reduce((s, j) => s + P.n[j * 3 + 2], 0) < .3) continue;
      const V = t.map((j) => [P.u[j * 2] * N, (1 - P.u[j * 2 + 1]) * N, P.p[j * 3], P.p[j * 3 + 1]]), [a, b, c] = V, D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(D) < 1e-6) continue;
      for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])) - 1); y <= Math.min(N - 1, Math.max(a[1], b[1], c[1]) + 1); y++) for (let X = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])) - 1); X <= Math.min(N - 1, Math.max(a[0], b[0], c[0]) + 1); X++) {
        const l = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (y - c[1])) / D, m = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (y - c[1])) / D, n = 1 - l - m; if (l < -.06 || m < -.06 || n < -.06) continue;
        const cx = Math.round((l * a[2] + m * b[2] + n * c[2] + 20) * 10), cy = Math.round((158 - l * a[3] - m * b[3] - n * c[3]) * 10); if (cx >= 0 && cy >= 0 && cx < 400 && cy < 740) r[y * N + X] = B[(cy * 400 + cx) * 4];
      }
    }
    return r;
  }
  // Sombra suave del saco bajo las solapas borradas, tomada de la tela que las rodea.
  function alisar(m) {
    const n = 128, q = m.N / n; let g = new Float32Array(n * n * 2); for (let y = 0; y < m.N; y += 2) for (let x = 0; x < m.N; x += 2) { const i = y * m.N + x; if (m.mapaXY[i] > 8 || (m.zona[i] !== 1 && m.zona[i] !== 5) || m.det[i * 4] > 190) continue; const k = ((y / q | 0) * n + (x / q | 0)) * 2; g[k] += m.det[i * 4]; g[k + 1]++; }
    for (let i = 0; i < g.length; i += 2) if (g[i + 1]) { g[i] /= g[i + 1]; g[i + 1] = 1; } const fijo = g.slice();
    for (let v = 0; v < 120; v++) { const h = g.slice(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 2; if (fijo[k + 1] && v < 116) continue; let s = 0, c = 0; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= n || Y >= n) continue; const z = (Y * n + X) * 2; if (g[z + 1]) { s += g[z]; c++; } } if (c) { h[k] = s / c; h[k + 1] = 1; } } g = h; }
    const c = lienzo(n), x = c.getContext('2d'), im = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = g[i * 2 + 1] ? g[i * 2] : 128; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); return pixeles(c, m.N).data;
  }
  // tono medio de la tela junto a lo borrado y tamaño de la textura, para que lo dibujado no se distinga
  function ajuste(m, P, N) {
    let s = 0, n = 0; for (let i = 0; i < m.mapaXY.length; i += 3) if (m.mapaXY[i] > 2 && m.mapaXY[i] < 70 && m.zona[i] === 1) { s += m.det[i * 4]; n++; }
    const e = []; for (let i = 0; i < P.i.length; i += 3) for (const [a, b] of [[0, 1], [1, 2]]) { const p = P.i[i + a], q = P.i[i + b], dx = P.p[p * 3] - P.p[q * 3], dy = Math.abs(P.p[p * 3 + 1] - P.p[q * 3 + 1]); if (P.b[p] < .1 && P.n[p * 3 + 2] > .7 && P.p[p * 3 + 1] > 100 && P.p[p * 3 + 1] < 135 && Math.abs(dx) > 1.5 && dy < 1.5) e.push(Math.abs((P.u[p * 2] - P.u[q * 2]) * N / dx)); }
    e.sort((a, b) => a - b); const D = s / Math.max(1, n); return { D, k: D / 128 * .825, e: e[e.length >> 1] || 25 };
  }
  // Lugar, dirección y largo de cada pie, medidos en el zapato original.
  function horma(m, P, zona, N) {
    const v = []; for (let i = 0; i < P.p.length; i += 3) { const j = i / 3, u = Math.min(N - 1, P.u[j * 2] * N | 0), w = Math.min(N - 1, (1 - P.u[j * 2 + 1]) * N | 0); if (P.p[i] > 0 && P.p[i + 1] < 3 && zona[w * N + u] === 4) v.push([P.p[i], P.p[i + 2]]); }
    const zs = v.map((p) => p[1]), z0 = Math.min(...zs), z1 = Math.max(...zs), medio = (f) => { const q = v.filter(f).map((p) => p[0]); return (Math.min(...q) + Math.max(...q)) / 2; }, x0 = medio((p) => p[1] < z0 + 2), x1 = medio((p) => p[1] > z1 - 2.5);
    m.pie = { x: x0, z: z0, g: Math.atan2(x1 - x0, z1 - z0), L: Math.hypot(x1 - x0, z1 - z0) };
  }
  // Punto del torso visto de frente: devuelve tres vértices y sus pesos, para que un botón siga las medidas.
  function ancla(m, x, y) {
    const P = m.geo.cuerpo; let r = null, zt = -99;
    for (let i = 0; i < P.i.length; i += 3) { const [a, b, c] = [P.i[i], P.i[i + 1], P.i[i + 2]], A = P.p, ax = A[a * 3], ay = A[a * 3 + 1], bx = A[b * 3], by = A[b * 3 + 1], cx = A[c * 3], cy = A[c * 3 + 1], D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(D) < 1e-6) continue; const l = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / D, n = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / D, o = 1 - l - n; if (l < 0 || n < 0 || o < 0) continue; const z = l * A[a * 3 + 2] + n * A[b * 3 + 2] + o * A[c * 3 + 2]; if (z > zt) { zt = z; r = { i: [a, b, c], w: [l, n, o] }; } }
    return r;
  }
  function colocar(m, D = m) { // pone botones, flor, pañuelo y moño donde quedó el cuerpo tras las medidas
    const A = D.pos || (m.mallas[0] && m.posCuerpo); if (!A) return;
    for (const o of D.piezas || []) { const { i, w } = o.userData.an, p = [0, 1, 2].map((q) => i.reduce((s, j, k) => s + A[j * 3 + q] * w[k], 0)), n = [0, 1, 2].map((q) => i.reduce((s, j, k) => s + m.geo.cuerpo.n[j * 3 + q] * w[k], 0)); if (D !== m) { const c = [0, 1, 2].map((q) => i.reduce((s, j, k) => s + m.geo.cuerpo.p[j * 3 + q] * w[k], 0)), u = D.M.U.uPuesto.value, r = Prendas3D.abrir(c, p, n, D.M.U.uAbre.value, D.bis); if (u) { const t = Prendas3D.poner(c, p, n, D.bis, D.R, 0), g = D.M.U.uAbre.value / Prendas3D.PUESTO; for (const e of [0, 1]) for (const q of [0, 1, 2]) { const a = (e ? n : p)[q]; r[e][q] += (a + (t[e][q] - a) * g - r[e][q]) * u; } } p.splice(0, 3, ...r[0]); n.splice(0, 3, ...r[1]); }
      o.position.set(...p); o.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(n[0] * .8, n[1] * .6, n[2]).normalize()); o.translateZ(o.userData.sale); }
    if (D === m) armarCuello(m);
  }
  const quitar = (o) => { o.parent?.remove(o); o.traverse((q) => { q.geometry?.dispose(); if (q.material) { q.material.map?.dispose(); q.material.bumpMap?.dispose(); q.material.dispose(); } }); };


  // cuello abierto de verdad: la camisa se abre en V, se ve la piel del pecho y cada punta del cuello tiene volumen
  const abreC = (y) => y < 140.6 ? 0 : y < 147.6 ? 2 * (y - 140.6) / 7 : 2 + 2.8 * (y - 147.6) / 5.4;
  function cuelloAbierto(m, d) {
    if (m.cuelloA) { for (const o of m.cuelloA.mallas) quitar(o); m.cuelloA = null; } m.U.uAbreC.value = 0; if (d.cuello !== 'nada' || m.tipo === 'dama') return;
    const tela = new T.MeshPhysicalMaterial({ color: new T.Color(d.camisa).multiplyScalar(.84), roughness: .84, sheen: .3, sheenRoughness: .6, sheenColor: new T.Color(d.camisa), specularIntensity: .3, side: T.DoubleSide, vertexColors: true });
    const malla = (nu, nv, mat) => { const g = new T.PlaneGeometry(1, 1, nu, nv); g.setAttribute('color', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const o = new T.Mesh(g, mat); o.userData.n = [nu, nv]; o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; m.g.add(o); return o; };
    const piel = malla(28, 30, m.mat.craneo), g = piel.geometry, n = g.attributes.position.count; g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setAttribute('aZona', new T.BufferAttribute(new Float32Array(n), 1)); g.setAttribute('aCue', new T.BufferAttribute(new Float32Array(n).fill(-1), 1)); piel.castShadow = false;
    m.cuelloA = { piel, hojas: [-1, 1].map((s) => [malla(16, 14, tela), malla(4, 14, tela)]), mallas: [] }; m.cuelloA.mallas = [piel, ...m.cuelloA.hojas.flat()]; m.U.uAbreC.value = 1; armarCuello(m);
  }
  function armarCuello(m) {
    const C = m.cuelloA, P = m.posCuerpo; if (!C || !P) return;
    const NX = 29, NY = 37, X0 = -14, Y0 = 126, H = new Float32Array(NX * NY).fill(-99);
    for (let i = 0; i < P.length; i += 3) { const x = Math.round(P[i] - X0), y = Math.round(P[i + 1] - Y0); if (x < 0 || x >= NX || y < 0 || y >= NY || P[i + 2] < 0) continue; const q = y * NX + x; if (P[i + 2] > H[q]) H[q] = P[i + 2]; }
    for (let k = 0; k < 12; k++) { const c = H.slice(); for (let q = 0; q < c.length; q++) if (c[q] < -90) { const x = q % NX, L = [x > 0 && c[q - 1], x < NX - 1 && c[q + 1], c[q - NX], c[q + NX]].filter((v) => v > -90); if (L.length) H[q] = L.reduce((a, b) => a + b) / L.length - (c[q - NX] > -90 && !(c[q + NX] > -90) ? .5 : 0); } }
    for (let k = 0; k < 3; k++) { const c = H.slice(); for (let q = 0; q < c.length; q++) { const x = q % NX; let s = 0, w = 0; for (const [e, f] of [[0, 4], [-1, 1], [1, 1], [-NX, 1], [NX, 1]]) { const v = c[q + e]; if (v > -90 && !(e === -1 && !x) && !(e === 1 && x === NX - 1)) { s += v * f; w += f; } } H[q] = s / w; } }
    const h = (x, y) => { const a = Math.max(0, Math.min(NX - 1.001, x - X0)), b = Math.max(0, Math.min(NY - 1.001, y - Y0)), i = a | 0, j = b | 0, f = a - i, e = b - j, v = (p, q) => H[q * NX + p]; return (v(i, j) * (1 - f) + v(i + 1, j) * f) * (1 - e) + (v(i, j + 1) * (1 - f) + v(i + 1, j + 1) * f) * e; };
    let cu = null; const K = m.craneo3?.geometry.attributes.position.array; if (K) { cu = new Float32Array(31).fill(-99); for (let i = 0; i < K.length; i += 3) { if (K[i + 1] < 152 || K[i + 1] > 153.2) continue; const x = Math.round(K[i] * 2) + 15; if (x >= 0 && x < 31) cu[x] = Math.max(cu[x], K[i + 2]); } }
    let ao0 = .8; if (K) { const c = m.craneo3.geometry.attributes.color.array; let a = 0, k = 0; for (let i = 0; i < K.length; i += 3) if (K[i + 1] > 151.8 && K[i + 1] < 153 && K[i + 2] > 3 && Math.abs(K[i]) < 3) { a += (c[i] + c[i + 1] + c[i + 2]) / 3; k++; } if (k) ao0 = a / k; } m.U.uAoC.value = ao0; const aoX = new Float32Array(31).fill(-1), nX = new Float32Array(93); if (K) { const c = m.craneo3.geometry.attributes.color.array, sm = new Float32Array(31), n = new Float32Array(31); for (let i = 0; i < K.length; i += 3) if (K[i + 1] > 152 && K[i + 1] < 153.4 && K[i + 2] > 0) { const x = Math.round(K[i] * 2) + 15; if (x >= 0 && x < 31) { sm[x] += (c[i] + c[i + 1] + c[i + 2]) / 3; n[x]++; } } const Nn = m.craneo3.geometry.attributes.normal.array; for (let i = 0; i < K.length; i += 3) if (K[i + 1] > 152 && K[i + 1] < 153.4 && K[i + 2] > 0) { const x = Math.round(K[i] * 2) + 15; if (x >= 0 && x < 31) for (let q = 0; q < 3; q++) nX[x * 3 + q] += Nn[i + q]; } for (let x = 0; x < 31; x++) if (n[x]) aoX[x] = sm[x] / n[x]; for (let k = 0; k < 3; k++) for (let x = 0; x < 31; x++) if (aoX[x] < 0) aoX[x] = aoX[x - 1] > 0 ? aoX[x - 1] : aoX[x + 1] > 0 ? aoX[x + 1] : -1; } const aoEn = (x) => { const v = aoX[Math.max(0, Math.min(30, Math.round(x * 2) + 15))]; return v > 0 ? v : ao0; };
    const cuello = (x) => { const v = cu?.[Math.max(0, Math.min(30, Math.round(x * 2) + 15))]; return v > -90 ? v : Math.sqrt(Math.max(0, 32 - x * x)) - .3; };
    const ss = (a, b, x) => suave(a, b, x);
    { const o = C.piel, p = o.geometry.attributes.position, c = o.geometry.attributes.color, [nu, nv] = o.userData.n; // la piel: baja del cuello y entra bajo la camisa
      for (let j = 0, i = 0; j <= nv; j++) for (let k = 0; k <= nu; k++, i++) { const y = 152.4 - 15.9 * j / nv, x = (k / nu * 2 - 1) * (5.4 + 2.2 * ss(150, 140, y)), t = ss(144, 150.5, y), no = Math.exp(-((x / 1.5) ** 2) - ((y - 146.2) / 1.5) ** 2), cl = Math.exp(-(((Math.abs(x) - 4.2) / 1.6) ** 2) - ((y - 145.6 + Math.abs(x) * .1) / 1.1) ** 2);
        const e0 = Math.abs(x) - abreC(y), z = -.9 * suave(.2, 1.6, e0) + Math.min(h(x, y) - .6, (h(x, y) - .9) * (1 - t) + (cuello(x) - .03) * t) - .5 * no + .18 * cl - .04 * Math.exp(-((x / .6) ** 2)) * ss(146, 140, y);
        p.setXYZ(i, x, y, z); const e = Math.abs(x) - abreC(y), ao = (aoEn(x) * .8 + (.84 - aoEn(x) * .8) * ss(152.4, 146.5, y)) * (1 - .42 * ss(-1.6, .1, e) * ss(151.5, 149, y)) * (1 - .3 * no) * (1 - .25 * ss(141, 138.5, y)); c.setXYZ(i, ao, ao, ao); }
      p.needsUpdate = c.needsUpdate = true; o.geometry.computeVertexNormals(); { const nn = o.geometry.attributes.normal; for (let i = 0; i < nn.count; i++) { const y = p.getY(i), w = ss(148, 152.4, y), xi = Math.max(0, Math.min(30, Math.round(p.getX(i) * 2) + 15)), v = [nX[xi * 3], nX[xi * 3 + 1], nX[xi * 3 + 2]], l = Math.hypot(...v); if (!w || l < 1e-4) continue; const a = [nn.getX(i), nn.getY(i), nn.getZ(i)].map((q, k) => q * (1 - w) + v[k] / l * w), la = Math.hypot(...a); nn.setXYZ(i, a[0] / la, a[1] / la, a[2] / la); } nn.needsUpdate = true; } } // arriba toma las normales del cuello, para que la luz siga igual
    C.hojas.forEach(([hoja, tapa], q) => { const s = q ? 1 : -1, A = [5.2, 154.6], B = [2, 147.6], Cq = [5.6, 143.2], D = [7.6, 152.8];
      { const p = hoja.geometry.attributes.position, [nu, nv] = hoja.userData.n; // punta del cuello, con su doblez redondo hacia adentro
        for (let j = 0, i = 0; j <= nv; j++) for (let k = 0; k <= nu; k++, i++) { const v = j / nv, u = k / nu * 1.25 - .25, w = Math.max(0, u), L = [A[0] + (B[0] - A[0]) * v, A[1] + (B[1] - A[1]) * v], R = [D[0] + (Cq[0] - D[0]) * v, D[1] + (Cq[1] - D[1]) * v], x = L[0] + (R[0] - L[0]) * w, y = L[1] + (R[1] - L[1]) * w;
          let z = Math.max(h(x, Math.min(y, 149)) - .5 * ss(149, 154, y), cuello(x) + .75) + .34 + .2 * (1 - w) * (1 - v) + .1 * w * v * v, X = x; if (u < 0) { const f = -u / .25 * Math.PI, r = .3; X = x - r * Math.sin(f) * .9; z += (Math.cos(f) - 1) * r; } p.setXYZ(i, s * X, y, z); const b = Math.min(w * 9, (1 - w) * 9, (1 - v) * 9, v < 1 ? 9 : 9), pe = Math.min((1 - w), v) * 14, co = (u < 0 ? .78 + .22 * (1 + u / .25) : 1) * (1 - .1 * Math.exp(-(((Math.min(1 - w, 1 - v, v) * 14) - 1.1) ** 2) * 3)) * (1 - .12 * suave(1, 0, Math.min(1 - w, 1) * 6)); hoja.geometry.attributes.color.setXYZ(i, co, co, co); }
        p.needsUpdate = true; hoja.geometry.attributes.color.needsUpdate = true; hoja.geometry.computeVertexNormals(); }
      { const p = tapa.geometry.attributes.position, [nu, nv] = tapa.userData.n, E = [0, 140.6], dx = E[0] - B[0], dy = E[1] - B[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; // tapeta: el borde de la camisa abierta
        for (let j = 0, i = 0; j <= nv; j++) for (let k = 0; k <= nu; k++, i++) { const v = j / nv, u = k / nu, a = 1.5 * u * (1 - .5 * v), x = B[0] + dx * v + Math.abs(nx) * a, y = B[1] + dy * v + ny * a * Math.sign(nx), z = h(x, y) + .22 + (q ? .05 : 0) + .1 * Math.sin(Math.min(1, u * 3) * 1.57) - .12 * (u < .15 ? 1 - u / .15 : 0); p.setXYZ(i, s * x, y, z); }
        p.needsUpdate = true; tapa.geometry.computeVertexNormals(); } });
  }

  function ponerFrente(m, d, B, sin, D = m) { // D: el cuerpo, o la prenda suelta que lleva sus propios botones
    const ya = D !== m; (D.piezas || []).forEach(quitar); D.piezas = []; if (!ya) cuelloAbierto(m, d); const F = (o) => new T.MeshPhysicalMaterial({ roughness: .4, ...o }), dama = m.tipo === 'dama', y0 = Frente3D.MED[m.tipo].nudo;
    const pon = (o, x, y, sale) => { const an = ancla(m, x, y); if (!an) return null; o.userData = { an, sale, ...o.userData }; o.traverse((q) => { q.castShadow = true; q.receiveShadow = true; }); D.g.add(o); D.piezas.push(o); return o; };
    // el pecho del chaleco va liso, sin el bulto de la solapa del saco: el botón se corre lo mismo
    const sube = (x, y) => { const G = m.geo.cuerpo, D = G.pecho?.d; if (!D || y < 112) return 0; let r = 1e9, q = 0; for (let i = 0; i < G.p.length; i += 3) { if (G.p[i + 2] < 4 || !D[i + 2]) continue; const e = (G.p[i] - x) ** 2 + (G.p[i + 1] - y) ** 2; if (e < r) { r = e; q = D[i + 2]; } } return r < 4 ? q : 0; };
    // botón elegido: cada material tiene su color, su brillo y su forma
    const bt = Taller.de(d.boton), telaB = d.raso === 'si' && !sin ? '#17171a' : sin && d.colorChaleco !== 'igual' ? d.colorChaleco : d.tela, colorB = bt.color && bt.mat !== 'forrado' ? rgb(bt.color) : rgb(telaB).map((v) => bt.mat === 'forrado' ? v : v * .62 + 8), lisoB = bt.mat === 'metal' || bt.mat === 'forrado';
    const cb = Taller.textura(bt, `rgb(${colorB.map(Math.round)})`), tb = new T.CanvasTexture(cb); tb.colorSpace = T.SRGBColorSpace; tb.anisotropy = 8; const bb = new T.CanvasTexture(cb);
    const mb = F({ map: tb, bumpMap: bt.mat === 'metal' ? null : bb, bumpScale: .4, side: T.DoubleSide, ...{ cuerno: { roughness: .24, clearcoat: .55, clearcoatRoughness: .18 }, nacar: { roughness: .16, clearcoat: 1, clearcoatRoughness: .06, iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 520] }, corozo: { roughness: .46, clearcoat: .15 }, metal: { roughness: .2, metalness: 1, color: new T.Color(1.15, 1.15, 1.15), envMapIntensity: 1.6 }, forrado: { roughness: .9, sheen: .25 }, resina: { roughness: .3, clearcoat: .6 } }[bt.mat] }), hueco = F({ color: '#0a0a0a' }), hiloB = F({ color: new T.Color(d.hiloBoton && d.hiloBoton !== 'igual' ? d.hiloBoton : `rgb(${colorB.map((v) => Math.round(v * .45))})`), roughness: .8 });
    B.forEach(([x, y, R], i) => { const g = new T.Group(), pf = (lisoB ? [[0, .34], [R * .3, .33], [R * .6, .27], [R * .82, .18], [R * .9, .12], [R, .1], [R, 0]] : [[0, .1], [R * .56, .1], [R * .64, .13], [R * .72, .2], [R * .86, .22], [R * .95, .18], [R, .1], [R, 0]]).map((p) => new T.Vector2(...p)), c = new T.Mesh(new T.LatheGeometry(pf, 40), i ? mb.clone() : mb); { const p = c.geometry.attributes.position, w = c.geometry.attributes.uv; for (let j = 0; j < p.count; j++) w.setXY(j, p.getX(j) / R / 2 + .5, .5 - p.getZ(j) / R / 2); } c.rotation.x = Math.PI / 2; g.add(c); const ag = lisoB || bt.foto ? [] : bt.ag === 2 ? [[-1, 0], [1, 0]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]]; for (const [a, b] of ag) { const h = new T.Mesh(new T.CylinderGeometry(R * .1, R * .1, .05, 12), hueco.clone()); h.rotation.x = Math.PI / 2; h.position.set(a * R * .24, b * R * .24, .11); g.add(h); } for (const e of ag.length === 4 ? [.785, -.785] : ag.length ? [0] : []) { const h = new T.Mesh(new T.CylinderGeometry(R * .05, R * .05, R * (ag.length === 4 ? .68 : .48), 6), hiloB.clone()); h.rotation.z = Math.PI / 2 + e; h.position.z = .14; g.add(h); } if (pon(g, x, y, .24 + (sin && !ya ? sube(x, y) : 0)) && !ya) animar('boton' + i, 520 + i * 150, (k) => { const e = Math.max(.001, k); g.scale.setScalar(e); g.rotation.z = 0; }, (t) => resorte(Math.max(0, t * (520 + i * 150) - i * 150) / 520)); });
    if (d.cuello === 'mono' && !ya) { // moño con volumen
      const g = new T.Group(), mat = F({ color: d.colorCorbata, roughness: .38, sheen: .6, sheenRoughness: .3, side: T.DoubleSide }); for (const s of [-1, 1]) { const q = new T.SphereGeometry(1, 36, 24), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = (p.getX(i) + 1) / 2, y = p.getY(i), z = p.getZ(i), al = .62 + 1.75 * suave(0, .8, x), pl = Math.cos(y * 9) * .12 * (1 - x); p.setXYZ(i, s * (x * 5.7 + .2), y * al * 1.06, z * (.35 + .75 * Math.sin(Math.min(1, x * 1.15) * 2.9)) + pl + .25); } q.computeVertexNormals(); g.add(new T.Mesh(q, mat.clone())); } const n = new T.Mesh(new T.SphereGeometry(1, 24, 18), mat.clone()); n.scale.set(.95, 1.02, .8); n.position.z = .6; g.add(n); if (pon(g, 0, y0 + (dama ? 1.6 : 2.2), dama ? 1.2 : .9)) animar('mono', 800, (k) => g.scale.setScalar(Math.max(.001, k)), resorte);
    }
    // pétalos y pliegues hechos con superficies curvas: cada una es una malla de puntos con volumen
    const hoja = (nu, nv, fn, mat) => { const q = new T.PlaneGeometry(1, 1, nu, nv), p = q.attributes.position; for (let j = 0, i = 0; j <= nv; j++) for (let k = 0; k <= nu; k++, i++) p.setXYZ(i, ...fn(k / nu * 2 - 1, j / nv)); q.computeVertexNormals(); return new T.Mesh(q, mat); };
    if (!sin && d.flor !== 'no') { // rosa: pétalos en espiral, cerrados en el centro y vueltos hacia afuera en la orilla
      const g = new T.Group(), tono = new T.Color(d.flor).multiplyScalar(.8), N = 26; for (let i = 0; i < N; i++) { const t = i / (N - 1), a = i * 2.4, R = .16 + 1.12 * t, mat = F({ color: tono.clone().multiplyScalar(.5 + .42 * t), roughness: .72, side: T.DoubleSide, sheen: .35 });
        g.add(hoja(10, 8, (u, v) => { const an = a + u * (1.3 - .35 * t), h = Math.sin(Math.min(1, v * 1.1) * 1.57), abre = R * (.35 + .65 * h) + .34 * t * v * v, borde = 1 - .28 * u * u * v; return [Math.cos(an) * abre * borde, Math.sin(an) * abre * borde, .1 + (1.15 - .75 * t) * v * borde - .3 * t * v * v + .05 * Math.sin(u * 5 + i) * v]; }, mat)); }
      for (const s of [-1, 1]) g.add(hoja(6, 8, (u, v) => [s * (1.0 + v * 1.1), -.75 - v * .6 + u * .34 * Math.sin(v * 3.1), .12 + .1 * (1 - u * u)], F({ color: '#3d5f34', roughness: .65, side: T.DoubleSide })));
      const h = new T.Mesh(new T.CylinderGeometry(.1, .08, 2.6, 8), F({ color: '#3f6b3c' })); h.position.set(.2, -1.9, .1); h.rotation.z = .12; g.add(h);
      const s = d.solapa === 'pico' ? [10.6, y0 - 1.4] : [9.2, y0 - 4.6]; if (pon(g, s[0] * (dama ? .86 : 1), s[1], .5) && !ya) animar('flor', 900, (k) => { g.scale.setScalar(Math.max(.001, k)); g.rotateZ((1 - k) * .05); }, resorte);
    }
    if (!sin && d.panuelo !== 'no') { // pañuelo de seda: tres puntas con pliegues que salen del bolsillo
      const g = new T.Group(), tono = new T.Color(d.panuelo).multiplyScalar(.86); [[-1.05, 1.95, .3, 0], [1.15, 1.75, -.26, .1], [.05, 2.5, .02, .24]].forEach(([x, al, r, z], i) => {
        const o = hoja(22, 14, (u, v) => { const an = 1.3 * Math.sqrt(1 - Math.pow(v, 1.35)), pl = .075 * Math.sin(u * 8 + i * 2 + v * 2) * (1 - v) + .05 * Math.sin(u * 15 + i) * (1 - v); return [u * an, -1.15 + v * (al + 1.15) - .12 * u * u, .34 * Math.sqrt(Math.max(0, 1 - u * u * .92)) * (1 - v * .55) + pl - .12 * v * v - 1.1 * (1 - suave(.1, .5, v))]; }, F({ color: tono.clone().multiplyScalar(1 - .07 * i), roughness: .5, side: T.DoubleSide, sheen: .5, specularIntensity: .5 })); o.position.set(x * .8, 0, z); o.rotation.z = r; g.add(o); });
      if (pon(g, dama ? 9.4 : 13.5, dama ? 131.5 : 137.5, .02) && !ya) animar('panuelo', 800, (k) => g.scale.set(1, Math.max(.001, k), 1), resorte);
    }
    colocar(m, D);
  }

  async function calzar(m, d) {
    m.pies ||= [0, 1].map(() => { const g = new T.Group(); m.g.add(g); return g; });
    const viejos = m.zapatos || [], p = m.pie, L = m.tipo === 'dama' ? { tacon: 21, kitten: 22.4 }[d.zapato] || 23.8 : p.L, piel = await Zapato3D.dibujo(T, d, L), nuevos = []; for (const t of [piel.map, piel.bumpMap]) { await respiro(); ren.initTexture(t); } for (const s of [1, -1]) { await Tintas.turno(); nuevos.push([s].map((s) => { const g = Zapato3D.construir(T, d, L, piel), o = new T.Group(); o.add(g); g.position.z = p.L - L; o.position.set(p.x * s, 0, p.z); o.rotation.y = p.g * s; o.scale.x = s; o.visible = !viejos.length; m.pies[s > 0 ? 0 : 1].add(o); return o; })[0]); } m.zapatos = nuevos; m.bulto = bulto(m, nuevos[0]); m.largoPie = L; m.mediaDe = d.tela;
    if (!viejos.length) return;
    if (anims.zapatos) { for (const g of m.pies) for (const o of [...g.children]) if (!nuevos.includes(o)) quitar(o); /* también el par que todavía iba saliendo */ animar('zapatos', 10, () => nuevos.forEach((o) => { o.visible = true; o.position.y = 0; o.position.z = p.z; })); return; }
    nuevos.forEach((o) => { o.visible = false; });
    // el par anterior sale deslizándose y el nuevo cae y rebota, un pie después del otro
    animar('zapatos', 1500, (t) => { viejos.forEach((o, i) => { const k = suave(i * .06, .3 + i * .06, t); o.position.z = p.z + k * 60; o.position.y = Math.sin(k * 3.14) * 5; o.rotation.x = -k * .5; o.visible = k < .99; }); nuevos.forEach((o, i) => { const a = .3 + i * .13, k = Math.max(0, Math.min(1, (t - a) / .55)); o.visible = t > a; o.position.y = (1 - rebote(k)) * 34; o.rotation.x = (1 - suave(0, .6, k)) * .55; }); if (t >= 1 && viejos.length) viejos.splice(0).forEach(quitar); }, (t) => t);
  }

  // la media va del color de la tela: se vuelve a pintar sola cuando ya nada se mueve, sin cambiar los zapatos
  let relojMedia = 0;
  function medias(m, d) {
    clearTimeout(relojMedia);
    relojMedia = setTimeout(() => { if (ult.d !== d) return; if (ocupado()) return medias(m, d); if (m.f[1].id !== marca(m, d, m.debajo)) { const modo = m.debajo, vale = () => ult.d === d && m.debajo === modo && !ocupado(); atras(m, d, modo, vale).then((si) => { if (si && vale()) { relevo(m, 1); m.bot[1] = m.f[1].bot; } if (ult.d === d) medias(m, d); }); return; } if (m.tipo === 'dama' || m.mediaDe === d.tela) return; const par = m.zapatos; Zapato3D.dibujo(T, d, m.largoPie).then((n) => { if (ult.d !== d || m.zapatos !== par || m.mediaDe === d.tela) { n.map.dispose(); n.bumpMap.dispose(); return; } m.mediaDe = d.tela; const a = new Set(); for (const o of m.zapatos) { const c = o.children[0].userData.cuero; a.add(c.map).add(c.bumpMap); Object.assign(c, n); } a.forEach((t) => t.dispose()); dibujar(); }); }, 1500);
  }

  // --- telas y colores ---
  // textura que se llena directo desde la memoria, sin pasar por un lienzo
  const plana = (w, h, color) => { const t = new T.DataTexture(null, w, h); if (color) t.colorSpace = T.SRGBColorSpace; t.flipY = true; t.generateMipmaps = true; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 16; return t; }, llenar = (t, datos) => { t.image.data = datos; t.needsUpdate = true; };
  // solapas, camisa, corbata y chaleco: se dibujan en otro hilo; los últimos dibujos se guardan
  const dibujos = new Map(); let mesa = null;
  function frente(m, d, modo) {
    const id = m.tipo + m.aj.k + marca(m, d, modo); let p = dibujos.get(id); if (p) return p; const K = {}; for (const k of ['tela', 'patron', 'pieza', 'cuello', 'colorCorbata', 'patronCorbata', 'anchoCorbata', 'pisa', 'camisa', 'colorChaleco', 'chaleco', 'chBolsillo', 'chBajo', 'botones', 'estilo', 'piel', 'colorZapato', 'raso', 'solapa', 'puntada', 'ojal', 'bolsillo', 'boletero']) K[k] = d[k];
    const aqui = () => { const [a, b] = mesa ||= [1, 2].map((e) => Frente3D.lienzo(Frente3D.W / e, Frente3D.H / e)), bot = Frente3D.pintar(a, b, d, m.tipo, modo, m.aj), de = (c) => new Uint8Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer); return { c: de(a), r: de(b), bot }; };
    p = Telas.de(d) ? Promise.resolve().then(aqui) : aparte({ que: 'frente', d: K, tipo: m.tipo, modo, aj: m.aj }).catch(aqui); dibujos.set(id, p); p.catch(() => dibujos.delete(id)); while (dibujos.size > 3) dibujos.delete(dibujos.keys().next().value); return p;
  }
  // hilo aparte para las cuentas de color (js/tintas.js)
  // un hilo para cada trabajo (tela, solapas, fondos y noches), para que ninguno haga esperar a los demás
  const hilos2 = {}; let turnos = 0;
  function aparte(q, pasa = []) {
    const H = hilos2[q.que === 'abrir' ? (q.ventanas ? 'noche' : 'lugar') : q.que] ||= (() => { const h = { w: null, esperan: {} }, E = h.esperan; try { h.w = new Worker('js/tintas.js'); h.w.onmessage = ({ data }) => { const e = E[data.id]; delete E[data.id]; data.error ? e?.[1](data.error) : e?.[0](data.r); }; h.w.onerror = () => { h.w = null; for (const k in E) { E[k][1]('hilo'); delete E[k]; } }; } catch { } return h; })();
    return new Promise((ok, mal) => { if (!H.w) return mal('sin hilo'); q.id = ++turnos; H.esperan[q.id] = [ok, mal]; H.w.postMessage(q, pasa); });
  }
  async function pintarCuerpo(m, d) { // en el lienzo de atrás
    const pro = Telas.de(d); let PR = null; if (pro) { const c = lienzo(m.N), q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = Telas.relleno(q, pro, m.aj.e); q.fillRect(0, 0, m.N, m.N); PR = q.getImageData(0, 0, m.N, m.N).data; }
    const { N, det, zona, mapaXY, liso, tipo } = m, K = {}, fijos = { N, det, zona, mapaXY, liso, tipo }; for (const k of ['tela', 'camisa', 'colorCorbata', 'colorZapato', 'piel', 'patron', 'patronCorbata', 'pieza', 'colorChaleco']) K[k] = d[k]; let o;
    try { m.clave ||= 'm' + ++turnos; const datos = m.enviado ? null : fijos; m.enviado = true; o = await aparte({ que: 'cuerpo', clave: m.clave, datos, d: K, PR }); }
    catch { o = new Uint8ClampedArray(N * N * 4); let t = performance.now(); await Tintas.cuerpo(fijos, K, PR, o, async () => { if (performance.now() - t > 12) { await pausa(); t = performance.now(); } }); }
    m.tV.image.data = new Uint8Array(o.buffer); m.tV.needsUpdate = true; if (m.prev) { await pausa(); ren.initTexture(m.tV); await respiro(); }
  }
  async function pintarCabeza(m, d) {
    const { N, cab } = m, a = cab.data, x = m.cK.getContext('2d'), out = x.createImageData(N, N), o = out.data, pi = rgb(d.piel), dama = m.tipo === 'dama';
    const tapa = m.piel0.tapa, base = m.tono, kp = pi.map((v, i) => v / base[i]);
    for (let i = 0, y = 0; y < N; y++) { if (!(y & 7)) await Tintas.turno(); for (let X = 0; X < N; X++, i++) {
      const j = i * 4; o[j + 3] = 255;
      if (y > 1216 && X < 730) { o[j] = a[j]; o[j + 1] = a[j + 1]; o[j + 2] = a[j + 2]; const r = Math.hypot(X - 540, y - 1906); if (r < 120) { const iris = 1 - suave(30, 37, r), l = (a[j] * .3 + a[j + 1] * .59 + a[j + 2] * .11) / 255, aro = suave(24, 34, r) * iris, b = [112, 62, 34]; for (let q = 0; q < 3; q++) { const pard = b[q] * Math.min(1.9, l * 2.1) * (1 - .6 * aro) * (l > .72 ? 1.6 : 1); o[j + q] = a[j + q] * [.93, .88, .84][q] * (1 - iris) + pard * iris; } } continue; } // ojos y boca
      const w = suave(dama ? 62 : 104, dama ? 108 : 160, a[j]);
      for (let q = 0; q < 3; q++) o[j + q] = a[j + q] * (1 + (kp[q] - 1) * w);
      const zonaPelo = y < (Math.abs(X - 1024) > 560 ? 1050 : 1000) ? 1 - w : dama ? 1 : 0; if (y < (dama ? N : Math.abs(X - 1024) > 560 ? 1050 : 1000) && (zonaPelo > .02 || tapa[j] > 4 || Math.abs(X - 1024) > 205) && !(Math.abs(X - 1024) < 280 && y > 520)) { const n = .97 + Math.random() * .05, ore = dama ? 0 : suave(.1, .19, Math.abs(X / N - .5)) * (1 - suave(.36, .42, Math.abs(X / N - .5))) * suave(.2, .27, y / N) * (1 - suave(.4, .52, y / N)), z = Math.max(ore, tapa[j] / 255, Math.min(1, (1 - suave(dama ? 80 : 130, dama ? 118 : 172, a[j])) * 1.6)); for (let q = 0; q < 3; q++) o[j + q] += (m.piel0.piel[j + q] * kp[q] * n - o[j + q]) * z; o[j + 3] = 255 - 125 * z; }
    } }
    x.putImageData(out, 0, 0);
    if (d.foto) {
      const f = await imagen(d.foto);
      if (d.cara) {
        const r = await Rostro.tratar(f, d.cara, d.pielFoto); if (d.mascara) r.borde = await Rostro.texturaCabeza(f, await imagen(d.mascara), d.cara, d.peinado === 'foto', r.lisa); m.texCabeza = d.mascara ? r.borde : null;
        if (!d.mascara) Rostro.vestir(x, r.lisa, d.cara, m.cara, N);
        const q = m.mat.cara.map; q.dispose(); q.image = r.borde; q.needsUpdate = true; m.mat.cara.opacity = 0; animar('cara', 900, (k) => { m.mat.cara.opacity = k; });
      }
      else { // sin puntos: se proyecta de frente y se ajusta a mano
        const c = lienzo(N), q = c.getContext('2d'), S = N / 800, t = 136 * d.fz, PX = 3.45, PY = 3.1;
        q.drawImage(f, (400 + (-t / 2 + d.fx) * PX) * S, (228 + (-t / 2 + d.fy) * PY) * S, t * PX * S, t * PY * S);
        q.globalCompositeOperation = 'destination-in'; q.setTransform(S * 112, 0, 0, S * 138, 400 * S, 268 * S);
        const g = q.createRadialGradient(0, 0, .62, 0, 0, 1); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); q.fillStyle = g; q.fillRect(-9, -9, 18, 18);
        x.drawImage(c, 0, 0);
      }
    }
    m.tK.needsUpdate = true;
  }

  // --- telas escaneadas ---
  const TEJIDO = { lana: [5.5, 1.5, 1.5], lana150: [6.5, 1.3, 1.4], pano: [5, 1.7, 1.5], jaspe: [5, 1, .62], crepe: [6, 1.7, 1.2], espiga: [5, 1.4, 1.35], lino: [5, 1.5, 1.4], terciopelo: [5.5, 1.6, 1.3], algodon: [7, .9, .7], satin: [7, .7, .5] }, FIBRA = { lana: [.55, .7, 0], lana150: [.3, .45, 0], pano: [.9, .8, .16], jaspe: [.7, .6, 0], crepe: [.3, 1, 0], espiga: [.6, .6, 0], lino: [1.5, .8, 0], terciopelo: [.35, .6, 1], algodon: [.5, .8, 0], satin: [.12, .2, 0] }, hilos = {};
  const tejido = (k) => hilos[k] ||= modelo('tela-' + k).then(() => imagen(window.TELA3D[k])).then((i) => { const t = new T.Texture(i); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = Math.min(16, ren.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; }).catch((e) => { delete hilos[k]; throw e; });
  async function ponerTelas(m, d) {
    const saco = d.patron === 'espiga' && d.material.startsWith('lana') ? 'espiga' : d.material; try { for (const [p, k] of [['traje', saco], ['solapa', saco], ['camisa', 'algodon'], ['corbata', 'satin']]) { const t = await tejido(k), u = m.mat[p].userData.tela; u.uTela.value = t; u.uTelaK.value.set(...TEJIDO[k]); u.uFibra.value.set(...FIBRA[k]); } } catch (e) { m.firma.hilo = ''; console.warn('Tela:', e); } dibujar();
  }

  // --- poses ---
  // la pose trae dos correcciones: F aleja los brazos del cuerpo (barriga, pecho) y A los junta si los hombros son anchos.
  // Se mide cuánto sobresale el cuerpo ya deformado y se aleja el brazo justo hasta que no lo toque.
  function sumarPose(m, p, a, b, hom) {
    const { D, F, A, s } = m.poseD, ta = Math.max(-1, Math.min(2.5, hom / 4)); let tf = 0;
    if (s) {
      const X = 40, Y = 45, G = new Float32Array(X * Y).fill(-99), c = (x, y) => { const i = Math.floor((x + 40) / 2), j = Math.floor((y - 70) / 2); return i < 0 || j < 0 || i >= X || j >= Y ? -1 : j * X + i; };
      for (let i = 0, v = 0; i < p.length; i += 3, v++) if (b[v] < .1) { const q = c(p[i], p[i + 1]); if (q >= 0) G[q] = Math.max(G[q], p[i + 2] * s); }
      const K = G.slice(); for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const q = j * X + i; if (G[q] < -90) { let t = 0, n = 0; for (const e of [-1, 1, -X, X]) if (G[q + e] > -90) { t += G[q + e]; n++; } if (n > 1) K[q] = t / n; } }
      const br = []; for (let v = 0; v < b.length; v += 2) if (b[v] > .9 && a[v * 3 + 1] < 113 && Math.abs(F[v * 3 + 2]) > 1) br.push(v * 3);
      for (; tf < 2.4; tf += .08) { let peor = -9; for (const i of br) { const x = p[i] + D[i] + F[i] * tf + A[i] * ta, y = p[i + 1] + D[i + 1] + F[i + 1] * tf + A[i + 1] * ta, q = c(x, y); if (q >= 0 && K[q] > -90) peor = Math.max(peor, K[q] - (p[i + 2] + D[i + 2] + F[i + 2] * tf + A[i + 2] * ta) * s); } m.choque = peor; if (peor < .5) break; }
    }
    m.lejos = tf; for (let i = 0; i < p.length; i++) p[i] += D[i] + F[i] * tf + A[i] * ta;
  }

  // --- medidas ---
  // ancho del pantalón: cuánto se abre en el muslo y en el ruedo
  const pierna = (d) => ({ recto: [1, 1.04], entubado: [.88, .9], pinzas: [1.13, .95], amplio: [1.16, 1.32] })[d.pantalon] || { clasico: [1.04, 1.04], italiano: [.95, .96], moderno: [.91, .92], holgado: [1.15, 1.15] }[d.estilo];
  // --- muñecas y tobillos ---
  // Muñeca: la mano se angosta antes de entrar al puño. Cada punto se acerca al centro de su propio anillo, así sirve en cualquier pose.
  function anillos(m) {
    const a = m.geo.cuerpo.p, b = m.mallas.find((o) => !o.userData.zona).userData.brazo, e = m.alto / 180, usa = (k) => { const s = new Set(); for (const o of m.mallas) if (o.material === m.mat[k]) for (const v of o.geometry.index.array) s.add(v); return [...s].filter((v) => b[v] > .5 && a[v * 3 + 1] > 77 * e && a[v * 3 + 1] < 91 * e); }, ll = (v) => Math.round(a[v * 3] * 50) + ',' + Math.round(a[v * 3 + 1] * 50) + ',' + Math.round(a[v * 3 + 2] * 50), piel = usa('piel'), sitio = new Set(piel.map(ll)), todos = [...piel, ...usa('camisa').filter((v) => sitio.has(ll(v)))], R = {};
    // la altura se mide a lo largo del antebrazo, que baja un poco inclinado
    const t = (v) => a[v * 3 + 1] / e + (25 - Math.abs(a[v * 3]) / e) * -.22;
    for (const v of piel) { const x = Math.abs(a[v * 3]) / e, k = (a[v * 3] > 0 ? 100 : 0) + Math.round(t(v)); if (t(v) > 81 || x > 21.5) (R[k] ||= []).push(v); }
    const C = {}; for (const k in R) { const A = R[k].sort((p, q) => Math.atan2(a[p * 3 + 2] - 2.5, Math.abs(a[p * 3]) - 24) - Math.atan2(a[q * 3 + 2] - 2.5, Math.abs(a[q * 3]) - 24)); C[k] = Array.from({ length: 12 }, (_, i) => A[i * A.length / 12 | 0]); }
    return { C, L: todos.map((v) => { const y = t(v), s = a[v * 3] > 0 ? 100 : 0, k0 = Math.floor(y), n = (q) => { for (let j = 0; j < 8; j++) { if (C[s + q - j]) return s + q - j; if (C[s + q + j]) return s + q + j; } }; return [v, n(k0), n(k0 + 1), y - k0, 1 - .24 * suave(79.5, 86.5, y)]; }).filter((q) => q[4] < .999) };
  }
  function afinar(m, p) {
    const A = m.anillos ||= anillos(m), K = {}; for (const k in A.C) { let x = 0, y = 0, z = 0; for (const v of A.C[k]) { x += p[v * 3]; y += p[v * 3 + 1]; z += p[v * 3 + 2]; } K[k] = [x / 12, y / 12, z / 12]; }
    for (const [v, i, j, f, k] of A.L) { const a = K[i], b = K[j]; for (let q = 0; q < 3; q++) { const c = a[q] + (b[q] - a[q]) * f; p[v * 3 + q] = c + (p[v * 3 + q] - c) * k; } }
  }
  // Tobillo: cuánto ocupa el zapato a cada altura y hacia cada lado, para que el pantalón caiga por fuera
  function bulto(m, o) {
    const R = new Float32Array(24 * 48), q = new T.Vector3(), M = new T.Matrix4(); o.updateMatrix(); o.traverse((h) => { if (h !== o) h.updateMatrix(); });
    o.traverse((h) => { if (!h.isMesh) return; M.copy(h.matrix); for (let g = h.parent; g; g = g.parent) { M.premultiply(g.matrix); if (g === o) break; } const p = h.geometry.attributes.position; for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i).applyMatrix4(M); const x = Math.abs(q.x) - m.eje, y = Math.floor(q.y), z = q.z + 1; if (y < 0 || y > 23) continue; const g = Math.floor((Math.atan2(z, x) / 6.2832 + 1) * 48) % 48; R[y * 48 + g] = Math.max(R[y * 48 + g], Math.hypot(x, z)); } });
    const S = new Float32Array(24 * 48); for (let y = 0; y < 24; y++) for (let g = 0; g < 48; g++) { let v = 0; for (let j = 0; j <= 1; j++) for (let k = -2; k <= 2; k++) v = Math.max(v, (R[Math.min(23, y + j) * 48 + (g + k + 48) % 48] || 0) * (1 - Math.abs(k) * .02)); S[y * 48 + g] = v; } return S;
  }
  const radio = (S, x, y, z) => { const g = (Math.atan2(z, x) / 6.2832 + 1) * 48 - .5, i = Math.floor(g), f = g - i, Y = Math.max(0, Math.min(22.99, y - .5)), j = Math.floor(Y), h = Y - j, v = (a, b) => S[a * 48 + (b + 48) % 48]; return (v(j, i) * (1 - f) + v(j, i + 1) * f) * (1 - h) + (v(j + 1, i) * (1 - f) + v(j + 1, i + 1) * f) * h; };
  function deformar(m, d, sin = m.sin || 0) {
    const B = CUERPOS[m.tipo], esq = d.estatura / B.estatura, r = (k) => d[k] / B[k] / esq, H = m.alto / 180;
    const [fp, fl] = { clasico: [1, 1.04], italiano: [.97, .94], moderno: [.95, .9], holgado: [1.06, 1.15] }[d.estilo];
    const fh = 1 + (r('cadera') - 1) * .9, fw = (1 + (r('cintura') - 1) * .9) * fp, fc = 1 + (r('pecho') - 1) * .85, fs = 1 + (r('hombros') - 1) * .9;
    const K = [[62, 1], [90, fh], [110, fw], [131, fc], [144, fs], [153, 1]].map(([y, f]) => [y * H, f]);
    const f = (y) => { if (y <= K[0][0]) return 1; for (let i = 1; i < K.length; i++) if (y < K[i][0]) { const t = suave(K[i - 1][0], K[i][0], y); return K[i - 1][1] + (K[i][1] - K[i - 1][1]) * t; } return 1; };
    const pa = (d.barriga || 0), PD = m.poseD, PN = m.poseN, NR = m.geo.cuerpo.n;
    const [pA, pB] = m.pierna || pierna(d), pk = 1 + Math.max(-.06, fh - 1) * .55; const cad = 17 * Math.max(0, fh - 1, fw - 1), hom = 19 * (fs - 1);
    m.U.uAxila.value = (m.tipo === 'dama' ? 13.6 : 16.6) * (fc + fs) / 2;
    for (const o of m.mallas) {
      const a = o.userData.base, b = o.userData.brazo, p = o.geometry.attributes.position.array, tela = o.userData.zona ? null : m.islas?.pantalon, cin = sin && !o.userData.zona ? m.geo.cuerpo.pecho?.c : null;
      for (let i = 0, v = 0; i < a.length; i += 3, v++) {
        let x = a[i], y = a[i + 1], z = a[i + 2]; if (cin) { x += cin[i] * sin; y += cin[i + 1] * sin; z += cin[i + 2] * sin; } const s = Math.sign(x), w = b[v], cad0 = sin * .09 * suave(78 * H, 101 * H, y) * (1 - suave(102 * H, 122 * H, y)), k = f(y) * (1 - cad0);
        const tx = x * k, tz = z * (1 + (k - 1) * .95), bajo = 1 - suave(95 * H, 138 * H, y), bx = x + s * (hom + (Math.max(hom, cad) - hom) * bajo);
        x = tx + (bx - tx) * w; z = tz + (z - tz) * w;
        const pier = (1 - suave(58 * H, 88 * H, y)) * (tela?.[v] === 1 ? 1 : suave(5, 13, y)) * (1 - w); if (pier > 0) { const e = s * m.eje; const pl = (pB + (pA - pB) * suave(16 * H, 66 * H, y)) * pk; x = e + (x - e) * (1 + (pl - 1) * pier); z *= 1 + (pl - 1) * pier; }
        if (y < 26 && w < .1 && m.bulto) { // el ruedo cae por fuera del zapato y un poco más largo atrás
          const e = s * m.eje; let dx = (x - e) * s, dz = z + 1, r = Math.hypot(dx, dz) || 1; const atrasa = suave(-1, -7, dz), ade = Math.max(-1, Math.min(1, (NR[i] * s * dx + NR[i + 2] * dz) / r * 3)), R = radio(m.bulto, dx, y, dz) + .5 + .22 * ade + .3 * atrasa * (1 - suave(8, 20, y)), q = Math.min(3.2, Math.max(0, R - r)) * (1 - suave(20, 26, y)) * (1 - suave(1.5, 6, dz)) * (dx > 0 ? .45 : .8); // apenas: si se abre más, parece campana if (q > 0) { x += dx / r * q * s; z += dz / r * q; } y -= .9 * atrasa * (1 - suave(5, 13, y));
        }
        if (pa && !o.userData.zona && w < 1) { const g = Math.exp(-(((y / H - 106) / (y / H < 106 ? 21 : 25)) ** 2)) * (1 - w); z += pa * g * suave(-3, 9, a[i + 2]) * (1 - .35 * Math.min(1, (a[i] / 17) ** 2)); x *= 1 + pa * .008 * g; }
        p[i] = x; p[i + 1] = y; p[i + 2] = z;
      }
      if (PD && !o.userData.zona) sumarPose(m, p, a, b, hom);
      if (m.mete && !o.userData.zona) meterBrazos(m, p, b);
      if (!o.userData.zona && m.tipo === 'caballero') afinar(m, p);
      if (PN && !o.userData.zona) { const na = o.geometry.attributes.normal; for (let i = 0; i < PN.length; i += 3) { const X = NR[i] + PN[i], Y = NR[i + 1] + PN[i + 1], Z = NR[i + 2] + PN[i + 2], l = Math.hypot(X, Y, Z) || 1; na.array[i] = X / l; na.array[i + 1] = Y / l; na.array[i + 2] = Z / l; } na.needsUpdate = true; }
      if (!o.userData.zona) m.posCuerpo = p; o.geometry.attributes.position.needsUpdate = true; o.frustumCulled = false;
    }
    m.veces = (m.veces || 0) + 1; colocar(m); m.g.scale.setScalar(esq); m.g.position.y = -(m.baja || 0) * esq; return m.alto * esq;
  }

  // Para meter el brazo en la manga: el brazo gira desde el hombro hacia atrás y un poco afuera (m.mete = [derecho, izquierdo], de 0 a 1)
  function meterBrazos(m, p, b) {
    if (!m.hombro) { const a = m.geo.cuerpo.p, t = { '-1': [0, 0, 0, 0], 1: [0, 0, 0, 0] }; for (let i = 0, v = 0; i < a.length; i += 3, v++) if (b[v] > .3 && b[v] < .7 && a[i + 1] > 125) { const q = t[Math.sign(a[i]) || 1]; q[0] += a[i]; q[1] += a[i + 1]; q[2] += a[i + 2]; q[3]++; } m.hombro = {}; for (const k in t) { const q = t[k]; m.hombro[k] = q[3] ? [q[0] / q[3], q[1] / q[3], q[2] / q[3]] : [k * 17, 143, 0]; } }
    const H = m.alto / 180;
    for (const sd of [-1, 1]) {
      const amt = m.mete[sd < 0 ? 0 : 1]; if (!amt) continue; const [px, py, pz] = m.hombro[sd].map((c, i) => i === 1 ? c * H : c * H);
      for (let i = 0, v = 0; i < p.length; i += 3, v++) { const w = b[v]; if (w < .02 || Math.sign(p[i]) !== sd) continue;
        const f = amt * w * w * (3 - 2 * w), atras = .9 * f, afuera = .5 * f * sd, codo = Math.min(1, Math.max(0, (py - 30 * H - p[i + 1]) / (8 * H))) * .7 * f; // el antebrazo se dobla un poco hacia atrás
        let x = p[i] - px, y = p[i + 1] - py, z = p[i + 2] - pz;
        let c = Math.cos(atras), s = Math.sin(atras), y2 = y * c - z * s; z = y * s + z * c; y = y2;
        if (codo) { const ey = -30 * H * Math.cos(atras), ez = -30 * H * Math.sin(atras); let yy = y - ey, zz = z - ez; c = Math.cos(-codo); s = Math.sin(-codo); const y3 = yy * c - zz * s; zz = yy * s + zz * c; y = y3 + ey; z = zz + ez; } // el codo se dobla: el antebrazo sube hacia la espalda
        c = Math.cos(afuera); s = Math.sin(afuera); const x2 = x * c - y * s; y = x * s + y * c; x = x2;
        p[i] = x + px; p[i + 1] = y + py; p[i + 2] = z + pz; }
    }
  }

  // Ponerse el saco de verdad: mete el brazo derecho en la manga, el saco pasa por la espalda, mete el izquierdo y se acomoda
  function ponerseSaco(m, d) {
    const dd = () => (ult.d.cuerpo === m.tipo ? ult.d : d), U = m.U, liso = (x) => x * x * (3 - 2 * x);
    const tramos = [[0, .3, [0, 0], [1, 0]], [.36, .62, [1, 0], [0, 1]], [.7, .94, [0, 1], [0, 0]]]; let T1 = null, cual = -1;
    const fin = () => { if (m.meteFin !== fin) return; m.meteFin = null; m.mete = null; m.sin = 0; U.uSin.value = 0; U.uMete.value = 0; U.uSinG.value = 0; deformar(m, dd()); };
    m.meteFin?.(); m.meteFin = fin; U.uMete.value = 1; U.uSinG.value = 1;
    animar('saco', 3400, (u) => {
      if (m.meteFin !== fin) return; if (u >= 1) { fin(); return; }
      U.uSin.value = 1 - u; const i = tramos.findIndex((t) => u >= t[0] && u < t[1]);
      if (i < 0) return; const [u0, u1, A, B] = tramos[i], k = liso((u - u0) / (u1 - u0));
      if (i !== cual) { cual = i; T1 = transitar(m, (q) => { m.mete = [A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q]; m.sin = i < 2 ? 1 : 1 - q; deformar(m, dd(), m.sin); }); }
      T1(Math.max(k, 1e-4)); U.uSinG.value = i < 2 ? 1 : 1 - k;
    }, (x) => x);
  }

  // Pasa de una forma a otra sin recalcular el cuerpo en cada cuadro: calcula la primera y la última y mezcla.
  function transitar(m, forma) {
    const foto = (k) => { forma(k); return m.mallas.map((o) => [o.geometry.attributes.position.array.slice(), o.geometry.attributes.normal.array.slice()]); }, B = foto(1), y1 = m.g.position.y, A = foto(0), y0 = m.g.position.y, normales = m.mallas.map((_, i) => { const a = A[i][1], b = B[i][1]; for (let j = 0; j < a.length; j += 7) if (Math.abs(a[j] - b[j]) > 1e-4) return true; return false; }); let n = m.veces;
    return (k, extra) => { if (k <= 0) return; if (k >= 1 || m.veces !== n) { forma(k); n = -1; return; }
      m.mallas.forEach((o, i) => { const G = o.geometry.attributes; for (const [q, t] of [[0, G.position], [1, G.normal]]) { if (q && !normales[i]) continue; const a = A[i][q], b = B[i][q], p = t.array; for (let j = 0; j < p.length; j++) p[j] = a[j] + (b[j] - a[j]) * k; t.needsUpdate = true; } }); extra?.(k); m.g.position.y = y0 + (y1 - y0) * k; colocar(m); };
  }

  // cambia de postura: suma a cada punto lo que el esqueleto lo movería
  const bin = (s, K) => new K(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer);
  async function posar(m, d) {
    const id = { bolsillo: 'boton' }[d.pose] || d.pose || 'natural', lado = { boton: 1, cruzados: 1, frente: 1, atras: -1 }[id] || 0, n = m.geo.cuerpo.p.length; let D = new Float32Array(n), N = new Float32Array(n), E = new Float32Array(n), H = new Float32Array(n), pies = null;
    if (m.tipo === 'caballero') { await modelo('poses'); const P = window.POSES3D[id], a = bin(P.d, Int16Array), b = bin(P.n, Int8Array), f = P.F && bin(P.F, Int16Array), g = P.A && bin(P.A, Int16Array), C = m.geo.cuerpo, R = C.n, n0 = C.n0 * 3; for (let i = 0; i < n0; i++) { D[i] = a[i] / 100; if (f) { E[i] = f[i] / 100; H[i] = g[i] / 100; } N[i] = b[i] / 127; } C.pares.forEach((_, j) => { if (j % 2) return; const v = n0 + j / 2 * 3, x = C.pares[j] * 3, y = C.pares[j + 1] * 3; for (let q = 0; q < 3; q++) { for (const Q of [D, E, H]) Q[v + q] = (Q[x + q] + Q[y + q]) / 2; N[v + q] = (N[x + q] + N[y + q]) / 2; } }); for (let i = 0; i < n; i++) N[i] -= R[i]; pies = P.pies; }
    const cero = new Float32Array(n), P0 = m.poseD || { D: cero, F: cero, A: cero, s: 0 }, D0 = P0.D, N0 = m.poseN || new Float32Array(n), b0 = m.baja || 0, b1 = id === 'caminando' ? 1.7 : 0; m.pies ||= [0, 1].map(() => { const g = new T.Group(); m.g.add(g); return g; });
    const de = m.pies.map((g) => [g.position.clone(), g.quaternion.clone()]), a = m.pies.map((_, i) => { const p = new T.Vector3(), q = new T.Quaternion(); if (pies) new T.Matrix4().fromArray(pies[i]).decompose(p, q, new T.Vector3()); return [p, q]; });
    const paso = (k) => { const X = new Float32Array(n), Y = new Float32Array(n), XF = new Float32Array(n), XA = new Float32Array(n); for (let i = 0; i < n; i++) { X[i] = D0[i] + (D[i] - D0[i]) * k; XF[i] = P0.F[i] + (E[i] - P0.F[i]) * k; XA[i] = P0.A[i] + (H[i] - P0.A[i]) * k; Y[i] = N0[i] + (N[i] - N0[i]) * k; } m.poseD = { D: X, F: XF, A: XA, s: k > .5 ? lado : P0.s }; m.poseN = Y; m.baja = b0 + (b1 - b0) * k; m.pies.forEach((g, i) => { g.position.lerpVectors(de[i][0], a[i][0], k); g.quaternion.slerpQuaternions(de[i][1], a[i][1], k); }); deformar(m, ult?.d || d); };
    if (grupo === m.g && !QUIETO) { const T1 = transitar(m, paso), pie = (k) => m.pies.forEach((g, i) => { g.position.lerpVectors(de[i][0], a[i][0], k); g.quaternion.slerpQuaternions(de[i][1], a[i][1], k); }); animar('pose', 950, (k) => T1(k, pie)); } else { delete anims.pose; paso(1); }
  }

  // Fondo fotográfico: el panorama se apoya en el piso, a la altura de los zapatos.
  // giro = hacia dónde mira la cámara; luz = color y fuerza de la luz principal en ese lugar
  // luz = color y fuerza de la luz principal en cada salón (ver js/salones3d.js)
  const LUGAR = { lounge: ['#ffe9c8', 1.95], sastreria: ['#f7f9ff', 2.1], salon: ['#fff1dc', 2.1], palacio: ['#fffaf0', 2.15], terraza: ['#f5f8ff', 2.15], mar: ['#fff3df', 2.4], iglesia: ['#fafbff', 2], capilla: ['#fff8ec', 2.2] };
  for (const k in LUGAR) LUGAR[k] = { f: k, luz: LUGAR[k][0], k: LUGAR[k][1] };
  // De noche cada lugar cambia a otro con luces encendidas; los que tienen ventanales se oscurecen. amb = luz que rodea, borde = luz de atrás
  const NOCHE = Object.fromEntries(Object.keys(LUGAR).map((k) => [k, { f: k, luz: '#ffd9a8', k: 1.6 }]));
  // apaga el sol: lo que entra por las ventanas queda azul noche y el interior con luz de lámpara
  const pausa = () => new Promise((r) => setTimeout(r, 0));
  const respiro = () => new Promise((r) => { requestAnimationFrame(r); setTimeout(r, 120); }); // deja salir un cuadro antes de seguir
  // espera a que la tarjeta gráfica termine lo pendiente, sin detener la página: preguntarle algo mientras trabaja congela la imagen
  const alDia = async () => { const g = ren.getContext(), f = g.fenceSync?.(g.SYNC_GPU_COMMANDS_COMPLETE, 0), fin = performance.now() + 1500; if (!f) return respiro(); g.flush(); do await respiro(); while (g.getSyncParameter(f, g.SYNC_STATUS) !== g.SIGNALED && performance.now() < fin); g.deleteSync(f); };
  // abre el panorama ya reducido (y anochecido, si toca) fuera del hilo de la página: abrirlo aquí trababa la imagen
  async function panorama(src, ventanas, liviano) {
    const lona = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    try {
      const max = liviano ? 0 : Math.min(ren.capabilities.maxTextureSize, 8192), { grande: m, chica, media } = await aparte({ que: 'abrir', src, max, ventanas });
      return Object.assign(m, { chica, media, volteada: true });
    } catch { const i = await imagen(src), c = ventanas ? await Tintas.noche(i, ventanas, lona, pausa) : i, z = lona(1024, 512); c.media = Tintas.reflejo(c, z); c.chica = z; return c; }
  }
  let cielo = null, aire = null, brillo3 = null, mancha3 = null, lugar = '', GS = null, borde3, pm, ambiente;
  // Lo que rodea a la persona también la ilumina: el panorama del lugar se refleja en zapatos, ojos, botones y raso.
  function reflejar(foto, giro) {
    {
      const c = document.createElement('canvas'), media = foto.media; c.width = 1024; c.height = 512; c.getContext('2d').drawImage(foto.chica, 0, 0); foto.chica.close?.(); delete foto.chica;
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const E = new T.Scene(), g = new T.SphereGeometry(50, 48, 24); g.scale(1, 1, -1); const b = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, side: T.DoubleSide })); b.material.color.setScalar(.34 / media); b.rotation.y = giro; E.add(b);
      // dos pantallas de luz suave, como en un estudio, para que el cuero y el raso tengan brillo con forma
      for (const [px, py, pz, w, h, k] of [[16, 20, 24, 16, 9, 9], [-26, 14, 12, 7, 16, 4], [10, 16, -28, 18, 6, 5]]) { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k * .97), side: T.DoubleSide })); q.position.set(px, py, pz); q.lookAt(0, 0, 0); E.add(q); }
      const sale = pm.fromScene(E, .02, .1, 200); t.dispose(); E.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); return sale;
    }
  }
  // equipos con gráficos integrados o táctiles: menos memoria para el fondo
  let grafica = null; const ligero = () => { if (grafica === null) { const g = ren.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); grafica = e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ''; } return matchMedia('(pointer:coarse)').matches || /Intel|Radeon\(TM\)|Vega|Mali|Adreno|PowerVR|SwiftShader/i.test(grafica); };
  // Cambio de lugar: el nuevo se abre en círculo desde la persona mientras la luz pasa de uno a otro.
  const dejar = (o) => { if (!o) return; esc.remove(o); if (o.userData.guardado) return; o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); o.userData.soltar?.(); };
  function entrar(nuevo, viejo, L, noche, d, id) {
    if (nuevo) { nuevo.renderOrder = -20; esc.add(nuevo); } if (viejo) viejo.renderOrder = -21;
    const c0 = luz3.color.clone(), c1 = new T.Color(L ? L.luz : noche ? '#ffe6c8' : '#fff9f2'), b0 = borde3.color.clone(), b1 = new T.Color(noche ? '#a9c0ff' : '#e6ecfa'), v0 = [luz3.intensity, borde3.intensity, esc.environmentIntensity, ren.toneMappingExposure, brillo3.material.uniforms.uK.value], v1 = [L ? L.k : noche ? 1.6 : 2.1, noche ? 1.1 : 1.7, noche ? .34 : .5, noche ? .84 : 1, Aire3D.PISO[L ? L.f : 'estudio'] || 0];
    const f = Aire3D.FLOTA[L?.f], a0 = aire; aire = f ? Aire3D.flotar(T, f, noche, { value: ren.getPixelRatio() }) : null; if (aire) esc.add(aire); const t = L?.t || 1; if (nuevo?.material.color) nuevo.material.color.setScalar(t);
    animar('fondo', 1300, (k) => {
      const v = v0.map((x, i) => x + (v1[i] - x) * k); luz3.color.copy(c0).lerp(c1, k); borde3.color.copy(b0).lerp(b1, k); [luz3.intensity, borde3.intensity, esc.environmentIntensity, ren.toneMappingExposure] = v; brillo3.material.uniforms.uK.value = v[4];
      if (nuevo) nuevo.userData.aire.uEntra.value = k; if (aire) aire.userData.U.uK.value = k; if (a0) a0.userData.U.uK.value *= 1 - k;
      if (k >= 1) { if (viejo !== nuevo) dejar(viejo); if (a0) { esc.remove(a0); a0.geometry.dispose(); a0.material.dispose(); } }
    });
  }
  // Los lugares ya armados se guardan, para ir y volver sin espera. Se arman por partes antes de mostrarlos.
  const cuartos = new Map();
  function traer(id, noche) {
    const cual = id + noche; let q = cuartos.get(cual); if (q) return q; q = { uso: performance.now(), p: armarFondo((noche ? NOCHE : LUGAR)[id], noche) }; cuartos.set(cual, q); q.p.then(() => { q.lista = 1; podar(); }, () => cuartos.delete(cual)); return q;
  }
  function podar() { // se quedan los últimos que se usaron
    const L = [...cuartos].filter(([k, q]) => q.lista && k !== lugar).sort((a, b) => a[1].uso - b[1].uso), cupo = matchMedia('(pointer:coarse)').matches ? ((navigator.deviceMemory || 2) >= 4 ? 2 : 1) : ligero() ? 2 : 3; while (L.length > cupo) { const [k, q] = L.shift(); cuartos.delete(k); q.p.then(({ nuevo, luz }) => { nuevo.userData.guardado = false; luz?.dispose(); if (!nuevo.parent) dejar(nuevo); }); }
  }
  // el reflejo del piso aparece suave cuando sus materiales ya están listos
  const alistarReflejo = () => { if (!brillo3.userData.hay && !brillo3.userData.va) { brillo3.userData.va = true; brillo3.userData.alistar(ren, esc, cam).then(() => animar('reflejo', 700, (k) => { brillo3.material.uniforms.uHay.value = k; })); } };
  async function armarFondo(L, noche) {
    await pausa(); const nuevo = await Salones3D.crear(T, ren, L.f, noche, ligero()); if (Aire3D.PISO[L.f]) alistarReflejo(); return { nuevo, luz: null };
  }
  const lugarDe = (d) => LUGAR[d.fondo] || d.fondo === 'estudio' ? d.fondo : FONDO_OCASION[d.ocasion];
  async function ponerFondo(d) {
    const id = lugarDe(d), noche = d.hora === 'noche', cual = id + noche, L = (noche ? NOCHE : LUGAR)[id];
    if (cual === lugar) { if (cielo?.userData.telon) pintarTelon(d.colorFondo); return; }
    lugar = cual; let nuevo = null, luz = null;
    if (L) {
      try { const q = traer(id, noche), r = await q.p; if (lugar !== cual) return; q.uso = performance.now(); ({ nuevo, luz } = r); } catch (e) { if (lugar === cual) lugar = ''; console.warn('Fondo:', e); return; }
    } else { nuevo = Aire3D.telon(T, d.colorFondo || '#b4c2d2'); nuevo.userData.aire.uNoche.value = noche ? 1 : 0; }
    esc.environment = luz ? luz.texture : ambiente;
    if (anims.fondo) { const q = anims.fondo; delete anims.fondo; q.paso(1); } const viejo = cielo; cielo = nuevo; entrar(nuevo, viejo, L, noche, d, id);
  }
  function pintarTelon(color) { const u = cielo.userData.aire.uColor.value, a = u.clone(), b = new T.Color(color); if (b.getHex() === (cielo.userData.meta ?? a.getHex())) return; cielo.userData.meta = b.getHex(); animar('telon', 700, (k) => u.copy(a).lerp(b, k)); }

  // libera el modelo anterior al cambiar de cara
  function soltar(clave) { const p = cuerpos[clave]; delete cuerpos[clave]; p?.then((m) => { if (grupo === m.g) return; if (m.clave) aparte({ que: 'olvidar', clave: m.clave }).catch(() => {}); m.g.traverse((o) => { o.geometry?.dispose(); }); for (const k in m.mat) { for (const t of ['map', 'normalMap']) m.mat[k][t]?.dispose(); m.mat[k].dispose(); } for (const f of m.f) { f.tc.dispose(); f.tr.dispose(); f.tv.dispose(); f.trv.dispose(); } m.tV.dispose(); }); }

  async function aplicar(d, vista) {
    ponerFondo(d); const clave = d.cuerpo + ':' + (d.cara ? 'base' : d.rostro || 'base');
    const m = await (cuerpos[clave] ||= cargar(d.cuerpo, d.cara ? 'base' : d.rostro || 'base').catch((e) => { delete cuerpos[clave]; throw e; })); if (ult.d !== d) return; // llegó un cambio más nuevo
    const si = async (k, campos, fn) => { const f = JSON.stringify(campos.map((c) => d[c])); if (m.firma[k] !== f) { m.firma[k] = f; await fn(); } };
    const antes = m.firma.cuerpo, debajo = d.saco === 'cerrado' && m.debajo ? m.debajo : d.saco === 'camisa' || d.saco === 'capas' || d.pieza !== '3' ? 'camisa' : 'chaleco', cambia = m.debajo !== debajo, U = m.U; m.debajo = debajo;
    if (cambia) { const v = debajo === 'camisa' ? 1 : 0; U.uCamV.value = antes ? U.uCam.value : v; U.uCam.value = v; }
    { const c = new T.Color(d.tela).getHex(), q = (c >> 16) * .3 + (c >> 8 & 255) * .59 + (c & 255) * .11; U.uPisoT.value = q < 115 ? .4 : .68; }
    U.uRecto.value = d.chBajo === 'recto' ? 1 : 0; U.uEspR.value = { tela: 0, otra: 2 }[d.chEspalda] ?? 1; U.uEspCh.value.set(d.colorEspCh && d.colorEspCh !== 'forro' ? d.colorEspCh : d.forro); U.uHeb.value = d.chHebilla === 'no' ? 0 : 1;
    U.uPantalon.value.set(d.colorPantalon && d.colorPantalon !== 'igual' ? d.colorPantalon : d.tela); U.uPanIgual.value = d.colorPantalon && d.colorPantalon !== 'igual' ? 0 : 1; U.uCinto.value.set(d.colorZapato);
    const dePelo = d.cara && d.mascara ? d.peinado === 'foto' : 0, F0 = m.firma.dePelo !== dePelo; m.firma.dePelo = dePelo; if (F0) m.firma.cabeza = m.firma.rostro = '';
    const cabeza = () => si('cabeza', ['piel', 'foto', 'mascara', 'cara', ...(d.cara ? [] : ['fz', 'fx', 'fy'])], () => pintarCabeza(m, d)), yaCabeza = antes ? null : cabeza(); yaCabeza?.catch(() => {}); // al abrir, la cara se arma mientras la tela se pinta aparte
    await si('cuerpo', ['tf', 'pieza', 'colorChaleco', 'tela', 'patron', 'camisa', 'colorCorbata', 'patronCorbata', 'anchoCorbata', 'pisa', 'piel', 'solapa', 'raso', 'botones', 'chaleco', 'chBolsillo', 'chBajo', 'cuello', 'estilo', 'bolsillo', 'boletero', 'ojal', 'puntada'], async () => {
      const ant = m.prev || d, solo = ['solapa', 'raso', 'botones', 'chaleco', 'chBolsillo', 'chBajo', 'cuello', 'colorCorbata', 'patronCorbata', 'anchoCorbata', 'pisa', 'camisa', 'colorChaleco', 'bolsillo', 'boletero', 'ojal', 'puntada'], torso = !['tf', 'tela', 'patron', 'piel', 'pieza'].some((k) => ant[k] !== d[k]) && solo.some((k) => ant[k] !== d[k]), deFrente = torso && !['colorChaleco', 'chaleco', 'chBolsillo', 'chBajo', 'cuello', 'camisa', 'colorCorbata', 'patronCorbata', 'anchoCorbata', 'pisa'].some((k) => ant[k] !== d[k]); m.prev = d;
      // todo se pinta en los lienzos de atrás, por partes; la cinta arranca cuando ya está listo, así no se traba
      if (anims.tela) { const q = anims.tela; delete anims.tela; q.paso(1); } const entero = !antes || !deFrente; if (antes) await pausa(); const listas = ['saco', ...(antes && d.saco === 'cerrado' && !m.sin && !anims.saco ? [] : [m.debajo])].map((modo) => frente(m, d, modo)); if (entero) await pintarCuerpo(m, d);
      const tapado = antes && d.saco === 'cerrado' && !m.sin && !anims.saco; // lo de abajo no se ve: se pinta después, en un rato libre
      for (const [i, modo] of ['saco', m.debajo].entries()) { if (i && tapado) break; const f = m.f[i], q = await (listas[i] || frente(m, d, modo)); f.botv = q.bot; f.idv = marca(m, d, modo); llenar(f.tv, q.c); llenar(f.trv, q.r); if (antes) { ren.initTexture(f.tv); await respiro(); ren.initTexture(f.trv); await respiro(); } }
      m.f.forEach((f, i) => { if (i && tapado) { f.id = f.idv = ''; return; } relevo(m, i); f.idv = ''; }); m.bot = m.f.map((f) => f.bot); if (entero) relevoCuerpo(m); else m.U.uPrev.value = m.tC;
      if (torso) m.U.uRango.value.set(92, 162); else m.U.uRango.value.set(-6, m.alto + 6); if (antes) m.U.uPaso.value = 0;
      m.U.uCamisa.value.set(d.camisa); m.U.uChaleco.value.set(d.colorChaleco === 'igual' ? d.tela : d.colorChaleco); m.U.uIgual.value = d.colorChaleco === 'igual' ? 1 : 0;
      if (antes) animar('tela', torso ? 800 : 1200, (k) => { m.U.uPaso.value = k; }); { const a = m.U.uLiso.value, b = (d.bolsillo || 'tapa') === 'tapa' && d.saco === 'cerrado' ? 0 : 1; if (a !== b) animar('bolsillo', 500, (k) => { m.U.uLiso.value = a + (b - a) * k; }); }
    });
    await si('debajo', ['camisa', 'colorZapato', 'pieza', 'saco'], async () => { // lo que hay bajo el saco: chaleco o camisa
      const f = m.f[1], id = marca(m, d, debajo); if (f.id === id || (antes && d.saco === 'cerrado' && !m.sin && !anims.saco)) return; const cinta = antes && cambia && m.sin > .5 && !anims.tela; await atras(m, d, debajo); relevo(m, 1); m.bot[1] = f.bot;
      if (cinta) { U.uV0.value = m.f[0].tc; U.uPrev.value = m.tC; U.uRango.value.set(92, 162); U.uPaso.value = 0; animar('tela', 900, (k) => { U.uPaso.value = k; }); }
    });
    await si('alras', ['bolsillo', 'saco'], () => { const a = U.uLiso.value, b = (d.bolsillo || 'tapa') === 'tapa' && d.saco === 'cerrado' ? 0 : 1; if (a !== b) animar('bolsillo', 700, (k) => { U.uLiso.value = a + (b - a) * k; }); });
    await (yaCabeza || cabeza());
    { const c = new T.Color(d.piel).multiply(new T.Color(1, .97, .93)); m.mat.oreja.color.copy(c).multiplyScalar(.67); m.mat.oreja.emissive.copy(c).multiplyScalar(.21); m.mat.craneo.color.copy(m.mat.oreja.color); m.mat.craneo.emissive.copy(m.mat.oreja.emissive); }
    await si('rostro', ['cara', 'ancho', 'mascara', 'lados', 'sienes'], async () => {
      let D = d.cara && Rostro.diferencias(d.cara, m.cara, d.ancho || 1), G = null; if (D && d.mascara && m.texCabeza) { await modelo('cabeza'); m.cuelloB ||= medirCuello(m); const de = JSON.stringify([d.cara, d.lados, d.ancho, d.foto]); if (m.ajusteDe !== de) { m.ajusteYa = await Cabeza3D.ajustar(T, [{ cara: d.cara }, ...Object.entries(d.lados || {}).map(([clave, v]) => ({ ...v, clave }))], m.cara, d.ancho || 1, m.cuelloB, !!Rostro.lectorBarba(await imagen(d.foto), d.cara)); llenarCuello(m, m.ajusteYa); m.ajusteDe = de; } G = m.ajusteYa; /* la misma foto no se vuelve a medir al cambiar de peinado */ D = G.puntos.map((p, i) => p.map((v, q) => v - m.cara.p[i][q])); } m.firma.forma = '';
      if (m.rostro) { m.g.remove(m.rostro); m.rostro.geometry.dispose(); m.rostro = null; }
      const DM = D || m.mezcla; m.puntos = m.cara.p.map((p, i) => DM ? [p[0] + DM[i][0], p[1] + DM[i][1], p[2] + DM[i][2]] : p.slice(0, 3)); const K = m.K = Cabello3D.craneo(m.puntos); if (G) { const c = G.craneo; K.c[2] = (c.a + c.b) / 2; K.r = [c.x, c.y - K.c[1], (c.b - c.a) / 2]; K.mapa = Cabeza3D.mapa(K, G); } Cabello3D.rodear(K, G && G.oreja); { const t = m.U.uLinea.value, a = t.image.data; for (let i = 0; i < 128; i++) a[i] = Cabello3D.linea(i / 127 * 180); t.needsUpdate = true; } m.U.uCraneo.value.set(K.y10, K.r[0], K.c[2], m.puntos[17][1]); [[60, 99, 98, 97], [290, 328, 327, 326]].forEach((L, i) => m.U.uFosa.value[i].set(...[0, 1, 2].map((q) => L.reduce((s, j) => s + m.puntos[j][q] / 4, 0) + (q === 1 ? .3 : 0)))); m.grosor = null;
      m.ojos = [[159, 145, 33, 133], [386, 374, 362, 263]].map(([a, b, i, e]) => { const P = m.puntos; return new T.Vector4((P[i][0] + P[e][0]) / 2, P[a][1], Math.max(.2, P[a][1] - P[b][1]), Math.abs(P[i][0] - P[e][0]) / 2 * 1.05); }); VIDA.uOjo.value.forEach((v, i) => v.copy(m.ojos[i]));
      { const q = m.puntos, h = (q[172][1] + q[397][1]) / 2, z = (q[172][2] + q[397][2]) / 2; m.U.uMen.value.set(q[152][1] - .25, q[152][2], h - .2, z); VIDA.uMenV.value.copy(m.U.uMen.value); } m.U.uHayFoto.value = D && d.mascara && m.texCabeza ? 1 : 0; if (m.U.uHayFoto.value) { const t = m.U.uPoro.value; t.image = Rostro.poros(m.texCabeza, d.cara); t.needsUpdate = true; } if (D) m.U.uPro.value.copy(G ? G.pro[0] : Rostro.proyector(T, d.cara, m.puntos));
      malas = (G?.malas || []).map((v) => v.clave); if (m.craneo3) { m.g.remove(m.craneo3); m.craneo3.geometry.dispose(); m.craneo3 = null; }
      if (G) {
        const g = new T.BufferGeometry(), N = Cabeza3D.normales(G.P, G.t); g.setAttribute('position', new T.BufferAttribute(G.P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(Cabeza3D.sombra(G.P, N, G.t), 3)); g.setAttribute('aZona', new T.BufferAttribute(Float32Array.from(G.zona), 1)); g.setAttribute('aCue', new T.BufferAttribute(G.cue, 1)); g.setIndex(new T.BufferAttribute(G.t, 1));
        m.craneo3 = new T.Mesh(g, m.mat.craneo); m.craneo3.castShadow = m.craneo3.receiveShadow = true; m.g.add(m.craneo3); m.U.uZOre.value = G.oreja.z[1]; m.U.uHay2.value = 0; m.ajuste3 = G;
        const L = G.orden.slice(1); if (L.length) { const t = m.U.uFoto2.value, a = lienzo(1280), x = a.getContext('2d'); for (let i = 0; i < L.length; i++) { x.drawImage(Rostro.texturaLado(await imagen(L[i].foto), await imagen(L[i].mascara), d.pielFoto || d.piel), i % 2 * 640, i < 2 ? 640 : 0); m.U.uPro2.value[i].copy(G.pro[i + 1]); m.U.uDir2.value[i].set(...G.dir[i + 1]); }
          t.dispose(); t.image = a; t.needsUpdate = true; m.U.uHay2.value = L.length; m.U.uEsp2.value = new Set(L.map((v) => v.sg)).size > 1 ? 0 : 1; } // con fotos de un solo lado, el otro se llena en espejo
      }
      m.rapa = G && await leerPelo(m, d, G); { const u = m.U.uRapa.value, y0 = G ? G.oreja.y[1] - 3 : 160, al = G ? m.K.y10 + 3 - y0 : 10; m.U.uRapaY.value.set(y0, al); for (let i = 0; i < 12; i++) u[i] = m.rapa?.lados ? m.rapa.lados(y0 + al * i / 11) : 1; }
      for (const o of m.mallas) if (o.userData.zona) o.visible = !G;
      if (D) {
        const c = d.mascara && m.texCabeza ? Rostro.mallaCabeza(d.cara, D, m.cara, d.ancho || 1, K, m.texCabeza, Cabello3D.norma, !!G) : Rostro.malla(d.cara, D, m.cara), g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(c.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(c.u, 2)); g.setAttribute('aBorde', new T.Float32BufferAttribute(c.b || new Array(c.p.length / 3).fill(1), 1)); g.setIndex(c.i); g.computeVertexNormals();
        m.grosor = c.grosor || null; m.rostro = new T.Mesh(g, m.mat.cara); m.rostro.receiveShadow = true; m.rostro.renderOrder = 2; m.rostro.visible = !G; m.g.add(m.rostro);
      }
      const ir = D && d.foto ? Rostro.iris(await imagen(d.foto), d.cara) : null; m.iris = ir; for (const o of m.mallas) if (o.userData.zona) o.userData.base = DM ? Rostro.mover(o.userData.orig, DM, m.cara, o.userData.zona === 'ojo', D ? 1 : 0, ir) : new Float32Array(o.userData.orig);
      // el volumen de pelo del modelo original se baja hasta el cráneo; encima va el peinado elegido
      for (const o of m.mallas) if (o.material === m.mat.cabeza) { const b = o.userData.base, na = o.geometry.attributes.normal, n0 = o.userData.n0 ||= na.array.slice(); na.array.set(n0); na.needsUpdate = true; m.vello.forEach((v, i) => { const an = Math.abs(Math.atan2(b[i * 3], b[i * 3 + 2] - K.c[2]) * 57.3), oreja = an > 62 && an < 125 && b[i * 3 + 1] < K.y10 - 2.4; const tras = suave(66, 76, an) * (1 - suave(116, 126, an)) * suave(m.puntos[2][1] - 7, m.puntos[2][1] - 5.2, b[i * 3 + 1]); v = oreja ? Math.max(v, tras) : Math.max(v, suave(-.2, 1.4, b[i * 3 + 1] - K.y10 - Cabello3D.linea(an))); if (v < .01) return; const p = [b[i * 3], b[i * 3 + 1], b[i * 3 + 2]], ne = new T.Vector3(p[0] / K.r[0] ** 2, (p[1] - K.c[1]) * (p[1] < K.c[1] ? .38 : 1) / K.r[1] ** 2, (p[2] - K.c[2]) / K.r[2] ** 2).normalize(), nv = new T.Vector3().fromArray(n0, i * 3).lerp(ne, Math.min(1, v * 1.3)).normalize().toArray(na.array, i * 3), k = Cabello3D.norma(K, p); if (k > 1) { const e = 1 + (1 / k - 1) * Math.min(1, v * 1.3); b[i * 3] *= e; b[i * 3 + 1] = K.c[1] + (p[1] - K.c[1]) * (p[1] > K.c[1] ? e : 1); b[i * 3 + 2] = K.c[2] + (p[2] - K.c[2]) * e; } }); }
      if (m.oreja) { m.g.remove(m.oreja); m.oreja.geometry.dispose(); } m.oreja = new T.Mesh(Oreja3D.crear(T, m.puntos, K), m.mat.oreja); m.oreja.castShadow = m.oreja.receiveShadow = true; m.oreja.visible = !G; m.g.add(m.oreja);
    });
    // el pelo que sale y el que entra van en funciones separadas: si comparten una, el pelo nuevo deja retenido al viejo en memoria (unos 60 MB por cambio de cara)
    const retirarPelo = (viejo, id) => { const antes = anims[id + 'Sale']; if (antes) { delete anims[id + 'Sale']; antes.paso(1); } const u = viejo.material.userData.u, q = u.uCrece.value; animar(id + 'Sale', 260, (k) => { u.uCrece.value = q * (1 - k); if (k >= 1) quitar(viejo); }); };
    const cabello = (id, geo, ms) => { if (m[id]) retirarPelo(m[id], id); m[id] = null; if (geo) ponerPelo(id, geo, ms); };
    const ponerPelo = (id, geo, ms) => { const mat = m.matPelo(), o = new T.Mesh(geo, mat); o.castShadow = true; o.receiveShadow = id !== 'barba'; o.frustumCulled = false; { const n = o.userData.hebras = geo.index.count; let r; o.onBeforeShadow = () => { r = geo.drawRange.count; geo.setDrawRange(0, Math.ceil(n * .16 / 6) * 6); }; o.onAfterShadow = () => geo.setDrawRange(0, r); } m.g.add(o); m[id] = o; animar(id, ms, (k) => { mat.userData.u.uCrece.value = k; }, (t) => suave(0, 1, t)); };
    const pocos = innerWidth < 820, delPelo = () => { const c = new T.Color(d.colorPelo), h = c.getHSL({}), k = suave(.02, .12, h.l); return c.setHSL(h.h, h.s * (1 - .2 * k), h.l * (1 - .3 * k)); }; // los tonos claros salen quemados con la luz del lugar
    await si('melena', ['peinado', 'colorPelo', 'largoPelo', 'cara', 'ancho', 'mascara', 'lados', 'sienes'], async () => {
      const c = delPelo(), h = m.geo.h; m.U.uPelo.value.copy(c); m.U.uCorto.value = ['foto', 'corto', 'degradado', 'copete', 'lado', 'atras', 'rizado', 'rizos', 'crespo', 'calvo'].includes(d.peinado) ? 1 : 0; m.U.uVello.value = d.peinado === 'liso' ? 0 : d.peinado === 'calvo' ? .8 : 1;
      cabello('melena', await Cabello3D.peinado(T, m.K, d.peinado, [c.r, c.g, c.b].map((v) => v * 1.15 + .004), { largo: d.largoPelo || 1, cuello: { y: h.Neck[1], z: h.Neck[2] }, pocos, grosor: d.peinado === 'foto' ? m.grosor || { alto: 2, lado: .8 } : null, ...(d.peinado === 'foto' ? m.rapa : null) }), 1100);
    });
    await si('vellos', ['barba', 'colorPelo', 'cara', 'foto', 'ancho', 'mascara', 'lados'], async () => {
      const c = delPelo(); let f = null, hay = d.barba !== 'no';
      let lados = null; if (d.cara) { const l = Rostro.lectorBarba(await imagen(d.foto), d.cara); hay = !!l && d.barba !== 'rasurada'; f = l && ((id, k) => { const r = l(id, k); if (r) { const q = new T.Color(`rgb(${r.c.map(Math.round)})`).lerp(c, d.mascara ? .5 : .2); if (d.mascara) { const w = id.reduce((s, j, e) => s + Math.abs(m.puntos[j][0]) * k[e], 0) / Math.abs(m.puntos[234][0]), y = id.reduce((s, j, e) => s + m.puntos[j][1] * k[e], 0); r.fuerza *= r.fuerza * (1 - suave(.62, .9, w) * suave(m.puntos[2][1] - 5, m.puntos[2][1] - 1, y)); } { const w = id.reduce((s, j, e) => s + Math.abs(m.puntos[j][0]) * k[e], 0) / Math.abs(m.puntos[234][0]), y = id.reduce((s, j, e) => s + m.puntos[j][1] * k[e], 0), bo = m.puntos[61][1]; r.fuerza *= 1 - .96 * suave(.34, .46, w) * suave(bo - 2.6, bo - .6, y); } if (m.craneo3) { const p = id.reduce((s, j, e) => s.map((v, x) => v + m.puntos[j][x] * k[e]), [0, 0, 0]), w = Math.abs(p[0]) / Math.abs(m.puntos[234][0]); r.fuerza *= 1 - .95 * suave(m.puntos[152][1] - .2, m.puntos[152][1] + 2.2, p[1]) * (m.U.uHay2.value ? 1 : 1 - suave(.45, .62, w)); } /* donde la foto ya muestra la barba real no hace falta otra encima */ r.c = [q.r, q.g, q.b].map((v) => v * (d.mascara ? .7 : 1)); } return r; }); if (hay && d.mascara && l.baja > .45) lados = orillaBarba(m, c.clone().multiplyScalar(.8)).map((v) => ({ ...v, f: v.f * suave(.4, .9, l.baja) })); if (lados && m.U.uHay2.value) { const y = m.puntos[152][1]; lados = lados.map((v) => ({ ...v, f: v.f * (1 - .96 * suave(y - .3, y + 1.7, v.p[1])) })); } }
      sombrearBarba(m, lados);
      cabello('barba', hay || !d.foto ? Cabello3D.barba(T, m.puntos, m.cara.tri, d.cara ? 'foto' : d.barba, [c.r, c.g, c.b], f, lados, !d.foto) : null, 900);
    });
    await si('ini', ['ini', 'iniHilo', 'iniLetra', 'iniLugar'], async () => { await Detalles.listas(); const t = m.U.uIni.value; t.dispose(); t.image = Detalles.sello(d); t.needsUpdate = true; });
    await si('ruedo', ['ruedo'], () => { const a = m.U.uVuelta.value, b = d.ruedo === 'vuelta' ? 1 : 0; animar('ruedo', 700, (k) => { m.U.uVuelta.value = a + (b - a) * k; }); });
    await si('gafas', ['gafas', 'colorGafas', 'lente', 'cara', 'ancho', 'mascara', 'lados', 'sienes'], () => {
      const viejas = m.gafas; m.gafas = null; if (viejas) animar('gafasSale', 260, (k) => { viejas.position.set(0, k * 3, k * 12); if (k >= 1) quitar(viejas); }); if (!d.gafas || d.gafas === 'no') return;
      const o = m.ajuste3?.oreja, g = m.gafas = Detalles.gafas(T, d, m.puntos, { x: o ? o.x[0] + .7 : 7.6, z: o ? (o.z[0] + o.z[1]) / 2 : 1.4 }, m.viva); g.visible = false; m.g.add(g); animar('gafas', 900, (k) => { g.visible = true; g.position.set(0, (1 - k) * 5, (1 - k) * 16); }, (t) => 1 - (1 - Math.max(0, t * 1.2 - .2)) ** 3);
    });
    await si('zapatos', ['zapato', 'colorZapato', 'acabado', 'suela', ...(['tacon', 'kitten', 'plano'].includes(d.zapato) ? ['piel'] : [])], async () => { await calzar(m, d); if (m.firma.forma) m.final = deformar(m, d); }); medias(m, d);
    await si('pose', ['pose'], () => posar(m, d));
    await si('pierna', ['pantalon', 'estilo'], () => {
      const meta = pierna(d), de = m.pierna, p0 = m.U.uPinza.value, p1 = d.pantalon === 'pinzas' ? 1 : 0; if (!de || QUIETO || d.pose !== 'natural' && d.pose) { m.pierna = meta; m.U.uPinza.value = p1; m.firma.forma = ''; return; }
      const poner = (k) => { m.U.uPinza.value = p0 + (p1 - p0) * k; }, F = (k) => { m.pierna = de.map((v, i) => v + (meta[i] - v) * k); poner(k); m.final = deformar(m, d); }, T1 = transitar(m, F); m.firma.forma = JSON.stringify([...Object.keys(CUERPOS.caballero), 'estilo', 'barriga'].map((c) => d[c])); m.pierna = meta; animar('pierna', 900, (k) => T1(k, poner));
    });
    await si('forma', [...Object.keys(CUERPOS.caballero), 'estilo', 'barriga'], () => { m.final = deformar(m, d); });
    await si('hilo', ['material', 'patron'], () => ponerTelas(m, d));
    const [ro, sh] = { lana: [.84, .24], lana150: [.62, .34], pano: [1, .6], jaspe: [.95, .26], crepe: [.9, .14], lino: [.94, .06], terciopelo: [.86, .8], algodon: [.93, .1] }[d.material] || [.9, .12];
    m.mat.traje.roughness = ro; m.mat.traje.sheen = sh; m.mat.traje.sheenColor.set(d.tela).lerp(new T.Color('#fff'), d.material === 'terciopelo' ? .12 : .2);
    Object.assign(m.mat.solapa, { roughness: ro, sheen: sh }); m.mat.solapa.sheenColor.copy(m.mat.traje.sheenColor);
    m.mat.corbata.sheenColor.set(d.colorCorbata);
    if (!grupo && tibio) { ren.compile(m.g, cam, esc); await alDia(); await ren.compileAsync(m.g, cam, esc).catch(() => {}); if (ult.d !== d) { m.firma.piezas = ''; } }
    if (grupo !== m.g) { if (grupo) esc.remove(grupo); for (const k in sueltas) { soltarPrenda(sueltas[k]); delete sueltas[k]; } grupo = m.g; for (const k in cuerpos) if (k !== clave) soltar(k); esc.add(grupo); const h = m.geo.h; VIDA.uCue.value.set(h.Neck[1] + 1.5, h.Head[1] + 5, h.Neck[2]); animar('giro', 1800, (k) => { giro = (k - 1) * 2.4; }, (t) => 1 - (1 - t) ** 4); }
    { const b = vista === 'pies' ? 3.2 : .9, a = VIDA.uBasta.value; if (m.basta !== b) { m.basta = b; animar('basta', 900, (k) => { VIDA.uBasta.value = a + (b - a) * k; }); } } // al mirar los zapatos, el pantalón se recoge
    ult.alto = m.final; encuadrar(vista); dibujar(); girarBucle();
    const meta = d.saco === 'cerrado' ? 0 : 1, desde = m.sin || 0, venia = m.sacoAntes; m.sacoAntes = d.saco;
    const sin = !!meta; await si('piezas', ['camisa', 'tf', 'fb', 'botones', 'solapa', 'raso', 'tela', 'colorChaleco', 'chaleco', 'chBolsillo', 'chBajo', 'pieza', 'saco', 'cuello', 'colorCorbata', 'anchoCorbata', 'pisa', 'flor', 'panuelo', 'hiloBoton'], () => ponerFrente(m, d, m.bot[sin ? 1 : 0], sin));
    if (m.meta !== meta) { m.meteFin?.(); m.meta = meta; if ((venia === 'abierto' || d.saco === 'abierto') && !QUIETO && grupo === m.g) m.sinPend = meta; /* con el saco abierto el cuerpo cambia escondido bajo la prenda suelta (ver separar) */ else if (!meta && desde > .5 && (venia === 'sin' || venia === 'camisa') && !QUIETO && grupo === m.g && (d.pose || 'natural') === 'natural' && !anims.pose) { ponerseSaco(m, d); } else { const poner = (k) => { m.sin = desde + (meta - desde) * k; m.U.uSin.value = m.sin; }, forma = (k) => { poner(k); deformar(m, ult.d.cuerpo === m.tipo ? ult.d : d); }, T1 = QUIETO ? forma : transitar(m, forma); animar('saco', 1600, (k) => T1(k, poner)); } }
    ult.m = m; await separar(m, d); clearTimeout(ocio); if (!sueltas.saco && (d.pose || 'natural') === 'natural') ocio = setTimeout(adelantar, 2500); else ocio = setTimeout(adelantarNoche, 1500);
  }
  let ocio = 0; const ocupado = () => Object.keys(anims).length > 0 || tomado;
  const adelantar = async () => { const m = ult?.m; if (!m || (ult.d.pose || 'natural') !== 'natural') return; if (trazo || document.hidden || ocupado() || !await separar(m, ult.d, true).catch(() => true)) ocio = setTimeout(adelantar, 1500); else adelantarNoche(); };
  // si la versión de noche (o de día) sale de la misma foto, se deja lista
  const adelantarNoche = () => { if (trazo || document.hidden || ocupado()) { ocio = setTimeout(adelantarNoche, 1500); return; } alistarReflejo(); const d = ult.d, id = lugarDe(d), n = d.hora !== 'noche'; if (!LUGAR[id]) return;
    // en el celular solo se baja otra foto si la persona ya abrió «Lugar y hora»; si la noche sale de la misma foto, no gasta datos
    const gratis = LUGAR[id].f === NOCHE[id].f, pide = !!document.querySelector('[data-mas=lugar][open]'); if (gratis || pide || !(navigator.connection?.saveData || matchMedia('(pointer:coarse)').matches)) traer(id, n); };

  function relevoCuerpo(m) {
    const viejo = m.tC; [m.tC, m.tV] = [m.tV, m.tC]; m.U.uPrev.value = m.tV;
    for (const o of [...Object.values(m.mat), ...Object.values(sueltas).map((P) => P.M.mat)]) for (const k of ['map', 'emissiveMap']) if (o[k] === viejo) o[k] = m.tC;
  }
  // lo pintado pasa a ser lo anterior y se pinta en el otro lienzo: así no hay que copiar ni volver a subir nada
  function relevo(m, i) { const f = m.f[i]; [f.tc, f.tv, f.tr, f.trv, f.id, f.idv, f.bot, f.botv] = [f.tv, f.tc, f.trv, f.tr, f.idv, f.id, f.botv, f.bot]; m.U['uF' + i].value = f.tc; m.U['uR' + i].value = f.tr; m.U['uV' + i].value = f.tv; if (!i && sueltas.saco) { sueltas.saco.M.U.uFr.value = f.tc; sueltas.saco.M.U.uRe.value = f.tr; } }
  // lo de abajo del saco (chaleco o camisa) queda guardado: volver a verlo no obliga a pintarlo otra vez
  const marca = (m, d, modo) => m.firma.cuerpo + modo + (modo === 'camisa' ? d.colorZapato : '');
  async function atras(m, d, modo, vale = () => true) { const f = m.f[1], id = marca(m, d, modo); if (f.idv === id) return true; const q = await frente(m, d, modo); if (!vale()) return false; f.botv = q.bot; f.idv = id; llenar(f.tv, q.c); llenar(f.trv, q.r); ren.initTexture(f.tv); await respiro(); ren.initTexture(f.trv); return true; }

  // --- el traje por capas: el saco y el chaleco salen del cuerpo como prendas sueltas, se abren y muestran el forro ---
  const sueltas = {}, forros = {}, soltarPrenda = (P) => { esc.remove(P.g); P.piezas.forEach(quitar); P.o.geometry.dispose(); P.M.mat.dispose(); P.M.som.dispose(); for (const k in P.tx) P.tx[k].dispose(); };
  const DONDE = { abierto: { saco: [0, 0, 0, .62], persona: [0, 0, 0] }, interior: { saco: [0, 0, 0, 2], persona: [-82, 0, -95] }, capas: { saco: [41, 24, 0, 1.15], chaleco: [41, -52, 4, .5], persona: [-40, 0, 0] } };
  async function separar(m, d, previo) { // previo: las arma escondidas en un rato libre, para que salgan sin espera
    const D = DONDE[d.saco], hay = !!D, va = previo ? { saco: 1, chaleco: d.pieza === '3' } : { saco: hay, chaleco: d.saco === 'capas' && d.pieza === '3' };
    const deNuevo = ['tf', 'fb', 'estilo', 'barriga', ...Object.keys(CUERPOS.caballero), 'botones', 'solapa', 'raso', 'tela', 'colorChaleco', 'chaleco', 'chBolsillo', 'chBajo', 'pieza', 'colorPantalon', 'bolsillo', 'flor', 'panuelo', 'hiloBoton', 'camisa', 'cuello', 'colorCorbata', 'patron', 'puntada', 'ojal', 'boletero'], dentro = ['forro', 'forroDib', 'vivo', 'bolsIn', 'cierreIn', 'ini', 'iniLugar', 'iniLetra', 'iniHilo', 'frase', 'tela'], detras = ['forro', 'forroDib', 'forroTipo', 'vivo', 'etiqueta', 'nombre', 'tela', 'empresa'], f = (L) => JSON.stringify(L.map((c) => d[c]));
    if (hay) { for (let i = 0; anims.pose && i < 40; i++) await new Promise((r) => setTimeout(r, 50)); if (ult.d !== d) return; } if (hay || previo) await Detalles.listas();
    for (const k of ['saco', 'chaleco']) {
      if (!va[k]) continue; if (previo) { await new Promise((r) => setTimeout(r, 120)); if (ocupado() || ult.d !== d || grupo !== m.g) return false; } const ch = k === 'chaleco'; let P = sueltas[k]; const F1 = f(deNuevo), F2 = f(dentro), F3 = f(detras);
      if (!P) { // se arma la primera vez que se pide
        const Q = Prendas3D, cL = (w, h, s) => { const t = new T.CanvasTexture(Q.lienzo(w, h)); if (s) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }, A = Q.AN * Q.E, B = Q.AL * Q.E, tx = { corte: new T.CanvasTexture(Frente3D.corte(d, m.tipo, ch)), ...(ch ? { frente: plana(Frente3D.W, Frente3D.H, 1), relieve: plana(Frente3D.W / 2, Frente3D.H / 2) } : {}) };
        P = sueltas[k] = { g: new T.Group(), piezas: [], tx, M: (forros.dentro ||= cL(A, B, 1), forros.espalda ||= cL(A, B, 1), Q.material(T, m, ch, { ...tx, ...forros })), bis: [14, 2], o: null, nueva: 1, alto: 0 }; esc.add(P.g); P.g.visible = false;
      }
      if (P.f1 !== F1) {
        P.f1 = F1; const j = m.mallas.find((o) => o.material === m.mat.traje).geometry, liso = (d.bolsillo || 'tapa') !== 'tapa'; deformar(m, d, ch ? 1 : 0); P.pos = m.posCuerpo.slice(); const G = Prendas3D.geometria(T, m, P.pos, j.attributes.normal.array, j.attributes.frente.array, liso ? j.attributes.sinTapa.array : null); if (!ch) { deformar(m, d, 1); P.R = Prendas3D.contorno(m.posCuerpo, m.geo.cuerpo.b); } deformar(m, d);
        let x = 0; const ce = m.geo.cuerpo; for (let i = 0; i < ce.b.length; i++) if (ce.b[i] < .05 && ce.p[i * 3 + 1] > 96 && ce.p[i * 3 + 1] < 130) x = Math.max(x, P.pos[i * 3]); P.bis = [x * .86, 1]; P.M.U.uBis.value.set(...P.bis); if (!ch) Prendas3D.vestir(T, G, P.R, P.bis);
        if (P.o) { P.o.geometry.dispose(); P.o.geometry = G; } else { P.o = new T.Mesh(G, P.M.mat); P.o.customDepthMaterial = P.M.som; P.o.castShadow = P.o.receiveShadow = true; P.o.frustumCulled = false; P.g.add(P.o); } P.g.scale.copy(m.g.scale);
        Frente3D.corte(d, m.tipo, ch, P.tx.corte.image); P.tx.corte.needsUpdate = true; let bot = m.bot[0]; if (ch) { const q = await frente(m, d, 'chaleco'); bot = q.bot; llenar(P.tx.frente, q.c); llenar(P.tx.relieve, q.r); if (previo && ult.d !== d) { P.f1 = ''; return false; } } ponerFrente(m, d, bot, ch, P);
      }
      P.M.U.uForro.value.set(ch && d.forroCh && d.forroCh !== 'forro' ? d.forroCh : d.forro); const de = forros.f2 !== F2, es = forros.f3 !== F3; if (de || es) { forros.f2 = F2; forros.f3 = F3; Prendas3D.pintarDentro(d, d.empresa, [de && forros.dentro.image, es && forros.espalda.image]); if (de) forros.dentro.needsUpdate = true; if (es) forros.espalda.needsUpdate = true; }
      Object.assign(P.M.mat, { roughness: m.mat.traje.roughness, sheen: m.mat.traje.sheen, polygonOffset: !ch, polygonOffsetFactor: -4, polygonOffsetUnits: -40 }); // el saco suelto, puesto y cerrado, coincide con el del cuerpo: va siempre por encima P.M.mat.sheenColor.copy(m.mat.traje.sheenColor);
    }
    if (previo) { if (d.pieza === '3' && m.f[1].id && !anims.tela) { const modo = m.debajo; await atras(m, d, modo === 'camisa' ? 'chaleco' : 'camisa', () => ult.d === d && m.debajo === modo && !ocupado()); }
      for (const k in sueltas) for (const q of [...Object.values(sueltas[k].tx), ...(k === 'saco' ? [forros.dentro, forros.espalda] : [])]) { await new Promise((r) => setTimeout(r, 60)); ren.initTexture(q); } await ren.compileAsync(esc, cam);
      // la sombra de cada prenda lleva su propio sombreador: si no se prepara aquí, la primera apertura se detiene
      const antes = ren.getRenderTarget(); ren.setRenderTarget(luz3.shadow.map); const L = Object.values(sueltas).map((P) => { P.M.som.map = P.M.mat.map; return ren.compileAsync(new T.Mesh(P.o.geometry, P.M.som), cam, esc); }); ren.setRenderTarget(antes); await Promise.all(L).catch(() => {}); return true; }
    const sinYa = () => { if (m.sinPend === undefined) return; const v = m.sinPend; m.sinPend = undefined; m.sin = v; m.U.uSin.value = v; deformar(m, ult.d.cuerpo === m.tipo ? ult.d : d); };
    const clave = hay ? d.saco + d.pieza : ''; if (m.capas === clave) { sinYa(); dibujar(); return; } m.capas = clave; ult.capas = hay;
    // cada prenda sale de donde está puesta hacia su lugar; al volver hace el camino contrario y se guarda
    const solo = d.saco === 'capas' && d.pieza !== '3', de = {}, a = {}; for (const k in sueltas) { const P = sueltas[k], q = D?.[k]; de[k] = P.nueva || !P.g.visible ? [m.g.position.x, 0, m.g.position.z, 0] : [P.g.position.x, P.alto, P.g.position.z, P.M.U.uAbre.value]; a[k] = va[k] ? (solo ? [q[0], 0, q[2], q[3]] : q) : [0, 0, 0, 0]; if (va[k]) P.g.visible = true; P.nueva = 0; }
    const ab1 = d.saco === 'abierto' ? 1 : 0, cerca = ab1 || !hay && sueltas.saco?.M.U.uPuesto.value > .5, pu0 = sueltas.saco?.M.U.uPuesto.value || 0; if (!cerca) m.U.uTapa.value = 0; else m.U.uTapa.value = 1;
    const p0 = [m.g.position.x, m.g.position.z], p1 = hay ? [D.persona[0], D.persona[2]] : [0, 0];
    const suave = d.saco === 'abierto' || (!hay && cerca); // abrir o cerrar puesto: solo se mueven los delanteros
    animar('capas', suave ? 1250 : hay ? 1700 : 1000, (k) => {
      if (!suave && m.sinPend !== undefined && (ab1 ? k > 0 : k >= 1)) sinYa();
      const e = (x) => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); m.g.position.x = p0[0] + (p1[0] - p0[0]) * e(k * 1.25); m.g.position.z = p0[1] + (p1[1] - p0[1]) * e(k * 1.25); mancha3.position.x = m.g.position.x; mancha3.position.z = m.g.position.z;
      for (const i in a) { const P = sueltas[i]; if (!P) continue; const t = i === 'chaleco' ? e(k * 1.4 - .4) : e(k * 1.3), ab = suave ? e(k * 1.08) : hay ? e(k * 2 - 1) : e(k * 1.6), A = de[i], B = a[i]; P.g.position.x = A[0] + (B[0] - A[0]) * t; P.alto = A[1] + (B[1] - A[1]) * t; P.g.position.y = P.alto; P.g.position.z = A[2] + (B[2] - A[2]) * t + Math.sin(Math.PI * t) * (cerca && i === 'saco' ? 0 : 26); if (i === 'saco' && !(cerca && !ab1)) P.M.U.uPuesto.value = ab1 ? 1 : pu0 * (1 - e(k * 2)); P.M.U.uAbre.value = A[3] + (B[3] - A[3]) * ab; if (P.o) P.o.visible = true; if (suave && i === 'saco') { // casi cerrado se ve el saco del cuerpo; el suelto sale cuando los delanteros ya se separan
        const u = ab1 ? .2 + .42 * ab : .62 - .42 * ab, ve = ab1 ? k >= .24 : k < 1; P.M.U.uAbre.value = u; P.o.visible = ve; m.U.uTapa.value = ve ? 1 : 0; m.sinPend = undefined; const q = ve ? 1 : 0; /* al desabotonar los delanteros se sueltan un poco de golpe; al cerrar se abotonan al final */ if (m.sin !== q) { m.sin = q; m.U.uSin.value = q; deformar(m, ult.d.cuerpo === m.tipo ? ult.d : d); } }
        colocar(m, P); if (k >= 1 && !va[i]) { P.g.visible = false; if (i === 'saco') { P.M.U.uPuesto.value = 0; if (cerca && !ab1) m.U.uTapa.value = 0; } } }
    }, (t) => t);
  }

  // bajo la barba la piel se oscurece, para que no se vea café entre pelo y pelo
  function sombrearBarba(m, lados) {
    const o = m.craneo3; if (!o) return; const a = o.geometry.attributes.color, P = o.geometry.attributes.position.array, b = o.userData.color0 ||= a.array.slice(), G = new Map(), k = (x, y, z) => Math.round(x / .6) + ',' + Math.round(y / .6) + ',' + Math.round(z / .6); a.array.set(b);
    for (const { p, f } of lados || []) G.set(k(...p), Math.max(G.get(k(...p)) || 0, f));
    if (G.size) for (let i = 0; i < P.length; i += 3) { let s = 0, n = 0; for (const dx of [-.6, 0, .6]) for (const dy of [-.6, 0, .6]) for (const dz of [-.6, 0, .6]) { const v = G.get(k(P[i] + dx, P[i + 1] + dy, P[i + 2] + dz)); if (v) { s += v; n++; } } if (n) { const t = 1 - .86 * Math.min(1, n / 6) * Math.min(1, s / n * 1.3); for (let q = 0; q < 3; q++) a.array[i + q] *= t; } }
    a.needsUpdate = true;
  }

  // Lee en las fotos dónde nace el pelo al frente y qué tan rapados van los lados, por altura.
  async function leerPelo(m, d, G) {
    if (d.peinado !== 'foto') return null; const v = new T.Vector3(), uv = (M, p) => { v.set(...p).applyMatrix4(M); return [v.x, v.y]; }, fr = Rostro.lectorPelo(await imagen(d.foto), await imagen(d.mascara)), K = m.K, res = {};
    if (fr) res.orillaFoto = (p) => { if (p[2] < K.c[2] + 3.5 || Math.abs(Math.atan2(p[0], p[2] - K.c[2])) > .9) return true; const q = fr(...uv(G.pro[0], p)); return !q || q.pelo > .45; };
    if (fr) { // cuánto sobresale el pelo del cráneo, arriba y a los lados
      const llega = (pt) => { let m = -4; for (let h = -4; h <= 6; h += .1) { const q = fr(...uv(G.pro[0], pt(h))); if (q && q.pelo > .5) m = h; } return m; }, arriba = [-3, -1.5, 0, 1.5, 3].map((x) => llega((h) => [x, K.c[1] + K.r[1] * Math.sqrt(1 - (x / K.r[0]) ** 2) + h, K.c[2]])).sort((a, b) => a - b);
      res.sobra = arriba[3];
    }
    if (d.sienes === 'rapado') { const a = G.oreja.y[1], b = K.y10; res.lados = (y) => .1 + .9 * suave(a + .5, b + 1.2, y); return res; } if (d.sienes === 'lleno') return res;
    const y0 = G.oreja.y[1] - 3, al = K.y10 + 3 - y0, S = new Float64Array(12), W = new Float64Array(12), n = new T.Vector3();
    for (let i = 1; i < G.orden.length; i++) { const f = Rostro.lectorPelo(await imagen(G.orden[i].foto), await imagen(G.orden[i].mascara)); if (!f?.mide) continue; const D = G.dir[i], P = G.P; for (let j = 0; j < P.length; j += 3) { if (G.zona[j / 3]) continue; const p = [P[j], P[j + 1], P[j + 2]], b = (p[1] - y0) / al * 11; if (b < 0 || b > 11 || Math.abs(Math.atan2(p[0], p[2] - K.c[2])) < .95) continue; n.set(p[0] / K.r[0] ** 2, (p[1] - K.c[1]) / K.r[1] ** 2, (p[2] - K.c[2]) / K.r[2] ** 2).normalize(); if (n.x * D[0] + n.y * D[1] + n.z * D[2] < .25) continue; const q = f(...uv(G.pro[i], p)); if (!q || q.pelo < .75) continue; const k = Math.round(b); S[k] += q.oscuro; W[k]++; } }
    const T0 = []; for (let i = 0; i < 12; i++) if (W[i] > 3) T0.push([i, S[i] / W[i]]); if (T0.length < 3) return res; for (let i = 1; i < T0.length; i++) T0[i][1] = Math.max(T0[i][1], T0[i - 1][1]); // hacia arriba nunca hay menos pelo
    res.medido = T0; res.lados = (y) => { const b = (y - y0) / al * 11; if (b <= T0[0][0]) return T0[0][1] * Math.max(.5, 1 - (T0[0][0] - b) * .15); for (let i = 1; i < T0.length; i++) if (b <= T0[i][0]) { const [a, p] = T0[i - 1], [c, q] = T0[i]; return p + (q - p) * (b - a) / (c - a); } return Math.max(T0[T0.length - 1][1], suave(T0[T0.length - 1][0], T0[T0.length - 1][0] + 2, b)); }; return res;
  }
  // centro y radio del cuello del cuerpo, justo sobre la camisa
  // Qué tan adentro queda el cuello de la camisa en cada ángulo (0 = frente, 1 = nuca) y hasta qué altura llega.
  function medirCamisa(m) {
    const o = m.mallas.find((x) => x.material === m.mat.camisa), p = o.userData.orig, cz = m.geo.h.Neck[2], n = 13, R = new Array(n).fill(99), Y = new Array(n).fill(0);
    for (const i of new Set(o.geometry.index.array)) { const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2] - cz, r = Math.hypot(x, z); if (y < 150 || r > 10 || Math.abs(x) > 9) continue; const a = Math.round(Math.abs(Math.atan2(x, z)) / Math.PI * (n - 1)); R[a] = Math.min(R[a], r); Y[a] = Math.max(Y[a], y); }
    for (let v = 0; v < n; v++) if (R[v] > 90) { let k = 1; while (R[v - k] > 90 || R[v - k] === undefined) { if (R[v + k] < 90) break; k++; } const s = R[v - k] < 90 ? v - k : v + k; R[v] = R[s]; Y[v] = Y[s]; }
    const en = (L) => { const q = L.map((v, i) => ((L[i - 1] ?? L[i + 1]) + v * 2 + (L[i + 1] ?? L[i - 1])) / 4); return (a) => { const t = Math.max(0, Math.min(n - 1.001, Math.abs(a) / Math.PI * (n - 1))), i = t | 0; return q[i] + (q[i + 1] - q[i]) * (t - i); }; };
    return { r: en(R), y: en(Y), cz };
  }
  // La cabeza de la foto trae un cuello muy delgado: se ensancha hasta llenar el de la camisa, sin tocar mandíbula ni nuca.
  function llenarCuello(m, G) {
    const c = m.cuelloC ||= medirCamisa(m), P = G.P, cue = G.cue = new Float32Array(P.length / 3); // cue: lo que es cuello no recibe la foto de la cara
    for (let i = 0; i < P.length; i += 3) {
      const x = P[i], z = P[i + 2] - c.cz, r = Math.hypot(x, z), a = Math.atan2(x, z), t = c.y(a), y = P[i + 1]; if (y > t + 7 || r < .5) continue;
      const meta = c.r(a) - .42, w = 1 - suave(t + .3, t + 6.5, y); if (r < meta && w > 0) { const k = (r + (meta - r) * w * .9) / r; P[i] = x * k; P[i + 2] = c.cz + z * k; cue[i / 3] = suave(.15, .9, (meta - r) * w); }
      if (y < 151.5) P[i + 1] = 151.5 - (151.5 - y) * 2.2;
    }
  }
  function medirCuello(m) { const b = m.mallas.find((x) => x.material === m.mat.cabeza).userData.orig, y = m.geo.h.Neck[1] + 5; let r = 0, z0 = 1e9; for (let i = 0; i < b.length; i += 3) if (Math.abs(b[i + 1] - y) < 1.3 && b[i + 2] < 4) { r = Math.max(r, Math.abs(b[i])); z0 = Math.min(z0, b[i + 2]); } r = Math.min(r, 6.3); return { y: y - 3, r, rz: 6.5, z: z0 + 6.5 }; }
  // Puntos de la mandíbula, fuera de lo que muestra la foto, con la densidad de barba que la foto tiene justo al lado.
  function orillaBarba(m, pelo) {
    const N = m.texCabeza.width, D = m.texCabeza.getContext('2d').getImageData(0, 0, N, N).data, P = m.puntos, U = m.U.uPro.value, v = new T.Vector3(), sal = [], o = m.mallas.find((x) => x.material === m.mat.cabeza), b = m.craneo3 ? m.craneo3.geometry.attributes.position.array : o.userData.base, I = m.craneo3 ? m.craneo3.geometry.index.array : o.geometry.index.array, uv = (p) => { v.set(...p).applyMatrix4(U); return [v.x * N, (1 - v.y) * N]; };
    const [cx, cy] = uv(P[2]), piel = [50, 280].map((i) => { const [x, y] = uv(P[i]), j = ((y | 0) * N + (x | 0)) * 4; return D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11; }), L = (piel[0] + piel[1]) / 2, y0 = P[152][1], zo = P[234][2]; let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < I.length; i += 3) {
      const V = [0, 1, 2].map((k) => [b[I[i + k] * 3], b[I[i + k] * 3 + 1], b[I[i + k] * 3 + 2]]), z = (V[0][2] + V[1][2] + V[2][2]) / 3, y = (V[0][1] + V[1][1] + V[2][1]) / 3; if (z < zo - 2.4 || y > P[234][1] - 1 || y < y0 - 3.2) continue;
      const a = V[1].map((q, k) => q - V[0][k]), c = V[2].map((q, k) => q - V[0][k]), area = Math.hypot(a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]) / 2;
      for (let n = area * 70 + r(); n > 1; n--) {
        let g = r(), h = r(); if (g + h > 1) { g = 1 - g; h = 1 - h; } const p = V[0].map((q, k) => q + a[k] * g + c[k] * h), [X, Y] = uv(p); let d = 0, col = null;
        const lado = Math.abs(p[0]) / Math.abs(P[234][0]); if (lado < .55 && p[1] > y0 + .9) continue;
        for (const e of [.94, .88, .82, .76]) { const j = (Math.round(cy + (Y - cy) * e) * N + Math.round(cx + (X - cx) * e)) * 4, l = D[j] * .3 + D[j + 1] * .59 + D[j + 2] * .11, f = D[j + 3] > 200 ? 1 - suave(.4, .72, l / L) : 0; if (f > d) { d = f; col = [D[j], D[j + 1], D[j + 2]]; } }
        const alto = suave(P[61][1] + .2, P[61][1] - 2.6, p[1]) * (1 - suave(.34, .5, lado) * suave(y0 + .2, y0 + 1.6, p[1])), f = d * d * alto * (.25 + .6 * alto) * suave(y0 - 2 - 1.2 * (1 - Math.min(1, lado)), y0 - .6, p[1]) * suave(zo - 2.4, zo + .5, p[2]); if (f < .06) continue; const q = new T.Color(`rgb(${col})`).lerp(pelo, .65); sal.push({ p, f, c: [q.r, q.g, q.b] });
      }
    }
    return sal;
  }

  let cola = Promise.resolve();
  return {
    // pinta el diseño; devuelve una promesa que falla si el equipo no puede mostrar 3D
    pintar(el, d, vista) {
      if (!['sin', 'camisa', 'abierto', 'interior', 'capas'].includes(d.saco) || (d.saco === 'sin' && d.pieza !== '3')) d = { ...d, saco: 'cerrado' }; if (['abierto', 'interior', 'capas'].includes(d.saco)) d = { ...d, pose: 'natural' }; ult = { ...(ult || {}), d, vista }; listo ||= iniciar(el);
      return cola = cola.catch(() => {}).then(() => listo).then(() => ult.d === d ? aplicar(d, vista) : 0);
    },
    set quieto(v) { QUIETO = v; if (listo && !v) listo.then(girarBucle); if (v) { VIDA.uCab.value?.set(0, 0, 0); VIDA.uResp.value = VIDA.uBra.value = VIDA.uPar.value = 0; } },
    // boceto a lápiz y acuarela: al entrar se va dibujando solo
    // se llama al pasar el mouse por un fondo: cuando lo elijan ya estará armado
    preparar(d) { const id = lugarDe(d), n = d.hora === 'noche'; if (listo && LUGAR[id]) listo.then(() => traer(id, n)); },
    get trazo() { return trazo; }, set trazo(v) { if (v === trazo) return; trazo = v; if (v) { Boceto3D.paso = 0; if (listo) listo.then(() => animar('trazo', 1500, (k) => { Boceto3D.paso = k; })); else Boceto3D.paso = 1; } else { clearTimeout(espera); delete anims.trazo; if (ren) { dibujar(); girarBucle(); } } },
    get pasarela() { return pasarela; }, set pasarela(v) { pasarela = v; if (!v && vueltas) { const a = vueltas % 6.2832, b = a > 3.14 ? 6.2832 : 0; animar('para', 900, (k) => { vueltas = k < 1 ? a + (b - a) * k : 0; }); } girarBucle(); },
    cine,
    // reacción: la persona mira un momento hacia la parte que se cambió
    reaccion(zona) { if (QUIETO) return; const y = { torso: .17, pies: .3, mano: .22, todo: .1 }[zona]; if (y === undefined) return; reac.t = performance.now() + 250; reac.y = y; reac.x = (Math.random() < .5 ? -1 : 1) * .07; hasta = Math.max(hasta, reac.t + 1800); girarBucle(); },
    // un gesto corto: cambia de pose y vuelve a la natural
    gesto(id, ms) { if (QUIETO || !ult || (ult.d.pose || 'natural') !== 'natural') return; clearTimeout(this.vuelve); cola.then(() => { const m = ult.d.cuerpo && Object.values(cuerpos)[0]; m?.then((m) => { if (m.g !== grupo) return; posar(m, { ...ult.d, pose: id }); this.vuelve = setTimeout(() => { if (m.g === grupo && (ult.d.pose || 'natural') === 'natural') posar(m, ult.d); }, ms); }); }); },
    vuelta() { if (!QUIETO && grupo) animar('giro', 1700, (k) => { giro = k < 1 ? k * Math.PI * 2 : 0; }); },
    girar(a) { if (!ctr) return; const q = cam.position.clone().sub(ctr.target).applyAxisAngle(new T.Vector3(0, 1, 0), a); cam.position.copy(ctr.target).add(q); ctr.update(); dibujar(); },
    frente() { if (ctr && ult) { puesta = ''; const v = ult.vista; delete anims.camara; const p = cam.position.clone(), q = ctr.target.clone(), s = new T.Spherical().setFromVector3(p.sub(q)); const a = Math.atan2(Math.sin(s.theta), Math.cos(s.theta)); animar('camara', 700, (k) => { cam.position.setFromSphericalCoords(s.radius, s.phi + (1.54 - s.phi) * k, a * (1 - k)).add(ctr.target); ctr.update(); }); } },
    espalda() { if (ctr && ult) { puesta = ''; delete anims.camara; const s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctr.target)), a = Math.atan2(Math.sin(s.theta), Math.cos(s.theta)), b = a < 0 ? -Math.PI : Math.PI; animar('camara', 1100, (k) => { cam.position.setFromSphericalCoords(s.radius, s.phi + (1.5 - s.phi) * k, a + (b - a) * k).add(ctr.target); ctr.update(); }); } },
    // para manejar la vista con el teclado: acerca (menos de 1) o aleja (más de 1), y sube o baja la cámara
    acercar(f) { if (!ctr) return; const q = cam.position.clone().sub(ctr.target), l = Math.max(ctr.minDistance, Math.min(ctr.maxDistance, q.length() * f)); cam.position.copy(ctr.target).add(q.setLength(l)); ctr.update(); dibujar(); },
    inclinar(a) { if (!ctr) return; const s = new T.Spherical().setFromVector3(cam.position.clone().sub(ctr.target)); s.phi = Math.max(ctr.minPolarAngle, Math.min(ctr.maxPolarAngle, s.phi + a)); cam.position.setFromSpherical(s).add(ctr.target); ctr.update(); dibujar(); },
    // puntos del cuerpo en la pantalla, y al revés: qué altura y lado del cuerpo hay debajo de un toque
    set alPintar(f) { alPintar = f; },
    enPantalla(L) {
      if (!cam || !ult?.alto || giro || vueltas || anims.giro) return null; cam.updateMatrixWorld(); const w = caja.clientWidth, h = caja.clientHeight, v = new T.Vector3(), q = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) * w / 2, (1 - v.y) * h / 2]; };
      const c = cam.position.clone().sub(ctr.target).normalize(); return { w, h, p: L.map((p) => q(p[0], p[1] * ult.alto, p[2])), cx: q(0, ctr.target.y, 0)[0], frente: c.z, zoom: ult.vista !== 'todo' };
    },
    cuerpoEn(u, v) {
      if (!cam || !ult?.alto) return null; cam.updateMatrixWorld(); const o = cam.position, r = new T.Vector3(u * 2 - 1, 1 - v * 2, .5).unproject(cam).sub(o).normalize(), n = new T.Vector3(o.x, 0, o.z).normalize(), t = (9 - o.dot(n)) / r.dot(n); if (!(t > 0)) return null; const p = o.clone().addScaledVector(r, t); const l = p.x * n.z - p.z * n.x, alto = p.y / ult.alto; return [n.z > .6 && alto > .45 ? (l + 11 * n.x) / n.z : l, alto, n.z > .6];
    },
    // fotos de los lados que no cuadraron con la de frente y no se usaron
    get descartadas() { return malas; },
    get interno() { return { VIDA, cielo, LUGAR, NOCHE, T, ren, esc, cam, ctr, grupo, cuerpos, anims, dibujar, sueltas }; }
  };
})();
