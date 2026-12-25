/* مصاريفي — التشغيل والتفاعل */
'use strict';

const params = new URLSearchParams(location.search);
const DEMO = params.get('demo') === '1';
const SELFTEST = params.get('selftest') === '1';

S = DEMO ? demoState() : loadState();
/* وضع العرض للعرض بس: ما يكتبش في التخزين اللي فيه البيانات الحقيقية */
if(DEMO){
  saveState = () => {};
  putImage = async () => true;
}
if(DEMO && params.get('over') === '1') S.settings.monthBudget = 4000;
if(DEMO && params.get('jokesoff') === '1') S.settings.jokes = false;
if(DEMO && params.get('dayonly') === '1'){ S.settings.monthBudget = 20000; S.settings.dayLimit = 250; }

let current = params.get('s') || 'home';
let reportRange = 'month';
const appEl = document.getElementById('app');
const tabsEl = document.getElementById('tabs');

/* صور الفواتير محفوظة في IndexedDB — بتتحمّل بعد الرسم */
function hydrateImages(){
  document.querySelectorAll('[data-img]').forEach(async el => {
    const key = el.getAttribute('data-img');
    if(!key) return;
    const src = await getImage(key);
    if(src && el.isConnected){ el.style.backgroundImage = `url(${src})`; el.innerHTML = ''; }
  });
}
function renderTabs(cur){
  const active = ['home','reports','accounts','invoices'].includes(cur) ? cur : '';
  tabsEl.innerHTML = `<div class="tabs-in">${TABS.map(t=>
    `<button class="tab ${t.id===active?'on':''}" data-go="${t.id}">${I[t.ic]}${t.label}</button>`).join('')}</div>`;
}
function go(screen){
  current = screen;
  const q = new URLSearchParams(location.search); q.set('s', screen);
  history.replaceState(null,'','?'+q.toString());
  render();
}
function render(){
  appEl.innerHTML = (V[current] || V.home)();
  renderTabs(current);
  window.scrollTo(0,0);
  if(current === 'add') bindAdd();
  if(current === 'receipt') bindReceipt();
  if(current === 'close') bindClose();
  if(current === 'settings') bindSettings();
  hydrateImages();
  const jx = document.getElementById('jokeClose');
  if(jx) jx.addEventListener('click', () => { const c = document.getElementById('jokeCard'); if(c) c.remove(); });
}

/* ---------------- modal ---------------- */
function modal(html){
  const el = document.createElement('div');
  el.className = 'modal-back';
  el.innerHTML = `<div class="modal">${html}</div>`;
  el.addEventListener('click', e => { if(e.target === el) el.remove(); });
  document.body.appendChild(el);
  return el;
}

/* ---------------- شاشة الإضافة ---------------- */
function bindAdd(focusVoice){
  const txt = document.getElementById('entryText');
  const amt = document.getElementById('entryAmount');
  const acc = document.getElementById('entryAcc');
  const sug = document.getElementById('entrySuggest');
  let selectedCat = null;

  const paintSuggest = () => {
    const a = parseFloat(arabicDigits(amt.value).replace(',','.')) || 0;
    const c = selectedCat ? cat(selectedCat) : null;
    if(a > 0){
      sug.style.display = 'flex';
      sug.innerHTML = `${I.check}<div>هسجّل <b>${money(a)} ج.م</b>${c?` · <b>${c.name}</b>`:''} — عدّل لو فيه حاجة غلط.</div>`;
    } else sug.style.display = 'none';
  };
  const applyParse = (text) => {
    const p = parseEntry(text);
    if(p.amount) amt.value = p.amount;
    selectedCat = p.cat;
    document.querySelectorAll('#entryChips .chip').forEach(x=>x.classList.toggle('on', x.getAttribute('data-cat')===p.cat));
    paintSuggest();
  };

  txt.addEventListener('input', () => applyParse(txt.value));
  amt.addEventListener('input', paintSuggest);
  document.querySelectorAll('#entryChips .chip').forEach(ch => ch.addEventListener('click', () => {
    document.querySelectorAll('#entryChips .chip').forEach(x=>x.classList.remove('on'));
    ch.classList.add('on'); selectedCat = ch.getAttribute('data-cat'); paintSuggest();
  }));

  document.getElementById('micBtn').addEventListener('click', () => {
    const hint = document.getElementById('micHint');
    if(listening){ stopVoice(); hint.textContent = 'تمام، وقفت.'; return; }
    if(!voiceSupported()){ hint.textContent = 'المتصفح ده مش بيدعم الكلام — اكتب في الخانة.'; txt.focus(); return; }
    hint.textContent = 'بسمعك… اتكلم عادي';
    startVoice({
      onText: (finalT, interim) => { const t = finalT || interim; txt.value = t; applyParse(t); hint.textContent = interim ? 'بسمعك…' : 'سجّل كلامك'; },
      onEnd: () => { document.getElementById('micBtn').classList.remove('rec'); hint.textContent = 'دوس واتكلم تاني لو محتاج تعدّل'; },
      onError: m => { hint.textContent = m; document.getElementById('micBtn').classList.remove('rec'); }
    });
    document.getElementById('micBtn').classList.add('rec');
  });

  document.getElementById('saveTx').addEventListener('click', () => {
    const a = parseFloat(arabicDigits(amt.value).replace(',','.')) || 0;
    if(!(a > 0)){ amt.focus(); amt.classList.add('bad'); setTimeout(()=>amt.classList.remove('bad'),900); return; }
    const p = parseEntry(txt.value || '');
    addTx({ amount:a, cat:selectedCat || p.cat, note: p.note, acc: acc.value });
    go('home');
  });

  if(focusVoice){ txt.value=''; setTimeout(()=>{ const m=document.getElementById('micBtn'); m && m.focus(); }, 60); }
}

