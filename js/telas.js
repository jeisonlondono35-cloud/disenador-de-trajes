// TELAS PROPIAS: la empresa sube la foto de una tela y la app la convierte en una muestra que se repite sin cortes.
// Se guardan en este navegador. Cada tela: {id, nombre, ref, foto, fx, fy, cm, giro, tono, color}
const Telas = (() => {
  const CLAVE = 'disenador-telas-v1', N = 768, FIN = .6, imgs = {}, minis = {};
  let lista = []; try { lista = JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { }
  const lz = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const abrir = (s) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = s; });
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(lista)); return true; } catch { return false; } };
  const hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

  function muestra(im) {
    const s = Math.min(im.width, im.height), c = lz(N), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, N, N);
    const I = x.getImageData(0, 0, N, N), D = I.data, b = lz(N), y = b.getContext('2d', { willReadFrequently: true }); y.filter = 'blur(110px)'; y.drawImage(c, 0, 0); const B = y.getImageData(0, 0, N, N).data, L = (Q, j) => Q[j] * .3 + Q[j + 1] * .59 + Q[j + 2] * .11;
    let me = 0; for (let i = 0; i < D.length; i += 4) me += L(B, i); me /= N * N; const med = [0, 0, 0];
    for (let i = 0; i < D.length; i += 4) { const k = Math.max(.5, Math.min(2, me / Math.max(4, L(B, i)))); for (let q = 0; q < 3; q++) { D[i + q] *= k; med[q] += D[i + q]; } } // quita la sombra de la foto
    const G = new Float32Array(N * N); for (let i = 0; i < G.length; i++) G[i] = L(D, i * 4);
    // busca cada cuánto se repite el dibujo, para que rayas y cuadros empalmen
    const salto = (ho) => { const costo = (t, p) => { let e = 0, n = 0; for (let a = 0; a < N - t; a += p) for (let v = 3; v < N; v += 11) { const i = ho ? v * N + a : a * N + v; e += Math.abs(G[i] - G[i + (ho ? t : t * N)]); n++; } return e / n; }; let m = 1e9, r = 600; for (let t = 360; t <= 690; t += 3) { const e = costo(t, 3) * (1 - t * .00012); if (e < m) { m = e; r = t; } } const r0 = r; m = 1e9; for (let t = r0 - 3; t <= r0 + 3; t++) { const e = costo(t, 2); if (e < m) { m = e; r = t; } } return r; };
    const w = salto(1), h = salto(0), f = 56, o = lz(w, h), z = o.getContext('2d'), O = z.createImageData(w, h);
    for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { const a = u < f ? u / f : 1, e = v < f ? v / f : 1, j = (v * w + u) * 4; for (let q = 0; q < 3; q++) { const en = (X, Y) => D[(Y * N + X) * 4 + q], fila = (Y) => a < 1 ? en(u, Y) * a + en(u + w, Y) * (1 - a) : en(u, Y); O.data[j + q] = e < 1 ? fila(v) * e + fila(v + h) * (1 - e) : fila(v); } O.data[j + 3] = 255; }
    z.putImageData(O, 0, 0); const g = lz(Math.round(w * FIN), Math.round(h * FIN)), k = g.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(o, 0, 0, g.width, g.height);
    return { foto: g.toDataURL('image/jpeg', .84), fx: w / N, fy: h / N, color: hex(med.map((v) => v / N / N)) };
  }
  const color = (r) => hex([1, 3, 5].map((i) => parseInt(r.color.slice(i, i + 2), 16) * r.tono));
  const cargar = () => Promise.all(lista.map(async (r) => { try { imgs[r.id] ||= await abrir(r.foto); } catch { } }));
  async function agregar(im, nombre) { const r = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nombre: nombre.slice(0, 40), ref: '', ...muestra(im), cm: 10, giro: 0, tono: 1, mat: '', comp: '', precio: '', hay: true }; lista.unshift(r); if (!guardar()) { lista.shift(); return null; } await cargar(); return r; }
  const cambiar = (id, c) => { const r = lista.find((q) => q.id === id); if (r) { Object.assign(r, c); delete minis[id]; guardar(); } return r; };
  // telas que llegan en un archivo de catálogo
  async function sumar(nuevas) { const antes = lista; lista = [...nuevas, ...lista.filter((r) => !nuevas.some((q) => q.id === r.id))]; for (const r of nuevas) { delete imgs[r.id]; delete minis[r.id]; } if (!guardar()) { lista = antes; await cargar(); return false; } await cargar(); return true; }
  const borrar = (id) => { lista = lista.filter((r) => r.id !== id); delete imgs[id]; delete minis[id]; guardar(); };
  const de = (d) => d.propia && imgs[d.propia] ? lista.find((r) => r.id === d.propia) : null;
  // relleno para un lienzo que tiene e puntos por centímetro de tela
  function relleno(x, r, e, ang = 0, luz = 1) {
    const i = imgs[r.id], w = r.cm * r.fx * e, h = r.cm * r.fy * e, c = lz(Math.max(2, Math.round(w)), Math.max(2, Math.round(h))), k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.filter = `brightness(${r.tono * luz})`; k.drawImage(i, 0, 0, c.width, c.height);
    const p = x.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().rotate(r.giro + ang).scale(w / c.width, h / c.height)); return p;
  }
  // muestra chica para el boceto: {src, w, h, giro} en unidades del dibujo (4.1 por cm)
  const mini = (r) => minis[r.id] ||= (() => { const w = r.cm * r.fx * 4.1, h = r.cm * r.fy * 4.1, e = Math.min(2.5, 220 / Math.max(w, h)), c = lz(Math.max(2, Math.round(w * e)), Math.max(2, Math.round(h * e))), k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.filter = `brightness(${r.tono})`; k.drawImage(imgs[r.id], 0, 0, c.width, c.height); return { src: c.toDataURL('image/jpeg', .8), w, h, giro: r.giro }; })();
  const firma = (d) => { const r = de(d); return r ? [r.id, r.cm, r.giro, r.tono].join() : ''; };
  return { get lista() { return lista; }, cargar, agregar, sumar, cambiar, borrar, de, relleno, mini, firma, color };
})();
