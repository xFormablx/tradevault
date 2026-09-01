
/* ============ Daten / State ============ */
const KEY='tradevault_v3_trades',HKEY='tradevault_v3_habits',SKEY='tradevault_v3_settings',PKEY='tradevault_v3_plan',STRATK='tradevault_v3_strats',PAYK='tradevault_v3_payouts';
let trades=[];try{trades=JSON.parse(localStorage.getItem(KEY)||'[]')}catch{trades=[]}
let habits=[];try{habits=JSON.parse(localStorage.getItem(HKEY)||'[]')}catch{habits=[]}
if(!habits.length)habits=[{name:'Stop-Loss gesetzt',log:{}},{name:'Trading-Plan befolgt',log:{}},{name:'Max. Risiko eingehalten',log:{}},{name:'Keine Revenge-Trades',log:{}}];
let settings={risk:1,currency:'EUR',name:'',email:'',lang:'auto',newsKey:''};try{settings=Object.assign(settings,JSON.parse(localStorage.getItem(SKEY)||'{}'))}catch{}
let strategies=[];try{strategies=JSON.parse(localStorage.getItem(STRATK)||'[]')}catch{strategies=[]}
if(!strategies.length)strategies=['Breakout','Reversal','Trend-Follow','News','Scalp'];
let payouts=[];try{payouts=JSON.parse(localStorage.getItem(PAYK)||'[]')}catch{payouts=[]}
const $=id=>document.getElementById(id);
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(pointer:fine)').matches;
const num=n=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:2}).format(n);
const fmt=n=>new Intl.NumberFormat('de-DE',{style:'currency',currency:settings.currency}).format(n);
const LOC=()=>{const l=settings.lang;return l==='en'?'en-US':l==='es'?'es-ES':l==='fr'?'fr-FR':l==='it'?'it-IT':l==='tr'?'tr-TR':l==='pt'?'pt-PT':'de-DE'};
const localDate=d=>new Date(d).toLocaleString(LOC(),{dateStyle:'medium',timeStyle:'short'});
const dayKey=d=>{const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
function saveTrades(){try{localStorage.setItem(KEY,JSON.stringify(trades))}catch{showToast('Speicher fast voll — Bild ggf. nicht gespeichert')}}
const saveHabits=()=>localStorage.setItem(HKEY,JSON.stringify(habits));
const saveSettings=()=>localStorage.setItem(SKEY,JSON.stringify(settings));
const saveStrats=()=>localStorage.setItem(STRATK,JSON.stringify(strategies));
const savePayouts=()=>localStorage.setItem(PAYK,JSON.stringify(payouts));
function escapeHtml(s){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}

/* ============ Plan — verschleiert + Integrität + Anti-Tamper ============ */
function _h(s){let h=5381;for(let i=0;i<s.length;i++)h=(h*33+s.charCodeAt(i))>>>0;return h.toString(36)}
function readPlan(){const raw=localStorage.getItem(PKEY);if(!raw)return'Starter';
try{const d=atob(raw);const p=d.split('~');if(p.length===3&&_h(p[0]+p[1])===p[2])return p[1];}catch{}
return'Starter'}
function writePlan(p){const t=Date.now().toString(36);localStorage.setItem(PKEY,btoa(t+'~'+p+'~'+_h(t+p)))}
let plan=readPlan();
const isPro=()=>plan!=='Starter';

/* ============ Eigene SVG-Symbole ============ */
const ICONS={
forex:'<circle cx="12" cy="12" r="9"/><path d="M8 10h6l-2-2.5M16 14h-6l2 2.5"/>',
krypto:'<circle cx="12" cy="12" r="9"/><path d="M10 8h3.4a1.9 1.9 0 010 3.8H10zm0 3.8h3.9a1.9 1.9 0 010 3.8H10zM10 8v7.6M11.2 6.6V8m1.8-1.4V8m-3.2 8v1.4m1.8-1.4v1.4"/>',
indizes:'<path d="M3 3v18h18"/><path d="M8 17V9m5 8V5m5 12v-6"/>',
metalle:'<path d="M4 16l3-8h4l3 8z"/><path d="M9 8l3 8M14 8l-3 8"/><path d="M3.5 16h15"/>',
rohstoffe:'<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
aktien:'<path d="M4 16l6-7 4 4 6-8"/><path d="M15 5h5v5"/>',
bank:'<path d="M3 9l9-6 9 6"/><path d="M4 9v10M20 9v10M8 12v5M12 12v5M16 12v5"/><path d="M2 19h20"/>',
paypal:'<path d="M7 3h7a4 4 0 010 8H9l-1 5"/><path d="M6 21l3-14"/>',
karte:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
crypto_pay:'<circle cx="12" cy="12" r="9"/><path d="M9.5 8.5h4a2 2 0 010 4h-4zm0 4h4.5a2 2 0 010 4h-4.5zM9.5 8.5v8"/>',
broker:'<path d="M3 3v18h18"/><path d="M8 17v-4m5 4V9m5 8v-7"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
refresh:'<path d="M21 12a9 9 0 11-2.64-6.36M21 3v6h-6"/>',
check:'<path d="M20 6L9 17l-5-5"/>',
warn:'<path d="M12 3l10 18H2z"/><path d="M12 10v5m0 3v.5"/>',
lock:'<rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>'};
function ic(name,size){size=size||13;return '<svg class="ic-svg" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[name]||'')+'</svg>'}
$('today').textContent=new Date().toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long',year:'numeric'});
function openApp(){$('landing').classList.add('off');$('app').classList.add('on');render();window.scrollTo(0,0)}
function showToast(msg){$('toastText').textContent=msg;const t=$('toast');t.classList.remove('show');void t.offsetWidth;t.classList.add('show');clearTimeout(t._tm);t._tm=setTimeout(()=>t.classList.remove('show'),2400)}

/* ============ Pro-Lock (extrem geblurred + selbstheilend) ============ */
const PRO_VIEWS=['strategien','analytics','auszahlungen','news'];
function applyLocks(){const locked=!isPro();
PRO_VIEWS.forEach(v=>{const sec=$(v);if(!sec)return;let veil=sec.querySelector(':scope>.pro-veil');
if(locked&&!veil){veil=document.createElement('div');veil.className='pro-veil';
veil.innerHTML=`<div class="lock-card"><div class="lock-ic">${ic('lock',22)}</div><b>Pro Feature</b><p>Upgrade auf Pro und schalte diesen Bereich frei — 1 Monat komplett kostenlos.</p><button class="btn primary" onclick="openCheckout('pro')">Freischalten →</button></div>`;
veil.querySelector('.btn').addEventListener('click',e=>e.stopPropagation());sec.appendChild(veil)}
if(!locked&&veil)veil.remove()});
document.querySelectorAll('[data-lock]').forEach(l=>l.style.display=locked?'':'none');
const rp=$('radarWrap')&&$('radarWrap').closest('.panel');
if(rp){let rv=rp.querySelector(':scope>.pro-veil');
if(locked&&!rv){rv=document.createElement('div');rv.className='pro-veil';
rv.innerHTML=`<div class="lock-card"><div class="lock-ic">${ic('lock',22)}</div><b>Pro Feature</b><p>Das TradeScore Radar ist ein Pro-Feature.</p><button class="btn primary" onclick="openCheckout('pro')">Freischalten →</button></div>`;
rv.querySelector('.btn').addEventListener('click',e=>e.stopPropagation());rp.appendChild(rv)}
if(!locked&&rv)rv.remove()}}
/* Selbstheilung: wer per DevTools das Veil löscht, kriegt es sofort zurück */
let lockTimer=null;
new MutationObserver(muts=>{if(isPro())return;
for(const m of muts){for(const n of m.removedNodes){if(n.nodeType===1&&(n.classList&&n.classList.contains('pro-veil')||n.querySelector&&n.querySelector('.pro-veil'))){clearTimeout(lockTimer);lockTimer=setTimeout(applyLocks,150);return}}}})
.observe(document.body,{childList:true,subtree:true});
/* Anti-DevTools Deterrent */
/* Anti-DevTools entfernt */
/* contextmenu-Blocker entfernt */
addEventListener('storage',()=>{plan=readPlan();applyLocks()});

/* ============ Eigene Dropdowns ============ */
function closeAllDD(){document.querySelectorAll('.dd-menu.show').forEach(m=>{m.classList.remove('show');m.hidden=true});document.querySelectorAll('.dd.open').forEach(d=>d.classList.remove('open'))}
document.addEventListener('click',e=>{if(!e.target.closest('.dd-menu')&&!e.target.closest('.dd-trig'))closeAllDD()});
addEventListener('scroll',()=>closeAllDD(),true);
function buildDD(containerId,options,current,onSelect){const box=$(containerId);if(!box)return;box.innerHTML='';
const trig=document.createElement('div');trig.className='dd-trig';
trig.innerHTML='<span>'+((options.find(o=>o[0]===current)||options[0])[1])+'</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg>';
const menu=document.createElement('div');menu.className='dd-menu';menu.hidden=true;
options.forEach(([val,label])=>{const o=document.createElement('div');o.className='dd-opt'+(val===current?' sel':'');o.textContent=label;
o.onclick=e=>{e.stopPropagation();trig.querySelector('span').textContent=label;menu.querySelectorAll('.dd-opt').forEach(x=>x.classList.remove('sel'));o.classList.add('sel');close();onSelect(val)};menu.appendChild(o)});
function open(){closeAllDD();const r=trig.getBoundingClientRect();
menu.hidden=false;menu.classList.add('show');box.classList.add('open');
menu.style.minWidth=Math.max(190,r.width)+'px';
menu.style.left=Math.min(Math.max(10,r.left),innerWidth-220)+'px';
let top=r.bottom+8;const mh=Math.min(280,options.length*42+14);
if(top+mh>innerHeight-10)top=Math.max(10,r.top-mh-8);
menu.style.top=top+'px'}
function close(){menu.hidden=true;menu.classList.remove('show');box.classList.remove('open')}
trig.onclick=e=>{e.stopPropagation();menu.classList.contains('show')?close():open()};
box.appendChild(trig);document.body.appendChild(menu)}

/* ============ Date-Picker ============ */
let dtSel=new Date(),dtView=new Date(),dtOpen=false;
function renderDt(){$('dtMonth').textContent=dtView.toLocaleDateString(LOC(),{month:'long',year:'numeric'});
const y=dtView.getFullYear(),m=dtView.getMonth(),first=new Date(y,m,1),off=(first.getDay()+6)%7,dim=new Date(y,m+1,0).getDate();
const todayStr=new Date().toDateString(),selStr=dtSel.toDateString();
let h='';for(let i=0;i<off;i++)h+='<div class="dt-day pad"></div>';
for(let d=1;d<=dim;d++){const dt=new Date(y,m,d);let c='dt-day';
if(dt.toDateString()===todayStr)c+=' today';if(dt.toDateString()===selStr)c+=' sel';
h+='<div class="'+c+'" data-d="'+d+'">'+d+'</div>'}
$('dtDays').innerHTML=h;
$('dtDays').querySelectorAll('.dt-day:not(.pad)').forEach(el=>el.onclick=e=>{e.stopPropagation();dtSel=new Date(y,m,+el.dataset.d,+($('dtHour').value||0),+($('dtMin').value||0));renderDt()})}
function syncDtLabel(){$('dateTrigLabel').textContent=dtSel.toLocaleString(LOC(),{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}
function openDtPop(){closeAllDD();dtOpen=true;dtView=new Date(dtSel);$('dtHour').value=dtSel.getHours();$('dtMin').value=dtSel.getMinutes();renderDt();
const r=$('ddDate').querySelector('.dd-trig').getBoundingClientRect();const pop=$('dtPop');
pop.hidden=false;pop.classList.add('show');$('ddDate').classList.add('open');
let left=Math.min(Math.max(12,r.left),innerWidth-302);let top=r.bottom+8;
if(top+360>innerHeight)top=Math.max(12,r.top-368);
pop.style.left=left+'px';pop.style.top=top+'px'}
function closeDtPop(){dtOpen=false;const pop=$('dtPop');pop.hidden=true;pop.classList.remove('show');$('ddDate').classList.remove('open')}
$('ddDate').querySelector('.dd-trig').onclick=e=>{e.stopPropagation();dtOpen?closeDtPop():openDtPop()};
$('dtPop').addEventListener('click',e=>e.stopPropagation());
document.addEventListener('click',()=>{if(dtOpen)closeDtPop()});
addEventListener('scroll',()=>{if(dtOpen)closeDtPop()},true);
$('dtPrev').onclick=e=>{e.stopPropagation();dtView.setMonth(dtView.getMonth()-1);renderDt()};
$('dtNext').onclick=e=>{e.stopPropagation();dtView.setMonth(dtView.getMonth()+1);renderDt()};
$('dtApply').onclick=e=>{e.stopPropagation();dtSel.setHours(+($('dtHour').value||0),+($('dtMin').value||0));syncDtLabel();closeDtPop()};

/* ============ Trade Modal ============ */
const form=$('tradeForm');let pendingImg=null;
function renderSetupChips(){$('setupChips').innerHTML=strategies.map(s=>`<span class="m-chip" data-s="${escapeHtml(s)}">${escapeHtml(s)}</span>`).join('');
document.querySelectorAll('#setupChips .m-chip').forEach(c=>c.onclick=()=>{document.querySelectorAll('#setupChips .m-chip').forEach(x=>x.classList.remove('sel'));c.classList.add('sel');form.setup.value=c.dataset.s})}
function openModal(){dtSel=new Date();syncDtLabel();resetImg();renderSetupChips();updPv();$('modal').classList.add('open')}
function closeModal(){$('modal').classList.remove('open');closeDtPop()}
// Modal nur per X
function updPv(){$('pvAsset').textContent=form.asset.value.trim().toUpperCase()||'ASSET';
const v=parseFloat(form.pnl.value);$('pvPnl').textContent=isNaN(v)?'+0,00€':(v>=0?'+':'')+fmt(v);$('pvPnl').className='pv-pnl '+(isNaN(v)||v>=0?'pos':'neg');
const dir=$('dirInput').value;$('pvDir').textContent=dir;$('pvDir').className='pv-dir'+(dir==='Short'?' short':'')}
form.asset.addEventListener('input',updPv);form.pnl.addEventListener('input',updPv);
document.querySelectorAll('#segDir .seg-btn').forEach(b=>b.onclick=()=>{document.querySelectorAll('#segDir .seg-btn').forEach(x=>x.classList.remove('sel','long','short'));b.classList.add('sel',b.dataset.v==='Long'?'long':'short');$('dirInput').value=b.dataset.v;updPv()});
const imgDrop=$('imgDrop'),imgInput=$('imgInput');
imgDrop.onclick=()=>imgInput.click();
imgDrop.addEventListener('dragover',e=>{e.preventDefault();imgDrop.classList.add('drag')});
imgDrop.addEventListener('dragleave',()=>imgDrop.classList.remove('drag'));
imgDrop.addEventListener('drop',e=>{e.preventDefault();imgDrop.classList.remove('drag');if(e.dataTransfer.files[0])processImg(e.dataTransfer.files[0])});
imgInput.onchange=()=>{if(imgInput.files[0])processImg(imgInput.files[0])};
function processImg(f){if(!f.type.startsWith('image/')){showToast('Nur Bilddateien erlaubt');return}
const img=new Image();img.onload=()=>{const max=900,sc=Math.min(1,max/Math.max(img.width,img.height));
const c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);
c.getContext('2d').drawImage(img,0,0,c.width,c.height);
pendingImg=c.toDataURL('image/jpeg',.72);
$('imgPrev').src=pendingImg;$('imgPrev').hidden=false;$('imgRemove').hidden=false;$('imgDropInner').style.display='none';
URL.revokeObjectURL(img.src)};img.src=URL.createObjectURL(f)}
function resetImg(){pendingImg=null;imgInput.value='';$('imgPrev').hidden=true;$('imgRemove').hidden=true;$('imgDropInner').style.display=''}
$('imgRemove').onclick=e=>{e.stopPropagation();resetImg()};
form.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(form);const uid=(crypto.randomUUID?crypto.randomUUID():'t'+Date.now()+Math.random().toString(16).slice(2));
const setupVal=f.get('setup').trim()||'Ohne Setup';
if(setupVal!=='Ohne Setup'&&!strategies.includes(setupVal)){strategies.push(setupVal);saveStrats()}
trades.push({id:uid,asset:f.get('asset').trim().toUpperCase(),date:dtSel.toISOString(),direction:f.get('direction'),pnl:Number(f.get('pnl')),setup:setupVal,img:pendingImg||null});
saveTrades();form.reset();resetImg();$('dirInput').value='Long';document.querySelectorAll('#segDir .seg-btn').forEach((x,i)=>{x.classList.toggle('sel',i===0);x.classList.toggle('long',i===0);x.classList.remove('short')});
closeModal();showToast('Trade gespeichert');render();confettiBurst()});
function removeTrade(id){trades=trades.filter(t=>t.id!==id);saveTrades();render();showToast('Trade gelöscht')}
function openLightbox(id){const t=trades.find(x=>x.id===id);if(!t||!t.img)return;$('lbImg').src=t.img;$('lightbox').classList.add('open')}
$('lightbox').onclick=()=>$('lightbox').classList.remove('open');

/* ============ Asset-Kategorien ============ */
function assetCat(a){a=(a||'').toUpperCase().replace(/[^A-Z0-9.\/]/g,'').replace('/','');
const fx=['EURUSD','GBPUSD','USDJPY','USDCHF','USDCAD','AUDUSD','NZDUSD','EURGBP','EURJPY','GBPJPY','AUDJPY','EURAUD','EURCHF','GBPCHF','CADJPY','CHFJPY','NZDJPY','AUDCAD','AUDCHF','AUDNZD','CADCHF','EURNZD','GBPAUD','GBPCAD','GBPNZD','NZDCAD','NZDCHF','USDSGD','USDTRY','USDZAR','USDMXN','USDNOK','USDSEK'];
if(fx.includes(a))return'Forex';
if(/^(XAU|XAG|GOLD|SILVER)/.test(a))return'Metalle';
if(/^(NAS|NDX|SPX|SP500|US30|US100|USTEC|DJI|DAX|GER40|UK100|JP225|ESTX|FRA40|RUSSELL|VIX|EU50)/.test(a))return'Indizes';
if(/^(BTC|ETH|SOL|XRP|DOGE|ADA|BNB|LTC|LINK|DOT|AVAX|MATIC|PEPE|SHIB|TRX|ATOM|NEAR|ARB|OP|SUI|INJ|TIA)/.test(a)||a.endsWith('USDT')||a.endsWith('USDC'))return'Krypto';
if(/^(CL|BRENT|WTI|NGAS|NATGAS|COPPER|CORN|WHEAT|OIL)/.test(a))return'Rohstoffe';
return'Aktien & Sonstige'}
const CAT_ORDER=['Forex','Krypto','Indizes','Metalle','Rohstoffe','Aktien & Sonstige'];
const CAT_ICON={Forex:'forex',Krypto:'krypto',Indizes:'indizes',Metalle:'metalle',Rohstoffe:'rohstoffe','Aktien & Sonstige':'aktien'};

/* ============ Strategien-View ============ */
let stratSel=null,stratAsset=null;
function addStrat(){const inp=$('stratInput');const v=(inp.value||'').trim();if(!v){showToast('Erst Namen eingeben');inp.focus();return}
if(strategies.includes(v)){showToast('Strategie existiert bereits');return}
strategies.push(v);saveStrats();inp.value='';renderStrategies();showToast('Strategie hinzugefügt ✓')}
function delStrat(name){strategies=strategies.filter(s=>s!==name);saveStrats();if(stratSel===name){stratSel=null;stratAsset=null}renderStrategies();showToast('Strategie entfernt')}
function openStrat(name){stratSel=name;stratAsset=null;renderStrategies()}
function stratBack(){stratAsset=null;renderStrategies()}
function stratBackAll(){stratSel=null;stratAsset=null;renderStrategies()}
function openStratAsset(a){stratAsset=a;renderStrategies()}
function renderStrategies(){const box=$('stratBody');if(!box)return;
if(!stratSel){if(!strategies.length){box.innerHTML='<div class="empty">Noch keine Strategien. Lege oben deine erste an — sie erscheint dann als Schnellauswahl beim Trade erfassen.</div>';return}
box.innerHTML='<div class="strat-grid">'+strategies.map(s=>{const list=trades.filter(t=>t.setup===s);const pnl=list.reduce((a,t)=>a+t.pnl,0);const wr=list.length?Math.round(list.filter(t=>t.pnl>0).length/list.length*100):0;
return `<div class="strat-card" onclick="openStrat('${escapeHtml(s).replace(/'/g,"\\'")}')"><button class="strat-del" onclick="event.stopPropagation();delStrat('${escapeHtml(s).replace(/'/g,"\\'")}')">×</button><h4>${escapeHtml(s)}</h4><div class="sc-stats"><span>${list.length} Trades</span><span class="${pnl>=0?'pos':'neg'}">${fmt(pnl)}</span><span>${list.length?wr+'% WR':'—'}</span></div></div>`}).join('')+'</div>';return}
const list=trades.filter(t=>t.setup===stratSel);
if(!stratAsset){const cats={};list.forEach(t=>{const c=assetCat(t.asset);(cats[c]=cats[c]||[]).push(t)});
let html=`<button class="back-link" onclick="stratBackAll()">← Alle Strategien</button><div style="font:800 16px var(--f-body);margin-bottom:14px">${escapeHtml(stratSel)} <span style="color:var(--text-faint);font-weight:500;font-size:12px">· ${list.length} Trades</span></div>`;
if(!list.length){box.innerHTML=html+'<div class="empty">Noch keine Trades mit dieser Strategie.</div>';return}
html+=CAT_ORDER.filter(c=>cats[c]).map(c=>{const cl=cats[c];const pnl=cl.reduce((a,t)=>a+t.pnl,0);
const assets={};cl.forEach(t=>{(assets[t.asset]=assets[t.asset]||[]).push(t)});
const assetRows=Object.entries(assets).sort((a,b)=>b[1].length-a[1].length).map(([an,al])=>{const ap=al.reduce((x,t)=>x+t.pnl,0);
return `<div class="sub-head" onclick="openStratAsset('${escapeHtml(an)}')"><span>${escapeHtml(an)} <small style="color:var(--text-faint);font-weight:500">· ${al.length} Trades · ${fmt(ap)}</small></span><b class="${ap>=0?'pos':'neg'}" style="font-family:var(--f-mono);font-size:11px">→</b></div>`}).join('');
return `<div><div class="cat-head" onclick="this.classList.toggle('open');this.nextElementSibling.style.display=this.classList.contains('open')?'block':'none'"><span class="cn">${ic(CAT_ICON[c]||'aktien',14)} ${c}<small>${cl.length} Trades</small></span><b class="${pnl>=0?'pos':'neg'}" style="font-family:var(--f-mono);font-size:12px">${fmt(pnl)}</b></div><div class="cat-body" style="display:none">${assetRows}</div></div>`}).join('');
box.innerHTML=html;return}
const al=list.filter(t=>t.asset===stratAsset).sort((a,b)=>new Date(b.date)-new Date(a.date));
const ap=al.reduce((a,t)=>a+t.pnl,0);
box.innerHTML=`<button class="back-link" onclick="stratBack()">← ${escapeHtml(stratSel)}</button><div style="font:800 16px var(--f-body);margin-bottom:6px">${escapeHtml(stratAsset)} <span style="color:var(--text-faint);font-weight:500;font-size:12px">· ${escapeHtml(stratSel)} · ${al.length} Trades · <span class="${ap>=0?'pos':'neg'}">${fmt(ap)}</span></span></div>`+
(al.length?al.map(t=>`<div class="trade-row"><div>${t.img?`<img class="row-thumb" src="${t.img}" onclick="openLightbox('${t.id}')" alt="">`:''}<b>${escapeHtml(t.asset)} <span style="color:var(--text-faint);font-weight:500">${t.direction}</span></b><small>${localDate(t.date)}</small></div><span class="tag ${t.pnl<0?'loss':''}">${fmt(t.pnl)}</span></div>`).join(''):'<div class="empty">Keine Trades.</div>')}

/* ============ Auszahlungen ============ */
const PAY_METHODS=[['Bank','Banküberweisung'],['PayPal','PayPal'],['Krypto','Krypto'],['Karte','Karte'],['Broker','Direkt vom Broker']];
const PAY_STATUS=[['pending','Ausstehend'],['processing','In Bearbeitung'],['done','Ausgezahlt']];
let payMethod='Bank',payStatus='done',payDateVal=new Date().toISOString().slice(0,10);
function addPayout(){const amt=parseFloat($('payAmount').value);if(!amt||amt<=0){showToast('Bitte gültigen Betrag eingeben');return}
const dv=($('payDate').value||'').trim();if(dv){const m=dv.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);if(m)payDateVal=m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0')}
payouts.push({id:(crypto.randomUUID?crypto.randomUUID():'p'+Date.now()),amount:amt,method:payMethod,status:payStatus,date:payDateVal});
savePayouts();$('payAmount').value='';renderPayouts();showToast('Auszahlung eingetragen ✓')}
function delPayout(id){payouts=payouts.filter(p=>p.id!==id);savePayouts();renderPayouts();showToast('Auszahlung gelöscht')}
function cyclePayStatus(id){const p=payouts.find(x=>x.id===id);if(!p)return;
const order=['pending','processing','done'];p.status=order[(order.indexOf(p.status||'done')+1)%3];savePayouts();renderPayouts()}
function renderPayouts(){const sorted=[...payouts].sort((a,b)=>b.date.localeCompare(a.date));
const sum=payouts.reduce((a,p)=>a+p.amount,0);
const pending=payouts.filter(p=>(p.status||'done')!=='done').reduce((a,p)=>a+p.amount,0);
const netPnl=trades.reduce((a,t)=>a+t.pnl,0);
$('paySummary').innerHTML=`<div class="dm-note" style="margin:0 0 14px">Gesamt ausgezahlt: <b>${fmt(sum)}</b>${pending?` · Davon offen: <b style="color:var(--warn)">${fmt(pending)}</b>`:''} · Trading P&L: <b class="${netPnl>=0?'pos':'neg'}">${fmt(netPnl)}</b> · Verbleibendes Kapital: <b class="${netPnl-sum>=0?'pos':'neg'}">${fmt(netPnl-sum)}</b></div>`;
$('payList').innerHTML=sorted.map(p=>{const st=PAY_STATUS.find(s=>s[0]===(p.status||'done'))||PAY_STATUS[2];const m=PAY_METHODS.find(x=>x[0]===(p.method||'Bank'))||PAY_METHODS[0];
const stCls=p.status==='pending'?'loss':p.status==='processing'?'gold':'';
const stIc=p.status==='pending'?'clock':p.status==='processing'?'refresh':'check';
return `<div class="trade-row"><div><b>${fmt(p.amount)}</b><small>${m[1]} · ${new Date(p.date+'T12:00').toLocaleDateString(LOC())}</small></div><div style="display:flex;gap:8px;align-items:center"><span class="tag ${stCls}" style="cursor:pointer" title="Klicken zum Wechseln" onclick="cyclePayStatus('${p.id}')">${ic(stIc,11)} ${st[1]}</span><button class="delete" onclick="delPayout('${p.id}')">Löschen</button></div></div>`}).join('')||'<div class="empty">Noch keine Auszahlungen eingetragen.</div>'}

/* ============ Render ============ */
function render(){const sorted=[...trades].sort((a,b)=>new Date(b.date)-new Date(a.date));
const total=trades.reduce((s,t)=>s+t.pnl,0),wins=trades.filter(t=>t.pnl>0),losses=trades.filter(t=>t.pnl<0),grossWin=wins.reduce((s,t)=>s+t.pnl,0),grossLoss=Math.abs(losses.reduce((s,t)=>s+t.pnl,0)),wr=trades.length?wins.length/trades.length*100:0,pfNum=grossLoss?grossWin/grossLoss:(grossWin?3:0),best=trades.length?Math.max(...trades.map(t=>t.pnl)):null;
const net=$('net');net.textContent=fmt(total);net.className=total>=0?'pos':'neg';$('netHint').textContent=trades.length?trades.length+' gespeicherte Trades':'Noch keine Daten';
$('win').textContent=Math.round(wr)+'%';$('winHint').textContent=wins.length+' von '+trades.length+' Trades';
$('pf').textContent=trades.length?(grossLoss?num(pfNum):'∞'):'—';
const bestEl=$('best');bestEl.textContent=best===null?'—':fmt(best);bestEl.className=best===null?'':(best>=0?'pos':'neg');$('bestHint').textContent=best===null?'Noch keine Daten':'Bester einzelner Trade';
const days=new Set(trades.map(t=>dayKey(t.date)));let streak=0;
for(let i=0;i<365;i++){const d=new Date(Date.now()-i*86400000);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(days.has(k))streak++;else if(i===0)continue;else break}
$('streak').textContent=streak+(streak===1?' Tag':' Tage');
$('recent').innerHTML=sorted.slice(0,5).map(t=>`<div class="trade-row"><div>${t.img?`<img class="row-thumb" src="${t.img}" onclick="openLightbox('${t.id}')" alt="">`:''}<b>${escapeHtml(t.asset)} <span style="color:var(--text-faint);font-weight:500">${t.direction}</span></b><small>${escapeHtml(t.setup)} · ${localDate(t.date)}</small></div><span class="tag ${t.pnl<0?'loss':''}">${fmt(t.pnl)}</span></div>`).join('')||'<div class="empty">Erfasse Trades, damit deine Historie hier erscheint.</div>';
$('table').innerHTML=sorted.map(t=>`<tr><td><b>${escapeHtml(t.asset)}</b></td><td>${t.img?`<img class="tbl-thumb" src="${t.img}" onclick="openLightbox('${t.id}')" alt="">`:'<span class="tbl-none">—</span>'}</td><td>${localDate(t.date)}</td><td>${t.direction}</td><td>${escapeHtml(t.setup)}</td><td class="${t.pnl>=0?'pos':'neg'}">${fmt(t.pnl)}</td><td><button class="delete" onclick="removeTrade('${t.id}')">Löschen</button></td></tr>`).join('');
$('tableEmpty').hidden=!!trades.length;
renderChart([...trades].sort((a,b)=>new Date(a.date)-new Date(b.date)));
updateRadar(wr,pfNum,wins,losses);renderCalendar();renderHabits();renderPlan();renderInsights(sorted);renderAnalytics();renderStrategies();renderPayouts();applyLocks();if(settings.lang&&settings.lang!=='auto'&&settings.lang!=='de')applyLang(settings.lang)}

/* ============ Equity-Chart ============ */
function renderChart(data){const host=$('chartPanel');if(!data.length){host.innerHTML='<div class="empty">Füge Trades hinzu, um deine Equity-Kurve zu sehen.</div>';return}
let sum=0;const pts=data.map(t=>sum+=t.pnl);const min=Math.min(0,...pts),max=Math.max(0,...pts),range=max-min||1,w=680,h=230,pad=15;
const point=(v,i)=>[pad+i*(w-pad*2)/Math.max(1,pts.length-1),h-pad-(v-min)/range*(h-pad*2)];
const path=pts.map((v,i)=>{const[x,y]=point(v,i);return (i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)}).join(' ');
const last=point(pts[pts.length-1],pts.length-1),color=sum>=0?'#6fac7f':'#c1615a';
host.innerHTML=`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="fillEq" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><path d="${path} L${last[0]},${h-pad} L${pad},${h-pad}Z" fill="url(#fillEq)" stroke="none"/><path class="eq-line" d="${path}" fill="none" stroke="${color}" stroke-width="2.6" style="filter:drop-shadow(0 0 8px ${color}66)"/><circle cx="${last[0]}" cy="${last[1]}" r="4.5" fill="${color}" style="filter:drop-shadow(0 0 8px ${color})"/></svg>`}

/* ============ TradeScore Radar ============ */
const AXES=['Winrate','Profit F.','Konsistenz','Disziplin','Risiko'];
const RC={x:180,y:155,r:95};
const rPt=(i,rr)=>{const a=-Math.PI/2+i*2*Math.PI/5;return[RC.x+Math.cos(a)*rr,RC.y+Math.sin(a)*rr]};
(function buildRadar(){let s='';
[1,.66,.33].forEach(k=>{s+='<polygon class="radar-grid" points="'+AXES.map((_,i)=>rPt(i,RC.r*k).join(',')).join(' ')+'"/>'});
AXES.forEach((_,i)=>{const[x,y]=rPt(i,RC.r);s+=`<line class="radar-axis" x1="${RC.x}" y1="${RC.y}" x2="${x}" y2="${y}"/>`});
AXES.forEach((label,i)=>{const a=-Math.PI/2+i*2*Math.PI/5,c=Math.cos(a);const[x,y]=rPt(i,RC.r+23);const anchor=c>.3?'start':c<-.3?'end':'middle';const dy=i===0?-4:(Math.sin(a)>.5?12:4);s+=`<text class="radar-label" x="${x}" y="${y+dy}" text-anchor="${anchor}">${label}</text>`});
s+=`<circle class="radar-ring" cx="${RC.x}" cy="${RC.y}" r="${RC.r+13}"/>`;
s+='<polygon id="radarPoly" points="" fill="none" stroke="none" stroke-width="2" stroke-linejoin="round"/>';
s+='<g id="radarVerts"></g>';
$('radarSvg').innerHTML=s})();
let radarCur=[0,0,0,0,0],radarTarget=[0,0,0,0,0],scoreCur=0,scoreTarget=0,radarRunning=false;
function updateRadar(wr,pfNum,wins,losses){
if(!trades.length){radarTarget=[0,0,0,0,0];scoreTarget=0;radarCur=[0,0,0,0,0];scoreCur=0;
$('radarHint').textContent='Erfasse Trades, um deinen Score zu sehen.';
const poly=$('radarPoly');poly.setAttribute('points','');poly.setAttribute('stroke','none');poly.setAttribute('fill','none');
$('radarVerts').innerHTML='';$('radarScore').textContent='—';$('radarScore').style.color='var(--text-faint)';
$('miniScore').textContent='—';$('miniRing').style.setProperty('--sc',0);return}
const pnls=trades.map(t=>t.pnl),mean=pnls.reduce((a,b)=>a+b,0)/pnls.length,std=Math.sqrt(pnls.reduce((a,b)=>a+(b-mean)**2,0)/pnls.length),avgAbs=pnls.reduce((a,b)=>a+Math.abs(b),0)/pnls.length||1;
const consistency=Math.max(0,Math.min(100,(1-std/(avgAbs*2.5))*100));
const discipline=trades.filter(t=>t.setup&&t.setup!=='Ohne Setup').length/trades.length*100;
const avgWin=wins.length?wins.reduce((a,t)=>a+t.pnl,0)/wins.length:0,avgLoss=losses.length?Math.abs(losses.reduce((a,t)=>a+t.pnl,0))/losses.length:0;
const risk=(wins.length&&losses.length)?Math.min(100,(avgWin/avgLoss)/2*100):50;
radarTarget=[wr,Math.min(100,pfNum/3*100),consistency,discipline,risk].map(v=>Math.round(Math.max(6,Math.min(100,v))));
scoreTarget=Math.round(radarTarget.reduce((a,b)=>a+b,0)/5);
$('radarHint').textContent=scoreTarget>=70?'Starker Prozess — weiter so.':scoreTarget>=40?'Solide Basis — arbeite an den schwachen Achsen.':'Frühe Phase — sammle Daten und Disziplin.';
if(!radarRunning){radarRunning=true;requestAnimationFrame(radarLoop)}}
function drawRadarFrame(){if(!trades.length)return;const score=Math.round(scoreCur);
const col=score>=70?'#6fac7f':score>=40?'#f9c85f':'#c1615a';
const poly=$('radarPoly');poly.setAttribute('points',radarCur.map((v,i)=>rPt(i,v/100*RC.r).join(',')).join(' '));
poly.setAttribute('stroke',col);poly.setAttribute('fill',col+'2b');$('radarWrap').style.setProperty('--radar-glow',col+'88');
$('radarVerts').innerHTML=radarCur.map((v,i)=>{const[x,y]=rPt(i,v/100*RC.r);return`<circle cx="${x}" cy="${y}" r="3.4" fill="${col}" style="filter:drop-shadow(0 0 6px ${col})"/>`}).join('');
$('radarScore').textContent=score;$('radarScore').style.color=col;
$('miniScore').textContent=score;$('miniRing').style.setProperty('--sc',score)}
function radarLoop(){let done=true;for(let i=0;i<5;i++){const d=radarTarget[i]-radarCur[i];radarCur[i]+=d*.09;if(Math.abs(d)>.4)done=false}
const ds=scoreTarget-scoreCur;scoreCur+=ds*.09;if(Math.abs(ds)>.4)done=false;
drawRadarFrame();if(!done)requestAnimationFrame(radarLoop);else{radarCur=[...radarTarget];scoreCur=scoreTarget;drawRadarFrame();radarRunning=false}}

/* ============ i18n ============ */
const EN={'Dashboard':'Dashboard','Trades':'Trades','Kalender':'Calendar','Strategien':'Strategies','Habits':'Habits','Analytics':'Analytics','Auszahlungen':'Payouts','News':'News','Settings':'Settings','Dein Journal':'Your Journal','Alle Trades':'All Trades','Trading-Kalender':'Trading Calendar','Habit Tracker':'Habit Tracker','Live News':'Live News','Einstellungen':'Settings','Live Markt-News':'Live Market News','Export':'Export','Aktualisieren':'Refresh','Hinzufügen':'Add','Speichern':'Save','Upgrade':'Upgrade','Kündigen':'Cancel plan','Netto P&L':'Net P&L','Winrate':'Win Rate','Profit Factor':'Profit Factor','Bester Trade':'Best Trade','Streak':'Streak','Noch keine Daten':'No data yet','Heute':'Today','Morgen':'Tomorrow','Gestern':'Yesterday'};
function trEl(el){[...el.childNodes].forEach(n=>{if(n.nodeType===3){const t=n.textContent.trim();if(t&&EN[t])n.textContent=n.textContent.replace(t,EN[t])}})}
function applyLang(lang){const map={en:'en',es:'es',fr:'fr',it:'it',tr:'tr',pt:'pt'};const L=map[lang]||'de';
 document.documentElement.lang=L;
 document.title=L==='de'?'TradeVault — Das Trading Journal':'TradeVault — Trading Journal';
 const T={en:{'Dashboard':'Dashboard','Trades':'Trades','Kalender':'Calendar','Strategien':'Strategies','Habits':'Habits','Analytics':'Analytics','Auszahlungen':'Payouts','News':'News','Settings':'Settings','Dein Journal':'Your Journal','Alle Trades':'All Trades','Trading-Kalender':'Trading Calendar','Habit Tracker':'Habit Tracker','Live News':'Live News','Einstellungen':'Settings','Live Markt-News':'Live Market News','Export':'Export','Aktualisieren':'Refresh','Hinzufügen':'Add','Speichern':'Save','Upgrade':'Upgrade','Kündigen':'Cancel plan','Netto P&L':'Net P&L','Winrate':'Win Rate','Profit Factor':'Profit Factor','Bester Trade':'Best Trade','Streak':'Streak','Noch keine Daten':'No data yet','Heute':'Today','Morgen':'Tomorrow','Gestern':'Yesterday','Zum Journal':'Open Journal','Login':'Log in','1 Monat gratis':'1 month free','1 Monat kostenlos starten':'Start 1 month free','Features entdecken':'Explore features','Kostenlos starten':'Start free','1 Monat gratis testen':'Try 1 month free','Elite wählen':'Choose Elite','Jetzt kostenlos starten':'Start free now','Freischalten':'Unlock','Trade erfassen':'Add Trade','Features':'Features','Preise':'Pricing','Abmelden':'Log out','Konto & Einstellungen':'Account & Settings','Name':'Name','E-Mail':'Email','Risiko pro Trade':'Risk per Trade','Währung':'Currency','Sprache':'Language','Dein Plan':'Your Plan','Backup':'Backup','Exportieren':'Export','Alle Daten löschen':'Delete all data'},
 es:{'Dashboard':'Panel','Trades':'Operaciones','Kalender':'Calendario','Strategien':'Estrategias','Habits':'Hábitos','Analytics':'Análisis','Auszahlungen':'Retiros','News':'Noticias','Settings':'Ajustes','Dein Journal':'Tu diario','Alle Trades':'Todas las operaciones','Trading-Kalender':'Calendario de trading','Habit Tracker':'Seguimiento de hábitos','Live News':'Noticias en vivo','Live Markt-News':'Noticias del mercado','Export':'Exportar','Aktualisieren':'Actualizar','Hinzufügen':'Añadir','Speichern':'Guardar','Upgrade':'Mejorar','Kündigen':'Cancelar plan','Netto P&L':'P&L neto','Winrate':'Ratio de aciertos','Profit Factor':'Factor de beneficio','Bester Trade':'Mejor operación','Streak':'Racha','Noch keine Daten':'Sin datos','Heute':'Hoy','Morgen':'Mañana','Gestern':'Ayer','Zum Journal':'Abrir diario','Login':'Iniciar sesión','1 Monat gratis':'1 mes gratis','1 Monat kostenlos starten':'Empezar 1 mes gratis','Features entdecken':'Ver funciones','Kostenlos starten':'Empezar gratis','1 Monat gratis testen':'Probar 1 mes gratis','Elite wählen':'Elegir Elite','Jetzt kostenlos starten':'Empezar gratis ahora','Freischalten':'Desbloquear','Trade erfassen':'Añadir operación','Features':'Funciones','Preise':'Precios','Abmelden':'Cerrar sesión','Konto & Einstellungen':'Cuenta y ajustes','Name':'Nombre','E-Mail':'Correo','Risiko pro Trade':'Riesgo por operación','Währung':'Moneda','Sprache':'Idioma','Dein Plan':'Tu plan','Backup':'Copia de seguridad','Exportieren':'Exportar','Alle Daten löschen':'Eliminar datos'},
 fr:{'Dashboard':'Tableau de bord','Trades':'Trades','Kalender':'Calendrier','Strategien':'Stratégies','Habits':'Habitudes','Analytics':'Analyses','Auszahlungen':'Retraits','News':'Actualités','Settings':'Paramètres','Dein Journal':'Votre journal','Alle Trades':'Tous les trades','Trading-Kalender':'Calendrier de trading','Habit Tracker':'Suivi des habitudes','Live News':'Actualités direct','Live Markt-News':'Actualités marché','Export':'Exporter','Aktualisieren':'Actualiser','Hinzufügen':'Ajouter','Speichern':'Enregistrer','Upgrade':'Upgrade','Kündigen':'Résilier','Netto P&L':'P&L net','Winrate':'Taux de réussite','Profit Factor':'Facteur de profit','Bester Trade':'Meilleur trade','Streak':'Série','Noch keine Daten':'Aucune donnée','Heute':"Aujourd'hui",'Morgen':'Demain','Gestern':'Hier','Zum Journal':'Ouvrir le journal','Login':'Se connecter','1 Monat gratis':'1 mois gratuit','1 Monat kostenlos starten':'Commencer 1 mois gratuit','Features entdecken':'Découvrir les fonctions','Kostenlos starten':'Commencer gratuitement','1 Monat gratis testen':'Essayer 1 mois gratuit','Elite wählen':'Choisir Elite','Jetzt kostenlos starten':'Commencer gratuitement','Freischalten':'Débloquer','Trade erfassen':'Ajouter un trade','Features':'Fonctionnalités','Preise':'Tarifs','Abmelden':'Se déconnecter','Konto & Einstellungen':'Compte et paramètres','Name':'Nom','E-Mail':'E-mail','Risiko pro Trade':'Risque par trade','Währung':'Devise','Sprache':'Langue','Dein Plan':'Votre plan','Backup':'Sauvegarde','Exportieren':'Exporter','Alle Daten löschen':'Tout supprimer'},
 it:{'Dashboard':'Dashboard','Trades':'Operazioni','Kalender':'Calendario','Strategien':'Strategie','Habits':'Abitudini','Analytics':'Analisi','Auszahlungen':'Prelievi','News':'Notizie','Settings':'Impostazioni','Dein Journal':'Il tuo diario','Alle Trades':'Tutte le operazioni','Trading-Kalender':'Calendario di trading','Habit Tracker':'Tracker abitudini','Live News':'Notizie live','Live Markt-News':'Notizie di mercato','Export':'Esporta','Aktualisieren':'Aggiorna','Hinzufügen':'Aggiungi','Speichern':'Salva','Upgrade':'Upgrade','Kündigen':'Annulla piano','Netto P&L':'P&L netto','Winrate':'Win rate','Profit Factor':'Profit factor','Bester Trade':'Miglior trade','Streak':'Serie','Noch keine Daten':'Nessun dato','Heute':'Oggi','Morgen':'Domani','Gestern':'Ieri','Zum Journal':'Apri diario','Login':'Accedi','1 Monat gratis':'1 mese gratis','1 Monat kostenlos starten':'Inizia 1 mese gratis','Features entdecken':'Scopri le funzioni','Kostenlos starten':'Inizia gratis','1 Monat gratis testen':'Prova 1 mese gratis','Elite wählen':'Scegli Elite','Jetzt kostenlos starten':'Inizia gratis ora','Freischalten':'Sblocca','Trade erfassen':'Aggiungi trade','Features':'Funzioni','Preise':'Prezzi','Abmelden':'Esci','Konto & Einstellungen':'Account e impostazioni','Name':'Nome','E-Mail':'Email','Risiko pro Trade':'Rischio per trade','Währung':'Valuta','Sprache':'Lingua','Dein Plan':'Il tuo piano','Backup':'Backup','Exportieren':'Esporta','Alle Daten löschen':'Elimina tutti i dati'},
 tr:{'Dashboard':'Panel','Trades':'İşlemler','Kalender':'Takvim','Strategien':'Stratejiler','Habits':'Alışkanlıklar','Analytics':'Analiz','Auszahlungen':'Ödemeler','News':'Haberler','Settings':'Ayarlar','Dein Journal':'Günlüğün','Alle Trades':'Tüm işlemler','Trading-Kalender':'Trading takvimi','Habit Tracker':'Alışkanlık takibi','Live News':'Canlı haberler','Live Markt-News':'Piyasa haberleri','Export':'Dışa aktar','Aktualisieren':'Yenile','Hinzufügen':'Ekle','Speichern':'Kaydet','Upgrade':'Yükselt','Kündigen':'Planı iptal et','Netto P&L':'Net K/Z','Winrate':'Kazanma oranı','Profit Factor':'Kâr faktörü','Bester Trade':'En iyi işlem','Streak':'Seri','Noch keine Daten':'Henüz veri yok','Heute':'Bugün','Morgen':'Yarın','Gestern':'Dün','Zum Journal':'Günlüğü aç','Login':'Giriş yap','1 Monat gratis':'1 ay ücretsiz','1 Monat kostenlos starten':'1 ay ücretsiz başla','Features entdecken':'Özellikleri keşfet','Kostenlos starten':'Ücretsiz başla','1 Monat gratis testen':'1 ay ücretsiz dene','Elite wählen':'Elite seç','Jetzt kostenlos starten':'Hemen başla','Freischalten':'Kilidi aç','Trade erfassen':'İşlem ekle','Features':'Özellikler','Preise':'Fiyatlar','Abmelden':'Çıkış yap','Konto & Einstellungen':'Hesap ve ayarlar','Name':'İsim','E-Mail':'E-posta','Risiko pro Trade':'İşlem başına risk','Währung':'Para birimi','Sprache':'Dil','Dein Plan':'Planın','Backup':'Yedek','Exportieren':'Dışa aktar','Alle Daten löschen':'Tüm verileri sil'},
 pt:{'Dashboard':'Painel','Trades':'Operações','Kalender':'Calendário','Strategien':'Estratégias','Habits':'Hábitos','Analytics':'Análises','Auszahlungen':'Levantamentos','News':'Notícias','Settings':'Definições','Dein Journal':'O teu diário','Alle Trades':'Todas as operações','Trading-Kalender':'Calendário de trading','Habit Tracker':'Registo de hábitos','Live News':'Notícias ao vivo','Live Markt-News':'Notícias de mercado','Export':'Exportar','Aktualisieren':'Atualizar','Hinzufügen':'Adicionar','Speichern':'Guardar','Upgrade':'Upgrade','Kündigen':'Cancelar plano','Netto P&L':'P&L líquido','Winrate':'Taxa de acerto','Profit Factor':'Fator de lucro','Bester Trade':'Melhor operação','Streak':'Sequência','Noch keine Daten':'Sem dados','Heute':'Hoje','Morgen':'Amanhã','Gestern':'Ontem','Zum Journal':'Abrir diário','Login':'Iniciar sessão','1 Monat gratis':'1 mês grátis','1 Monat kostenlos starten':'Começar 1 mês grátis','Features entdecken':'Explorar funcionalidades','Kostenlos starten':'Começar grátis','1 Monat gratis testen':'Experimentar 1 mês grátis','Elite wählen':'Escolher Elite','Jetzt kostenlos starten':'Começar grátis agora','Freischalten':'Desbloquear','Trade erfassen':'Adicionar operação','Features':'Funcionalidades','Preise':'Preços','Abmelden':'Terminar sessão','Konto & Einstellungen':'Conta e definições','Name':'Nome','E-Mail':'E-mail','Risiko pro Trade':'Risco por operação','Währung':'Moeda','Sprache':'Idioma','Dein Plan':'O teu plano','Backup':'Cópia de segurança','Exportieren':'Exportar','Alle Daten löschen':'Apagar todos os dados'}};
 const m=T[L];if(!m)return;
 document.querySelectorAll('.nav-btn .lbl,.metric span,.metric small,.field label,.set-row label,.set-row small,.panel h3,th,.legend span,.dim-note,.note,.app-top h2,.app-top p,.btn,.pname,.pdesc,.nav-links a,.news-daylabel,.hero-badge,.lead,.feature h3,.feature p,.plan li,.co-field label,.pm-tab,.lock-card b,.lock-card p').forEach(el=>{[...el.childNodes].forEach(n=>{if(n.nodeType===3){const t=n.textContent.trim();if(t&&m[t])n.textContent=n.textContent.replace(t,m[t])}})})}
/* ============ AI Insights ============ */
function renderInsights(sorted){const box=$('insightList');
if(trades.length<3){box.innerHTML='<div class="empty">Erfasse mindestens 3 Trades — die KI erkennt dann Muster in deinem Verhalten.</div>';return}
const tips=[];
let streak=0;for(const t of sorted){if(t.pnl<0)streak++;else break}
if(streak>=3)tips.push({cls:'warn',icon:'!',html:`<strong>${streak} Verluste in Folge.</strong> Kurz pausieren und Review machen — genau so startet Revenge-Trading.`});
const bySetup={};trades.forEach(t=>{(bySetup[t.setup]=bySetup[t.setup]||[]).push(t)});
const setups=Object.entries(bySetup).filter(([n,l])=>l.length>=2&&n!=='Ohne Setup').map(([n,l])=>({n,pnl:l.reduce((a,t)=>a+t.pnl,0),wr:l.filter(t=>t.pnl>0).length/l.length}));
const bestS=setups.sort((a,b)=>b.pnl-a.pnl)[0];
if(bestS&&bestS.pnl>0)tips.push({cls:'good',icon:'✦',html:`Dein Setup <strong>${escapeHtml(bestS.n)}</strong> performt am besten: ${fmt(bestS.pnl)} bei ${Math.round(bestS.wr*100)}% Winrate.`});
const wd=[...Array(7)].map(()=>0),wdC=[...Array(7)].map(()=>0);
trades.forEach(t=>{const d=(new Date(t.date).getDay()+6)%7;wd[d]+=t.pnl;wdC[d]++});
const NAMES=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
const worst=wd.map((p,i)=>({p,i,c:wdC[i]})).filter(o=>o.c>=2).sort((a,b)=>a.p-b.p)[0];
if(worst&&worst.p<0)tips.push({cls:'warn',icon:'◷',html:`<strong>${NAMES[worst.i]}</strong> ist dein schwächster Tag: ${fmt(worst.p)} über ${worst.c} Trades.`});
const L=trades.filter(t=>t.direction==='Long'),S=trades.filter(t=>t.direction==='Short');
if(L.length>=2&&S.length>=2){const lw=L.filter(t=>t.pnl>0).length/L.length,sw=S.filter(t=>t.pnl>0).length/S.length;
if(Math.abs(lw-sw)>=.2)tips.push({cls:'info',icon:'↗',html:`<strong>${lw>sw?'Longs':'Shorts'}</strong> laufen deutlich besser: ${Math.round(Math.max(lw,sw)*100)}% vs. ${Math.round(Math.min(lw,sw)*100)}% Winrate.`})}
const noSetup=trades.filter(t=>!t.setup||t.setup==='Ohne Setup').length;
if(noSetup/trades.length>.4)tips.push({cls:'info',icon:'✎',html:`<strong>${Math.round(noSetup/trades.length*100)}%</strong> deiner Trades haben kein Setup — tagge sie für bessere Muster.`});
const losses=trades.filter(t=>t.pnl<0);
if(losses.length>=3){const avgL=losses.reduce((a,t)=>a+t.pnl,0)/losses.length,worstL=Math.min(...losses.map(t=>t.pnl));
if(worstL<avgL*2)tips.push({cls:'warn',icon:'!',html:`Dein größter Verlust (${fmt(worstL)}) ist ein <strong>Ausreißer</strong> — über 2x dein Ø-Verlust. Stop-Loss konsequent setzen.`})}
if(!tips.length)tips.push({cls:'good',icon:'✓',html:'Keine negativen Muster erkannt. <strong>Sauberer Prozess</strong> — weiter so.'});
box.innerHTML=tips.slice(0,4).map((t,i)=>`<div class="insight-row ${t.cls}" style="animation-delay:${i*.07}s"><span class="i-ic">${t.icon}</span><p>${t.html}</p></div>`).join('')}

/* ============ Analytics ============ */
function renderAnalytics(){
const wd=[...Array(7)].map(()=>0);trades.forEach(t=>{wd[(new Date(t.date).getDay()+6)%7]+=t.pnl});
const maxAbs=Math.max(1,...wd.map(Math.abs));
$('weekdayBars').innerHTML=trades.length?wd.map((p,i)=>`<div class="wd-col"><div class="wd-bar-wrap"><i class="wd-bar ${p>=0?'up':'dn'}" style="height:${Math.max(4,Math.abs(p)/maxAbs*100)}%"></i></div><span>${'MoDiMiDoFrSaSo'.slice(i*2,i*2+2)}</span><b class="${p>=0?'pos':'neg'}">${p?num(p):'—'}</b></div>`).join(''):'<div class="empty" style="grid-column:1/-1">Noch keine Daten.</div>';
const byS={};trades.forEach(t=>{(byS[t.setup]=byS[t.setup]||[]).push(t)});
const rows=Object.entries(byS).map(([n,l])=>({n,pnl:l.reduce((a,t)=>a+t.pnl,0),wr:l.filter(t=>t.pnl>0).length/l.length,c:l.length})).sort((a,b)=>b.pnl-a.pnl).slice(0,4);
const maxP=Math.max(1,...rows.map(r=>Math.abs(r.pnl)));
$('setupBars').innerHTML=rows.length?rows.map(r=>`<div class="setup-row"><div class="setup-top"><span>${escapeHtml(r.n)}</span><b class="${r.pnl>=0?'pos':'neg'}">${fmt(r.pnl)}</b></div><div class="track"><i style="width:${Math.abs(r.pnl)/maxP*100}%;background:${r.pnl>=0?'linear-gradient(90deg,var(--pos),#8fd7a8)':'linear-gradient(90deg,var(--neg),#e08a80)'}"></i></div><small>${r.c} Trades · ${Math.round(r.wr*100)}% Winrate</small></div>`).join(''):'<div class="empty">Noch keine Setups erfasst.</div>';
const L=trades.filter(t=>t.direction==='Long'),S=trades.filter(t=>t.direction==='Short');
const stat=l=>({wr:l.length?Math.round(l.filter(t=>t.pnl>0).length/l.length*100):0,pnl:l.reduce((a,t)=>a+t.pnl,0),n:l.length});
const ls=(l,name)=>{const s=stat(l);return `<div class="ls-row"><span>${name}</span><div class="track"><i style="width:${s.wr}%"></i></div><b>${s.n?s.wr+'%':'—'}</b><small class="${s.pnl>=0?'pos':'neg'}">${s.n?s.n+' Trades · '+fmt(s.pnl):''}</small></div>`};
$('lsSplit').innerHTML=trades.length?ls(L,'Long')+ls(S,'Short'):'<div class="empty">Noch keine Daten.</div>'}

/* ============ Kalender + Tages-Analyse ============ */
let calDate=new Date();
$('calPrev').onclick=()=>{calDate.setMonth(calDate.getMonth()-1);renderCalendar()};
$('calNext').onclick=()=>{calDate.setMonth(calDate.getMonth()+1);renderCalendar()};
$('calGrid').addEventListener('click',e=>{const d=e.target.closest('.day[data-date]');if(d)openDayModal(d.dataset.date)});
function renderCalendar(){const y=calDate.getFullYear(),m=calDate.getMonth();
$('calTitle').textContent=calDate.toLocaleDateString(LOC(),{month:'long',year:'numeric'});
const first=new Date(y,m,1),offset=(first.getDay()+6)%7,daysInMonth=new Date(y,m+1,0).getDate(),todayStr=new Date().toDateString();
let html='';for(let i=0;i<offset;i++)html+='<div class="day pad"></div>';
for(let d=1;d<=daysInMonth;d++){const dateStr=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
const dayTrades=trades.filter(t=>dayKey(t.date)===dateStr),pnl=dayTrades.reduce((a,t)=>a+t.pnl,0);
let cls='day';if(new Date(y,m,d).toDateString()===todayStr)cls+=' today';
if(dayTrades.length)cls+=pnl>=0?' win has-data':' loss has-data';
html+=`<div class="${cls}" style="animation-delay:${(d*0.012).toFixed(2)}s"${dayTrades.length?` data-date="${dateStr}"`:''}><span class="num">${d}</span>${dayTrades.length?`<span class="pnl">${fmt(pnl)}</span>`:''}</div>`}
$('calGrid').innerHTML=html;
const monthTrades=trades.filter(t=>{const dt=new Date(t.date);return dt.getFullYear()===y&&dt.getMonth()===m});
if(!monthTrades.length){$('calTip').innerHTML='Noch keine Trades in diesem Monat.';return}
const byDay={};monthTrades.forEach(t=>{const k=dayKey(t.date);byDay[k]=(byDay[k]||0)+t.pnl});
const entries=Object.entries(byDay),winDays=entries.filter(([,p])=>p>0).length,best=entries.sort((a,b)=>b[1]-a[1])[0];
$('calTip').innerHTML=`Diesen Monat <b>${monthTrades.length} Trades</b> an <b>${entries.length} Tagen</b> — davon <b>${winDays} Gewinntage</b>. Bester Tag: <b>${new Date(best[0]).toLocaleDateString(LOC())}</b> mit <b class="${best[1]>=0?'pos':'neg'}">${fmt(best[1])}</b>. <span style="color:var(--text-faint)">Tippe auf einen Tag für die Analyse.</span>`}
function openDayModal(dateStr){const list=trades.filter(t=>dayKey(t.date)===dateStr).sort((a,b)=>new Date(b.date)-new Date(a.date));
if(!list.length)return;
const pnl=list.reduce((a,t)=>a+t.pnl,0),wins=list.filter(t=>t.pnl>0),wr=Math.round(wins.length/list.length*100);
$('dayTitle').textContent=new Date(dateStr+'T12:00').toLocaleDateString(LOC(),{weekday:'long',day:'numeric',month:'long'});
$('dayStats').innerHTML=`<div class="day-stat"><b class="${pnl>=0?'pos':'neg'}">${fmt(pnl)}</b><span>Tag P&L</span></div><div class="day-stat"><b>${list.length}</b><span>Trades</span></div><div class="day-stat"><b class="${wr>=50?'pos':'neg'}">${wr}%</b><span>Winrate</span></div>`;
$('dayTrades').innerHTML=list.map(t=>`<div class="trade-row"><div>${t.img?`<img class="row-thumb" src="${t.img}" onclick="openLightbox('${t.id}')" alt="">`:''}<b>${escapeHtml(t.asset)} <span style="color:var(--text-faint);font-weight:500">${t.direction}</span></b><small>${escapeHtml(t.setup)} · ${new Date(t.date).toLocaleTimeString(LOC(),{hour:'2-digit',minute:'2-digit'})}</small></div><span class="tag ${t.pnl<0?'loss':''}">${fmt(t.pnl)}</span></div>`).join('');
const longs=list.filter(t=>t.direction==='Long').length,setups=[...new Set(list.map(t=>t.setup))];
let note;
if(list.length===1)note=`<b>1 Trade</b> — ${list[0].pnl>=0?'sauberer Gewinn':'Verlusttag'}. Setup: <b>${escapeHtml(list[0].setup)}</b>.`;
else{const parts=[];parts.push(`<b>${list.length} Trades</b> (${longs} Long / ${list.length-longs} Short)`);
if(setups.length>1)parts.push(`Setups: <b>${setups.map(escapeHtml).join(', ')}</b>`);
const first=list[list.length-1],lastT=list[0];
if(first.pnl<0&&lastT.pnl<0&&list.length>=3)parts.push('<span style="color:var(--warn);font-weight:800">!</span> Mehrere Verluste hintereinander — klassisches Revenge-Trading-Muster. Beim nächsten Mal: nach 2 Verlusten Schluss.');
else if(pnl>0&&list.length<=3)parts.push('<span style="color:var(--pos);font-weight:800">✓</span> Wenige, gute Trades — genau so soll es aussehen.');
else if(pnl<0)parts.push('Verlusttag. Prüfe die Screenshots: Was war der gemeinsame Fehler?');
else parts.push('Gewinntag — notiere dir, was funktioniert hat.')}
$('dayNote').innerHTML=note.join('<br>');
$('dayModal').classList.add('open')}
function closeDayModal(){$('dayModal').classList.remove('open')}
// DayModal nur per X

/* ============ Habits ============ */
function calcStreak(log){let s=0;for(let i=0;i<365;i++){const d=new Date(Date.now()-i*86400000);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(log[k])s++;else if(i===0)continue;else break}return s}
function renderHabits(){const today=dayKey(new Date());
$('habitList').innerHTML=habits.map((h,i)=>{const streak=calcStreak(h.log),done=!!h.log[today];
return `<div class="habit-row"><div><div class="name">${escapeHtml(h.name)}</div><div class="streak">${streak} Tage Streak</div></div><div class="habit-right"><button class="habit-del" title="Löschen" onclick="delHabit(${i})">×</button><div class="habit-check ${done?'done':''}" onclick="toggleHabit(${i})">✓</div></div></div>`}).join('')||'<div class="empty">Keine Habits — füge deine erste hinzu.</div>'}
function toggleHabit(i){const d=dayKey(new Date());if(habits[i].log[d])delete habits[i].log[d];else habits[i].log[d]=true;saveHabits();renderHabits()}
function addHabit(){const v=$('habitInput').value.trim();if(!v)return;habits.push({name:v,log:{}});$('habitInput').value='';saveHabits();renderHabits();showToast('Habit hinzugefügt')}
function delHabit(i){habits.splice(i,1);saveHabits();renderHabits()}

/* ============ Settings ============ */
function renderPlan(){const label=plan.toUpperCase();
$('planChip').textContent=label;$('planChip').classList.toggle('pro',plan!=='Starter');
$('planChipSet').textContent=label;$('planChipSet').classList.toggle('pro',plan!=='Starter');
$('planInfo').textContent=plan==='Starter'?'Starter — kostenlos':plan+' — aktiv';
$('cancelRow').hidden=plan==='Starter';
const ini=(settings.name||'TV').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase()||'TV';
$('avatarBig').textContent=ini;$('kontoNameView').textContent=settings.name||'Trader';$('kontoMailView').textContent=settings.email||'Keine E-Mail hinterlegt'}
$('setRisk').value=settings.risk;$('setName').value=settings.name||'';$('setMail').value=settings.email||'';
buildDD('ddCurrency',[['EUR','EUR € — Euro'],['USD','USD $ — US-Dollar'],['GBP','GBP £ — Britisches Pfund']],settings.currency,v=>{settings.currency=v;saveSettings();render();showToast('Währung: '+v)});
buildDD('ddLang',[['de','Deutsch'],['en','English'],['es','Español'],['fr','Français'],['it','Italiano'],['tr','Türkçe'],['pt','Português']],settings.lang&&settings.lang!=='auto'?settings.lang:'de',v=>{settings.lang=v;saveSettings();render();renderNewsDay();showToast(v==='de'?'Sprache: Deutsch':'Language updated')});
buildDD('ddPayMethod',PAY_METHODS,payMethod,v=>{payMethod=v});
buildDD('ddPayStatus',PAY_STATUS,payStatus,v=>{payStatus=v});
$('stratAddBtn').onclick=addStrat;
$('stratInput').addEventListener('keydown',e=>{if(e.key==='Enter')addStrat()});
$('payAddBtn').onclick=addPayout;
$('setRisk').onchange=e=>{settings.risk=Math.max(.1,Math.min(10,+e.target.value||1));saveSettings();showToast('Risiko gespeichert')};
function saveProfile(){settings.name=$('setName').value.trim();settings.email=$('setMail').value.trim();saveSettings();renderPlan();showToast('Profil gespeichert')}
function cancelPlan(){plan='Starter';writePlan(plan);renderPlan();applyLocks();showToast('Abo gekündigt — Starter aktiv')}
let wipeArmed=false;
$('wipeBtn').onclick=()=>{if(!wipeArmed){wipeArmed=true;$('wipeBtn').textContent='Wirklich löschen? Nochmal klicken';$('wipeBtn').classList.add('armed');setTimeout(()=>{wipeArmed=false;$('wipeBtn').textContent='Alle Daten löschen';$('wipeBtn').classList.remove('armed')},3000);return}
trades=[];payouts=[];habits=[{name:'Stop-Loss gesetzt',log:{}},{name:'Trading-Plan befolgt',log:{}},{name:'Max. Risiko eingehalten',log:{}},{name:'Keine Revenge-Trades',log:{}}];
saveTrades();saveHabits();savePayouts();wipeArmed=false;$('wipeBtn').textContent='Alle Daten löschen';$('wipeBtn').classList.remove('armed');render();showToast('Alle Daten gelöscht')};

/* ============ NEWS ============ */
let newsLoaded=false,newsEvents=[],newsDayOffset=0,newsTimer=null;
async function fetchJson(url,ms){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms||7000);
try{const r=await fetch(url,{signal:c.signal});clearTimeout(t);return r.ok?await r.json():null}catch{clearTimeout(t);return null}}
const PROXY=u=>'https://api.allorigins.win/get?url='+encodeURIComponent(u);
async function loadNews(){const box=$('newsList');if(!box)return;box.innerHTML='<div class="empty">Lade Wirtschaftskalender …</div>';
const d=await fetchJson(PROXY('https://nfs.faireconomy.media/ff_calendar_thisweek.xml'),9000);
if(d&&d.contents){try{
const xml=new DOMParser().parseFromString(d.contents,'text/xml');
newsEvents=[...xml.getElementsByTagName('event')].map(e=>{const g=t=>e.getElementsByTagName(t)[0]?.textContent||'';
const dm=g('date').split('-');let ts=null;
if(dm.length===3){const dt=new Date(Date.UTC(+dm[2],+dm[0]-1,+dm[1]));const tm=g('time').match(/(\d+):(\d+)(am|pm)/i);
if(tm){let h=+tm[1]%12;if(tm[3].toLowerCase()==='pm')h+=12;ts=new Date(dt.getTime()+(h*3600000)+(+tm[2]*60000)+6*3600000)}}
return{title:g('title'),ccy:g('country'),impact:g('impact'),ts,forecast:g('forecast'),previous:g('previous')}})
.filter(e=>e.ts).sort((a,b)=>a.ts-b.ts)}catch{}}
if(!newsEvents.length){box.innerHTML='<div class="empty">Events konnten nicht geladen werden. Prüfe deine Verbindung und tippe auf Aktualisieren.</div>';return}
newsLoaded=true;
$('newsSource').textContent='Forex Factory Wirtschaftskalender · geladen '+new Date().toLocaleTimeString(LOC(),{hour:'2-digit',minute:'2-digit'})+' Uhr';
renderNewsDay();startCountdown()}
function dayEvents(offset){const d=new Date();d.setDate(d.getDate()+offset);const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
return newsEvents.filter(e=>{const t=e.ts;return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')===key})}
function renderNewsDay(){const box=$('newsList');if(!box)return;
const d=new Date();d.setDate(d.getDate()+newsDayOffset);
const en=(settings.lang||'de')==='en';
$('newsDayLabel').textContent=newsDayOffset===0?(en?'Today':'Heute'):newsDayOffset===1?(en?'Tomorrow':'Morgen'):newsDayOffset===-1?(en?'Yesterday':'Gestern'):d.toLocaleDateString(LOC(),{weekday:'short',day:'numeric',month:'short'});
const list=dayEvents(newsDayOffset).filter(e=>e.impact!=='Low');
const now=new Date();
if(!list.length){box.innerHTML='<div class="empty">'+(en?'No events this day.':'Keine Events an diesem Tag.')+'</div>';renderCountdown();return}
box.innerHTML=list.map(e=>{const past=e.ts<now;
return `<div class="news-row${past?' past':''}"><span class="time">${e.ts.toLocaleTimeString(LOC(),{hour:'2-digit',minute:'2-digit'})}</span><span class="imp ${e.impact.toLowerCase()}"></span><span class="ttl">${escapeHtml(e.title)}${e.forecast||e.previous?`<small>${en?'Forecast':'Prognose'}: ${escapeHtml(e.forecast||'—')} · ${en?'Previous':'Vorher'}: ${escapeHtml(e.previous||'—')}</small>`:''}</span><span class="ccy">${escapeHtml(e.ccy)}</span></div>`}).join('');
renderCountdown()}
function nextEvent(){const now=new Date();return newsEvents.find(e=>e.ts>now&&(e.impact==='High'||e.impact==='Medium'))||null}
function renderCountdown(){const cd=$('newsCountdown');if(!cd)return;const ev=nextEvent();
if(!ev){cd.hidden=true;return}
const diff=ev.ts-new Date();
const h=Math.floor(diff/3600000),m=Math.floor(diff%3600000/60000),s=Math.floor(diff%60000/1000);
cd.hidden=false;
cd.innerHTML=((settings.lang||'de')==='en'?'Next event: ':'Nächstes Event: ')+`<span class="cd-ev">${escapeHtml(ev.title)}</span> · ${escapeHtml(ev.ccy)} · in <b>${h>0?h+'h ':''}${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}s</b>`}
function startCountdown(){clearInterval(newsTimer);renderCountdown();newsTimer=setInterval(renderCountdown,1000)}
$('newsDayPrev').onclick=()=>{newsDayOffset--;renderNewsDay()};
$('newsDayNext').onclick=()=>{newsDayOffset++;renderNewsDay()};
$('newsRefresh').onclick=()=>{newsLoaded=false;loadNews()};

/* ============ Export ============ */
function exportCSV(){if(!trades.length){showToast('Keine Trades zum Exportieren');return}
const rows=[['Asset','Datum','Richtung','P&L','Setup','Kategorie','Chart'],...trades.map(t=>[t.asset,t.date,t.direction,t.pnl,t.setup,assetCat(t.asset),t.img?'Ja':'Nein'])];
const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\n');
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download='tradevault-export.csv';a.click();URL.revokeObjectURL(a.href);showToast('CSV exportiert')}

/* ============ Navigation ============ */
const TITLES={dashboard:'Dein Journal',trades:'Alle Trades',kalender:'Trading-Kalender',strategien:'Strategien',habits:'Habit Tracker',analytics:'Analytics',auszahlungen:'Auszahlungen',news:'Live News',settings:'Einstellungen'};
document.querySelectorAll('.nav-btn').forEach(b=>b.onclick=()=>{document.querySelectorAll('.nav-btn').forEach(x=>x.classList.remove('active'));b.classList.add('active');const v=b.dataset.view;
Object.keys(TITLES).forEach(k=>$(k).hidden=k!==v);
const sec=$(v);sec.classList.remove('view-in');void sec.offsetWidth;sec.classList.add('view-in');
$('viewTitle').textContent=(settings.lang==='en'&&EN[TITLES[v]])?EN[TITLES[v]]:TITLES[v];
if(v==='news'&&!newsLoaded){loadNews()}});

/* ============ Checkout ============ */
const PLANS={pro:{name:'Pro',price:19,trial:true},elite:{name:'Elite',price:49,trial:false}};
let curPlan='pro',selectedPM='card';
function openCheckout(p){curPlan=PLANS[p]?p:'pro';const pl=PLANS[curPlan];
$('coPlanTitle').textContent='TradeVault '+pl.name;
if(pl.trial){const end=new Date(Date.now()+30*86400000);
$('coTrialTag').style.display='inline-flex';$('coPrice').textContent='0€';$('coPriceNote').textContent='heute fällig';
$('coLineName').textContent='30 Tage — '+pl.name;$('coTrialEnd').textContent=end.toLocaleDateString('de-DE');
$('coAfter').textContent=num(pl.price)+'€/Monat';$('coTotal').textContent=fmt(0);
$('coPayLabel').textContent='Testphase aktivieren — 0€ heute';
$('coSuccessText').textContent='Dein '+pl.name+'-Monat ist freigeschaltet. Kein Abzug heute — wir erinnern dich vor Ablauf.'}
else{$('coTrialTag').style.display='none';$('coPrice').textContent=num(pl.price)+'€';$('coPriceNote').textContent='pro Monat';
$('coLineName').textContent=pl.name+' — Monatlich';$('coTrialEnd').textContent=new Date(Date.now()+30*86400000).toLocaleDateString('de-DE');
$('coAfter').textContent=num(pl.price)+'€/Monat';$('coTotal').textContent=fmt(pl.price);
$('coPayLabel').textContent='Jetzt zahlen & freischalten';
$('coSuccessText').textContent='Dein Plan ist aktiv. Willkommen bei TradeVault '+pl.name+'.'}
$('coForm').style.display='';$('coSuccess').classList.remove('show');
$('checkout').classList.add('open')}
function closeCheckout(){$('checkout').classList.remove('open')}
// Checkout nur per X
document.querySelectorAll('.pm-tab').forEach(tab=>tab.onclick=()=>{document.querySelectorAll('.pm-tab').forEach(t=>t.classList.remove('sel'));tab.classList.add('sel');selectedPM=tab.dataset.pm;
document.querySelectorAll('.pm-panel').forEach(p=>p.classList.remove('show'));$('pm'+selectedPM.charAt(0).toUpperCase()+selectedPM.slice(1)).classList.add('show')});
$('coCard').addEventListener('input',e=>{let v=e.target.value.replace(/\D/g,'').slice(0,16);e.target.value=(v.match(/.{1,4}/g)||[]).join(' ');$('coCardPreview').textContent=(v.padEnd(16,'•').match(/.{1,4}/g)||[]).join(' ')});
$('coExp').addEventListener('input',e=>{let v=e.target.value.replace(/\D/g,'').slice(0,4);if(v.length>2)v=v.slice(0,2)+'/'+v.slice(2);e.target.value=v;$('coExpPreview').textContent=v||'MM/JJ'});
$('coName').addEventListener('input',e=>{$('coNamePreview').textContent=e.target.value||'Karteninhaber'});
$('coPay').onclick=()=>{
if(selectedPM==='card'){let ok=true;
[['coCard',v=>v.replace(/\D/g,'').length===16],['coExp',v=>v.length===5],['coCvc',v=>v.length>=3],['coName',v=>v.trim().length>1]].forEach(([id,test])=>{const el=$(id);if(!test(el.value)){ok=false;el.style.borderColor='var(--neg)';setTimeout(()=>el.style.borderColor='',1200)}});
if(!ok)return}
if(selectedPM==='sepa'&&!$('coIban').value.trim()){$('coIban').style.borderColor='var(--neg)';setTimeout(()=>$('coIban').style.borderColor='',1200);return}
const btn=$('coPay');btn.classList.add('loading');
setTimeout(()=>{btn.classList.remove('loading');$('coForm').style.display='none';$('coSuccess').classList.add('show');
plan=PLANS[curPlan].name;writePlan(plan);renderPlan();applyLocks();confettiBurst()},1500)};

/* ============ Auto-Sprache per IP ============ */
if(settings.lang&&settings.lang!=="auto")applyLang(settings.lang);
if(settings.lang&&settings.lang!=='auto')applyLang(settings.lang);

/* ============ Konfetti ============ */
function confettiBurst(){if(REDUCE)return;const colors=['#c8903f','#f9c85f','#6fac7f','#c1615a','#ece4d3'];
for(let i=0;i<50;i++){const c=document.createElement('div');c.className='confetti';
const sx=innerWidth/2+(Math.random()-.5)*260,sy=innerHeight*.3;
c.style.left=sx+'px';c.style.top=sy+'px';c.style.background=colors[i%colors.length];
c.style.borderRadius=Math.random()<.5?'50%':'2px';document.body.appendChild(c);
const vx=(Math.random()-.5)*14,vy0=-6-Math.random()*8,rot=Math.random()*720-360;
let x=sx,y=sy,vy=vy0,life=0;
(function anim(){life++;vy+=.32;x+=vx;y+=vy;
c.style.transform=`translate(${x-sx}px,${y-sy}px) rotate(${rot*life/60}deg)`;
c.style.opacity=Math.max(0,1-life/70);
if(life<70&&y<innerHeight+40)requestAnimationFrame(anim);else c.remove()})()}}

/* ============ Cursor ============ */
if(FINE&&!REDUCE){document.documentElement.classList.add('no-cursor');
const arr=$('cArrow');let live=false;
addEventListener('mousemove',e=>{arr.style.left=e.clientX+'px';arr.style.top=e.clientY+'px';if(!live){live=true;document.body.classList.add('c-live')}});
const HOVER='a,button,input,select,textarea,.feature,.metric,.panel,.trade-row,.mini,.coin-wrap,.nav-btn,.day.has-data,.habit-check,.habit-del,.pm-tab,.plan,.m-chip,.img-drop,.tbl-thumb,.row-thumb,.strat-card,.cat-head,.sub-head,.dd-trig,.dt-day,.tag,.news-row,.news-daynav button';
document.addEventListener('mouseover',e=>{if(e.target.closest(HOVER))document.body.classList.add('c-hover')});
document.addEventListener('mouseout',e=>{if(e.target.closest(HOVER)&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest(HOVER)))document.body.classList.remove('c-hover')});
document.addEventListener('mousedown',e=>{document.body.classList.add('c-press');
const p=document.createElement('span');p.className='c-pulse';p.style.left=e.clientX+'px';p.style.top=e.clientY+'px';document.body.appendChild(p);setTimeout(()=>p.remove(),480)});
document.addEventListener('mouseup',()=>document.body.classList.remove('c-press'));}

/* ============ Ripple + Magnetic + Card-Glow ============ */
addEventListener('mousedown',e=>{const b=e.target.closest('.btn');if(!b)return;const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';const size=Math.max(r.width,r.height)*1.5;s.style.width=s.style.height=size+'px';s.style.left=(e.clientX-r.left-size/2)+'px';s.style.top=(e.clientY-r.top-size/2)+'px';b.appendChild(s);setTimeout(()=>s.remove(),700)});
if(FINE){const BTNS=[...document.querySelectorAll('.btn')];
addEventListener('mousemove',e=>{BTNS.forEach(b=>{const r=b.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.hypot(dx,dy);if(d<70&&d>0){const p=(70-d)/70*7;b.style.transform=`translate(${(dx/d*p).toFixed(1)}px,${(dy/d*p).toFixed(1)}px)`}else b.style.transform=''})});
addEventListener('mousemove',e=>{const c=e.target.closest('.feature,.metric,.panel,.plan,.testi-card,.strat-card');if(c){const r=c.getBoundingClientRect();c.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');c.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%')}})}

/* ============ 3D-Tilt System ============ */
if(FINE&&!REDUCE){const tilts=[...document.querySelectorAll('[data-tilt]')].map(el=>({el,max:parseFloat(el.dataset.tilt)||6,tx:0,ty:0,cx:0,cy:0,on:false}));
addEventListener('mousemove',e=>{const t=e.target.closest('[data-tilt]');
tilts.forEach(s=>{if(s.el===t){const r=s.el.getBoundingClientRect();const px2=(e.clientX-r.left)/r.width-.5,py2=(e.clientY-r.top)/r.height-.5;
s.tx=px2*s.max*2;s.ty=-py2*s.max*2;s.on=true;
s.el.style.setProperty('--gx',(px2*.5+.5)*100+'%');s.el.style.setProperty('--gy',(py2*.5+.5)*100+'%')}
else{s.tx=0;s.ty=0;s.on=false}})});
(function tiltLoop(){tilts.forEach(s=>{s.cx+=(s.tx-s.cx)*.09;s.cy+=(s.ty-s.cy)*.09;const lift=s.on?-5:0;
s.el.style.transform=`perspective(950px) rotateX(${s.cy.toFixed(2)}deg) rotateY(${s.cx.toFixed(2)}deg) translateY(${lift}px)`});
requestAnimationFrame(tiltLoop)})()}

/* ============ Coin ============ */
function setupCoinDrag(coinEl,wrapEl){if(!coinEl||!wrapEl)return;let rotY=0,rotX=8,velY=.3,lastX=0,dragging=false;
const apply=()=>coinEl.style.transform=`rotateX(${rotX}deg) rotateY(${rotY}deg)`;
wrapEl.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;wrapEl.setPointerCapture(e.pointerId)});
addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX;rotY+=dx*.7;velY=dx*.7;lastX=e.clientX;apply()});
addEventListener('pointerup',()=>dragging=false);
(function loop(){if(!dragging){rotY+=Math.abs(velY)>.3?velY:(velY=.3);velY*=.978}apply();requestAnimationFrame(loop)})()}
setupCoinDrag($('coin'),$('coinWrap'));setupCoinDrag($('coinLp'),$('coinWrapLp'));