/* ---------------- الإعدادات ---------------- */
function bindSettings(){
  const budgetIn = document.getElementById('setBudget');
  const limitIn  = document.getElementById('setLimit');
  const sw       = document.getElementById('setJokes');
  sw.addEventListener('click', () => {
    S.settings.jokes = !S.settings.jokes;
    sw.classList.toggle('on', S.settings.jokes);
    sw.setAttribute('aria-checked', String(S.settings.jokes));
    saveState();
  });
  /* الفاصلة الألفية زي باقي التطبيق: بتظهر عند الخروج من الخانة */
  const reformat = el => el.addEventListener('blur', () => {
    const n = parseFloat(arabicDigits(el.value || '').replace(/[,\s]/g,''));
    el.value = isFinite(n) && n > 0 ? money(n) : '';
  });
  reformat(budgetIn); reformat(limitIn);
  /* النسخة الاحتياطية */
  const st = document.getElementById('backupStatus');
  const outBtn = document.getElementById('backupOut');
  const inBtn = document.getElementById('backupIn');
  const fileIn = document.getElementById('backupFile');
  if(outBtn) outBtn.addEventListener('click', async () => {
    st.textContent = 'بجهّز الملف…';
    try{
      const r = await exportBackup();
      st.textContent = `تم: ${r.tx} حركة و${r.receipts} فاتورة (${r.images} صورة). الملف نزل في التنزيلات.`;
    }catch(e){ st.textContent = 'حصلت مشكلة وأنا بجهّز الملف. جرّب تاني.'; }
  });
  if(inBtn) inBtn.addEventListener('click', () => fileIn.click());
  if(fileIn) fileIn.addEventListener('change', async () => {
    const f = fileIn.files && fileIn.files[0];
    if(!f) return;
    st.textContent = 'برجّع البيانات…';
    try{
      const r = await importBackup(f);
      go('home');
    }catch(e){ st.textContent = 'الملف مش مقروء أو مش نسخة من التطبيق.'; }
  });

  document.getElementById('saveSettings').addEventListener('click', () => {
    const num = v => { const n = parseFloat(arabicDigits(v || '').replace(/[,\s]/g,'')); return isFinite(n) && n > 0 ? n : null; };
    const before = Number(S.settings.monthBudget) || 0;
    S.settings.monthBudget = num(budgetIn.value);
    S.settings.dayLimit    = num(limitIn.value);
    /* لو الميزانية اتغيرت، المستويات تبدأ من أول وجديد */
    if((Number(S.settings.monthBudget) || 0) !== before) S.jokes.shown = [];
    saveState();
    go('home');
  });
}

