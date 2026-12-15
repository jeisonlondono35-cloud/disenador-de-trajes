// CÁMARA GUIADA: muestra un óvalo, dice qué corregir (distancia, luz, postura) y toma la foto sola cuando todo está bien.
// Después pide girar la cabeza a cada lado, para que el perfil también salga parecido. El video no se guarda ni se envía.
const Camara = (() => {
  const W = (m) => new Promise((r) => setTimeout(r, m));
  async function abrir(avisar) {
    let flujo; try { flujo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1440 } } }); }
    catch (e) { avisar(e?.name === 'NotAllowedError' ? 'No hay permiso para usar la cámara. Actívalo en el navegador o sube una foto.' : 'No se pudo abrir la cámara. Puedes subir una foto.', 7000); return []; }
    const D = document.createElement('dialog'); D.id = 'camara'; D.setAttribute('aria-label', 'Tomar la foto');
    D.innerHTML = `<div class="visor"><video playsinline muted></video><svg viewBox="0 0 100 133" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#061630" fill-opacity=".62" fill-rule="evenodd" d="M-60-60H160V200H-60zM50 24c19 0 28 15 28 36 0 25-12 46-28 46S22 85 22 60c0-21 9-36 28-36z"/><path class="aro" pathLength="100" d="M50 24c19 0 28 15 28 36 0 25-12 46-28 46S22 85 22 60c0-21 9-36 28-36z"/></svg><p role="status">Preparando la cámara…</p></div><div class="mando"><button type="button" data-c="no">Cancelar</button><button type="button" class="pri" data-c="ya">Tomar foto</button><button type="button" data-c="fin" hidden>Listo</button></div>`;
    document.body.append(D); D.showModal(); const v = D.querySelector('video'), texto = D.querySelector('p'), aro = D.querySelector('.aro'), bot = (k) => D.querySelector(`[data-c=${k}]`); v.srcObject = flujo; await v.play().catch(() => {});
    const fotos = [], c = document.createElement('canvas'); c.width = c.height = 480; const x = c.getContext('2d', { willReadFrequently: true }); let cerrado = false, bien = 0, signo = 0, ocupada = false, listo = false, di = '';
    const dice = (t) => { if (t !== di) texto.textContent = di = t; }, pon = (n) => aro.style.strokeDashoffset = 100 - 100 * Math.min(1, n);
    const tomar = async () => { // de varios cuadros seguidos se queda con el más nítido
      if (ocupada || cerrado || !v.videoWidth) return; ocupada = true; let me = -1, mejor = null;
      for (let i = 0; i < 4; i++) { const o = document.createElement('canvas'); o.width = v.videoWidth; o.height = v.videoHeight; o.getContext('2d').drawImage(v, 0, 0); const m = document.createElement('canvas'); m.width = m.height = 160; const y = m.getContext('2d', { willReadFrequently: true }), l = Math.min(o.width, o.height) * .6; y.drawImage(o, (o.width - l) / 2, (o.height - l) / 2, l, l, 0, 0, 160, 160); const d = y.getImageData(0, 0, 160, 160).data; let s = 0; for (let j = 644; j < d.length - 644; j += 4) s += Math.abs(4 * d[j + 1] - d[j - 3] - d[j + 5] - d[j - 639] - d[j + 641]); if (s > me) { me = s; mejor = o; } await W(60); }
      fotos.push(new File([await new Promise((ok) => mejor.toBlob(ok, 'image/jpeg', .95))], `foto${fotos.length}.jpg`, { type: 'image/jpeg' })); D.classList.remove('flash'); void D.offsetWidth; D.classList.add('flash'); navigator.vibrate?.(40); bien = 0; pon(0); bot('fin').hidden = false; bot('ya').textContent = 'Tomar así'; ocupada = false; if (fotos.length >= 3) cerrar();
    };
    let acabar; const fin = new Promise((ok) => acabar = ok), cerrar = () => { if (cerrado) return; cerrado = true; flujo.getTracks().forEach((t) => t.stop()); D.close(); D.remove(); acabar(); };
    D.addEventListener('cancel', (e) => { e.preventDefault(); fotos.length = 0; cerrar(); }); D.addEventListener('click', (e) => { const k = e.target.dataset?.c; if (k === 'no') { fotos.length = 0; cerrar(); } else if (k === 'fin') cerrar(); else if (k === 'ya') tomar(); });
    (async () => {
      try { await Rostro.listoVivo(); listo = true; } catch { dice('Centra la cara y toca Tomar foto'); }
      while (!cerrado && listo) { await W(90); if (ocupada || !v.videoWidth) continue;
        const m = Math.min(v.videoWidth, v.videoHeight); x.drawImage(v, (v.videoWidth - m) / 2, (v.videoHeight - m) / 2, m, m, 0, 0, 480, 480); let r; try { r = await Rostro.mirarVivo(c, fotos.length ? { signo } : null); } catch (e) { console.warn('Cámara:', e); dice('Centra la cara y toca Tomar foto'); break; }
        if (cerrado || ocupada) break; dice(r.dice); bien = r.ok ? bien + 1 : 0; pon(bien / 6); D.classList.toggle('bien', r.ok); if (bien >= 6) { if (fotos.length) signo = r.signo; await tomar(); }
      }
    })();
    await fin; return fotos;
  }
  return { abrir, hay: () => !!navigator.mediaDevices?.getUserMedia };
})();
