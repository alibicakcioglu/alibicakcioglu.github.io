// Mail penceresi: herkese açık iletişim bilgileri ve kilitli gelen kutusu.
// Only public configuration goes here. Use a Web OAuth client, never a client secret.

/* ===== SUNUM: İLETİŞİM AYARLARI (POSTA_AYAR). E-posta adresi buradan değişir; GitHub ve Instagram index.html'de ===== */
const POSTA_AYAR = {
  iletisimAdresi: 'alierenbicakcioglu7@gmail.com',   // "Ali’ye yaz" bölümünde görünen adres
  gelenKutuSahibi: 'alierenbicakcioglu7@gmail.com',  // site içi gelen kutusunu yalnız bu Google hesabı açabilir
  googleIstemciKimligi: ''                           // boşsa kilit açılınca Gmail ayrı sekmede açılır
};
(() => {
  const genel=$('#posta-genel'),ozel=$('#posta-ozel'),kilit=$('#posta-kilit'),kod=$('#posta-kod');
  const oturum=$('#posta-oturum'),giris=$('#posta-google'),liste=$('#posta-mesajlar'),dur=$('#posta-durum');
  const kilitle=$('#posta-kapat'),yaz=$('#posta-yaz'),kutu=$('#posta-kutu');
  const scope='https://www.googleapis.com/auth/gmail.readonly';
  const base='https://gmail.googleapis.com/gmail/v1/users/me/';
  let token='', aktif=false, nesil=0, denetim, zaman, gisHazir;
  let sonDurum=['',''], sonGiris=['Google ile giriş yap','Sign in with Google'];
  function durumYaz(tr,en) {sonDurum=[tr,en];dur.textContent=dilSec(tr,en);}      // dil değişince yeniden yazılır
  function girisYaz(tr,en) {sonGiris=[tr,en];giris.textContent=dilSec(tr,en);}
  const adres=$('#posta-adres');
  if(POSTA_AYAR.iletisimAdresi) {
    const link=document.createElement('a');
    link.href='mailto:'+POSTA_AYAR.iletisimAdresi;link.textContent=POSTA_AYAR.iletisimAdresi;adres.append(link);
  } else adres.textContent=dilSec('İletişim adresi henüz eklenmedi.','No contact address yet.');
  girisYaz(...sonGiris);
  function temizle() {
    ++nesil;aktif=false;token='';
    clearTimeout(zaman);denetim?.abort();
    kod.value='';kilit.hidden=false;oturum.hidden=true;liste.replaceChildren();liste.hidden=true;
    kilitle.hidden=true;giris.disabled=false;durumYaz('','');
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
    if(kod.value!=='2701'){kod.value='';durumYaz('Kod yanlış. Tekrar dene.','Wrong code. Try again.');kod.focus();return;}
    kod.value='';kilit.hidden=true;aktif=true;oturum.hidden=false;kilitle.hidden=false;
    if(!yapilandirildi()){
      girisYaz('Google’da Gmail’i aç ↗','Open Gmail on Google ↗');
      durumYaz('Site içi gelen kutusu henüz bağlanmadı. Gmail ayrı bir sekmede açılır.','The inbox inside the site is not connected yet. Gmail opens in a separate tab.');
      giris.focus();return;
    }
    const n=nesil;
    girisYaz('Google ile giriş yap','Sign in with Google');giris.disabled=true;durumYaz('Google girişi hazırlanıyor…','Preparing Google sign-in…');
    try{await googleYukle();if(n===nesil){durumYaz('Gelen kutusunu açmak için sahibinin Google hesabını seç.','Choose the owner’s Google account to open the inbox.');giris.disabled=false;giris.focus();}}
    catch{if(n===nesil){durumYaz('Google bağlantısı kurulamadı. Kilitleyip tekrar dene.','Could not connect to Google. Lock and try again.');}}
  };
  async function api(path,n) {
    if(!aktif || !token || n!==nesil)throw new Error('Oturum kapalı.');
    const res=await fetch(base+path,{headers:{Authorization:'Bearer '+token},signal:denetim.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
    if(n!==nesil)throw new Error('Oturum kapalı.');
    if(res.status===401){sekme(true);durumYaz('Oturum sona erdi. Tekrar giriş yap.','The session ended. Sign in again.');throw new Error('Oturum sona erdi.');}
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
    gez(m.payload);return parcalar.join('\n').trim() || m.snippet || dilSec('Metin önizlemesi yok.','No text preview.');
  }
  function listeyiGoster(mesajlar,n) {
    liste.hidden=false;liste.replaceChildren();
    const ul=document.createElement('ul');
    for(const m of mesajlar){
      const li=document.createElement('li');
      const ad=(baslik(m,'subject')||dilSec('(Konusuz)','(No subject)'))+' · '+baslik(m,'from');
      const b=dugme(ad,async()=>{
        const secim=++okuma;
        durumYaz('Mesaj açılıyor…','Opening the message…');
        try{
          const belge=await api('messages/'+encodeURIComponent(m.id)+'?format=full',n);
          if(n!==nesil||secim!==okuma)return;
          const bas=document.createElement('h3');bas.textContent=baslik(belge,'subject')||dilSec('(Konusuz)','(No subject)');
          const icerik=document.createElement('pre');icerik.textContent=metin(belge);
          liste.replaceChildren(dugme(dilSec('← Gelen Kutum','← My Inbox'),()=>listeyiGoster(mesajlar,n),'metin-dugme'),bas,icerik);durumYaz('','');
        }catch{if(n===nesil && secim===okuma)durumYaz('Mesaj okunamadı. Tekrar dene.','The message could not be read. Try again.');}
      });li.append(b);ul.append(li);
    }
    liste.append(ul);
    if(mesajlar.length) durumYaz('Son '+mesajlar.length+' ileti.','Latest '+mesajlar.length+' messages.');
    else durumYaz('Gelen kutusu boş.','The inbox is empty.');
  }
  let okuma=0;
  async function yukle(yanit,n) {
    if(n!==nesil||!aktif)return;
    if(!yanit.access_token || yanit.error){durumYaz('Giriş tamamlanmadı.','Sign-in was not completed.');giris.disabled=false;return;}
    token=yanit.access_token;
    denetim=new AbortController();
    zaman=setTimeout(()=>{sekme(true);durumYaz('Oturum sona erdi.','The session ended.');},Math.max(1,Number(yanit.expires_in)||300)*1000);
    try{
      const profil=await api('profile',n);
      if(n!==nesil)return;
      if(profil.emailAddress?.toLowerCase()!==POSTA_AYAR.gelenKutuSahibi.trim().toLowerCase()){
        sekme(true);durumYaz('Bu hesap gelen kutusunun sahibi değil.','This account does not own the inbox.');return;
      }
      const ids=await api('messages?labelIds=INBOX&maxResults=10',n);
      const mesajlar=await Promise.all((ids.messages||[]).map((m)=>api('messages/'+encodeURIComponent(m.id)+'?format=metadata&metadataHeaders=From&metadataHeaders=Subject',n)));
      if(n!==nesil)return;
      oturum.hidden=true;listeyiGoster(mesajlar,n);
    }catch{if(n===nesil){sekme(true);durumYaz('Gelen kutusu açılamadı. Hesap ve izinleri kontrol edip tekrar dene.','The inbox could not be opened. Check the account and permissions, then try again.');}}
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
      error_callback:()=>{if(n===nesil){giris.disabled=false;durumYaz('Google girişi kapatıldı. Tekrar deneyebilirsin.','Google sign-in was closed. You can try again.');}}
    });
    istemci.requestAccessToken({prompt:'select_account'});
  };
  document.addEventListener('dil-degisti',()=>{dur.textContent=dilSec(...sonDurum);giris.textContent=dilSec(...sonGiris);});
})();
