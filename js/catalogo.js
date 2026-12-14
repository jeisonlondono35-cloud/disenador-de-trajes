// CATÁLOGO: aquí la empresa cambia telas, colores, zapatos y propuestas sin tocar el resto.
const CAT = {
  pieza: [['2', 'Dos piezas', 'Saco y pantalón'], ['3', 'Tres piezas', 'Saco, chaleco y pantalón']],
  pantalon: [['igual', 'El del corte', 'Sigue el corte del saco'], ['recto', 'Recto', 'El mismo ancho hasta abajo'], ['entubado', 'Entallado', 'Pegado a la pierna'], ['pinzas', 'Con pinzas', 'Amplio arriba, angosto abajo'], ['amplio', 'Amplio', 'Pierna ancha y suelta']],
  estilo: [
    ['clasico', 'Clásico inglés', 'Hombro estructurado, pantalón recto'],
    ['italiano', 'Italiano entallado', 'Cintura marcada, pantalón estrecho'],
    ['moderno', 'Moderno slim', 'Solapa fina, líneas pegadas al cuerpo'],
    ['holgado', 'Holgado', 'Corte relajado, pantalón amplio']],
  tela: [
    ['#1f2d4d', 'Azul marino'], ['#2f4f86', 'Azul real'], ['#7f9dbd', 'Azul cielo'], ['#17171a', 'Negro'],
    ['#3d4046', 'Gris carbón'], ['#8b8f96', 'Gris perla'], ['#5a1a2a', 'Vino'], ['#2c4436', 'Verde botella'],
    ['#5b4030', 'Café'], ['#b59a78', 'Camel'], ['#d8cbb5', 'Arena'], ['#f1eee6', 'Marfil']],
  patron: [['liso', 'Liso'], ['raya', 'Raya diplomática'], ['gales', 'Príncipe de Gales'], ['ventana', 'Cuadro ventana'], ['espiga', 'Espiga']],
  material: [['lana', 'Lana fría', 'Sarga fina, todo el año'], ['lana150', 'Lana Súper 150', 'Delgada y suave'], ['pano', 'Paño', 'Grueso, para tierra fría'], ['jaspe', 'Jaspeada', 'Hilos claros y oscuros'], ['crepe', 'Crepé', 'Mate, de caída suave'], ['lino', 'Lino', 'Fresco, se arruga'], ['terciopelo', 'Terciopelo', 'Para la noche'], ['algodon', 'Algodón', 'Liviano y casual']],
  solapa: [['muesca', 'De muesca'], ['pico', 'De pico'], ['chal', 'Chal']],
  raso: [['no', 'Misma tela'], ['si', 'Raso de seda']],
  botones: [['1', 'Un botón'], ['2', 'Dos botones'], ['3', 'Tres botones'], ['6', 'Cruzado']],
  chaleco: [['recto', 'Recto'], ['cruzado', 'Cruzado']],
  colorChaleco: [['igual', 'Igual al traje'], ['#8b8f96', 'Gris perla'], ['#d8cbb5', 'Arena'], ['#17171a', 'Negro'], ['#f1eee6', 'Marfil'], ['#5a1a2a', 'Vino'], ['#7f9dbd', 'Azul cielo']],
  forro: [['#7d1f35', 'Vino'], ['#2f4f86', 'Azul real'], ['#c9b48a', 'Champaña'], ['#17171a', 'Negro'], ['#7a5aa0', 'Lila'], ['#2f7d6b', 'Esmeralda']],
  camisa: [['#ffffff', 'Blanca'], ['#cfe0f2', 'Azul claro'], ['#f3d9dc', 'Rosa claro'], ['#efe6d2', 'Marfil'], ['#1b1b1e', 'Negra'], ['#d9d4e8', 'Lavanda']],
  cuello: [['corbata', 'Corbata'], ['mono', 'Moño'], ['nada', 'Cuello abierto']],
  colorCorbata: [['#5a1a2a', 'Vino'], ['#1f2d4d', 'Azul marino'], ['#17171a', 'Negro'], ['#9aa0a8', 'Plata'], ['#b98d93', 'Rosa palo'], ['#2c4436', 'Verde botella'], ['#c3a25a', 'Dorado'], ['#6b8fb5', 'Azul cielo']],
  patronCorbata: [['liso', 'Lisa'], ['rayas', 'Rayas'], ['puntos', 'Puntos']],
  panuelo: [['no', 'Sin pañuelo'], ['#ffffff', 'Blanco'], ['#7d1f35', 'Vino'], ['#b98d93', 'Rosa palo'], ['#6b8fb5', 'Azul cielo'], ['#c3a25a', 'Dorado']],
  flor: [['no', 'Sin flor'], ['#ffffff', 'Blanca'], ['#b3283f', 'Roja'], ['#e2a7b0', 'Rosa']],
  zapato: [
    ['oxford', 'Oxford'], ['brogue', 'Brogue'], ['bicolor', 'Bicolor'], ['liso', 'De una pieza'], ['derby', 'Derby'],
    ['monk', 'Doble hebilla'], ['monk1', 'Una hebilla'], ['mocasin', 'Mocasín'], ['borlas', 'Mocasín con borlas'],
    ['chelsea', 'Botín Chelsea'], ['bota', 'Bota con cordones'], ['tenis', 'Tenis de piel']],
  colorZapato: [
    ['#17161a', 'Negro'], ['#3b2418', 'Café oscuro'], ['#5e3a22', 'Chocolate'], ['#8a5230', 'Coñac'], ['#b4713a', 'Miel'], ['#b08b62', 'Camel'], ['#d9c6a5', 'Arena'],
    ['#5a1a24', 'Vino'], ['#a3202c', 'Rojo'], ['#1f2d4d', 'Azul marino'], ['#2f5f8f', 'Azul medio'], ['#24483a', 'Verde bosque'], ['#5d5f3a', 'Oliva'],
    ['#54565c', 'Gris'], ['#a9abb0', 'Gris claro'], ['#f0ede6', 'Blanco']],
  suela: [['negra', 'Negra'], ['cuero', 'Cuero natural'], ['blanca', 'Blanca']],
  acabado: [['piel', 'Piel lisa'], ['charol', 'Charol'], ['gamuza', 'Gamuza']],
  piel: [['#f6d7c3', 'Muy clara'], ['#e8b996', 'Clara'], ['#cf9468', 'Trigueña clara'], ['#bd8054', 'Trigueña'], ['#a96c42', 'Morena'], ['#95603b', 'Canela'], ['#7a4a2c', 'Oscura'], ['#4c2d1d', 'Muy oscura']],
  peinado: [
    ['corto', 'Corto al frente'], ['degradado', 'Degradado'], ['copete', 'Copete'], ['lado', 'De lado'], ['atras', 'Hacia atrás'], ['rizos', 'Rizos con degradado'], ['crespo', 'Crespo corto'], ['rizado', 'Rizado'], ['afro', 'Afro'],
    ['largo', 'Largo'], ['coleta', 'Coleta'], ['calvo', 'Rapado'], ['liso', 'Sin pelo']],
  colorPelo: [['#17120f', 'Negro'], ['#3d2718', 'Castaño oscuro'], ['#74492b', 'Castaño'], ['#c39a5b', 'Rubio'], ['#93421f', 'Pelirrojo'], ['#a5a3a0', 'Canoso'], ['#e4e1da', 'Blanco']],
  barba: [['no', 'Sin barba'], ['sombra', 'Barba de días'], ['corta', 'Barba corta'], ['completa', 'Barba completa'], ['candado', 'Candado'], ['bigote', 'Bigote']],
  // personas creadas con IA (ver modelos/persona-*.js): clave, nombre, descripción
  persona: [['p1', 'Andrés', 'Moreno, barba de días'], ['p2', 'Felipe', 'Piel clara, barba corta'], ['p3', 'Jairo', 'Trigueño, sin barba'], ['p4', 'Sebastián', 'Trigueño, pelo atrás'], ['p5', 'Yeison', 'Piel oscura, crespo'], ['p6', 'Wilson', 'Trigueño, bigote'],
    ['p7', 'Camilo', 'Castaño, barba de días'], ['p8', 'Jhon', 'Moreno, pelo rizado'], ['p9', 'Mateo', 'Trigueño, copete'], ['p10', 'Hernán', 'Trigueño, candado'], ['p11', 'Ricardo', 'Piel clara, canoso'], ['p12', 'Álvaro', 'Mayor, canoso']],
  rostro: [['base', 'Modelo 1'], ['h2', 'Modelo 2'], ['h3', 'Modelo 3'], ['h5', 'Modelo 4'], ['h11', 'Modelo 5'],
    ['m1', 'Modelo 6'], ['m2', 'Modelo 7'], ['m3', 'Modelo 8'], ['m4', 'Modelo 9'], ['m5', 'Modelo 10'], ['m6', 'Modelo 11'], ['m7', 'Modelo 12']],
  pose: [['natural', 'Natural'], ['boton', 'Mano en el botón'], ['cruzados', 'Brazos cruzados'], ['frente', 'Manos al frente'], ['atras', 'Manos atrás'], ['caminando', 'Caminando']],
  hora: [['dia', 'Día'], ['noche', 'Noche']],
  fondo: [['ocasion', 'Según la ocasión', 'Cambia con el evento'], ['sastreria', 'Sastrería', 'Salón clásico, luz cálida'], ['estudio', 'Estudio', 'Fondo liso de color'], ['salon', 'Salón de gala', ''], ['palacio', 'Recibidor', ''], ['capilla', 'Capilla de boda', ''], ['terraza', 'Terraza en la ciudad', ''], ['mar', 'Balcón al mar', '']],
  colorFondo: [['#b4c2d2', 'Azul gris'], ['#e9e7e2', 'Blanco cálido'], ['#8d949e', 'Gris'], ['#2a3039', 'Grafito'], ['#14233f', 'Azul noche'], ['#4a1620', 'Vino'], ['#c9b79c', 'Arena']]
};
// tono y pelo con que empieza cada cara
// de cada cara: piel, color de pelo, peinado y barba con que aparece
const TONO_ROSTRO = {
  base: ['#cf9468', '#241811', 'lado', 'no'], h2: ['#bd8054', '#17120f', 'corto', 'no'], h3: ['#dda982', '#2f1f15', 'atras', 'sombra'], h5: ['#a96c42', '#17120f', 'degradado', 'corta'], h11: ['#d8a078', '#3d2718', 'copete', 'corta'],
  m1: ['#c98d60', '#17120f', 'degradado', 'candado'], m2: ['#95603b', '#17120f', 'rizos', 'bigote'], m3: ['#cf9468', '#2f1f15', 'lado', 'sombra'], m4: ['#6f432a', '#17120f', 'calvo', 'completa'], m5: ['#54331f', '#17120f', 'crespo', 'sombra'], m6: ['#cf9b72', '#a5a3a0', 'atras', 'bigote'], m7: ['#bd8054', '#17120f', 'rizos', 'no']
};
// caras nuevas mezclando dos modelos: [forma de partida, forma hacia la que va, cuánto de su forma, cuánto de su piel]
const MEZCLAS = { m1: ['base', 'h5', .75, .5], m2: ['h5', 'h2', .5, .3], m3: ['h3', 'base', .6, 0], m4: ['h5', 'base', .25, .12], m5: ['h5', 'h2', .3, .2], m6: ['h11', 'h3', .6, .35], m7: ['h2', 'h5', .5, .55] };
// proporciones de cada cara (ver rasgos en vista3d.js)
const RASGOS = {
  base: { nariz: .08, labios: .08 }, h2: { nariz: .12, pomulo: .05, labios: .12, puente: .18, ojo: -.12 }, h3: { nariz: .05, labios: .1 }, h5: { nariz: .1 }, h11: { nariz: .14, labios: .22, quijada: .05, cara: .02 },
  m1: { nariz: .12, cara: .03, labios: .12 }, m2: { nariz: .22, labios: .24, pomulo: .04, cara: .03 }, m3: { nariz: .1, labios: .14, quijada: -.04, menton: .2 }, m4: { nariz: .3, labios: .42, quijada: .05, puente: -.1 }, m5: { nariz: .34, labios: .5, pomulo: .05, quijada: -.03, puente: -.12 }, m6: { nariz: .16, cara: .04, quijada: .06 }, m7: { nariz: .12, labios: .2, quijada: -.05, pomulo: .03, puente: .12, ojo: -.14 }
};
// qué panorama usa cada ocasión
const FONDO_OCASION = { boda: 'capilla', invitado: 'palacio', negocios: 'terraza', gala: 'salon', coctel: 'lounge', graduacion: 'palacio', verano: 'mar', luto: 'iglesia' };
// contexturas de un clic: medidas del cuerpo en centímetros (la estatura no cambia, salvo en alto y bajo)
const CONTEXTURAS = [
  ['Delgado', { hombros: 43, pecho: 90, cintura: 74, cadera: 90, barriga: 0 }], ['Medio', { hombros: 46, pecho: 100, cintura: 86, cadera: 100, barriga: 0 }],
  ['Atlético', { hombros: 51, pecho: 110, cintura: 84, cadera: 100, barriga: 0 }], ['Robusto', { hombros: 51, pecho: 118, cintura: 108, cadera: 114, barriga: 3 }],
  ['Con barriga', { hombros: 48, pecho: 110, cintura: 112, cadera: 108, barriga: 6 }], ['Alto', { estatura: 192 }], ['Bajo', { estatura: 163 }]];