/* ---------------- شاشة الفاتورة ---------------- */
function bindReceipt(){
  const file = document.getElementById('receiptFile');
  const prev = document.getElementById('receiptPrev');
  const imgBox = document.getElementById('receiptImg');
  const storeIn = document.getElementById('receiptStoreInput');
  const amtIn = document.getElementById('receiptAmount');
  const status = document.getElementById('receiptStatus');
  let imgId = null, dataUrl = null, selectedCat = 'grocery';

  document.querySelectorAll('#receiptChips .chip').forEach(ch => ch.addEventListener('click', () => {
    document.querySelectorAll('#receiptChips .chip').forEach(x=>x.classList.remove('on'));
    ch.classList.add('on'); selectedCat = ch.getAttribute('data-rcat');
  }));

  file.addEventListener('change', async () => {
    const f = file.files && file.files[0]; if(!f) return;
    status.style.display='block'; status.textContent = 'بجهّز الصورة…';
    dataUrl = await shrinkImage(f, 1100);
    imgId = uid();
    await putImage(imgId, dataUrl);
    prev.style.display = 'block';
    const dz = document.getElementById('dropZone'); if(dz) dz.style.display = 'none';
    imgBox.style.backgroundImage = `url(${dataUrl})`;
    document.getElementById('receiptWhen').textContent = new Date().toLocaleDateString('ar-EG',{day:'numeric',month:'long'}) + ' · ' + timeOf(new Date().toISOString());
    status.textContent = 'بقرا الفاتورة… (ممكن تاخد ثانية)';
    const text = await ocrImage(dataUrl);
    const guess = amountFromOcr(text);
    if(guess){ amtIn.value = guess; }
    const firstLine = (text||'').split('\n').map(s=>s.trim()).filter(Boolean)[0] || '';
    if(firstLine && !storeIn.value) storeIn.value = firstLine.slice(0,40);
    document.getElementById('receiptStore').textContent = storeIn.value || 'فاتورة';
    status.innerHTML = guess
      ? `${I.check}<div>قرأت من الصورة: <b>الإجمالي ${money(guess)} ج.م</b> — راجع الرقم قبل الحفظ.</div>`
      : `مقدرتش أقرا الأرقام من الصورة — اكتب الإجمالي بإيدك والصورة هتتحفظ زي ما هي.`;
  });

  document.getElementById('saveReceipt').addEventListener('click', async () => {
    const a = parseFloat(arabicDigits(amtIn.value).replace(',','.')) || 0;
    if(!(a > 0)){ amtIn.focus(); amtIn.classList.add('bad'); setTimeout(()=>amtIn.classList.remove('bad'),900); return; }
    const store = storeIn.value.trim() || 'فاتورة';
    await addReceipt({ store, amount:a, cid:selectedCat, imgId });
    addTx({ amount:a, cat:selectedCat, note:store, acc:(S.accounts[0]||{}).id });
    go('home');
  });
}

/* ---------------- قفل اليوم ---------------- */
function bindClose(){
  const input = document.getElementById('closeAmount');
  const said = document.getElementById('closeSaid');
  const diffEl = document.getElementById('closeDiff');
  const cash = S.accounts.find(a=>a.type==='cash') || S.accounts[0];
  const expected = cash.balance;

  const update = () => {
    const v = parseFloat(arabicDigits(input.value).replace(/,/g,'')) || 0;
    said.textContent = money(v) + ' ج.م';
    const d = Math.round((v - expected)*100)/100;
    if(d === 0){ diffEl.className='ok'; diffEl.textContent='مظبوط'; }
    else { diffEl.className='bad'; diffEl.textContent = (d>0?'زيادة ':'ناقص ') + money(Math.abs(d)) + ' ج.م'; }
  };
  input.addEventListener('input', () => {
    const caretEnd = input.selectionStart === input.value.length;
    const digits = arabicDigits(input.value).replace(/[^\d.]/g,'');
    const num = parseFloat(digits) || 0;
    input.value = digits === '' ? '' : money(num);
    if(caretEnd) input.setSelectionRange(input.value.length, input.value.length);
    update();
  });
  input.addEventListener('blur', () => { const v = parseFloat(arabicDigits(input.value).replace(/,/g,''))||0; input.value = money(v); update(); });
  update();

  document.getElementById('saveClose').addEventListener('click', () => {
    const v = parseFloat(arabicDigits(input.value).replace(/,/g,'')) || 0;
    closeDay(v); go('home');
  });
}

