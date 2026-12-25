/* مصاريفي — الشاشات */
'use strict';

const I = {
  mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5"/></svg>',
  cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5A2 2 0 0 1 5 6.5h1.6l1.2-2h8.4l1.2 2H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.4"/></svg>',
  pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L20 8l-4-4L4 16z"/><path d="M14 6l4 4"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11l8-7 8 7v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M9.5 21v-6h5v6"/></svg>',
  chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/></svg>',
  wallet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18"/><circle cx="16.5" cy="14.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
  doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h4"/></svg>',
  food:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 3v8a3 3 0 0 0 6 0V3M9 11v10"/><path d="M17 3c-1.5 1.5-2 3.5-2 5.5S16 12 17 12v9"/></svg>',
  car:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 16v-3l2-5h12l2 5v3"/><rect x="3" y="16" width="18" height="3" rx="1.5"/><circle cx="7.5" cy="19.5" r="1.3"/><circle cx="16.5" cy="19.5" r="1.3"/></svg>',
  bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  bolt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg>',
  med:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 6v12M6 12h12"/><circle cx="12" cy="12" r="9"/></svg>',
  play:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M11 9.5l4 2.5-4 2.5z"/></svg>',
  dots:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4 10-10"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'
};

const TABS = [
  {id:'home', label:'الرئيسية', ic:'home'},
  {id:'reports', label:'التقارير', ic:'chart'},
  {id:'accounts', label:'الحسابات', ic:'wallet'},
  {id:'invoices', label:'الفواتير', ic:'doc'}
];

const SUB = {cash:'كاش', wallet:'محفظة إلكترونية', bank:'تحويلات فورية'};

/* نسب صحيحة تجمع 100 بالضبط (أكبر باقي) */
function pctList(values){
  const total = values.reduce((a,b)=>a+b,0) || 1;
  const raw = values.map(v => v/total*100);
  const base = raw.map(Math.floor);
  let rest = 100 - base.reduce((a,b)=>a+b,0);
  const order = raw.map((v,i)=>({i, frac:v-Math.floor(v)})).sort((a,b)=>b.frac-a.frac);
  for(let k=0;k<rest;k++) base[order[k % order.length].i]++;
  return base;
}

const V = {};

/* ---------------- الرئيسية ---------------- */
V.home = () => {
  const today = todayTx();
  const spent = sum(today);
  const joke = takePendingJoke();
  const dayLine = takeDayLine();
  const cash = S.accounts.find(a=>a.type==='cash') || S.accounts[0];
  const list = [...S.tx].sort((a,b)=>b.at.localeCompare(a.at)).slice(0,5);
  return `
  <div class="top">
    <div>
      <p class="hello">${greeting()}</p>
      <h1 class="title">${spent>0 ? `${S.name}، صرفت النهاردة ${money(spent)} ج.م` : `أهلاً يا ${S.name}`}</h1>
    </div>
    <button class="avatar" data-go="settings" aria-label="الإعدادات">م</button>
  </div>
  <div class="screen">
    <div class="hero">
      <p class="lbl">فاضل في المحفظة</p>
      <p class="big">${money(cash.balance)}<span class="egp">ج.م</span></p>
      <div class="hero-row">
        <div class="pill"><p class="k">صرفت النهاردة</p><p class="v">${money(spent)}</p></div>
        <div class="pill"><p class="k">عمليات النهاردة</p><p class="v">${today.length}</p></div>
      </div>
    </div>
    ${joke ? `<div class="joke" id="jokeCard">
      <span class="ji">${I.bolt}</span>
      <div><p class="jt">${joke.text}</p><p class="js">صرفت ${joke.pct}% من ميزانية الشهر</p></div>
      <button class="jx" id="jokeClose" aria-label="تمام">×</button>
    </div>` : ''}
    ${dayLine ? `<div class="joke sm" id="dayLine">
      <span class="ji">${I.bolt}</span>
      <p class="jt">${dayLine.text}</p>
    </div>` : ''}
    <div class="quick">
      <button class="qa main" data-go="add" data-voice="1"><span class="ic">${I.mic}</span>قول مصروفك</button>
      <button class="qa" data-go="receipt"><span class="ic">${I.cam}</span>صوّر فاتورة</button>
      <button class="qa" data-go="add"><span class="ic">${I.pen}</span>اكتب بنفسك</button>
    </div>
    <div class="sh"><h2>آخر الحركات</h2></div>
    <div class="list">
      ${list.length===0 ? `<div class="card" style="text-align:center;padding:24px 18px">
        <p style="margin:0 0 4px;font-weight:700">لسه مفيش مصاريف النهاردة</p>
        <p style="margin:0;font-size:12.5px;color:var(--muted)">دوس على المايك وقول أول مصروف — ثانيتين وخلاص.</p></div>` : ''}
      ${list.map(t=>{ const c = cat(t.cat); return `
      <div class="tx" data-tx="${t.id}">
        <span class="ic" style="background:${c.color}1a;color:${c.color}">${I[c.ic]}</span>
        <div class="m"><p class="n">${t.note || c.name}</p><p class="s">${c.name} · ${dayName(t.at)} ${timeOf(t.at)}</p></div>
        <span class="a num" dir="ltr">−${money(t.amount)}</span>
      </div>`; }).join('')}
    </div>
    <p class="note">كل حاجة متخزنة على موبايلك — مفيش سيرفر ولا حساب.</p>
  </div>`;
};