// clave, nombre, mínimo, máximo (centímetros)
const MEDIDAS = [
  ['estatura', 'Estatura', 145, 205], ['hombros', 'Hombros', 34, 60], ['pecho', 'Pecho', 78, 140],
  ['cintura', 'Cintura', 58, 140], ['cadera', 'Cadera', 80, 140], ['manga', 'Largo de manga', 50, 75], ['pierna', 'Entrepierna', 65, 95]];
const CUERPOS = {
  caballero: { estatura: 176, hombros: 46, pecho: 100, cintura: 86, cadera: 100, manga: 63, pierna: 80 }
};

const look = (o) => ({ pantalon: 'igual', colorPantalon: 'igual', patron: 'liso', material: 'lana', raso: 'no', chaleco: 'recto', colorChaleco: 'igual', forro: '#2f4f86', camisa: '#ffffff', cuello: 'corbata', patronCorbata: 'liso', panuelo: '#ffffff', flor: 'no', acabado: 'piel', suela: 'negra', ...o });

// Cada ocasión: nombre, frase, escenario, colores del escenario y propuestas.
const OCASIONES = {
  boda: { n: 'Novio', t: 'La boda propia', e: 'arco', wall: '#c3ccd8', floor: '#8f9bad', looks: [
    ['Azul de ceremonia', look({ pieza: '3', estilo: 'italiano', tela: '#1f2d4d', solapa: 'pico', botones: '1', colorCorbata: '#9aa0a8', flor: '#ffffff', zapato: 'oxford', colorZapato: '#17161a' })],
    ['Arena de jardín', look({ pieza: '3', estilo: 'moderno', tela: '#d8cbb5', material: 'lino', solapa: 'muesca', botones: '2', colorCorbata: '#2c4436', flor: '#ffffff', zapato: 'mocasin', colorZapato: '#8a5230' })],
    ['Esmoquin de noche', look({ pieza: '2', estilo: 'clasico', tela: '#17171a', solapa: 'chal', raso: 'si', botones: '1', cuello: 'mono', colorCorbata: '#17171a', flor: '#b3283f', zapato: 'oxford', acabado: 'charol', colorZapato: '#17161a' })]] },
  invitado: { n: 'Invitado a boda', t: 'Elegante sin competir', e: 'arco', wall: '#cbd1d8', floor: '#99a3af', looks: [
    ['Gris perla', look({ pieza: '2', estilo: 'italiano', tela: '#8b8f96', solapa: 'muesca', botones: '2', camisa: '#cfe0f2', colorCorbata: '#1f2d4d', zapato: 'derby', colorZapato: '#3b2418' })],
    ['Verde botella', look({ pieza: '3', estilo: 'moderno', tela: '#2c4436', solapa: 'pico', botones: '2', colorCorbata: '#c3a25a', zapato: 'monk', colorZapato: '#3b2418' })]] },
  negocios: { n: 'Negocios', t: 'Oficina y reuniones', e: 'ciudad', wall: '#b4c2d2', floor: '#7f8da0', looks: [
    ['Raya diplomática', look({ pieza: '2', estilo: 'clasico', tela: '#1f2d4d', patron: 'raya', material: 'lana150', solapa: 'muesca', botones: '2', colorCorbata: '#5a1a2a', zapato: 'oxford', colorZapato: '#17161a' })],
    ['Cruzado de director', look({ pieza: '2', estilo: 'italiano', tela: '#3d4046', patron: 'gales', solapa: 'pico', botones: '6', camisa: '#cfe0f2', colorCorbata: '#1f2d4d', patronCorbata: 'puntos', zapato: 'monk', colorZapato: '#3b2418' })]] },
  gala: { n: 'Gala', t: 'Etiqueta rigurosa', e: 'cortina', wall: '#1d2f52', floor: '#101b32', looks: [
    ['Esmoquin clásico', look({ pieza: '2', estilo: 'clasico', tela: '#17171a', solapa: 'pico', raso: 'si', botones: '1', cuello: 'mono', colorCorbata: '#17171a', zapato: 'oxford', acabado: 'charol', colorZapato: '#17161a' })],
    ['Terciopelo azul', look({ pieza: '2', estilo: 'italiano', tela: '#1f2d4d', material: 'terciopelo', solapa: 'chal', raso: 'si', botones: '1', cuello: 'mono', colorCorbata: '#17171a', zapato: 'mocasin', acabado: 'charol', colorZapato: '#17161a' })]] },
  coctel: { n: 'Cóctel', t: 'Fiesta de noche', e: 'luces', wall: '#52688a', floor: '#33445f', looks: [
    ['Sin corbata', look({ pieza: '2', estilo: 'moderno', tela: '#2f4f86', solapa: 'muesca', botones: '1', cuello: 'nada', colorCorbata: '#1f2d4d', zapato: 'chelsea', colorZapato: '#17161a' })],
    ['Vino entallado', look({ pieza: '3', estilo: 'italiano', tela: '#5a1a2a', solapa: 'pico', botones: '1', camisa: '#1b1b1e', cuello: 'nada', colorCorbata: '#17171a', panuelo: 'no', zapato: 'mocasin', colorZapato: '#17161a' })]] },
  graduacion: { n: 'Graduación', t: 'El primer traje importante', e: 'luces', wall: '#aebdd3', floor: '#7b8ba5', looks: [
    ['Azul real', look({ pieza: '3', estilo: 'moderno', tela: '#2f4f86', solapa: 'muesca', botones: '2', colorCorbata: '#9aa0a8', zapato: 'brogue', colorZapato: '#8a5230' })],
    ['Negro sencillo', look({ pieza: '2', estilo: 'moderno', tela: '#17171a', solapa: 'muesca', botones: '2', colorCorbata: '#5a1a2a', zapato: 'derby', colorZapato: '#17161a' })]] },
  verano: { n: 'Playa y verano', t: 'Calor y aire libre', e: 'playa', wall: '#b3cbdc', floor: '#cfc8b8', looks: [
    ['Lino arena', look({ pieza: '2', estilo: 'holgado', tela: '#d8cbb5', material: 'lino', solapa: 'muesca', botones: '2', cuello: 'nada', colorCorbata: '#6b8fb5', panuelo: '#6b8fb5', zapato: 'mocasin', acabado: 'gamuza', colorZapato: '#b08b62' })],
    ['Azul cielo', look({ pieza: '2', estilo: 'italiano', tela: '#7f9dbd', material: 'algodon', solapa: 'muesca', botones: '2', cuello: 'nada', colorCorbata: '#1f2d4d', zapato: 'tenis', colorZapato: '#f0ede6' })]] },
  luto: { n: 'Luto', t: 'Sobrio y discreto', e: 'sobrio', wall: '#b9bec6', floor: '#858c97', looks: [
    ['Negro completo', look({ pieza: '2', estilo: 'clasico', tela: '#17171a', solapa: 'muesca', botones: '2', colorCorbata: '#17171a', panuelo: 'no', zapato: 'oxford', colorZapato: '#17161a' })],
    ['Gris carbón', look({ pieza: '2', estilo: 'clasico', tela: '#3d4046', solapa: 'muesca', botones: '2', colorCorbata: '#17171a', panuelo: 'no', zapato: 'derby', colorZapato: '#17161a' })]] }
};