/* ============ Scroll-Reveal ============ */
const obs=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');obs.unobserve(en.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>obs.observe(el));

render();
loadNews();


/* ============ SUPABASE AUTH & PROFIL ============ */
const SUPABASE_URL='YOUR_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY='YOUR_SUPABASE_PUBLISHABLE_ANON_KEY';
let sb=null,currentUser=null;
const sbConfigured=()=>window.supabase&&SUPABASE_URL.startsWith('https://')&&SUPABASE_ANON_KEY.length>20&&!SUPABASE_ANON_KEY.includes('YOUR_');
function openAuth(){const m=$('authModal');if(!m)return;m.classList.add('open');if(!sbConfigured())showAuthMsg('Supabase ist noch nicht verbunden — trage Projekt-URL & Publishable Key ein.')}
function closeAuth(){$('authModal')?.classList.remove('open')}
function showAuthMsg(m){const e=$('authMsg');if(e)e.textContent=m||''}
function openProfile(){const m=$('profileModal');if(!m)return;m.classList.add('open');renderPlan()}
function closeProfile(){$('profileModal')?.classList.remove('open')}
function logoutTV(){if(sb)sb.auth.signOut();currentUser=null;closeProfile();showToast('Abgemeldet');$('app').classList.remove('on');$('landing').classList.remove('off');window.scrollTo(0,0)}
function updateProfileBtn(){const b=$('profileInitials');if(!b)return;const n=(settings.name||settings.email||'TV').trim();b.textContent=n.split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase()||'TV'}
async function applyUser(user){settings.email=user.email||settings.email;try{const{data}=await sb.from('profiles').select('plan,display_name').eq('id',user.id).maybeSingle();if(data?.display_name)settings.name=data.display_name;plan=data?.plan==='pro'?'Pro':'Starter'}catch(e){}renderPlan();updateProfileBtn()}
function initAuth(){
 if(!sbConfigured())return;
 sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
 let mode='login';
 const setMode=m=>{mode=m;$('tabLogin').classList.toggle('active',m==='login');$('tabRegister').classList.toggle('active',m==='register');$('authNameWrap').hidden=m!=='register';$('authTitle').textContent=m==='login'?'Willkommen zurück':'Konto erstellen';$('authSub').textContent=m==='login'?'Melde dich an, um deine Trades sicher zu synchronisieren.':'Erstelle dein kostenloses Konto — Trades bleiben privat.';$('authSubmitLabel').textContent=m==='login'?'Anmelden':'Konto erstellen';showAuthMsg('')};
 $('tabLogin').onclick=()=>setMode('login');$('tabRegister').onclick=()=>setMode('register');
 $('authForm').addEventListener('submit',async e=>{e.preventDefault();showAuthMsg('Bitte einen Moment …');
  try{const email=$('authEmail').value.trim(),pass=$('authPass').value,name=$('authName').value.trim();
   if(mode==='login'){const{error}=await sb.auth.signInWithPassword({email,password:pass});if(error)throw error}
   else{const{error}=await sb.auth.signUp({email,password:pass,options:{emailRedirectTo:location.origin,data:{display_name:name}}});if(error)throw error;showAuthMsg('Registrierung erfolgreich — bestätige deine E-Mail und logge dich ein.')}
  }catch(err){showAuthMsg(err.message||'Fehler beim Login')}});
 $('authForgot').onclick=async()=>{const email=$('authEmail').value.trim();if(!email)return showAuthMsg('Gib zuerst deine E-Mail ein.');const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin});showAuthMsg(error?error.message:'Reset-E-Mail gesendet.')};
 $('googleLogin').onclick=()=>sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});
 $('appleLogin').onclick=()=>sb.auth.signInWithOAuth({provider:'apple',options:{redirectTo:location.origin}});
 sb.auth.onAuthStateChange((ev,session)=>{if(session?.user){currentUser=session.user;closeAuth();applyUser(session.user);$('app').classList.add('on');$('landing').classList.add('off');render();showToast('Angemeldet als '+session.user.email)}else currentUser=null});
 sb.auth.getSession().then(({data})=>{if(data?.session?.user){currentUser=data.session.user;applyUser(currentUser)}});
}
initAuth();

