/* مصاريفي — النواة: التخزين، الحسابات، الصوت، الفاتورة، النسخ الاحتياطي */
'use strict';

const LS = 'masareef.v1';
const DB_NAME = 'masareef-img';

const CATS = [
  {id:'food', name:'أكل وشرب', color:'#0f7a6b', ic:'food'},
  {id:'transport', name:'مواصلات', color:'#2f6fb0', ic:'car'},
  {id:'grocery', name:'بقالة وبيت', color:'#b4801a', ic:'bag'},
  {id:'bills', name:'فواتير', color:'#7c4dff', ic:'bolt'},
  {id:'health', name:'صحة', color:'#c2410c', ic:'med'},
  {id:'fun', name:'ترفيه', color:'#db2777', ic:'play'},
  {id:'other', name:'أخرى', color:'#64748b', ic:'dots'}
];
const cat = id => CATS.find(c => c.id === id) || CATS[CATS.length-1];

const WORDS = {
  food:['أكل','اكل','مطعم','غدا','غداء','عشا','عشاء','فطار','فطور','قهوة','قهوه','كافيه','ساندوتش','ساندوتشات','شاورما','بيتزا','فول','طعمية','عصير','مياه','كشري','حلويات','فاكهة','فراخ مشوية'],
  transport:['مواصلات','تاكسي','تاكسى','ميكروباص','أتوبيس','اتوبيس','بنزين','سولار','مترو','قطر','أوبر','اوبر','كريم','سواق','توك توك','مشوار','تذكرة مترو'],
  grocery:['بقالة','بقاله','سوبر','ماركت','خضار','فاكهة','لحمة','لحم','فراخ','سمك','عيش','لبن','بيض','منظفات','صابون','بضاعة','جبن'],
  bills:['فاتورة','فاتوره','كهربا','كهرباء','غاز','مياه','نت','إنترنت','انترنت','رصيد','شحن','موبايل','إيجار','ايجار','قسط','اشتراك','أنبوبة','انبوبة'],
  health:['دوا','دواء','صيدلية','صيدليه','دكتور','طبيب','عيادة','عياده','تحليل','أشعة','اشعة','مستشفى','علاج','كشف'],
  fun:['ترفيه','سينما','لعبة','لعبه','نزهة','نزهه','فسحة','فسحه','حجز','تذكرة','تذكره','هدية','هديه','خرجنا']
};

const WORD_NUM = { 'نص':0.5,'خمسة':5,'عشرة':10,'خمستاشر':15,'عشرين':20,'خمسة وعشرين':25,'تلاتين':30,'ثلاثين':30,
  'اربعين':40,'أربعين':40,'خمسين':50,'ستين':60,'سبعين':70,'تمانين':80,'ثمانين':80,'تسعين':90,
  'مية':100,'ميه':100,'ميتين':200,'مية وخمسين':150,'خمسمية':500,'خمسميت':500,'ألف':1000,'الف':1000 };

/* ---------- state ---------- */
function emptyState(){
  return {
    name:'محمد',
    accounts:[
      {id:'cash', name:'كاش المحفظة', type:'cash', balance:0, color:'#0f7a6b'},
      {id:'vf',   name:'فودافون كاش', type:'wallet', balance:0, color:'#c2410c'},
      {id:'insta',name:'إنستاباي', type:'bank', balance:0, color:'#2f6fb0'}
    ],
    tx:[], receipts:[], closes:[], createdAt:new Date().toISOString(),
    settings:{ monthBudget:null, dayLimit:null, jokes:true },
    jokes:{ monthKey:'', shown:[], dayShown:'', jokeDay:'' }
  };
}
let S = null;
function loadState(){
  try{ const raw = localStorage.getItem(LS); if(raw){ const o = JSON.parse(raw); if(o && o.accounts) return normalize(o); } }catch(e){}
  return emptyState();
}
/* نسخة قديمة من غير الإعدادات تكمّل عادي */
function normalize(o){
  if(!o.settings) o.settings = { monthBudget:null, dayLimit:null, jokes:true };
  if(!o.jokes) o.jokes = { monthKey:'', shown:[], dayShown:'', jokeDay:'' };
  if(o.jokes.jokeDay === undefined) o.jokes.jokeDay = '';
  if(!Array.isArray(o.jokes.shown)) o.jokes.shown = [];
  return o;
}
function saveState(){ try{ localStorage.setItem(LS, JSON.stringify(S)); }catch(e){ console.warn('save failed', e); } }