/* ---------------- إضافة مصروف ---------------- */
V.add = () => `
  <div class="backbar"><button class="back" data-go="home">${I.back}</button><b>مصروف جديد</b></div>
  <div class="screen">
    <div class="mic-wrap">
      <button class="mic" id="micBtn">${I.mic}</button>
      <p class="mic-hint" id="micHint">دوس واتكلم: «صرفت خمسين مواصلات»</p>
    </div>
    <div class="field" style="margin-top:18px">
      <label>أو اكتب هنا</label>
      <input class="input" id="entryText" placeholder="صرفت 50 أكل" autocomplete="off" value="${DEMO?'صرفت 55 مواصلات ميكروباص':''}">
    </div>
    <div class="row2">
      <div class="field"><label>المبلغ</label><input class="input big-input" id="entryAmount" inputmode="decimal" placeholder="0" value="${DEMO?'55':''}"></div>
      <div class="field"><label>من حساب</label>
        <select class="input" id="entryAcc">${S.accounts.map(a=>`<option value="${a.id}">${a.name}</option>`).join('')}</select>
      </div>
    </div>
    <div class="field"><label>النوع</label>
      <div class="chips" id="entryChips">
        ${CATS.map(c=>`<button class="chip ${DEMO&&c.id==='transport'?'on':''}" data-cat="${c.id}">${I[c.ic]}${c.name}</button>`).join('')}
      </div>
    </div>
    <div class="suggest" id="entrySuggest" style="display:${DEMO?'flex':'none'}">${DEMO?`${I.check}<div>هسجّل <b>55 ج.م</b> · <b>مواصلات</b> — عدّل لو فيه حاجة غلط.</div>`:''}</div>
    <button class="btn" style="margin-top:16px" id="saveTx">سجّل المصروف</button>
    <p class="note">مش هتحتاج تفتح التطبيق — ابعتلي رسالة وأنا أسجله.</p>
  </div>`;

/* ---------------- فاتورة ---------------- */
V.receipt = () => `
  <div class="backbar"><button class="back" data-go="home">${I.back}</button><b>فاتورة</b></div>
  <div class="screen">
    <input type="file" id="receiptFile" accept="image/*" capture="environment" style="display:none">
    <label class="drop" id="dropZone" for="receiptFile" style="display:${DEMO?'none':'block'};cursor:pointer">
      <span class="ic">${I.cam}</span>
      <p><b>صوّر الفاتورة</b><br>هقرا التاريخ والمحل والإجمالي لوحدي</p>
      <span class="btn sm ghost" style="margin-top:12px;display:inline-block;padding:9px 18px">افتح الكاميرا</span>
    </label>
    <div class="receipt-prev" id="receiptPrev" style="display:${DEMO?'block':'none'}">
      <div class="img" id="receiptImg" ${DEMO?'style="background-image:url(receipt-grocery.png)"':''}></div>
      <div class="meta"><span id="receiptStore">${DEMO?'سوبر ماركت النور':'—'}</span><span class="num" id="receiptWhen">${DEMO?'25 ديسمبر · 18:42':'—'}</span><label for="receiptFile" style="color:var(--accent-ink);font-weight:700;cursor:pointer">صورة تانية</label></div>
    </div>
    <div class="extract" id="receiptStatus" style="display:${DEMO?'flex':'none'}">${DEMO?`${I.check}<div>قرأت من الصورة: <b>الإجمالي 180 ج.م</b> · <b>بقالة وبيت</b> — راجع الأرقام قبل الحفظ.</div>`:''}</div>
    <div class="row2" style="margin-top:14px">
      <div class="field"><label>الإجمالي</label><input class="input big-input" id="receiptAmount" inputmode="decimal" placeholder="0" value="${DEMO?'180':''}"></div>
      <div class="field"><label>المحل</label><input class="input" id="receiptStoreInput" placeholder="اسم المحل" value="${DEMO?'سوبر ماركت النور':''}"></div>
    </div>
    <div class="field"><label>النوع</label>
      <div class="chips" id="receiptChips">
        ${CATS.map(c=>`<button class="chip ${DEMO && c.id==='grocery'?'on':''}" data-rcat="${c.id}">${I[c.ic]}${c.name}</button>`).join('')}
      </div>
    </div>
    <button class="btn" id="saveReceipt">احفظ المصروف والفاتورة</button>
    <p class="note">الصورة بتتحفظ مع المصروف — ترجع لها في أي وقت من «الفواتير».</p>
  </div>`;

