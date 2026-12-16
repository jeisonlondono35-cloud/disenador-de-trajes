{
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const CLAVE = 'disenador-trajes-v1';
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch { return {}; } };
  const base = {
    ...CUERPOS.caballero, cuerpo: 'caballero', piel: '#cf9468', peinado: 'lado', colorPelo: '#3d2718', barba: 'no', foto: '', cara: null, mascara: '', recorte: null, pielFoto: '', ancho: 1, largoPelo: 1, fz: 1, fx: 0, fy: 0, lados: {}, sienes: 'auto', propia: '', persona: '', boton: 'igual', clima: 'templado', gusto: 'medio', rostro: 'base', pose: 'natural', fondo: 'ocasion', colorFondo: '#b4c2d2', hora: 'dia', barriga: 0,
    ocasion: 'boda', saco: 'abierto', ...OCASIONES.boda.looks[0][1], ...Detalles.BASE, ...Prendas3D.BASE, nombre: '', tel: '', entrega: '', notas: ''
  };
  const guardado = leer(), ini = window.claude?.hot?.data;
  let d = { ...base, ...(ini?.d || guardado.actual || { persona: 'p2', boton: 'cuerno' }) }, lista = guardado.lista || [], tab = ini?.tab || 'traje', vista = 'todo', modo = '3d', trazo = false;
  if (d.pose === 'bolsillo') d.pose = 'boton'; // esa pose se reemplazó
  let quieto = false; try { quieto = localStorage.getItem('disenador-quieto') === '1'; } catch { }
  // ajustes de lectura: se recuerdan en este equipo; si el sistema pide más contraste, se respeta
  const pide = (q) => matchMedia(q).matches; 
  let lectura = { texto: '1', letra: 'normal', blancos: 'normal', tema: 'auto', voz: 'no', contraste: pide('(prefers-contrast: more)') ? 'alto' : 'normal' }; try { lectura = { ...lectura, ...JSON.parse(localStorage.getItem('disenador-lectura') || '{}') }; } catch { }
  const leerComo = () => { const h = document.documentElement; h.style.setProperty('--texto', lectura.texto); h.classList.toggle('contraste', lectura.contraste === 'alto'); h.classList.toggle('legible', lectura.letra === 'legible'); h.classList.toggle('grandes', lectura.blancos === 'grandes'); h.classList.toggle('crecida', +lectura.texto >= 1.3 || (lectura.blancos === 'grandes' && lectura.letra === 'legible')); if (lectura.tema === 'auto') h.style.removeProperty('color-scheme'); else h.style.colorScheme = lectura.tema === 'claro' ? 'light' : 'dark'; }; leerComo();
  const moverse = () => { Vista3D.quieto = quieto; document.documentElement.classList.toggle('quieto', quieto); }; moverse();
  // la app es solo para hombres: los diseños viejos se ajustan a lo que hay en el catálogo
  const hombre = (x) => { const y = { ...x }; y.lados = { ...(y.lados || (y.perfil && { ['t' + (y.perfil.cara[1][0] - y.perfil.cara[234][0] > (y.perfil.cara[454][0] - y.perfil.cara[234][0]) / 2 ? 'd' : 'i')]: y.perfil })) }; for (const k in y.lados) y.lados[k].sg = k[1] === 'd' ? 1 : -1; delete y.perfil; if (y.cuerpo !== 'caballero') Object.assign(y, CUERPOS.caballero, { cuerpo: 'caballero' }); for (const k of ['zapato', 'colorZapato', 'suela', 'peinado']) if (!(k === 'peinado' && (y.mascara || y.persona) && y[k] === 'foto') && !CAT[k].some((o) => o[0] === y[k]) && !(k === 'colorZapato' && /^#/.test(y[k]))) y[k] = k === 'peinado' ? 'lado' : CAT[k][0][0]; return y; };
  d = hombre(d); lista = lista.map((g) => ({ ...g, d: hombre({ ...base, ...g.d }) }));
  // los diseños sin foto hechos antes de tener personas reales empiezan con una
  const estrena = !guardado.v && !d.foto && !d.persona && d.rostro === 'base'; if (estrena) d.persona = 'p2';
  const historia = [];
  window.claude?.hot?.snapshot?.(() => ({ d, tab }));

  const marca = () => { const n = Taller.datos.nombre || 'INZALO', b = $('h1 b'); if (b.textContent !== n) b.textContent = n; $('h1').classList.toggle('otra', n.toUpperCase() !== 'INZALO'); };
  const TABS = [['traje', 'El traje'], ['cliente', 'Persona'], ['ocasion', 'Ocasión'], ['ficha', 'Pedido'], ['guardados', 'Guardados'], ['sastreria', 'Mi sastrería']], PASOS = 4;
  let parte = ''; // pedazo del traje que se está cambiando; vacío = la lista completa
  const laParte = () => PARTES.find((q) => q.id === parte);
  const nom = (k, v = d[k]) => (CAT[k].find((o) => o[0] === v) || ['', /^#/.test(v) ? `A la medida (${v})` : ''])[1];
  // telas subidas por la empresa
  const telaMia = () => d.propia && Telas.lista.find((r) => r.id === d.propia), nomTela = () => telaMia()?.nombre || nom('tela') || 'Color de la muestra';
  const ligero = (x) => { if (!x.persona) return x; const y = { ...x }; for (const k of ['foto', 'cara', 'mascara', 'recorte']) y[k] = base[k]; return y; };
  const guiones = {}, traerPersona = (id) => guiones[id] ||= new Promise((ok, mal) => { if (window.PERSONA?.[id]) return ok(window.PERSONA[id]); const s = document.createElement('script'); s.src = `modelos/persona-${id}.js`; s.onload = () => ok(window.PERSONA[id]); s.onerror = () => { delete guiones[id]; mal(); }; document.head.append(s); });
  const vestir = async (x, entera) => { if (!x.persona || (x.foto && !entera)) return x; try { const f = await traerPersona(x.persona); return { ...x, ...(entera ? f : Object.fromEntries(['foto', 'cara', 'mascara', 'recorte'].map((k) => [k, f[k]]))), rostro: 'base' }; } catch { return { ...x, persona: '' }; } };
  const persistir = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ v: 11, actual: ligero(d), lista: lista.map((g) => ({ ...g, d: ligero(g.d) })) })); return true; } catch { return false; } };
  let reloj; const avisar = (t, ms = 2800) => { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove('ver'), ms); };
  const recordar = () => { historia.push(JSON.stringify(d)); if (historia.length > 50) historia.shift(); };

  // --- controles reutilizables ---
  const pr = (c) => `aria-pressed="${!!c}"`;
  const bot = (k, v, dentro, cls = '') => `<button type="button" class="${cls}" data-k="${k}" data-v="${v}" ${pr(d[k] === v)}>${dentro}</button>`;
  const texto = (k, t) => `<div><h3>${t}</h3><div class="op a">${CAT[k].map(([v, n, s]) => bot(k, v, `<span>${n}</span>${s ? `<small>${s}</small>` : ''}`)).join('')}</div></div>`;
  // cualquier color, además de los del catálogo
  const LIBRES = ['tela', 'forro', 'vivo', 'colorPantalon', 'colorCorbata', 'camisa', 'colorChaleco', 'colorZapato', 'panuelo', 'flor', 'iniHilo', 'ojal', 'puntada', 'hiloBoton'], libre = (k) => { const si = /^#/.test(d[k]) && !CAT[k].some((o) => o[0] === d[k]) && !(k === 'tela' && d.propia); return `<label class="libre${si ? ' si' : ''}"><input type="color" data-libre="${k}" value="${/^#/.test(d[k]) ? d[k] : '#1f2d4d'}">${si ? 'Color a la medida' : 'Otro color'}</label>`; };
  const ilustrado = (k, t) => `<div><h3>${t}</h3><div class="op b">${CAT[k].map(([v, n, s]) => bot(k, v, Detalles.dibujo(k, v) + `<span>${n}</span>${s ? `<small>${s}</small>` : ''}`, 'img ilu')).join('')}</div></div>`;
  const favorece = () => { const L = Sugerir.favorecen(d); return `<div class="con fav"><h3>${d.nombre.trim() ? `Lo que le favorece a ${esc(d.nombre.trim().split(' ')[0])}` : 'Lo que le favorece'}</h3><p class="sub">Según el tono de su piel y el color de su pelo.</p><div class="op fa">${L.map((q) => bot(q.k, q.v, `<i style="background:${q.v}"></i><span><b>${q.t}: ${q.n.toLowerCase()}</b><small>${q.por}</small></span>`)).join('')}</div></div>`; };
  const color = (k, t) => `<div><h3>${t}</h3><div class="mue">${CAT[k].map(([v, n]) => bot(k, v, `<i style="background:${v[0] === '#' ? v : v === 'igual' ? d.tela : v === 'forro' ? d.forro : 'linear-gradient(135deg,#fff 46%,#b3283f 47% 53%,#fff 54%)'}"></i>${n}`)).join('')}${LIBRES.includes(k) ? libre(k) : ''}</div></div>`;
  const mini = (k, t, caja, extra = {}) => `<div><h3>${t}</h3><div class="op b">${CAT[k].map(([v, n]) => bot(k, v, figura({ ...d, ...extra, [k]: v }, { vista: caja, plano: 1, alt: n }) + `<span>${n}</span>`, 'img')).join('')}</div></div>`;

  const LADOS = [['pi', 'Perfil izquierdo'], ['ti', 'Medio giro izquierda'], ['td', 'Medio giro derecha'], ['pd', 'Perfil derecho']];
  const guia = (k) => { const s = k[1] === 'd' ? '' : ' transform="translate(64 0) scale(-1 1)"'; return `<svg viewBox="0 0 64 64" aria-hidden="true"><g${s} fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${k[0] === 'p' ? '<path d="M24 56v-9c-8-4-12-11-12-19C12 16 21 8 32 8c9 0 14 6 15 14l5 8-4 2 1 4-2 2 1 5c0 3-3 4-8 3v10M27 28c-3-2-6 0-5 4s4 4 6 2"/>' : '<path d="M24 56V45c-6-4-10-10-10-18C14 16 22 8 33 8s17 8 17 18l1 7-2 5c-1 7-7 11-12 11h-2v7M17 27c-4-1-5 2-4 5s3 4 5 3M30 26h4M44 26h3M41 27l2 7h-3M34 40c3 2 6 2 9 0"/>'}</g></svg>`; };
  const lados = () => `<div><h3>Fotos de los lados <small>(opcional)</small></h3><div class="foto"><label>Agregar fotos de lado<input type="file" id="fotoLados" accept="image/*" multiple></label></div>
        <div class="caras">${LADOS.map(([k, n]) => { const v = d.lados?.[k], mal = v && Vista3D.descartadas.includes(k); return `<div class="${v ? 'hay' : ''}"><div>${v ? `<img src="${v.foto}" alt="${n}">` : guia(k)}</div><span>${n}</span>${v ? `${mal ? '<small>No cuadra con la de frente</small>' : ''}<button type="button" data-quitar="${k}" aria-label="Quitar ${n.toLowerCase()}">Quitar</button>` : '<small>Falta</small>'}</div>`; }).join('')}</div>
        <p class="sub">Elige las que tengas; la app reconoce sola hacia dónde mira cada una. Misma luz, pared lisa, cámara a la altura de los ojos, pelo detrás de la oreja y boca cerrada.</p></div>`;
  let armado = null;
  // capas del traje que se pueden ver en 3D, de afuera hacia adentro
  let deEspaldas = false; const CAPAS = () => [['cerrado', 'Cerrado'], ['abierto', 'Abierto'], ['interior', 'Interior'], ...(d.pieza === '3' ? [['sin', 'Chaleco']] : []), ['camisa', 'Camisa'], ['capas', 'Por capas']];
  // --- caras de clientes: cada cara armada queda en este equipo para volver a usarla (IndexedDB, porque las fotos pesan) ---
  const DE_CARA = ['foto', 'cara', 'mascara', 'recorte', 'pielFoto', 'ancho', 'largoPelo', 'lados', 'sienes', 'piel', 'peinado', 'colorPelo', 'barba'];
  let caras = []; const base1 = new Promise((ok) => { try { const r = indexedDB.open('disenador-caras', 1); r.onupgradeneeded = () => r.result.createObjectStore('caras', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } });
  const almacen = async (modoDb, fn) => { const b = await base1; if (!b) return null; return new Promise((ok) => { try { const q = fn(b.transaction('caras', modoDb).objectStore('caras')); q.onsuccess = () => ok(q.result ?? true); q.onerror = () => ok(null); } catch { ok(null); } }); };
  const guardarCara = async () => { if (!d.cara || !d.mascara || d.persona) return; const v = caras.find((c) => c.f.foto === d.foto), f = JSON.parse(JSON.stringify(Object.fromEntries(DE_CARA.map((k) => [k, d[k]])))), c = { id: v?.id || Date.now(), nombre: v?.nombre || d.nombre || '', f }; if (v && JSON.stringify(v) === JSON.stringify(c)) return; if (await almacen('readwrite', (s) => s.put(c))) caras = [c, ...caras.filter((q) => q.id !== c.id)].sort((a, b) => b.id - a.id); };
  const nomCara = (c) => c.nombre || 'Cara ' + (caras.length - caras.indexOf(c));
  const galeria = () => caras.length ? `<div><h3>Caras de clientes</h3><div class="op c">${caras.map((c) => `<div><button type="button" class="img" data-carag="${c.id}" ${pr(c.f.foto === d.foto)}><img src="${c.f.foto}" alt=""><span>${esc(nomCara(c))}</span></button><button type="button" class="chico" data-caraborra="${c.id}" aria-label="Borrar ${esc(nomCara(c))}">Borrar</button></div>`).join('')}</div><p class="sub">Cada cara que armas queda guardada solo en este equipo. Bórrala si el cliente lo pide.</p></div>` : '';
  // lo menos usado queda en un desplegable, para no llenar la pantalla
  const abiertos = new Set(), mas = (id, t, dentro) => `<details class="mas" data-mas="${id}" ${abiertos.has(id) ? 'open' : ''}><summary>${t}</summary><div>${dentro}</div></details>`;
  const titulo = (t, s) => `<div><h2 tabindex="-1">${t}</h2>${s ? `<p class="sub">${s}</p>` : ''}</div>`;
  const lista3 = (k, t, ops, ig) => `<div><h3>${t}</h3><div class="op a">${ops.map(([v, n, s]) => `<button type="button" data-k="${k}" data-v="${v}" ${pr((d[k] || ig) === v)}><span>${n}</span><small>${s}</small></button>`).join('')}</div></div>`;
  const pesos = (v) => '$ ' + Math.round(v).toLocaleString('es-CO');
  const mia = () => d.foto && !d.persona; // la cara viene de una foto del cliente
  const eligeTela = () => { const l = Telas.lista.filter((q) => q.hay !== false || q.id === d.propia); return `<div><h3>Telas de la empresa</h3>${l.length ? `<div class="op c">${l.map((q) => `<button type="button" class="img" data-propia="${q.id}" ${pr(d.propia === q.id)}><img src="${q.foto}" alt="" style="filter:brightness(${q.tono})"><span>${esc(q.nombre)}</span>${q.ref || q.precio ? `<small>${esc([q.ref, q.precio && pesos(q.precio) + ' el metro'].filter(Boolean).join(', '))}</small>` : ''}</button>`).join('')}</div>` : '<p class="sub">Todavía no hay telas propias. Súbelas una vez y quedan listas para todos los clientes.</p>'}<div class="acc" style="margin-top:12px"><button type="button" data-tab="sastreria">${l.length ? 'Administrar telas' : 'Subir telas de la empresa'}</button></div></div>`; };
  const eligeBoton = () => `<div><h3>Material del botón</h3><div class="op c">${Taller.todos().filter((b) => b.hay !== false || b.id === d.boton).map((b) => `<button type="button" class="img bt" data-k="boton" data-v="${b.id}" ${pr((d.boton || 'igual') === b.id)}>${Taller.dibujo(b, d.tela)}<span>${esc(b.nombre)}</span>${b.ref ? `<small>${esc(b.ref)}</small>` : ''}</button>`).join('')}</div><div class="acc" style="margin-top:12px"><button type="button" data-tab="sastreria">Administrar botones</button></div></div>`;
  const campo = (a, id, k, n, v, tipo = 'text') => `<label>${n}<input type="${tipo}" ${tipo === 'number' ? 'min="0" step="any" inputmode="decimal"' : 'maxlength="60"'} id="${a}-${k}" data-${a}="${k}" data-id="${id}" value="${esc(v ?? '')}"></label>`;
  let edita = ''; // botón propio que se está editando
  const letras = () => d.nombre.trim().split(/\s+/).filter((p) => p && !/^(de|del|la|las|los|y)$/i.test(p)).slice(0, 3).map((p) => p[0].toUpperCase()).join('');
  const bordado = () => Detalles.muestra(d, Taller.datos.nombre);
  const PANEL = {
    cliente: () => `${titulo('¿Para quién es el traje?', 'Sube la foto del cliente o elige un modelo que se le parezca. El traje se ajusta a esa persona.')}
      <div><h3>Con la foto del cliente</h3><div class="foto"><label>${mia() ? 'Cambiar foto de frente' : 'Subir fotos'}<input type="file" id="foto" accept="image/*" multiple></label>${Camara.hay() ? '<button type="button" data-a="camara">Usar la cámara</button>' : ''}${mia() ? '<button type="button" data-a="quitarFoto">Quitar todo</button>' : ''}</div>
      <p class="sub">Las fotos se quedan en este dispositivo; no se envían a ningún lado. Basta una de frente, con boca cerrada, buena luz y sin lentes. La cámara te dice cómo ponerte y toma la foto sola. Con las de los lados la cabeza sale más parecida: puedes elegir todas juntas.</p>
      ${mia() && avisosFoto.length ? `<div class="con"><h3>Para que quede más parecida</h3><ul>${avisosFoto.map((t) => `<li>${t}</li>`).join('')}</ul></div>` : ''}${mia() ? `<div class="med">${(d.cara && modo === '3d' ? [['ancho', 'Ancho del rostro', .88, 1.2, .01]] : [['fz', 'Tamaño', .6, 4, .02], ['fx', 'Mover a los lados', -140, 140, 1], ['fy', 'Mover arriba o abajo', -140, 140, 1]]).map(([k, n, a, z, p]) => `<label><span>${n}</span><input type="range" id="${k}" data-n="${k}" min="${a}" max="${z}" step="${p}" value="${d[k]}"></label>`).join('')}</div>` : ''}</div>
      ${mia() && d.cara && d.mascara ? lados() : ''}
      ${galeria()}
      <div><h3>${mia() ? 'O usar un modelo' : 'Con un modelo'}</h3><div class="op c gente">${CAT.persona.map(([v, n, s]) => `<button type="button" class="img" data-persona="${v}" ${pr(d.persona === v)}><img src="${window.CARITAS?.[v] || ''}" alt=""><span>${n}</span><small>${s}</small></button>`).join('')}</div><p class="sub">Son personas creadas por computador: no existen, así que puedes mostrarlas sin pedirle permiso a nadie.</p></div>
      <div><h3>Contextura</h3><div class="op a">${CONTEXTURAS.map(([n, c], i) => `<button type="button" data-ctx="${i}" ${pr(Object.keys(c).every((k) => d[k] === c[k]))}><span>${n}</span></button>`).join('')}</div></div>
      ${mas('medidas', 'Medidas exactas', `<div class="med">${modo === '3d' ? `<label><span>Vientre</span><input type="range" id="barriga" data-n="barriga" min="0" max="12" step=".5" value="${d.barriga}"></label>` : ''}${MEDIDAS.map(([k, n, a, z]) => `<label><span>${n}</span><span><input type="number" id="n-${k}" data-n="${k}" min="${a}" max="${z}" value="${d[k]}" aria-label="${n} en centímetros"> cm</span><input type="range" id="r-${k}" data-n="${k}" min="${a}" max="${z}" value="${d[k]}" aria-label="${n}"></label>`).join('')}</div>`)}
      ${mas('pelo', 'Piel, pelo y barba', `${d.pielFoto ? `<div><h3>Tono de cuello y manos</h3><div class="mue">${bot('piel', d.pielFoto, `<i style="background:${d.pielFoto}"></i>Igual a la foto`)}${CAT.piel.map(([v, n]) => bot('piel', v, `<i style="background:${v}"></i>${n}`)).join('')}</div></div>` : color('piel', 'Tono de piel')}${d.foto && modo !== '3d' ? '' : (d.mascara ? `<div><h3>Peinado</h3><div class="op a">${[['foto', 'El de la foto'], ...CAT.peinado].map(([v, n]) => bot('peinado', v, `<span>${n}</span>`)).join('')}</div></div>` : texto('peinado', 'Peinado')) + (modo === '3d' && !['liso', 'foto'].includes(d.peinado) ? `<div class="med"><label><span>Largo del pelo</span><input type="range" id="largoPelo" data-n="largoPelo" min=".5" max="1.6" step=".05" value="${d.largoPelo}"></label></div>` : '') + (d.peinado === 'foto' ? (modo === '3d' ? `<div><h3>Lados del pelo</h3><div class="op a">${[['auto', 'Como en las fotos'], ['rapado', 'Rapados'], ['lleno', 'Con pelo']].map(([v, n]) => bot('sienes', v, `<span>${n}</span>`)).join('')}</div></div>` : '') : color('colorPelo', 'Color de pelo'))}${d.foto ? (d.cara ? `<div><h3>Barba</h3><div class="op a">${[['no', 'Como en la foto'], ['rasurada', 'Sin barba añadida']].map(([v, n]) => bot('barba', v, `<span>${n}</span>`)).join('')}</div></div>` : '') : texto('barba', 'Barba')}`)}
      ${mas('gafas', 'Gafas', `<p class="sub">Si el cliente usa gafas, pónselas aquí: en la foto es mejor que salga sin ellas.</p>${ilustrado('gafas', 'Forma')}${d.gafas === 'no' ? '' : color('colorGafas', 'Marco') + texto('lente', 'Lente')}`)}
      ${modo === '3d' ? mas('pose', 'Pose', texto('pose', 'Cómo está parado')) : ''}
      ${mas('otros', 'Otros modelos de cabeza', `<div class="op c">${CAT.rostro.map(([v, n]) => `<button type="button" class="img" data-k="rostro" data-v="${v}" ${pr(!d.foto && d.rostro === v)}><img src="${window.CARITAS?.[v] || ''}" alt=""><span>${n}</span></button>`).join('')}</div>`)}`,

    ocasion: () => { const S = Sugerir.lista(d); return `${titulo('¿A dónde va a ir?', 'Cambia el lugar y los consejos. Tu traje se queda como lo hiciste.')}
      <div><h3>La ocasión</h3><div class="op a">${Object.entries(OCASIONES).map(([v, o]) => `<button type="button" data-oc="${v}" ${pr(d.ocasion === v)}><span>${o.n}</span><small>${o.t}</small></button>`).join('')}</div></div>
      ${lista3('clima', 'El clima', Sugerir.CLIMA, 'templado')}${lista3('gusto', 'El gusto del cliente', Sugerir.GUSTO, 'medio')}
      ${modo === '3d' ? mas('lugar', 'Lugar y hora', texto('hora', 'Hora') + texto('fondo', 'Fondo') + (d.fondo === 'estudio' ? color('colorFondo', 'Color del fondo') : '')) : ''}
      <h3>${d.nombre.trim() ? `Lo que le conviene a ${esc(d.nombre.trim().split(' ')[0])}` : 'Lo que le conviene a tu traje'}</h3><p class="sub" style="margin-top:-8px">Para ${Sugerir.describe(d)}. Ocasión: ${OCASIONES[d.ocasion].n.toLowerCase()}. Cada consejo cambia una sola cosa: tu traje se queda como lo hiciste.</p>
      ${(() => { const A = Sugerir.ajustes(d), ya = A.filter((q) => q.ya), no = A.filter((q) => !q.ya), G = { estilo: 'Corte', tela: 'Color del traje', solapa: 'Solapa', botones: 'Botones', pantalon: 'Pantalón', ruedo: 'Ruedo', patron: 'Dibujo de la tela', pieza: 'Piezas', material: 'Tejido', cuello: 'Cuello', raso: 'Solapa', zapato: 'Zapatos', flor: 'Flor', anchoCorbata: 'Ancho de la corbata', camisa: 'Camisa', colorCorbata: 'Corbata' }, val = (q) => (CAT[q.k]?.find((o) => String(o[0]) === String(q.v)) || [])[1] || q.v, mu = (q) => /^#/.test(q.v) ? `<i style="background:${q.v}"></i>` : '';
        return `<div class="aju">${no.map((q) => `<div class="aj"><span class="txt"><small>${G[q.k] || ''}</small><b>${mu(q)}${esc(val(q))}</b><span>${esc(q.por)}</span></span><button type="button" data-k="${q.k}" data-v="${q.v}" aria-label="Poner ${esc(val(q).toLowerCase())}">Ponerlo</button></div>`).join('')}</div>
        ${ya.length ? `<div class="ajya"><h3>Tu traje ya lo cumple</h3><ul>${ya.map((q) => `<li><b>${G[q.k] || ''}: ${esc(val(q).toLowerCase())}.</b> ${esc(q.por)}</li>`).join('')}</ul></div>` : ''}${no.length ? '' : '<p class="sub">Tu traje ya sigue todos los consejos para esta persona y esta ocasión.</p>'}`; })()}`; },

    traje: () => parte ? `<div class="parte"><button type="button" class="vuelve" data-parte="">Todo el traje</button>${titulo(laParte().n, laParte().q)}</div>${PEDAZO[parte]()}` : `${titulo('Toca lo que quieras cambiar', 'En la persona o en esta lista. Cada cambio se ve de una vez.')}
      <div class="dos" role="group" aria-label="Piezas">${CAT.pieza.map(([v, n, s]) => bot('pieza', v, `<b>${n}</b><small>${s}</small>`)).join('')}</div>
      <div class="lista">${PARTES.map((q) => { const [f, v] = RESUMEN[q.id](); return `<button type="button" data-parte="${q.id}"><i>${f}</i><span><b>${q.n}</b><small>${v}</small></span></button>`; }).join('')}</div>${cons()}`,

    ficha: () => `${titulo(Taller.datos.nombre ? `Pedido, ${esc(Taller.datos.nombre)}` : 'Pedido', 'Revisa, completa los datos del cliente y guarda el diseño.')}
      <div class="form">${[['nombre', 'Cliente', 'text'], ['tel', 'Teléfono', 'tel'], ['entrega', 'Fecha de entrega', 'date']].map(([k, n, t]) => `<label>${n}<input type="${t}" id="${k}" data-t="${k}" value="${esc(d[k])}"></label>`).join('')}<label class="todo">Notas para el sastre<textarea id="notas" data-t="notas">${esc(d.notas)}</textarea></label></div>
      <div class="acc noimp"><button type="button" class="pri" data-a="guardar">Guardar diseño</button><button type="button" data-a="copiar">Copiar pedido</button>${window.top === window.self ? '<button type="button" data-a="imprimir">Imprimir o guardar PDF</button>' : ''}</div>
      ${filas().map(([t, f]) => `<div><h3>${t}</h3><dl>${f.map(([a, v]) => `<div><dt>${a}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>`).join('')}<p class="sub">Los metros de tela son una guía, para tela de 1,50 m de ancho. El sastre confirma.</p>${cons()}`,

    guardados: () => `${titulo('Diseños guardados', 'Se guardan solo en este navegador.')}${lista.length ? `<div class="gua">${lista.map((g, i) => `<article>${figura(g.d, { escena: OCASIONES[g.d.ocasion], alt: 'Diseño guardado' })}<div><h3>${esc(g.d.nombre || 'Sin nombre')}</h3><p>${OCASIONES[g.d.ocasion].n}, ${esc(g.f)}</p><button type="button" data-abrir="${i}" aria-label="Abrir diseño de ${esc(g.d.nombre || 'cliente sin nombre')}, ${esc(g.f)}">Abrir</button><button type="button" data-borrar="${i}" aria-label="Borrar diseño de ${esc(g.d.nombre || 'cliente sin nombre')}, ${esc(g.f)}">Borrar</button></div></article>`).join('')}</div>` : '<p>Todavía no hay diseños. Usa Guardar para comparar varias opciones del mismo cliente.</p>'}`,

    sastreria: () => { const r = telaMia(), b = Taller.datos.botones.find((q) => q.id === edita), D = Taller.datos; return `${titulo('Mi sastrería', 'Aquí la empresa maneja sus telas, botones y precios. Lo que marques como agotado deja de ofrecerse.')}
      <div><h3>Telas</h3><div class="foto"><label>Subir fotos de telas<input type="file" id="fotoTela" accept="image/*" multiple></label></div><p class="sub">Toma la foto de frente, con la tela estirada y sin sombras. La app la repite sobre el traje sin que se note el corte.</p>
      ${Telas.lista.length ? `<div class="op c">${Telas.lista.map((q) => `<button type="button" class="img" data-propia="${q.id}" ${pr(d.propia === q.id)}><img src="${q.foto}" alt="" style="filter:brightness(${q.tono})"><span>${esc(q.nombre)}</span><small>${q.hay === false ? 'Agotada' : esc(q.ref || 'Disponible')}</small></button>`).join('')}</div>` : ''}
      ${r ? `<div class="conf"><h3>Editar: ${esc(r.nombre)}</h3><div class="form">${[['nombre', 'Nombre de la tela'], ['ref', 'Referencia o proveedor'], ['comp', 'Composición']].map(([k, n]) => `<label>${n}<input type="text" maxlength="40" id="tela-${k}" data-f="${k}" value="${esc(r[k])}"></label>`).join('')}<label>Precio por metro, en pesos<input type="number" min="0" inputmode="decimal" id="tela-precio" data-f="precio" value="${esc(r.precio)}"></label><label>Tejido<select id="tela-mat" data-f="mat"><option value="">El que esté elegido</option>${CAT.material.map(([v, n]) => `<option value="${v}" ${r.mat === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      <div class="med">${[['cm', 'Cuántos cm de tela salen en la foto', 2, 60, .5, ' cm'], ['giro', 'Girar el dibujo', 0, 175, 5, '°'], ['tono', 'Más oscura o más clara', .5, 1.6, .05, '']].map(([k, n, a, z, p, u]) => `<label><span>${n}</span><span data-dice="${k}">${k === 'tono' ? Math.round(r[k] * 100) + '%' : r[k] + u}</span><input type="range" id="tela-${k}" data-f="${k}" min="${a}" max="${z}" step="${p}" value="${r[k]}"></label>`).join('')}</div><div class="acc"><button type="button" data-telahay="${r.id}">${r.hay === false ? 'Marcar disponible' : 'Marcar agotada'}</button><button type="button" data-telaborra="${r.id}">Borrar esta tela</button></div></div>` : ''}</div>
      <div><h3>Botones</h3><div class="foto"><label>Subir fotos de botones<input type="file" id="fotoBoton" accept="image/*" multiple></label><button type="button" data-a="botonNuevo">Agregar sin foto</button></div>
      ${D.botones.length ? `<div class="op c">${D.botones.map((q) => `<button type="button" class="img bt" data-edita="${q.id}" ${pr(edita === q.id)}>${Taller.dibujo(q, d.tela)}<span>${esc(q.nombre)}</span><small>${q.hay === false ? 'Agotado' : esc(q.ref || 'Disponible')}</small></button>`).join('')}</div>` : '<p class="sub">La foto, de frente y con el botón en el centro. También puedes crear uno con el material y el color.</p>'}
      ${b ? `<div class="conf"><h3>Editar: ${esc(b.nombre)}</h3><div class="form">${campo('bot', b.id, 'nombre', 'Nombre del botón', b.nombre)}${campo('bot', b.id, 'ref', 'Referencia', b.ref)}${campo('bot', b.id, 'precio', 'Precio por botón, en pesos', b.precio, 'number')}<label>Material<select data-bot="mat" data-id="${b.id}" id="bot-mat">${Object.entries(Taller.MAT).map(([v, m]) => `<option value="${v}" ${b.mat === v ? 'selected' : ''}>${m.n}</option>`).join('')}</select></label>${b.foto || b.mat === 'forrado' ? '' : `<label>Color<input type="color" data-bot="color" data-id="${b.id}" id="bot-color" value="${b.color}"></label>${b.mat === 'metal' ? '' : `<label>Huecos<select data-bot="ag" data-id="${b.id}" id="bot-ag">${[[4, 'Cuatro'], [2, 'Dos']].map(([v, n]) => `<option value="${v}" ${+b.ag === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`}`}</div><div class="acc"><button type="button" data-bothay="${b.id}">${b.hay === false ? 'Marcar disponible' : 'Marcar agotado'}</button><button type="button" data-botborra="${b.id}">Borrar este botón</button></div></div>` : ''}
      ${mas('muestra', 'Botones que vienen con la app', `<p class="sub" style="margin:0 0 10px">Quita los que la empresa no maneja.</p><div class="mue">${Taller.BASE.filter((q) => q.id !== 'igual').map((q) => `<button type="button" class="chec" data-oculta="${q.id}" ${pr(!D.ocultos.includes(q.id))}>${Taller.dibujo(q, d.tela)}${esc(q.nombre)}</button>`).join('')}</div>`)}</div>
      <div><h3>Empresa y precios</h3><div class="form">${campo('emp', '', 'nombre', 'Nombre de la empresa', D.nombre)}${campo('emp', '', 'tel', 'Teléfono o WhatsApp', D.tel)}${campo('emp', '', 'mano2', 'Confección de dos piezas, en pesos', D.mano2, 'number')}${campo('emp', '', 'mano3', 'Confección de tres piezas, en pesos', D.mano3, 'number')}</div><p class="sub">Con los precios, el pedido calcula el valor del traje. Si los dejas vacíos, no aparece ningún precio.</p></div>
      <div><h3>Copia del catálogo</h3><p class="sub">Guarda telas, botones y precios en un archivo, para tener una copia o pasarlos a otro equipo.</p><div class="foto"><button type="button" data-a="exportar">Guardar catálogo</button><label class="sec">Abrir catálogo<input type="file" id="catalogo" accept=".json,application/json"></label></div></div>`; }
  };
  // lo que se puede cambiar en cada pedazo: primero lo que más se usa, lo demás queda doblado
  // explica los cuatro cortes y marca el que le conviene a esta persona; tocar uno solo cambia el corte
  const cortes = () => { const [para, por] = Sugerir.corte(d); return `<div><h3>¿Qué corte te conviene?</h3><p class="sub" style="margin:-4px 0 10px">${esc(por)}</p><div class="cortes">${CAT.estilo.map(([v, n]) => { const c = Sugerir.CORTES[v]; return `<button type="button" data-k="estilo" data-v="${v}" ${pr(d.estilo === v)}><b>${n}${v === para ? '<em>Para ti</em>' : ''}</b><dl><div><dt>Hombro</dt><dd>${c.hombro}</dd></div><div><dt>Cintura</dt><dd>${c.cintura}</dd></div><div><dt>Pantalón</dt><dd>${c.pantalon}</dd></div><div><dt>Le va a</dt><dd>${c.va}</dd></div><div><dt>Evítalo</dt><dd>${c.evita}</dd></div></dl></button>`; }).join('')}</div></div>`; };
  const PEDAZO = {
    tela: () => `${color('tela', 'Color')}${telaMia() ? '' : mini('patron', 'Dibujo', '108 180 80 110', { saco: 'cerrado' })}${texto('material', 'Tejido')}${mas('favorece', 'Lo que le favorece a esta persona', favorece())}${mas('telas', 'Telas de la empresa', eligeTela())}`,
    solapa: () => `${mini('solapa', 'Forma', '112 150 176 215', { saco: 'cerrado' })}${texto('raso', 'Acabado')}${mas('ojal', 'Ojal y costura a mano', color('ojal', 'Ojal de la solapa') + color('puntada', 'Costura a mano en los bordes'))}`,
    botones: () => `${mini('botones', 'Cuántos', '105 160 190 330', { saco: 'cerrado' })}${eligeBoton()}${color('hiloBoton', 'Color del hilo')}`,
    corte: () => `${mini('estilo', 'Corte', '70 120 260 260', { saco: 'cerrado' })}${cortes()}${mas('hechura', 'Hombro, largo y mangas', texto('hombro', 'Hombro') + texto('largo', 'Largo del saco') + texto('mangaBot', 'Botones de la manga') + '<p class="sub">Va en el pedido para el sastre; en el modelo 3D no se dibuja.</p>')}${mas('abertura', 'Abertura de la espalda', ilustrado('abertura', 'Cuántas') + '<p class="sub">Va en el pedido para el sastre; en el modelo 3D no se dibuja.</p>')}`,
    bolsillos: () => `${ilustrado('bolsillo', 'Forma')}${texto('boletero', 'Bolsillo pequeño de boletos')}`,
    camisa: () => `${color('camisa', 'Color')}${texto('cuelloCamisa', 'Cuello de la camisa')}${texto('puno', 'Puño')}${d.puno === 'frances' ? texto('mancuernas', 'Mancuernas') : ''}<p class="sub">Va en el pedido para el sastre; en el modelo 3D no se dibuja.</p>`,
    corbata: () => `${mini('cuello', 'Qué lleva', '140 125 120 150')}${d.cuello === 'nada' ? '' : color('colorCorbata', 'Color')}${d.cuello === 'corbata' ? texto('patronCorbata', 'Dibujo') + texto('anchoCorbata', 'Ancho') + color('pisa', 'Pisacorbata') + texto('nudo', 'Nudo') + '<p class="sub">El nudo va en el pedido; el ancho y el pisacorbata se ven en el 3D.</p>' : ''}`,
    panuelo: () => `${color('panuelo', 'Pañuelo')}${color('flor', 'Flor en la solapa')}`,
    chaleco: () => d.pieza === '3' ? `${mini('chaleco', 'Forma', '115 160 170 265', { saco: 'sin' })}${color('colorChaleco', 'Color')}${texto('chBolsillo', 'Bolsillos del chaleco')}${texto('chBajo', 'Borde de abajo')}${texto('chEspalda', 'Espalda del chaleco')}${d.chEspalda !== 'tela' ? color('colorEspCh', 'Color de la espalda') : ''}${d.chEspalda !== 'tela' ? texto('chHebilla', 'Hebilla de la espalda') : ''}${color('forroCh', 'Forro por dentro del chaleco')}<div class="acc"><button type="button" data-k="pieza" data-v="2">Quitar el chaleco</button></div>` : '<div class="con"><p>Este traje es de dos piezas.</p><div class="acc" style="margin-top:12px"><button type="button" class="pri" data-k="pieza" data-v="3">Agregar chaleco</button></div></div>',
    pantalon: () => `${mini('pantalon', 'Forma', '95 355 210 520', { saco: 'sin' })}${color('colorPantalon', 'Color')}${ilustrado('ruedo', 'Ruedo: cómo termina abajo')}${mas('pretina', 'Pretina y bolsillos de atrás', texto('pretina', 'Cómo se sostiene') + texto('bolsTrasero', 'Bolsillos de atrás') + '<p class="sub">Va en el pedido para el sastre; en el modelo 3D no se dibuja.</p>')}`,
    zapatos: () => `<div><h3>Modelo</h3><div class="op a">${CAT.zapato.map(([v, n]) => bot('zapato', v, zapato(v, d.colorZapato, d.acabado) + `<span>${n}</span>`, 'img zap')).join('')}</div></div>${color('colorZapato', 'Color')}${mas('suela', 'Acabado y suela', `${texto('acabado', 'Acabado')}<div><h3>Suela</h3><div class="mue">${CAT.suela.map(([v, n]) => bot('suela', v, `<i style="background:${{ negra: '#151517', cuero: '#a8743f', blanca: '#f4f2ec', roja: '#b3121d' }[v]}"></i>${n}`)).join('')}</div></div>`)}`,
    interior: () => `${color('forro', 'Color del forro')}<div><h3>Estampado del forro</h3><div class="op b">${CAT.forroDib.map(([v, n]) => bot('forroDib', v, `<img src="${Prendas3D.cuadro(d, v)}" alt=""><span>${n}</span>`, 'img pano')).join('')}</div></div>
      ${texto('forroTipo', 'Cuánto forro lleva')}${color('vivo', 'Vivo: el cordón de los bordes')}
      ${mas('porDentro', 'Bolsillos y etiqueta', `${texto('bolsIn', 'Bolsillos interiores')}${texto('cierreIn', 'Cierre del bolsillo')}${texto('etiqueta', 'Etiqueta')}${d.etiqueta === 'nombre' && !d.nombre.trim() ? '<p class="sub">Escribe el nombre del cliente abajo para verlo en la etiqueta.</p>' : ''}`)}
      <div><h3>Bordado por dentro</h3><div class="form"><label>Nombre del cliente<input type="text" id="nombreIn" data-t="nombre" maxlength="60" autocomplete="off" value="${esc(d.nombre)}"></label><label>Frase dentro del saco<input type="text" id="frase" data-t="frase" maxlength="40" autocomplete="off" value="${esc(d.frase)}" placeholder="Una fecha, un nombre…"></label><label>Iniciales<input type="text" id="iniIn" data-t="ini" maxlength="4" autocomplete="off" value="${esc(d.ini)}" placeholder="${esc(letras() || 'A.L.')}"></label></div></div>
      ${d.ini ? texto('iniLugar', 'Dónde van las iniciales') : ''}${d.ini || d.frase ? texto('iniLetra', 'Tipo de letra') + color('iniHilo', 'Color del hilo') : ''}`,
    iniciales: () => `<div class="form"><label>Iniciales<input type="text" id="ini" data-t="ini" maxlength="4" autocomplete="off" value="${esc(d.ini)}" placeholder="${esc(letras() || 'A.L.')}"></label></div>
      ${letras() && d.ini !== letras() ? `<div class="acc"><button type="button" data-a="misiniciales">Usar ${esc(letras())}</button></div>` : ''}<div id="bordado" class="bordado" aria-live="polite">${bordado()}</div>
      ${d.ini ? `${texto('iniLugar', 'Dónde van')}${texto('iniLetra', 'Tipo de letra')}${color('iniHilo', 'Color del hilo')}` : ''}`
  };
  // dibujo pequeño y valor actual de cada pedazo, para la lista
  const RESUMEN = (() => { const f = (caja, extra = {}) => figura({ ...d, saco: 'cerrado', ...extra }, { vista: caja, plano: 1, alt: '' }), c = (v) => `<em style="background:${v}"></em>`, m = (t) => t.toLowerCase(), o = (k) => nom(k) || ''; return {
    tela: () => [c(d.tela), `${esc(nomTela())}, ${m(o('material'))}`], solapa: () => [f('118 165 100 100'), o('solapa')], botones: () => [f('140 245 120 120'), `${o('botones')}, ${esc(m(Taller.de(d.boton).nombre))}`], corte: () => [f('85 130 230 230'), o('estilo')], bolsillos: () => [Detalles.dibujo('bolsillo', d.bolsillo || 'tapa'), o('bolsillo')],
    camisa: () => [c(d.camisa), o('camisa')], corbata: () => [f('155 135 90 90'), d.cuello === 'nada' ? 'Cuello abierto' : `${o('cuello')}, ${m(o('colorCorbata'))}`], panuelo: () => [f('205 205 80 80'), [d.panuelo === 'no' ? '' : 'Pañuelo ' + m(o('panuelo')), d.flor === 'no' ? '' : 'flor ' + m(o('flor'))].filter(Boolean).join(', ') || 'Sin pañuelo'],
    chaleco: () => d.pieza === '3' ? [f('120 165 160 160', { saco: 'sin' }), o('chaleco')] : [c('#0000'), 'No lleva'], pantalon: () => [f('95 400 210 420', { saco: 'sin' }), `${o('pantalon')}, ${d.colorPantalon === 'igual' ? 'igual al saco' : m(o('colorPantalon'))}`], zapatos: () => [zapato(d.zapato, d.colorZapato, d.acabado), `${o('zapato')}, ${m(o('colorZapato'))}`],
    interior: () => [c(d.forro), `Forro ${m(o('forro'))}`], iniciales: () => [`<strong>${esc(d.ini || '–')}</strong>`, d.ini ? o('iniLugar') : 'Sin bordado'] }; })();
  const ajustes = () => { const hablar = 'speechSynthesis' in window, fila = (t, a, ops, v) => `<div><h3>${t}</h3><div class="mue">${ops.map(([k, n]) => `<button type="button" style="padding-left:14px" data-${a}="${k}" ${pr(v === k)}>${n}</button>`).join('')}</div></div>`;
    return `<h2 id="dialogoT">Ajustes</h2>${fila('Tamaño del texto', 'texto', [['1', 'Normal'], ['1.15', 'Grande'], ['1.3', 'Muy grande'], ['1.5', 'Enorme']], lectura.texto)}${fila('Letra', 'letra', [['normal', 'Elegante'], ['legible', 'Fácil de leer']], lectura.letra)}${fila('Botones de la pantalla', 'blancos', [['normal', 'Normales'], ['grandes', 'Grandes']], lectura.blancos)}${fila('Colores de la pantalla', 'tema', [['auto', 'Como el equipo'], ['claro', 'Claros'], ['oscuro', 'Oscuros']], lectura.tema)}${fila('Contraste', 'contraste', [['normal', 'Normal'], ['alto', 'Alto']], lectura.contraste)}${fila('Animaciones', 'mov', [['si', 'Activadas'], ['no', 'Modelo quieto']], quieto ? 'no' : 'si')}${hablar ? fila('Leer en voz alta cada cambio', 'voz', [['no', 'No'], ['si', 'Sí']], lectura.voz) + '<div class="acc"><button type="button" data-leer="1">Escuchar el diseño</button></div>' : ''}<div><h3>Con el teclado</h3><dl class="teclas">${[['Alt + Mayús + flechas', 'Paso anterior o siguiente'], ['Flechas, sobre el modelo', 'Girar e inclinar'], ['Más y menos, sobre el modelo', 'Acercar y alejar'], ['Inicio, sobre el modelo', 'Volver al frente'], ['Ctrl + Z', 'Deshacer'], ['Ctrl + S', 'Guardar']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div><button type="button" class="pri" data-cerrar="1">Cerrar</button>`; };
  const cons = () => { const c = consejos(d); return `<div class="con"><h3>Consejo del sastre</h3>${c.length ? `<ul>${c.map((t) => `<li>${t}</li>`).join('')}</ul>` : `<p style="margin-top:6px">La combinación funciona para: ${OCASIONES[d.ocasion].n.toLowerCase()}.</p>`}</div>`; };
  // lo que hay que sacar de bodega y, si la empresa puso precios, cuánto vale
  const materiales = () => { const r = telaMia(), b = Taller.de(d.boton), m = Sugerir.metros(d), n = Sugerir.nBotones(d), nb = n.frente + n.manga + n.chaleco, D = Taller.datos, mano = +(d.pieza === '3' ? D.mano3 : D.mano2) || 0, pt = (+r?.precio || 0) * m, pb = (+b.precio || 0) * nb, f = [['Tela', `${String(m).replace('.', ',')} m aprox.`], ['Botones', `${nb}: ${n.frente} del frente, ${n.manga} de las mangas${n.chaleco ? `, ${n.chaleco} del chaleco` : ''}`]];
    if (pt) f.push(['Valor de la tela', pesos(pt)]); if (pb) f.push(['Valor de los botones', pesos(pb)]); if (mano) f.push(['Confección', pesos(mano)]); if (mano && pt) f.push(['Total aproximado', pesos(pt + pb + mano)]); return ['Materiales', f]; };
  const filas = () => [
    ['Traje', [['Ocasión', OCASIONES[d.ocasion].n], ['Piezas', nom('pieza')], ['Estilo', nom('estilo')], ['Tela', `${nom('material')}, ${telaMia() ? nomTela() : nomTela().toLowerCase()}`], ...(telaMia()?.ref ? [['Referencia de la tela', telaMia().ref]] : []), ...(telaMia()?.comp ? [['Composición', telaMia().comp]] : []), ['Dibujo', telaMia() ? 'El de la tela' : nom('patron')], ['Solapa', `${nom('solapa')}, ${nom('raso').toLowerCase()}`], ['Botones', `${nom('botones')}, ${Taller.de(d.boton).nombre.toLowerCase()}`], ...(Taller.de(d.boton).ref ? [['Referencia del botón', Taller.de(d.boton).ref]] : []), ...(d.pieza === '3' ? [['Chaleco', `${nom('chaleco')}, ${nom('colorChaleco').toLowerCase()}`], ['Bolsillos del chaleco', nom('chBolsillo')], ['Borde del chaleco', nom('chBajo')], ['Espalda del chaleco', nom('chEspalda') + (d.chEspalda !== 'tela' ? `, ${nom('colorEspCh').toLowerCase()}, ${nom('chHebilla').toLowerCase()}` : '')], ['Forro del chaleco', nom('forroCh')]] : []), ['Pantalón', d.colorPantalon === 'igual' ? 'Igual al saco' : nom('colorPantalon')]]],
    ['Interior del saco', [['Forro', `${nom('forro')}, ${nom('forroDib').toLowerCase()}`], ['Cuánto forro', nom('forroTipo')], ['Vivo', nom('vivo')], ['Bolsillos interiores', nom('bolsIn')], ['Cierre', nom('cierreIn')], ['Etiqueta', d.etiqueta === 'nombre' && !d.nombre.trim() ? 'Con el nombre del cliente (falta el nombre)' : nom('etiqueta')], ...(d.frase ? [['Frase bordada', d.frase]] : [])]],
    ['Detalles', [...(d.ini ? [['Iniciales', `${d.ini}, ${nom('iniLugar').toLowerCase()}`], ['Bordado', `Letra ${nom('iniLetra').toLowerCase()}, hilo ${nom('iniHilo').toLowerCase()}`]] : []), ['Bolsillos', nom('bolsillo') + (d.boletero === 'si' ? ', con boletero' : '')], ['Ojal de la solapa', nom('ojal')], ['Costura a mano', nom('puntada')], ['Hilo de los botones', nom('hiloBoton')], ['Espalda', nom('abertura')], ['Hombro', nom('hombro')], ['Largo del saco', nom('largo')], ['Botones de la manga', nom('mangaBot')], ['Pretina', nom('pretina')], ['Bolsillos de atrás', nom('bolsTrasero')], ['Tipo de pantalón', nom('pantalon')], ['Ruedo del pantalón', nom('ruedo')]]],
    ['Camisa y accesorios', [['Camisa', nom('camisa')], ['Cuello', d.cuello === 'nada' ? 'Abierto' : `${nom('cuello')}, ${nom('colorCorbata').toLowerCase()}${d.cuello === 'corbata' ? ', ' + nom('patronCorbata').toLowerCase() : ''}`], ['Cuello de la camisa', nom('cuelloCamisa')], ['Puño', nom('puno') + (d.puno === 'frances' ? ', mancuernas ' + nom('mancuernas').toLowerCase() : '')], ...(d.cuello === 'corbata' ? [['Corbata', `${nom('anchoCorbata')}, nudo ${nom('nudo').toLowerCase()}${d.pisa !== 'no' ? ', pisacorbata ' + nom('pisa').toLowerCase() : ''}`]] : []), ['Pañuelo', nom('panuelo')], ['Flor', nom('flor')]]],
    ['Zapatos', [['Modelo', nom('zapato')], ['Color', nom('colorZapato')], ['Acabado', nom('acabado')], ['Suela', nom('suela')]]],
    ['Medidas', MEDIDAS.map(([k, n]) => [n, d[k] + ' cm'])], materiales()];

  // --- pintar ---
  // la marca de lo elegido se desliza desde donde estaba
  let antesTab = '';
  const correr = (b, r) => { if (!b || !r || quieto) return; const q = b.getBoundingClientRect(); if (!q.width || !r.width || Math.abs(q.left - r.left) + Math.abs(q.top - r.top) < 2) return; const m = document.createElement('i'); m.className = 'marca'; m.style.cssText = `left:${b.offsetLeft}px;top:${b.offsetTop}px;width:${q.width}px;height:${q.height}px`; b.parentElement.append(m); b.classList.add('llega'); m.animate([{ transform: `translate(${r.left - q.left}px,${r.top - q.top}px) scale(${r.width / q.width},${r.height / q.height})` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,.9,.3,1)' }).onfinish = () => { m.remove(); b.classList.remove('llega'); }; };
  function escenario() {
    const O = OCASIONES[d.ocasion];
    const en3d = modo === '3d', noche = en3d && !trazo && d.hora === 'noche', pared = mix(en3d && d.fondo === 'estudio' ? d.colorFondo : O.wall, '#0b1220', noche ? .62 : 0);
    $('#escenario').classList.toggle('papel', trazo || !en3d); Vista3D.trazo = trazo && en3d; Boceto3D.tinte = O.wall;
    $('#escenario').style.background = trazo ? '#f7f2e7' : en3d ? `radial-gradient(ellipse 75% 62% at 50% 40%, ${mix(pared, '#ffffff', noche ? .16 : d.fondo === 'estudio' ? .3 : .5)}, ${pared} 62%, ${mix(pared, '#0b1220', .28)})` : O.wall;
    $('#tres').hidden = !en3d; $('#lienzo').hidden = en3d; $('#sacoSeg').hidden = en3d && trazo;
    if (en3d) {
      const espera = setTimeout(() => { $('#carga').hidden = false; }, 500);
      armado = Vista3D.pintar($('#tres'), { ...d, ...(trazo && ['interior', 'capas'].includes(d.saco) ? { saco: 'cerrado' } : {}), empresa: Taller.datos.nombre, tf: Telas.firma(d), fb: Taller.firma(d.boton) }, !trazo && ['interior', 'capas'].includes(d.saco) ? d.saco : vista).catch((e) => { console.error(e); modo = 'dibujo'; trazo = true; escenario(); avisar('No se pudo abrir el 3D (necesita internet). Te mostramos el boceto.'); }).finally(() => { clearTimeout(espera); $('#carga').hidden = true; });
    } else { $('#lienzo').innerHTML = figura(d, { vista: { pecho: 'torso', pierna: 'todo' }[vista] || vista, escena: O, alt: `${nom('pieza')}, ${esc(nomTela())}, zapato ${nom('zapato')}` }); }
    $('#tres').setAttribute('aria-label', `${trazo ? 'Boceto' : 'Modelo 3D'}: ${nom('pieza').toLowerCase()}, tela ${nomTela().toLowerCase()}, solapa ${nom('solapa').toLowerCase()}, camisa ${nom('camisa').toLowerCase()}, ${d.cuello === 'nada' ? 'cuello abierto' : nom('cuello').toLowerCase() + ' ' + nom('colorCorbata').toLowerCase()}, zapato ${nom('zapato').toLowerCase()} ${nom('colorZapato').toLowerCase()}`); $('#ayuda3d').hidden = !en3d;
    $('#perfil').innerHTML = zapato(d.zapato, d.colorZapato, d.acabado) + nom('zapato');
    marca();
    $('#resumen').innerHTML = `<b>${esc(d.nombre || O.n)}</b>${nom('pieza')}, ${nom('estilo').toLowerCase()}, ${telaMia() ? esc(nomTela()) : nomTela().toLowerCase()}`;
    const antes = ['#modoSeg', '#sacoSeg', '#horaSeg', '#vistaSeg'].map((id) => [id, $(id + ' [aria-pressed=true]')?.getBoundingClientRect()]);
    const seg = (id, ops, v, a) => $(id).innerHTML = ops.map(([k, n]) => `<button type="button" data-${a}="${k}" ${pr(v === k)}>${n}</button>`).join('');
    seg('#modoSeg', [['3d', '3D'], ['boceto', 'Boceto']], trazo ? 'boceto' : modo, 'modo');
    if (en3d) seg('#sacoSeg', CAPAS(), CAPAS().some((c) => c[0] === d.saco) ? d.saco : 'cerrado', 'saco');
    else seg('#sacoSeg', [['cerrado', 'Cerrado'], ['abierto', 'Abierto'], ['sin', 'Sin saco']], d.saco, 'saco');
    $('#horaSeg').hidden = !en3d || trazo; if (en3d) $('#horaSeg').innerHTML = CAT.hora.map(([k, n]) => bot('hora', k, n)).join('');
    seg('#vistaSeg', [['todo', en3d ? 'Cuerpo' : 'Completo'], ['torso', 'Torso'], ['rostro', 'Rostro'], ['pies', 'Zapatos']], en3d && !trazo && ['interior', 'capas'].includes(d.saco) ? '' : vista, 'vista');
    if (en3d) $('#vistaSeg').insertAdjacentHTML('beforeend', `<button type="button" data-pasarela="1" ${pr(Vista3D.pasarela)}>Girar</button>${quieto || trazo ? '' : `<button type="button" data-a="presentar">Presentar</button>`}`);
    for (const [id, r] of antes) correr($(id + ' [aria-pressed=true]'), r);
    $('#entero').hidden = !en3d || (vista === 'todo' && !['interior', 'capas', 'camisa', 'sin'].includes(d.saco)); Puntos.ver = en3d && !trazo && !['interior', 'capas'].includes(d.saco) && vista !== 'rostro' && !Vista3D.pasarela; Puntos.abierto = ['abierto', 'camisa', 'sin'].includes(d.saco); Puntos.activa = tab === 'traje' ? parte : '';
    $('#deshacer').disabled = !historia.length;
  }
  // guía de abajo: en qué paso va y cuál sigue
  const vistos = new Set();
  function pie() {
    const i = TABS.findIndex((t) => t[0] === tab), en = i < PASOS, p = $('#pie'), foco = p.contains(document.activeElement) ? document.activeElement.dataset.paso : null;
    if (tab === 'traje' && parte) { const n = PARTES.findIndex((q) => q.id === parte), a = PARTES[n - 1], z = PARTES[n + 1]; p.innerHTML = `${a ? `<button type="button" data-parte="${a.id}" aria-label="Parte anterior: ${a.n}">Anterior</button>` : '<span></span>'}<button type="button" class="pri" data-parte="">Listo</button>${z ? `<button type="button" data-parte="${z.id}" aria-label="Parte siguiente: ${z.n}">Siguiente</button>` : '<span></span>'}`; return; }
    p.innerHTML = en ? `${i ? `<button type="button" data-paso="${i - 1}" aria-label="Paso anterior: ${TABS[i - 1][1]}">Anterior</button>` : '<button type="button" data-a="expo">Ver trajes</button>'}<p><span>Paso ${i + 1} de ${PASOS}</span><progress max="${PASOS}" value="${i + 1}" aria-label="Avance"></progress></p>${i < PASOS - 1 ? `<button type="button" class="pri" data-paso="${i + 1}">Siguiente: ${TABS[i + 1][1].toLowerCase()}</button>` : '<button type="button" class="pri" data-a="guardar">Guardar diseño</button>'}` : `<button type="button" data-paso="${Math.max(0, TABS.findIndex((t) => t[0] === volver))}">Volver al diseño</button>`;
    if (foco !== null) c_foco();
  }
  const c_foco = () => $('#cuerpo h2')?.focus({ preventScroll: true });
  let volver = 'traje';
  // al entrar a un paso, la cámara y las capas muestran lo que se va a cambiar
  const VE = { traje: 'todo', cliente: 'rostro', ocasion: 'todo', ficha: 'todo' };
  const entrar = () => { parte = ''; if (modo !== '3d') return; if (VE[tab]) { vista = VE[tab]; Vista3D.pasarela = false; if (d.saco !== 'abierto') d.saco = 'cerrado'; } };
  const mirar = () => { const q = laParte(); if (!q || modo !== '3d') return; vista = q.v; Vista3D.pasarela = false; if (q.s === 'interior') trazo = false; if ((d.saco !== 'capas' || q.s === 'interior') && !(d.saco === 'abierto' && q.s === 'cerrado')) d.saco = q.s === 'sin' && d.pieza !== '3' ? 'cerrado' : q.s; };
  const irParte = (id) => { if (id === 'persona') { tab = 'cliente'; entrar(); } else { tab = 'traje'; if (id) { parte = id; mirar(); if (id === 'iniciales' && d.ini && d.iniLugar !== 'forro') vista = 'mano'; } else entrar(); } todo(true); c_foco(); anunciar(parte ? laParte().n : id ? 'Persona' : 'Todo el traje'); };
  const irPaso = (n) => { if (n < 0 || n >= TABS.length) return; if (TABS.findIndex((t) => t[0] === tab) < PASOS) volver = tab; tab = TABS[n][0]; entrar(); todo(true); c_foco(); anunciar(n < PASOS ? `Paso ${n + 1} de ${PASOS}: ${TABS[n][1]}` : TABS[n][1]); };
  // --- voz: lo que cambia se avisa al lector de pantalla y, si se pide, se lee en voz alta ---
  const decir = (t) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'es-CO'; const v = speechSynthesis.getVoices().filter((q) => q.lang.startsWith('es')); u.voice = v.find((q) => q.lang === 'es-CO') || v.find((q) => q.lang === 'es-US' || q.lang === 'es-MX') || v[0] || null; u.onend = u.onerror = () => { $('#oir').setAttribute('aria-pressed', 'false'); }; speechSynthesis.speak(u); } catch { } };
  let relojVoz; const anunciar = (t) => { clearTimeout(relojVoz); relojVoz = setTimeout(() => { $('#voz').textContent = ''; requestAnimationFrame(() => { $('#voz').textContent = t; }); if (lectura.voz === 'si') decir(t); }, 120); };
  const describir = () => { const c = consejos(d); return `${d.nombre ? 'Traje para ' + d.nombre : 'Traje'} de ${nom('pieza').toLowerCase()}, corte ${nom('estilo').toLowerCase()}${d.pantalon === 'igual' ? '' : `, pantalón ${nom('pantalon').toLowerCase()}`}. Tela: ${nomTela().toLowerCase()}, ${nom('material').toLowerCase()}${telaMia() || d.patron === 'liso' ? '' : ', ' + nom('patron').toLowerCase()}. Solapa ${nom('solapa').toLowerCase()}. ${nom('botones')}, ${Taller.de(d.boton).nombre.toLowerCase()}. Camisa ${nom('camisa').toLowerCase()}${d.cuello === 'nada' ? ', sin corbata' : `, ${nom('cuello').toLowerCase()} ${nom('colorCorbata').toLowerCase()}`}. Zapatos ${nom('zapato').toLowerCase()}, color ${nom('colorZapato').toLowerCase()}. ${d.ini ? `Iniciales ${[...d.ini.replace(/\W/g, '')].join(' ')} bordadas. ` : ''}${d.frase ? `En el forro dice: ${d.frase}. ` : ''}${c.length ? 'Consejo: ' + c.join(' ') : ''}`; };
  function panel(arriba) {
    const c = $('#cuerpo'), y = c.scrollTop; if (TABS.findIndex((t) => t[0] === tab) < PASOS) vistos.add(tab);
    const T = $('#tabs'), i1 = TABS.findIndex((t) => t[0] === tab), i0 = TABS.findIndex((t) => t[0] === antesTab); if (!T.firstChild) T.innerHTML = TABS.map(([k, n]) => `<button type="button" role="tab" id="tab-${k}" aria-controls="cuerpo" data-tab="${k}">${n}</button>`).join('') + '<i id="raya"></i>';
    for (const b of T.querySelectorAll('button')) { const si = b.dataset.tab === tab; b.setAttribute('aria-selected', si); b.classList.toggle('hecho', vistos.has(b.dataset.tab) && !si); b.tabIndex = si ? 0 : -1; if (si) { $('#raya').style.cssText = `width:${b.offsetWidth}px;transform:translateX(${b.offsetLeft}px)`; if (antesTab !== tab) T.scrollTo({ left: b.offsetLeft - T.clientWidth / 2 + b.offsetWidth / 2, behavior: quieto || !antesTab ? 'auto' : 'smooth' }); } }
    c.setAttribute('aria-labelledby', 'tab-' + tab); c.style.setProperty('--lado', i0 < 0 || i0 === i1 ? '0px' : i1 > i0 ? '28px' : '-28px');
    const abre = $('#ver'); if (arriba && abre) abre.open = false; c.innerHTML = PANEL[tab](); c.scrollTop = arriba ? 0 : y; if (arriba) { c.classList.remove('entra'); void c.offsetWidth; } c.classList.toggle('entra', !!arriba); antesTab = tab; pie();
  }
  const todo = (arriba) => { escenario(); panel(arriba); persistir(); };

  // --- acciones ---
  const ATR = ['texto', 'contraste', 'letra', 'blancos', 'tema', 'voz', 'persona', 'sug', 'edita', 'oculta', 'paso', 'bothay', 'telahay', 'cerrar', 'parte', 'quitar', 'propia', 'carag', 'mov', 'ctx', 'pasarela', 'modo', 'k', 'oc', 'look', 'saco', 'vista', 'tab', 'a', 'abrir', 'borrar'];
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const t = b.dataset, vuelve = ATR.filter((a) => a in t).map((a) => `[data-${a}="${t[a]}"]`).join('') + (t.v ? `[data-v="${t.v}"]` : '');
    let arriba = false;
    if (b.id === 'oir') { const va = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', va); if (va) decir(describir()); else speechSynthesis.cancel(); return; }
    if (t.leer) { decir(describir()); return; }
    if ('parte' in t) { irParte(t.parte); return; }
    if ('paso' in t) { irPaso(+t.paso); return; }
    if (b.id === 'ajustes') { const q = $('#dialogo'); q.innerHTML = ajustes(); q.showModal(); return; }
    if (t.cerrar) { $('#dialogo').close(); return; }
    const aj = ['texto', 'contraste', 'letra', 'blancos', 'tema', 'voz'].find((k) => k in t); if (b.closest('dialog') && (aj || t.mov)) {
      if (t.mov) { quieto = t.mov === 'no'; moverse(); } else lectura[aj] = t[aj]; if (aj === 'voz' && t.voz === 'si') decir('Voz activada'); leerComo();
      try { localStorage.setItem('disenador-quieto', quieto ? '1' : '0'); localStorage.setItem('disenador-lectura', JSON.stringify(lectura)); } catch { }
      $('#dialogo').innerHTML = ajustes(); $('#dialogo').querySelector(vuelve)?.focus(); requestAnimationFrame(() => panel()); return;
    }
    const antesC = consejos(d).join();
    if (b.id === 'deshacer') { if (historia.length) d = JSON.parse(historia.pop()); }
    else if (b.id === 'guardar' || t.a === 'guardar') { lista.unshift({ d: { ...d }, f: new Date().toLocaleDateString('es') }); if (persistir()) avisar('Diseño guardado'); else { lista.shift(); avisar('No queda espacio en este navegador. Borra algún diseño guardado.'); } }
    else if (t.tab) { if (TABS.findIndex((q) => q[0] === tab) < PASOS) volver = tab; tab = t.tab; arriba = true; entrar(); }
    else if (t.persona) { recordar(); const id = t.persona, x = { ...d, persona: id, lados: {} }; $('#carga').hidden = false; vestir(x, true).then((n) => { if (!n.persona) { avisar('No se pudo cargar ese modelo. Revisa el internet.'); return; } d = hombre(n); vista = 'rostro'; avisosFoto = []; todo(); document.querySelector(vuelve)?.focus({ preventScroll: true }); anunciar('Modelo: ' + CAT.persona.find((q) => q[0] === id).slice(1).join(', ')); }); return; }
    else if (t.sug) { const g = Sugerir.lista(d).find((q) => q.id === t.sug); if (!g) return; recordar(); d = { ...d, ...g.l, saco: g.l.pieza === '3' ? 'abierto' : 'cerrado' }; }
    else if (t.edita) edita = edita === t.edita ? '' : t.edita;
    else if (t.oculta) { const o = Taller.datos.ocultos; Taller.poner({ ocultos: o.includes(t.oculta) ? o.filter((q) => q !== t.oculta) : [...o, t.oculta] }); }
    else if (t.telahay) { const r = Telas.lista.find((q) => q.id === t.telahay); Telas.cambiar(r.id, { hay: r.hay === false }); }
    else if (t.bothay) { const r = Taller.de(t.bothay); Taller.cambiar(r.id, { hay: r.hay === false }); }
    else if (t.botborra) { if (b.textContent !== '¿Borrar?') { b.textContent = '¿Borrar?'; return; } Taller.borrar(t.botborra); if (d.boton === t.botborra) d.boton = 'igual'; edita = ''; }
    else if (t.modo) { trazo = t.modo === 'boceto'; if (!trazo) modo = '3d'; }
    else if (t.vista) { vista = t.vista; if (['interior', 'capas'].includes(d.saco)) d.saco = 'cerrado'; }
    else if (t.pasarela) { Vista3D.pasarela = !Vista3D.pasarela; if (Vista3D.pasarela) vista = 'todo'; }
    else if (t.saco) { d.saco = t.saco; if (['sin', 'camisa'].includes(t.saco) && ['rostro', 'pies', 'mano', 'boton'].includes(vista)) vista = 'todo'; }
    else if (t.ctx) { recordar(); Object.assign(d, CONTEXTURAS[t.ctx][1]); vista = 'todo'; }
    else if (t.quitar) { recordar(); d.lados = { ...d.lados }; delete d.lados[t.quitar]; vista = 'rostro'; }
    else if (t.propia) { recordar(); const r = Telas.lista.find((q) => q.id === t.propia); Object.assign(d, { propia: r.id, tela: Telas.color(r), patron: 'liso', ...(r.mat ? { material: r.mat } : {}) }); if (modo === '3d') vista = 'torso'; }
    else if (t.telaborra) { if (b.textContent !== '¿Borrar?') { b.textContent = '¿Borrar?'; return; } Telas.borrar(t.telaborra); d.propia = ''; }
    else if (t.carag) { const c = caras.find((q) => q.id === +t.carag); if (!c || c.f.foto === d.foto) return; recordar(); guardarCara(); avisosFoto = []; d = hombre({ ...d, persona: '', ...JSON.parse(JSON.stringify(c.f)) }); vista = 'rostro'; }
    else if (t.caraborra) { if (b.textContent !== '¿Borrar?') { b.textContent = '¿Borrar?'; return; } const i = +t.caraborra; almacen('readwrite', (s) => s.delete(i)).then(() => { caras = caras.filter((c) => c.id !== i); panel(); }); return; }
    else if (t.oc || t.look) {
      // cambiar la ocasión cambia el lugar y las sugerencias; el traje que ya está hecho no se toca
      recordar(); if (t.oc) { d.ocasion = t.oc; d.fondo = 'ocasion'; } else { const l = OCASIONES[d.ocasion].looks[t.look][1]; d = { ...d, ...l, propia: '', saco: l.pieza === '3' ? 'abierto' : 'cerrado' }; }
    } else if (t.k) {
      recordar(); d[t.k] = t.v; if (t.k === 'tela') d.propia = ''; if (t.k === 'rostro') { sinFoto(); } if (t.k === 'rostro') [d.piel, d.colorPelo, d.peinado, d.barba] = TONO_ROSTRO[t.v];
      if ((t.k === 'pieza' && t.v === '3') || t.k === 'forro') d.saco = 'abierto';
      if (['chaleco', 'colorChaleco'].includes(t.k)) d.saco = d.saco === 'cerrado' ? 'abierto' : d.saco;
      if (['solapa', 'botones'].includes(t.k)) d.saco = 'cerrado';
    } else if (t.abrir) { recordar(); vestir({ ...base, ...lista[t.abrir].d }).then((n) => { d = n; avisar('Diseño abierto'); todo(); }); return; }
    else if (t.borrar) {
      if (b.textContent !== '¿Borrar?') { b.textContent = '¿Borrar?'; return; }
      lista.splice(+t.borrar, 1);
    } else if (t.a === 'presentar') { presentar(); return; }
    else if (t.a === 'expo') { Expo.abrir(d, true); return; }
    else if (t.a === 'misiniciales') { recordar(); d.ini = letras(); if (modo === '3d') vista = d.iniLugar === 'forro' ? vista : 'mano'; }
    else if (t.a === 'camara') { Camara.abrir(avisar).then((f) => { if (f.length) recibir(f); }); return; }
    else if (t.a === 'quitarFoto') { recordar(); sinFoto(); }
    else if (t.a === 'botonNuevo') { const r = Taller.agregar({}); if (r) { edita = r.id; recordar(); d.boton = r.id; vista = 'torso'; } else avisar('No queda espacio en este navegador.'); }
    else if (t.a === 'exportar') { const u = URL.createObjectURL(new Blob([Taller.exportar()], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = `catalogo-${(Taller.datos.nombre || 'sastreria').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); avisar('Catálogo guardado en tus descargas'); return; }
    else if (t.a === 'imprimir') { vista = 'todo'; escenario(); window.print(); return; }
    else if (t.a === 'copiar') {
      const x = [...(Taller.datos.nombre ? [Taller.datos.nombre + (Taller.datos.tel ? ', ' + Taller.datos.tel : ''), ''] : []), `Cliente: ${d.nombre || '-'}`, `Teléfono: ${d.tel || '-'}`, `Entrega: ${d.entrega || '-'}`, ...filas().flatMap(([a, f]) => ['', a.toUpperCase(), ...f.map(([m, v]) => `${m}: ${v}`)]), '', `Notas: ${d.notas || '-'}`].join('\n');
      navigator.clipboard.writeText(x).then(() => avisar('Pedido copiado'), () => avisar('El navegador no permitió copiar')); return;
    } else return;
    // en 3D la cámara va a la parte que se está cambiando
    if (modo === '3d') {
      const va = { todo: ['hora', 'pose', 'fondo', 'colorFondo', 'pieza', 'estilo', 'tela', 'patron', 'material', 'pantalon'], torso: ['camisa', 'cuello', 'colorCorbata', 'patronCorbata', 'raso', 'solapa', 'botones', 'boton', 'panuelo', 'flor', 'bolsillo', 'boletero', 'ojal', 'puntada', 'hiloBoton'], pies: ['zapato', 'colorZapato', 'acabado', 'suela', 'ruedo'], mano: ['iniLugar', 'iniLetra', 'iniHilo'], rostro: ['gafas', 'colorGafas', 'lente', 'rostro', 'piel', 'colorPelo', 'peinado', 'sienes', 'barba'] };
      for (const v in va) if (va[v].includes(t.k)) vista = v;
      if (vista === 'mano' && (!d.ini || d.iniLugar === 'forro' || d.pose !== 'natural')) vista = 'torso'; if (t.oc || t.look) vista = 'todo'; if (t.oc) trazo = false;
      if (t.k) { if (['forro', 'forroDib', 'forroTipo', 'vivo', 'bolsIn', 'cierreIn', 'etiqueta'].includes(t.k)) d.saco = 'interior'; else if (['iniLugar', 'iniLetra', 'iniHilo'].includes(t.k) && parte === 'interior') d.saco = d.iniLugar === 'puno' && t.k === 'iniLugar' ? 'cerrado' : 'interior'; else if (d.saco === 'interior' || (t.k === 'pose' && t.v !== 'natural')) d.saco = 'cerrado'; }
      if (['colorPantalon', 'pantalon', 'ruedo'].includes(t.k)) { if (d.saco !== 'capas') d.saco = 'camisa'; if (t.k !== 'ruedo') vista = 'todo'; }
      if (t.k === 'pieza') d.saco = t.v === '3' ? 'abierto' : 'cerrado';
      if (['colorChaleco', 'chaleco', 'chBolsillo', 'chBajo', 'chEspalda', 'colorEspCh', 'chHebilla', 'forroCh'].includes(t.k)) { d.saco = 'sin'; vista = 'torso'; }
      if (t.k) { const at = ['chEspalda', 'colorEspCh', 'chHebilla'].includes(t.k); if (at || deEspaldas) setTimeout(() => at ? Vista3D.espalda() : Vista3D.frente(), 60); deEspaldas = at; }
      if (t.sug || t.edita) vista = t.sug ? 'todo' : 'torso'; if (t.sug && d.pieza === '3') d.saco = 'cerrado'; if (['solapa', 'botones', 'boton', 'raso', 'panuelo', 'flor', 'bolsillo', 'boletero', 'ojal', 'puntada', 'hiloBoton'].includes(t.k) && !['capas', 'abierto'].includes(d.saco)) d.saco = 'cerrado';
      if (parte && tab === 'traje' && t.k && !['interior', 'iniciales'].includes(parte)) mirar(); // la cámara se queda en lo que se está cambiando
      if (['hora', 'fondo', 'colorFondo'].includes(t.k)) trazo = false; if (t.look || t.sug || (t.k === 'pieza' && !parte)) { Vista3D.vuelta(); if (t.oc || t.look || t.sug) Vista3D.gesto('boton', 2600); }
    }
    if (t.edita || t.bothay || t.oculta) Taller.cargar().then(escenario);
    todo(arriba); { const c = consejos(d), n = c.filter((q) => !antesC.includes(q)); if (t.oc || t.look || t.sug || b.id === 'deshacer') anunciar(describir()); else if (t.k || t.propia) anunciar([b.innerText.trim().replace(/\s*\n\s*/g, ', '), n.length ? 'Consejo: ' + n.join(' ') : ''].filter(Boolean).join('. ')); }
    if (t.k && !t.oc && !t.look && modo === '3d') { Vista3D.reaccion(vista); let h = b.closest('div:has(> h3)')?.querySelector('h3')?.textContent || ''; if (!h || ['Forma', 'Color', 'Acabado', 'Tipo'].includes(h)) h = $('#cuerpo h2')?.textContent || h; const n = (b.querySelector('span')?.textContent || b.innerText).trim().split('\n')[0], c = $('#cambio'); if (n) { c.innerHTML = `${h ? `<small>${esc(h)}</small>` : ''}${esc(n)}`; c.classList.remove('ver'); void c.offsetWidth; c.classList.add('ver'); } }
    if (vuelve) { const q = document.querySelector(vuelve); q?.focus({ preventScroll: true }); if (q?.closest('.op, .mue')) q.classList.add('toque'); }
  });

  // --- presentación: la cámara recorre el traje como en un video, con el nombre del cliente y lo que se eligió ---
  let saliendo = null;
  function presentar() {
    if (quieto || modo !== '3d') return; const E = $('#escenario'), min = (t) => t.toLowerCase(), q = $('#cine'), nombre = d.nombre.trim();
    const T = [{ v: 'todo', az: [-.5, .25], z: [1.06, .98], ms: 4200, t: nombre ? `El traje de ${nombre.split(' ')[0]}` : 'Un traje hecho para él', s: OCASIONES[d.ocasion].n },
      { v: 'torso', az: [.55, .1], z: [.92, .84], ms: 3800, t: nomTela(), s: `${nom('material')}, solapa ${min(nom('solapa'))}` },
      { v: 'boton', az: [-.35, -.1], z: [.9, .8], ms: 3400, t: Taller.de(d.boton).id === 'igual' ? nom('botones') : Taller.de(d.boton).nombre, s: `Bolsillos: ${min(nom('bolsillo'))}` },
      ...(d.ini && d.iniLugar !== 'forro' && d.pose === 'natural' ? [{ v: 'mano', az: [.75, .5], z: [1.1, .9], ms: 3200, t: d.ini, s: 'Iniciales bordadas a mano' }] : []),
      { v: 'rostro', az: [-.4, .12], z: [1.25, 1.12], ms: 3600, t: d.cuello === 'nada' ? 'Cuello abierto' : `${nom('cuello')} ${min(nom('colorCorbata'))}`, s: `Camisa ${min(nom('camisa'))}` },
      { v: 'pies', az: [1, .45], z: [1, .9], ms: 3400, t: nom('zapato'), s: `${nom('colorZapato')}, ${min(nom('acabado'))}` },
      { v: 'todo', az: [-.2, .3], z: [.94, 1.04], ms: 4400, t: d.frase || (nombre ? 'Hecho a su medida' : 'Hecho a la medida'), s: Taller.datos.nombre || 'Listo para la confección' }];
    vista = 'todo'; trazo = false; Vista3D.pasarela = false; d.saco = 'cerrado'; escenario(); E.classList.add('cine'); q.hidden = false; const fin = () => { if (!saliendo) return; saliendo = null; E.classList.remove('cine', 'corte'); q.hidden = true; vista = 'todo'; escenario(); $('[data-a=presentar]')?.focus({ preventScroll: true }); }; saliendo = fin;
    anunciar(`Presentación. ${describir()}`); $('#cine button').focus({ preventScroll: true });
    armado.then(() => saliendo === fin && Vista3D.cine(T, (i) => { const c = T[i]; q.querySelector('p').innerHTML = `<b>${esc(c.t)}</b><span>${esc(c.s)}</span>`; q.querySelector('p').classList.remove('sale'); void q.offsetWidth; q.querySelector('p').classList.add('sale'); q.querySelector('i').style.width = (i + 1) / T.length * 100 + '%'; }, (si) => E.classList.toggle('corte', si), fin));
  }
  $('#cine button').addEventListener('click', (e) => { e.stopPropagation(); Vista3D.cine(null); saliendo?.(); });
  // al acercarse a un fondo o a la hora, el lugar se va armando para que abra sin espera
  let cerca = 0; for (const ev of ['pointerover', 'focusin', 'pointerdown']) document.addEventListener(ev, (e) => { const b = e.target.closest?.('[data-k=fondo],[data-k=hora]'); clearTimeout(cerca); if (b && modo === '3d' && d[b.dataset.k] !== b.dataset.v) cerca = setTimeout(() => Vista3D.preparar({ ...d, [b.dataset.k]: b.dataset.v }), ev === 'pointerdown' ? 0 : 60); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && saliendo) { Vista3D.cine(null); saliendo(); } });

  const sinFoto = () => { Object.assign(d, { foto: '', cara: null, mascara: '', recorte: null, lados: {}, pielFoto: '', persona: '', piel: base.piel }); if (d.peinado === 'foto') d.peinado = 'corto'; if (d.barba === 'rasurada') d.barba = 'no'; };

  // --- fotos del rostro: se reciben todas juntas y cada una va sola a su lugar ---
  const abrirFoto = (f) => new Promise((ok) => { const im = new Image(), url = URL.createObjectURL(f); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = url; setTimeout(() => URL.revokeObjectURL(url), 120000); });
  let ocupado = false, avisosFoto = [];
  // mientras se analiza se ve la foto, los puntos que encontró y en qué paso va
  const escaner = { cv: $('#escaner canvas'), ver(im) { const x = this.cv.getContext('2d'), m = Math.min(im.width, im.height); x.fillStyle = '#16325c'; x.fillRect(0, 0, 320, 320); x.drawImage(im, (im.width - m) / 2, (im.height - m) / 3, m, m, 0, 0, 320, 320); $('#escaner').hidden = false; },
    paso(t, o, cara) { $('#escaner span').textContent = t; avisar(t, 60000); if (!o) return; const x = this.cv.getContext('2d'); x.drawImage(o, 0, 0, 320, 320); x.fillStyle = '#bfe0ff'; let i = 0; const orden = cara.map((c) => c).sort((a, b) => a[1] - b[1]), pon = (n) => { for (; i < n && i < orden.length; i++) x.fillRect(orden[i][0] / 2 - .9, orden[i][1] / 2 - .9, 1.8, 1.8); }; if (quieto) pon(468); else { const s = setInterval(() => { pon(i + 14); if (i >= orden.length) clearInterval(s); }, 16); } },
    fin() { $('#escaner').hidden = true; } };
  async function recibir(archivos, solo) {
    if (ocupado) { avisar('Espera a que termine el análisis de las fotos.'); return; } ocupado = true;
    try {
      const n = archivos.length, dice = []; let frente = null, lados = solo ? { ...d.lados } : {}, puestas = new Set(); const era = d.foto;
      if (n === 1 && !solo) { frente = await abrirFoto(archivos[0]); if (!frente) { avisar('No se pudo abrir esa imagen. Prueba con JPG o PNG.'); return; } escaner.ver(frente); }
      else { let menor = 1e9, casi = null; for (let i = 0; i < n; i++) {
        const im = await abrirFoto(archivos[i]); if (!im) { dice.push('Una imagen no se pudo abrir.'); continue; } escaner.ver(im); escaner.paso(`Analizando foto ${i + 1} de ${n}…`); await new Promise((ok) => setTimeout(ok, 30));
        const r = await Rostro.prepararLado(im);
        if (r.motivo === 'defrente') { if (solo) dice.push('Una foto está casi de frente: gira más la cabeza.'); else if (r.giro < menor) { if (frente) dice.push('Había más de una foto de frente: se usó la más recta.'); menor = r.giro; frente = im; } else dice.push('Había más de una foto de frente: se usó la más recta.'); }
        else if (r.motivo) dice.push({ sinred: 'No se pudo analizar una foto. Revisa el internet.', sincara: 'En una foto no se encontró la cara.', sinborde: 'En un perfil no se distingue la cara de la pared: usa un fondo liso y claro.' }[r.motivo]);
        else { let k = r.clave; if (puestas.has(k)) { const o = (k[0] === 'p' ? 't' : 'p') + k[1]; if (puestas.has(o)) { dice.push('Había fotos repetidas del mismo lado.'); continue; } k = o; } puestas.add(k); lados[k] = r.lado; if (!solo && r.lado.giro < 40 && r.lado.giro < (casi ? casi.giro : 99)) casi = { giro: r.lado.giro, im, k }; } }
        // ninguna quedó bien de frente: se usa la más recta, si no está muy girada
        if (!solo && !frente && casi) { frente = casi.im; delete lados[casi.k]; puestas.delete(casi.k); } }
      if (d.foto !== era) return;
      if (!solo && !frente) { avisar(dice[0] || 'Falta la foto de frente. Elige también una mirando a la cámara.', 6000); return; }
      if (solo && !puestas.size) { avisar([...new Set(dice)].join(' '), 7000); return; }
      let r = {}; if (frente) { escaner.ver(frente); r = await Rostro.preparar(frente, (t, o, c) => escaner.paso(t, o, c)); avisosFoto = r.avisos || []; delete r.avisos; delete r.calidad; if (d.foto !== era) return; if (!r.mascara) lados = {}; }
      recordar(); d = frente ? { ...d, persona: '', pielFoto: '', ancho: 1, largoPelo: 1, sienes: 'auto', barba: 'no', ...r, lados } : { ...d, lados }; delete d.motivo; vista = 'rostro'; todo(); escaner.fin(); const cabe = persistir(); await armado; await guardarCara(); panel();
      const m = { sinred: 'No se pudo cargar el detector de rostros. La foto se colocó sin modelar la cara.', sincara: 'No se encontró una cara. Usa una foto de frente, con buena luz y sin lentes.' }[r.motivo];
      const total = Object.keys(d.lados).filter((k) => !Vista3D.descartadas.includes(k)).length + 1;
      if (Vista3D.descartadas.length) dice.push('Una foto de lado no cuadra con la de frente y no se usó.');
      if (!cabe) dice.push('No queda espacio para guardar las fotos: borra algún diseño guardado.');
      avisar(m || (frente && !r.mascara ? 'La cara está lista, pero no se pudo recortar el pelo. Revisa el internet y sube la foto otra vez.' : [...new Set([`Listo: la cabeza se armó con ${total} foto${total > 1 ? 's' : ''}.`, ...(frente ? avisosFoto.slice(0, 1) : []), ...dice])].join(' ')), dice.length || avisosFoto.length ? 9000 : 5000);
    } catch (x) { console.warn('Fotos:', x); avisar('No se pudieron analizar las fotos. Intenta otra vez.', 5000); } finally { ocupado = false; escaner.fin(); }
  }

  // fotos de telas
  async function recibirTelas(archivos) {
    avisar('Preparando la tela…', 60000); await new Promise((r) => setTimeout(r, 30)); let ult = null, mal = 0, lleno = false;
    for (const f of archivos) { const im = await abrirFoto(f); if (!im) { mal++; continue; } const r = await Telas.agregar(im, f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') || 'Tela'); if (r) ult = r; else lleno = true; }
    if (ult) { recordar(); Object.assign(d, { propia: ult.id, tela: Telas.color(ult), patron: 'liso' }); if (modo === '3d') { vista = 'torso'; } todo(); document.querySelector('.conf')?.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' }); }
    avisar(lleno ? 'No queda espacio en este navegador. Borra alguna tela o diseño guardado.' : mal ? 'Una imagen no se pudo abrir. Prueba con JPG o PNG.' : 'Tela lista. Ajusta abajo su tamaño real.', 5000);
  }

  async function recibirBotones(archivos) {
    let ult = null, mal = 0, lleno = false; for (const f of archivos) { const im = await abrirFoto(f); if (!im) { mal++; continue; } const r = Taller.agregar({ nombre: f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 40) || 'Botón', ...Taller.foto(im) }); if (r) ult = r; else lleno = true; }
    if (ult) { await Taller.cargar(); recordar(); edita = ult.id; d.boton = ult.id; if (modo === '3d') vista = 'torso'; todo(); }
    avisar(lleno ? 'No queda espacio en este navegador. Borra algún diseño guardado.' : mal ? 'Una imagen no se pudo abrir. Prueba con JPG o PNG.' : 'Botón listo. Ponle nombre y precio.', 5000);
  }

  let pausaTela, pausaBordado, cuadro, tocado = false;
  document.addEventListener('input', (e) => {
    const { n, t, f } = e.target.dataset;
    if (f) {
      if (e.target.tagName === 'SELECT') { const r = Telas.cambiar(d.propia, { [f]: e.target.value }); if (r?.mat) d.material = r.mat; todo(); return; }
      const num = e.target.type === 'range', v = num ? +e.target.value : e.target.value, r = Telas.cambiar(d.propia, { [f]: v }); if (!r) return;
      if (!num) { const b = document.querySelector(`[data-propia="${r.id}"] span`); if (b && f === 'nombre') b.textContent = v; return; }
      document.querySelector(`[data-dice="${f}"]`).textContent = f === 'tono' ? Math.round(v * 100) + '%' : v + (f === 'cm' ? ' cm' : '°'); d.tela = Telas.color(r); clearTimeout(pausaTela); pausaTela = setTimeout(escenario, 140); return;
    }
    if (e.target.dataset.libre) { const k = e.target.dataset.libre; if (!tocado) { recordar(); tocado = true; } d[k] = e.target.value; if (k === 'tela') d.propia = ''; clearTimeout(pausaTela); pausaTela = setTimeout(escenario, 160); return; }
    const { emp, bot: cb, id } = e.target.dataset;
    if (emp) { Taller.poner({ [emp]: e.target.value }); marca(); return; }
    if (cb) { Taller.cambiar(id, { [cb]: e.target.value, ...(cb === 'mat' && Taller.MAT[e.target.value].c && !Taller.de(id).foto ? { color: Taller.MAT[e.target.value].c } : {}) }); if (cb === 'mat') todo(); else if (cb === 'color' || cb === 'ag') { cancelAnimationFrame(cuadro); cuadro = requestAnimationFrame(escenario); } return; }
    if (n) {
      const v = +e.target.value; if (e.target.value === '' || v < +e.target.min || v > +e.target.max) return;
      if (!tocado) { recordar(); tocado = true; }
      d[n] = v; document.querySelectorAll(`[data-n="${n}"]`).forEach((i) => { if (i !== e.target) i.value = v; });
    } else if (t) { d[t] = e.target.value; if (t === 'ini' || t === 'frase') { clearTimeout(pausaBordado); pausaBordado = setTimeout(() => Detalles.listas().then(() => { const q = $('#bordado'); if (q) q.innerHTML = bordado(); }), 120); if (modo === '3d' && parte !== 'interior' && t === 'ini' && d.ini && d.iniLugar !== 'forro' && d.pose === 'natural') vista = 'mano'; if (parte === 'interior' && t === 'ini' && d.ini && d.iniLugar === 'puno') d.iniLugar = 'ambos'; } } else return;
    cancelAnimationFrame(cuadro); cuadro = requestAnimationFrame(escenario);
  });
  document.addEventListener('change', (e) => {
    tocado = false; if (e.target.dataset.libre || ['ini', 'frase'].includes(e.target.dataset.t)) { persistir(); setTimeout(() => { const id = document.activeElement?.id; panel(); if (id) document.getElementById(id)?.focus(); }, 300); return; }
    if (e.target.dataset.n) e.target.value = d[e.target.dataset.n];
    if (e.target.dataset.bot || e.target.dataset.emp) { if (e.target.dataset.bot) panel(); return; }
    if (e.target.id === 'fotoBoton' && e.target.files[0]) { const f = [...e.target.files]; e.target.value = ''; recibirBotones(f); return; }
    if (e.target.id === 'catalogo' && e.target.files[0]) { const f = e.target.files[0]; e.target.value = ''; f.text().then(Taller.importar).then(async (r) => { await Taller.cargar(); todo(); avisar(`Catálogo abierto: ${r.telas} telas y ${r.botones} botones.`, 5000); }, (x) => avisar(x.message === 'lleno' ? 'No cabe en este navegador. Borra algunas telas o diseños guardados.' : 'Ese archivo no es un catálogo de la app.', 5000)); return; }
    if (e.target.id === 'fotoTela' && e.target.files[0]) { const f = [...e.target.files]; e.target.value = ''; recibirTelas(f); return; }
    if (e.target.dataset.f) { if (e.target.dataset.f === 'nombre' && !e.target.value.trim()) Telas.cambiar(d.propia, { nombre: 'Tela sin nombre' }); todo(); return; }
    if (['foto', 'fotoLados'].includes(e.target.id) && e.target.files[0]) { const f = [...e.target.files], solo = e.target.id === 'fotoLados'; e.target.value = ''; recibir(f, solo); }
    persistir();
  });
  // teclado: flechas entre pestañas, y el modelo 3D se gira, inclina y acerca
  $('#tabs').addEventListener('keydown', (e) => { const i = TABS.findIndex((t) => t[0] === tab), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); tab = TABS[(n + TABS.length) % TABS.length][0]; todo(true); $('#tab-' + tab).focus(); });
  $('#tres').addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const V = Vista3D, f = { ArrowLeft: () => V.girar(-.2), ArrowRight: () => V.girar(.2), ArrowUp: () => V.inclinar(-.08), ArrowDown: () => V.inclinar(.08), '+': () => V.acercar(.88), '=': () => V.acercar(.88), '-': () => V.acercar(1.14), Home: () => V.frente() }[e.key]; if (!f) return; e.preventDefault(); f();
  });
  $('#dialogo').addEventListener('click', (e) => { if (e.target.id === 'dialogo') e.target.close(); });
  addEventListener('resize', () => { const b = $('#tabs [aria-selected=true]'); if (b) $('#raya').style.cssText = `width:${b.offsetWidth}px;transform:translateX(${b.offsetLeft}px)`; });
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); $('#deshacer').click(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && !e.shiftKey && !e.altKey) { e.preventDefault(); $('#guardar').click(); }
    else if (e.altKey && e.shiftKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); irPaso(Math.min(PASOS - 1, TABS.findIndex((t) => t[0] === tab) + (e.key === 'ArrowRight' ? 1 : -1))); } });
  document.addEventListener('toggle', (e) => { const k = e.target.dataset?.mas; if (k) e.target.open ? abiertos.add(k) : abiertos.delete(k); if (k === 'lugar' && e.target.open && modo === '3d') Vista3D.preparar({ ...d, hora: d.hora === 'noche' ? 'dia' : 'noche' }); }, true);
  if (!('speechSynthesis' in window)) $('#oir').hidden = true; else speechSynthesis.getVoices();
  Puntos.iniciar($('#puntos'), $('#tres'), irParte, () => modo === '3d' && !trazo && !['interior', 'capas'].includes(d.saco) && $('#cine').hidden); Vista3D.alPintar = Puntos.seguir;
  document.addEventListener('pointerdown', (e) => { const v = $('#ver'); if (v.open && !v.contains(e.target)) v.open = false; });
  const antesD = { ...d }; let elegido = false;
  // la exposición: se elige un traje y queda listo para configurarlo paso a paso
  if (ini?.d) Expo.cerrar(); else Expo.abrir(d, !!guardado.actual);
  Expo.al((q) => {
    elegido = true; if (q.traje) { recordar(); d = { ...d, ...q.traje.l, ...q.cambios, propia: '', bolsillo: 'tapa', ruedo: 'recto', pose: 'natural', expo: q.traje.id, saco: q.cambios.saco === 'abierto' ? 'abierto' : 'cerrado' }; tab = 'traje'; parte = ''; vista = 'todo'; trazo = false; Vista3D.vuelta(); anunciar(`${q.traje.n}. Toca lo que quieras cambiar.`); }
    else if (q.ir === 'foto') { tab = 'cliente'; vista = 'rostro'; d.saco = 'cerrado'; }
    vistos.clear(); if (q.ir === 'seguir') panel(); else todo(true); c_foco();
  });
  panel(true); Promise.all([vestir(d, estrena || (!guardado.actual && !ini?.d)), Taller.cargar()]).then(([n]) => { d = { ...n, ...(elegido ? Object.fromEntries(Object.keys(d).filter((k) => !['foto', 'cara', 'mascara', 'recorte'].includes(k) && JSON.stringify(d[k]) !== JSON.stringify(antesD[k])).map((k) => [k, d[k]])) : {}) }; todo(); });
  if (Telas.lista.length) Telas.cargar().then(() => { if (telaMia() || lista.some((g) => g.d.propia)) todo(); });
  almacen('readonly', (s) => s.getAll()).then((r) => { if (Array.isArray(r)) caras = r.sort((a, b) => b.id - a.id); return guardarCara(); }).then(() => { if (tab === 'cliente' && caras.length) panel(); });
  // diseños con foto hechos antes de recortar la cabeza: se completan solos
  if (d.cara && d.recorte?.v !== 2) {
    const im = new Image(); im.onload = async () => {
      avisar('Mejorando la cara con tu foto…', 60000);
      const foto = d.foto, r = await Rostro.completar(im, d.cara); if (d.foto !== foto) return;
      if (r.mascara) { d = { ...d, ...r, peinado: d.mascara ? d.peinado : 'foto' }; todo(); avisar('Listo: la cabeza ahora sale de la foto'); } else avisar('No se pudo recortar la foto. Revisa el internet.');
    }; im.src = d.foto;
  }
}
