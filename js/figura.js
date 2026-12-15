// DIBUJO: convierte un diseño en SVG. La silueta se calcula con las medidas en centímetros.
let _uid = 0;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, c, t) => { const A = hex(a), B = hex(c); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const luz = (h) => { const [r, g, z] = hex(h); return (r * .3 + g * .59 + z * .11) / 255; };
const linea = (h) => luz(h) < .15 ? mix(h, '#ffffff', .24) : mix(h, '#0a0f1e', .55);
const lim = (v, a, z) => Math.max(a, Math.min(z, v));

function patron(id, tipo, c, rot = 0) {
  if (tipo?.id) { const m = Telas.mini(tipo); return `<pattern id="${id}" width="${m.w.toFixed(2)}" height="${m.h.toFixed(2)}" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot + m.giro})"><image href="${m.src}" width="${(m.w + .15).toFixed(2)}" height="${(m.h + .15).toFixed(2)}" preserveAspectRatio="none"/></pattern>`; }
  const l = luz(c) < .45 ? mix(c, '#ffffff', .38) : mix(c, '#20242c', .34);
  const s = {
    liso: [8, ''],
    raya: [9, `<path d="M4.5 0V9" stroke="${l}" stroke-width=".8"/>`],
    ventana: [24, `<path d="M12 0V24M0 12H24" stroke="${l}" stroke-width=".9"/>`],
    gales: [20, `<path d="M1 0V20M3.5 0V20M6 0V20M8.5 0V20M0 1H20M0 3.5H20M0 6H20M0 8.5H20" stroke="${l}" stroke-width=".7" opacity=".6"/><path d="M15 0V20M0 15H20" stroke="${l}" stroke-width=".6"/>`],
    espiga: [8, `<path d="M0 4L4 0L8 4M0 8L4 4L8 8" stroke="${l}" stroke-width=".7" fill="none" opacity=".65"/>`]
  }[tipo];
  return `<pattern id="${id}" width="${s[0]}" height="${s[0]}" patternUnits="userSpaceOnUse" patternTransform="rotate(${rot})"><rect width="${s[0]}" height="${s[0]}" fill="${c}"/>${s[1]}</pattern>`;
}

function escena(o) {
  const w = o.wall, f = o.floor, cl = mix(w, '#ffffff', .35), os = mix(w, '#000000', .12);
  const base = `<rect x="-1500" y="-900" width="3400" height="1720" fill="${w}"/>`;
  const piso = `<rect x="-1500" y="806" width="3400" height="900" fill="${f}"/><rect x="-1500" y="800" width="3400" height="7" fill="${mix(f, '#ffffff', .3)}"/>`;
  const E = {
    arco: () => {
      let h = '';
      for (let i = 0; i < 26; i++) {
        const a = Math.PI * (1 + i / 25), R = 232 + (i % 3) * 9, x = 200 + R * Math.cos(a), y = 300 + R * 1.15 * Math.sin(a);
        h += `<ellipse cx="${x}" cy="${y}" rx="${15 + i % 4 * 3}" ry="9" transform="rotate(${i * 47} ${x} ${y})" fill="${i % 4 === 1 ? '#fff6f2' : mix('#5f7358', w, i % 3 * .18)}"/>`;
      }
      return `<path d="M-30 800V300a230 264 0 0 1 460 0V800Z" fill="${cl}" stroke="${os}" stroke-width="10"/>${h}`;
    },
    ciudad: () => {
      let h = `<rect x="-420" y="-900" width="1240" height="1700" fill="${cl}"/>`;
      [90, 190, 130, 260, 160, 210, 110, 240, 170, 140, 220].forEach((v, i) => h += `<rect x="${-420 + i * 113}" y="${800 - v * 1.7}" width="${92 + i % 3 * 10}" height="${v * 1.7}" fill="${i % 2 ? mix(w, '#ffffff', .12) : w}"/>`);
      return h + [-420, -110, 200, 510, 820].map((x) => `<rect x="${x - 5}" y="-900" width="10" height="1700" fill="${os}"/>`).join('') + `<rect x="-420" y="230" width="1240" height="7" fill="${os}"/>`;
    },
    cortina: () => {
      let h = '';
      for (let i = -32; i < 40; i++) h += `<path d="M${i * 46} -900V800H${i * 46 + 20}V-900Z" fill="${mix(w, '#000000', .16)}"/><path d="M${i * 46 + 32} -900V800h5V-900Z" fill="${mix(w, '#ffffff', .12)}"/>`;
      return h;
    },
    luces: () => `<rect x="-1500" y="610" width="3400" height="190" fill="${os}"/><rect x="-1500" y="604" width="3400" height="7" fill="${cl}"/>` + [[-120, 190], [20, 90], [385, 130], [520, 240], [-250, 60]].map(([x, y]) => `<path d="M${x} -900V${y}" stroke="${os}" stroke-width="3"/><circle cx="${x}" cy="${y + 26}" r="62" fill="#fff" opacity=".18"/><circle cx="${x}" cy="${y + 26}" r="27" fill="#fff3d9"/>`).join(''),
    playa: () => `<circle cx="372" cy="200" r="62" fill="#fff4d4"/><rect x="-1500" y="520" width="3400" height="290" fill="#5fa9b8"/><path d="M-1500 640Q-700 620 200 645T1900 630V810H-1500Z" fill="#8ccad2"/><path d="M-1500 760Q-500 735 300 762T1900 750V815H-1500Z" fill="#f5fbfa"/>`,
    sobrio: () => [-260, -70, 470, 660].map((x) => `<rect x="${x - 34}" y="-900" width="68" height="1700" fill="${cl}"/><rect x="${x + 14}" y="-900" width="20" height="1700" fill="${os}"/>`).join('')
  };
  return base + E[o.e]() + piso;
}

// cabeza de figurín: rostro apenas insinuado, con la piel, el pelo y la barba de la persona
const OSCURO_PELO = (h) => mix(h, '#0d0b10', .38);
function cabeza(d, u) {
  const sk = d.piel, so = mix(sk, '#3d1a14', .3), lu = mix(sk, '#fff1dc', .28), P = d.colorPelo || '#17120f', Po = OSCURO_PELO(P), Pl = mix(P, '#ffffff', .22), tin = mix(sk, '#1d1216', .78), pe = d.peinado;
  const cara = 'M200 41C221 41 233 54 233.500 76C234 92 231.500 106 227 118C222 131 211 143.500 200 144C189 143.500 178 131 173 118C168.500 106 166 92 166.500 76C167 54 179 41 200 41Z';
  const oreja = (s) => `<path d="M${200 + s * 32.500} 84C${200 + s * 39} 79 ${200 + s * 41.500} 86 ${200 + s * 39.500} 94C${200 + s * 38} 101 ${200 + s * 35} 106 ${200 + s * 31} 104Z" fill="${s < 0 ? sk : so}" stroke="${tin}" stroke-width=".9"/>`;
  // volumen del pelo: [alto de la corona, cuánto sobresale a los lados, nacimiento en la frente]
  const [alto, lado, frente] = { degradado: [29, 33.2, 58], copete: [18, 34.5, 55], lado: [24, 35.5, 56], atras: [26, 35, 51], rizado: [19, 38, 59], rizos: [16, 40, 61], crespo: [28, 35, 58], afro: [5, 48, 58], calvo: [0, 0, 0], liso: [0, 0, 0] }[pe] || [26, 35, 57];
  const ancho = lado > 36.5, fin = ancho ? 86 : 82; let pelo = '';
  if (alto) {
    const m = (alto + fin) / 2, a = `M${200 - 33} 95Q${200 - 34.6} 88 ${200 - 33.6} ${fin}${ancho ? `C${199 - lado} ${fin - 2} ${197 - lado} ${m + 8} ${200 - lado} ${m - 4}` : `L${200 - lado} 70`}C${200 - lado * .98} ${alto + 9} ${200 - lado * .5} ${alto} 200 ${alto}C${200 + lado * .5} ${alto} ${200 + lado * .98} ${alto + 9} ${ancho ? `${200 + lado} ${m - 4}C${203 + lado} ${m + 8} ${201 + lado} ${fin - 2}` : `${200 + lado} 70L`} ${200 + 33.6} ${fin}Q${200 + 34.6} 88 ${200 + 33} 95L${200 + 30.5} 92C${200 + 30.5} 80 ${200 + 30} ${frente + 14} 225 ${frente + 8}Q219 ${frente + 1} ${pe === 'lado' ? 188 : 200} ${frente - 4}Q181 ${frente + 1} 175 ${frente + 8}C${200 - 30} ${frente + 14} ${200 - 30.5} 80 ${200 - 30.5} 92Z`;
    let t = '';
    if (['rizado', 'rizos', 'afro', 'crespo'].includes(pe)) { for (let i = 0; i < 46; i++) { const g = i * 2.399, r = Math.sqrt((i + .5) / 46), x = 200 + r * lado * 1.02 * Math.cos(g), y = (alto + 80) / 2 + r * (84 - alto) / 2 * Math.sin(g), q = pe === 'crespo' ? 3 : 5.200; t += `<path d="M${(x - q).toFixed(1)} ${y.toFixed(1)}q${q / 2} ${-q} ${q} 0q${q / 2} ${q * .8} ${q} 0" fill="none" stroke="${i % 3 ? Po : Pl}" stroke-width="1.1" opacity="${i % 3 ? .8 : .5}"/>`; } }
    else for (let i = 0; i < 13; i++) { const x = 178 + i * 3.700, v = pe === 'atras' || pe === 'copete' || pe === 'foto' ? -1 : 1, x2 = 200 + (x - 200) * (v < 0 ? 1.16 : 1.1) + (pe === 'lado' ? 13 : v < 0 ? 0 : 5); t += `<path d="M${x.toFixed(1)} ${frente}Q${((x + x2) / 2 + 2).toFixed(1)} ${(alto + frente) / 2} ${x2.toFixed(1)} ${alto + 5 + Math.abs(i - 6) * 1.500}" fill="none" stroke="${i % 4 === 1 ? Pl : Po}" stroke-width="${i % 4 === 1 ? 1.2 : 1}" opacity="${i % 4 === 1 ? .55 : .7}"/>`; }
    pelo = `<path d="${a}" fill="${P}" stroke="${Po}" stroke-width="1" stroke-linejoin="round"/><clipPath id="${u}h"><path d="${a}"/></clipPath><g clip-path="url(#${u}h)">${t}<path d="M214 ${alto}C232 ${alto + 10} 236 60 226 90H250V0Z" fill="${Po}" opacity=".4"/></g>`;
  }
  const bb = d.barba, llena = bb === 'completa' ? .95 : bb === 'corta' ? .62 : 0, barba = (llena ? `<path d="M170.500 92C171 108 174 120 179 129C185 139 192 ${bb === 'completa' ? 150 : 145} 200 ${bb === 'completa' ? 150.500 : 145}C208 ${bb === 'completa' ? 150 : 145} 215 139 221 129C226 120 229 108 229.500 92C226 104 221 111 213 112Q200 107 187 112C179 111 174 104 170.500 92ZM190 119Q200 115.500 210 119Q206 126 200 126Q194 126 190 119Z" fill="${P}" fill-rule="evenodd" opacity="${llena}"/>` : '')
    + (bb === 'bigote' || bb === 'candado' ? `<path d="M187 117Q192 109.500 200 111.500Q208 109.500 213 117Q206 115.500 200 115.500Q194 115.500 187 117Z" fill="${P}"/>` : '') + (bb === 'candado' ? `<path d="M190 128Q200 124.500 210 128Q209 142 200 145Q191 142 190 128Z" fill="${P}" opacity=".9"/>` : '');
  const ojo = (x) => `<path d="M${x - 6.500} 85.500Q${x} 80.500 ${x + 6.500} 85.500" fill="none" stroke="${tin}" stroke-width="1.700" stroke-linecap="round"/><ellipse cx="${x}" cy="86" rx="2.300" ry="2.500" fill="${tin}"/><path d="M${x - 8.500} 77.500Q${x} 73.500 ${x + 8.500} 76.500" fill="none" stroke="${luz(P) > .5 ? mix(P, '#3a2a22', .4) : Po}" stroke-width="2.600" stroke-linecap="round" opacity=".9"/>`;
  return `<path d="${cara}" fill="${sk}" stroke="${tin}" stroke-width="1"/><clipPath id="${u}c"><path d="${cara}"/></clipPath><g clip-path="url(#${u}c)"><path d="M219 40C213 70 224 88 218 106C213 124 203 134 192 146H244V36Z" fill="${so}" opacity=".5"/><path d="M178 52Q190 46 200 50L196 66Q184 62 176 70Z" fill="${lu}" opacity=".55"/><path d="M176 96Q184 94 188 101Q182 108 177 105Z" fill="${lu}" opacity=".4"/></g>
    ${ojo(186)}${ojo(214)}<path d="M202.500 86Q205.500 98 206 102.500Q203 106.500 197 105" stroke="${so}" stroke-width="1.700" fill="none" stroke-linecap="round"/>${barba}<path d="M190.500 119.500Q195 121 200 120.500Q205 121 209.500 119.500" stroke="${mix(sk, '#5c1f22', .66)}" stroke-width="1.800" fill="none" stroke-linecap="round"/><path d="M195 125.500Q200 127.500 205 125.500" stroke="${so}" stroke-width="1.300" fill="none"/>${pelo}${oreja(-1)}${oreja(1)}`.replace(/(\d\.\d)00\b/g, '$1') + '\u0000';
}

// modelos y peinados nuevos que el boceto dibuja con la forma más parecida
const PARECIDO = { bicolor: 'brogue', liso: 'oxford', monk1: 'monk', borlas: 'mocasin', bota: 'derby', kitten: 'tacon', plano: 'tacon' };
function figura(d, o = {}) {
  d = { ...d, zapato: PARECIDO[d.zapato] || d.zapato };
  const u = 'f' + (++_uid), k = d.estatura / 176, q = 1 / k, dama = d.cuerpo === 'dama';
  // hombrera, holgura, medio ancho de pierna, ancho de solapa
  const [pad, ease, tw, lw] = { clasico: [3, 5, 23, 22], italiano: [1, 0, 18, 20], moderno: [0, 1, 16.5, 13], holgado: [5, 10, 29, 23] }[d.estilo];
  const S = lim(84 * d.hombros / 46 * q, 62, 112) + pad, W = lim(58 * d.cintura / 86 * q, 40, 98), H = lim(67 * d.cadera / 100 * q, 52, 100);
  const C = Math.min(lim(69 * d.pecho / 100 * q, 52, 98), S - 8) + ease * .5, JW = W + 5 + ease, JH = Math.max(H + 6 + ease * .7, JW + 2);
  const J = dama ? 462 : 478, saco = d.saco, N = 25, sinSaco = saco === 'sin', db = d.botones === '6';
  const cT = d.tela, ln = linea(cT), cC = d.colorChaleco === 'igual' ? cT : d.colorChaleco, lc = linea(cC), cam = d.camisa, lcam = mix(cam, luz(cam) < .3 ? '#ffffff' : '#3b4a63', .2);
  const T = `url(#${u}t)`, sombra = `url(#${u}s)`, sol = d.raso === 'si' ? `url(#${u}r)` : null, sk = d.piel, so = mix(sk, '#4a1f12', .24);
  const g = (p, fill, st = ln, sw = 1) => `<path d="${p}" fill="${fill}"/><path d="${p}" fill="${sombra}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const X = (s) => (x) => (200 + s * x).toFixed(1);
  const boton = (x, y, c = ln, r = 3.1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${mix(c, '#000000', .35)}" stroke="${mix(c, '#ffffff', .25)}" stroke-width=".8"/>`;
  const chico = (t) => t && `<g transform="translate(8 12) scale(.96)">${t}</g>`;
  const [cabe, pelAtras = ''] = cabeza(d, u).split('\u0000');

  const dib = (typeof Telas !== 'undefined' && Telas.de(d)) || d.patron;
  let h = `<defs>${patron(u + 't', dib, cT)}${patron(u + 'm1', dib, cT, -4)}${patron(u + 'm-1', dib, cT, 4)}${patron(u + 'l1', dib, cT, 18)}${patron(u + 'l-1', dib, cT, -18)}${patron(u + 'v', d.colorChaleco === 'igual' ? dib : 'liso', cC)}
    <linearGradient id="${u}s" gradientUnits="userSpaceOnUse" x1="95" y1="0" x2="305" y2="40"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".42" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
    <linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#333338"/><stop offset=".45" stop-color="#77777d"/><stop offset="1" stop-color="#17171a"/></linearGradient></defs>` + chico(pelAtras);

  // zapatos de frente
  const fx = 30 + tw * .42, z = d.colorZapato, zl = linea(z);
  [-1, 1].forEach((s) => {
    const x = X(s), pun = d.zapato === 'tacon' ? 5 : 11;
    const pz = `M${x(fx - 13)} 806C${x(fx - 17)} 830 ${x(fx - 10)} 846 ${x(fx + 3 - pun * .5)} 854Q${x(fx + 5)} 858 ${x(fx + 6 + pun)} 853C${x(fx + 22)} 842 ${x(fx + 20)} 824 ${x(fx + 13)} 806Z`, su = d.zapato === 'tenis' ? '#ffffff' : mix(z, '#000000', .55);
    h += `<path d="${pz}" transform="translate(0 2.5)" fill="${su}" stroke="${su}" stroke-width="3" stroke-linejoin="round"/>` + g(pz, z, zl, .8);
    if (d.zapato === 'tacon') h += `<path d="M${x(fx - 11)} 806Q${x(fx - 10)} 834 ${x(fx + 3)} 838Q${x(fx + 14)} 834 ${x(fx + 12)} 806Z" fill="${sk}"/>`;
    if (['oxford', 'brogue', 'derby', 'tenis'].includes(d.zapato)) h += `<path d="M${x(fx - 4)} 830L${x(fx + 7)} 829M${x(fx - 4)} 834L${x(fx + 8)} 833" stroke="${zl}" stroke-width="1.5"/><path d="M${x(fx - 12)} 842Q${x(fx + 4)} 836 ${x(fx + 19)} 841" fill="none" stroke="${zl}" ${d.zapato === 'brogue' ? 'stroke-dasharray="1.5 2"' : ''}/>`;
    if (d.zapato === 'monk') h += `<path d="M${x(fx - 14)} 832H${x(fx + 18)}M${x(fx - 12)} 840H${x(fx + 19)}" stroke="${zl}" stroke-width="1.2"/><rect x="${+x(fx + 12) - 2}" y="829" width="5" height="5" fill="#d8c48e"/><rect x="${+x(fx + 13) - 2}" y="837" width="5" height="5" fill="#d8c48e"/>`;
    if (d.zapato === 'mocasin') h += `<path d="M${x(fx - 13)} 832Q${x(fx + 3)} 837 ${x(fx + 18)} 832M${x(fx - 10)} 833Q${x(fx + 4)} 858 ${x(fx + 16)} 833" fill="none" stroke="${zl}" stroke-width="1.2"/>`;
    if (d.acabado === 'charol') h += `<path d="M${x(fx - 4)} 843Q${x(fx)} 850 ${x(fx + 5)} 851" stroke="#fff" stroke-width="2.2" fill="none" opacity=".75" stroke-linecap="round"/>`;
  });

  // pantalón
  const [tA, tB] = ({ recto: [1.02, 1.06], entubado: [.86, .74], pinzas: [1.2, .78], amplio: [1.25, 1.45] }[d.pantalon] || [1, 1]).map((k) => k * tw), py = 822, top = 366, rod = fx + (H - 24) * .12;
  [-1, 1].forEach((s) => {
    const x = X(s);
    h += g(`M200 ${top}L${x(W + 1)} ${top}C${x(H + 2)} 400 ${x(H + 3)} 440 ${x(H)} 490C${x(H - 4)} 580 ${x(rod + tA + 5)} 640 ${x(rod + (tA + tB) / 2 + 2)} 680L${x(fx + tB)} ${py}Q${x(fx + 2)} ${py + 8} ${x(fx - tB + 2)} ${py - 2}L${x(rod - (tA + tB) / 2 - 1)} 660C${x(13)} 590 ${x(4)} 520 200 484Z`, T, ln, .9);
    h += `<path d="M${x(W * .48)} 385C${x(H * .56)} 500 ${x(rod)} 620 ${x(fx + 1)} ${py}" fill="none" stroke="${ln}" opacity=".7"/>`;
    if (d.pantalon === 'pinzas') h += `<path d="M${x(W * .34)} 378L${x(W * .4)} 440M${x(W * .68)} 378L${x(W * .74)} 428" fill="none" stroke="${ln}" stroke-width="2"/>`;
    if (d.raso === 'si') h += `<path d="M${x(H - 3)} 470C${x(H - 7)} 580 ${x(rod + tw + 1)} 640 ${x(rod + tw - 1)} 680L${x(fx + tw - 3)} ${py - 1}" fill="none" stroke="#0c0c0e" stroke-width="3.5"/>`;
  });
  h += `<path d="M200 384V470Q199 476 194 478" stroke="${ln}" fill="none" opacity=".7"/>`;

  // cuello y camisa
  const cn = dama ? 17 : 20, nada = d.cuello === 'nada', ab = nada ? 40 : 4, hom = S - pad - (sinSaco ? 3 : 14), hy = sinSaco ? 190 : 204, shW = W + 2, aw = nada ? 7 : 3;
  h += `<path d="M${200 - cn} 122V172L200 218L${200 + cn} 172V122Z" fill="${sk}"/><path d="M${200 - cn} 136Q200 162 ${200 + cn} 134V158Q200 172 ${200 - cn} 154Z" fill="${so}" opacity=".7"/>`;
  h += g(`M${200 - N} ${sinSaco ? 164 : 170}L${200 - hom} ${hy}L${200 - C + 5} 262L${200 - shW} 372H${200 + shW}L${200 + C - 5} 262L${200 + hom} ${hy}L${200 + N} ${sinSaco ? 164 : 170}L${200 + aw + 8} 178L200 ${176 + ab}L${200 - aw - 8} 178Z`, cam, lcam);
  h += `<path d="M200 ${176 + ab}V368" stroke="${lcam}" stroke-width="1.2"/>`;
  for (let y = 226; y < 366; y += 27) h += `<circle cx="203" cy="${y}" r="2" fill="${lcam}"/>`;
  if (sinSaco && d.pieza === '2') h += `<rect x="${200 - W - 2}" y="364" width="${2 * W + 4}" height="11" fill="${mix(z, '#000000', .1)}"/><rect x="191" y="362.5" width="18" height="14" rx="2" fill="none" stroke="#d9d3c4" stroke-width="2.5"/>`;
  const cc = d.colorCorbata, lco = linea(cc);
  if (d.cuello === 'corbata') {
    const pc = d.patronCorbata;
    h += `<pattern id="${u}k" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(${pc === 'rayas' ? 35 : 0})"><rect width="10" height="10" fill="${cc}"/>${pc === 'rayas' ? `<rect width="10" height="2.6" fill="${mix(cc, '#ffffff', .5)}"/>` : pc === 'puntos' ? '<circle cx="3" cy="3" r="1.1" fill="#fff" opacity=".85"/><circle cx="8" cy="8" r="1.1" fill="#fff" opacity=".85"/>' : ''}</pattern>`
      + g(`M195 190L${dama ? 190 : 187} 352L200 372L${dama ? 210 : 213} 352L205 190Z`, `url(#${u}k)`, lco, .7) + g('M189 170H211L206 193H194Z', `url(#${u}k)`, lco, .7) + `<path d="M199 195V222" stroke="${mix(cc, '#000000', .3)}"/>`;
  }
  [-1, 1].forEach((s) => { const x = X(s); h += g(nada ? `M${x(21)} 150L${x(7)} 182L${x(26)} 204L${x(30)} 164Z` : `M${x(21)} 150L${x(1)} 171L${x(17)} 196L${x(29)} 166Z`, cam, lcam); });
  if (d.cuello === 'mono') {
    [-1, 1].forEach((s) => { const x = X(s); h += g(`M200 174C${x(12)} 164 ${x(24)} 161 ${x(27)} 165Q${x(24)} 176 ${x(27)} 188C${x(22)} 192 ${x(10)} 188 200 180Z`, cc, lco, .9); });
    h += `<rect x="195" y="170" width="10" height="13" rx="3" fill="${cc}" stroke="${lco}"/>`;
  }

  // chaleco
  if (d.pieza === '3') {
    const cr = d.chaleco.startsWith('cruz'), vy = { escotado: 318, alto: 246 }[d.chaleco] || 272, bo = 398, rec = d.chBajo === 'recto', bol = d.chBolsillo || 'ribete';
    [-1, 1].forEach((s) => {
      const x = X(s), i = cr ? -18 : -2;
      h += g(`M${x(27)} 172L${x(50)} 182C${x(C - 20)} 225 ${x(C - 10)} 250 ${x(C - 2)} 266L${x(W + 4)} 350L${x(W + 8)} ${bo - 6}L${x(cr ? 10 : 16)} ${bo + (rec ? -4 : cr ? 2 : 10)}L${x(i)} ${bo + (rec ? -4 : cr ? 2 : -8)}V${vy}L${x(17)} 200Z`, `url(#${u}v)`, lc)
        + (bol === 'no' ? '' : bol === 'tapa' ? `<path d="M${x(W * .36)} 356L${x(W * .84)} 350V364L${x(W * .36)} 370Z" fill="none" stroke="${lc}" stroke-width="2"/>` : `<path d="M${x(W * .38)} 366L${x(W * .84)} 360" stroke="${lc}" stroke-width="4"/>`) + (bol === 'cuatro' || (bol === 'ribete' && s > 0) ? `<path d="M${x(W * .46)} 284L${x(W * .8)} 279" stroke="${lc}" stroke-width="3"/>` : '') + `<path d="M${x(W * .34)} 300L${x(W * .4)} 360" stroke="${lc}" opacity=".5"/>`;
    });
    if (d.chaleco === 'solapa') [-1, 1].forEach((s) => { const x = X(s); h += g(`M${x(27)} 180L${x(46)} 214L${x(38)} 222L${x(42)} 230L${x(-2)} 274L${x(17)} 208Z`, `url(#${u}v)`, lc); });
    if (['pico', 'cruzado'].includes(d.chaleco)) [-1, 1].forEach((s) => { const x = X(s); h += g(`M${x(27)} 180L${x(41)} 212L${x(37)} 221L${x(54)} 214L${x(40)} 240L${x(-2)} 274L${x(17)} 208Z`, `url(#${u}v)`, lc); });
    if (d.chaleco === 'chal') [-1, 1].forEach((s) => { const x = X(s); h += g(`M${x(27)} 180C${x(50)} 214 ${x(44)} 244 ${x(-2)} 276L${x(17)} 208Z`, `url(#${u}v)`, lc); });
    if (cr) for (let y = 290; y < 385; y += 32) h += boton(187, y, lc) + boton(213, y, lc);
    else for (let y = vy + 12; y < 390; y += 21) h += boton(200, y, lc, 2.6);
  }

  // manos, puños y mangas
  const ax = Math.max(S + 3, JW + 24, JH + 12), wy = 462 + (d.manga - (dama ? 58 : 63)) * 3;
  const mano = (s) => {
    const x = X(s);
    return `<path d="M${x(ax + 8)} ${wy - 4}C${x(ax + 14)} ${wy + 18} ${x(ax + 11)} ${wy + 40} ${x(ax + 3)} ${wy + 56}Q${x(ax - 4)} ${wy + 60} ${x(ax - 7)} ${wy + 48}L${x(ax - 8)} ${wy + 30}L${x(ax - 13)} ${wy + 40}Q${x(ax - 18)} ${wy + 38} ${x(ax - 15)} ${wy + 24}L${x(ax - 11)} ${wy - 4}Z" fill="${s < 0 ? sk : mix(sk, so, .35)}"/><path d="M${x(ax + 2)} ${wy + 34}V${wy + 54}M${x(ax + 7)} ${wy + 32}L${x(ax + 6)} ${wy + 48}" stroke="${so}" fill="none"/>`;
  };
  const manga = (s, fill, st) => {
    const x = X(s), e = ease * .5, r = sinSaco ? 3 : 0;
    return g(`M${x(S - 20 - r)} ${sinSaco ? 190 : 187}C${x(S - 2 - r)} 188 ${x(S + 6 - r)} 202 ${x(S + 8 - r)} 232C${x(S + 12)} 290 ${x(ax + 14 + e)} 340 ${x(ax + 13 + e)} ${wy - (sinSaco ? 0 : 5)}Q${x(ax)} ${wy} ${x(ax - 14 - e * .4)} ${wy - 5}C${x(ax - 14)} 400 ${x(ax - 19)} 340 ${x(C - 3)} 268C${x(C - 4)} 240 ${x(S - 18 - r)} 225 ${x(S - 20 - r)} ${sinSaco ? 190 : 187}Z`, fill, st) + `<path d="M${x(ax - 10)} 350Q${x(ax)} 344 ${x(ax + 8)} 350" stroke="${st}" fill="none" opacity=".55"/>`;
  };
  const puno = (s) => { const x = X(s); return g(`M${x(ax - 13)} ${wy - 12}H${x(ax + 12)}L${x(ax + 11)} ${wy + 3}Q${x(ax)} ${wy + 7} ${x(ax - 12)} ${wy + 3}Z`, cam, lcam); };
  [-1, 1].forEach((s) => h += mano(s) + puno(s));

  if (sinSaco) [-1, 1].forEach((s) => h += manga(s, cam, lcam) + puno(s));
  else {
    const abierto = saco === 'abierto', bt = { 1: [352], 2: [330, 370], 3: [300, 336, 372], 6: [322, 364] }[d.botones], by = bt[0] - 10, ult = bt[bt.length - 1];
    [-1, 1].forEach((s) => {
      const x = X(s), ob = abierto ? Math.min(34, JW * .55) : db ? -25 : s > 0 ? -5 : 0, hx = abierto ? ob + 16 : db ? ob : 26;
      const pe = `M${x(N)} 168L${x(S - 18)} ${187 - pad * .5}Q${x(S - 8)} 200 ${x(C + 1)} 266C${x(JW + 3)} 305 ${x(JW)} 330 ${x(JW)} 350C${x(JW + 2)} 390 ${x(JH)} 420 ${x(JH + 1)} ${J - 4}Q${x(JH * .6)} ${J + 6} ${x(hx + (db ? 0 : 12))} ${J + 4}${db ? `L${x(ob)} ${J + 4}` : `Q${x(hx - 8)} ${J} ${x(ob + (hx - ob) * .35)} ${ult + 48}Q${x(ob)} ${ult + 24} ${x(ob)} ${ult + 8}`}L${x(ob)} ${by}Q${x(ob + (N - ob) * .42)} ${by - 70} ${x(N)} 168Z`;
      if (abierto) h += `<path d="${pe}" fill="${d.forro}" transform="translate(${-s * 6} 0)"/>`;
      h += g(pe, `url(#${u}m${s})`, ln)
        + `<path d="M${x(C * .62)} 285Q${x(JW * .62)} 350 ${x(JH * .66)} 402" stroke="${ln}" fill="none" opacity=".5"/>`
        + g(`M${x(JH * .46)} 398L${x(JH * .9)} 393L${x(JH * .92)} 408L${x(JH * .47)} 413Z`, `url(#${u}m${s})`, ln);
      // solapa
      const L = 15 + lw, fr = (y) => ob + (N - ob) * Math.pow((by - y) / (by - 168), 1.15);
      const sf = sol || `url(#${u}l${s})`, sl = sol ? '#55555c' : ln;
      const gs = (p, f, l) => `<path d="${p}" fill="#000" opacity=".28" transform="translate(${s * 2.2} 2.6)"/>` + g(p, f, l, 1.2) + (sol ? '' : `<path d="${p}" fill="#fff" opacity=".05"/>`);
      if (d.solapa === 'chal') h += gs(`M${x(N - 1)} 164C${x(N + 16)} 176 ${x(fr(230) + lw + 9)} 205 ${x(fr(240) + lw + 9)} 240Q${x(ob + lw * .9)} ${by - 34} ${x(ob)} ${by}Q${x(ob + (N - ob) * .42)} ${by - 70} ${x(N - 1)} 164Z`, sf, sl);
      else {
        const pk = d.solapa === 'pico', f2 = fr(212), tx = f2 + L + (pk ? 9 : 2), ty = pk ? 201 : 217;
        h += gs(`M${x(f2 + 2)} 208L${x(f2 + 13)} ${pk ? 215 : 213}L${x(tx)} ${ty}Q${x(tx - 2)} ${by - 62} ${x(ob)} ${by}Q${x(ob + (N - ob) * .42)} ${by - 70} ${x(f2 + 2)} 208Z`, sf, sl)
          + gs(`M${x(N - 2)} 163Q${x(N + 13)} 172 ${x(f2 + (pk ? 21 : 19))} ${pk ? 205 : 203}L${x(f2 + 13)} ${pk ? 215 : 213}L${x(f2 + 1)} 209Q${x(N - 1)} 190 ${x(N - 2)} 163Z`, sol || T, sl);
      }
      if (s > 0) {
        const px = Math.min(C - 25, fr(262) + L + 15), P = d.panuelo;
        if (P !== 'no') h += `<path d="M${x(px - 10)} 266L${x(px - 9)} 253L${x(px - 3)} 258L${x(px + 1)} 249L${x(px + 5)} 257L${x(px + 11)} 252L${x(px + 12)} 263Z" fill="${P}" stroke="${mix(P, '#000000', .22)}" stroke-width=".8"/>`;
        h += `<path d="M${x(px - 13)} 265L${x(px + 14)} 261L${x(px + 14)} 267L${x(px - 13)} 271Z" fill="${T}" stroke="${ln}" stroke-width=".9"/>`;
        if (d.flor !== 'no') {
          const cx = +x(fr(236) + L * .62), cy = 234;
          h += `<path d="M${cx} ${cy}l5 17M${cx + 2} ${cy + 9}l8 -1" stroke="#4d6b48" stroke-width="2.2"/>`;
          for (let i = 0; i < 6; i++) h += `<circle cx="${cx + 4.6 * Math.cos(i * 1.047)}" cy="${cy + 4.6 * Math.sin(i * 1.047)}" r="4.3" fill="${d.flor}" stroke="${mix(d.flor, '#000000', .18)}" stroke-width=".6"/>`;
          h += `<circle cx="${cx}" cy="${cy}" r="2.6" fill="#e8cf8a"/>`;
        }
      }
      const bo = typeof Taller !== 'undefined' && d.boton ? Taller.de(d.boton) : null, oc = bo?.color && bo.mat !== 'forrado' ? bo.color : sol ? '#17171a' : mix(ln, cT, .4);
      if (db && s > 0) {
        if (abierto) bt.forEach((y) => h += boton(x(ob + 8), y, oc));
        else bt.concat(282).forEach((y, i) => [-1, 1].forEach((t) => h += boton(198 + t * (i === 2 ? 34 : 21), y, oc)));
      } else if (!db && (s > 0 || abierto)) bt.forEach((y) => h += s > 0 && abierto ? `<path d="M${x(ob + 4)} ${y}H${x(ob + 12)}" stroke="${ln}" stroke-width="1.6"/>` : boton(abierto ? x(ob + 6) : 200, y, oc));
    });
    const bo = typeof Taller !== 'undefined' && d.boton ? Taller.de(d.boton) : null, tb = bo?.color && bo.mat !== 'forrado' ? bo.color : ln;
    // pliegues: donde el brazo aprieta el saco, en la cintura y hacia el botón
    const pl = (p, o = .2) => `<path d="${p}" fill="#05070d" opacity="${o}"/>`, cl = (p, o = .13) => `<path d="${p}" fill="#fff" opacity="${o}"/>`;
    [-1, 1].forEach((s) => { const x = X(s); h += pl(`M${x(C + 1)} 262C${x(JW + 2)} 300 ${x(JW)} 330 ${x(JW)} 352C${x(JW + 2)} 390 ${x(JH - 2)} 420 ${x(JH)} ${J - 6}L${x(JH - 9)} ${J - 4}C${x(JW - 4)} 420 ${x(JW - 12)} 380 ${x(JW - 10)} 345C${x(JW - 10)} 320 ${x(C - 8)} 290 ${x(C + 1)} 262Z`, .16)
      + (abierto || db ? '' : pl(`M${x(JW - 2)} 343Q${x(JW * .66)} 342 ${x(JW * .34)} ${by + 13}Q${x(JW * .66)} 347 ${x(JW - 1)} 349Z`, .13) + pl(`M${x(JW - 1)} 360Q${x(JW * .7)} 359 ${x(JW * .42)} ${by + 20}Q${x(JW * .7)} 364 ${x(JW)} 366Z`, .1)); });
    [-1, 1].forEach((s) => { const x = X(s); h += manga(s, `url(#${u}m${s})`, ln) + pl(`M${x(C - 2)} 270C${x(ax - 18)} 340 ${x(ax - 13)} 400 ${x(ax - 13)} ${wy - 6}L${x(ax - 6)} ${wy - 4}C${x(ax - 6)} 400 ${x(ax - 8)} 340 ${x(C - 2)} 270Z`, .2) + pl(`M${x(ax - 15)} 336Q${x(ax)} 348 ${x(ax + 9)} 334Q${x(ax)} 356 ${x(ax - 14)} 345Z`) + pl(`M${x(ax - 14)} 358Q${x(ax)} 366 ${x(ax + 6)} 355Q${x(ax - 2)} 374 ${x(ax - 14)} 366Z`, .15) + cl(`M${x(S + 3)} 216C${x(S + 8)} 270 ${x(ax + 8)} 330 ${x(ax + 8)} 350C${x(ax + 3)} 320 ${x(S + 1)} 262 ${x(S + 3)} 216Z`, .1); for (let i = 0; i < 4; i++) h += boton(x(ax + 8), wy - 14 - i * 7, tb, 1.9); });
  }
  h += chico(cabe);
  // el encuadre sigue a la estatura para que la cabeza nunca se corte
  const y0 = Math.min(-8, 852 - 845 * k), yt = 852 - 847 * k;
  const vista = { todo: `-20 ${y0} 440 ${882 - y0}`, torso: `70 ${yt} 260 ${470 * k}`, rostro: `${200 - 62 * k} ${yt + 5 * k} ${124 * k} ${200 * k}`, pies: '95 700 210 178' }[o.vista || 'todo'] || o.vista, ky = o.plano ? 1 : k;
  return `<svg viewBox="${vista}" role="img" aria-label="${o.alt || 'Vista del traje'}">${o.escena ? escena(o.escena) : ''}${o.plano ? '' : '<ellipse cx="212" cy="852" rx="125" ry="13" fill="#000" opacity=".22"/>'}<g transform="translate(${200 - 200 * ky} ${852 - 852 * ky}) scale(${ky})">${h}</g></svg>`;
}

// Zapato visto de perfil
function zapato(tipo, c, acabado = 'piel') {
  const l = linea(c), so = mix(c, '#000000', .5), al = mix(c, luz(c) > .7 ? '#000000' : '#ffffff', .35), s = `fill="none" stroke="${l}" stroke-width="1.8" stroke-linecap="round"`, u = 'z' + (++_uid);
  const bajo = 'M26 42C20 58 21 78 22 92H206C214 80 200 70 176 66C148 62 132 50 116 34Q108 28 100 36Q62 56 34 40Q29 38 26 42Z';
  const p = {
    mocasin: 'M26 46C20 60 21 78 22 92H206C214 80 200 68 172 64C152 62 138 56 128 50Q116 46 106 54Q64 66 34 45Q29 42 26 46Z',
    chelsea: 'M34 4C30 34 22 66 22 92H206C214 80 200 70 176 66C142 60 116 40 104 4Q70 10 34 4Z',
    plano: 'M24 50C20 62 22 80 24 92H208C212 84 200 76 182 73C160 70 146 80 118 78C84 76 56 70 38 52Q29 43 24 50Z',
    tacon: 'M24 22C20 40 30 58 46 66C92 74 120 92 160 94H214C212 84 190 78 168 74C146 72 138 78 112 72C74 60 56 44 38 24Q30 14 24 22Z'
  }[{ borlas: 'mocasin', bota: 'chelsea', kitten: 'tacon' }[tipo] || tipo] || bajo;
  const cord = [[112, 42], [121, 49], [131, 55], [142, 60]].map(([x, y]) => `<path d="M${x - 5} ${y + 7}L${x + 5} ${y - 4}" stroke="${al}" stroke-width="2.6" stroke-linecap="round"/>`).join('');
  const talon = 'M62 50Q66 72 58 92';
  const det = {
    oxford: `<path d="M168 65Q160 78 163 92M104 37Q112 62 146 72Q152 74 150 62${talon}" ${s}/>${cord}`,
    brogue: `<path d="M200 74Q176 66 164 76Q150 90 112 91M104 37Q112 62 146 72Q152 74 150 62${talon}" ${s}/><path d="M198 79Q177 72 168 80Q154 94 116 88M67 52Q71 72 63 90M108 48Q118 66 146 77" fill="none" stroke="${al}" stroke-width="2.2" stroke-dasharray=".1 4.5" stroke-linecap="round"/><circle cx="186" cy="80" r="2" fill="${al}"/>${cord}`,
    derby: `<path d="M100 38Q96 64 112 74Q136 82 148 62M112 74Q104 84 106 92${talon}" ${s}/>${cord}`,
    monk: `<path d="M168 65Q160 78 163 92${talon}" ${s}/><path d="M66 52Q96 66 124 41L132 48Q104 76 67 63ZM66 69Q110 82 140 54L149 60Q116 92 64 81Z" fill="${c}" stroke="${l}" stroke-width="1.5"/><rect x="94" y="54" width="11" height="12" rx="2" fill="none" stroke="#d8c48e" stroke-width="3"/><rect x="108" y="71" width="11" height="12" rx="2" fill="none" stroke="#d8c48e" stroke-width="3"/>`,
    mocasin: `<path d="M132 52Q146 72 198 76M104 55Q108 80 96 92M134 54Q144 76 132 92" ${s}/><path d="M112 72H128" stroke="${so}" stroke-width="4"/>`,
    liso: `<path d="M104 37Q112 62 146 72Q152 74 150 62" ${s}/>${cord}`,
    bicolor: `<path d="M62 50Q84 62 104 37Q112 62 146 72Q158 74 164 78Q150 92 112 92H58Q66 72 62 50Z" fill="#ece6d8" stroke="${l}" stroke-width="1.5"/>${cord}`,
    monk1: `<path d="${talon}" ${s}/><path d="M66 60Q104 76 134 48L144 55Q110 88 65 74Z" fill="${c}" stroke="${l}" stroke-width="1.5"/><rect x="100" y="62" width="12" height="14" rx="2" fill="none" stroke="#d8c48e" stroke-width="3"/>`,
    borlas: `<path d="M132 52Q146 72 198 76M104 55Q108 80 96 92" ${s}/><path d="M134 56l14 12m-14 -12l4 16" stroke="${so}" stroke-width="5" stroke-linecap="round"/>`,
    bota: `<path d="M168 65Q160 78 163 92M90 6Q92 60 112 74Q136 82 148 62${talon}" ${s}/>${cord}<path d="M96 12h12M97 21h13M100 30h13" stroke="${al}" stroke-width="2.6"/>`,
    kitten: `<path d="M38 24Q60 48 112 72Q138 78 168 74" ${s}/>`,
    plano: `<path d="M38 53Q84 78 118 79Q146 81 182 74" ${s}/><path d="M168 74l-9 -6v10zl9 -6v10z" fill="${so}"/>`,
    chelsea: `<path d="M62 8L58 60Q74 72 92 60L86 8Z" fill="${mix(c, '#000000', .35)}" stroke="${l}"/><path d="M68 10L66 60M74 10V62M80 10L83 60" stroke="${l}" opacity=".6"/><path d="M34 5q-5 -8 4 -8" ${s}/>`,
    tenis: `<path d="M62 50Q66 72 58 88M100 38Q98 66 118 76Q140 80 148 62M170 66Q160 76 166 90" ${s}/>${cord}`,
    tacon: `<path d="M38 24Q60 48 112 72Q138 78 168 74" ${s}/>`
  }[tipo];
  const suela = tipo === 'tenis' ? '<path d="M19 86H208Q214 96 206 104H24Q16 98 19 86Z" fill="#fff" stroke="#c4c4c4"/>'
    : tipo === 'kitten' ? `<path d="M25 46Q36 64 46 68Q38 84 37 104H24Q27 74 22 40Z" fill="${so}"/><path d="M46 68C92 76 120 96 160 98H214V94H160C120 92 92 74 46 64Z" fill="${so}"/>` : tipo === 'tacon' ? `<path d="M25 46Q36 64 46 68Q36 84 35 104H28Q28 74 22 40Z" fill="${so}"/><path d="M46 68C92 76 120 96 160 98H214V94H160C120 92 92 74 46 64Z" fill="${so}"/>`
      : `<path d="M20 91H208Q211 98 204 99H76L72 104H20Z" fill="${so}"/>`;
  const brillo = acabado === 'gamuza' ? '' : `<path d="M178 73Q192 76 198 82${acabado === 'charol' ? 'M30 54Q28 66 30 78' : ''}" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity="${acabado === 'charol' ? .75 : .25}"/>`;
  return `<svg viewBox="10 -8 212 118" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>${suela}<path d="${p}" fill="${c}"/><path d="${p}" fill="url(#${u})" stroke="${l}"/>${det}${brillo}</svg>`;
}