/* ---------------- الإعدادات ---------------- */
V.settings = () => {
  const st = budgetState();
  return `
  <div class="backbar"><button class="back" data-go="home">${I.back}</button><b>الإعدادات</b></div>
  <div class="screen">
    <div class="card">
      <p class="sec-t">الميزانية</p>
      <div class="field"><label>ميزانية الشهر</label><input class="input big-input" id="setBudget" inputmode="decimal" placeholder="مثلاً 5,000" value="${S.settings.monthBudget ? money(S.settings.monthBudget) : ''}"></div>
      <div class="field" style="margin-bottom:6px"><label>الحد اليومي (اختياري)</label><input class="input big-input" id="setLimit" inputmode="decimal" placeholder="مثلاً 200" value="${S.settings.dayLimit ? money(S.settings.dayLimit) : ''}"></div>
      <p class="hint2">سيبه فاضي لو مش عايز حد. لو الاتنين فاضيين مفيش تعليقات خالص.</p>
      ${st.budget ? `<div class="bud-mini"><span>صرفت ${money(st.spent)} من ${money(st.budget)}</span><b>${Math.round(st.pct)}%</b></div>` : ''}
    </div>
    <div class="card" style="margin-top:12px">
      <div class="sw-row">
        <div><p class="sw-t">تعليقات على المصاريف</p><p class="sw-s">كلام خفيف يظهر لما تقرب من الميزانية</p></div>
        <button class="sw ${S.settings.jokes?'on':''}" id="setJokes" role="switch" aria-checked="${!!S.settings.jokes}"><i></i></button>
      </div>
    </div>
    <button class="btn" id="saveSettings" style="margin-top:14px">احفظ</button>
    <p class="note">التعليقات بتظهر مرة واحدة لكل مستوى: نص الميزانية، وتلات أرباع، وتسعين، والمية، وفوق الميزانية.</p>

    <div class="card" style="margin-top:16px">
      <p class="sec-t">النسخة الاحتياطية</p>
      <p class="hint2" style="margin-bottom:12px">بياناتك على جهازك بس. نزّل نسخة كل فترة — الملف بيرجّع كل حاجة زي ما هي، ومعاه صور الفواتير.</p>
      <button class="btn ghost sm" id="backupOut">نزّل نسخة من بياناتي</button>
      <button class="btn ghost sm" id="backupIn" style="margin-top:8px">رجّع نسخة من ملف</button>
      <input type="file" id="backupFile" accept="application/json,.json" hidden>
      <p class="note" id="backupStatus" style="margin-bottom:0"></p>
    </div>
  </div>`;
};