// Reglas de sastrería: devuelven un aviso cuando la combinación no conviene.
function consejos(d) {
  const r = [], negro = d.tela === '#17171a', cafe = ['#3b2418', '#5e3a22', '#8a5230', '#b4713a', '#b08b62'].includes(d.colorZapato);
  if (d.ocasion === 'gala') {
    if (d.cuello !== 'mono') r.push('La etiqueta de gala pide moño, no corbata.');
    if (d.raso === 'no') r.push('Para gala, la solapa va en raso de seda.');
    if (!['oxford', 'liso', 'mocasin'].includes(d.zapato)) r.push('Con esmoquin combina mejor un Oxford de charol.');
  }
  if (d.ocasion === 'luto') {
    if (d.panuelo !== 'no' || d.flor !== 'no') r.push('En luto conviene quitar el pañuelo y la flor.');
    if (!negro && d.tela !== '#3d4046') r.push('Para luto, elige negro o gris carbón.');
  }
  if (negro && cafe) r.push('El traje negro se lleva con zapato negro, no café.');
  if (d.ocasion === 'invitado' && d.tela === '#f1eee6') r.push('El marfil se reserva para quien se casa.');
  if (d.ocasion === 'verano' && ['lana', 'lana150', 'terciopelo'].includes(d.material)) r.push('Con calor, el lino o el algodón son más frescos.');
  if (d.ocasion === 'negocios' && d.zapato === 'tenis') r.push('Para reuniones formales, cambia los tenis por Oxford o Derby.');
  if (d.botones === '6' && d.solapa !== 'pico') r.push('El saco cruzado lleva tradicionalmente solapa de pico.');
  if (d.botones === '6' && d.pieza === '3') r.push('El saco cruzado se lleva cerrado y tapa el chaleco: dos piezas bastan.');
  if (d.cuello === 'corbata' && d.colorCorbata === d.panuelo) r.push('Mejor que el pañuelo combine con la corbata sin ser idéntico.');
  if (d.raso === 'si' && d.patron !== 'liso') r.push('El raso en la solapa luce mejor con tela lisa.');
  return r;
}