/* ---------------- التنقل والأحداث العامة ---------------- */
document.addEventListener('click', e => {
  const rg = e.target.closest('[data-range]');
  if(rg){ reportRange = rg.getAttribute('data-range'); render(); return; }
  const nav = e.target.closest('[data-go]');
  if(nav){ e.preventDefault(); const target = nav.getAttribute('data-go'); go(target); if(nav.getAttribute('data-voice')) setTimeout(()=>{ const m=document.getElementById('micBtn'); m && m.click(); }, 220); return; }

  const tx = e.target.closest('[data-tx]');
  if(tx){ const id = tx.getAttribute('data-tx'); const t = S.tx.find(x=>x.id===id); if(!t) return;
    const c = cat(t.cat);
    const m = modal(`<h3>${t.note}</h3>
      <p style="color:var(--muted);font-size:12.5px;margin:0 0 14px">${c.name} · ${dayName(t.at)} ${timeOf(t.at)} · ${account(t.acc).name}</p>
      <p style="font-size:26px;font-weight:700;margin:0 0 18px" class="num">${money(t.amount)} <span class="egp">ج.م</span></p>
      <button class="btn ghost" id="delTx" style="color:#c2410c;border-color:#f2d6c8">${I.trash} امسح المصروف</button>
      <button class="btn" id="closeModal" style="margin-top:8px">تمام</button>`);
    m.querySelector('#closeModal').onclick = () => m.remove();
    m.querySelector('#delTx').onclick = () => { deleteTx(id); m.remove(); render(); };
    return;
  }

  const rc = e.target.closest('[data-receipt]');
  if(rc){ const id = rc.getAttribute('data-receipt'); const r = S.receipts.find(x=>x.id===id); if(!r) return;
    modal(`<h3>${r.store}</h3>
      <p style="color:var(--muted);font-size:12.5px;margin:0 0 12px">${cat(r.cat).name} · ${dayName(r.at)} ${timeOf(r.at)} · ${money(r.amount)} ج.م</p>
      <div id="rcImg" style="height:320px;border-radius:14px;background:#eef2f5 center/contain no-repeat;margin-bottom:12px"></div>
      <button class="btn" id="closeModal">تمام</button>`).querySelector('#closeModal').onclick = function(){ this.closest('.modal-back').remove(); };
    (async () => {
      const box = document.querySelector('#rcImg'); if(!box) return;
      const key = receiptImgKey(r);
      const src = key ? await getImage(key) : (r.img || null);
      if(src && box) box.style.backgroundImage = `url(${src})`;
      else if(box) box.innerHTML = '<p style="text-align:center;padding:120px 10px;color:#8a97a4;font-size:12px">مفيش صورة محفوظة للفاتورة دي</p>';
    })();
    return;
  }

  const acc = e.target.closest('[data-acc]');
  if(acc){ const id = acc.getAttribute('data-acc'); const a = account(id);
    const m = modal(`<h3>${a.name}</h3><p style="color:var(--muted);font-size:12.5px;margin:0 0 14px">عدّل الرصيد الحالي</p>
      <input class="input big-input" id="accVal" inputmode="decimal" value="${money(a.balance)}">
      <button class="btn" id="saveAcc" style="margin-top:14px">احفظ</button>`);
    const inp = m.querySelector('#accVal'); inp.focus(); inp.select();
    m.querySelector('#saveAcc').onclick = () => { setAccountBalance(id, parseFloat(arabicDigits(inp.value).replace(/,/g,''))||0); m.remove(); render(); };
    return;
  }

  if(e.target.closest('#addAccount')){
    e.preventDefault();
    const m = modal(`<h3>حساب جديد</h3>
      <div class="field"><label>اسم الحساب</label><input class="input" id="newAccName" placeholder="محفظة، بنك، كاش…"></div>
      <div class="field"><label>الرصيد الحالي</label><input class="input" id="newAccVal" inputmode="decimal" placeholder="0"></div>
      <button class="btn" id="saveNewAcc">أضف الحساب</button>`);
    m.querySelector('#saveNewAcc').onclick = () => {
      const name = m.querySelector('#newAccName').value.trim();
      if(!name) return;
      const bal = parseFloat(arabicDigits(m.querySelector('#newAccVal').value).replace(/,/g,''))||0;
      S.accounts.push({id:uid(), name, type:'wallet', sub:'محفظة إلكترونية', balance:bal, color:'#0e7490'});
      saveState(); m.remove(); render();
    };
  }
});

document.addEventListener('keydown', e => { if(e.key === 'Escape'){ document.querySelectorAll('.modal-back').forEach(x=>x.remove()); } });

/* ---------------- التشغيل ---------------- */
render();

if('serviceWorker' in navigator && location.protocol.startsWith('http')){
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(()=>{}));
}

