// DETALLES ÚNICOS: lo que hace que el traje sea de una sola persona. Iniciales bordadas, frase en el forro, bolsillos, ojal, costuras, ruedo y gafas.
const Detalles = (() => {
  const HILO = [['#c3a25a', 'Dorado'], ['#a9b0ba', 'Plata'], ['#ffffff', 'Blanco'], ['#1f2d4d', 'Azul marino'], ['#7d1f35', 'Vino'], ['#2c4436', 'Verde botella'], ['#17171a', 'Negro']], IGUAL = [['igual', 'Igual al traje'], ...HILO];
  Object.assign(CAT, {
    iniLugar: [['puno', 'Puño de la camisa', 'Se ve al estirar la mano'], ['forro', 'Por dentro del saco', 'Solo lo sabe él'], ['ambos', 'En los dos', '']],
    iniLetra: [['cursiva', 'Cursiva'], ['clasica', 'Clásica'], ['bloque', 'Recta']], iniHilo: HILO,
    bolsillo: [['tapa', 'Con tapa', 'El de siempre'], ['ribete', 'Sin tapa', 'Más formal'], ['parche', 'De parche', 'Más relajado'], ['inclinado', 'Inclinados', 'Estilo inglés']],
    boletero: [['no', 'Sin boletero'], ['si', 'Con boletero', 'Bolsillo pequeño arriba del derecho']],
    ojal: IGUAL, puntada: [['igual', 'Que no se note'], ...HILO], hiloBoton: [['igual', 'Igual al botón'], ...HILO],
    abertura: [['2', 'Dos aberturas', 'Cómodo al sentarse'], ['1', 'Una al centro', 'La más clásica'], ['0', 'Sin abertura', 'Limpia, para esmoquin']],
    ruedo: [['recto', 'Recto', 'Alarga la pierna'], ['vuelta', 'Con vuelta', 'Dobladillo de 4 cm a la vista']],
    hombro: [['estructurado', 'Estructurado', 'Hombrera delgada, el más formal'], ['natural', 'Natural', 'Sin hombrera, cae suave'], ['napolitano', 'Napolitano', 'Manga fruncida en el hombro, relajado']],
    largo: [['clasico', 'Clásico', 'Cubre todo el trasero'], ['corto', 'Corto', 'Más moderno, alarga la pierna'], ['largo', 'Largo', 'Para personas muy altas']],
    mangaBot: [['4a', 'Cuatro que se abren', 'Ojales de verdad, de sastrería'], ['4', 'Cuatro cosidos', 'Los de siempre'], ['3', 'Tres cosidos', ''], ['0', 'Sin botones', 'Limpio, para esmoquin']],
    pretina: [['presillas', 'Con presillas', 'Para usar correa'], ['ajuste', 'Ajustadores a los lados', 'Sin correa, más elegante'], ['tirantes', 'Botones para tirantes', 'Por dentro de la pretina']],
    bolsTrasero: [['dos', 'Dos con botón'], ['uno', 'Uno con botón'], ['no', 'Sin bolsillos atrás', 'La caída más limpia']],
    cuelloCamisa: [['ingles', 'Inglés', 'Puntas cerradas, el clásico'], ['italiano', 'Italiano', 'Puntas abiertas, para nudo grande'], ['botones', 'Abotonado', 'Para ir sin corbata'], ['palomita', 'Palomita', 'Para el moño de gala']],
    puno: [['sencillo', 'Sencillo', 'Con botón'], ['frances', 'Francés', 'Doble, con mancuernas']],
    mancuernas: [['plata', 'Plateadas'], ['dorado', 'Doradas'], ['onix', 'Negras de ónix']],
    anchoCorbata: [['clasica', 'Clásica', '8 cm'], ['fina', 'Fina', '6 cm, moderna'], ['ancha', 'Ancha', '9 cm, para pecho grande']],
    nudo: [['medio', 'Medio Windsor', 'El más usado'], ['simple', 'Sencillo', 'Pequeño, para cuello inglés'], ['windsor', 'Windsor', 'Grande, para cuello italiano']],
    pisa: [['no', 'Sin pisacorbata'], ['#d4d7dc', 'Plateado'], ['#c9a45c', 'Dorado']],
    gafas: [['no', 'Sin gafas'], ['rect', 'Rectangulares'], ['redondas', 'Redondas'], ['cuadradas', 'Cuadradas'], ['aviador', 'Aviador']],
    colorGafas: [['#17171a', 'Negro'], ['#4b2a17', 'Carey'], ['#c9a45c', 'Dorado'], ['#b3b8bf', 'Plateado']], lente: [['claro', 'Transparente'], ['sol', 'De sol']]
  });
  const BASE = { chBolsillo: 'ribete', chBajo: 'punta', chEspalda: 'raso', colorEspCh: 'forro', chHebilla: 'si', forroCh: 'forro', ini: '', iniLugar: 'puno', iniLetra: 'cursiva', iniHilo: '#c3a25a', frase: '', bolsillo: 'tapa', boletero: 'no', ojal: 'igual', puntada: 'igual', hiloBoton: 'igual', abertura: '2', ruedo: 'recto', hombro: 'estructurado', largo: 'clasico', mangaBot: '4', pretina: 'presillas', bolsTrasero: 'dos', cuelloCamisa: 'ingles', puno: 'sencillo', mancuernas: 'plata', anchoCorbata: 'clasica', nudo: 'medio', pisa: 'no', gafas: 'no', colorGafas: '#17171a', lente: 'claro' };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), css = (c, k = 1, a = 1) => `rgba(${c.map((v) => Math.max(0, Math.min(255, Math.round(v * k)))).join()},${a})`;
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const LETRA = { cursiva: ['400 1px "Pinyon Script","Snell Roundhand","Segoe Script",cursive', 1.28], clasica: ['400 1px Marcellus,Didot,Georgia,serif', 1], bloque: ['600 1px Figtree,system-ui,sans-serif', .95] };
  const listas = () => Promise.all(Object.values(LETRA).map(([f]) => document.fonts.load(f.replace('1px', '40px'), 'AB').catch(() => {})));

  // Borda un texto: cada letra se llena de puntadas inclinadas, con su brillo y la sombra que hace el hilo sobre la tela.
  function bordar(x, texto, cx, cy, alto, hilo, letra, ancho = 1e9) {
    const [f, k] = LETRA[letra] || LETRA.cursiva, W = x.canvas.width, H = x.canvas.height, c = rgb(hilo); let t = alto * k; const pon = (y) => { y.font = f.replace('1px', t + 'px'); y.textAlign = 'center'; y.textBaseline = 'middle'; };
    pon(x); const w = x.measureText(texto).width; if (w > ancho) t *= ancho / w; const m = lienzo(W, H), y = m.getContext('2d'); pon(y); y.fillStyle = y.strokeStyle = '#000'; y.lineWidth = t * .022; y.lineJoin = 'round'; y.fillText(texto, cx, cy); y.strokeText(texto, cx, cy); y.globalCompositeOperation = 'source-in';
    const p = Math.max(2, t * .035), q = lienzo(W, H), z = q.getContext('2d'); z.fillStyle = css(c, .78); z.fillRect(0, 0, W, H); z.lineWidth = p * .62; z.lineCap = 'round';
    for (let i = -H; i < W + H; i += p) { const g = z.createLinearGradient(i, H, i + H * .5, 0); z.strokeStyle = css(c.map((v) => v + 26), 1 + .12 * Math.sin(i * 7.7)); z.beginPath(); z.moveTo(i, H); z.lineTo(i + H * .5, 0); z.stroke(); }
    y.drawImage(q, 0, 0); x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = t * .03; x.shadowOffsetX = t * .012; x.shadowOffsetY = t * .03; x.drawImage(m, 0, 0); x.restore();
    const b = lienzo(W, H), u = b.getContext('2d'); u.drawImage(m, 0, 0); u.globalCompositeOperation = 'source-in'; u.fillStyle = 'rgba(255,255,255,.38)'; u.fillRect(0, 0, W, H); u.globalCompositeOperation = 'destination-out'; u.drawImage(m, t * .02, t * .02); x.drawImage(b, 0, 0);
  }
  // paño de fondo, hilo por hilo
  function pano(x, hex, paso, brillo = 0) { const { width: W, height: H } = x.canvas, c = rgb(hex); x.fillStyle = hex; x.fillRect(0, 0, W, H); x.lineWidth = paso * .45; for (let i = 0; i < W; i += paso) { x.strokeStyle = `rgba(0,0,0,${.05 + .04 * Math.sin(i * 3.1)})`; x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (let i = 0; i < H; i += paso) { x.strokeStyle = `rgba(255,255,255,${.05 + .04 * Math.sin(i * 2.3)})`; x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
    if (brillo) { const g = x.createLinearGradient(0, 0, W, H * .8); for (const [a, b] of [[0, 0], [.22, brillo], [.38, 0], [.62, brillo * .6], [.8, 0]]) g.addColorStop(a, `rgba(255,255,255,${b})`); x.fillStyle = g; x.fillRect(0, 0, W, H); } }

  // acercamiento del puño, como quedaría con el botón y la manga del saco
  function puno(d) {
    const c = lienzo(640, 400), x = c.getContext('2d'), n = lienzo(640, 400), y = n.getContext('2d'); pano(y, d.camisa, 4); x.fillStyle = css(rgb(d.piel), .92); x.fillRect(0, 0, 640, 400);
    const g0 = x.createLinearGradient(0, 290, 0, 400); g0.addColorStop(0, 'rgba(0,0,0,.35)'); g0.addColorStop(.5, 'rgba(0,0,0,0)'); x.fillStyle = g0; x.fillRect(0, 280, 640, 120);
    x.save(); x.beginPath(); x.moveTo(-10, 130); x.lineTo(650, 130); x.lineTo(650, 296); x.quadraticCurveTo(320, 322, -10, 296); x.closePath(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 16; x.shadowOffsetY = 5; x.fillStyle = y.createPattern(n, 'repeat'); x.fill(); x.restore();
    x.setLineDash([7, 4]); x.strokeStyle = css(rgb(d.camisa), .72); x.lineWidth = 1.6; x.beginPath(); x.moveTo(-10, 282); x.quadraticCurveTo(320, 308, 650, 282); x.stroke(); x.setLineDash([]);
    const t = lienzo(640, 400), z = t.getContext('2d'); pano(z, d.tela, 5); x.save(); x.beginPath(); x.moveTo(-10, -10); x.lineTo(650, -10); x.lineTo(650, 118); x.quadraticCurveTo(320, 140, -10, 118); x.closePath(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 22; x.shadowOffsetY = 8; x.fillStyle = z.createPattern(t, 'repeat'); x.fill(); x.restore();
    const s = x.createLinearGradient(0, 0, 640, 0); s.addColorStop(0, 'rgba(0,0,0,.42)'); s.addColorStop(.28, 'rgba(0,0,0,0)'); s.addColorStop(.6, 'rgba(255,255,255,.05)'); s.addColorStop(1, 'rgba(0,0,0,.46)'); x.fillStyle = s; x.fillRect(0, 0, 640, 400);
    bordar(x, d.ini, 320, 222, 88, d.iniHilo, d.iniLetra, 480); return c;
  }
  const foto = (c, alt) => `<figure><img src="${c.toDataURL('image/jpeg', .9)}" alt="${alt}"><figcaption>${alt}</figcaption></figure>`;
  function muestra(d, empresa) { const r = []; if (d.ini && d.iniLugar !== 'forro') r.push(foto(puno(d), 'Puño de la camisa')); return r.join('') || `<p class="sub">${d.ini ? 'Van por dentro del saco. Se ven en el paso Interior.' : 'Escribe las iniciales y aquí verás el bordado.'}</p>`; }
  // letras solas sobre transparente, para bordarlas en el puño del modelo 3D
  function sello(d) { const c = lienzo(512, 256), x = c.getContext('2d'); if (d.ini && d.iniLugar !== 'forro') bordar(x, d.ini, 256, 118, 132, d.iniHilo, d.iniLetra, 470); return c; }

  // dibujos de las tarjetas
  const trazo = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"', svg = (t) => `<svg viewBox="0 0 120 84" aria-hidden="true">${t}</svg>`;
  const DIBUJO = {
    bolsillo: { tapa: `<g ${trazo}><path d="M28 30h64v22q-32 5-64 0z" fill="currentColor" fill-opacity=".12"/></g>`, ribete: `<g ${trazo}><path d="M28 38h64M28 45h64M28 38v7M92 38v7"/></g>`, parche: `<g ${trazo}><path d="M32 18h56v42q0 8-8 8H40q-8 0-8-8z" fill="currentColor" fill-opacity=".12"/><path d="M32 27h56" stroke-dasharray="3 4"/></g>`, inclinado: `<g ${trazo} transform="rotate(-14 60 42)"><path d="M28 30h64v22q-32 5-64 0z" fill="currentColor" fill-opacity=".12"/></g>` },
    abertura: Object.fromEntries([['2', '<path d="M40 76V48M80 76V48"/>'], ['1', '<path d="M60 76V46"/>'], ['0', '']].map(([k, t]) => [k, `<g ${trazo}><path d="M44 8q16 8 32 0l18 10-6 58H32L26 18z" fill="currentColor" fill-opacity=".12"/>${t}</g>`])),
    ruedo: { recto: `<g ${trazo}><path d="M42 4l2 58h32l2-58" fill="currentColor" fill-opacity=".12"/><path d="M44 62q-4 12-16 14h44q4-6 3-14"/></g>`, vuelta: `<g ${trazo}><path d="M42 4l1 44h34l1-44" fill="currentColor" fill-opacity=".12"/><path d="M40 48h40v14H40z"/><path d="M44 62q-4 12-16 14h44q4-6 3-14"/></g>` },
    gafas: { no: `<g ${trazo} opacity=".5"><path d="M34 60L86 24"/></g>`, rect: `<g ${trazo}><rect x="16" y="32" width="38" height="22" rx="6"/><rect x="66" y="32" width="38" height="22" rx="6"/><path d="M54 40q6-5 12 0"/></g>`, redondas: `<g ${trazo}><circle cx="36" cy="42" r="17"/><circle cx="84" cy="42" r="17"/><path d="M53 38q7-6 14 0"/></g>`, cuadradas: `<g ${trazo}><rect x="16" y="26" width="38" height="32" rx="8"/><rect x="66" y="26" width="38" height="32" rx="8"/><path d="M54 36q6-5 12 0"/></g>`, aviador: `<g ${trazo}><path d="M16 30q18-6 38 0 1 28-18 28-19-2-20-28zM104 30q-18-6-38 0-1 28 18 28 19-2 20-28zM52 28h16M54 36q6-4 12 0"/></g>` }
  };
  const dibujo = (k, v) => svg(DIBUJO[k][v]);

  // GAFAS 3D: se arman con los puntos de la cara de cada persona (ojos, nariz y orejas) y siguen su cabeza.
  function gafas(T, d, P, oreja, viva) {
    const g = new T.Group(), me = d.colorGafas === '#c9a45c' || d.colorGafas === '#b3b8bf', fino = me ? .085 : .17, F = (o) => viva(new T.MeshPhysicalMaterial(o), 'gafas');
    const marco = F({ color: d.colorGafas, roughness: me ? .22 : .28, metalness: me ? 1 : 0, clearcoat: me ? 0 : .8, clearcoatRoughness: .12, envMapIntensity: 1.3 });
    const med = (a, b, q) => (P[a][q] + P[b][q]) / 2, ox = (Math.abs(med(33, 133, 0)) + Math.abs(med(263, 362, 0))) / 2, oy = (P[33][1] + P[133][1] + P[263][1] + P[362][1]) / 4 - .25, z0 = Math.max(P[168][2] + .55, P[6][2] + .4), cara = Math.max(Math.abs(P[234][0]), Math.abs(P[454][0]));
    const [w, h, e] = { rect: [2.6, 1.65, 4.2], redondas: [2.3, 2.3, 2], cuadradas: [2.65, 2.15, 4], aviador: [2.75, 2.35, 2.5] }[d.gafas], cx = Math.max(ox, w + .85), zeta = (x) => z0 - .012 * x * x - .0006 * x ** 4;
    for (const s of [-1, 1]) {
      const borde = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, c = Math.cos(a), v = Math.sin(a); let x = Math.sign(c) * Math.abs(c) ** (2 / e) * w, y = Math.sign(v) * Math.abs(v) ** (2 / e) * h; if (d.gafas === 'aviador') { if (y > 0) y *= .72; x += (y < 0 ? .12 * y : 0) * -1 * .9; x *= 1 + .08 * y / h; } const X = s * (cx + x); borde.push(new T.Vector3(X, oy + y - .1, zeta(X))); }
      const aro = new T.TubeGeometry(new T.CatmullRomCurve3(borde, true), 96, fino, 10, true); g.add(new T.Mesh(aro, marco));
      const ps = [cx * s, oy - .1, zeta(cx) - .02], ix = []; for (const p of borde) ps.push(p.x, p.y, p.z - .03); for (let i = 0; i < 48; i++) s > 0 ? ix.push(0, 1 + i, 1 + (i + 1) % 48) : ix.push(0, 1 + (i + 1) % 48, 1 + i);
      const l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); l.setIndex(ix); l.computeVertexNormals(); const sol = d.lente === 'sol', cr = new T.Mesh(l, F({ color: sol ? '#14161a' : '#eaf2fa', transparent: true, opacity: sol ? .86 : .1, roughness: .04, clearcoat: 1, clearcoatRoughness: .03, depthWrite: false, side: T.DoubleSide, envMapIntensity: sol ? 1.5 : 1 })); cr.renderOrder = 8; cr.userData.lente = 1; g.add(cr);
      // patilla: del aro a la oreja, y baja por detrás
      const xa = s * (cx + w), ay = oy + (d.gafas === 'redondas' ? .3 : h * .45), ex = s * Math.max(cara + .22, oreja.x + .1); const V = (...p) => new T.Vector3(...p), pa = new T.CatmullRomCurve3([V(xa, ay, zeta(xa)), V(s * (cx + w + .35), ay, zeta(xa) - .35), V(s * Math.max(cara * .93, cx + w + .45), ay, zeta(xa) - 2), V(ex, ay + .05, oreja.z + 4.2), V(ex, ay - .1, oreja.z + 1), V(ex - s * .1, ay - .9, oreja.z - .8), V(ex - s * .3, ay - 2.6, oreja.z - 1.9)]);
      const tg = new T.TubeGeometry(pa, 60, me ? .075 : .15, 8); g.add(new T.Mesh(tg, marco));
    }
    const dx = cx - w, yb = oy + h * .25, pu = (y, sube, r) => g.add(new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-dx, y, zeta(dx)), new T.Vector3(0, y + sube, z0 + .35), new T.Vector3(dx, y, zeta(dx))), 24, r, 8), marco)); pu(yb, .55, fino); if (d.gafas === 'aviador') pu(oy + h * .66, .12, fino);
    g.traverse((o) => { if (o.isMesh && !o.userData.lente) o.castShadow = o.receiveShadow = true; }); return g;
  }
  return { BASE, listas, muestra, sello, dibujo, gafas, bordar };
})();
