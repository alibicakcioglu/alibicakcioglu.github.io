// Only public configuration goes here. Use a Web OAuth client, never a client secret.
const POSTA_AYAR = {
  iletisimAdresi: '',
  gelenKutuSahibi: '',
  googleIstemciKimligi: ''
};
(() => {
  const genel=$('#posta-genel'),ozel=$('#posta-ozel'),kilit=$('#posta-kilit'),kod=$('#posta-kod');
  const oturum=$('#posta-oturum'),giris=$('#posta-google'),liste=$('#posta-mesajlar'),dur=$('#posta-durum');
  const kilitle=$('#posta-kapat'),yaz=$('#posta-yaz'),kutu=$('#posta-kutu');
  const scope='https://www.googleapis.com/auth/gmail.readonly';
  const base='https://gmail.googleapis.com/gmail/v1/users/me/';
  let token='', aktif=false, nesil=0, denetim, zaman, gisHazir;
  const adres=$('#posta-adres');
  if(POSTA_AYAR.iletisimAdresi) {
    const link=document.createElement('a');
    link.href='mailto:'+POSTA_AYAR.iletisimAdresi;link.textContent=POSTA_AYAR.iletisimAdresi;adres.append(link);
  } else adres.textContent='İletişim adresi henüz eklenmedi.';
  function temizle() {
    ++nesil;aktif=false;token='';
    clearTimeout(zaman);denetim?.abort();
    kod.value='';kilit.hidden=false;oturum.hidden=true;liste.replaceChildren();liste.hidden=true;
    kilitle.hidden=true;giris.disabled=false;dur.textContent='';
  }
  function sekme(privateTab) {
    temizle();genel.hidden=privateTab;ozel.hidden=!privateTab;
    yaz.setAttribute('aria-pressed',String(!privateTab));kutu.setAttribute('aria-pressed',String(privateTab));
    if(privateTab)kod.focus();
  }
  yaz.onclick=()=>sekme(false);kutu.onclick=()=>sekme(true);kilitle.onclick=()=>sekme(true);
  document.addEventListener('posta-kilitle',()=>sekme(false));
  addEventListener('pagehide',()=>sekme(false));
  function googleYukle() {
    if(window.google?.accounts?.oauth2) return Promise.resolve();
    if(!gisHazir) gisHazir=new Promise((resolve,reject)=>{
      const js=document.createElement('script');
      js.src='https://accounts.google.com/gsi/client';js.async=true;
      js.onload=resolve;
      js.onerror=()=>{js.remove();gisHazir=null;reject(new Error('Google bağlantısı kurulamadı.'));};
      document.head.append(js);
    });
    return gisHazir;
  }
  function yapilandirildi(){return Boolean(POSTA_AYAR.googleIstemciKimligi && POSTA_AYAR.gelenKutuSahibi);}
  kilit.onsubmit=async(e)=>{
    e.preventDefault();
    if(kod.value!=='2701'){kod.value='';dur.textContent='Kod yanlış. Tekrar dene.';kod.focus();return;}
    kod.value='';kilit.hidden=true;aktif=true;oturum.hidden=false;kilitle.hidden=false;
    if(!yapilandirildi()){
      giris.textContent='Google’da Gmail’i aç ↗';
      dur.textContent='Site içi gelen kutusu henüz bağlanmadı. Gmail ayrı bir sekmede açılır.';
      giris.focus();return;
    }
    const n=nesil;
    giris.textContent='Google ile giriş yap';giris.disabled=true;dur.textContent='Google girişi hazırlanıyor…';
    try{await googleYukle();if(n===nesil){dur.textContent='Gelen kutusunu açmak için sahibinin Google hesabını seç.';giris.disabled=false;giris.focus();}}
    catch{if(n===nesil){dur.textContent='Google bağlantısı kurulamadı. Kilitleyip tekrar dene.';}}
  };
  async function api(path,n) {
    if(!aktif || !token || n!==nesil)throw new Error('Oturum kapalı.');
    const res=await fetch(base+path,{headers:{Authorization:'Bearer '+token},signal:denetim.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    if(n!==nesil)throw new Error('Oturum kapalı.');
    if(res.status===401){sekme(true);dur.textContent='Oturum sona erdi. Tekrar giriş yap.';throw new Error('Oturum sona erdi.');}
    if(!res.ok)throw new Error('Gmail isteği tamamlanamadı.');
    return res.json();
  }
  function baslik(m,isim) {return m.payload?.headers?.find((h)=>h.name.toLowerCase()===isim)?.value||'';}
  function metin(m) {
    const parcalar=[];
    function gez(part) {
      if(!part || part.filename) return;
      if(part.mimeType==='text/plain' && part.body?.data) {
        const raw=atob(part.body.data.replace(/-/g,'+').replace(/_/g,'/'));
        parcalar.push(new TextDecoder().decode(Uint8Array.from(raw,(c)=>c.charCodeAt(0))));
      }
      (part.parts||[]).forEach(gez);
    }
    gez(m.payload);return parcalar.join('\n').trim() || m.snippet || 'Metin önizlemesi yok.';
  }
  function listeyiGoster(mesajlar,n) {
    liste.hidden=false;liste.replaceChildren();
    const ul=document.createElement('ul');
    for(const m of mesajlar){
      const li=document.createElement('li');
      const ad=(baslik(m,'subject')||'(Konusuz)')+' · '+baslik(m,'from');
      const b=dugme(ad,async()=>{
        const secim=++okuma;
        dur.textContent='Mesaj açılıyor…';
        try{
          const belge=await api('messages/'+encodeURIComponent(m.id)+'?format=full',n);
          if(n!==nesil||secim!==okuma)return;
          const bas=document.createElement('h3');bas.textContent=baslik(belge,'subject')||'(Konusuz)';
          const icerik=document.createElement('pre');icerik.textContent=metin(belge);
          liste.replaceChildren(dugme('← Gelen Kutum',()=>listeyiGoster(mesajlar,n),'metin-dugme'),bas,icerik);dur.textContent='';
        }catch{if(n===nesil && secim===okuma)dur.textContent='Mesaj okunamadı. Tekrar dene.';}
      });li.append(b);ul.append(li);
    }
    liste.append(ul);dur.textContent=mesajlar.length?'Son '+mesajlar.length+' ileti.':'Gelen kutusu boş.';
  }
  let okuma=0;
  async function yukle(yanit,n) {
    if(n!==nesil||!aktif)return;
    if(!yanit.access_token || yanit.error){dur.textContent='Giriş tamamlanmadı.';giris.disabled=false;return;}
    token=yanit.access_token;
    denetim=new AbortController();
    zaman=setTimeout(()=>{sekme(true);dur.textContent='Oturum sona erdi.';},Math.max(1,Number(yanit.expires_in)||300)*1000);
    try{
      const profil=await api('profile',n);
      if(n!==nesil)return;
      if(profil.emailAddress?.toLowerCase()!==POSTA_AYAR.gelenKutuSahibi.trim().toLowerCase()){
        sekme(true);dur.textContent='Bu hesap gelen kutusunun sahibi değil.';return;
      }
      const ids=await api('messages?labelIds=INBOX&maxResults=10',n);
      const mesajlar=await Promise.all((ids.messages||[]).map((m)=>api('messages/'+encodeURIComponent(m.id)+'?format=metadata&metadataHeaders=From&metadataHeaders=Subject',n)));
      if(n!==nesil)return;
      oturum.hidden=true;listeyiGoster(mesajlar,n);
    }catch{if(n===nesil){sekme(true);dur.textContent='Gelen kutusu açılamadı. Hesap ve izinleri kontrol edip tekrar dene.';}}
  }
  giris.onclick=()=>{
    if(!aktif)return;
    if(!yapilandirildi()) {
      const hedef=new URL('https://accounts.google.com/AccountChooser');
      hedef.searchParams.set('continue','https://mail.google.com/mail/');
      window.open(hedef.href,'_blank','noopener,noreferrer');return;
    }
    const n=nesil;giris.disabled=true;
    const istemci=google.accounts.oauth2.initTokenClient({
      client_id:POSTA_AYAR.googleIstemciKimligi,scope,hint:POSTA_AYAR.gelenKutuSahibi,
      callback:(yanit)=>yukle(yanit,n),
      error_callback:()=>{if(n===nesil){giris.disabled=false;dur.textContent='Google girişi kapatıldı. Tekrar deneyebilirsin.';}}
    });
    istemci.requestAccessToken({prompt:'select_account'});
  };
})();