/* ---------------- فحص ذاتي ---------------- */
if(SELFTEST){
  const out = [];
  const ok = (name, cond, extra) => out.push(`${cond?'PASS':'FAIL'} — ${name}${extra!==undefined?' ['+extra+']':''}`);
  try{
    const p1 = parseEntry('صرفت ٥٥ مواصلات ميكروباص');
    ok('فهم «صرفت ٥٥ مواصلات»', p1.amount===55 && p1.cat==='transport', JSON.stringify(p1));
    const p2 = parseEntry('٢٠٠ أكل');
    ok('فهم «٢٠٠ أكل»', p2.amount===200 && p2.cat==='food', JSON.stringify(p2));
    const p3 = parseEntry('قهوة ٣٥');
    ok('فهم «قهوة ٣٥»', p3.amount===35 && p3.cat==='food');
    const p4 = parseEntry('خمسين مواصلات');
    ok('فهم رقم بالحروف', p4.amount===50 && p4.cat==='transport', JSON.stringify(p4));

    const before = S.accounts.find(a=>a.id==='cash').balance;
    const t = addTx({amount:100, cat:'food', note:'تجربة', acc:'cash'});
    ok('إضافة مصروف بتخصم من الرصيد', S.accounts.find(a=>a.id==='cash').balance === before-100, S.accounts.find(a=>a.id==='cash').balance);
    deleteTx(t.id);
    ok('مسح المصروف بيرجّع الرصيد', S.accounts.find(a=>a.id==='cash').balance === before);

    const pcts = pctList([1410,975,920,715,495,250]);
    ok('النسب بتجمع 100', pcts.reduce((a,b)=>a+b,0)===100, pcts.join('+'));

    const r = closeDay(S.accounts.find(a=>a.id==='cash').balance);
    ok('قفل اليوم بيسجل الفرق صح', r.diff === 0, JSON.stringify(r));

    ok('مستويات التعليق صح', [49,50,74,75,89,90,99,100,101].map(jokeLevel).join(',') === '0,50,50,75,75,90,90,100,101');
    const bst = budgetState();
    ok('الميزانية بتتحسب صح', bst.budget===5000 && Math.round(bst.pct)===95, Math.round(bst.pct)+'%');
    S.jokes = { monthKey: monthKeyNow(), shown: [], dayShown: '' };
    const j1 = takePendingJoke();
    ok('التعليق بيطلع عند أول مستوى', !!j1 && j1.level===90, j1 && j1.level);
    ok('التعليق مش بيتكرر', takePendingJoke()===null);
    const d1 = takeDayLine();
    ok('تعليق اليوم بيطلع مرة واحدة', !!d1 && takeDayLine()===null);
    const keepB = S.settings.monthBudget, keepL = S.settings.dayLimit;
    S.settings.monthBudget = null; S.settings.dayLimit = null;
    ok('من غير ميزانية مفيش تعليقات', takePendingJoke()===null && takeDayLine()===null);
    S.settings.monthBudget = keepB; S.settings.dayLimit = keepL;
    S.settings.jokes = false; S.jokes.shown = [];
    ok('المفتاح بيقفل التعليقات', takePendingJoke()===null);
    S.settings.jokes = true; S.jokes = { monthKey: monthKeyNow(), shown: [], dayShown: '' };

    const getT = h => (h.match(/إجمالي الشهر<\/text>\s*<text[^>]*>([^<]+)</)||[])[1];
    reportRange='month'; const mHtml = V.reports();
    reportRange='today'; const tHtml = V.reports();
    reportRange='month';
    ok('فلتر الفترة بيغيّر الأرقام', getT(mHtml) !== getT(tHtml), getT(mHtml)+' vs '+String(getT(tHtml)));

    ['home','add','receipt','invoices','accounts','reports','close','settings'].forEach(v=>{
      let threw = null;
      try{ document.getElementById('app').innerHTML = V[v](); }catch(e){ threw = e.message; }
      ok('شاشة '+v+' بتترسم', !threw, threw||'');
    });
  }catch(e){ out.push('FAIL — استثناء: '+e.message); }
  const pre = document.createElement('pre');
  pre.id = 'selftest'; pre.style.cssText = 'position:fixed;inset:0;background:#fff;color:#000;z-index:9999;font-size:11px;padding:8px;white-space:pre-wrap;overflow:auto';
  pre.textContent = out.join('\n');
  document.body.appendChild(pre);
}