/* ---------- الميزانية والتعليقات ---------- */
const monthKeyNow = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); };
function monthTx(){
  const d = new Date();
  return S.tx.filter(t => { const x = new Date(t.at); return x.getMonth()===d.getMonth() && x.getFullYear()===d.getFullYear(); });
}
function budgetState(){
  const budget = Number(S.settings.monthBudget) || 0;
  const limit  = Number(S.settings.dayLimit) || 0;
  const spent  = sum(monthTx());
  const pct    = budget > 0 ? spent / budget * 100 : 0;
  return { budget, limit, spent, pct, left: budget - spent, over: budget > 0 && spent > budget };
}
function jokeLevel(pct){
  if(pct > 100) return 101;
  if(pct >= 100) return 100;
  if(pct >= 90) return 90;
  if(pct >= 75) return 75;
  if(pct >= 50) return 50;
  return 0;
}
/* بيصفّر العدّاد مع بداية كل شهر */
function jokesReady(){
  if(!S.settings || S.settings.jokes === false) return false;
  if(S.jokes.monthKey !== monthKeyNow()){
    S.jokes = { monthKey: monthKeyNow(), shown: [], dayShown: '', jokeDay: '' };
    saveState();
  }
  return true;
}
/* بيرجّع التعليق مرة واحدة بس لكل مستوى، وبيسجّله إنه اتشاف */
function takePendingJoke(){
  if(!jokesReady()) return null;
  const st = budgetState();
  if(!st.budget) return null;
  const lvl = jokeLevel(st.pct);
  if(!lvl || S.jokes.shown.indexOf(lvl) !== -1) return null;
  S.jokes.shown.push(lvl);
  S.jokes.jokeDay = todayKey();   /* النهاردة بقى ليه تعليق: تعليق الحد اليومي ميجيش وراه */
  saveState();
  return { level: lvl, pct: Math.round(st.pct), text: pickLine(JOKE_LINES[lvl]) };
}
/* تعليق اليوم: مرة واحدة في اليوم */
function takeDayLine(){
  if(!jokesReady()) return null;
  if(S.jokes.jokeDay === todayKey()) return null;   /* كارت واحد بس في اليوم: الميزانية ليها الأولوية */
  const st = budgetState();
  if(!st.limit) return null;
  const spent = sum(todayTx());
  if(spent <= st.limit) return null;
  if(S.jokes.dayShown === todayKey()) return null;
  S.jokes.dayShown = todayKey();
  saveState();
  return { text: pickLine(DAY_LINES), over: spent - st.limit };
}