// EXPOSICIÓN: los trajes que se ven al abrir la app. Cada uno tiene su foto en img/traje-<clave>.webp; si cambias cómo se ve uno, hay que volver a sacar su foto.
const EXPO = [
  { id: 'ceremonia', n: 'Tres piezas de ceremonia', q: 'Con chaleco y solapa de pico. Elegante aun sin el saco.', l: look({ pieza: '3', estilo: 'italiano', tela: '#1f2d4d', solapa: 'pico', botones: '1', boton: 'cuerno', colorCorbata: '#9aa0a8', flor: '#ffffff', zapato: 'oxford', colorZapato: '#17161a' }), pose: 'natural' },
  { id: 'clasico', n: 'Dos piezas clásico', q: 'El que sirve para casi todo, con pantalón recto.', l: look({ pieza: '2', estilo: 'clasico', pantalon: 'recto', tela: '#3d4046', solapa: 'muesca', botones: '2', boton: 'cuernoN', camisa: '#cfe0f2', colorCorbata: '#1f2d4d', zapato: 'oxford', colorZapato: '#17161a' }), pose: 'boton' },
  { id: 'esmoquin', n: 'Esmoquin', q: 'Solapa chal de raso y moño, para la noche.', l: look({ pieza: '2', estilo: 'italiano', tela: '#17171a', solapa: 'chal', raso: 'si', botones: '1', boton: 'forrado', cuello: 'mono', colorCorbata: '#17171a', zapato: 'oxford', acabado: 'charol', colorZapato: '#17161a' }), pose: 'frente' },
  { id: 'cruzado', n: 'Saco cruzado', q: 'Seis botones y solapa de pico. Se lleva cerrado.', l: look({ pieza: '2', estilo: 'italiano', pantalon: 'pinzas', tela: '#2c4436', solapa: 'pico', botones: '6', boton: 'cuerno', colorCorbata: '#c3a25a', zapato: 'monk', colorZapato: '#3b2418' }), pose: 'natural' },
  { id: 'raya', n: 'Raya diplomática', q: 'Raya fina vertical, para negocios.', l: look({ pieza: '2', estilo: 'clasico', tela: '#1f2d4d', patron: 'raya', material: 'lana150', solapa: 'muesca', botones: '2', boton: 'cuerno', colorCorbata: '#5a1a2a', zapato: 'oxford', colorZapato: '#17161a' }), pose: 'cruzados' },
  { id: 'real', n: 'Tres piezas azul real', q: 'Corte moderno. Aquí sin el saco, para ver el chaleco.', l: look({ pieza: '3', estilo: 'moderno', pantalon: 'entubado', tela: '#2f4f86', solapa: 'muesca', botones: '2', boton: 'cuerno', colorCorbata: '#9aa0a8', zapato: 'brogue', colorZapato: '#8a5230' }), pose: 'caminando' },
  { id: 'terciopelo', n: 'Saco de terciopelo', q: 'Vino con solapa negra de raso, para una gala.', l: look({ pieza: '2', estilo: 'italiano', tela: '#5a1a2a', colorPantalon: '#17171a', material: 'terciopelo', solapa: 'chal', raso: 'si', botones: '1', boton: 'forrado', cuello: 'mono', colorCorbata: '#17171a', zapato: 'mocasin', acabado: 'charol', colorZapato: '#17161a' }), pose: 'boton' },
  { id: 'lino', n: 'Lino relajado', q: 'Fresco y sin corbata, para tierra caliente.', l: look({ pieza: '2', estilo: 'holgado', pantalon: 'amplio', tela: '#d8cbb5', material: 'lino', solapa: 'muesca', botones: '2', boton: 'corozo', cuello: 'nada', panuelo: '#6b8fb5', zapato: 'mocasin', acabado: 'gamuza', colorZapato: '#b08b62' }), pose: 'atras' },
  { id: 'gris', n: 'Italiano gris perla', q: 'Hombro suave y cintura marcada.', l: look({ pieza: '2', estilo: 'italiano', pantalon: 'entubado', tela: '#8b8f96', solapa: 'muesca', botones: '2', boton: 'cuernoN', colorCorbata: '#1f2d4d', zapato: 'derby', colorZapato: '#3b2418' }), pose: 'natural' },
  { id: 'combinado', n: 'Saco y pantalón distintos', q: 'Saco a cuadros con pantalón camel y cuello abierto.', l: look({ pieza: '2', estilo: 'moderno', pantalon: 'recto', tela: '#2f4f86', patron: 'ventana', colorPantalon: '#b08b62', solapa: 'muesca', botones: '2', boton: 'cuernoM', cuello: 'nada', zapato: 'chelsea', colorZapato: '#3b2418' }), pose: 'natural' }
];
