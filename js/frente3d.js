// FRENTE 3D: dibuja solapas, botonadura, camisa, corbata y chaleco en centímetros y los proyecta sobre el torso.
const Frente3D = (() => {
  const X0 = -20, Y0 = 84, AN = 40, AL = 74, E = 36, W = AN * E, H = AL * E;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), css = (c, k = 1) => `rgb(${c.map((v) => Math.max(0, Math.min(255, Math.round(v * k))))})`;
  const luz = (c) => c[0] * .3 + c[1] * .59 + c[2] * .11;
  // puntos del saco de cada modelo: arranque del cuello, hombro, muesca y punta de solapa
  const MED = {
    caballero: { T: [6.5, 155.2], S: [9.4, 155.6], C: [12.3, 148.6], N: [9.5, 146.8], L: [12.4, 144.2], P: [14.2, 150.4], bajo: 97, nudo: 147, b: { 1: [117.5], 2: [120, 110], 3: [125.8, 115.4, 104.8], 6: [121, 110] }, va: 129, vb: [127, 122.4, 117.8, 113.2, 108.6, 104], orig: [[-7.5, 157], [-13.8, 149], [-13.6, 143], [-9, 135], [-3.2, 127], [-2.4, 92], [2.4, 92], [3, 127], [9, 135], [13.8, 143], [13.8, 149], [7.5, 157]] },
    dama: { T: [5.6, 151], S: [8, 151.4], C: [10.7, 144.6], N: [8.3, 143.2], L: [10.8, 140.6], P: [12.2, 146], bajo: 93, nudo: 144.2, b: { 1: [111], 2: [115, 106], 3: [120, 111.5, 103], 6: [115, 105] }, va: 126, vb: [124, 119.8, 115.6, 111.4, 107.2, 103], orig: [[-6.4, 153], [-12, 146], [-12, 139.6], [-7, 127], [-3.6, 113], [-3, 98], [3, 98], [3.6, 113], [7, 127], [12, 139.6], [12, 146], [6.4, 153]] }
  };
  const lienzo = (w = W, h = H) => { let c; if (typeof document === 'undefined') c = new OffscreenCanvas(w, h); else { c = document.createElement('canvas'); c.width = w; c.height = h; } c.getContext('2d', { willReadFrequently: true }); return c; }; // en el hilo aparte no hay página

  // tela con su dibujo, para rellenar solapas y frentes. aj: {k: tono, e: puntos de textura por cm} del cuerpo, para que todo coincida
  function tela(hex, patron, aj, ang = 0) {
    if (patron?.id) return Telas.relleno(lienzo(1, 1).getContext('2d'), patron, E, ang, aj.k); // tela subida por la empresa
    const t = rgb(hex).map((v) => Math.max(13, v)), claro = luz(t) < 115, l = t.map((v) => claro ? v + (255 - v) * .42 : v * .6), n = { raya: 25, ventana: 84, gales: 72, espiga: 28 }[patron] || 48, c = lienzo(n, n), x = c.getContext('2d'), im = x.createImageData(n, n);
    for (let i = 0, Y = 0; Y < n; Y++) for (let X = 0; X < n; X++, i += 4) {
      let w = 0; if (patron === 'raya') w = X < 2 ? .64 : 0; else if (patron === 'ventana') w = X < 2 || Y < 2 ? .7 : 0;
      else if (patron === 'gales') { const a = X < 34, b = Y < 34; w = (a && X % 8 < 3 ? .32 : 0) + (b && Y % 8 < 3 ? .32 : 0) + (X === 52 || Y === 52 ? .3 : 0); } else if (patron === 'espiga') w = ((X < 14 ? X : -X) + Y + 280) % 7 < 3 ? .34 : 0;
      const k = aj.k * (.985 + ((X + Y) % 4 < 2 ? .03 : 0)); for (let q = 0; q < 3; q++) im.data[i + q] = (t[q] + (l[q] - t[q]) * w) * k; im.data[i + 3] = 255;
    }
    x.putImageData(im, 0, 0); const p = x.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix().rotate(ang).scale(E / aj.e)); return p;
  }

  // Sombras y bordes difusos: se calculan a un cuarto del tamaño y se estiran. Se ven igual y cuestan diez veces menos.
  const BR = 4, LEJOS = 4000; let chico = null;
  function difuso(sigma, color, dx, dy, dibujar) {
    chico ||= lienzo(W / BR, H / BR); const q = chico.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.shadowColor = 'transparent'; q.clearRect(0, 0, chico.width, chico.height);
    q.shadowColor = color; q.shadowBlur = 2 * sigma / BR; q.shadowOffsetX = LEJOS + dx / BR; q.shadowOffsetY = dy / BR; q.setTransform(1 / BR, 0, 0, 1 / BR, -LEJOS, 0); q.fillStyle = q.strokeStyle = '#000'; dibujar(q); return chico;
  }

  // color: lo que se ve. relieve: R = altura, G = brillo de raso, B = cuánto aplana los pliegues de abajo
  // hasta dónde baja el escote del chaleco y a qué altura van sus botones
  const conSol = (d) => ['solapa', 'pico', 'chal'].includes(d.chaleco), escoteCh = (M, d) => M.va + (d.chaleco === 'escotado' ? -12 : d.chaleco === 'alto' ? 7 : conSol(d) ? -2 : 0), botonesCh = (M, d) => d.chaleco === 'escotado' ? M.vb.slice(3) : d.chaleco === 'alto' ? [0, 1, 2, 3, 4, 5].map((i) => M.va + 4.4 - i * (M.va + 4.4 - M.vb[5]) / 5) : conSol(d) ? M.vb.slice(2) : M.vb;
  function pintar(cC, cR, d, tipo, modo, aj) {
    const dib = Telas.de(d) || d.patron;
    const M = MED[tipo], a = cC.getContext('2d'), b = cR.getContext('2d'), er = cR.width / W, V3 = d.pieza === '3', chal = modo !== 'saco', cami = modo === 'camisa'; // cami: en mangas de camisa, con la corbata completa y el cinturón
    a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, W, H); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.fillStyle = 'rgb(128,0,0)'; b.fillRect(0, 0, cR.width, cR.height);
    const u = (p) => [(p[0] - X0) * E, (Y0 + AL - p[1]) * E];
    // camino: puntos [x,y] o curvas [cx,cy,x,y]; s espeja
    const camino = (pts, s = 1, cierra = true) => { const p = new Path2D(); pts.forEach((q, i) => { const z = []; for (let j = 0; j < q.length; j += 2) z.push(...u([q[j] * s, q[j + 1]])); i ? z.length > 2 ? p.quadraticCurveTo(...z) : p.lineTo(...z) : p.moveTo(...z); }); if (cierra) p.closePath(); return p; };
    const capa = (p, fill, { h = 140, raso = 0, sombra = 0, borde = .3, sx = 0, sy = 3 } = {}) => {
      a.save(); if (sombra) a.drawImage(difuso(8, `rgba(0,0,0,${sombra})`, sx, sy, (q) => q.fill(p)), 0, 0, W, H); a.fillStyle = fill; a.fill(p); a.restore();
      if (borde) { a.save(); a.clip(p); a.strokeStyle = `rgba(0,0,0,${borde})`; a.lineWidth = 5; a.stroke(p); a.strokeStyle = `rgba(255,255,255,${borde * .22})`; a.lineWidth = 1.6; a.stroke(p); a.restore(); }
      b.save(); b.scale(er, er); b.fillStyle = `rgb(${h},${raso},255)`; b.fill(p); b.restore();
    };
    const trazo = (p, col, g = 1.5, h) => { a.strokeStyle = col; a.lineWidth = g; a.stroke(p); if (h !== undefined) { b.save(); b.scale(er, er); b.strokeStyle = `rgb(${h},0,255)`; b.lineWidth = g * 1.3; b.stroke(p); b.restore(); } };
    const cinta = d.cuello === 'corbata', cor = rgb(d.colorCorbata), cam = rgb(d.camisa), tl = rgb(d.tela), CH = d.colorChaleco === 'igual' ? d.tela : d.colorChaleco, cruz = d.botones === '6';
    const bs = M.b[d.botones] || M.b[2], vb = chal ? escoteCh(M, d) : bs[0] + (cruz ? 4 : 2.2), [tx, ty] = M.T, dama = tipo === 'dama', cuelloBajo = M.nudo + (dama ? .6 : cinta ? -1 : 1);
    const ancho = { clasico: 1, italiano: .97, moderno: .78, holgado: 1.1 }[d.estilo] || 1, bx = chal ? 0 : cruz ? -1.6 : -.6;

    // 1. camisa dentro del escote (por debajo del cuello original)
    const escote = cami ? camino([[-19.9, 157], [-tx - .6, 157], [-tx - .2, ty - 2], [-tx + 1.4, cuelloBajo], [0, cuelloBajo + .4], [tx - 1.4, cuelloBajo], [tx + .2, ty - 2], [tx + .6, 157], [19.9, 157], [19.9, 100], [-19.9, 100]]) : camino([[-tx - .6, ty - 3], ...(chal ? [[-tx * 1.04, vb + 11, bx - .2, vb - .6], [tx * 1.04, vb + 11, tx + .6, ty - 3]] : [[-tx * .72, ty - 13, bx, vb - .6], [tx * .72, ty - 13, tx + .6, ty - 3]]), [tx - 1.4, cuelloBajo], [0, cuelloBajo + .4], [-tx + 1.4, cuelloBajo]]);
    const cs = a.createLinearGradient(...u([-7, 0]), ...u([7, 0])); cs.addColorStop(0, css(cam, .74)); cs.addColorStop(.3, css(cam, .96)); cs.addColorStop(.7, css(cam, .98)); cs.addColorStop(1, css(cam, .76)); if (cami) { const g = a.createLinearGradient(...u([-18, 0]), ...u([18, 0])); [[0, .9], [.2, .96], [.36, .99], [.5, .95], [.64, .99], [.8, .96], [1, .9]].forEach(([p, k]) => g.addColorStop(p, css(cam, k))); capa(escote, g, { h: 110, borde: 0 }); a.save(); a.filter = 'blur(9px)'; for (const s of [-1, 1]) for (const [x0, y0, x1, y1, x2, y2] of [[15, 111, 12.5, 106, 11.5, 101], [9, 109, 8, 105, 8.4, 101]]) { const p = camino([[x0, y0], [x1, y1, x2, y2]], s, false); a.strokeStyle = css(cam, .84, 1); a.lineWidth = 12; a.stroke(p); a.translate(0, -13); a.strokeStyle = css(cam, 1.06); a.lineWidth = 7; a.stroke(p); a.translate(0, 13); } a.restore(); } else capa(escote, cs, { h: 110, borde: 0 });
    if (!dama && !cami) for (const s of [-1, 1]) capa(camino([[tx + .4, ty - 3.4], [tx - .5, ty - 3.4], [tx - 2.7, cuelloBajo], [tx - 2.7, cuelloBajo - .6], [tx + .2, cuelloBajo - .6]], s), css(cam, .92), { h: 110, borde: 0 }); // entre la camisa y la solapa asomaba el saco original
    a.save(); a.clip(escote); trazo(camino([[-1.3, cuelloBajo + 1], [-1.3, 90]], 1, false), css(cam, .72), 2, 100); trazo(camino([[1.3, cuelloBajo + 1], [1.3, 90]], 1, false), css(cam, .86), 1.5);
    if (!cinta) for (let y = d.cuello === 'nada' && !dama ? 139.6 : cuelloBajo - 2.4; y > 100; y -= 7.5) { const [x, z] = u([0, y]); a.fillStyle = css(cam, .6); a.beginPath(); a.arc(x, z + 2, 12, 0, 7); a.fill(); a.fillStyle = luz(cam) < 60 ? '#55565c' : '#f4f2ec'; a.beginPath(); a.arc(x, z, 11, 0, 7); a.fill(); a.fillStyle = '#0006'; for (const [i, j] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) a.fillRect(x + i - 1, z + j - 1, 2.4, 2.4); }
    a.restore();
    if (d.cuello === 'nada' && dama) { // cuello abierto: se ve la piel en V (en el caballero se arma en 3D)
      const p = rgb(d.piel), g = a.createLinearGradient(...u([0, M.nudo + 5]), ...u([0, M.nudo - 5])); g.addColorStop(0, css(p, .8)); g.addColorStop(1, css(p, .93)); const v = camino([[-3.1, M.nudo + 5.4], [3.1, M.nudo + 5.4], [2.7, M.nudo + 1.5], [.2, M.nudo - 5.6], [-.2, M.nudo - 5.6], [-2.7, M.nudo + 1.5]]); capa(v, g, { h: 100, borde: .28 });
      for (const s of [-1, 1]) capa(camino([[2.9, M.nudo + 5.6], [6.2, M.nudo + 2.6], [4.9, M.nudo - 3], [.5, M.nudo - 5.4]], s), css(cam, s < 0 ? .97 : .93), { h: 165, sombra: .35, borde: .14 });
    }
    if (d.cuello === 'mono' && !dama) capa(camino([[-3, M.nudo + 4], [3, M.nudo + 4], [2.6, M.nudo - 1], [-2.6, M.nudo - 1]]), css(cam, .86), { h: 110, borde: 0 });
    if (cinta) { // corbata completa, con su dibujo
      const y = M.nudo - (dama ? 0 : .5), K = { fina: .74, ancha: 1.16 }[d.anchoCorbata] || 1, n = camino([[-1.5, y - .2], [1.5, y - .2], [2.5 * K, y - 14, 3.5 * K, y - 30], [3.9 * K, y - 42], [0, y - 46], [-3.9 * K, y - 42], [-3.5 * K, y - 30], [-2.5 * K, y - 14, -1.5, y - .2]]), P = lienzo(48, 48), q = P.getContext('2d'); q.fillStyle = css(cor, .95); q.fillRect(0, 0, 48, 48); const cl = css(cor.map((v) => v + (255 - v) * .6));
      if (d.patronCorbata === 'rayas') { q.strokeStyle = cl; q.lineWidth = 8; for (const i of [-48, 0, 48]) { q.beginPath(); q.moveTo(i - 4, -4); q.lineTo(i + 52, 52); q.stroke(); } } else if (d.patronCorbata === 'puntos') { q.fillStyle = cl; for (const [i, j] of [[12, 12], [36, 36]]) { q.beginPath(); q.arc(i, j, 4, 0, 7); q.fill(); } } else { q.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 48; i += 4) q.fillRect(0, i, 48, 1); }
      a.save(); a.clip(escote); capa(n, a.createPattern(P, 'repeat'), { h: 170, raso: 190, sombra: .5, borde: .25 }); a.clip(n); const g = a.createLinearGradient(...u([-3.4 * K, 0]), ...u([3.4 * K, 0])); g.addColorStop(0, 'rgba(0,0,0,.34)'); g.addColorStop(.36, 'rgba(255,255,255,.16)'); g.addColorStop(.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.36)'); a.fillStyle = g; a.fill(n);
      a.strokeStyle = 'rgba(0,0,0,.3)'; a.lineWidth = 7; a.filter = 'blur(4px)'; a.stroke(camino([[.1, y - .4], [.5, y - 4, .2, y - 8]], 1, false)); a.restore();
      if (d.pisa && d.pisa !== 'no' && !dama) { // pisacorbata: una barra de metal que cruza la corbata
        const yb = y - 13, w = 2.4 * K + 1, [x0, y0] = u([-w, yb + .35]), [x1, y1] = u([w, yb - .35]), m = rgb(d.pisa), G = a.createLinearGradient(0, Math.min(y0, y1), 0, Math.max(y0, y1)); [[0, css(m, 1.25)], [.45, css(m, .8)], [.55, css(m, 1.1)], [1, css(m, .6)]].forEach(([p, c]) => G.addColorStop(p, c));
        a.save(); a.shadowColor = 'rgba(0,0,0,.45)'; a.shadowBlur = 6; a.shadowOffsetY = 3; a.fillStyle = G; a.beginPath(); a.roundRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0), 4); a.fill(); a.restore();
      }
      if (dama) capa(camino([[-2.1, y + 2.6], [2.1, y + 2.6], [1.5, y - .6], [-1.5, y - .6]]), css(cor, .9), { h: 190, raso: 190, sombra: .5 });
    }

    if (cami) { // cinturón del color del zapato, con hebilla
      const za = rgb(d.colorZapato), y0 = 97.2, y1 = 100.7, g = a.createLinearGradient(...u([0, y1]), ...u([0, y0])); g.addColorStop(0, css(za, 1.25)); g.addColorStop(.3, css(za.map((v) => v + 14))); g.addColorStop(1, css(za, .6)); capa(camino([[-19.9, y0 + .5], [0, y0], [19.9, y0 + .5], [19.9, y1 + .5], [0, y1], [-19.9, y1 + .5]]), g, { h: 170, sombra: .5, borde: .3 });
      const [bx0, by0] = u([-2.3, y1 + .35]), [bx1, by1] = u([2.3, y0 - .35]), m = a.createLinearGradient(bx0, by0, bx1, by1); [[0, '#f3f0e8'], [.4, '#a9a49a'], [.6, '#e9e5da'], [1, '#8b867b']].forEach(([p, c]) => m.addColorStop(p, c)); a.strokeStyle = m; a.lineWidth = 15; a.beginPath(); a.roundRect(bx0, by0, bx1 - bx0, by1 - by0, 12); a.stroke(); a.lineWidth = 9; a.beginPath(); a.moveTo(bx0, (by0 + by1) / 2); a.lineTo(bx1 - 20, (by0 + by1) / 2); a.stroke(); return [];
    }
    // 2. chaleco: debajo del saco o como prenda exterior
    const VP = tela(CH, d.colorChaleco === 'igual' ? dib : 'liso', aj), chCruz = d.chaleco.startsWith('cruz'), recto = d.chBajo === 'recto', bolCh = d.chBolsillo || 'ribete', hilo = luz(rgb(CH)) < 70 ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.28)';
    const botones = [];
    if (V3 || chal) {
      const vv = escoteCh(M, d) + (chal ? 0 : 1.5), fx = chCruz ? -4.6 : -1, bajo = M.bajo, cpo = camino([[-19.9, 157], [-tx - .4, 157], [-tx - .2, ty - 2], [-tx * .95, vv + 10, fx * .4 - .4, vv], [fx, vv - 3], [fx, bajo + (recto ? -.4 : 2.4)], [fx - 2, bajo - (recto ? .4 : 1.6)], [-19.9, bajo + (recto ? -.4 : 2.2)]]), cpo2 = camino([[19.9, 157], [tx + .4, 157], [tx + .2, ty - 2], [tx * .95, vv + 10, chCruz ? -2.2 : .2, vv - .4], [fx, vv - (chCruz ? 3 : 2)], [fx, bajo + (recto ? -.4 : 2.4)], [3, bajo - (recto ? .4 : 1.6)], [19.9, bajo + (recto ? -.4 : 2.2)]]);
      if (chal) { capa(cpo, VP, { h: 130, borde: .2 }); capa(cpo2, VP, { h: 140, sombra: .45, borde: .2 });
        trazo(camino([[-tx + .2, ty - 2], [-tx * .95 - .5, vv + 10, fx * .4 - 1, vv - .2]], 1, false), hilo, 1.6); trazo(camino([[tx + .3, ty - 2], [tx * .95 + .5, vv + 10, chCruz ? -1.6 : .9, vv - .6]], 1, false), hilo, 1.6);
        for (const s of [-1, 1]) { trazo(camino([[8.6, 136], [7.2, 118, 8, 98]], s, false), 'rgba(0,0,0,.28)', 2.4, 105); if (bolCh === 'tapa') { capa(camino([[5.4, 111.2], [12.2, 112.9], [12.3, 109.2], [5.5, 107.5]], s), VP, { h: 172, sombra: .55, borde: .25 }); trazo(camino([[5.8, 110.8], [5.9, 108], [11.9, 109.5], [11.8, 112.3]], s, false), hilo, 1.4); } else if (bolCh !== 'no') capa(camino([[5.6, 109], [12, 110.6], [12, 112.1], [5.6, 110.5]], s), VP, { h: 165, sombra: .5 }); }
        for (const s of bolCh === 'cuatro' ? [-1, 1] : bolCh === 'ribete' ? [1] : []) { const y = conSol(d) || d.chaleco === 'cruzado' ? -5 : 0; capa(camino([[6.6, 128.2 + y], [11.4, 129.4 + y], [11.4, 130.8 + y], [6.6, 129.6 + y]], s), VP, { h: 165, sombra: .5 }); }
        if (d.chaleco === 'cruzado') for (const s of [-1, 1]) capa(camino([[tx + .1, ty - 4], [tx + 3.2, ty - 14, 5.4, vv + 6], [4.6, vv + 2.4], [s > 0 ? -1.8 : .6, vv - 1.4], [tx * .92, vv + 10, tx + .1, ty - 4]], s), VP, { h: 175, sombra: .5 });
        if (d.chaleco === 'pico') for (const s of [-1, 1]) { const b = [s > 0 ? .6 : .1, vv - .6]; capa(camino([[tx + .1, ty - 3], [tx + 2.7, ty - 12], [tx + 2, ty - 15.4], [tx + 5.4, ty - 13], [tx + 3.4, ty - 20, 4.8, vv + 5], b, [tx * .93, vv + 10, tx + .1, ty - 3]], s), VP, { h: 175, sombra: .5 }); trazo(camino([[tx + 4.7, ty - 13.8], [tx + 2.9, ty - 20.2, 4.5, vv + 5.2], [.9, vv + .2]], s, false), hilo, 1.4); }
        if (d.chaleco === 'chal') for (const s of [-1, 1]) { const b = [s > 0 ? .6 : .1, vv - .6]; capa(camino([[tx + .1, ty - 3], [tx + 4.8, ty - 15, 5.2, vv + 6.5], [3, vv + 1.6, ...b], [tx * .93, vv + 10, tx + .1, ty - 3]], s), VP, { h: 175, sombra: .5 }); trazo(camino([[tx + 1, ty - 6], [tx + 4.4, ty - 15.2, 4.9, vv + 6.6], [2.8, vv + 2, .9, vv + .2]], s, false), hilo, 1.4); }
        if (d.chaleco === 'solapa') for (const s of [-1, 1]) { capa(camino([[tx + .1, ty - 3], [tx + 3, ty - 12], [tx + 3.9, ty - 17], [tx + 2.1, ty - 17.6], [tx + 2.6, ty - 20, 4.4, vv + 5], [s > 0 ? .6 : .1, vv - .6], [tx * .93, vv + 10, tx + .1, ty - 3]], s), VP, { h: 175, sombra: .5 }); trazo(camino([[tx + 2.2, ty - 20.2, 4.1, vv + 5.2], [.9, vv + .2]], s, false), hilo, 1.4); }
        { // forma: sombra suave hacia los costados y una luz leve en el pecho, para que el chaleco no se vea plano
          a.save(); const un = new Path2D(); un.addPath(cpo); un.addPath(cpo2); a.clip(un); const g = a.createLinearGradient(...u([-19.9, 130]), ...u([19.9, 130])); [[0, 'rgba(0,0,0,.3)'], [.16, 'rgba(0,0,0,.08)'], [.3, 'rgba(0,0,0,0)'], [.5, 'rgba(255,255,255,.05)'], [.7, 'rgba(0,0,0,0)'], [.84, 'rgba(0,0,0,.08)'], [1, 'rgba(0,0,0,.3)']].forEach(([p, c]) => g.addColorStop(p, c)); a.fillStyle = g; a.fill(un);
          const gb = a.createLinearGradient(...u([0, bajo + 5]), ...u([0, bajo - 2])); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.18)'); a.fillStyle = gb; a.fill(un); a.restore();
          // pespunte a mano a lo largo del borde delantero y del ruedo
          const pes = (p) => { a.save(); a.setLineDash([3.2, 5.6]); trazo(p, hilo.replace(/[\d.]+\)$/, (v) => Math.min(.5, parseFloat(v) * 2.2) + ')'), 1.7, 120); a.restore(); };
          pes(camino([[fx + .6, vv - 1.2], [fx + .6, bajo + (recto ? .3 : 2.5)], [3.1, bajo + (recto ? .3 : -.85)], [19.3, bajo + (recto ? .3 : 2.9)]], 1, false));
          pes(camino([[fx - 2, bajo + (recto ? .3 : -.85)], [-19.3, bajo + (recto ? .3 : 2.9)]], 1, false));
        }
        if (chCruz) [0, 2, 4].forEach((i) => { for (const x of [-3.4, 3.4]) botones.push([x, M.vb[i] - 1, .62]); }); else botonesCh(M, d).forEach((y) => botones.push([0, y, .62]));
      } else { a.save(); a.clip(escote); b.save(); capa(cpo, VP, { h: 150, sombra: .5 }); capa(cpo2, VP, { h: 160, sombra: .5 }); b.restore(); a.restore(); }
    }

    if (!chal) { // 3. saco: escote, frente, solapas y cuello
      const raso = d.raso === 'si', R = (s) => { if (!raso) return tela(d.tela, dib, aj, s * -16); const g = a.createLinearGradient(...u([4 * s, 150]), ...u([11 * s, 132])), n = luz(tl) < 70 ? [26, 27, 32] : tl.map((v) => v * .8); g.addColorStop(0, css(n, 1.1)); g.addColorStop(.35, css(n.map((v) => v + 34))); g.addColorStop(.6, css(n)); g.addColorStop(1, css(n, 1.25)); return g; };
      const k = (p) => [p[0] * ancho + (1 - ancho) * tx, p[1]], C = k(M.C), N = k(M.N), L = k(M.L), P = k(M.P), oscuro = luz(tl) < 70 ? 'rgba(0,0,0,.6)' : 'rgba(0,0,0,.4)', puntada = d.puntada && d.puntada !== 'igual', claro = puntada ? d.puntada : luz(tl) < 70 ? 'rgba(255,255,255,.15)' : 'rgba(0,0,0,.25)', gp = puntada ? 2.4 : 1.3;
      const filo = cruz ? 6.2 : 1.1, F = tela(d.tela, dib, aj), quiebre = vb;
      // relleno de tela entre el escote original y el nuevo
      const rell = camino([[-tx - 1.4, ty - 2], [-tx * .9, ty - 14, bx, quiebre], [tx * .9, ty - 14, tx + 1.4, ty - 2], [tx + 4, ty - 9], [8, quiebre + 8], [filo + 1.4, quiebre - 5], [-filo - 1.4, quiebre - 5], [-8, quiebre + 8], [-tx - 4, ty - 9]]);
      const rc = lienzo(), ra = rc.getContext('2d'); ra.save(); ra.clip(rell);
      ra.fillStyle = F; const bajoEsc = camino([[-tx - 1.4, ty - 2], [-tx * .72, ty - 13, bx, quiebre], [tx * .72, ty - 13, tx + 1.4, ty - 2], [16, ty - 12], [16, quiebre - 9], [-16, quiebre - 9], [-16, ty - 12]]); ra.fill(bajoEsc); ra.restore();
      // solo hace falta donde el modelo enseñaba camisa; por fuera se funde con el saco y sus pliegues
      if (!dama) { ra.globalCompositeOperation = 'destination-in'; const z = camino([[-1.6, 126.5], [1.6, 126.5], [5.4, 134], [9.4, 144], [9.4, 160], [-9.4, 160], [-9.4, 144], [-5.4, 134]]); ra.drawImage(difuso(22, '#000', 0, 0, (q) => q.fill(z)), 0, 0, W, H); } a.drawImage(rc, 0, 0);
      // canto del frente y faldón
      const canto = cruz ? camino([[bx, quiebre], [-filo, quiebre - 4, -filo, quiebre - 8], [-filo, 85]], 1, false) : camino([[bx, quiebre], [-filo, quiebre - 2, -filo, bs[bs.length - 1] - 1], [-filo, 99], [-filo - (dama ? 2.4 : 1.2), 92, -filo - (dama ? 5 : 3.2), 84]], 1, false);
      if (cruz && dama) capa(camino([[bx, quiebre], [-4.4, quiebre - 6], [-4.4, 84], [4.4, 84], [4.4, quiebre - 6]]), F, { h: 128, borde: 0 });
      a.drawImage(difuso(5, oscuro, -4, 2, (q) => { q.lineWidth = 9; q.stroke(canto); }), 0, 0, W, H); trazo(canto, oscuro, 3, 90); a.save(); a.translate(10, 0); a.setLineDash([7, 4]); a.strokeStyle = claro; a.lineWidth = gp; a.stroke(canto); a.restore();
      for (const s of [-1, 1]) {
        const B = [bx * s, quiebre - .3], panza = ancho * (dama ? .92 : 1), sat = raso ? 220 : 0;
        if (d.solapa === 'chal') {
          const w = 10.6 * ancho * (dama ? .9 : 1); const p = camino([B, [w * .62, quiebre + 5, w * .94, quiebre + (ty - quiebre) * .5], [w * 1.12, ty - 8, M.S[0], M.S[1]], [tx, ty], [tx * .72, ty - 13, ...B]], s);
          capa(p, R(s), { h: 205, raso: sat, sombra: .6, sx: s * 3, sy: 5 });
          a.save(); a.clip(p); a.setLineDash([7, 4]); trazo(camino([[B[0] + .5, B[1] + .7], [w * .62 - .5, quiebre + 5.4, w * .94 - .55, quiebre + (ty - quiebre) * .5], [w * 1.12 - .6, ty - 8, M.S[0] - .5, M.S[1]]], s, false), claro, gp); a.restore();
        } else {
          const pico = d.solapa === 'pico', tip = pico ? P : L, nn = pico ? [N[0] + .1, N[1] + .9] : N;
          const sol = camino([B, [tip[0] * .5 * panza + 1.2, quiebre + (tip[1] - quiebre) * .34, tip[0] * .86, quiebre + (tip[1] - quiebre) * .68], [tip[0] * 1.0, quiebre + (tip[1] - quiebre) * .86, ...tip], nn, [tx + .1, ty - 4.4], [tx * .72, ty - 13, ...B]], s);
          const cue = camino([[tx, ty + .3], M.S, [C[0] + .2, C[1] + 3.4, ...(pico ? [C[0] - 1.5, C[1] + .5] : C)], [nn[0] + (pico ? .25 : .5), nn[1] + (pico ? .25 : .25)], [tx + .05, ty - 4.6]], s);
          capa(cue, tela(d.tela, dib, aj, s * 24), { h: 195, sombra: .55, sx: s * 3, sy: 4 });
          capa(sol, R(s), { h: 212, raso: sat, sombra: .62, sx: s * 3, sy: 6 });
          a.save(); a.clip(sol); a.setLineDash([7, 4]); a.translate(-s * 11, 6); trazo(camino([B, [tip[0] * .5 * panza + 1.2, quiebre + (tip[1] - quiebre) * .34, tip[0] * .86, quiebre + (tip[1] - quiebre) * .68], [tip[0], quiebre + (tip[1] - quiebre) * .86, ...tip]], s, false), claro, gp); a.restore();
          if (s > 0) { const o = [tip[0] - 2.7, tip[1] - (pico ? 4.6 : 1.5)]; const oj = d.ojal && d.ojal !== 'igual' ? d.ojal : '', li = camino([o, [o[0] + 1.9, o[1] + .55]], s, false); if (oj) { a.save(); a.lineCap = 'round'; trazo(li, 'rgba(0,0,0,.45)', 13); trazo(li, oj, 10, 226); a.restore(); trazo(li, 'rgba(0,0,0,.6)', 2.4, 190); } else trazo(li, raso ? 'rgba(255,255,255,.2)' : oscuro, 3.6, 150); }
        }
      }
      // bolsillos: si no van con tapa, primero se cubre la del modelo con la misma tela
      const tipoB = dama ? 'tapa' : d.bolsillo || 'tapa', BX = [8.4, 18.4], BY = 107.2, marco = (pts) => ({ h: 178, sombra: .5, borde: .22, sy: 5 });
      if (tipoB !== 'tapa') { const t = lienzo(), q = t.getContext('2d'); q.fillStyle = F; q.fillRect(0, 0, W, H); q.fillStyle = 'rgba(0,0,0,.1)'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-in'; const z = new Path2D(); for (const s of [-1, 1]) z.addPath(camino([[BX[0] - .9, BY + 2.6], [BX[1] + 9, BY + 3.4], [BX[1] + 9, BY - 7.4], [BX[0] - .9, BY - 8]], s)); q.drawImage(difuso(14, '#000', 0, 0, (k) => k.fill(z)), 0, 0, W, H); a.drawImage(t, 0, 0);
        b.save(); b.scale(er, er); b.fillStyle = 'rgb(128,0,255)'; b.fill(z); b.restore(); }
      const punt = (pts, s) => { a.save(); a.setLineDash([7, 4]); trazo(camino(pts, s, false), claro, gp); a.restore(); };
      const tapa = (x0, x1, y, al, s, cae = 0) => { const p = camino([[x0, y], [x1, y + cae], [x1 + .1, y + cae - al + .5], [x1 - .4, y + cae - al, x1 - .9, y + cae - al], [x0 + .7, y - al], [x0 + .1, y - al, x0, y - al + .6]], s); capa(p, F, marco()); trazo(camino([[x0, y], [x1, y + cae]], s, false), oscuro, 3, 100); punt([[x0 + .45, y - .4], [x0 + .45, y - al + .5], [x1 - .4, y + cae - al + .5], [x1 - .4, y + cae - .3]], s); };
      for (const s of [-1, 1]) {
        if (tipoB === 'ribete') { const p = camino([[BX[0], BY + .55], [BX[1], BY + .95], [BX[1], BY - .25], [BX[0], BY - .65]], s); capa(p, F, { h: 160, sombra: .45, borde: .25, sy: 3 }); trazo(camino([[BX[0] + .1, BY - .05], [BX[1] - .1, BY + .35]], s, false), 'rgba(0,0,0,.75)', 3.4, 80); }
        if (tipoB === 'inclinado') tapa(BX[0] + .2, BX[1] + .2, BY + 2.6, 4.6, s, -3.6);
        if (tipoB === 'parche') { const x0 = BX[0] - .4, x1 = BX[1] + .5, y1 = BY + 1.6, y0 = y1 - 15.4; capa(camino([[x0, y1], [x1, y1 + .4], [x1 + .4, y0 + 2], [x1 + .3, y0, x1 - 1.8, y0], [x0 + 1.8, y0], [x0 - .3, y0, x0 - .3, y0 + 2]], s), F, { h: 168, sombra: .5, borde: .25, sy: 4 }); trazo(camino([[x0, y1 - 2.1], [x1, y1 - 1.7]], s, false), oscuro, 1.6, 140); punt([[x0 + .35, y1 - .2], [x0 + .15, y0 + 2], [x0 + .2, y0 + .45, x0 + 1.9, y0 + .45], [x1 - 1.8, y0 + .45], [x1 - .2, y0 + .45, x1 - .05, y0 + 2], [x1 - .35, y1 + .1]], s); }
      }
      if (d.boletero === 'si' && !dama) { const y = BY + (tipoB === 'inclinado' ? 8 : 6.4); tipoB === 'ribete' || tipoB === 'parche' ? (capa(camino([[BX[0] + 1, y + .5], [BX[1] - 2.2, y + .8], [BX[1] - 2.2, y - .2], [BX[0] + 1, y - .5]], -1), F, { h: 160, sombra: .45, borde: .25, sy: 3 }), trazo(camino([[BX[0] + 1.1, y], [BX[1] - 2.3, y + .3]], -1, false), 'rgba(0,0,0,.7)', 3, 80)) : tapa(BX[0] + 1, BX[1] - 1.6, y, 3.2, -1, tipoB === 'inclinado' ? -2.6 : .3); }
      if (cruz) { for (const y of bs) for (const x of [-4.9, 4.9]) botones.push([x, y, .95]); for (const x of [-7.4, 7.4]) botones.push([x, bs[0] + 8.6, .95]); } else bs.forEach((y) => botones.push([0, y, .95]));
      for (const [x, y] of botones) if (x >= 0) { a.strokeStyle = oscuro; a.lineWidth = 3.4; a.beginPath(); const [p, q] = u([x + .2, y]); a.moveTo(p, q); a.lineTo(p + 46 * 1, q); a.stroke(); }
    }
    return botones;
  }
  // boca de la prenda suelta: lo blanco es tela y lo negro se recorta (escote y esquinas de abajo)
  function corte(d, tipo, chaleco, c = lienzo(AN * 14, AL * 14)) {
    const M = MED[tipo], x = c.getContext('2d'), e = 14, [tx, ty] = M.T, bs = M.b[d.botones] || M.b[2], cruz = d.botones === '6', vb = chaleco ? escoteCh(M, d) : bs[0] + (cruz ? 4 : 2.2), bx = chaleco ? 0 : cruz ? -1.6 : -.6, P = (X, y) => [(X - X0) * e, (Y0 + AL - y) * e];
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000'; x.beginPath();
    if (chaleco) { x.moveTo(...P(-tx - .3, 160)); x.lineTo(...P(-tx - .2, ty - 2)); x.quadraticCurveTo(...P(-tx * .95, vb + 10), ...P(-.3, vb - .5)); x.quadraticCurveTo(...P(tx * .95, vb + 10), ...P(tx + .2, ty - 2)); x.lineTo(...P(tx + .3, 160)); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 11; x.stroke(); x.beginPath(); x.moveTo(...P(-20, d.chBajo === 'recto' ? 96.8 : 99.2)); if (d.chBajo !== 'recto') { x.lineTo(...P(-3, 95.4)); x.lineTo(...P(-1, 98.6)); x.lineTo(...P(1, 98.6)); x.lineTo(...P(3, 95.4)); } x.lineTo(...P(20, d.chBajo === 'recto' ? 96.8 : 99.2)); x.lineTo(...P(20, 80)); x.lineTo(...P(-20, 80)); x.fill(); }
    else { x.moveTo(...P(-tx, 160)); x.lineTo(...P(-tx, ty)); x.quadraticCurveTo(...P(-tx * .72, ty - 13), ...P(bx, vb - .2)); x.quadraticCurveTo(...P(tx * .72, ty - 13), ...P(tx, ty)); x.lineTo(...P(tx, 160)); x.fill(); x.strokeStyle = '#000'; x.lineWidth = 15; x.stroke(); if (!cruz) { const y = bs[bs.length - 1]; x.beginPath(); x.moveTo(...P(0, y - 4)); x.quadraticCurveTo(...P(.6, 94), ...P(4.2, 84)); x.lineTo(...P(-4.2, 84)); x.quadraticCurveTo(...P(-.6, 94), ...P(0, y - 4)); x.fill(); } }
    return c;
  }
  // zona donde el saco original trae solapas y botones: ahí se alisan para dibujar las nuevas
  function borrador(tipo) {
    const c = lienzo(AN * 10, AL * 10), x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.filter = 'blur(5px)'; x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 10; x.beginPath(); MED[tipo].orig.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo']((a - X0) * 10, (Y0 + AL - b) * 10)); x.closePath(); x.fill(); x.stroke(); return c;
  }
  return { X0, Y0, AN, AL, W, H, MED, lienzo, pintar, corte, borrador };
})();
