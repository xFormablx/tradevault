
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


<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#0a0908"><title>TradeVault — Das Trading Journal</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{--bg:#0a0908;--glass:rgba(237,227,202,.035);--border:rgba(237,227,202,.08);--border-strong:rgba(237,227,202,.18);--text:#ece4d3;--text-dim:#9a9285;--text-faint:#5a5548;--accent:#c8903f;--accent2:#8f5a2e;--accent3:#f9c85f;--accent-dim:rgba(200,144,63,.12);--pos:#6fac7f;--pos-dim:rgba(111,172,127,.12);--neg:#c1615a;--neg-dim:rgba(193,97,90,.12);--warn:#cf9f4e;--warn-dim:rgba(207,159,78,.12);--r:18px;--r-sm:12px;--ease:cubic-bezier(.16,.8,.24,1);--spring:cubic-bezier(.22,1,.36,1);--bounce:cubic-bezier(.34,1.2,.64,1);--elastic:cubic-bezier(.5,0,.2,1.25);--f-display:'Space Grotesk',Inter,sans-serif;--f-body:Inter,ui-sans-serif,system-ui,sans-serif;--f-mono:'JetBrains Mono',ui-monospace,monospace}
*{box-sizing:border-box}html{scroll-behavior:smooth}
html,body{margin:0;color:var(--text);font-family:var(--f-body);-webkit-font-smoothing:antialiased;font-size:14px;overflow-x:hidden}
body{background:radial-gradient(1000px 520px at 50% -8%,rgba(200,144,63,.09),transparent 62%),radial-gradient(760px 480px at 92% 108%,rgba(111,172,127,.035),transparent 60%),radial-gradient(680px 460px at 4% 104%,rgba(193,97,90,.03),transparent 60%),linear-gradient(180deg,#0c0b09,#080706 45%,#0a0908)}
body:before{content:'';position:fixed;inset:0;z-index:0;pointer-events:none;background-image:radial-gradient(rgba(237,227,202,.055) 1px,transparent 1.6px);background-size:34px 34px;-webkit-mask-image:radial-gradient(ellipse 88% 64% at 50% 0%,#000 18%,transparent 76%);mask-image:radial-gradient(ellipse 88% 64% at 50% 0%,#000 18%,transparent 76%);animation:dotDrift 120s linear infinite}
@keyframes dotDrift{to{background-position:34px 34px}}
body:after{content:'';position:fixed;inset:-10%;z-index:0;pointer-events:none;background:radial-gradient(640px 420px at 50% 0%,rgba(200,144,63,.07),transparent 65%);animation:bgBreathe 9s ease-in-out infinite}
@keyframes bgBreathe{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.07)}}
html.no-cursor .landing *{cursor:none!important}
::selection{background:rgba(200,144,63,.35)}
.vignette{position:fixed;inset:0;z-index:0;pointer-events:none;background:radial-gradient(ellipse at 50% 42%,transparent 55%,rgba(0,0,0,.42) 100%)}
.wrap{width:min(1180px,calc(100% - 40px));margin:auto;position:relative;z-index:3}
svg.ic{width:16px;height:16px;flex-shrink:0}
.ic-svg{flex-shrink:0;vertical-align:-2px}
#cArrow{position:fixed;width:19px;height:19px;z-index:999999;pointer-events:none;transform:translate(-2px,-2px);opacity:0;transition:opacity .25s,rotate .25s var(--spring),scale .18s var(--spring),filter .25s}
#cArrow svg{width:100%;height:100%;display:block;filter:drop-shadow(0 2px 7px rgba(0,0,0,.65))}
body.c-live #cArrow{opacity:1}
body.c-hover #cArrow{rotate:-12deg;scale:1.18;filter:drop-shadow(0 0 8px rgba(249,200,95,.5))}
body.c-press #cArrow{scale:.82}
.c-pulse{position:fixed;width:10px;height:10px;border-radius:50%;border:1.5px solid rgba(249,200,95,.75);transform:translate(-50%,-50%);pointer-events:none;z-index:999998;animation:cPulse .45s ease-out forwards}
@keyframes cPulse{to{width:46px;height:46px;opacity:0;border-width:1px}}
@media(pointer:coarse){#cArrow,.c-pulse{display:none}}
.btn{border:1px solid var(--border);background:var(--glass);color:var(--text);border-radius:99px;padding:12px 22px;font:700 13px var(--f-body);display:inline-flex;align-items:center;justify-content:center;gap:8px;transition:transform .3s var(--bounce),box-shadow .3s,border-color .2s,background .2s;backdrop-filter:blur(14px);position:relative;overflow:hidden;text-decoration:none;will-change:transform;user-select:none;cursor:pointer}
.btn:before{content:'';position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.4),transparent);transform:skewX(-20deg);transition:left .6s ease}
.btn:hover:before{left:130%}
.btn:hover{border-color:var(--border-strong)}
.btn:active{transform:scale(.94)!important}
.btn.primary{background:linear-gradient(135deg,var(--accent),var(--accent2),var(--accent3));background-size:200% 200%;animation:btnGrad 4s ease infinite;border:none;color:#06070c;box-shadow:0 16px 40px -8px rgba(200,144,63,.55);font-weight:800}
@keyframes btnGrad{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.btn.ghost{background:transparent}
.btn.danger{border-color:rgba(193,97,90,.4);color:var(--neg)}
.btn.danger.armed{background:var(--neg);color:#1a0506;border-color:var(--neg)}
.ripple{position:absolute;border-radius:50%;background:rgba(255,255,255,.5);transform:scale(0);animation:rippleGo .7s ease forwards;pointer-events:none}
@keyframes rippleGo{to{transform:scale(3.2);opacity:0}}
.coin-wrap{width:36px;height:36px;perspective:1200px;position:relative;flex-shrink:0}
.coin-wrap:after{content:'';position:absolute;inset:-13px;border-radius:50%;background:radial-gradient(circle,rgba(200,144,63,.5),transparent 70%);opacity:.5;filter:blur(10px);animation:coinAura 2.2s ease-in-out infinite}
@keyframes coinAura{0%,100%{opacity:.35;transform:scale(1)}50%{opacity:.75;transform:scale(1.18)}}
.coin{width:100%;height:100%;position:relative;transform-style:preserve-3d;filter:drop-shadow(0 6px 14px rgba(0,0,0,.5))}
.coin .rim{position:absolute;inset:-1.4px;border-radius:50%;background:conic-gradient(#eef1f8,#c7cee0,#8e97b3,#454a60,#8e97b3,#c7cee0,#eef1f8);transform:translateZ(-1.4px)}
.coin .face{position:absolute;inset:0;border-radius:50%;backface-visibility:hidden;display:grid;place-items:center;background:conic-gradient(from 220deg,#fff,#eef1fa,#b3bcd6,#666f8a,#212434,#666f8a,#b3bcd6,#eef1fa,#fff)}
.coin .face .glyph{width:44%;height:44%;display:grid;place-items:center}
.coin .sheen{position:absolute;inset:0;border-radius:50%;overflow:hidden;pointer-events:none}
.coin .sheen:before{content:'';position:absolute;top:-60%;left:-85%;width:34%;height:280%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.95),transparent);animation:coinSheen 2.2s ease-in-out infinite}
@keyframes coinSheen{0%{transform:translateX(0) rotate(22deg)}100%{transform:translateX(560%) rotate(22deg)}}
.logo-wordmark{font-family:var(--f-display);font-weight:700;font-size:18px;letter-spacing:-.02em;background:linear-gradient(100deg,var(--text) 20%,var(--accent3) 50%,var(--text) 80%);background-size:220% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:textShine 5s linear infinite;line-height:1.1}
@keyframes textShine{to{background-position:200% center}}
.logo-sub{display:block;font-family:var(--f-mono);font-size:7.5px;letter-spacing:.2em;color:var(--text-faint);-webkit-text-fill-color:var(--text-faint)}
.nav{height:82px;display:flex;justify-content:space-between;align-items:center}
.brand{display:flex;align-items:center;gap:12px}
.nav-links{display:flex;gap:26px;align-items:center}
.nav-links a{color:var(--text-dim);text-decoration:none;font-size:13px;font-weight:600;transition:.2s}
.nav-links a:hover{color:var(--text)}
.hero{min-height:600px;padding:80px 0 100px;display:grid;grid-template-columns:1.04fr .96fr;align-items:center;gap:55px}
.hero-badge{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(200,144,63,.4);background:var(--accent-dim);padding:7px 16px;border-radius:99px;font-size:12px;font-weight:700;color:var(--accent3);animation:fadeUp .7s ease .1s both}
.pulse-dot{width:6px;height:6px;border-radius:50%;background:var(--pos);box-shadow:0 0 10px var(--pos);animation:blink 2s ease-in-out infinite}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}
h1{font:700 clamp(44px,6vw,72px)/1.02 var(--f-display);letter-spacing:-.035em;margin:20px 0 22px;animation:fadeUp .8s ease .2s both}
.grad{background:linear-gradient(100deg,var(--accent3),var(--accent),var(--accent3));background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:textShine 4s linear infinite}
.lead{color:var(--text-dim);font-size:16px;line-height:1.7;max-width:540px;animation:fadeUp .8s ease .32s both}
.hero-actions{display:flex;gap:12px;margin-top:30px;flex-wrap:wrap;animation:fadeUp .8s ease .44s both}
.note{color:var(--text-faint);font-size:11.5px;margin-top:16px;animation:fadeUp .8s ease .54s both}
@keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
[data-tilt]{transform-style:preserve-3d;will-change:transform}
.terminal{border:1px solid var(--border-strong);background:linear-gradient(180deg,rgba(20,18,14,.9),rgba(8,8,8,.95));border-radius:20px;padding:16px;box-shadow:0 60px 140px -40px rgba(0,0,0,.8),0 0 0 1px rgba(200,144,63,.1),0 0 90px -20px rgba(200,144,63,.28);position:relative;animation:previewIn 1s var(--elastic) .6s backwards}
@keyframes previewIn{from{opacity:0;transform:translateY(60px) scale(.94)}to{opacity:1;transform:translateY(0) scale(1)}}
.terminal .glare{position:absolute;inset:0;border-radius:inherit;background:radial-gradient(420px circle at var(--gx,50%) var(--gy,50%),rgba(249,200,95,.09),transparent 60%);pointer-events:none;opacity:0;transition:opacity .3s}
.terminal:hover .glare{opacity:1}
.bar{height:24px;display:flex;gap:6px;align-items:center;padding-left:4px}
.dot{width:9px;height:9px;border-radius:50%;background:#c1615a}.dot:nth-child(2){background:#cf9f4e}.dot:nth-child(3){background:#6fac7f}
.board{padding:15px;border-radius:14px;background:rgba(5,5,5,.6);border:1px solid var(--border);transform:translateZ(30px)}
.board-title{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;font-size:10.5px;color:var(--text-faint);font-weight:700;letter-spacing:.06em}
.board-title b{font:700 10px var(--f-mono);color:var(--pos)}
.mini-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.mini{background:rgba(255,255,255,.03);border:1px solid var(--border);border-radius:12px;padding:12px}
.mini span{display:block;color:var(--text-faint);font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.05em}
.mini strong{display:block;margin-top:7px;font:600 18px var(--f-mono)}
.pos{color:var(--pos)}.neg{color:var(--neg)}
.chart{height:130px;margin:14px 0 10px;border-radius:12px;background:linear-gradient(180deg,rgba(255,255,255,.04),transparent);padding:14px 8px 4px}
.chart svg{width:100%;height:100%;overflow:visible}
.chart .line{stroke-dasharray:900;stroke-dashoffset:900;animation:draw 2s var(--spring) 1.1s forwards}
@keyframes draw{to{stroke-dashoffset:0}}
.insight{display:flex;gap:11px;align-items:flex-start;border-radius:12px;padding:12px;background:var(--accent-dim);border:1px solid rgba(200,144,63,.35);font-size:11px;line-height:1.55;color:var(--text-dim)}
.insight b{color:var(--text)}
.spark{color:var(--accent3);font-size:16px;animation:blink 2.4s ease-in-out infinite}
.strip{border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:24px 0;color:var(--text-dim);position:relative;z-index:3}
.strip-inner{display:flex;justify-content:space-between;gap:20px;align-items:center;font-size:12.5px}
.strip strong{color:var(--text);font:600 13px var(--f-mono);letter-spacing:.08em}
.section{padding:100px 0 0}
.section-head{text-align:center;max-width:620px;margin:0 auto 46px}
.eyebrow-tag{display:inline-block;font:700 11px var(--f-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--accent);background:var(--accent-dim);padding:6px 14px;border-radius:99px;margin-bottom:16px}
.section-head h2{font:700 clamp(30px,4vw,44px)/1.05 var(--f-display);letter-spacing:-.025em;margin:0 0 14px}
.section-head p{font-size:14px;color:var(--text-dim);line-height:1.65;margin:0}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.feature{min-height:205px;border:1px solid var(--border);background:rgba(255,255,255,.025);border-radius:var(--r);padding:26px;transition:border-color .4s,box-shadow .4s;position:relative;overflow:hidden}
.feature:after{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(280px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.06),transparent 60%);opacity:0;transition:opacity .35s;pointer-events:none}
.feature:hover:after{opacity:1}
.feature:hover{border-color:rgba(200,144,63,.4);box-shadow:0 32px 64px -20px rgba(200,144,63,.35)}
.icon{width:42px;height:42px;border-radius:13px;background:linear-gradient(135deg,var(--accent-dim),transparent);border:1px solid rgba(200,144,63,.3);display:grid;place-items:center;color:var(--accent3)}
.icon svg{width:20px;height:20px}
.feature h3{margin:24px 0 8px;font-size:15.5px;font-weight:700;letter-spacing:-.01em}
.feature p{font-size:13px;line-height:1.65;color:var(--text-dim);margin:0}
.rating-line{display:inline-flex;align-items:center;gap:10px;margin-top:18px;font:600 12px var(--f-mono);color:var(--text-dim)}
.rating-line .stars{color:var(--accent3);letter-spacing:2px}
.testi-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.testi-card{border:1px solid var(--border);background:rgba(255,255,255,.025);border-radius:var(--r);padding:24px;transition:border-color .35s,box-shadow .4s;position:relative;overflow:hidden}
.testi-card:hover{border-color:rgba(200,144,63,.4);box-shadow:0 28px 56px -22px rgba(200,144,63,.35)}
.testi-stars{color:var(--accent3);letter-spacing:3px;font-size:13px;margin-bottom:12px}
.testi-card p{font-size:13px;color:var(--text-dim);line-height:1.65;margin:0 0 16px}
.testi-user{display:flex;align-items:center;gap:10px}
.testi-avatar{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent2));display:grid;place-items:center;font-weight:800;font-size:12px;color:#06070c;flex-shrink:0}
.testi-name{font-size:12.5px;font-weight:800}
.testi-role{font-size:10.5px;color:var(--text-faint)}
.plans{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;align-items:stretch}
.plan{border:1px solid var(--border);background:rgba(255,255,255,.025);border-radius:20px;padding:30px 26px;display:flex;flex-direction:column;transition:border-color .4s,box-shadow .4s;position:relative}
.plan:hover{border-color:rgba(200,144,63,.4);box-shadow:0 34px 70px -22px rgba(200,144,63,.4)}
.plan.featured{border-color:rgba(200,144,63,.55);background:linear-gradient(180deg,rgba(200,144,63,.1),rgba(255,255,255,.02));box-shadow:0 40px 90px -24px rgba(200,144,63,.4)}
.plan.featured:before{content:'1 MONAT GRATIS';position:absolute;top:-13px;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,var(--pos),#28ba85);color:#04140d;font-size:9.5px;font-weight:800;letter-spacing:.06em;padding:5px 14px;border-radius:99px;box-shadow:0 8px 20px -4px rgba(111,172,127,.6);white-space:nowrap}
.plan .pname{font-weight:700;font-size:14.5px;color:var(--text-dim);margin-bottom:8px}
.plan .pprice{display:flex;align-items:baseline;gap:6px;margin-bottom:8px}
.plan .pprice b{font:600 38px var(--f-mono)}
.plan .pprice span{font-size:12px;color:var(--text-faint)}
.plan .pdesc{font-size:12px;color:var(--text-dim);margin:0 0 20px;line-height:1.5}
.plan ul{list-style:none;margin:0 0 24px;padding:0;display:grid;gap:10px;flex:1}
.plan li{font-size:12.5px;color:var(--text-dim);display:flex;gap:9px;align-items:flex-start}
.plan li svg{width:14px;height:14px;color:var(--pos);flex-shrink:0;margin-top:1px}
.plan .btn{width:100%}
.cta{padding:60px 34px;text-align:center;border-radius:24px;border:1px solid rgba(200,144,63,.35);background:linear-gradient(135deg,rgba(200,144,63,.15),rgba(143,90,46,.06));margin:100px 0 70px;position:relative;overflow:hidden}
.cta:before{content:'';position:absolute;inset:-2px;background:linear-gradient(120deg,transparent,rgba(255,255,255,.25),transparent);animation:sweepX 3.2s linear infinite;pointer-events:none}
@keyframes sweepX{0%{transform:translateX(-130%) rotate(6deg)}100%{transform:translateX(130%) rotate(6deg)}}
.cta h2{font:700 clamp(26px,4vw,38px) var(--f-display);letter-spacing:-.02em;margin:0 0 12px;position:relative}
.cta p{color:var(--text-dim);font-size:14px;margin:0 0 24px;position:relative}
.cta .btn{position:relative}
.footer{border-top:1px solid var(--border);padding:28px 0 44px;color:var(--text-faint);font-size:11.5px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;position:relative;z-index:3}
.reveal{opacity:0;transform:translateY(26px);filter:blur(6px);transition:opacity .8s var(--ease),transform .8s var(--ease),filter .8s var(--ease)}
.reveal.in{opacity:1;transform:none;filter:none}
/* ---------- App ---------- */
.app{display:none;position:relative;z-index:3}.app.on{display:block}.landing.off{display:none}
.app-shell{min-height:100vh;display:grid;grid-template-columns:235px 1fr}
.side{border-right:1px solid var(--border);padding:22px 14px;position:fixed;width:235px;top:0;bottom:0;background:rgba(10,9,8,.72);backdrop-filter:blur(20px) saturate(140%);overflow-y:auto;display:flex;flex-direction:column}
.side .brand{padding:0 9px 28px;flex:none}
.side nav{display:flex;flex-direction:column;flex:1}
.nav-btn{width:100%;background:transparent;border:1px solid transparent;color:var(--text-dim);border-radius:12px;padding:11px 12px;text-align:left;font:650 12.5px var(--f-body);margin:3px 0;transition:.3s var(--spring);display:flex;align-items:center;gap:10px;cursor:pointer}
.nav-btn svg{width:15px;height:15px;opacity:.6;flex-shrink:0}
.nav-btn:hover{color:var(--text);background:rgba(255,255,255,.04);transform:translateX(4px)}
.nav-btn.active{color:#fff;background:linear-gradient(120deg,rgba(200,144,63,.28),rgba(143,90,46,.12));border-color:rgba(200,144,63,.5);box-shadow:0 16px 40px -12px rgba(200,144,63,.5)}
.nav-btn.active svg{opacity:1;color:var(--accent3)}
.nav-lock{margin-left:auto;opacity:.55;display:inline-flex;flex-shrink:0}
.nav-lock svg{display:block;color:var(--accent3)}
.side-bottom{margin-top:auto;padding:16px;border:1px solid var(--border);border-radius:var(--r);background:rgba(255,255,255,.02);text-align:center;flex:none}
.mini-ring{width:64px;height:64px;margin:0 auto 8px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--accent) calc(var(--sc,0)*1%),rgba(255,255,255,.07) 0);box-shadow:0 0 26px rgba(200,144,63,.4)}
.mini-ring span{width:51px;height:51px;border-radius:50%;background:#0e0c0a;display:grid;place-items:center;font:700 15px var(--f-mono)}
.side-bottom small{color:var(--text-faint);font-size:9.5px;text-transform:uppercase;letter-spacing:.08em;font-weight:700}
.plan-chip{display:inline-block;margin-top:9px;font:800 9px var(--f-body);letter-spacing:.08em;padding:3px 10px;border-radius:99px;background:rgba(255,255,255,.06);color:var(--text-faint)}
.plan-chip.pro{background:linear-gradient(135deg,var(--accent),var(--accent3));color:#06070c;box-shadow:0 4px 14px -2px rgba(200,144,63,.6)}
.main{grid-column:2;padding:28px min(4vw,55px) 60px}
.app-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:26px;gap:15px;flex-wrap:wrap}
.app-top h2{font:700 30px var(--f-display);letter-spacing:-.025em;margin:0;background:linear-gradient(100deg,var(--text) 20%,var(--accent3) 50%,var(--text) 80%);background-size:220% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:textShine 6s linear infinite}
.app-top p{color:var(--text-dim);font-size:12px;margin:5px 0 0}
main section{position:relative}
.metrics{display:grid;grid-template-columns:repeat(5,1fr);gap:13px}
.metric,.panel{background:rgba(255,255,255,.022);border:1px solid var(--border);border-radius:var(--r);transition:border-color .35s,box-shadow .4s;position:relative;overflow:hidden}
.metric:after,.panel:after{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(360px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.05),transparent 60%);opacity:0;transition:opacity .35s;pointer-events:none}
.metric:hover:after,.panel:hover:after{opacity:1}
.metric:hover,.panel:hover{border-color:rgba(200,144,63,.4);box-shadow:0 30px 70px -22px rgba(200,144,63,.4)}
.metric{padding:17px;animation:fadeSlideUp .6s var(--ease) backwards}
.metric span{font-size:10px;color:var(--text-dim);font-weight:700;text-transform:uppercase;letter-spacing:.06em}
.metric strong{font:600 23px var(--f-mono);display:block;margin:11px 0 4px;font-variant-numeric:tabular-nums}
.metric small{color:var(--text-faint);font-size:10px}
.metrics .metric:nth-child(2){animation-delay:.06s}.metrics .metric:nth-child(3){animation-delay:.12s}.metrics .metric:nth-child(4){animation-delay:.18s}.metrics .metric:nth-child(5){animation-delay:.24s}
@keyframes fadeSlideUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
.dashboard-grid{display:grid;grid-template-columns:1.6fr 1fr;gap:13px;margin-top:13px;align-items:start}
.panel{padding:19px}
.panel h3{font:600 10.5px var(--f-mono);text-transform:uppercase;letter-spacing:.09em;color:var(--text-dim);margin:0 0 16px;display:flex;justify-content:space-between;align-items:center}
.chip-pro{font:800 9px var(--f-body);letter-spacing:.08em;color:#06070c;background:linear-gradient(135deg,var(--accent),var(--accent3));padding:3px 8px;border-radius:99px;box-shadow:0 4px 14px -2px rgba(200,144,63,.6)}
.chip-beta{font:800 9px var(--f-body);letter-spacing:.08em;color:var(--accent3);background:var(--accent-dim);border:1px solid rgba(200,144,63,.4);padding:3px 8px;border-radius:99px}
.big-chart{height:250px}.big-chart svg{width:100%;height:100%;overflow:visible}
.big-chart .eq-line{stroke-dasharray:1400;stroke-dashoffset:1400;animation:draw 1.6s var(--spring) forwards}
.right-col{display:grid;gap:13px}
/* Pro-Lock — extremer Blur */
.pro-veil{position:absolute;inset:-1px;z-index:40;display:grid;place-items:center;background:rgba(6,5,4,.72);backdrop-filter:blur(22px) saturate(.55);-webkit-backdrop-filter:blur(22px) saturate(.55);border-radius:var(--r);animation:fadeSlideUp .4s var(--ease) both;user-select:none}
.lock-card{text-align:center;padding:26px 22px;max-width:260px;position:relative;z-index:2}
.lock-ic{width:52px;height:52px;border-radius:16px;background:linear-gradient(135deg,var(--accent),var(--accent2));display:grid;place-items:center;margin:0 auto 14px;color:#06070c;box-shadow:0 14px 34px -8px rgba(200,144,63,.6)}
.lock-card b{font:700 18px var(--f-display);letter-spacing:-.02em;display:block;margin-bottom:6px;color:var(--text)}
.lock-card p{font-size:12px;color:var(--text-dim);margin:0 0 16px;line-height:1.55}
.radar-wrap{position:relative;width:100%;max-width:330px;margin:0 auto}
.radar-sweep{position:absolute;left:50%;top:51.5%;width:53%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:conic-gradient(from 0deg,rgba(249,200,95,.16),transparent 70deg);animation:sweepRot 4.5s linear infinite;pointer-events:none}
@keyframes sweepRot{to{transform:translate(-50%,-50%) rotate(360deg)}}
.radar-wrap svg{width:100%;height:auto;display:block;overflow:visible}
.radar-ring{fill:none;stroke:rgba(249,200,95,.28);stroke-width:1.2;stroke-dasharray:3 7;transform-box:fill-box;transform-origin:center;animation:ringSpin 26s linear infinite}
.radar-grid{fill:none;stroke:rgba(237,227,202,.09)}
.radar-axis{stroke:rgba(237,227,202,.08)}
.radar-label{font:600 9.5px var(--f-mono);fill:var(--text-faint);letter-spacing:.05em}
#radarPoly{filter:drop-shadow(0 0 12px var(--radar-glow,rgba(249,200,95,.4)))}
.radar-center{position:absolute;left:50%;top:51.5%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;z-index:2}
.radar-center b{font:700 30px var(--f-mono);display:block;color:var(--text-faint);text-shadow:0 0 24px var(--radar-glow,transparent)}
.radar-center small{font:700 8px var(--f-mono);letter-spacing:.18em;color:var(--text-faint)}
.radar-hint{text-align:center;font-size:10.5px;color:var(--text-faint);margin-top:8px;min-height:14px}
.insight-row{display:flex;gap:11px;align-items:flex-start;padding:12px 13px;background:rgba(255,255,255,.03);border:1px solid var(--border);border-radius:13px;font-size:12px;color:var(--text-dim);line-height:1.55;margin-bottom:9px;animation:fadeSlideUp .5s var(--ease) both}
.insight-row:last-child{margin-bottom:0}
.insight-row p{margin:0}
.insight-row strong{color:var(--text)}
.i-ic{flex-shrink:0;width:23px;height:23px;border-radius:8px;display:grid;place-items:center;font-size:11px;font-weight:800}
.insight-row.warn .i-ic{background:var(--warn-dim);color:var(--warn)}
.insight-row.good .i-ic{background:var(--pos-dim);color:var(--pos)}
.insight-row.info .i-ic{background:var(--accent-dim);color:var(--accent3)}
.analytics-grid{display:grid;grid-template-columns:1fr 1.2fr 1fr;gap:13px;margin-top:13px}
.wd-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;align-items:end;height:150px}
.wd-col{display:grid;justify-items:center;gap:6px;height:100%;grid-template-rows:1fr auto auto}
.wd-bar-wrap{width:100%;height:100%;display:flex;align-items:flex-end;justify-content:center}
.wd-bar{width:14px;border-radius:6px 6px 3px 3px;transition:height 1s var(--spring)}
.wd-bar.up{background:linear-gradient(180deg,#8fd7a8,var(--pos));box-shadow:0 0 14px rgba(111,172,127,.4)}
.wd-bar.dn{background:linear-gradient(180deg,#e08a80,var(--neg));box-shadow:0 0 14px rgba(193,97,90,.4)}
.wd-col span{font:600 8.5px var(--f-mono);color:var(--text-faint);text-transform:uppercase}
.wd-col b{font:600 8px var(--f-mono)}
.setup-row{margin-bottom:13px}
.setup-row:last-child{margin-bottom:0}
.setup-top{display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-dim);margin-bottom:5px}
.setup-top b{font-family:var(--f-mono)}
.setup-row small{color:var(--text-faint);font-size:9.5px;display:block;margin-top:4px}
.track{height:6px;background:rgba(255,255,255,.05);border-radius:99px;overflow:hidden}
.track i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--accent),var(--accent3));transition:width 1.1s var(--spring)}
.ls-row{display:grid;grid-template-columns:44px 1fr 40px;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:12px}
.ls-row:last-child{border:0}
.ls-row span{color:var(--text-dim);font-weight:700}
.ls-row b{font-family:var(--f-mono);text-align:right}
.ls-row small{grid-column:1/-1;color:var(--text-faint);font-size:9.5px;margin-top:-6px}
.trade-list{display:grid}
.trade-row{display:grid;grid-template-columns:1fr auto;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.05);animation:rowIn .5s var(--ease) both}
.trade-row:last-child{border:0}
@keyframes rowIn{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}
.trade-row b{font-size:12.5px}.trade-row small{display:block;color:var(--text-faint);font-size:10px;margin-top:3px}
.row-thumb{width:32px;height:23px;object-fit:cover;border-radius:6px;border:1px solid var(--border);margin-right:10px;vertical-align:middle;cursor:pointer;transition:.25s var(--spring)}
.row-thumb:hover{transform:scale(1.6);border-color:var(--accent);box-shadow:0 10px 24px rgba(0,0,0,.6)}
.empty{padding:34px 8px;text-align:center;color:var(--text-faint);font-size:12px}
.tag{font:600 10.5px var(--f-mono);padding:5px 9px;border-radius:99px;background:var(--pos-dim);color:var(--pos);white-space:nowrap;box-shadow:0 0 12px rgba(111,172,127,.25);display:inline-flex;align-items:center;gap:5px}
.tag.loss{background:var(--neg-dim);color:var(--neg);box-shadow:0 0 12px rgba(193,97,90,.25)}
.tag.gold{background:var(--accent-dim);color:var(--accent3);box-shadow:0 0 12px rgba(200,144,63,.25)}
.all-trades{margin-top:0}
.table-wrap{overflow:auto}
.trades-table{width:100%;border-collapse:collapse;min-width:700px}
.trades-table th{text-align:left;color:var(--text-faint);font:700 10px var(--f-body);padding:0 10px 12px;text-transform:uppercase;letter-spacing:.05em}
.trades-table td{padding:13px 10px;border-top:1px solid rgba(255,255,255,.05);font-size:12.5px}
.tbl-thumb{width:40px;height:28px;object-fit:cover;border-radius:8px;border:1px solid var(--border);cursor:pointer;transition:.25s var(--spring);display:block}
.tbl-thumb:hover{transform:scale(1.5);border-color:var(--accent);box-shadow:0 12px 28px rgba(0,0,0,.65)}
.tbl-none{color:var(--text-faint);font-size:11px}
.delete{border:0;background:transparent;color:var(--neg);cursor:pointer;font:700 11px var(--f-body);opacity:.7;transition:.2s}
.delete:hover{opacity:1;text-shadow:0 0 12px rgba(193,97,90,.8)}
.lightbox{display:none;position:fixed;inset:0;z-index:600;background:rgba(3,4,10,.92);backdrop-filter:blur(14px);place-items:center;padding:30px;cursor:pointer}
.lightbox.open{display:grid}
.lightbox img{max-width:min(1000px,100%);max-height:86vh;border-radius:16px;border:1px solid var(--border-strong);box-shadow:0 60px 140px -30px rgba(0,0,0,.9);animation:dialogIn .4s var(--elastic) both}
.cal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}
.cal-head .month{font:600 15px var(--f-mono)}
.cal-nav{display:flex;gap:7px}
.cal-nav button,.news-daynav button{width:30px;height:30px;border-radius:9px;border:1px solid var(--border);background:rgba(255,255,255,.04);color:var(--text-dim);cursor:pointer;transition:.2s;font-family:var(--f-mono)}
.cal-nav button:hover,.news-daynav button:hover{border-color:var(--accent);color:var(--accent3)}
.calendarhead,.calendar{display:grid;grid-template-columns:repeat(7,1fr);gap:7px}
.calendarhead{margin-bottom:8px}
.calendarhead span{text-align:center;font:700 9.5px var(--f-body);color:var(--text-faint);text-transform:uppercase;letter-spacing:.05em}
.day{aspect-ratio:1;border-radius:13px;background:rgba(255,255,255,.04);border:1px solid var(--border);display:flex;flex-direction:column;justify-content:space-between;padding:8px;font-size:10px;transition:.3s var(--spring);animation:dayIn .4s var(--bounce) both;position:relative}
@keyframes dayIn{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
.day.pad{opacity:0;pointer-events:none;animation:none}
.day .num{font-weight:700;color:var(--text-faint)}
.day .pnl{font:600 9.5px var(--f-mono);align-self:flex-end}
.day.win{background:linear-gradient(155deg,rgba(111,172,127,.22),rgba(111,172,127,.02));border-color:rgba(111,172,127,.45)}
.day.win .pnl{color:var(--pos)}
.day.loss{background:linear-gradient(155deg,rgba(193,97,90,.22),rgba(193,97,90,.02));border-color:rgba(193,97,90,.45)}
.day.loss .pnl{color:var(--neg)}
.day.has-data{cursor:pointer}
.day.has-data:hover{transform:translateY(-5px) scale(1.07);z-index:2;box-shadow:0 22px 44px -10px rgba(0,0,0,.55)}
.day.today{box-shadow:0 0 0 2px var(--accent);animation:todayPulse 2s ease-in-out infinite}
@keyframes todayPulse{0%,100%{box-shadow:0 0 0 2px var(--accent)}50%{box-shadow:0 0 0 2px var(--accent),0 0 22px rgba(200,144,63,.65)}}
.legend{display:flex;gap:16px;margin-top:16px;font-size:11px;color:var(--text-dim);flex-wrap:wrap}
.legend span{display:flex;align-items:center;gap:6px}
.legend .sw{width:10px;height:10px;border-radius:3px}
.cal-tip{margin-top:14px;font-size:12px;color:var(--text-dim);line-height:1.6;padding:13px 14px;background:rgba(255,255,255,.03);border:1px solid var(--border);border-radius:12px}
.cal-tip b{color:var(--text)}
.day-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:16px}
.day-stat{background:rgba(255,255,255,.03);border:1px solid var(--border);border-radius:12px;padding:12px;text-align:center}
.day-stat b{font:600 16px var(--f-mono);display:block}
.day-stat span{font-size:9px;color:var(--text-faint);text-transform:uppercase;font-weight:700;letter-spacing:.05em}
.dm-note{font-size:12px;color:var(--text-dim);line-height:1.6;padding:13px 14px;background:rgba(255,255,255,.03);border:1px solid var(--border);border-radius:12px;margin-top:14px}
.dm-note b{color:var(--text)}
.habit-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.05)}
.habit-row:last-child{border:0}
.habit-row .name{font-size:12.5px;font-weight:800}
.habit-row .streak{font:500 10.5px var(--f-mono);color:var(--text-faint);margin-top:3px}
.habit-right{display:flex;align-items:center;gap:10px}
.habit-del{width:25px;height:25px;border-radius:8px;border:1px solid var(--border);background:rgba(255,255,255,.03);color:var(--text-faint);cursor:pointer;font-size:13px;opacity:.75;transition:.2s;display:grid;place-items:center;flex-shrink:0}
.habit-del:hover{opacity:1;color:var(--neg);border-color:var(--neg);background:var(--neg-dim)}
.habit-check{width:27px;height:27px;border-radius:9px;border:1.5px solid var(--border-strong);display:grid;place-items:center;transition:.35s var(--spring);color:transparent;font-size:12px;font-weight:800;flex-shrink:0;cursor:pointer}
.habit-check.done{background:linear-gradient(135deg,var(--pos),#28ba85);border-color:var(--pos);color:#04140d;transform:scale(1.12) rotate(6deg);box-shadow:0 0 18px rgba(111,172,127,.4)}
.habit-add{display:flex;gap:9px;margin-top:16px}
.habit-add input{flex:1;padding:11px 13px;border-radius:var(--r-sm);background:rgba(255,255,255,.04);border:1px solid var(--border);outline:none;color:var(--text);font:500 12.5px var(--f-body)}
.habit-add input:focus{border-color:var(--accent)}
.strat-add{display:flex;gap:9px;margin-bottom:18px}
.strat-add input{flex:1;padding:11px 13px;border-radius:var(--r-sm);background:rgba(255,255,255,.04);border:1px solid var(--border);outline:none;color:var(--text);font:500 12.5px var(--f-body)}
.strat-add input:focus{border-color:var(--accent)}
.strat-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:13px}
.strat-card{border:1px solid var(--border);background:rgba(255,255,255,.025);border-radius:var(--r);padding:18px;transition:.35s var(--spring);cursor:pointer;position:relative;overflow:hidden}
.strat-card:hover{transform:translateY(-4px);border-color:rgba(200,144,63,.45);box-shadow:0 24px 50px -18px rgba(200,144,63,.4)}
.strat-card h4{margin:0 0 4px;font-size:14px;font-weight:800}
.strat-card .sc-stats{display:flex;gap:14px;font:600 11px var(--f-mono);color:var(--text-faint);margin-top:12px}
.strat-del{position:absolute;top:10px;right:10px;width:24px;height:24px;border-radius:8px;border:1px solid transparent;background:transparent;color:var(--text-faint);cursor:pointer;opacity:0;transition:.2s;font-size:13px}
.strat-card:hover .strat-del{opacity:.7}
.strat-del:hover{color:var(--neg);border-color:var(--neg);background:var(--neg-dim);opacity:1!important}
.back-link{background:none;border:0;color:var(--accent3);font:700 12.5px var(--f-body);cursor:pointer;padding:0;margin-bottom:14px;display:inline-flex;gap:6px;transition:.2s}
.back-link:hover{text-shadow:0 0 12px rgba(249,200,95,.6)}
.cat-head{display:flex;justify-content:space-between;align-items:center;padding:13px 15px;border:1px solid var(--border);border-radius:14px;background:rgba(255,255,255,.025);cursor:pointer;transition:.25s;margin-bottom:9px}
.cat-head:hover{border-color:rgba(200,144,63,.4)}
.cat-head.open{border-radius:14px 14px 0 0;margin-bottom:0;border-color:rgba(200,144,63,.4)}
.cat-head .cn{font-weight:800;font-size:13px;display:flex;gap:9px;align-items:center}
.cat-head .cn small{color:var(--text-faint);font-weight:600}
.cat-head .cn svg{color:var(--accent3)}
.cat-body{border:1px solid var(--border);border-top:0;border-radius:0 0 14px 14px;padding:10px;margin-bottom:9px;background:rgba(255,255,255,.012)}
.sub-head{display:flex;justify-content:space-between;align-items:center;padding:10px 11px;border-radius:10px;cursor:pointer;font-size:12px;font-weight:700;color:var(--text-dim);transition:.2s}
.sub-head:hover{background:rgba(255,255,255,.04);color:var(--text)}
.pay-form{display:grid;grid-template-columns:1fr 1.1fr 1.1fr 1.1fr auto;gap:10px;margin-bottom:6px;align-items:end}
.pay-form input{padding:12px;border-radius:var(--r-sm);background:rgba(255,255,255,.04);border:1px solid var(--border);outline:none;color:var(--text);font:500 13px var(--f-body);transition:border-color .2s}
.pay-form input:focus{border-color:var(--accent)}
.news-daynav{display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:14px}
.news-daylabel{font:700 13px var(--f-body);min-width:200px;text-align:center}
.countdown{display:flex;align-items:center;justify-content:center;gap:9px;flex-wrap:wrap;padding:12px 14px;border-radius:14px;background:var(--accent-dim);border:1px solid rgba(200,144,63,.4);margin-bottom:14px;font-size:12px;color:var(--text-dim);text-align:center}
.countdown b{font:700 15px var(--f-mono);color:var(--accent3);font-variant-numeric:tabular-nums}
.countdown .cd-ev{color:var(--text);font-weight:700}
.news-row{display:grid;grid-template-columns:86px 10px 1fr auto;gap:11px;align-items:center;padding:11px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:12.5px;transition:.2s;border-radius:8px}
.news-row:last-child{border:0}
a.news-row:hover{background:rgba(255,255,255,.03)}
.news-row.past{opacity:.35;filter:grayscale(.7)}
.news-row.past:hover{opacity:.65}
.news-row .time{font:600 10.5px var(--f-mono);color:var(--text-dim)}
.news-row .imp{width:8px;height:8px;border-radius:50%}
.news-row .imp.high{background:var(--neg);box-shadow:0 0 10px var(--neg)}
.news-row .imp.medium{background:var(--warn);box-shadow:0 0 10px var(--warn)}
.news-row .ttl{font-weight:650}
.news-row .ttl small{display:block;color:var(--text-faint);font-size:10px;margin-top:2px;font-weight:500}
.news-row .ccy{font:700 10px var(--f-mono);padding:4px 8px;border-radius:8px;background:rgba(255,255,255,.05);border:1px solid var(--border)}
.dim-note{color:var(--text-faint);font-size:11.5px;margin:-8px 0 14px}
.settings-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px;align-items:start}
.set-row{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.05)}
.set-row:last-child{border:0}
.set-row label{font-size:12.5px;font-weight:700}
.set-row small{display:block;color:var(--text-faint);font-size:10.5px;margin-top:3px;font-weight:500}
.set-row input{width:170px;padding:9px 11px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid var(--border);outline:none;color:var(--text);font:600 12.5px var(--f-body);color-scheme:dark}
.set-row input:focus{border-color:var(--accent)}
.set-row .dd{width:170px}
.konto-row{display:flex;align-items:center;gap:14px;padding:4px 0 16px}
.avatar-big{width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--accent2));display:grid;place-items:center;font:800 17px var(--f-mono);color:#06070c;box-shadow:0 12px 30px -8px rgba(200,144,63,.55);flex-shrink:0}
.konto-row b{font-size:14px;display:block}
.konto-row small{color:var(--text-faint);font-size:10.5px}
.danger-zone{border-color:rgba(193,97,90,.3)!important}
input[type=number]::-webkit-outer-spin-button,input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
input[type=number]{-moz-appearance:textfield;appearance:textfield}
.dd{position:relative}
.dd-trig{width:100%;display:flex;justify-content:space-between;align-items:center;padding:12px;border-radius:var(--r-sm);background:rgba(255,255,255,.04);border:1px solid var(--border);font:600 12.5px var(--f-body);color:var(--text);cursor:pointer;transition:.2s;user-select:none}
.dd-trig:hover,.dd.open .dd-trig{border-color:var(--accent)}
.dd-trig svg{width:12px;height:12px;transition:transform .3s var(--spring);opacity:.6;flex-shrink:0}
.dd.open .dd-trig svg{transform:rotate(180deg);opacity:1;color:var(--accent3)}
.dd-menu{position:fixed;left:0;top:0;background:#161310;border:1px solid var(--border-strong);border-radius:14px;padding:6px;z-index:700;opacity:0;visibility:hidden;transform:translateY(-8px) scale(.97);transition:.22s var(--spring);box-shadow:0 24px 50px -16px rgba(0,0,0,.75);max-height:280px;overflow-y:auto}
.dd-menu.show{opacity:1;visibility:visible;transform:none}
.dd-opt{padding:10px 12px;border-radius:10px;font-size:12.5px;color:var(--text-dim);display:flex;align-items:center;gap:8px;transition:.2s;cursor:pointer}
.dd-opt:hover{background:rgba(200,144,63,.14);color:var(--text)}
.dd-opt.sel{color:var(--text);background:var(--accent-dim);font-weight:700}
.dd-opt.sel:after{content:'✓';margin-left:auto;color:var(--accent);font-size:10px}
.dt-pop{width:290px;padding:14px;max-height:420px;overflow-y:auto;z-index:800}
.dt-cal-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
.dt-cal-head .dt-month{font:700 13px var(--f-body)}
.dt-nav{width:27px;height:27px;border-radius:9px;border:1px solid var(--border);background:rgba(255,255,255,.05);color:var(--text-dim);cursor:pointer;display:grid;place-items:center;transition:.2s;font-family:var(--f-mono)}
.dt-nav:hover{background:var(--accent-dim);color:var(--accent3);border-color:var(--accent)}
.dt-weekdays{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;margin-bottom:5px}
.dt-weekdays span{text-align:center;font:800 8.5px var(--f-body);color:var(--text-faint);text-transform:uppercase}
.dt-days{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;min-height:0}
.dt-day{aspect-ratio:1;display:grid;place-items:center;border-radius:8px;font-size:11px;color:var(--text-dim);transition:.15s var(--spring);cursor:pointer;min-width:0}
.dt-day:hover{background:rgba(200,144,63,.16);color:#fff;transform:scale(1.1)}
.dt-day.pad{opacity:0;pointer-events:none}
.dt-day.today{color:var(--accent3);font-weight:800;box-shadow:0 0 0 1px rgba(200,144,63,.5) inset}
.dt-day.sel{background:linear-gradient(135deg,var(--accent),var(--accent2));color:#06070c;font-weight:800}
.dt-time{display:flex;gap:8px;align-items:center;margin-top:11px;padding-top:11px;border-top:1px solid rgba(255,255,255,.06)}
.dt-time input{flex:1;background:rgba(255,255,255,.04);border:1px solid var(--border);border-radius:10px;padding:8px;color:var(--text);font:600 13px var(--f-mono);text-align:center;outline:none}
.dt-time input:focus{border-color:var(--accent)}
.dt-apply{width:100%;margin-top:11px;justify-content:center;padding:10px}
.modal{display:none;position:fixed;inset:0;background:rgba(3,4,10,.78);backdrop-filter:blur(16px);z-index:100;place-items:center;padding:20px}
.modal.open{display:grid}
.dialog{width:min(640px,100%);max-height:90vh;overflow:auto;background:#100e0b;border:1px solid var(--border-strong);border-radius:20px;padding:24px;box-shadow:0 40px 100px -20px rgba(0,0,0,.85);animation:dialogIn .5s var(--elastic) both}
@keyframes dialogIn{from{opacity:0;transform:translateY(30px) scale(.94)}to{opacity:1;transform:none}}
.dialog-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
.dialog h3{margin:0;font:700 25px var(--f-display);letter-spacing:-.02em;background:linear-gradient(100deg,var(--text),var(--accent3));-webkit-background-clip:text;background-clip:text;color:transparent}
.close{background:rgba(255,255,255,.05);color:var(--text-dim);border:1px solid var(--border);width:31px;height:31px;border-radius:10px;cursor:pointer;font-size:14px;transition:.2s;flex-shrink:0}
.close:hover{color:#fff;border-color:var(--border-strong)}
.pv-strip{display:flex;align-items:center;gap:10px;padding:13px 16px;border-radius:14px;background:linear-gradient(135deg,rgba(200,144,63,.1),rgba(255,255,255,.02));border:1px solid rgba(200,144,63,.3);margin-bottom:18px}
.pv-asset{font:700 15px var(--f-mono);letter-spacing:.04em}
.pv-dir{font:800 9.5px var(--f-body);text-transform:uppercase;letter-spacing:.07em;padding:4px 10px;border-radius:99px;background:var(--pos-dim);color:var(--pos)}
.pv-dir.short{background:var(--neg-dim);color:var(--neg)}
.pv-pnl{margin-left:auto;font:600 19px var(--f-mono);transition:.2s}
.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}
.field{display:grid;gap:7px}.field.full{grid-column:1/-1}
.field label{font-size:10px;font-weight:700;color:var(--text-dim);text-transform:uppercase;letter-spacing:.07em}
.field input{width:100%;padding:12px;border-radius:var(--r-sm);background:rgba(255,255,255,.04);border:1px solid var(--border);outline:none;color:var(--text);font:500 13px var(--f-body);transition:border-color .2s,box-shadow .2s}
.field input:focus{border-color:var(--accent);box-shadow:0 0 0 4px var(--accent-dim)}
.seg-dir{display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--border);border-radius:var(--r-sm);overflow:hidden;background:rgba(255,255,255,.03)}
.seg-dir button{border:0;background:transparent;padding:12px;font:800 12.5px var(--f-body);color:var(--text-dim);transition:.25s var(--spring);cursor:pointer}
.seg-dir button.sel.long{background:linear-gradient(135deg,var(--pos),#28ba85);color:#04140d;box-shadow:0 8px 22px -8px rgba(111,172,127,.6)}
.seg-dir button.sel.short{background:linear-gradient(135deg,var(--neg),#a8434a);color:#1a0506;box-shadow:0 8px 22px -8px rgba(193,97,90,.6)}
.m-chips{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}
.m-chip{padding:7px 13px;border:1px solid var(--border);border-radius:99px;font-size:11px;color:var(--text-dim);transition:.3s var(--spring);cursor:pointer;user-select:none}
.m-chip:hover{border-color:var(--border-strong);color:var(--text)}
.m-chip.sel{border-color:var(--accent);color:#fff;background:var(--accent-dim);transform:scale(1.06)}
.img-drop{border:1.5px dashed var(--border-strong);border-radius:14px;background:rgba(255,255,255,.02);position:relative;transition:.25s;cursor:pointer;overflow:hidden}
.img-drop:hover,.img-drop.drag{border-color:var(--accent);background:var(--accent-dim)}
.img-drop-inner{padding:22px;text-align:center;font-size:12px;font-weight:700;color:var(--text-dim)}
.img-drop-inner small{display:block;margin-top:5px;font-weight:500;font-size:10.5px;color:var(--text-faint)}
.img-prev{width:100%;max-height:190px;object-fit:cover;border-radius:12px;display:block}
.img-remove{position:absolute;top:8px;right:8px;width:26px;height:26px;border-radius:8px;border:0;background:rgba(5,5,5,.75);color:#fff;cursor:pointer;font-size:13px;backdrop-filter:blur(6px);z-index:2}
.form-actions{display:flex;justify-content:flex-end;gap:9px;margin-top:20px}
.toast{position:fixed;right:22px;bottom:22px;padding:14px 18px;border:1px solid var(--border-strong);background:rgba(17,15,12,.92);backdrop-filter:blur(15px);color:var(--text);border-radius:var(--r-sm);font-size:12.5px;font-weight:800;transform:translateY(160%) scale(.9);opacity:0;transition:.55s var(--elastic);z-index:300;display:flex;align-items:center;gap:10px;overflow:hidden}
.toast.show{transform:none;opacity:1}
.toast .t-dot{width:8px;height:8px;border-radius:50%;background:var(--pos);box-shadow:0 0 10px var(--pos);animation:blink 1.4s ease-in-out infinite}
.toast:after{content:'';position:absolute;left:0;bottom:0;height:2.5px;width:100%;background:linear-gradient(90deg,var(--accent),var(--accent3))}
.toast.show:after{animation:toastBar 2.4s linear forwards}
@keyframes toastBar{from{width:100%}to{width:0}}
.view-in{animation:viewIn .5s var(--ease) both}
@keyframes viewIn{from{opacity:0;transform:translateY(12px) scale(.99)}to{opacity:1;transform:none}}
.checkout{display:none;position:fixed;inset:0;z-index:400;background:rgba(3,4,10,.82);backdrop-filter:blur(20px);place-items:center;padding:20px}
.checkout.open{display:grid}
.co-box{width:min(920px,100%);max-height:92vh;overflow:auto;background:#100e0b;border:1px solid var(--border-strong);border-radius:22px;display:grid;grid-template-columns:1fr 1fr;box-shadow:0 60px 140px -30px rgba(0,0,0,.85);animation:dialogIn .5s var(--elastic) both}
.co-summary{background:linear-gradient(160deg,rgba(200,144,63,.12),rgba(10,10,10,.4));padding:32px 28px;border-right:1px solid var(--border);position:relative}
.co-summary .close{position:absolute;top:16px;right:16px}
.co-plan-name{font-size:11px;color:var(--text-faint);text-transform:uppercase;letter-spacing:.08em;font-weight:700;margin-bottom:8px}
.co-plan-title{font:700 27px var(--f-display);letter-spacing:-.02em;margin:0 0 14px}
.co-trial-tag{display:inline-flex;background:var(--pos-dim);color:var(--pos);font-size:11px;font-weight:800;padding:5px 12px;border-radius:99px;margin-bottom:18px}
.co-price-row{display:flex;align-items:baseline;gap:8px;margin-bottom:20px}
.co-price-row b{font:600 36px var(--f-mono)}
.co-price-row span{color:var(--text-faint);font-size:12.5px}
.co-line{display:flex;justify-content:space-between;font-size:12.5px;color:var(--text-dim);padding:10px 0;border-bottom:1px solid rgba(255,255,255,.06)}
.co-line b{color:var(--text)}
.co-line.total{border-bottom:none;padding-top:16px;font-size:14px;font-weight:800;color:var(--text)}
.co-badge{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--text-dim);margin-top:22px}
.co-badge svg{width:15px;height:15px;color:var(--pos);flex-shrink:0}
.co-form{padding:30px 28px;display:flex;flex-direction:column;min-height:640px}
.co-form h3{font-size:15px;font-weight:800;margin:0 0 16px}
.pm-tabs{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;margin-bottom:20px}
.pm-tab{border:1px solid var(--border);border-radius:11px;padding:10px 4px;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:9px;font-weight:700;color:var(--text-faint);transition:.25s var(--spring);background:rgba(255,255,255,.02);cursor:pointer;user-select:none}
.pm-tab svg{width:18px;height:18px}
.pm-tab.sel{border-color:var(--accent);background:var(--accent-dim);color:var(--accent3)}
.pm-tab:not(.sel):hover{background:rgba(255,255,255,.05);color:var(--text-dim)}
.pm-panels{flex:1}
.pm-panel{display:none;min-height:330px}
.pm-panel.show{display:block;animation:panelIn .35s var(--ease) both}
@keyframes panelIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.pm-alt{text-align:center;padding:28px 10px;border:1.5px dashed var(--border-strong);border-radius:14px;background:rgba(255,255,255,.02);min-height:330px;display:flex;flex-direction:column;align-items:center;justify-content:center}
.pm-alt svg{width:28px;height:28px;color:var(--accent3);margin-bottom:10px}
.pm-alt p{font-size:12.5px;color:var(--text-dim);margin:0 0 4px}
.pm-alt small{font-size:11px;color:var(--text-faint)}
.co-card{border-radius:14px;background:linear-gradient(135deg,#1a1610,#0c0a08);border:1px solid rgba(200,144,63,.3);padding:18px;margin-bottom:18px;position:relative;overflow:hidden;height:118px}
.co-card:before{content:'';position:absolute;inset:-2px;background:linear-gradient(120deg,transparent,rgba(200,144,63,.25),transparent);animation:sweepX 3.5s linear infinite}
.co-card .chip{width:34px;height:24px;border-radius:5px;background:linear-gradient(135deg,var(--accent3),var(--accent));margin-bottom:16px;position:relative;z-index:1}
.co-card .cnum{font:500 15px var(--f-mono);letter-spacing:.1em;position:relative;z-index:1}
.co-card .cbot{display:flex;justify-content:space-between;margin-top:10px;font-size:9.5px;color:var(--text-faint);text-transform:uppercase;position:relative;z-index:1}
.co-field{margin-bottom:13px}
.co-field label{display:block;font-size:10.5px;color:var(--text-dim);font-weight:700;margin-bottom:6px}
.co-field input{width:100%;border:1px solid var(--border);border-radius:var(--r-sm);padding:12px 13px;background:rgba(255,255,255,.04);font:500 13px var(--f-body);color:var(--text);outline:none;transition:border-color .2s,box-shadow .2s}
.co-field input:focus{border-color:var(--accent);box-shadow:0 0 0 4px var(--accent-dim)}
.co-row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.co-pay{width:100%;margin-top:8px}
.co-lock{display:flex;align-items:center;justify-content:center;gap:6px;font-size:10.5px;color:var(--text-faint);margin-top:14px;text-align:center}
.co-lock svg{width:12px;height:12px;flex-shrink:0}
.spinner{width:18px;height:18px;border-radius:50%;border:2.5px solid rgba(6,7,12,.25);border-top-color:#06070c;animation:spin .7s linear infinite;display:none}
@keyframes spin{to{transform:rotate(360deg)}}
.co-pay.loading .spinner{display:inline-block}
.co-pay.loading #coPayLabel{display:none}
.co-success{display:none;text-align:center;padding:60px 20px}
.co-success.show{display:block}
.checkmark{width:74px;height:74px;border-radius:50%;background:linear-gradient(135deg,var(--pos),#28ba85);display:grid;place-items:center;margin:0 auto 22px;box-shadow:0 0 50px rgba(111,172,127,.5);animation:ckPop .5s var(--bounce) both}
.checkmark svg{width:32px;height:32px}
@keyframes ckPop{from{transform:scale(0)}to{transform:scale(1)}}
.co-success h3{font:700 25px var(--f-display);letter-spacing:-.02em;margin:0 0 10px}
.co-success p{color:var(--text-dim);font-size:13px;margin:0 0 26px}
.confetti{position:fixed;width:9px;height:9px;z-index:999;pointer-events:none;top:0;left:0}
@media(max-width:900px){.nav-links{display:none}.hero{grid-template-columns:1fr;padding-top:50px;gap:45px}.cards,.plans,.settings-grid,.testi-grid{grid-template-columns:1fr}.strip-inner{display:block}.strip strong{display:block;margin-top:8px}.app-shell{display:block}.side{position:sticky;top:0;width:100%;height:auto;z-index:50;padding:10px 15px;flex-direction:row;align-items:center;gap:12px;overflow:auto;border-right:0;border-bottom:1px solid var(--border)}.side .brand{padding:0;flex:none}.side nav{flex-direction:row;gap:4px;flex:none}.nav-btn{width:auto;white-space:nowrap;padding:8px 11px}.nav-btn span.lbl{display:none}.nav-btn svg{opacity:1}.nav-btn:hover{transform:none}.side-bottom{display:none}.main{padding:20px}.metrics{grid-template-columns:1fr 1fr}.dashboard-grid,.analytics-grid{grid-template-columns:1fr}.co-box{grid-template-columns:1fr}.co-summary{border-right:0;border-bottom:1px solid var(--border)}.co-form{min-height:0}.pm-panel,.pm-alt{min-height:0}.pay-form{grid-template-columns:1fr 1fr}}
@media(max-width:480px){h1{font-size:44px}.hero-actions .btn{width:100%}.metric strong{font-size:17px}.app-top h2{font-size:25px}.form-grid{grid-template-columns:1fr}.field.full{grid-column:auto}.cta{padding:44px 18px}.pm-tabs{grid-template-columns:repeat(3,1fr)}}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.001ms!important;transition-duration:.001ms!important}}
</style>
<style id="auth-profile-ui">
.profile-btn{width:38px;height:38px;border-radius:50%;border:1px solid rgba(200,144,63,.55);background:linear-gradient(135deg,var(--accent),var(--accent2));color:#06070c;font:800 13px var(--f-mono);cursor:pointer;display:grid;place-items:center;box-shadow:0 10px 24px -8px rgba(200,144,63,.6);transition:transform .25s var(--spring)}
.profile-btn:hover{transform:scale(1.07)}
.profile-dialog{width:min(860px,100%)}
.profile-body{max-height:64vh;overflow-y:auto;padding-right:4px}
.profile-foot{margin-top:18px;padding-top:16px;border-top:1px solid var(--border);display:flex;justify-content:flex-end}
#profileModal .settings-grid{grid-template-columns:1fr 1fr}
@media(max-width:720px){#profileModal .settings-grid{grid-template-columns:1fr}}
.auth-modal{display:none;position:fixed;inset:0;z-index:900;background:rgba(3,4,10,.86);backdrop-filter:blur(18px);place-items:center;padding:20px}
.auth-modal.open{display:grid}
.auth-card{width:min(430px,100%);border:1px solid var(--border-strong);background:linear-gradient(180deg,rgba(18,16,13,.96),rgba(8,7,6,.97));border-radius:24px;padding:32px;box-shadow:0 70px 140px -45px #000;animation:dialogIn .5s var(--elastic) both}
.auth-brand{display:flex;gap:12px;align-items:center;margin-bottom:25px}
.auth-card h2{font:700 27px/1.1 var(--f-display);letter-spacing:-.03em;margin:0 0 9px}
.auth-card>p{color:var(--text-dim);font-size:12.5px;line-height:1.55;margin:0 0 22px}
.auth-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:5px;background:rgba(255,255,255,.035);border:1px solid var(--border);border-radius:11px;margin-bottom:18px}
.auth-tabs button{border:0;border-radius:8px;padding:9px;font:700 11.5px var(--f-body);background:transparent;color:var(--text-dim);cursor:pointer}
.auth-tabs button.active{background:rgba(200,144,63,.14);color:var(--accent3)}
.auth-card label{display:block;font:700 10px var(--f-body);text-transform:uppercase;letter-spacing:.06em;color:var(--text-dim);margin-bottom:12px}
.auth-card input{width:100%;margin-top:6px;padding:12px 13px;border-radius:11px;border:1px solid var(--border);background:rgba(255,255,255,.035);color:var(--text);outline:0;font:500 13px var(--f-body);box-sizing:border-box}
.auth-card input:focus{border-color:var(--accent)}
.auth-submit{width:100%;margin-top:5px}
.auth-forgot{width:100%;border:0;background:none;color:var(--text-dim);font:600 11px var(--f-body);cursor:pointer;margin-top:11px}
.oauth-btn{width:100%;margin-top:8px;padding:11px 13px;border-radius:11px;border:1px solid var(--border);background:rgba(255,255,255,.025);color:var(--text);font:700 11.5px var(--f-body);cursor:pointer}
.oauth-btn:hover{border-color:var(--accent);background:rgba(200,144,63,.08)}
.auth-msg{min-height:17px;margin:12px 0 0;font-size:11px;line-height:1.45;color:var(--warn)}
.auth-note{display:block;margin-top:12px;color:var(--text-faint);font-size:9.5px;line-height:1.45}
.img-prev-wrap{position:relative;border-radius:12px;overflow:hidden;border:1px solid var(--border);background:rgba(255,255,255,.02)}
.img-prev-icon{position:absolute;inset:0;display:grid;place-items:center;color:var(--text-faint);pointer-events:none}
.img-prev-icon svg{width:36px;height:36px}
.img-prev{width:100%;max-height:190px;object-fit:cover;display:block;position:relative;z-index:1}
.img-remove{position:absolute;top:8px;right:8px;width:26px;height:26px;border-radius:8px;border:0;background:rgba(5,5,5,.75);color:#fff;cursor:pointer;font-size:13px;backdrop-filter:blur(6px);z-index:3}
.dt-pop{max-height:420px;overflow-y:auto}
.dt-days{min-height:0}
.dt-day{min-width:0;font-size:11px}
</style>
</head><body>
<div class="vignette"></div>
<div id="cArrow"><svg viewBox="0 0 24 24"><path d="M4 2 L20 12 L12.6 13.6 L9.2 21.2 Z" fill="#f9c85f" stroke="#0a0908" stroke-width="1.5" stroke-linejoin="round"/></svg></div>

<!-- ============ LANDING ============ -->
<div class="landing" id="landing"><div class="wrap">
<nav class="nav"><div class="brand"><div class="coin-wrap" id="coinWrapLp"><div class="coin" id="coinLp"><div class="rim"></div><div class="face"><div class="glyph"><svg viewBox="0 0 24 24" fill="none" stroke="#14151d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16l6-7 4 4 6-8"/><path d="M15 5h5v5"/></svg></div></div><div class="sheen"></div></div></div><div><span class="logo-wordmark">TradeVault</span><small class="logo-sub">LEDGER · EST. TODAY</small></div></div>
<div class="nav-links"><a href="#features">Features</a><a href="#pricing">Preise</a><button class="btn ghost" onclick="openApp()">Zum Journal</button><button class="btn ghost" id="navLoginBtn" onclick="openAuth()">Login</button></div></nav>
<section class="hero"><div><div class="hero-badge"><i class="pulse-dot"></i>Dein Edge beginnt mit Klarheit</div><h1>Trade weniger.<br><span class="grad">Versteh mehr.</span></h1><p class="lead">Das Trading-Journal, das aus jedem Trade einen klaren nächsten Schritt macht. Erkenne Muster, schütze dein Risiko und baue echte Konsistenz auf.</p><div class="hero-actions"><button class="btn primary" onclick="openCheckout('pro')">1 Monat kostenlos starten →</button><a class="btn ghost" href="#features">Features entdecken</a></div><div class="note">Karte hinterlegen, 30 Tage 0€, danach jederzeit kündbar</div></div>
<div class="terminal" id="heroPreview" data-tilt="7"><div class="glare"></div><div class="bar"><i class="dot"></i><i class="dot"></i><i class="dot"></i></div><div class="board"><div class="board-title"><span>DEIN PERFORMANCE-SNAPSHOT</span><b>● LIVE</b></div><div class="mini-stats"><div class="mini"><span>Netto P&L</span><strong class="pos">+2.840€</strong></div><div class="mini"><span>Winrate</span><strong>68%</strong></div><div class="mini"><span>Profit Factor</span><strong>2.40</strong></div></div><div class="chart"><svg viewBox="0 0 480 130" preserveAspectRatio="none"><defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#6fac7f" stop-opacity=".3"/><stop offset="1" stop-color="#6fac7f" stop-opacity="0"/></linearGradient></defs><path d="M0 110 L45 98 L80 104 L123 77 L165 88 L210 68 L255 75 L297 41 L338 53 L381 28 L426 35 L480 8 L480 130 L0 130Z" fill="url(#area)" stroke="none"/><path class="line" d="M0 110 L45 98 L80 104 L123 77 L165 88 L210 68 L255 75 L297 41 L338 53 L381 28 L426 35 L480 8" fill="none" stroke="#6fac7f" stroke-width="2.6"/></svg></div><div class="insight"><span class="spark">✦</span><span><b>AI Insight:</b> Deine Breakout-Setups laufen aktuell deutlich stabiler als Reversal-Trades.</span></div></div></div></section></div>
<div class="strip"><div class="wrap strip-inner"><span>Ein Journal ist kein Garant für Gewinne — aber es macht deine Entscheidungen sichtbar.</span><strong>PLAN → EXECUTE → REVIEW → IMPROVE</strong></div></div>
<div class="wrap">
<section class="section reveal" id="features"><div class="section-head"><span class="eyebrow-tag">Features</span><h2>Dein Trading verdient mehr als ein Spreadsheet.</h2><p>Erfassung, Analyse und Routinen in einem Workspace, der sich anfühlt wie ein Profi-Tool.</p></div><div class="cards">
<article class="feature" data-tilt="6"><div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg></div><h3>Performance Dashboard</h3><p>Netto P&L, Winrate, Profit Factor und Equity-Kurve — ein Blick reicht für den kompletten Überblick.</p></article>
<article class="feature" data-tilt="6"><div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg></div><h3>TradeScore Radar</h3><p>Fünf Dimensionen deines Tradings in einem Score: Winrate, Profit Faktor, Konsistenz, Disziplin, Risiko.</p></article>
<article class="feature" data-tilt="6"><div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></div><h3>Trading-Kalender</h3><p>Heatmap deiner Gewinn- und Verlusttage. Tippe auf einen Tag für die komplette Tages-Analyse.</p></article>
<article class="feature" data-tilt="6"><div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg></div><h3>Habit Tracker</h3><p>Stop-Loss gesetzt? Plan befolgt? Baue Streaks für die Disziplin auf, die über Gewinn und Verlust entscheidet.</p></article>
<article class="feature" data-tilt="6"><div class="icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5V4.5A2 2 0 016 2.5h14v17"/><path d="M8 7h6M8 11h8"/></svg></div><h3>Live News-Feed</h3><p>Echte Markt-News und Wirtschaftsevents direkt im Journal — damit dich nichts mehr kalt erwischt.</p></article>
<article class="feature" data-tilt="6"><div class="icon">✦</div><h3>AI Insights</h3><p>Erkennt Verlustserien, dein bestes Setup und deinen schwächsten Wochentag — automatisch aus deinen Daten.</p></article>
</div></section>
<section class="section reveal" id="reviews"><div class="section-head"><span class="eyebrow-tag">Community</span><h2>Was Trader sagen</h2><div class="rating-line"><span class="stars">★★★★★</span><b>4,9 / 5</b>· 2.100+ Trader</div></div>
<div class="testi-grid">
<div class="testi-card"><div class="testi-stars">★★★★★</div><p>"Seit ich jeden Trade tagge, sehe ich schwarz auf weiß, dass FOMO-Trades mich 400€ im Monat kosten. Aufgehört, sofort besser."</p><div class="testi-user"><div class="testi-avatar">M</div><div><div class="testi-name">Marco K.</div><div class="testi-role">Krypto-Trader</div></div></div></div>
<div class="testi-card"><div class="testi-stars">★★★★★</div><p>"Der TradeScore hat mir gezeigt, dass mein Breakout-Setup 3x besser läuft als alles andere. Hab mein Trading komplett darauf fokussiert."</p><div class="testi-user"><div class="testi-avatar">L</div><div><div class="testi-name">Lena F.</div><div class="testi-role">Forex-Trader</div></div></div></div>
<div class="testi-card"><div class="testi-stars">★★★★★</div><p>"Endlich kein Excel-Chaos mehr. Der Kalender zeigt mir sofort, dass ich montags konstant verliere. Trade ich einfach nicht mehr."</p><div class="testi-user"><div class="testi-avatar">D</div><div><div class="testi-name">David R.</div><div class="testi-role">Aktien-Trader</div></div></div></div>
</div></section>
<section class="section reveal" id="pricing"><div class="section-head"><span class="eyebrow-tag">Preise</span><h2>1 Monat Pro komplett kostenlos.</h2><p>Karte hinterlegen, 30 Tage alle Pro-Features testen. Kein Abzug, kein Risiko — jederzeit kündbar.</p></div>
<div class="plans"><div class="plan" data-tilt="5"><div class="pname">Starter</div><div class="pprice"><b>0€</b><span>/ Monat</span></div><p class="pdesc">Für den Einstieg ins strukturierte Journaling.</p><ul><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>Bis zu 30 Trades / Monat</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>Dashboard & Equity-Kurve</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>Trading-Kalender</li></ul><button class="btn ghost" onclick="openApp()">Kostenlos starten</button></div>
<div class="plan featured" data-tilt="5"><div class="pname">Pro</div><div class="pprice"><b>19€</b><span>/ Monat, nach Testphase</span></div><p class="pdesc">1 Monat gratis testen. Für Trader, die Fehler nicht wiederholen wollen.</p><ul><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>Unbegrenzte Trades</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>TradeScore Radar</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>Habit Tracker & Streaks</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>Live News & Strategien</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>AI Insights & Analytics</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>Chart-Screenshots & CSV Export</li></ul><button class="btn primary" onclick="openCheckout('pro')">1 Monat gratis testen →</button></div>
<div class="plan" data-tilt="5"><div class="pname">Elite</div><div class="pprice"><b>49€</b><span>/ Monat</span></div><p class="pdesc">Für Prop-Firm-Trader und alle mit hohem Volumen.</p><ul><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>Alles aus Pro</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>Multi-Konto-Verwaltung</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>Priorisierter Support</li><li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>Frühzugang zu Features</li></ul><button class="btn ghost" onclick="openCheckout('elite')">Elite wählen</button></div></div></section>
<section class="cta reveal"><h2>Weniger Lärm. Mehr Prozess.</h2><p>Starte dein persönliches Trading-Journal direkt im Browser.</p><button class="btn primary" onclick="openCheckout('pro')">Jetzt kostenlos starten →</button></section>
<footer class="footer"><span>© 2026 TradeVault</span><span>Trading birgt Risiko. Keine Finanzberatung.</span></footer></div></div>

<!-- ============ APP ============ -->
<div class="app" id="app"><div class="app-shell">
<aside class="side"><div class="brand"><div class="coin-wrap" id="coinWrap"><div class="coin" id="coin"><div class="rim"></div><div class="face"><div class="glyph"><svg viewBox="0 0 24 24" fill="none" stroke="#14151d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16l6-7 4 4 6-8"/><path d="M15 5h5v5"/></svg></div></div><div class="sheen"></div></div></div><div><span class="logo-wordmark">TradeVault</span><small class="logo-sub">LEDGER · EST. TODAY</small></div></div>
<nav>
<button class="nav-btn active" data-view="dashboard"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg><span class="lbl">Dashboard</span></button>
<button class="nav-btn" data-view="trades"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h10"/></svg><span class="lbl">Trades</span></button>
<button class="nav-btn" data-view="kalender"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg><span class="lbl">Kalender</span></button>
<button class="nav-btn" data-view="strategien"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5V4.5A2 2 0 016 2.5h14v17"/><path d="M8 7h6M8 11h8"/></svg><span class="lbl">Strategien</span><span class="nav-lock" data-lock><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></span></button>
<button class="nav-btn" data-view="habits"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg><span class="lbl">Habits</span></button>
<button class="nav-btn" data-view="analytics"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18M8 17V9m5 8V5m5 12v-6"/></svg><span class="lbl">Analytics</span><span class="nav-lock" data-lock><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></span></button>
<button class="nav-btn" data-view="auszahlungen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/></svg><span class="lbl">Auszahlungen</span><span class="nav-lock" data-lock><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></span></button>
<button class="nav-btn" data-view="news"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5V4.5A2 2 0 016 2.5h14v17H6a2 2 0 01-2-2z"/><path d="M8 7h6M8 11h8"/></svg><span class="lbl">News</span><span class="nav-lock" data-lock><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></span></button>

</nav>
<div class="side-bottom"><div class="mini-ring" id="miniRing" style="--sc:0"><span id="miniScore">—</span></div><small>TradeScore</small><br><span class="plan-chip" id="planChip">STARTER</span></div></aside>
<main class="main"><div class="app-top"><div><h2 id="viewTitle">Dein Journal</h2><p id="today"></p></div><div style="display:flex;gap:9px;align-items:center"><button class="profile-btn" id="profileBtn" onclick="openProfile()"><span id="profileInitials">TV</span></button><button class="btn ghost" onclick="exportCSV()"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16"/></svg>Export</button><button class="btn primary" onclick="openModal()"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>Trade erfassen</button></div></div>

<section id="dashboard" class="view-in"><div class="metrics">
<div class="metric" data-tilt="3"><span>Netto P&L</span><strong id="net">0,00€</strong><small id="netHint">Noch keine Daten</small></div>
<div class="metric" data-tilt="3"><span>Winrate</span><strong id="win">0%</strong><small id="winHint">0 von 0 Trades</small></div>
<div class="metric" data-tilt="3"><span>Profit Factor</span><strong id="pf">—</strong><small>Gewinne / Verluste</small></div>
<div class="metric" data-tilt="3"><span>Bester Trade</span><strong id="best">—</strong><small id="bestHint">Noch keine Daten</small></div>
<div class="metric" data-tilt="3"><span>Streak</span><strong id="streak">0 Tage</strong><small>Handelstage in Folge</small></div></div>
<div class="dashboard-grid"><div class="panel"><h3>Kumulierte P&L-Kurve <span class="chip-pro">EQUITY</span></h3><div class="big-chart" id="chartPanel"></div></div>
<div class="right-col"><div class="panel" data-tilt="3"><h3>TradeScore Radar <span class="chip-pro">PRO</span></h3><div class="radar-wrap" id="radarWrap"><div class="radar-sweep"></div><svg id="radarSvg" viewBox="0 0 360 300"></svg><div class="radar-center"><b id="radarScore">—</b><small>TRADESCORE</small></div></div><div class="radar-hint" id="radarHint"></div></div>
<div class="panel"><h3>Letzte Trades</h3><div class="trade-list" id="recent"></div></div></div></div></section>

<section class="all-trades" id="trades" hidden><div class="panel"><h3>Alle gespeicherten Trades</h3><div class="table-wrap"><table class="trades-table"><thead><tr><th>Asset</th><th>Chart</th><th>Datum</th><th>Richtung</th><th>Setup</th><th>P&L</th><th></th></tr></thead><tbody id="table"></tbody></table></div><div class="empty" id="tableEmpty">Noch keine Trades gespeichert. Erfasse deinen ersten Trade.</div></div></section>

<section id="kalender" hidden><div class="panel"><div class="cal-head"><h3 style="margin:0">Trading-Kalender</h3><div class="cal-nav"><button id="calPrev">‹</button><button id="calNext">›</button></div></div><div class="month" id="calTitle" style="margin-bottom:14px"></div><div class="calendarhead"><span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span></div><div class="calendar" id="calGrid"></div><div class="legend"><span><i class="sw" style="background:rgba(111,172,127,.5)"></i>Gewinntag</span><span><i class="sw" style="background:rgba(193,97,90,.5)"></i>Verlusttag</span><span><i class="sw" style="background:rgba(255,255,255,.12)"></i>Kein Trade</span></div><div class="cal-tip" id="calTip"></div></div></section>

<section id="strategien" hidden><div class="panel"><h3>Deine Strategien <span class="chip-pro">PRO</span></h3>
<div class="strat-add"><input id="stratInput" placeholder="Neue Strategie, z. B. Breakout, News-Fade, ICT Silver Bullet …" maxlength="50"><button class="btn primary" id="stratAddBtn">Hinzufügen</button></div>
<div id="stratBody"></div></div></section>

<section id="habits" hidden><div class="panel"><h3>Accountability Tracker <span class="chip-pro">STREAKS</span></h3><div id="habitList"></div><div class="habit-add"><input id="habitInput" placeholder="Neue Habit, z. B. Max. 3 Trades pro Tag" maxlength="50"><button class="btn primary" onclick="addHabit()">Hinzufügen</button></div></div></section>

<section id="analytics" hidden><div class="panel"><h3>AI Insights <span class="chip-beta">BETA</span></h3><div id="insightList"></div></div>
<div class="analytics-grid"><div class="panel"><h3>Wochentage</h3><div class="wd-grid" id="weekdayBars"></div></div>
<div class="panel"><h3>Top Setups</h3><div id="setupBars"></div></div>
<div class="panel"><h3>Long / Short</h3><div id="lsSplit"></div></div></div></section>

<section id="auszahlungen" hidden><div class="panel"><h3>Auszahlungen <span class="chip-pro">PRO</span></h3>
<div class="pay-form">
<input id="payAmount" type="number" step="0.01" min="1" placeholder="Betrag €">
<div id="ddPayMethod"></div>
<div id="ddPayStatus"></div>
<input id="payDate" type="text" placeholder="Datum (TT.MM.JJJJ)" maxlength="10" inputmode="numeric">
<button class="btn primary" id="payAddBtn">Eintragen</button></div>
<div id="paySummary" style="margin:10px 0 6px"></div>
<div class="trade-list" id="payList"></div></div></section>

<section id="news" hidden><div class="panel"><h3>Live Markt-News <span class="chip-pro">LIVE</span></h3>
<div class="news-daynav"><button id="newsDayPrev" type="button">‹</button><div class="news-daylabel" id="newsDayLabel">Heute</div><button id="newsDayNext" type="button">›</button></div>
<div class="countdown" id="newsCountdown" hidden></div>
<p class="dim-note" id="newsSource">Lade Wirtschaftskalender …</p>
<div id="newsList"><div class="empty">Lade Events …</div></div><button class="btn ghost" id="newsRefresh" style="margin-top:16px"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 11-2.64-6.36M21 3v6h-6"/></svg>Aktualisieren</button></div></section>


</main></div></div>
<div class="modal" id="profileModal"><div class="dialog profile-dialog"><div class="dialog-head"><h3 id="profileTitle">Konto &amp; Einstellungen</h3><button class="close" onclick="closeProfile()">✕</button></div><div class="profile-body"><div class="settings-grid">
<div class="panel"><h3>Konto & Profil</h3><div class="konto-row"><div class="avatar-big" id="avatarBig">TV</div><div><b id="kontoNameView">Trader</b><small id="kontoMailView">Keine E-Mail hinterlegt</small></div></div>
<div class="set-row"><div><label>Name</label><small>Wird in deinem Profil angezeigt</small></div><input id="setName" placeholder="Dein Name"></div>
<div class="set-row"><div><label>E-Mail</label><small>Für Login & Benachrichtigungen</small></div><input id="setMail" type="email" placeholder="du@beispiel.de"></div>
<div class="set-row"><div><label>Risiko pro Trade</label><small>In Prozent deines Kontos</small></div><input type="number" id="setRisk" min="0.1" max="10" step="0.1"></div>
<div class="set-row"><div><label>Währung</label><small>Für alle P&L-Anzeigen</small></div><div id="ddCurrency"></div></div>
<div class="set-row"><div><label>Sprache</label><small>Auto nach Standort per IP</small></div><div id="ddLang"></div></div>
<div class="set-row"><div><label>Profil speichern</label><small>Name & E-Mail lokal speichern</small></div><button class="btn ghost" onclick="saveProfile()">Speichern</button></div></div>
<div class="panel"><h3>Abo & Plan</h3>
<div class="set-row"><div><label>Dein Plan</label><small id="planInfo">Starter — kostenlos</small></div><span class="plan-chip" id="planChipSet">STARTER</span></div>
<div class="set-row"><div><label>Upgrade</label><small>1 Monat Pro kostenlos testen</small></div><button class="btn primary" onclick="openCheckout('pro')">Upgrade</button></div>
<div class="set-row" id="cancelRow" hidden><div><label>Abo kündigen</label><small>Zurück auf Starter</small></div><button class="btn ghost" onclick="cancelPlan()">Kündigen</button></div>
<h3 style="margin-top:22px">Daten</h3>
<div class="set-row"><div><label>Backup</label><small>Alle Trades als CSV sichern</small></div><button class="btn ghost" onclick="exportCSV()">Exportieren</button></div></div>
<div class="panel danger-zone"><h3>Gefahrenzone</h3><p class="dim-note" style="margin:0 0 14px">Löscht unwiderruflich alle gespeicherten Trades, Habits, Strategien und Auszahlungen auf diesem Gerät.</p><button class="btn danger" id="wipeBtn">Alle Daten löschen</button></div>
</div></div><div class="profile-foot"><button class="btn danger" onclick="logoutTV()">Abmelden</button></div></div></div>

<div class="auth-modal" id="authModal"><div class="auth-card">
<div class="auth-brand"><div class="coin-wrap"><div class="coin" style="--ry:0deg"><div class="rim"></div><div class="face"><div class="glyph"><svg viewBox="0 0 24 24" fill="none" stroke="#06070c" stroke-width="2.2" stroke-linecap="round"><path d="M4 17l5-6 4 4 7-9"/><path d="M15 6h5v5"/></svg></div></div><div class="sheen"></div></div></div><div><div class="logo-wordmark">TRADEVAULT</div><span class="logo-sub">SECURE TRADING JOURNAL</span></div></div>
<h2 id="authTitle">Willkommen zurück</h2><p id="authSub">Melde dich an, um deine Trades sicher zu synchronisieren.</p>
<div class="auth-tabs"><button type="button" class="active" id="tabLogin">Login</button><button type="button" id="tabRegister">Registrieren</button></div>
<form id="authForm"><label>E-Mail<input id="authEmail" type="email" autocomplete="email" required placeholder="du@beispiel.de"></label>
<label>Passwort<input id="authPass" type="password" autocomplete="current-password" required minlength="6" placeholder="Mindestens 6 Zeichen"></label>
<label id="authNameWrap" hidden>Name<input id="authName" autocomplete="name" placeholder="Dein Name"></label>
<button class="btn primary auth-submit" type="submit"><span id="authSubmitLabel">Anmelden</span></button>
<button type="button" class="auth-forgot" id="authForgot">Passwort vergessen?</button>
<button type="button" class="oauth-btn" id="googleLogin">Mit Google fortfahren</button>
<button type="button" class="oauth-btn" id="appleLogin">Mit Apple fortfahren</button>
<p class="auth-msg" id="authMsg"></p></form>
<small class="auth-note">Neue Konten erhalten eine Bestätigungs-E-Mail. Deine Trades bleiben privat.</small>
</div></div>


<!-- ============ MODAL (Trade erfassen) ============ -->
<div class="modal" id="modal"><div class="dialog"><div class="dialog-head"><h3>Neuen Trade erfassen</h3><button class="close" onclick="closeModal()">×</button></div>
<div class="pv-strip"><span class="pv-asset" id="pvAsset">ASSET</span><span class="pv-dir" id="pvDir">Long</span><span class="pv-pnl pos" id="pvPnl">+0,00€</span></div>
<form id="tradeForm"><div class="form-grid">
<div class="field"><label>Asset / Symbol</label><input required name="asset" placeholder="BTC, EURUSD, AAPL …" autocomplete="off"></div>
<div class="field"><label>Datum & Zeit</label><div class="dd" id="ddDate">
<div class="dd-trig"><span id="dateTrigLabel">Jetzt</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg></div></div></div>
<div class="field"><label>Richtung</label><div class="seg-dir" id="segDir"><button type="button" class="seg-btn sel long" data-v="Long">Long</button><button type="button" class="seg-btn" data-v="Short">Short</button></div><input type="hidden" name="direction" id="dirInput" value="Long"></div>
<div class="field"><label>P&L</label><input required type="number" step="0.01" name="pnl" placeholder="z. B. 125.50" inputmode="decimal"></div>
<div class="field full"><label>Strategie / Setup</label><input name="setup" id="setupInput" placeholder="Wähle unten oder tippe neu …" autocomplete="off"><div class="m-chips" id="setupChips"></div></div>
<div class="field full"><label>Chart-Screenshot <span style="text-transform:none;font-weight:500;color:var(--text-faint)">(optional)</span></label>
<div class="img-drop" id="imgDrop"><input type="file" id="imgInput" accept="image/*" hidden>
<div class="img-drop-inner" id="imgDropInner">+ Chart-Bild hinzufügen<small>Klicken oder Datei hierher ziehen — wird komprimiert lokal gespeichert</small></div>
<div class="img-prev-wrap" id="imgPrevWrap" hidden><div class="img-prev-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 15l5-5 4 4 3-3 6 6"/><circle cx="8.5" cy="8.5" r="1.5"/></svg></div><img id="imgPrev" class="img-prev" alt="Chart-Vorschau"><button type="button" id="imgRemove" class="img-remove">×</button></div></div></div>
</div><div class="form-actions"><button type="button" class="btn ghost" onclick="closeModal()">Abbrechen</button><button class="btn primary">Trade speichern →</button></div></form></div></div>

<!-- ============ DATE-PICKER ============ -->
<div class="dd-menu dt-pop" id="dtPop" hidden><div class="dt-cal-head"><button type="button" class="dt-nav" id="dtPrev">‹</button><span class="dt-month" id="dtMonth"></span><button type="button" class="dt-nav" id="dtNext">›</button></div>
<div class="dt-weekdays"><span>Mo</span><span>Di</span><span>Mi</span><span>Do</span><span>Fr</span><span>Sa</span><span>So</span></div><div class="dt-days" id="dtDays"></div>
<div class="dt-time"><input id="dtHour" type="number" min="0" max="23" placeholder="HH"><span style="color:var(--text-faint);font-weight:800">:</span><input id="dtMin" type="number" min="0" max="59" placeholder="MM"></div>
<button type="button" class="btn primary dt-apply" id="dtApply">Übernehmen</button></div>

<!-- ============ TAGES-ANALYSE MODAL ============ -->
<div class="modal" id="dayModal"><div class="dialog" style="width:min(560px,100%)"><div class="dialog-head"><h3 id="dayTitle">Tages-Analyse</h3><button class="close" onclick="closeDayModal()">×</button></div>
<div class="day-stats" id="dayStats"></div>
<div id="dayTrades" class="trade-list"></div>
<div class="dm-note" id="dayNote"></div></div></div>

<div class="lightbox" id="lightbox"><img id="lbImg" alt="Chart"></div>

<!-- ============ CHECKOUT ============ -->
<div class="checkout" id="checkout"><div class="co-box">
<div class="co-summary"><button class="close" onclick="closeCheckout()">×</button><div class="co-plan-name">Ausgewählter Plan</div><div class="co-plan-title" id="coPlanTitle">TradeVault Pro</div><div class="co-trial-tag" id="coTrialTag">30 Tage kostenlos, dann automatisch aktiv</div><div class="co-price-row"><b id="coPrice">0€</b><span id="coPriceNote">heute fällig</span></div><div class="co-line"><span>Testphase</span><b id="coLineName">30 Tage — Pro</b></div><div class="co-line"><span>Ab dem <span id="coTrialEnd"></span></span><b id="coAfter">19,00€/Monat</b></div><div class="co-line total"><span>Heute fällig</span><b id="coTotal">0,00€</b></div><div class="co-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>Verschlüsselte Zahlung · jederzeit kündbar</div></div>
<div class="co-form" id="coForm"><h3>Zahlungsmethode</h3>
<div class="pm-tabs" id="pmTabs">
<div class="pm-tab sel" data-pm="card"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>Karte</div>
<div class="pm-tab" data-pm="paypal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 3h7a4 4 0 010 8H9l-1 5"/><path d="M6 21l3-14"/></svg>PayPal</div>
<div class="pm-tab" data-pm="apple"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a5 5 0 015 5v3H7V7a5 5 0 015-5z"/><rect x="4" y="10" width="16" height="11" rx="2"/></svg>Apple Pay</div>
<div class="pm-tab" data-pm="google"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 3"/></svg>Google Pay</div>
<div class="pm-tab" data-pm="sepa"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/></svg>SEPA</div></div>
<div class="pm-panels">
<div class="pm-panel show" id="pmCard"><div class="co-card"><div class="chip"></div><div class="cnum" id="coCardPreview">•••• •••• •••• ••••</div><div class="cbot"><span id="coNamePreview">Karteninhaber</span><span id="coExpPreview">MM/JJ</span></div></div>
<div class="co-field"><label>Karteninhaber</label><input id="coName" placeholder="Max Mustermann"></div>
<div class="co-field"><label>Kartennummer</label><input id="coCard" placeholder="4242 4242 4242 4242" maxlength="19" inputmode="numeric"></div>
<div class="co-row2"><div class="co-field"><label>Gültig bis</label><input id="coExp" placeholder="MM/JJ" maxlength="5" inputmode="numeric"></div><div class="co-field"><label>CVC</label><input id="coCvc" placeholder="123" maxlength="4" inputmode="numeric"></div></div></div>
<div class="pm-panel" id="pmPaypal"><div class="pm-alt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 3h7a4 4 0 010 8H9l-1 5"/><path d="M6 21l3-14"/></svg><p>Du wirst zu PayPal weitergeleitet</p><small>Bestätige dort dein 30-Tage-Testabo</small></div></div>
<div class="pm-panel" id="pmApple"><div class="pm-alt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a5 5 0 015 5v3H7V7a5 5 0 015-5z"/><rect x="4" y="10" width="16" height="11" rx="2"/></svg><p>Bestätige mit Face ID oder Touch ID</p><small>Apple Pay startet automatisch beim Bezahlen</small></div></div>
<div class="pm-panel" id="pmGoogle"><div class="pm-alt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 3"/></svg><p>Bezahle mit deinem Google-Konto</p><small>Schnell & ohne Karteneingabe</small></div></div>
<div class="pm-panel" id="pmSepa"><div class="co-field"><label>Kontoinhaber</label><input id="coSepaName" placeholder="Max Mustermann"></div><div class="co-field"><label>IBAN</label><input id="coIban" placeholder="DE89 3704 0044 0532 0130 00"></div></div>
</div>
<button class="btn primary co-pay" id="coPay"><span class="spinner"></span><span id="coPayLabel">Testphase aktivieren — 0€ heute</span></button>
<div class="co-lock"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="10" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>256-bit SSL · Demo-Checkout, es wird nichts abgebucht</div></div>
<div class="co-success" id="coSuccess"><div class="checkmark"><svg viewBox="0 0 24 24" fill="none" stroke="#04140d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></div><h3>Testphase aktiv!</h3><p id="coSuccessText">Dein Pro-Monat ist freigeschaltet. Kein Abzug heute — wir erinnern dich vor Ablauf.</p><button class="btn primary" style="width:100%" onclick="closeCheckout();openApp()">Zum Journal →</button></div>
</div></div>

<div class="toast" id="toast"><span class="t-dot"></span><span id="toastText">Trade gespeichert</span></div>

<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="app.js"></script></body></html>