/* ---------- helpers ---------- */
const money = n => (Math.round((n||0)*100)/100).toLocaleString('en-US',{minimumFractionDigits:0, maximumFractionDigits:2});
const egp = n => `<span class="num">${money(n)}</span><span class="egp">ج.م</span>`;
const todayKey = () => { const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const dayKeyOf = iso => { const d=new Date(iso); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const isToday = iso => dayKeyOf(iso) === todayKey();
const sum = a => a.reduce((s,x)=>s+(Number(x.amount)||0),0);
const todayTx = () => S.tx.filter(x=>isToday(x.at));
const uid = () => 'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const timeOf = iso => { const d=new Date(iso); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); };
const dayName = iso => isToday(iso) ? 'النهاردة' : (dayKeyOf(iso)===dayKeyOf(new Date(Date.now()-864e5).toISOString()) ? 'أمس' : new Date(iso).toLocaleDateString('ar-EG',{day:'numeric',month:'short'}));
const greeting = () => { const h=new Date().getHours(); return h<12?'صباح الخير':h<17?'نهارك سعيد':'مساء الخير'; };
const arabicDigits = s => String(s||'').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
const account = id => S.accounts.find(a=>a.id===id) || S.accounts[0];

/* ---------- parsing what he says / types ---------- */
function parseEntry(text){
  const raw = String(text||'').trim();
  let t = arabicDigits(raw).replace(/[،,]/g,' ').replace(/٫/g,'.');
  let amount = 0;
  let wordKey = null;
  const m = t.match(/(\d+(?:\.\d+)?)/);
  if(m) amount = parseFloat(m[1]);
  if(!amount){
    for(const k of Object.keys(WORD_NUM).sort((a,b)=>b.length-a.length)){
      if(t.includes(k)){ amount = WORD_NUM[k]; wordKey = k; break; }
    }
  }
  let best = null, hits = 0;
  for(const c of CATS){
    const w = (WORDS[c.id]||[]).filter(k => t.includes(k));
    if(w.length > hits){ hits = w.length; best = c.id; }
  }
  // تنظيف الملاحظة من كلمة المبلغ
  let note = raw.replace(/(صرفت|دفعت|اشتريت|حطيت|عطيت|اخدت|أخدت)/g,'').trim();
  if(m){ note = note.replace(m[1],' '); note = note.replace(arabicDigits(m[1]).replace(/\d/g, d=>'٠١٢٣٤٥٦٧٨٩'[d]), ' '); }
  if(wordKey) note = note.replace(wordKey,' ');
  note = note.replace(/\s{2,}/g,' ').replace(/^(في|على|علي|من)\s+/,'').trim();
  if(!note) note = best ? cat(best).name : 'مصروف';
  return { amount, cat: best || 'other', note: note.slice(0,60) };
}

/* ---------- mutations ---------- */
function addTx({amount, cat:cid, note, acc, at}){
  amount = Number(amount)||0;
  if(amount <= 0) return null;
  const accId = acc || (S.accounts[0] && S.accounts[0].id);
  const tx = { id:uid(), amount, cat:cid||'other', note:(note||'').trim()||'مصروف', acc:accId, at:at||new Date().toISOString() };
  S.tx.push(tx);
  const a = account(accId); if(a) a.balance = Math.round((a.balance - amount)*100)/100;
  saveState();
  return tx;
}
function deleteTx(id){
  const i = S.tx.findIndex(t=>t.id===id); if(i<0) return false;
  const t = S.tx[i];
  const a = account(t.acc); if(a) a.balance = Math.round((a.balance + t.amount)*100)/100;
  S.tx.splice(i,1); saveState(); return true;
}
function setAccountBalance(id, value){
  const a = account(id); if(!a) return false;
  a.balance = Math.round((Number(value)||0)*100)/100; saveState(); return true;
}
function closeDay(remaining){
  const cash = S.accounts.find(a=>a.type==='cash') || S.accounts[0];
  const rec = { id:uid(), at:new Date().toISOString(), remaining:Number(remaining)||0, expected:cash.balance, acc:cash.id };
  rec.diff = Math.round((rec.remaining - rec.expected)*100)/100;
  S.closes.push(rec);
  if(rec.diff !== 0){ cash.balance = rec.remaining; }
  saveState(); return rec;
}

/* ---------- images (IndexedDB) ---------- */
function openDB(){
  return new Promise((res,rej)=>{
    const r = indexedDB.open(DB_NAME,1);
    r.onupgradeneeded = () => { if(!r.result.objectStoreNames.contains('img')) r.result.createObjectStore('img'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function putImage(id, dataUrl){
  try{ const db = await openDB(); return new Promise((res,rej)=>{
    const t = db.transaction('img','readwrite'); t.objectStore('img').put(dataUrl,id);
    t.oncomplete=()=>res(true); t.onerror=()=>rej(t.error);
  }); }catch(e){ return false; }
}
async function getImage(id){
  try{ const db = await openDB(); return await new Promise((res,rej)=>{
    const t = db.transaction('img','readonly'); const q = t.objectStore('img').get(id);
    q.onsuccess=()=>res(q.result||null); q.onerror=()=>rej(q.error);
  }); }catch(e){ return null; }
}
async function shrinkImage(file, maxSide){
  const dataUrl = await new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(fr.result); fr.onerror=rej; fr.readAsDataURL(file); });
  try{
    const img = await new Promise((res,rej)=>{ const i=new Image(); i.onload=()=>res(i); i.onerror=rej; i.src=dataUrl; });
    const scale = Math.min(1, (maxSide||1100)/Math.max(img.width,img.height));
    const c = document.createElement('canvas'); c.width=Math.round(img.width*scale); c.height=Math.round(img.height*scale);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg', .82);
  }catch(e){ return dataUrl; }
}
/* مفتاح صورة الفاتورة: الجديد في imgId، والقديم كان بيتحفظ في img من غير امتداد */
function receiptImgKey(r){
  if(!r) return null;
  if(r.imgId) return r.imgId;
  /* الشكل القديم كان بيحفظ مفتاح uid في img — المفتاح حروف وأرقام إنجليزي بس */
  if(r.img && /^x[0-9a-z]+$/.test(r.img)) return r.img;
  return null;
}
async function addReceipt({store, amount, cid, at, imgId}){
  const r = { id:uid(), store:(store||'').trim()||'فاتورة', amount:Number(amount)||0, cat:cid||'other', at:at||new Date().toISOString(), imgId:imgId||null, img:null };
  S.receipts.push(r); saveState(); return r;
}

/* ---------- voice ---------- */
let recog = null, listening = false;
function voiceSupported(){ return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function startVoice({onText, onEnd, onError}){
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SR){ onError && onError('متصفحك مش بيدعم الكلام — استخدم خانة الكتابة.'); return false; }
  try{
    recog = new SR(); recog.lang = 'ar-EG'; recog.interimResults = true; recog.continuous = false; recog.maxAlternatives = 1;
    let finalText = '';
    recog.onresult = e => {
      let interim = '';
      for(let i=e.resultIndex;i<e.results.length;i++){
        const t = e.results[i][0].transcript;
        if(e.results[i].isFinal) finalText += t; else interim += t;
      }
      onText && onText(finalText, interim);
    };
    recog.onerror = ev => { listening=false; onError && onError(ev.error==='not-allowed' ? 'لازم تسمح للميكروفون من المتصفح.' : 'مش سامع كويس — جرّب تاني.'); };
    recog.onend = () => { listening=false; onEnd && onEnd(finalText); };
    recog.start(); listening = true; return true;
  }catch(e){ listening=false; onError && onError('مش قادر أشغّل المايك.'); return false; }
}
function stopVoice(){ try{ recog && recog.stop(); }catch(e){} listening=false; }

/* ---------- OCR (اختياري، بيتحمّل عند الحاجة) ---------- */
async function ocrImage(dataUrl, onProgress){
  try{
    if(!window.Tesseract){
      await new Promise((res,rej)=>{ const s=document.createElement('script');
        s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
        s.onload=res; s.onerror=rej; document.head.appendChild(s); });
    }
    const { data } = await window.Tesseract.recognize(dataUrl, 'ara', { logger:m=>{ if(onProgress && m.status==='recognizing text') onProgress(m.progress); } });
    return data && data.text ? data.text : '';
  }catch(e){ return ''; }
}
function amountFromOcr(text){
  const t = arabicDigits(text||'').replace(/[،,]/g,'');
  const lines = t.split('\n');
  const key = /(الإجمالي|الاجمالي|اجمالي|إجمالي|توتال|total|المجموع|مجموع)/i;
  for(const ln of lines){ if(key.test(ln)){ const m = ln.match(/(\d+(?:[.,]\d{1,2})?)/g); if(m){ const v = parseFloat(m[m.length-1].replace(',','.')); if(v>0) return v; } } }
  const all = (t.match(/\d+(?:[.,]\d{1,2})?/g)||[]).map(x=>parseFloat(x.replace(',','.'))).filter(v=>v>0 && v<100000);
  return all.length ? Math.max(...all) : 0;
}

/* ---------- backup ---------- */
/* النسخة الاحتياطية: كل البيانات + صور الفواتير نفسها (مش أسماء بس) */
async function exportBackup(){
  const images = {};
  for(const r of S.receipts){
    const key = receiptImgKey(r);
    if(!key || images[key]) continue;
    const d = await getImage(key);
    if(d) images[key] = d;
  }
  const payload = {app:'masareef', version:2, exportedAt:new Date().toISOString(), state:S, images};
  const blob = new Blob([JSON.stringify(payload)], {type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = `masareef-backup-${todayKey()}.json`; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 4000);
  return { tx:S.tx.length, receipts:S.receipts.length, images:Object.keys(images).length };
}
async function importBackup(file){
  const text = await file.text();
  const o = JSON.parse(text);
  const st = o && (o.state || o);
  if(!st || !Array.isArray(st.accounts) || !Array.isArray(st.tx)) throw new Error('ملف غير صالح');
  S = normalize(Object.assign(emptyState(), st)); saveState();
  const images = (o && o.images) || {};
  let restored = 0;
  for(const k of Object.keys(images)){
    if(await putImage(k, images[k])) restored++;
  }
  return { tx:S.tx.length, receipts:S.receipts.length, images:restored };
}

/* ---------- demo data (للعرض فقط) ---------- */
function demoState(){
  const now = new Date();
  const mk = (day,h,m)=>{ const d=new Date(now); d.setDate(day); d.setHours(h,m,0,0); return d.toISOString(); };
  const rows = [
    [1,12,0,420,'bills','فاتورة الكهربا','insta'],[2,9,20,60,'transport','ميكروباص','cash'],
    [2,14,0,85,'food','غدا كشري','cash'],[3,18,30,240,'grocery','بقالة الشهر','cash'],
    [4,11,10,45,'transport','تاكسي','cash'],[5,20,0,130,'food','عشا برا','cash'],
    [6,10,0,350,'bills','شحن رصيد وإنترنت','vf'],[7,16,40,75,'food','قهوة وساندوتش','cash'],
    [8,13,15,200,'health','صيدلية','cash'],[9,9,0,55,'transport','ميكروباص','cash'],
    [10,19,20,160,'fun','سينما','vf'],[11,12,30,95,'food','غدا','cash'],
    [12,15,0,280,'grocery','خضار ولحمة','cash'],[13,10,20,40,'transport','مترو','cash'],
    [14,21,0,110,'food','عشا','cash'],[15,11,0,520,'bills','قسط الشهر','insta'],
    [16,17,30,65,'food','كافيه','cash'],[17,14,0,150,'health','دوا برد','cash'],
    [18,9,30,50,'transport','ميكروباص','cash'],[19,20,15,175,'food','عشا برا','vf'],
    [20,12,0,220,'grocery','بقالة','cash'],[21,16,0,90,'fun','لعبة','vf'],
    [22,10,45,60,'transport','تاكسي','cash'],[23,13,0,140,'food','غدا','cash'],
    [24,8,10,300,'transport','بنزين — موبيل','cash'],[24,11,0,120,'bills','أنبوبة غاز','cash'],
    [24,19,0,145,'health','صيدلية العزبي','cash'],[25,9,10,55,'transport','ميكروباص المنشية','cash'],
    [25,12,40,180,'grocery','خضار وفاكهة','cash'],[25,14,20,65,'food','غدا كشري','cash'],
    [25,17,5,35,'food','قهوة','vf'],[25,21,30,50,'transport','تاكسي','cash']
  ];
  const st = emptyState();
  st.accounts[0].balance = 1240; st.accounts[1].balance = 860; st.accounts[2].balance = 3200;
  st.settings = { monthBudget: 5000, dayLimit: 250, jokes: true };
  st.jokes = { monthKey: monthKeyNow(), shown: [], dayShown: '', jokeDay: '' };
  st.tx = rows.map((r,i)=>({id:'d'+i, amount:r[3], cat:r[4], note:r[5], acc:r[6], at:mk(r[0],r[1],r[2])}));
  st.receipts = [
    {id:'dr1', store:'سوبر ماركت النور', amount:180, cat:'grocery', at:mk(25,18,42), img:'receipt-grocery.png'},
    {id:'dr2', store:'صيدلية العزبي', amount:145, cat:'health', at:mk(24,19,0), img:'receipt-pharmacy.png'},
    {id:'dr3', store:'موبيل — محطة سوهاج', amount:300, cat:'transport', at:mk(24,8,10), img:'receipt-fuel.png'}
  ];
  return st;
}
