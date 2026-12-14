// MI SASTRERÍA: datos de la empresa y botones. Las telas propias están en telas.js.
// Todo se guarda en este navegador y se puede pasar a otro equipo con un archivo de catálogo.
const Taller = (() => {
  const CLAVE = 'disenador-taller-v1', nuevo = () => ({ nombre: 'INZALO', tel: '', mano2: '', mano3: '', botones: [], ocultos: [] });
  // materiales de botón: nombre, color con que empieza y cómo brilla
  const MAT = {
    cuerno: { n: 'Cuerno', c: '#4a2d1b' }, nacar: { n: 'Nácar', c: '#ece7dc' }, corozo: { n: 'Corozo (tagua)', c: '#7a5233' },
    metal: { n: 'Metal', c: '#c9a24e' }, forrado: { n: 'Forrado en tela', c: '' }, resina: { n: 'Resina', c: '#22242a' }
  };
  const BASE = [
    { id: 'igual', nombre: 'Al tono del traje', mat: 'resina', color: '', ag: 4 }, { id: 'cuerno', nombre: 'Cuerno café', mat: 'cuerno', color: '#4a2d1b', ag: 4 }, { id: 'cuernoN', nombre: 'Cuerno negro', mat: 'cuerno', color: '#1d1a19', ag: 4 }, { id: 'cuernoM', nombre: 'Cuerno miel', mat: 'cuerno', color: '#a0713f', ag: 4 },
    { id: 'nacar', nombre: 'Nácar', mat: 'nacar', color: '#ece7dc', ag: 4 }, { id: 'nacarG', nombre: 'Nácar gris', mat: 'nacar', color: '#7f858d', ag: 4 }, { id: 'corozo', nombre: 'Corozo (tagua)', mat: 'corozo', color: '#7a5233', ag: 2 },
    { id: 'dorado', nombre: 'Metal dorado', mat: 'metal', color: '#c9a24e', ag: 0 }, { id: 'plata', nombre: 'Metal plateado', mat: 'metal', color: '#b9bec6', ag: 0 }, { id: 'forrado', nombre: 'Forrado en la tela', mat: 'forrado', color: '', ag: 0 }];
  let T = nuevo(); try { T = { ...T, ...JSON.parse(localStorage.getItem(CLAVE) || '{}') }; } catch { }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(T)); return true; } catch { return false; } };
  const oscuro = (h, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
  const todos = () => [...T.botones, ...BASE.filter((b) => !T.ocultos.includes(b.id))];
  const de = (id) => T.botones.find((b) => b.id === id) || BASE.find((b) => b.id === id) || BASE[0];
  const agregar = (b) => { const r = { id: 'b' + Date.now().toString(36), nombre: 'Botón nuevo', ref: '', mat: 'cuerno', color: MAT.cuerno.c, ag: 4, foto: '', precio: '', hay: true, ...b }; T.botones.unshift(r); if (!guardar()) { T.botones.shift(); return null; } return r; };
  const cambiar = (id, c) => { const r = T.botones.find((b) => b.id === id); if (r) { Object.assign(r, c); guardar(); } return r; };
  const borrar = (id) => { T.botones = T.botones.filter((b) => b.id !== id); guardar(); };
  const poner = (c) => { Object.assign(T, c); guardar(); };
  // foto del botón: se recorta el centro en cuadrado
  const foto = (im) => { const s = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, 220, 220); const D = x.getImageData(70, 70, 80, 80).data, m = [0, 0, 0]; for (let i = 0; i < D.length; i += 4) for (let q = 0; q < 3; q++) m[q] += D[i + q]; return { foto: c.toDataURL('image/jpeg', .85), color: '#' + m.map((v) => Math.round(v / (D.length / 4)).toString(16).padStart(2, '0')).join('') }; };
  const tono = (b, tela) => b.color && b.mat !== 'forrado' ? b.color : oscuro(tela, b.mat === 'forrado' ? 1 : .62);
  let n = 0;
  // superficie del botón para el 3D: vetas de cuerno, capas de nácar, grano de tagua o la foto de la empresa
  function textura(b, c) {
    const N = 256, o = document.createElement('canvas'); o.width = o.height = N; const x = o.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, N, N); let s = [...b.id].reduce((a, k) => a * 31 + k.charCodeAt(0) | 0, 7); const al = () => (s = s * 1103515245 + 12345 & 0x7fffffff) / 0x7fffffff;
    if (b.foto) { if (imgs[b.id]?.complete) x.drawImage(imgs[b.id], 0, 0, N, N); return o; }
    const onda = (col, w, a) => { x.strokeStyle = col; x.lineWidth = w; x.globalAlpha = a; x.beginPath(); const y = al() * N, g = al() * 6, h = 8 + al() * 22; for (let i = -10; i <= N + 10; i += 8) x.lineTo(i, y + Math.sin(i * .02 + g) * h + Math.sin(i * .05 + g * 2) * 4); x.stroke(); };
    if (b.mat === 'cuerno') for (let i = 0; i < 46; i++) onda(i % 3 ? '#0c0605' : '#f0cfa0', 1 + al() * 11, .05 + al() * .14);
    if (b.mat === 'nacar') for (let i = 0; i < 40; i++) onda(['#ffd5e6', '#c4f0ee', '#fff7dc', '#d3d6ff', '#ffffff'][i % 5], 3 + al() * 18, .12 + al() * .14);
    if (b.mat === 'corozo') { for (let i = 0; i < 900; i++) { x.globalAlpha = .08 + al() * .16; x.fillStyle = i % 2 ? '#1a0d05' : '#ffe6c4'; x.fillRect(al() * N, al() * N, 1 + al() * 5, 1 + al() * 1.4); } for (let i = 0; i < 12; i++) onda('#1a0d05', 1 + al() * 2, .1); }
    if (b.mat === 'forrado') for (let y = 0; y < N; y += 4) for (let i = 0; i < N; i += 4) { x.globalAlpha = .16; x.fillStyle = (i + y) % 8 ? '#000' : '#fff'; x.fillRect(i, y, 3, 2); }
    x.globalAlpha = 1; return o;
  }
  const imgs = {}, cargar = () => Promise.all(T.botones.filter((b) => b.foto).map((b) => new Promise((ok) => { if (imgs[b.id]?.src === b.foto) return ok(); const i = new Image(); i.onload = i.onerror = ok; i.src = b.foto; imgs[b.id] = i; })));
  const firma = (id) => { const b = de(id); return [b.id, b.mat, b.color, b.ag, b.foto?.length || 0].join(); };
  // dibujo del botón para las listas
  function dibujo(b, tela) {
    const c = tono(b, tela), u = 'bt' + n++, cl = oscuro(c, 1.5), os = oscuro(c, .6), ag = { 4: [[-5, -5], [5, -5], [-5, 5], [5, 5]], 2: [[-5, 0], [5, 0]], 0: [] }[b.ag] || [];
    const veta = b.mat === 'cuerno' ? `<path d="M6 24c12-9 26 6 46-5M5 34c16-6 28 7 50-3M12 44c12-5 22 5 36-2" stroke="${cl}" stroke-width="3" fill="none" opacity=".5"/>` : b.mat === 'nacar' ? `<path d="M8 22c14 8 26-8 44 4" stroke="#f3c6dc" stroke-width="7" fill="none" opacity=".45"/><path d="M7 38c14-8 28 8 46-2" stroke="#b5e3e6" stroke-width="7" fill="none" opacity=".5"/>` : b.mat === 'corozo' ? `<circle cx="30" cy="30" r="20" fill="none" stroke="${os}" opacity=".35"/><circle cx="30" cy="30" r="15" fill="none" stroke="${os}" opacity=".3"/>` : '';
    return `<svg viewBox="0 0 60 60" aria-hidden="true"><defs><radialGradient id="${u}" cx=".34" cy=".28" r=".95"><stop offset="0" stop-color="${b.mat === 'metal' ? '#fff' : cl}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${os}"/></radialGradient><clipPath id="${u}c"><circle cx="30" cy="30" r="25"/></clipPath></defs><circle cx="31" cy="33" r="25" fill="#0003"/><g clip-path="url(#${u}c)">${b.foto ? `<image href="${b.foto}" x="5" y="5" width="50" height="50"/>` : `<circle cx="30" cy="30" r="25" fill="url(#${u})"/>${veta}${b.mat === 'metal' || b.mat === 'forrado' ? `<circle cx="30" cy="30" r="20" fill="none" stroke="${os}" opacity=".4"/>` : `<circle cx="30" cy="30" r="18.5" fill="none" stroke="${os}" stroke-width="2.4" opacity=".55"/>`}`}</g>${b.foto ? '' : ag.map(([x, y]) => `<circle cx="${30 + x}" cy="${30 + y}" r="2.5" fill="#0b0b0d"/>`).join('') + (b.ag === 4 ? `<path d="M25 25l10 10M35 25L25 35" stroke="${oscuro(c, .45)}" stroke-width="1.6"/>` : '')}</svg>`;
  }
  // todo el catálogo en un archivo, para otro equipo o como copia de seguridad
  const exportar = () => JSON.stringify({ tipo: 'catalogo-sastreria', v: 1, taller: T, telas: Telas.lista });
  async function importar(txt) {
    const r = JSON.parse(txt); if (r.tipo !== 'catalogo-sastreria') throw Error('otro archivo'); const hex = (v) => /^#[0-9a-f]{6}$/i.test(v), im = (v) => typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(v), id = (v) => /^[\w-]{1,30}$/.test(v), num = (v, a, b, o) => Number.isFinite(+v) && v !== '' ? Math.max(a, Math.min(b, +v)) : o, tx = (v, l = 60) => String(v ?? '').slice(0, l);
    const bot = (Array.isArray(r.taller?.botones) ? r.taller.botones : []).filter((b) => id(b.id)).map((b) => ({ id: b.id, nombre: tx(b.nombre), ref: tx(b.ref), mat: MAT[b.mat] ? b.mat : 'resina', color: hex(b.color) ? b.color : '#22242a', ag: [0, 2, 4].includes(+b.ag) ? +b.ag : 4, foto: im(b.foto) ? b.foto : '', precio: num(b.precio, 0, 1e9, ''), hay: b.hay !== false }));
    const tel = (Array.isArray(r.telas) ? r.telas : []).filter((q) => id(q.id) && im(q.foto) && hex(q.color)).map((q) => ({ id: q.id, nombre: tx(q.nombre), ref: tx(q.ref), foto: q.foto, fx: num(q.fx, .05, 1, .8), fy: num(q.fy, .05, 1, .8), cm: num(q.cm, 2, 60, 10), giro: num(q.giro, 0, 175, 0), tono: num(q.tono, .5, 1.6, 1), color: q.color, mat: CAT.material.some((m) => m[0] === q.mat) ? q.mat : '', comp: tx(q.comp), precio: num(q.precio, 0, 1e9, ''), hay: q.hay !== false }));
    const antes = JSON.stringify(T); T = { ...nuevo(), ...T, nombre: tx(r.taller?.nombre) || T.nombre, tel: tx(r.taller?.tel) || T.tel, mano2: num(r.taller?.mano2, 0, 1e9, T.mano2), mano3: num(r.taller?.mano3, 0, 1e9, T.mano3), botones: [...bot, ...T.botones.filter((b) => !bot.some((q) => q.id === b.id))] };
    if (!guardar() || !(await Telas.sumar(tel))) { T = JSON.parse(antes); guardar(); throw Error('lleno'); } return { botones: bot.length, telas: tel.length };
  }
  return { get datos() { return T; }, MAT, BASE, todos, de, agregar, cambiar, borrar, poner, foto, tono, dibujo, textura, cargar, firma, exportar, importar };
})();
