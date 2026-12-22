// CANLI DUVAR KÂĞIDI (Temporality): su gibi akan zemin. Rengi ve ışığın yeri günün saatine göre değişir, tıklanan yerde halkalanır.
// Girdi: saat (ya da saat kadranı), tıklama, sürüklenen pencere · Kural: dilimler birbirine yumuşakça karışır · Çıktı: #duvar tuvali
// VS Code'da bul: SUNUM: DUVAR KÂĞIDI AYARLARI · SUNUM: SAAT KADRANI. Renkler sistem.css → SUNUM: DUVAR KÂĞIDI RENKLERİ

/* ===== SUNUM: DUVAR KÂĞIDI AYARLARI ===== */
const DUVAR = {
  akisHizi: 1,          // suyun akış hızı (0: durgun, 2: iki kat hızlı)
  halkaGucu: 1,         // tıklayınca oluşan halkaların gücü (0: kapalı)
  gecisSaati: 1.2,      // bir gün diliminden ötekine kaç saatte yumuşakça geçilir
  karePerSaniye: 40,    // duvar kâğıdı saniyede kaç kez çizilir
  cozunurluk: 1.5,      // en fazla kaç kat piksel yoğunluğu
  otomatikKalite: true, // cihaz yavaşsa duvar kâğıdı daha az pikselle çizilir, masaüstü akıcı kalır
};

