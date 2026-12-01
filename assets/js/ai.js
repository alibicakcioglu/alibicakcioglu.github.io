// Dar kapsamlı, örnek sorulardan öğrenen yerel metin sınıflandırıcısı.
// Yanıt metinleri ve açılabilen uygulamalar herkese açık portfolyodan gelir.
(() => {
  const cards = [
    {id:'bio', app:'hakkimda', q:['Ali Eren kimdir?', 'Ali hakkında bilgi verir misin?', 'Ali nerede okuyor?', 'Ali hangi üniversitede hangi bölümde okuyor?', 'Kaçıncı sınıf öğrencisi?', 'Who is Ali?', 'Where does Ali study?'], answer:'Ali Eren Bıçakçıoğlu, Yaşar Üniversitesinde Yeni Medya ve İletişim üçüncü sınıf öğrencisi.'},
    {id:'projects',app:'finder:nmed3203',q:['Projeleri göster', 'Ali hangi oyunları yaptı?', 'Projeler neler?', 'Portfolyoda neler var?', 'What projects did he make?'],answer:'NMED 3203 klasöründe The Guide, Cockpit Sequencer, Arka Direğe! ve Cyber Flora var.'},
    {id:'start',q:['Nereden başlayayım?', 'Bana bir proje öner', 'Ne tavsiye edersin?','Hangi oyunu önerirsin?'],answer:'Hangisi ilgini çeker: futbol, yarış, bir orman hikâyesi, yoksa bir devre kartı deneyi mi?'},
    {id:'music',app:'muzik',q:['Müzik dinleyebilir miyim?', 'Müzik listesinde hangi şarkılar var?', 'Türkçe pop', 'Şarkıları aç', 'music player'],answer:'Müzik penceresinde 2000’ler Türkçe pop listesi var. Bir şarkı seçip dinleyebilir, çaları küçültüp masaüstünde gezmeye devam edebilirsin.'},
    {id:'research',app:'research',q:['Research nedir?', 'Haber doğrulama araştırması ne hakkında?', 'Anket konusu ne?', 'X üzerinde haber güvenilirliği', 'Araştırma projesini göster'],answer:'Research, iletişim öğrencilerinin X’te karşılaştıkları son dakika haberlerini nasıl doğruladığını inceleyen anket çalışması. Penceresinde araştırma sorusunu ve yöntemi okuyabilirsin.'},
    {id:'desktop',app:'sistem',q:['Bu masaüstü nasıl çalışıyor?', 'Masaüstü neden beni hatırlıyor?', 'Sitenin etkileşim vaadi ne?', 'Bu sitenin konsepti ne?'],answer:'Bu portfolyoda pencereleri ve simgeleri sen düzenliyorsun. Aynı tarayıcıyla döndüğünde masaüstünü bıraktığın düzende buluyorsun.'},
    {id:'contact',app:'posta',q:['Ali’ye nasıl ulaşırım?', 'İletişim bilgileri nerede?', 'Aliye mail göndermek istiyorum', 'contact Ali'],answer:'Mail penceresindeki “Ali’ye yaz” bölümünden herkese açık iletişim seçeneklerine ulaşabilirsin.'}
  ];
  const projectQuestions = {
    'arka-direge':['Futbolla ilgili ne yaptı?', 'Futbol', 'Korner oyunu hangisi?', 'Futbol topu', 'Arka Direğe nasıl oynanır?', 'Football game'],
    cockpit:['Yarış', 'Araba lastik oyunu', 'Cockpit Sequencer nasıl oynanır?', 'Feedback projesi hangisi?', 'Race car game'],
    'the-guide':['Orman hikâyesi', 'Kurtlu oyunu aç', 'The Guide ne anlatıyor?', 'Hikâyeli bir oyun', 'Premise remix ilk ödev nedir?', 'Wolf game'],
    'cyber-flora':['Devre kartı deneyi', 'Dikkat ve aşırı yük', 'Cyber Flora nasıl çalışır?', 'Bitki çip projesi', 'Circuit game']
  };
  PROJELER.forEach((p) => cards.push({id:p.id,app:'proje-'+p.id,q:[p.baslik,...projectQuestions[p.id]],answer:p.baslik+' · '+p.satir}));
  const fold = (s) => s.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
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
  function modelError() {
    ready=false;
    worker?.terminate();worker=null;
    for(const resolve of waiting.values()) resolve(null);
    waiting.clear();
    modelButton.disabled=false;modelButton.hidden=false;
    status.textContent='Model yüklenemedi. Yerel soru eşleştirmesi kullanılabilir.';
  }
  modelButton.onclick=()=>{
    if(worker)return;
    modelButton.disabled=true;
    status.textContent='Çok dilli model ilk kullanım için indiriliyor…';
    try {worker=new Worker('assets/js/ai-model.js',{type:'module'});} catch {return modelError();}
    worker.onerror=modelError;
    worker.onmessage=({data})=>{
      if(data.type==='error')return modelError();
      if(data.type==='ready'){ready=true;modelButton.hidden=true;status.textContent='Anlamsal arama açık.';}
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
    const p=document.createElement('p');p.className=klass;p.textContent=text;log.append(p);log.scrollTop=log.scrollHeight;return p;
  }
  let busy=false;
  async function ask(q) {
    if(!q.trim()||busy)return;
    busy=true;
    $('#ai-form button').disabled=true;
    line('Sen · '+q,'ai-soru');
    const c=await answer(q);
    const row=line(c?.answer || 'Ali bu konuda portfolyosunda bilgi paylaşmamış. Eğitimi, projeleri veya araştırması hakkında sorabilirsin.','ai-yanit');
    if(c?.app) {
      row.append(document.createElement('br'),dugme(c.app.startsWith('proje-')?'Projeyi masaüstünde aç':'İlgili pencereyi aç',(e)=>pencereAc(c.app,e.currentTarget),'metin-dugme'));
    }
    busy=false;$('#ai-form button').disabled=false;log.scrollTop=log.scrollHeight;
  }
  $('#ai-form').onsubmit=(e)=>{e.preventDefault();if(busy)return;const q=$('#ai-soru');ask(q.value.trim());q.value='';};
  $('#ai-oneriler').onclick=(e)=>{if(e.target.matches('button')) ask(e.target.textContent);};
})();