/* ---------------- الفواتير ---------------- */
V.invoices = () => {
  const total = sum(S.receipts);
  const list = [...S.receipts].sort((a,b)=>b.at.localeCompare(a.at));
  return `
  <div class="top"><div><p class="hello">${S.receipts.length} فواتير محفوظة</p><h1 class="title">الفواتير</h1></div><button class="avatar" data-go="settings" aria-label="الإعدادات">م</button></div>
  <div class="screen">
    <div class="total-card"><p class="lbl">إجمالي الفواتير المؤرشفة</p><p class="big">${money(total)} <span class="egp" style="color:#9fb0bd">ج.م</span></p></div>
    <div class="sh"><h2>كل الفواتير</h2><a href="#" data-go="receipt">+ صوّر فاتورة</a></div>
    ${list.length===0 ? `<div class="card" style="text-align:center;padding:24px 18px">
      <p style="margin:0 0 4px;font-weight:700">مفيش فواتير محفوظة</p>
      <p style="margin:0;font-size:12.5px;color:var(--muted)">صوّر أول فاتورة وأنا أقرا الإجمالي وأحفظ الصورة.</p></div>` : ''}
    ${list.map(r=>{ const c=cat(r.cat); const key=receiptImgKey(r); const bg = key ? '' : (r.img ? `url(${r.img})` : ''); return `
      <div class="tx" style="padding:9px" data-receipt="${r.id}">
        <span class="ic" data-img="${key||''}" style="width:48px;height:48px;background:#eef2f5 ${bg} center/cover;color:${c.color};border-radius:10px">${bg?'':I.doc}</span>
        <div class="m"><p class="n">${r.store}</p><p class="s">${c.name} · ${dayName(r.at)} ${timeOf(r.at)}</p></div>
        <span class="a num">${money(r.amount)}</span>
      </div>`; }).join('')}
    ${list.length? '<p class="note">اضغط على أي فاتورة تشوف صورتها الأصلية.</p>' : ''}
  </div>`;
};

/* ---------------- الحسابات ---------------- */
V.accounts = () => {
  const total = sum(S.accounts.map(a=>({amount:a.balance})));
  return `
  <div class="top"><div><p class="hello">كل فلوسك في مكان واحد</p><h1 class="title">الحسابات</h1></div><button class="avatar" data-go="settings" aria-label="الإعدادات">م</button></div>
  <div class="screen">
    <div class="total-card"><p class="lbl">إجمالي اللي معاك</p><p class="big">${money(total)} <span class="egp" style="color:#9fb0bd">ج.م</span></p></div>
    <div class="sh"><h2>الحسابات</h2><a href="#" id="addAccount">+ حساب</a></div>
    ${S.accounts.map(a=>`
      <div class="acc" data-acc="${a.id}">
        <span class="ic" style="background:${a.color}1a;color:${a.color}">${I.wallet}</span>
        <div class="m"><p class="n">${a.name}</p><p class="t">${a.sub || SUB[a.type] || ''}</p></div>
        <span class="b num">${money(a.balance)}</span>
      </div>`).join('')}
    <div class="card" style="margin-top:16px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <div><p style="margin:0;font-weight:700;font-size:14px">قفل اليوم</p><p style="margin:2px 0 0;font-size:12px;color:var(--muted)">آخر اليوم تسألني: فاضل معاك كام كاش؟</p></div>
        <button class="btn sm" style="width:auto;padding:9px 14px" data-go="close">ابدأ</button>
      </div>
    </div>
    <p class="note">دوس على أي حساب تعدّل رصيده.</p>
  </div>`;
};

