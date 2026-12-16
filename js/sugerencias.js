// TRAJES SUGERIDOS: compara cada tipo de traje con la persona (cuerpo, piel), la ocasión, el clima y el gusto, y explica por qué lo propone.
// Para cambiar lo que se recomienda, edita TIPOS o COLORES.
const Sugerir = (() => {
  const CLIMA = [['calor', 'Tierra caliente', 'Cartagena, Cali, Barranquilla'], ['templado', 'Clima templado', 'Medellín, Eje Cafetero'], ['frio', 'Tierra fría', 'Bogotá, Tunja, Pasto']];
  const GUSTO = [['sobrio', 'Sobrio', 'Clásico, que no pase de moda'], ['medio', 'Equilibrado', 'Elegante con un detalle'], ['atrevido', 'Atrevido', 'Que se note']];
  const lum = (h) => [1, 3, 5].reduce((s, i, q) => s + parseInt(h.slice(i, i + 2), 16) * [.3, .59, .11][q], 0);
  // cómo es la persona, en palabras del sastre
  function persona(d) { const l = lum(d.piel); return { bajo: d.estatura < 168, alto: d.estatura > 185, robusto: d.cintura >= 100 || d.barriga >= 3, delgado: d.pecho < 95, atletico: d.pecho - d.cintura >= 22, piel: l > 178 ? 'clara' : l > 112 ? 'media' : 'oscura' }; }
  // color por tono de piel y gusto: [color, por qué]
  const COLORES = {
    clara: { sobrio: ['#1f2d4d', 'El azul marino da contraste a una piel clara.'], medio: ['#3d4046', 'El gris carbón favorece la piel clara sin endurecerla.'], atrevido: ['#5a1a2a', 'El vino le da calor a una piel clara.'] },
    media: { sobrio: ['#1f2d4d', 'El azul marino ilumina la piel trigueña.'], medio: ['#2f4f86', 'El azul real resalta sobre la piel trigueña.'], atrevido: ['#2c4436', 'El verde botella combina con el tono cálido de la piel.'] },
    oscura: { sobrio: ['#3d4046', 'El gris carbón deja ver bien el corte sobre piel oscura.'], medio: ['#2f4f86', 'El azul real contrasta muy bien con la piel oscura.'], atrevido: ['#d8cbb5', 'El arena resalta la piel oscura.'] }
  };
  const TIPOS = [
    { id: 'clasico', n: 'Dos piezas clásico', q: 'El traje que sirve para casi todo', oc: { negocios: 3, invitado: 2, luto: 4, graduacion: 2, boda: 1 }, g: { sobrio: 2, atrevido: -1 }, l: { pieza: '2', estilo: 'clasico', solapa: 'muesca', botones: '2', zapato: 'oxford', colorZapato: '#17161a' } },
    { id: 'italiano', n: 'Italiano entallado', q: 'Hombro suave y cintura marcada', oc: { invitado: 3, coctel: 2, graduacion: 2, negocios: 2, boda: 1 }, g: { medio: 2 }, l: { pieza: '2', estilo: 'italiano', solapa: 'muesca', botones: '2', zapato: 'monk', colorZapato: '#3b2418' } },
    { id: 'tres', n: 'Tres piezas', q: 'Con chaleco: elegante aun sin el saco', oc: { boda: 4, graduacion: 2, invitado: 2 }, g: { medio: 1, sobrio: 1 }, l: { pieza: '3', estilo: 'italiano', solapa: 'pico', botones: '1', chaleco: 'recto', zapato: 'oxford', colorZapato: '#17161a' } },
    { id: 'cruzado', n: 'Saco cruzado', q: 'Seis botones y solapa de pico', oc: { negocios: 2, invitado: 2, coctel: 2, gala: 1 }, g: { atrevido: 3, medio: 1 }, l: { pieza: '2', estilo: 'italiano', solapa: 'pico', botones: '6', zapato: 'monk', colorZapato: '#3b2418' } },
    { id: 'raya', n: 'Ejecutivo de raya', q: 'Raya fina vertical', oc: { negocios: 4 }, g: { sobrio: 1, medio: 1 }, col: ['#1f2d4d', 'La raya fina se ve mejor sobre azul marino.'], l: { pieza: '2', estilo: 'clasico', patron: 'raya', material: 'lana150', solapa: 'muesca', botones: '2', colorCorbata: '#5a1a2a', zapato: 'oxford', colorZapato: '#17161a' } },
    { id: 'esmoquin', n: 'Esmoquin', q: 'Solapa de raso y moño', oc: { gala: 6, boda: 2 }, g: { sobrio: 1 }, col: ['#17171a', 'El negro es el color del esmoquin.'], l: { pieza: '2', estilo: 'italiano', solapa: 'chal', raso: 'si', botones: '1', cuello: 'mono', colorCorbata: '#17171a', boton: 'forrado', zapato: 'oxford', acabado: 'charol', colorZapato: '#17161a' } },
    { id: 'terciopelo', n: 'Saco de terciopelo', q: 'Para la noche', oc: { gala: 4, coctel: 3 }, g: { atrevido: 3 }, frio: 1, col: ['#1f2d4d', 'El terciopelo azul brilla con luz de noche.'], l: { pieza: '2', estilo: 'italiano', material: 'terciopelo', solapa: 'chal', raso: 'si', botones: '1', cuello: 'mono', colorCorbata: '#17171a', boton: 'forrado', zapato: 'mocasin', acabado: 'charol', colorZapato: '#17161a' } },
    { id: 'lino', n: 'Lino relajado', q: 'Fresco y sin corbata', oc: { verano: 5, boda: 1, coctel: 1, invitado: 1 }, g: { medio: 1 }, calor: 3, col: ['#d8cbb5', 'Un color claro guarda menos calor.'], l: { pieza: '2', estilo: 'holgado', material: 'lino', solapa: 'muesca', botones: '2', cuello: 'nada', panuelo: '#6b8fb5', boton: 'corozo', zapato: 'mocasin', acabado: 'gamuza', colorZapato: '#b08b62' } },
    { id: 'linochaleco', n: 'Lino con chaleco', q: 'De ceremonia, pero fresco', oc: { boda: 3, verano: 2 }, g: { medio: 2 }, calor: 3, col: ['#7f9dbd', 'El azul cielo se ve bien con luz de día.'], l: { pieza: '3', estilo: 'moderno', material: 'lino', solapa: 'muesca', botones: '2', colorCorbata: '#1f2d4d', flor: '#ffffff', boton: 'nacar', zapato: 'derby', colorZapato: '#8a5230' } },
    { id: 'moderno', n: 'Moderno sin corbata', q: 'Solapa fina y cuello abierto', oc: { coctel: 4, graduacion: 2, verano: 2 }, g: { atrevido: 1, medio: 1 }, l: { pieza: '2', estilo: 'moderno', solapa: 'muesca', botones: '1', cuello: 'nada', zapato: 'chelsea', colorZapato: '#17161a' } }
  ];
  // qué corte le va a cada cuerpo: suma o resta, y la razón
  const CUERPO = [
    ['robusto', (l) => l.estilo === 'clasico' || l.estilo === 'holgado', 2, 'El corte recto cae limpio y no aprieta en la cintura.'], ['robusto', (l) => l.botones === '6', -3], ['robusto', (l) => l.estilo === 'moderno', -2],
    ['robusto', (l) => l.patron === 'raya', 2, 'La raya vertical estiliza.'], ['bajo', (l) => l.patron === 'raya', 2, 'La raya vertical hace ver más alto.'], ['bajo', (l) => l.botones === '6', -2], ['bajo', (l) => l.botones === '1' || l.botones === '2', 1, 'Con uno o dos botones la solapa baja más y alarga el torso.'],
    ['alto', (l) => l.botones === '6' || l.pieza === '3', 2, 'La estatura permite llevar cruzado o chaleco sin recargar.'], ['delgado', (l) => l.pieza === '3', 2, 'El chaleco le da cuerpo a una figura delgada.'], ['delgado', (l) => l.estilo === 'italiano' || l.estilo === 'moderno', 1, 'Un corte entallado sigue una figura delgada.'], ['delgado', (l) => l.estilo === 'holgado', -2],
    ['atletico', (l) => l.estilo === 'italiano', 2, 'La cintura marcada acompaña los hombros anchos.'], ['atletico', (l) => l.botones === '6', 1, 'El cruzado luce con pecho ancho.']];

  const lejos = (a, b) => Math.hypot(...[1, 3, 5].map((i, q) => (parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)) * [.55, .77, .33][q] * 1.6));
  function lista(d, n = 4) {
    const p = persona(d), clima = d.clima || 'templado', gusto = d.gusto || 'medio', luto = d.ocasion === 'luto';
    return TIPOS.filter((t) => !luto || t.oc.luto || ['italiano', 'tres'].includes(t.id)).map((t) => {
      const l = look(t.l), por = []; let s = (t.oc[d.ocasion] ?? -3) * 1.5 + (t.g[gusto] || 0);
      if (t.oc[d.ocasion] >= 3) por.push(`Es de los que mejor van para: ${OCASIONES[d.ocasion].n.toLowerCase()}.`);
      let col = t.col || COLORES[p.piel][gusto]; if (luto) col = ['#17171a', 'Para luto, negro y sin adornos.']; l.tela = col[0];
      for (const [k, va, v, razon] of CUERPO) if (p[k] && va(l)) { s += v; if (razon && por.length < 3) por.push(razon); }
      if (clima === 'calor') { if (t.calor) { s += t.calor; por.push('El lino deja pasar el aire en tierra caliente.'); } else if (l.material === 'terciopelo') s -= 4; else { if (l.pieza === '3') s -= 1.5; if (l.material === 'lana') { l.material = 'lana150'; por.push('En lana delgada, que es más fresca.'); } } }
      if (clima === 'frio') { if (t.calor) s -= 2; if (t.frio) s += 1; if (l.pieza === '3') { s += 1; por.push('El chaleco abriga en tierra fría.'); } if (l.material === 'lana' && gusto !== 'sobrio' && l.pieza === '2' && l.raso === 'no') l.material = 'pano'; }
      por.push(col[1]);
      if (luto) Object.assign(l, { panuelo: 'no', flor: 'no', colorCorbata: '#17171a', cuello: 'corbata', colorZapato: '#17161a' });
      else if (!t.l.colorCorbata) l.colorCorbata = { '#1f2d4d': '#9aa0a8', '#3d4046': '#1f2d4d', '#5a1a2a': '#17171a', '#2f4f86': '#1f2d4d', '#2c4436': '#c3a25a', '#d8cbb5': '#2c4436' }[l.tela] || '#1f2d4d';
      if (d.ocasion === 'boda' && l.cuello !== 'nada') l.flor = '#ffffff';
      if (!t.l.boton) l.boton = { '#1f2d4d': 'cuerno', '#2f4f86': 'cuerno', '#2c4436': 'cuerno', '#d8cbb5': 'cuernoM', '#5a1a2a': 'cuernoN', '#3d4046': 'cuernoN' }[l.tela] || 'igual';
      if (!Taller.todos().some((b) => b.id === l.boton && b.hay !== false)) l.boton = 'igual';
      // primero las telas de la empresa que tengan un color parecido
      l.propia = ''; const tela = l.raso === 'no' && l.material !== 'terciopelo' ? Telas.lista.filter((r) => r.hay !== false).map((r) => [lejos(Telas.color(r), l.tela), r]).sort((a, b) => a[0] - b[0])[0] : null;
      if (tela && tela[0] < 62) { l.propia = tela[1].id; l.tela = Telas.color(tela[1]); l.patron = 'liso'; if (tela[1].mat) l.material = tela[1].mat; por.unshift(`Con tu tela ${tela[1].nombre}.`); s += 1; }
      return { id: t.id, n: t.n, q: t.q, l, por: [...new Set(por)].slice(0, 3), s };
    }).sort((a, b) => b.s - a.s).slice(0, n);
  }
  // colores que le van a esta persona, por el contraste entre su piel y su pelo
  function favorecen(d) {
    const p = persona(d), piel = lum(d.piel), pelo = lum(d.colorPelo), canoso = pelo > 120 && Math.abs(parseInt(d.colorPelo.slice(1, 3), 16) - parseInt(d.colorPelo.slice(5, 7), 16)) < 40, fuerte = piel - pelo > 105, C = COLORES[p.piel], n = (k, v) => CAT[k].find((o) => o[0] === v)?.[1] || '', L = [];
    for (const g of ['sobrio', 'medio', 'atrevido']) L.push({ k: 'tela', t: 'Traje', v: C[g][0], n: n('tela', C[g][0]), por: C[g][1] });
    if (canoso) L[1] = { k: 'tela', t: 'Traje', v: '#3d4046', n: 'Gris carbón', por: 'El gris acompaña el pelo canoso y se ve distinguido.' };
    const cam = fuerte || p.piel === 'oscura' ? ['#ffffff', p.piel === 'oscura' ? 'El blanco ilumina el rostro sobre piel oscura.' : 'Con el pelo oscuro, el blanco mantiene el contraste en la cara.'] : canoso ? ['#cfe0f2', 'El azul claro suaviza junto al pelo canoso.'] : p.piel === 'clara' ? ['#cfe0f2', 'Con poco contraste, un azul claro no borra el rostro.'] : ['#efe6d2', 'El marfil va con el tono cálido de la piel.'];
    L.push({ k: 'camisa', t: 'Camisa', v: cam[0], n: n('camisa', cam[0]), por: cam[1] });
    const cor = { clara: ['#5a1a2a', 'El vino le da color a la cara.'], media: ['#2c4436', 'El verde botella resalta los tonos dorados de la piel.'], oscura: ['#c3a25a', 'El dorado brilla sobre una piel oscura.'] }[p.piel]; L.push({ k: 'colorCorbata', t: 'Corbata', v: cor[0], n: n('colorCorbata', cor[0]), por: cor[1] });
    return L.filter((q, i) => L.findIndex((r) => r.k === q.k && r.v === q.v) === i);
  }
  const describe = (d) => { const p = persona(d); return [p.alto ? 'estatura alta' : p.bajo ? 'estatura baja' : 'estatura media', p.robusto ? 'contextura robusta' : p.atletico ? 'hombros anchos' : p.delgado ? 'contextura delgada' : 'contextura media', `piel ${{ clara: 'clara', media: 'trigueña', oscura: 'oscura' }[p.piel]}`].join(', '); };
  // tela que se necesita, en metros (ancho de 1,50 m). Es una guía: el sastre decide.
  const metros = (d) => { let m = d.pieza === '3' ? 3.8 : 3.2; if (d.estatura > 185) m += .3; if (d.pecho > 114 || d.cintura > 108) m += .4; if (d.botones === '6') m += .2; if (['pinzas', 'amplio'].includes(d.pantalon)) m += .2; if (!d.propia && ['ventana', 'gales', 'raya'].includes(d.patron)) m += .3; return Math.round(m * 10) / 10; };
  const nBotones = (d) => ({ frente: +d.botones, manga: 8, chaleco: d.pieza === '3' ? ({ cruzado: 6, cruzliso: 6, alto: 6, escotado: 3, solapa: 4, pico: 4, chal: 4 }[d.chaleco] || 5) : 0 });
  // CORTES: cómo es cada corte y a qué cuerpo le va. Sirve para explicarlo y para marcar el que le conviene.
  const CORTES = {
    clasico: { hombro: 'Estructurado, con hombrera delgada', cintura: 'Recta, sin apretar', pantalon: 'Recto', va: 'Contextura robusta, espalda ancha y quien quiere verse serio y formal.', evita: 'Si eres muy delgado: el saco se ve grande.' },
    italiano: { hombro: 'Suave y natural, sin hombrera', cintura: 'Marcada, el saco un poco más corto', pantalon: 'Estrecho', va: 'Cuerpo atlético u hombros anchos con cintura delgada.', evita: 'Si tienes abdomen prominente: la cintura marcada lo resalta.' },
    moderno: { hombro: 'Angosto y pegado', cintura: 'Ajustada, el saco corto', pantalon: 'Entallado', va: 'Contextura delgada, jóvenes y estatura baja: las líneas pegadas alargan.', evita: 'Si eres robusto: tira en botones y muslos.' },
    holgado: { hombro: 'Natural y amplio', cintura: 'Suelta', pantalon: 'Amplio', va: 'Tierra caliente, comodidad y cuerpos grandes.', evita: 'Si eres bajo o delgado: la tela de más te hace ver más pequeño.' }
  };
  const corte = (d) => { const p = persona(d); return p.robusto ? ['clasico', 'Tu contextura luce mejor con un corte recto que no aprieta.'] : p.atletico ? ['italiano', 'Tus hombros anchos con la cintura marcada se ven en su punto.'] : p.delgado || p.bajo ? ['moderno', p.bajo ? 'Las líneas pegadas te hacen ver más alto.' : 'Un corte pegado le da forma a una figura delgada.'] : ['italiano', 'Para tu cuerpo, la cintura un poco marcada estiliza.']; };
  // AJUSTES: cambios de una sola cosa que le convienen al traje que ya está hecho (no lo reemplazan)
  function ajustes(d) {
    const p = persona(d), oc = d.ocasion, clima = d.clima || 'templado', gusto = d.gusto || 'medio', L = [], pon = (k, v, por) => { if (v !== undefined && !L.some((q) => q.k === k)) L.push({ k, v, por }); };
    const [ec, ep] = corte(d); pon('estilo', ec, ep);
    const C = COLORES[p.piel][gusto]; if (oc === 'luto') pon('tela', '#17171a', 'Para luto, negro y sin adornos.'); else if (oc === 'gala') pon('tela', '#17171a', 'De noche y de gala, el negro es lo correcto.'); else if (!d.propia) pon('tela', C[0], C[1]);
    if (p.bajo || p.robusto) pon('solapa', 'pico', 'La solapa de pico dibuja una V que alarga el cuerpo.');
    if (p.robusto) pon('botones', '1', 'Con un botón la abertura baja y la figura se ve más larga.'); else if (p.bajo) pon('botones', '1', 'Un solo botón baja la V del saco y te hace ver más alto.'); else if (p.alto && p.atletico) pon('botones', '6', 'Tu estatura y tu pecho llevan muy bien el cruzado.');
    if (p.robusto) pon('pantalon', 'recto', 'El pantalón recto cae limpio sin marcar el muslo.'); else if (p.delgado || p.bajo) pon('pantalon', 'entubado', 'Entallado, la pierna se ve más larga.');
    if (p.bajo) pon('ruedo', 'recto', 'El ruedo sin vuelta no corta la pierna.'); else if (p.alto) pon('ruedo', 'vuelta', 'La vuelta en el ruedo equilibra una pierna larga.');
    if ((p.bajo || p.robusto) && oc === 'negocios') pon('patron', 'raya', 'La raya vertical estiliza.');
    if ((p.delgado || p.alto) && clima !== 'calor' && ['boda', 'graduacion', 'invitado'].includes(oc)) pon('pieza', '3', 'El chaleco le da cuerpo a la figura y luce aunque te quites el saco.');
    if (clima === 'calor') { pon('pieza', '2', 'En tierra caliente, sin chaleco vas más fresco.'); pon('material', 'lino', 'El lino deja pasar el aire.'); } else if (clima === 'frio') pon('material', 'pano', 'El paño abriga en tierra fría.');
    if (oc === 'gala') { pon('cuello', 'mono', 'En gala va moño.'); pon('raso', 'si', 'La solapa de raso es la de etiqueta.'); pon('zapato', 'oxford', 'Oxford, el zapato más formal.'); }
    else if (oc === 'boda') pon('flor', '#ffffff', 'Una flor blanca en la solapa es el detalle de boda.');
    else if (oc === 'coctel' || oc === 'verano') pon('cuello', 'nada', 'Sin corbata se ve fresco y actual.');
    if (p.robusto || p.alto) pon('anchoCorbata', 'ancha', 'Una corbata ancha guarda la proporción con un pecho grande.'); else if (p.delgado) pon('anchoCorbata', 'fina', 'Una corbata fina va con una figura delgada.');
    for (const f of favorecen(d)) if (f.k !== 'tela') pon(f.k, f.v, f.por);
    return L.map((q) => ({ ...q, ya: String(d[q.k]) === String(q.v) }));
  }
  return { CLIMA, GUSTO, TIPOS, CORTES, corte, ajustes, lista, favorecen, describe, metros, nBotones };
})();
