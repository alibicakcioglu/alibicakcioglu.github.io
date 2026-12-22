// Dar kapsamlı, örnek sorulardan öğrenen yerel metin sınıflandırıcısı.
// Yanıt metinleri ve açılabilen uygulamalar herkese açık portfolyodan gelir. Sorular cihazdan çıkmaz.
(() => {
  /* ===== SUNUM: AI SORU-CEVAP KARTLARI. q: örnek sorular (Türkçe ve İngilizce), answer: Türkçe yanıt, answerEn: İngilizce yanıt, app: açılacak pencere ===== */
  const cards = [
    {id:'bio', app:'hakkimda',
      q:['Ali Eren kimdir?', 'Ali hakkında bilgi verir misin?', 'Ali nerede okuyor?', 'Ali hangi üniversitede hangi bölümde okuyor?', 'Kaçıncı sınıf öğrencisi?', 'Ali nereli?', 'Ali neyle ilgileniyor?', 'Hobileri neler?', 'Spor yapıyor mu?',
        'Who is Ali?', 'Who is Ali Eren?', 'Where does Ali study?', 'Where is Ali from?', 'What does Ali study?', 'Which year is he in?', 'What is he interested in?', 'What are his hobbies?', 'Does he like sports?'],
      answer:'Ali Eren Bıçakçıoğlu Düzceli. Yaşar Üniversitesi Yeni Medya ve İletişim bölümünde 3. sınıf öğrencisi ve spora ilgi duyuyor.',
      answerEn:'Ali Eren Bıçakçıoğlu is from Düzce. He is a third-year New Media and Communication student at Yaşar University, and he is interested in sports.'},
    {id:'konular', app:'finder:projelerim',
      q:['Projeleri ne hakkında?', 'Projeler ne hakkında?', 'Projeleri ne anlatıyor?', 'Projelerin konusu ne?', 'Projelerini kısaca anlat', 'Hangi proje ne anlatıyor?',
        'What are his projects about?', 'What are the projects about?', 'Tell me about his projects', 'What is each project about?'],
      answer:'Ali’nin projeleri:\n' + PROJELER.map((p) => `• ${p.baslik} (${p.etiket}): ${p.satir}`).join('\n') + '\n• Research (NMED 3201): X’te son dakika haberlerinin güvenilirliği üzerine bir anket çalışması.',
      answerEn:'Ali’s projects:\n' + PROJELER.map((p) => `• ${p.baslik} (${p.etiketEn}): ${p.satirEn}`).join('\n') + '\n• Research (NMED 3201): a survey on how reliable breaking news on X is.'},
    {id:'projects', app:'finder:nmed3203',
      q:['Projeleri göster', 'Ali hangi oyunları yaptı?', 'Projeler neler?', 'Portfolyoda neler var?',
        'Show the projects', 'Show me the projects', 'What projects did he make?', 'Which games did he make?', 'What is in the portfolio?'],
      answer:'NMED 3203 klasöründe The Guide ve ders içi ödevler var: Wake the Band, Slow Light, Cockpit Sequencer, Arka Direğe! ve Island Derby. NMED 3201 klasöründe Research duruyor.',
      answerEn:'The NMED 3203 folder has The Guide and the in class assignments: Wake the Band, Slow Light, Cockpit Sequencer, Arka Direğe! and Island Derby. The NMED 3201 folder has Research.'},
    {id:'start',
      q:['Nereden başlayayım?', 'Bana bir proje öner', 'Ne tavsiye edersin?', 'Hangi oyunu önerirsin?',
        'Where should I start?', 'Recommend a project', 'What do you recommend?', 'Which game do you recommend?'],
      answer:'Hangisi ilgini çeker: futbol, yarış, kurtlu bir hikâye, yoksa gece ormanındaki baykuşlar mı?',
      answerEn:'Which one sounds interesting: football, racing, a story with a wolf or owls in a night forest?'},
    {id:'music', app:'muzik',
      q:['Müzik', 'Şarkılar', 'Müzik dinleyebilir miyim?', 'Müzik listesinde hangi şarkılar var?', 'Türkçe pop', 'Şarkıları aç',
        'Music', 'Songs', 'Can I listen to music?', 'Which songs are in the music list?', 'Turkish pop', 'music player', 'Play some songs'],
      answer:'Müzik penceresinde 2000’ler Türkçe pop listesi var. Bir şarkı seçip dinleyebilir, çaları küçültüp masaüstünde gezmeye devam edebilirsin.',
      answerEn:'The Music window has a 2000s Turkish pop playlist. Pick a song, then minimize the player and keep exploring the desktop.'},
    {id:'research', app:'research',
      q:['Research nedir?', 'Haber doğrulama araştırması ne hakkında?', 'Anket konusu ne?', 'X üzerinde haber güvenilirliği', 'Araştırma projesini göster',
        'What is Research?', 'What is the research about?', 'Show the research project', 'News verification survey'],
      answer:'Research, iletişim öğrencilerinin X’te karşılaştıkları son dakika haberlerini nasıl doğruladığını inceleyen anket çalışması. Penceresinde araştırma sorusunu ve yöntemi okuyabilirsin.',
      answerEn:'Research is a survey on how communication students check the breaking news they see on X. Its window shows the research question and the method.'},
    {id:'desktop', app:'sistem',
      q:['Bu masaüstü nasıl çalışıyor?', 'Masaüstü neden beni hatırlıyor?', 'Sitenin etkileşim vaadi ne?', 'Bu sitenin konsepti ne?',
        'How does this desktop work?', 'Why does the desktop remember me?', 'What is the interaction promise?', 'What is the concept of this site?'],
      answer:'Bu portfolyoda pencereleri ve simgeleri sen düzenliyorsun. Aynı tarayıcıyla döndüğünde masaüstünü bıraktığın düzende buluyorsun.',
      answerEn:'In this portfolio you arrange the windows and icons yourself. When you come back with the same browser, the desktop is the way you left it.'},
    {id:'language',
      q:['Dil nasıl değişir?', 'İngilizce var mı?', 'Siteyi İngilizce yap',
        'Can I change the language?', 'Is there an English version?', 'Switch to Turkish'],
      answer:'Sağ üstteki TR | EN düğmesiyle dili değiştirebilirsin. Seçimin bu tarayıcıda hatırlanır.',
      answerEn:'Use the TR | EN button at the top right to switch the language. Your choice is remembered in this browser.'},
    {id:'contact', app:'posta',
      q:['Ali’ye nasıl ulaşırım?', 'İletişim bilgileri nerede?', 'Aliye mail göndermek istiyorum', 'E-posta adresi ne?', 'Instagram hesabı ne?',
        'How can I contact Ali?', 'Where is the contact info?', 'I want to email Ali', 'What is his email?', 'What is his Instagram?', 'contact Ali'],
      answer:'Mail penceresindeki “Ali’ye yaz” bölümünde e-posta adresi, GitHub ve Instagram hesabı var.',
      answerEn:'The “Write to Ali” tab in the Mail window lists his email address, GitHub and Instagram.'}
  ];
  const projectQuestions = {
    'arka-direge':['Futbolla ilgili ne yaptı?', 'Futbol', 'Korner oyunu hangisi?', 'Futbol topu', 'Arka Direğe nasıl oynanır?', 'Football game', 'How do you play Arka Direğe?'],
    cockpit:['Yarış', 'Araba lastik oyunu', 'Cockpit Sequencer nasıl oynanır?', 'Feedback projesi hangisi?', 'Race car game', 'How do you play Cockpit Sequencer?'],
    'the-guide':['Orman hikâyesi', 'Kurtlu oyunu aç', 'The Guide ne anlatıyor?', 'Hikâyeli bir oyun', 'Premise remix ilk ödev nedir?', 'Wolf game', 'What is The Guide about?'],
    'island-derby':['Ada maçı', 'Asset Based ödevi hangisi?', 'Emergence projesi', 'Island Derby nasıl oynanır?', 'Island football', 'How does Island Derby work?'],
    'wake-the-band':['Müzik oyunu', 'Orkestra', 'Agency ödevi hangisi?', 'Wake the Band nasıl oynanır?', 'Music game', 'How do you play Wake the Band?'],
    'slow-light':['Baykuşlu oyun', 'Reciprocity ödevi hangisi?', 'Gece ormanı ve fener', 'Slow Light nasıl oynanır?', 'Owl game', 'How do you play Slow Light?']
  };
  PROJELER.forEach((p) => cards.push({id:p.id, app:'proje-'+p.id,
    q:[p.baslik, p.baslik+' nedir?', p.baslik+' hakkında bilgi ver', 'Tell me about '+p.baslik, 'What is '+p.baslik+'?', ...projectQuestions[p.id]],
    answer:p.baslik+' · '+p.satir, answerEn:p.baslik+' · '+p.satirEn}));
  const fold = (s) => s.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  function features(s) {
    const words=fold(s).split(/\s+/).filter((x)=>x.length>1);
    const set=new Set();
    for(const w of words) {
      set.add(w);
      const padded='^'+w+'$';
      for(let i=0;i<padded.length-2;i++) set.add('~'+padded.slice(i,i+3));
    }
    return set;
  }
  const samples=cards.flatMap((card)=>card.q.map((q)=>({id:card.id,q,terms:features(q)})));
  const weight=new Map();
  for(const s of samples) for(const t of s.terms) weight.set(t,(weight.get(t)||0)+1);
  for(const [t,n] of weight) weight.set(t,Math.log(1+samples.length/n)**2);
  function nearest(q) {
    const terms=features(q);
    const scores=new Map();
    for(const s of samples) {
      if(fold(q)===fold(s.q)) return {id:s.id,score:1};
      let shared=0,total=0;
      for(const t of new Set([...terms,...s.terms])) {
        const w=weight.get(t) || Math.log(1+samples.length)**2;
        total+=w; if(terms.has(t)&&s.terms.has(t)) shared+=w;
      }
      scores.set(s.id,Math.max(scores.get(s.id)||0,shared/(total||1)));
    }
    const [[id,score],[,next]]=[...scores].sort((a,b)=>b[1]-a[1]);
    return {id:score>=.22 && score-next>.025 ? id : null,score};
  }
  let worker, ready=false, serial=0;
  const waiting=new Map();
  const modelButton=$('#ai-model'),status=$('#ai-durum'),log=$('#ai-sohbet');
  let sonDurum=null;
  function durumYaz(tr,en) {sonDurum=[tr,en];status.textContent=dilSec(tr,en);}   // dil değişince yeniden yazılır
  function modelError() {
    ready=false;
    worker?.terminate();worker=null;
    for(const resolve of waiting.values()) resolve(null);
    waiting.clear();
    modelButton.disabled=false;modelButton.hidden=false;
    durumYaz('Model yüklenemedi. Yerel soru eşleştirmesi kullanılabilir.','The model could not be loaded. Local question matching still works.');
  }
  modelButton.onclick=()=>{
    if(worker)return;
    modelButton.disabled=true;
    durumYaz('Çok dilli model ilk kullanım için indiriliyor…','Downloading the multilingual model for first use…');
    try {worker=new Worker('assets/js/ai-model.js',{type:'module'});} catch {return modelError();}
    worker.onerror=modelError;
    worker.onmessage=({data})=>{
      if(data.type==='error')return modelError();
      if(data.type==='ready'){ready=true;modelButton.hidden=true;durumYaz('Anlamsal arama açık.','Semantic search is on.');}
      else if(data.type==='answer'){waiting.get(data.req)?.(data.id);waiting.delete(data.req);}
    };
    worker.postMessage({type:'init',samples:samples.map(({q,id})=>({q,id}))});
  };
  async function answer(q) {
    const local=nearest(q);
    let id=local.id;
    if(ready && local.score<.9) {
      const req=++serial;
      const semantic=await new Promise((resolve)=>{
        const timer=setTimeout(()=>{waiting.delete(req);resolve(null);},8000);
        waiting.set(req,(v)=>{clearTimeout(timer);resolve(v);});
        worker.postMessage({type:'question',q,req});
      });
      id=semantic || id;
    }
    return cards.find((c)=>c.id===id);
  }
  function line(text,klass) {
    const p=document.createElement('p');p.className=klass;p.textContent=text;log.append(p);log.scrollTop=klass==='ai-yanit'?Math.max(0,p.offsetTop-log.offsetTop-44):log.scrollHeight;return p;
  }
  let busy=false;
  async function ask(q) {
    if(!q.trim()||busy)return;
    busy=true;
    $('#ai-form button').disabled=true;
    line(dilSec('Sen · ','You · ')+q,'ai-soru');
    const c=await answer(q);
    const row=line(c ? dilSec(c.answer,c.answerEn) : dilSec('Ali bu konuda portfolyosunda bilgi paylaşmamış. Eğitimi, projeleri veya araştırması hakkında sorabilirsin.','Ali hasn’t shared anything about that in his portfolio. You can ask about his studies, projects or research.'),'ai-yanit');
    if(c?.app) {
      const etiket=c.app.startsWith('proje-') ? dilSec('Projeyi masaüstünde aç','Open the project on the desktop') : dilSec('İlgili pencereyi aç','Open the related window');
      row.append(document.createElement('br'),dugme(etiket,(e)=>pencereAc(c.app,e.currentTarget),'metin-dugme'));
    }
    busy=false;$('#ai-form button').disabled=false;
  }
  $('#ai-form').onsubmit=(e)=>{e.preventDefault();if(busy)return;const q=$('#ai-soru');ask(q.value.trim());q.value='';};
  $('#ai-oneriler').onclick=(e)=>{if(e.target.matches('button')) ask(e.target.textContent);};
  document.addEventListener('dil-degisti',()=>{if(sonDurum)status.textContent=dilSec(...sonDurum);});
})();
