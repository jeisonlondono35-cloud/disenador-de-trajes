// EXPOSICIÓN: lo primero que se ve. Una fila de trajes de pie; al elegir uno se abre en 3D para configurarlo.
// Va aparte y de primero para que aparezca sin esperar al modelo 3D. Los trajes están en EXPO (js/catalogo.js) y sus fotos en img/.
const Expo = (() => {
  const $ = (s) => document.querySelector(s), E = $('#expo'), F = $('#fila'), main = $('main'), quieto = () => document.documentElement.classList.contains('quieto') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let elegir = null, pendiente = null, reloj;
  F.innerHTML = EXPO.map((t, i) => `<li style="--i:${Math.min(i, 5)}"><button type="button" data-expo="${t.id}"><img src="img/traje-${t.id}.webp" width="420" height="900" alt="" ${i < 5 ? 'fetchpriority="high"' : 'loading="lazy"'}><span class="pla"><b>${t.n}</b><small>${t.q}</small><i>Elegir este</i></span></button></li>`).join('');
  main.inert = true;
  const paso = (s) => F.scrollBy({ left: s * Math.max(F.firstElementChild.offsetWidth, F.clientWidth * .7), behavior: quieto() ? 'auto' : 'smooth' });
  const flechas = () => { const fin = F.scrollWidth - F.clientWidth - 4; $('#antes').disabled = F.scrollLeft < 4; $('#luego').disabled = F.scrollLeft > fin; };
  $('#antes').onclick = () => paso(-1); $('#luego').onclick = () => paso(1); F.addEventListener('scroll', flechas, { passive: true }); addEventListener('resize', flechas); flechas();
  function cerrar(b) { if (E.hidden) return; main.inert = false; clearTimeout(reloj); if (quieto()) { E.hidden = true; return; } b?.closest('li').classList.add('va'); E.classList.add('sale'); reloj = setTimeout(() => { E.hidden = true; E.classList.remove('sale'); b?.closest('li').classList.remove('va'); }, 620); }
  function abrir(d, sigue) { clearTimeout(reloj); E.classList.remove('sale'); F.querySelector('.va')?.classList.remove('va'); $('#seguir').hidden = !sigue; for (const b of F.querySelectorAll('button')) b.setAttribute('aria-pressed', b.dataset.expo === d?.expo); if (E.hidden) { E.hidden = false; main.inert = true; const b = F.querySelector('[aria-pressed=true]'); b?.closest('li').scrollIntoView({ inline: 'center', block: 'nearest' }); flechas(); $('#expoT').focus({ preventScroll: true }); } }
  E.addEventListener('click', (e) => { const b = e.target.closest('[data-expo],[data-ir]'); if (!b) return; e.stopPropagation(); const que = b.dataset.expo ? { traje: EXPO.find((t) => t.id === b.dataset.expo) } : { ir: b.dataset.ir }; cerrar(b.dataset.expo && b); if (elegir) elegir(que); else pendiente = que; });
  return { abrir, cerrar, get abierta() { return !E.hidden; }, al(fn) { elegir = fn; if (pendiente) fn(pendiente); pendiente = null; } };
})();