const duvar = (() => {
  const tuval = document.createElement('canvas');
  tuval.id = 'duvar'; tuval.setAttribute('aria-hidden', 'true');
  masaustu.before(tuval);                                            // duvar kâğıdı menü çubuğunun da arkasında durur
  const gl = tuval.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  let kadranSaati = null;                                             // saat kadranı çevriliyorsa o saat, değilse null (gerçek saat)
  const halkalar = [];
  const saatSimdi = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  const saat = () => (kadranSaati === null ? saatSimdi() : kadranSaati);

  // Saat → iki gün dilimi ve aralarındaki karışım. Sınırlar CONFIG.gunDilimleri'nden gelir.
  function dilimKarisimi(h) {
    const L = CONFIG.gunDilimleri, i = L.findLastIndex((d) => h >= d.baslangic), simdi = L[Math.max(0, i)], sonra = L[(i + 1) % L.length];
    const sinir = i + 1 < L.length ? sonra.baslangic : 24, k = 1 - (sinir - h) / DUVAR.gecisSaati;
    return { a: simdi.ad, b: sonra.ad, k: Math.max(0, Math.min(1, k)) };
  }
  const RENK = {};
  function onaltilik(c) { const m = c.trim().match(/^#?([0-9a-f]{6})$/i); return m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255) : [0, 0, 0]; }
  function palet(ad) {                                                // renkler CSS'ten okunur: .duvar-renkleri[data-dilim="…"]
    if (RENK[ad]) return RENK[ad];
    const e = document.createElement('i'); e.className = 'duvar-renkleri'; e.dataset.dilim = ad; e.hidden = true; masaustu.append(e);
    const s = getComputedStyle(e); RENK[ad] = ['--koyu', '--orta', '--acik', '--isik'].map((n) => onaltilik(s.getPropertyValue(n))); e.remove(); return RENK[ad];
  }
  const kar = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  function hedefRenkler() {
    if (durum.masaRengi !== 'oto') { const r = onaltilik(durum.masaRengi); return [kar(r, [0, 0, .02], .72), r, kar(r, [1, 1, 1], .42), kar(r, [1, 1, 1], .86)]; }
    const { a, b, k } = dilimKarisimi(saat()), A = palet(a), B = palet(b); return A.map((c, i) => kar(c, B[i], k * k * (3 - 2 * k)));
  }

  /* ---- Çizim ---- */
  let prog, U = {}, renkler = null, isik = null, son = 0, t = 7, iste = 0, hazir = false;
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;uniform vec2 B;uniform float T;uniform vec3 k0,k1,k2,k3;uniform vec2 L;uniform vec4 H[8];uniform vec2 F;
  float tanh2(float x){float e=exp(clamp(x,-6.,6.));return (e-1./e)/(e+1./e);}
  float r1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){
    vec2 q=gl_FragCoord.xy/B; float o=B.x/B.y; vec2 p=vec2((q.x-.5)*o,q.y-.5); float h=0.;
    for(int i=0;i<8;i++){ vec4 a=H[i]; if(a.w<=0.) continue; vec2 d=p-a.xy; float r=length(d)+1e-4,on=r-a.z*.42,z=sin(on*58.)*exp(-on*on*150.)*a.w*exp(-a.z*1.7); p+=d/r*z*.022; h+=z*(d.y/r*.6+.5); }
    p+=F*.012;
    vec2 e=p-L; float g=exp(-dot(e,e)*1.25), u=clamp(.5+p.y*.62-p.x*.16,0.,1.);
    vec3 c=mix(k0,k1,smoothstep(0.,1.05,(1.-u)*.34+g*.92)); c=mix(c,k2,g*g*.42);
    float zirve=0.;
    for(int i=0;i<11;i++){
      float f=float(i),s=f*1.37,x=p.x*(.62+.05*f)+f*.31;
      float y=-.56+f*.098+.17*sin(x*1.55+s+T*(.055+.006*f))+.075*sin(x*3.3-s*1.7-T*(.083-.004*f))+.022*sin(x*7.1+s*2.3+T*.13)+p.x*(.20-.028*f);
      float eg=.17*1.55*(.62+.05*f)*cos(x*1.55+s+T*(.055+.006*f))+.075*3.3*(.62+.05*f)*cos(x*3.3-s*1.7-T*(.083-.004*f))+.20-.028*f;
      float d=(p.y-y)/sqrt(1.+eg*eg), kes=mix(.0016,.03,pow(abs(fract(f*.37)-.5)*2.,2.));
      float ic=smoothstep(kes,-kes,d), sol=exp(d*(4.6+2.2*mod(f,3.))), yak=exp(-pow((p.x-L.x)*1.15+.22*sin(f*2.1),2.)*1.9)*exp(-pow(p.y-L.y,2.)*1.6);
      float egim=.5+.5*tanh2(-eg*3.2*tanh2((p.x-L.x)*2.4)), par=ic*sol*(.045+.09*egim+.40*yak*(.35+.65*egim)); c+=(mix(k2,k3,yak*yak*.9)-c)*par;
      c*=1.-(1.-ic)*exp(-max(d,0.)*17.)*(.10+.16*(1.-yak));
      zirve+=(exp(-abs(d)*(420.-14.*f))+.32*exp(-abs(d)*70.))*yak*(.45+.55*sin(p.x*2.3+f+T*.11))*step(1.,mod(f,4.));
    }
    c+=(k3-c)*clamp(zirve,0.,1.)*.78; c+=k3*h*.34;
    float v=smoothstep(1.35,.25,length(vec2(p.x/o*1.5,p.y*1.35))); c*=mix(.70,1.05,v);
    c+=(r1(gl_FragCoord.xy+fract(T))-.5)/190.; gl_FragColor=vec4(c,1.); }`;
  function kur() {
    if (!gl) return false;
    const s = (tip, k) => { const x = gl.createShader(tip); gl.shaderSource(x, k); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    try { prog = gl.createProgram(); gl.attachShader(prog, s(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, s(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); } catch (h) { console.warn('Duvar kâğıdı:', h.message); return false; }
    gl.useProgram(prog); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const y = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(y); gl.vertexAttribPointer(y, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['B', 'T', 'k0', 'k1', 'k2', 'k3', 'L', 'H', 'F']) U[n] = gl.getUniformLocation(prog, n === 'H' ? 'H[0]' : n);
    masaustu.classList.add('canli-duvar'); return true;
  }
  let fx = 0, fy = 0, ex = 0, ey = 0;
  let olcek = 1, oncekiKare = 0, sure = 0, kare = 0;
  function hizOlc(z) {                                                // ortalama kare süresi uzarsa çözünürlüğü düşürür
    if (z < 3000) return;                                             // sayfa açılırken ölçme
    if (oncekiKare && z - oncekiKare < 1500) { sure += z - oncekiKare; kare++; }
    oncekiKare = z; if (kare < 45 && sure < 1500) return;
    if (DUVAR.otomatikKalite && sure / kare > 26) olcek = Math.max(.5, olcek * .8);
    sure = kare = 0;
  }
  function boyutla() {
    const k = Math.min(devicePixelRatio || 1, DUVAR.cozunurluk) * olcek, w = Math.round(innerWidth * k), y = Math.round(innerHeight * k);
    if (w && y && (tuval.width !== w || tuval.height !== y)) { tuval.width = w; tuval.height = y; gl.viewport(0, 0, w, y); }
  }
  function ciz(dt) {
    boyutla(); if (!tuval.width) return;
    const hr = hedefRenkler(), h = saat(), a = ((h - 6) / 12) * Math.PI, o = tuval.width / tuval.height, gece = h < 5.5 || h > 20.5;
    const hi = gece ? [(((h + 3.5) % 24) / 9 - .5) * -.7 * o * .8, .26] : [-Math.cos(a) * .44 * o, -.12 + Math.sin(Math.max(0, Math.min(Math.PI, a))) * .46];   // ışık: sabah solda, öğlen tepede, akşam sağda
    const y = renkler ? 1 - Math.exp(-dt * (kadranSaati === null ? 1.6 : 9)) : 1;
    renkler = renkler ? renkler.map((c, i) => kar(c, hr[i], y)) : hr; isik = isik ? kar(isik, hi, y) : hi; ex += (fx - ex) * Math.min(1, dt * 2.5); ey += (fy - ey) * Math.min(1, dt * 2.5);
    const H = new Float32Array(32); for (let i = halkalar.length - 1; i >= 0; i--) { halkalar[i].yas += dt; if (halkalar[i].yas > 3.2) halkalar.splice(i, 1); } halkalar.slice(-8).forEach((r, i) => H.set([(r.x - .5) * o, r.y - .5, r.yas, r.guc], i * 4));
    gl.uniform2f(U.B, tuval.width, tuval.height); gl.uniform1f(U.T, t); renkler.forEach((c, i) => gl.uniform3fv(U['k' + i], c)); gl.uniform2fv(U.L, isik); gl.uniform4fv(U.H, H); gl.uniform2f(U.F, ex, ey); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const ornek = $('#renk-ornek');                                   // Masaüstü Rengi penceresindeki canlı örnek: duvar kâğıdının ortasından bir şerit
    if (ornek && ornek.offsetParent) { const w = Math.min(tuval.width, tuval.height * ornek.width / ornek.height), y = w * ornek.height / ornek.width; ornek.getContext('2d').drawImage(tuval, (tuval.width - w) / 2, (tuval.height - y) / 2, w, y, 0, 0, ornek.width, ornek.height); }
  }
  const mesgul = () => document.hidden || duzMu() || !!document.querySelector('.pencere:not([hidden]) .calisma');   // bir proje çalışırken duvar kâğıdı durur, güç ona kalır
  let bozuk = 0, kontrol = 0;
  function dur() { cancelAnimationFrame(iste); masaustu.classList.remove('canli-duvar'); tuval.style.display = 'none'; }   // CSS'teki sabit duvar kâğıdı görünür
  function kontrolEt(z) {                                             // ekran kartı hatasında duvar kâğıdı kapkara kalırsa baştan başlatır, düzelmezse CSS'e döner
    if (z < kontrol || durum.masaRengi !== 'oto') return;
    kontrol = z + 4000;
    const n = new Uint8Array(4); gl.readPixels(tuval.width >> 1, tuval.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, n);
    if (n[0] + n[1] + n[2] > 4) { bozuk = 0; return; }
    if (++bozuk > 3) return dur();
    kontrol = z + 150; renkler = isik = null; fx = fy = ex = ey = 0; halkalar.length = 0; Object.keys(RENK).forEach((k) => delete RENK[k]);
  }
  function dongu(z) {
    iste = requestAnimationFrame(dongu);
    if (mesgul()) { son = z; oncekiKare = 0; return; }
    hizOlc(z); const dt = (z - son) / 1000; if (dt < 1 / DUVAR.karePerSaniye - .002) return; son = z;
    const d = Math.min(dt, .1); t += d * DUVAR.akisHizi * 2.2; ciz(d); kontrolEt(z);
  }
  function halka(x, y, guc = 1) { if (!hazir || azHareket() || !DUVAR.halkaGucu) return; const r = tuval.getBoundingClientRect(); halkalar.push({ x: (x - r.left) / r.width, y: 1 - (y - r.top) / r.height, yas: 0, guc: guc * DUVAR.halkaGucu }); if (halkalar.length > 8) halkalar.shift(); }
  function basla() {
    hazir = kur(); if (!hazir) { tuval.remove(); return; }
    ciz(0);
    tuval.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dur(); });
    tuval.addEventListener('webglcontextrestored', () => { if (!kur()) return; tuval.style.display = ''; ciz(0); if (!azHareket()) iste = requestAnimationFrame(dongu); });
    if (azHareket()) { setInterval(() => ciz(1), 20000); addEventListener('resize', () => ciz(1)); return; }
    iste = requestAnimationFrame(dongu);
    masaustu.addEventListener('pointerdown', (e) => { if (e.target === masaustu || e.target.matches('.simgeler')) halka(e.clientX, e.clientY); });
    addEventListener('pointermove', (e) => { fx = e.clientX / innerWidth - .5; fy = .5 - e.clientY / innerHeight; }, { passive: true });
  }
  return { basla, halka, saat, dilim: () => dilimKarisimi(saat()), kadran(h) { kadranSaati = h; if (azHareket() && hazir) ciz(1); }, kadranda: () => kadranSaati !== null, kalite: () => olcek, renkYenile() { if (azHareket() && hazir) ciz(1); }, ciz, palet };
})();

/* ===== SUNUM: SAAT KADRANI =====
   24 saatlik halka: gece yarısı altta, öğlen üstte. Güneş (gece ay) sürüklenince duvar.kadran(saat) çağrılır. */
(() => {
  const kutu = $('#kadran'), dugme = $('#saat-dugme'), halka = $('#kadran-halka'), gok = $('#kadran-gok'), R = 94;
  const aci = (h) => (h / 24) * Math.PI * 2 + Math.PI / 2;            // 0 → alt, 6 → sol, 12 → üst, 18 → sağ
  const DILIM = { sabah: ['Sabah', 'Morning'], 'öğle': ['Öğle', 'Midday'], 'akşam': ['Akşam', 'Evening'], gece: ['Gece', 'Night'] };
  let h = 12, surukle = false;
  const onalti = (c) => 'rgb(' + c.map((x) => Math.round(x * 255)).join(',') + ')';
  function halkayiCiz() {
    let s = ''; const N = 96;
    for (let i = 0; i < N; i++) {                                      // halkanın rengi duvar kâğıdının o saatteki rengi
      const saat = (i + .5) / N * 24, L = CONFIG.gunDilimleri, d = L.findLast((x) => saat >= x.baslangic), son = L[(L.indexOf(d) + 1) % L.length], sinir = L.indexOf(d) + 1 < L.length ? son.baslangic : 24, k = Math.max(0, Math.min(1, 1 - (sinir - saat) / DUVAR.gecisSaati));
      const A = duvar.palet(d.ad), B = duvar.palet(son.ad), c = A[1].map((x, j) => (x * .45 + A[2][j] * .55) * (1 - k) + (B[1][j] * .45 + B[2][j] * .55) * k), a0 = aci(i / N * 24), a1 = aci((i + 1.06) / N * 24);
      s += `<path d="M${116 + R * Math.cos(a0)} ${116 + R * Math.sin(a0)}A${R} ${R} 0 0 1 ${116 + R * Math.cos(a1)} ${116 + R * Math.sin(a1)}" stroke="${onalti(c)}" stroke-width="22" fill="none"/>`;
    }
    for (let i = 0; i < 24; i++) { const a = aci(i), r0 = i % 6 ? 74 : 69; s += `<path d="M${116 + r0 * Math.cos(a)} ${116 + r0 * Math.sin(a)}L${116 + 78 * Math.cos(a)} ${116 + 78 * Math.sin(a)}" stroke="#fff" stroke-opacity="${i % 6 ? .35 : .9}" stroke-width="${i % 6 ? 1.2 : 2}" stroke-linecap="round"/>`; }
    $('#kadran-cizim').innerHTML = `<circle cx="116" cy="116" r="${R}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="25"/>` + s + `<circle cx="116" cy="116" r="${R + 10}" fill="none" stroke="#fff" stroke-opacity=".5"/><circle cx="116" cy="116" r="${R - 11}" fill="none" stroke="#000" stroke-opacity=".3"/><circle cx="116" cy="116" r="66" fill="#fff" fill-opacity=".07" stroke="#fff" stroke-opacity=".16"/>`;
  }
  function yaz() {
    const a = aci(h), dk = Math.floor(h * 12) * 5, sa = Math.floor(dk / 60) % 24, gece = h < 5.8 || h > 20.6, { a: x, b: y, k } = duvar.dilim(), ad = DILIM[k > .5 ? y : x] || [x, x];
    gok.style.transform = `translate(${116 + R * Math.cos(a)}px, ${116 + R * Math.sin(a)}px)`;
    gok.style.backgroundImage = `url(assets/img/simge/${gece ? 'h-ay' : 'h-gunes'}.webp)`;
    $('#kadran-saat').textContent = String(sa).padStart(2, '0') + ':' + String(dk % 60).padStart(2, '0');
    $('#kadran-dilim').textContent = dilSec(ad[0], ad[1]);
    halka.setAttribute('aria-valuenow', h.toFixed(2)); halka.setAttribute('aria-valuetext', $('#kadran-saat').textContent + ' ' + dilSec(ad[0], ad[1]));
  }
  const simdiki = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  function cevir(yeni) { h = (yeni + 24) % 24; duvar.kadran(h); saatiGuncelle(); yaz(); }
  function simdiyeDon() { duvar.kadran(null); h = simdiki(); saatiGuncelle(); yaz(); }
  function ac(acik) {
    kutu.hidden = !acik; dugme.setAttribute('aria-expanded', String(acik));
    if (acik) { h = simdiki(); halkayiCiz(); yaz(); halka.focus({ preventScroll: true }); } else simdiyeDon();
  }
  const fareden = (e) => { const r = halka.getBoundingClientRect(), a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); return ((a - Math.PI / 2) / (Math.PI * 2) * 24 + 48) % 24; };
  dugme.addEventListener('click', () => { menuleriKapat(); ac(kutu.hidden); });
  halka.addEventListener('pointerdown', (e) => { surukle = true; try { halka.setPointerCapture(e.pointerId); } catch { /* yapay olay */ } cevir(fareden(e)); });
  halka.addEventListener('pointermove', (e) => { if (surukle) cevir(fareden(e)); });
  for (const o of ['pointerup', 'pointercancel']) halka.addEventListener(o, () => { surukle = false; });
  halka.addEventListener('keydown', (e) => { const k = { ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5, PageUp: 3, PageDown: -3 }[e.key]; if (k) { e.preventDefault(); cevir(h + k); } });
  $('#kadran-simdi').addEventListener('click', simdiyeDon);
  document.addEventListener('pointerdown', (e) => { if (!kutu.hidden && !e.target.closest('#kadran, #saat-dugme')) ac(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !kutu.hidden) { e.preventDefault(); e.stopPropagation(); ac(false); dugme.focus(); } }, true);
  document.addEventListener('dil-degisti', () => { if (!kutu.hidden) yaz(); });
})();
duvar.basla();