/* ---------------- التقارير ---------------- */
V.reports = () => {
  const now = new Date();
  const monthName = now.toLocaleDateString('ar-EG-u-nu-latn',{month:'long',year:'numeric'});
  const inRange = t => { const d = new Date(t.at);
    if(reportRange === 'today') return dayKeyOf(t.at) === todayKey();
    if(reportRange === 'week'){ const w = new Date(); w.setDate(w.getDate()-6); w.setHours(0,0,0,0); return d >= w; }
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); };
  const seg = `<div class="seg">
    <button data-range="month" class="${reportRange==='month'?'on':''}">الشهر</button>
    <button data-range="week" class="${reportRange==='week'?'on':''}">الأسبوع</button>
    <button data-range="today" class="${reportRange==='today'?'on':''}">النهاردة</button></div>`;
  const month = S.tx.filter(inRange);
  const total = sum(month);
  if(!total) return `
  <div class="top"><div><p class="hello">${monthName}</p><h1 class="title">التقارير</h1></div><button class="avatar" data-go="settings" aria-label="الإعدادات">م</button></div>
  <div class="screen">${seg}<div class="card" style="text-align:center;padding:30px 18px;margin-top:10px">
    <p style="margin:0 0 4px;font-weight:700">مفيش مصاريف في الفترة دي</p>
    <p style="margin:0;font-size:12.5px;color:var(--muted)">سجّل مصروفين تلاتة وأنا أوريك بتصرف على إيه أكتر.</p></div></div>`;
  const byCat = CATS.map(c=>({c, total: sum(month.filter(t=>t.cat===c.id))})).filter(x=>x.total>0).sort((a,b)=>b.total-a.total);
  const pcts = pctList(byCat.map(x=>x.total));
  const R = 54, C = 2*Math.PI*R;
  let off = 0;
  const donut = byCat.map((x,i)=>{
    const frac = x.total/total;
    const seg = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${x.c.color}" stroke-width="19"
      stroke-dasharray="${(frac*C).toFixed(2)} ${(C-frac*C).toFixed(2)}" stroke-dashoffset="${(-off*C).toFixed(2)}"
      transform="rotate(-90 70 70)"/>`;
    off += frac; return seg;
  }).join('');
  const days = [], vals = [];
  for(let i=4;i>=0;i--){ const d=new Date(); d.setDate(d.getDate()-i); const k=dayKeyOf(d.toISOString());
    days.push(d.getDate()); vals.push(sum(S.tx.filter(t=>dayKeyOf(t.at)===k))); }
  const maxV = Math.max(...vals, 1);
  return `
  <div class="top"><div><p class="hello">${monthName}</p><h1 class="title">التقارير</h1></div><button class="avatar" data-go="settings" aria-label="الإعدادات">م</button></div>
  <div class="screen">
    ${seg}
    <div class="chart-card">
      <div style="display:flex;align-items:center;gap:10px;justify-content:center">
        <svg viewBox="0 0 140 140" width="140" height="140" style="flex:0 0 auto">
          ${donut}
          <text x="70" y="66" text-anchor="middle" font-size="10.5" fill="#8a97a4">إجمالي الشهر</text>
          <text x="70" y="83" text-anchor="middle" font-size="13" font-weight="700" fill="#101820">${money(total)}</text>
        </svg>
        <div class="legend" style="margin-top:0;gap:7px;flex:1;max-width:260px">
          ${byCat.map((x,i)=>`<div class="lg" style="font-size:12.5px"><span class="dot" style="background:${x.c.color}"></span>${x.c.name}<span class="amt num">${money(x.total)}</span><span class="pc num">${pcts[i]}%</span></div>`).join('')}
        </div>
      </div>
    </div>
    <div class="chart-card" style="margin-top:12px">
      <p style="margin:0 0 12px;font-size:13px;font-weight:700">آخر ٥ أيام</p>
      <div class="bars">
        ${days.map((d,i)=>`<div class="b"><i style="height:${Math.max(2, Math.round(vals[i]/maxV*100))}%"></i><span class="${i===4?'today':''}">${d}</span></div>`).join('')}
      </div>
      <div style="height:18px"></div>
    </div>
    <p class="note">الأرقام من مصاريفك المسجلة من أول الشهر لحد النهاردة.</p>
  </div>`;
};

/* ---------------- قفل اليوم ---------------- */
V.close = () => {
  const cash = S.accounts.find(a=>a.type==='cash') || S.accounts[0];
  const cashToday = sum(todayTx().filter(t=>t.acc===cash.id));
  const remaining = cash.balance;
  const opening = remaining + cashToday;
  return `
  <div class="backbar"><button class="back" data-go="accounts">${I.back}</button><b>قفل اليوم</b></div>
  <div class="screen">
    <div class="ask">
      <h3>فاضل معاك كام كاش؟</h3>
      <p>آخر اليوم سؤال واحد بس، وأنا أظبط الفرق</p>
      <input class="input big-input" id="closeAmount" style="margin-top:14px" inputmode="numeric" value="${money(remaining)}">
      <p style="font-size:11.5px;color:var(--muted);margin:8px 0 0">النهاردة صرفت ${money(cashToday)} ج.م كاش من ${money(opening)}</p>
    </div>
    <div class="card" style="margin-top:12px">
      <div class="diff"><span>كان المفروض يفضل</span><span class="num">${money(remaining)} ج.م</span></div>
      <div class="diff"><span>قلت إن فاضل</span><span class="num" id="closeSaid">${money(remaining)} ج.م</span></div>
      <div class="diff"><span>الفرق</span><span id="closeDiff" class="ok">مظبوط</span></div>
    </div>
    <button class="btn" style="margin-top:14px" id="saveClose">اقفل اليوم</button>
    <p class="note">لو الفرق مش مظبوط بسألك عن مصروف نسيته — مش بخليك تحسب.</p>
  </div>`;
};
