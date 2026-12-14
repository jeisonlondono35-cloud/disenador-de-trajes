// TINTAS: los cálculos pesados de color. Corren en un hilo aparte para que la animación no se frene;
// si el navegador no lo permite, la misma cuenta se hace en la página, por tandas (espera).
(() => {
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // ropa del cuerpo: tela, camisa, corbata, zapatos y piel sobre los pliegues del modelo
  async function cuerpo({ N, det, zona, mapaXY, liso, tipo }, d, PR, o, espera) {
    const t = rgb(d.tela), claro = (t[0] * .3 + t[1] * .59 + t[2] * .11) < 115, l = t.map((v) => claro ? v + (255 - v) * .42 : v * .6);
    const cam2 = rgb(d.camisa), co = rgb(d.colorCorbata), za = rgb(d.colorZapato), pi = rgb(d.piel), pat = d.patron, pc = d.patronCorbata;
    const base = tipo === 'dama' ? [178, 116, 72] : [208, 150, 122], kp = pi.map((v, i) => v / base[i]);
    // los colores muy oscuros se levantan un poco para que se lean los pliegues
    const V3 = d.pieza === '3', cv = rgb(d.colorChaleco === 'igual' ? d.tela : d.colorChaleco), vy = tipo === 'dama' ? 1330 : 1150, vk = tipo === 'dama' ? 1.9 : 1.3;
    const piso = (c, k) => c.map((v) => Math.max(k, v)); const tt = piso(t, 13), zz = piso(za, 14);
    for (let i = 0, y = 0; y < N; y++) { if (espera && !(y & 15)) await espera(); for (let X = 0; X < N; X++, i++) {
      const j = i * 4, z = zona[i], bo = mapaXY[i] / 255, D = z === 1 || z === 5 ? det[j] + (liso[j] - det[j]) * bo : det[j]; let c, k = D / 128;
      if (z === 0) { o[j] = det[j] * kp[0]; o[j + 1] = det[j + 1] * kp[1]; o[j + 2] = det[j + 2] * kp[2]; o[j + 3] = 255; continue; }
      if (z === 1 || z === 5) {
        let w = 0;
        if (pat === 'raya') w = X % 25 < 2 ? (y % 4 < 3 ? .74 : .34) : 0;
        else if (pat === 'ventana') w = X % 84 < 2 || y % 84 < 2 ? .7 : 0;
        else if (pat === 'gales') { const a = X % 72 < 34, b = y % 72 < 34; w = (a && X % 8 < 3 ? .32 : 0) + (b && y % 8 < 3 ? .32 : 0) + (X % 72 === 52 || y % 72 === 52 ? .3 : 0); }
        else if (pat === 'espiga') w = ((X % 28 < 14 ? X : -X) + y + 2800) % 7 < 3 ? .34 : 0;
        k = Math.max(k, claro ? .4 : .68); const bt = k > 1.5; if (bt) { k = .62; w = 0; }              // botones
        if (PR && !bt) { k *= .825; o[j] = Math.max(9, PR[j]) * k; o[j + 1] = Math.max(9, PR[j + 1]) * k; o[j + 2] = Math.max(9, PR[j + 2]) * k; o[j + 3] = 255; continue; }
        k *= .8 + ((X + y) % 4 < 2 ? .05 : 0);         // sarga de la tela
        o[j] = (tt[0] + (l[0] - tt[0]) * w) * k; o[j + 1] = (tt[1] + (l[1] - tt[1]) * w) * k; o[j + 2] = (tt[2] + (l[2] - tt[2]) * w) * k; o[j + 3] = 255; continue;
      }
      if (z === 2) {
        const ax = Math.abs(X - 1024), borde = vy - ax * vk;
        if (V3 && ax < 145 && y > borde && y > 850 && y < 1600) { c = cv; k = Math.min(1, k) * (y - borde < 5 ? .55 : .92); if ((y - vy) % 74 > 62 && Math.abs(ax) < 7) k *= .5; }
        else { c = cam2; k = .55 + k * .45; if (V3 && ax < 150 && borde - y < 16 && y > 850 && y < 1600) k *= .8; }
      }
      else if (z === 3) { c = co; const a = pc === 'rayas' ? (X + y) % 46 < 11 : pc === 'puntos' ? ((X % 26 - 13) ** 2 + (y % 26 - 13) ** 2) < 11 : 0; if (a) c = [c[0] + (255 - c[0]) * .6, c[1] + (255 - c[1]) * .6, c[2] + (255 - c[2]) * .6]; }
      else c = zz;
      o[j] = c[0] * k; o[j + 1] = c[1] * k; o[j + 2] = c[2] * k; o[j + 3] = 255;
    } }
  }
  // copia pequeña y menos saturada del lugar, para los reflejos, con su brillo medio
  function reflejo(foto, c, volteada) {
    const x = c.getContext('2d', { willReadFrequently: true }); if (volteada) x.setTransform(1, 0, 0, -1, 0, 512); x.drawImage(foto, 0, 0, 1024, 512); x.setTransform(1, 0, 0, 1, 0, 0); const D = x.getImageData(0, 0, 1024, 512).data; let s = 0, n = 0; for (let i = 0; i < D.length; i += 64) { s += ((D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11) / 255) ** 2.2; n++; }
    x.globalAlpha = .4; x.fillStyle = '#909090'; x.globalCompositeOperation = 'saturation'; x.fillRect(0, 0, 1024, 512); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return Math.max(.03, s / n);
  }
  // apaga el sol: lo que entra por las ventanas queda azul noche y el interior con luz de lámpara
  async function noche(i, ventanas, lienzo, espera) {
    const c = lienzo(Math.min(i.width, 4096), Math.min(i.width, 4096) / 2); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, c.width, c.height); if (espera) await espera();
    // solo lo que está dentro de una ventana se vuelve noche; manteles y paredes claras no
    const q = lienzo(c.width, c.height); const y = q.getContext('2d', { willReadFrequently: true }), e = c.width / 360; y.fillStyle = '#000'; y.fillRect(0, 0, q.width, q.height); y.fillStyle = '#fff'; y.filter = 'blur(2px)'; for (const [a, b, g, h, oval] of ventanas) { y.beginPath(); if (oval) y.ellipse((a + b) / 2 * e, (90 + (g + h) / 2) * e, (b - a) / 2 * e, (h - g) / 2 * e, 0, 0, 7); else y.rect(a * e, (90 + g) * e, (b - a) * e, (h - g) * e); y.fill(); } if (espera) await espera();
    for (let fila = 0; fila < c.height; fila += 32) { const I = x.getImageData(0, fila, c.width, 32), D = I.data, V = y.getImageData(0, fila, c.width, 32).data;
    for (let j = 0; j < D.length; j += 4) { const r = D[j], g = D[j + 1], b = D[j + 2], l = (r * .3 + g * .59 + b * .11) / 255, f = V[j] / 255 * suave(.3, .66, l) * (r > g + 12 ? 1 - suave(60, 125, r - b) : 1), k = .2 + .42 * l; D[j] = r * k * 1.12 * (1 - f) + (12 + 10 * l) * f; D[j + 1] = g * k * .9 * (1 - f) + (20 + 12 * l) * f; D[j + 2] = b * k * .66 * (1 - f) + (36 + 14 * l) * f; }
    x.putImageData(I, 0, fila); if (espera) await espera(); } return c;
  }
  // reparte una cuenta larga entre varios cuadros: si ya lleva 9 ms seguidos, deja que la imagen se mueva y sigue
  let desde = 0; const turno = () => performance.now() - desde < 9 ? 0 : new Promise((ok) => setTimeout(() => { desde = performance.now(); ok(); }, 0));
  if (typeof document !== 'undefined') { window.Tintas = { cuerpo, noche, reflejo, turno }; return; }
  let mesa = null; const guardado = {}; // los datos fijos de cada modelo se mandan una sola vez
  onmessage = async ({ data: q }) => {
    try {
      if (q.datos) guardado[q.clave] = q.datos;
      if (q.que === 'olvidar') { delete guardado[q.clave]; postMessage({ id: q.id }); return; }
      if (q.que === 'cuerpo') { const o = new Uint8ClampedArray(q.datos ? q.datos.N ** 2 * 4 : guardado[q.clave].N ** 2 * 4); await cuerpo(guardado[q.clave], q.d, q.PR, o); postMessage({ id: q.id, r: o }, [o.buffer]); }
      if (q.que === 'frente') {
        if (!mesa) { self.Telas = { de: () => null }; importScripts('frente3d.js'); mesa = [1, 2].map((e) => Frente3D.lienzo(Frente3D.W / e, Frente3D.H / e)); }
        const bot = Frente3D.pintar(...mesa, q.d, q.tipo, q.modo, q.aj), [c, r] = mesa.map((l) => new Uint8Array(l.getContext('2d').getImageData(0, 0, l.width, l.height).data.buffer)); postMessage({ id: q.id, r: { c, r, bot } }, [c.buffer, r.buffer]);
      }
      if (q.que === 'abrir') { // foto del lugar: se abre ya reducida, con una copia pequeña para los reflejos
        const b = atob(q.src.slice(q.src.indexOf(',') + 1)), n = b.length, U = new Uint8Array(n); for (let i = 0; i < n; i++) U[i] = b.charCodeAt(i);
        let grande = await createImageBitmap(new Blob([U], { type: q.src.slice(5, q.src.indexOf(';')) }), { ...(q.max ? { resizeWidth: q.max, resizeHeight: q.max / 2, resizeQuality: 'high' } : {}), ...(q.ventanas ? {} : { imageOrientation: 'flipY' }) }); // sale volteada, como la pide la tarjeta gráfica
        if (q.ventanas) { const c = await noche(grande, q.ventanas, (w, h) => new OffscreenCanvas(w, h)); grande.close(); grande = await createImageBitmap(c, { imageOrientation: 'flipY' }); }
        const z = new OffscreenCanvas(1024, 512), media = reflejo(grande, z, true), chica = z.transferToImageBitmap(); postMessage({ id: q.id, r: { grande, chica, media } }, [grande, chica]);
      }
    } catch (e) { postMessage({ id: q.id, error: String(e) }); }
  };
})();
