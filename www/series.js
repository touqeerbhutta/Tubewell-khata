/* SERIES VAULT — Fresh Edition */
(()=>{
'use strict';
const KEY='series_vault_pro_v1';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
let items=[],tab='all',query='',editing=null,detail=null,season=0,svShareState=null;

try{items=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){items=[]}
if(!Array.isArray(items))items=[];

const REWARDS_KEY='series_vault_rewards_v1';
let rewardData={xp:0,claimed:{},history:[],daily:{},streak:0,owned:{},equippedBadge:''};
try{
 const saved=JSON.parse(localStorage.getItem(REWARDS_KEY)||'{}');
 if(saved&&typeof saved==='object'&&!Array.isArray(saved)){
  rewardData={
   xp:Math.max(0,Number(saved.xp)||0),
   claimed:saved.claimed&&typeof saved.claimed==='object'&&!Array.isArray(saved.claimed)?saved.claimed:{},
   history:Array.isArray(saved.history)?saved.history:[],
   daily:saved.daily&&typeof saved.daily==='object'?saved.daily:{},
   streak:Math.max(0,Number(saved.streak)||0),
   owned:saved.owned&&typeof saved.owned==='object'?saved.owned:{},
   equippedBadge:String(saved.equippedBadge||'')
  };
 }
}catch(e){}
function saveRewardData(){
 localStorage.setItem(REWARDS_KEY,JSON.stringify(rewardData));
}
function svRewardDate(){
 const d=new Date();
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function svRewardYesterday(){
 const d=new Date();d.setDate(d.getDate()-1);
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}

let svBadgeSeq=0;
function svBadgeArt(id){
 const styles={
  'bronze-elite':['#5b2819','#d99a52','#ffe0a0','🏆'],
  'silver-star':['#32134e','#bd65ff','#f2caff','★'],
  'golden-legend':['#54220b','#ffbd38','#fff0a0','★'],
  'diamond-soul':['#24105d','#d46cff','#a8f6ff','◆'],
  'royal-crown':['#351052','#e58aff','#ffe1ff','♛']
 };
 const s=styles[id]||styles['golden-legend'];
 const uid='crest'+(++svBadgeSeq)+id.replace(/[^a-z0-9]/g,'');
 return `<svg class="sv-badge-art" viewBox="0 0 110 112" role="img" aria-label="Premium badge">
 <defs>
  <linearGradient id="${uid}g" x1="0" y1="0" x2="1" y2="1">
   <stop stop-color="${s[2]}"/><stop offset=".45" stop-color="${s[1]}"/>
   <stop offset="1" stop-color="${s[0]}"/>
  </linearGradient>
  <linearGradient id="${uid}w" x1="0" y1="0" x2="1" y2="1">
   <stop stop-color="${s[2]}"/><stop offset="1" stop-color="${s[1]}"/>
  </linearGradient>
  <filter id="${uid}glow"><feGaussianBlur stdDeviation="3" result="b"/>
   <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
 </defs>
 <g fill="url(#${uid}w)" stroke="${s[2]}" stroke-width="1.1">
  <path d="M28 43 Q8 18 3 30 Q11 31 8 43 Q16 39 17 54 Q23 47 28 65 L37 58Z"/>
  <path d="M82 43 Q102 18 107 30 Q99 31 102 43 Q94 39 93 54 Q87 47 82 65 L73 58Z"/>
  <path d="M29 49 Q12 37 13 52 Q20 52 23 66 L37 64Z" opacity=".8"/>
  <path d="M81 49 Q98 37 97 52 Q90 52 87 66 L73 64Z" opacity=".8"/>
 </g>
 <path d="M55 5 L91 24 L88 66 Q78 91 55 105 Q32 91 22 66 L19 24Z"
  fill="#100c19" stroke="url(#${uid}g)" stroke-width="5" filter="url(#${uid}glow)"/>
 <path d="M55 13 L83 28 L80 64 Q72 83 55 94 Q38 83 30 64 L27 28Z"
  fill="url(#${uid}g)" stroke="${s[2]}" stroke-width="1.5"/>
 <path d="M55 20 L76 32 L74 62 Q67 77 55 84 Q43 77 36 62 L34 32Z"
  fill="${s[0]}" stroke="${s[2]}" stroke-opacity=".75" stroke-width="1.3"/>
 <path d="M55 27 L61 43 L78 44 L65 55 L69 71 L55 62 L41 71 L45 55 L32 44 L49 43Z"
  fill="url(#${uid}w)" stroke="${s[2]}" stroke-width="1.2"/>
 <path d="M55 5 L59 14 L55 19 L51 14Z" fill="${s[2]}"/>
 <path d="M55 94 L61 103 L55 110 L49 103Z" fill="${s[1]}"/>
 <circle cx="55" cy="52" r="5" fill="${s[2]}"/>
 </svg>`;
}

const svRewardShop=[
 {id:'ocean',name:'Ocean Blue',type:'theme',cost:250,theme:'blue',icon:'🌊'},
 {id:'emerald',name:'Emerald',type:'theme',cost:400,theme:'green',icon:'💚'},
 {id:'royal',name:'Royal Purple',type:'theme',cost:550,theme:'purple',icon:'👑'},
 {id:'solar',name:'Solar Gold',type:'theme',cost:700,theme:'orange',icon:'☀️'},
 {id:'rose',name:'Rose',type:'theme',cost:850,theme:'pink',icon:'🌹'},
 {id:'bronze-elite',name:'Bronze Elite',type:'badge',cost:300,icon:'🥉'},
 {id:'silver-star',name:'Silver Star',type:'badge',cost:600,icon:'⭐'},
 {id:'golden-legend',name:'Golden Legend',type:'badge',cost:1000,icon:'🏅'},
 {id:'diamond-soul',name:'Diamond Soul',type:'badge',cost:1600,icon:'💎'},
 {id:'royal-crown',name:'Royal Crown',type:'badge',cost:2500,icon:'👑'}
];



const DELETED_KEY=KEY+'_deleted';
let deletedIds={};
try{deletedIds=JSON.parse(localStorage.getItem(DELETED_KEY)||'{}')}catch(e){deletedIds={}}
if(!deletedIds||typeof deletedIds!=='object'||Array.isArray(deletedIds))deletedIds={};

let syncUser=null,syncReady=false,syncBusy=false,syncAgain=false,syncTimer=null,svGen=0;
let lastSnapshot=JSON.stringify(items);

function queueSync(){
 if(!syncReady||!syncUser)return;
 clearTimeout(syncTimer);
 syncTimer=setTimeout(()=>syncNow(),1200);
}

async function syncNow(){
 if(!syncReady||!syncUser||!navigator.onLine)return;
 if(syncBusy){syncAgain=true;return}
 syncBusy=true;
 const uid=syncUser.id,gen=svGen;
 try{
  const {data:row,error}=await sb.from('series_vault_sync')
   .select('items,deleted_ids').eq('user_id',uid).maybeSingle();
  if(error)throw error;
  if(gen!==svGen||!syncUser||syncUser.id!==uid)return;

  const remote=Array.isArray(row?.items)?row.items:[];
  const remoteDeleted=row?.deleted_ids&&typeof row.deleted_ids==='object'?row.deleted_ids:{};
  const tombstones={...remoteDeleted,...deletedIds};

  Object.keys(remoteDeleted).forEach(k=>{
   tombstones[k]=Math.max(Number(remoteDeleted[k])||0,Number(deletedIds[k])||0);
  });

  const merged=new Map();
  remote.forEach(x=>{if(x&&x.id)merged.set(x.id,x)});
  items.forEach(x=>{
   if(!x||!x.id)return;
   const old=merged.get(x.id);
   if(!old||(Number(x.updated||x.created)||0)>=(Number(old.updated||old.created)||0))
    merged.set(x.id,x);
  });

  const result=[...merged.values()].filter(x=>
   (Number(tombstones[x.id])||0)<=(Number(x.updated||x.created)||0)
  );

  if(gen!==svGen||!syncUser||syncUser.id!==uid)return;
  items=result;
  deletedIds=tombstones;
  localStorage.setItem(KEY,JSON.stringify(items));
  localStorage.setItem(DELETED_KEY,JSON.stringify(deletedIds));
  lastSnapshot=JSON.stringify(items);
  render();

  const {error:upError}=await sb.from('series_vault_sync').upsert({
   user_id:uid,
   items,
   deleted_ids:deletedIds,
   updated_at:new Date().toISOString()
  },{onConflict:'user_id'});
  if(upError)throw upError;
 }catch(e){
  if(gen!==svGen)return;
  console.warn('Series Vault cloud sync:',e.message||e);
 }finally{
  if(gen===svGen){
   syncBusy=false;
   if(syncAgain){
    syncAgain=false;
    setTimeout(()=>{if(gen===svGen)syncNow()},300);
   }
  }
 }
}

async function activateSeriesSync(user){
 if(!user){svGen++;syncUser=null;syncReady=false;syncBusy=false;syncAgain=false;clearTimeout(syncTimer);syncTimer=null;return}
 if(syncUser?.id===user.id&&syncReady)return;
 svGen++;syncBusy=false;syncAgain=false;clearTimeout(syncTimer);syncTimer=null;
 syncUser=user;
 syncReady=true;
 await syncNow();
}

const save=()=>{
 const now=Date.now();
 let previous=[];
 try{previous=JSON.parse(lastSnapshot||'[]')}catch(e){}
 const oldMap=new Map(previous.filter(x=>x?.id).map(x=>[x.id,x]));
 const currentIds=new Set(items.filter(x=>x?.id).map(x=>x.id));

 previous.forEach(x=>{
  if(x?.id&&!currentIds.has(x.id))deletedIds[x.id]=now;
 });

 items.forEach(x=>{
  if(!x?.id)return;
  const old=oldMap.get(x.id);
  if(!old||JSON.stringify(old)!==JSON.stringify(x))x.updated=now;
 });

 localStorage.setItem(KEY,JSON.stringify(items));
 localStorage.setItem(DELETED_KEY,JSON.stringify(deletedIds));
 lastSnapshot=JSON.stringify(items);
 render();
 queueSync();
};

const svCheckSvg='<svg class="sv-chk-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 7.5"/></svg>';
const svPlusSvg='<svg class="sv-plus-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const svDotSvg='<svg class="sv-dot-svg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5.5"/></svg>';
const total=x=>(x.seasons||[]).reduce((a,s)=>a+s.episodes.length,0);
const watched=x=>(x.seasons||[]).reduce((a,s)=>a+s.episodes.filter(Boolean).length,0);
const pct=x=>total(x)?Math.round(watched(x)/total(x)*100):0;
const count=s=>items.filter(x=>x.status===s).length;
const modal=document.createElement('div');
modal.id='svModal';modal.className='sv-modal';modal.innerHTML=`
<div class="sv-app">
<header class="sv-head">
 <button class="sv-back" id="svClose" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg></button>
 <div><small>YOUR PERSONAL LIBRARY</small><h1>Series <span>Vault</span></h1></div>
 <div class="sv-head-actions">
  <button class="sv-theme-btn" id="svThemeToggle" type="button" aria-label="Toggle theme"></button>
  <button class="sv-export" id="svShareWatched" type="button" aria-label="Share watched list" title="Share watched list"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4"/><path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/></svg></button>
 </div>
</header>
<div class="sv-hero">
 <div><small>YOUR WATCH JOURNEY</small><h2 id="svTotal">0 Titles</h2><p id="svSub">Your entertainment, organized.</p></div>
 <div class="sv-ring" id="svRing"><b id="svPercent">0%</b><small>WATCHED</small></div>
</div>
<div class="sv-stats">
 <div><b id="svWatching">0</b><small>Watching</small></div>
 <div><b id="svCompleted">0</b><small>Completed</small></div>
 <div><b id="svEpisodes">0</b><small>Episodes</small></div>
 <div><b id="svRated">0</b><small>Rated</small></div>
</div>
<div class="sv-list-ribbon" id="svListRibbon">
 <button type="button" class="sv-lr-card sv-lr-tier" id="svOpenTierList">
  <span class="sv-lr-ico" aria-hidden="true">🏆</span>
  <span class="sv-lr-txt"><b>Tier List</b><small id="svTierMeta">Rank S · A · B · C</small></span>
  <span class="sv-lr-pills" aria-hidden="true"><i class="t-s">S</i><i class="t-a">A</i><i class="t-b">B</i></span>
 </button>
 <button type="button" class="sv-lr-card sv-lr-col" id="svOpenCollections">
  <span class="sv-lr-ico" aria-hidden="true">🗂</span>
  <span class="sv-lr-txt"><b>Collections</b><small id="svColMeta">Curated lists</small></span>
  <span class="sv-lr-chev" aria-hidden="true">›</span>
 </button>
</div>
<div class="sv-toolbar">
 <div class="sv-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="svSearch" placeholder="Search library"></div>
 <button id="svAdd" class="sv-add"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add</button>
</div>
<nav class="sv-tabs" id="svTabs"><button type="button" id="svTabToggle" class="sv-tab-toggle">Filters</button>
 <button data-tab="all" class="active">All</button>
 <button data-tab="watching">Watching</button>
 <button data-tab="planned">Watchlist</button>
 <button data-tab="completed">Completed</button>
 <button data-tab="paused">Paused</button>
</nav>
<div class="sv-section"><b id="svHeading">Your Library</b><small id="svCount">0 titles</small></div>
<div id="svList" class="sv-grid"></div>
<div class="sv-footer">SERIES VAULT · YOUR WORLD OF STORIES</div>
</div>
<div class="sv-editor" id="svEditor" hidden>
 <div class="sv-editbox">
  <div class="sv-grabber" aria-hidden="true"></div>
  <div class="sv-edithead"><b id="svFormTitle">Add to library</b><button id="svCancel" aria-label="Close">✕</button></div>
  <label>Title</label><input id="svName" placeholder="Series / Anime / Movie name">
  <div class="sv-auto-tools">
   <button type="button" id="svAutoFind">✦ Find Details Automatically</button>
   <div id="svAutoResults"></div>
   <small id="svAutoMessage">Search a series to automatically fill its details.</small>
  </div>
  <div class="sv-two"><div><label>Type</label><select id="svType"><option>Series</option><option>Anime</option><option>Movie</option><option>Drama</option></select></div><div><label>Status</label><select id="svStatus"><option value="watching">Watching</option><option value="planned">Watchlist</option><option value="completed">Completed</option><option value="paused">Paused</option><option value="dropped">Dropped</option></select></div></div>
  <label>Poster image URL (optional)</label><input id="svPoster" placeholder="https://...">
  <div class="sv-two"><div><label>Genre</label><input id="svGenre" placeholder="Action, Drama..."></div><div><label>Platform</label><input id="svPlatform" placeholder="Netflix, HBO..."></div></div>
  <div class="sv-two"><div><label>Release year</label><input id="svYear" type="number" placeholder="2026"></div><div><label>Your rating / 10</label><input id="svRating" type="number" min="0" max="10" step=".5" placeholder="0"></div></div>
  <label>Episodes per season (comma separated)</label><input id="svSeasons" placeholder="e.g. 8, 10, 12">
  <label>Notes / Review</label><textarea id="svNote" rows="3" placeholder="Your thoughts..."></textarea>
  <button class="sv-save" id="svSave">Save title</button>
  <button class="sv-delete" id="svDelete" hidden>Delete title</button>
 </div>
</div>
<div class="sv-detail" id="svDetail" hidden>
 <div class="sv-detailbox">
  <div class="sv-grabber" aria-hidden="true"></div>
  <div id="svDetailContent"></div>
 </div>
</div>`;
document.body.appendChild(modal);

const svSharePreview=document.createElement('div');
svSharePreview.id='svSharePreview';
svSharePreview.className='sv-share-backdrop';
svSharePreview.hidden=true;
svSharePreview.innerHTML=`
 <div class="sv-share-sheet" role="dialog" aria-modal="true" aria-labelledby="svShareTitle">
  <div class="sv-grabber" aria-hidden="true"></div>
  <div class="sv-share-head">
   <div><small>WATCHED LIST</small><h3 id="svShareTitle">Share your screenshot</h3></div>
   <button id="svShareClose" type="button" aria-label="Close preview">✕</button>
  </div>
  <div class="sv-share-frame"><img id="svShareImage" alt="My watched list screenshot"></div>
  <div class="sv-share-themes" id="svShareThemes" aria-label="Poster style">
   <button type="button" data-wtheme="obsidian" class="active"><i style="background:linear-gradient(135deg,#1A1712,#E8C57B)"></i>Obsidian</button>
   <button type="button" data-wtheme="cinema"><i style="background:linear-gradient(135deg,#071326,#38BDF8)"></i>Cinema</button>
   <button type="button" data-wtheme="pearl"><i style="background:linear-gradient(135deg,#FFFFFF,#9A7026)"></i>Pearl</button>
  </div>
  <div class="sv-share-meta" id="svShareMeta"></div>
  <div class="sv-share-actions">
   <button id="svShareDownload" class="sv-share-dl" type="button">Save image</button>
   <button id="svShareSend" class="sv-share-send" type="button">Share image</button>
  </div>
 </div>`;
modal.appendChild(svSharePreview);

const editor=$('#svEditor'),detailBox=$('#svDetail');
modal.addEventListener('scroll',()=>{modal.classList.toggle('sv-scrolled',modal.scrollTop>10)},{passive:true});
editor.addEventListener('click',e=>{if(e.target===editor)editor.hidden=true});
detailBox.addEventListener('click',e=>{if(e.target===detailBox)detailBox.hidden=true});

function svDialog({title,message='',input=false,value='',placeholder='',confirmText='OK',cancelText='',destructive=false}){
 return new Promise(resolve=>{
  const wrap=document.createElement('div');
  wrap.className='sv-dialog-backdrop';
  wrap.innerHTML=`<div class="sv-dialog" role="alertdialog" aria-modal="true">
   <div class="sv-dialog-body">
    <b>${esc(title)}</b>
    ${message?`<p>${esc(message)}</p>`:''}
    ${input?`<input class="sv-dialog-input" value="${esc(value)}" placeholder="${esc(placeholder)}">`:''}
   </div>
   <div class="sv-dialog-actions">
    ${cancelText?`<button type="button" data-act="cancel">${esc(cancelText)}</button>`:''}
    <button type="button" data-act="ok" class="${destructive?'destructive':'primary'}">${esc(confirmText)}</button>
   </div>
  </div>`;
  modal.appendChild(wrap);
  const inp=wrap.querySelector('.sv-dialog-input');
  if(inp)setTimeout(()=>{inp.focus();inp.select()},60);
  const done=val=>{wrap.remove();resolve(val)};
  wrap._dismiss=()=>done(input?null:false);
  wrap.addEventListener('click',e=>{
   const act=e.target.closest('[data-act]')?.dataset.act;
   if(act==='cancel'||(!act&&e.target===wrap&&cancelText))done(input?null:false);
   else if(act==='ok')done(input?inp.value:true);
  });
  if(inp)inp.addEventListener('keydown',e=>{if(e.key==='Enter')done(inp.value)});
 });
}
const svAlert=(title,message='')=>svDialog({title,message,confirmText:'OK'});
const svConfirm=(title,message='',confirmText='Confirm',destructive=false)=>svDialog({title,message,confirmText,cancelText:'Cancel',destructive});
const svPrompt=(title,value='',placeholder='')=>svDialog({title,input:true,value,placeholder,confirmText:'Save',cancelText:'Cancel'});
function open(){modal.style.display='block';modal.classList.remove('closing');modal.classList.add('open');render();requestAnimationFrame(svUpdateLiquid);setTimeout(()=>{if(modal.classList.contains('open')&&!svDrag)svUpdateLiquid()},360)}
function close(){
 const dlg=modal.querySelector('.sv-dialog-backdrop');
 if(dlg&&dlg._dismiss){dlg._dismiss();return}
 if(typeof svCloseTopRgOverlay==='function'&&svCloseTopRgOverlay())return;
 if(typeof svCloseTopListOverlay==='function'&&svCloseTopListOverlay())return;
 if(svSharePreview&&!svSharePreview.hidden){svCloseSharePreview();return}
 const sh=modal.querySelector('#svShareSheet');
 if(sh&&!sh.hidden){sh.hidden=true;return}
 if(!editor.hidden){editor.hidden=true;return}
 if(!detailBox.hidden){detailBox.hidden=true;return}
 modal.classList.add('closing');
 setTimeout(()=>{if(modal.classList.contains('closing')){modal.classList.remove('open','closing');modal.style.display='none';editing=null;detail=null}},230);
}
modal._svClose=close;
$('#svClose').onclick=close;
$('#svAdd').onclick=()=>form();
$('#svCancel').onclick=()=>editor.hidden=true;
$('#svSearch').oninput=e=>{query=e.target.value.toLowerCase();render()};
$('#svTabs').onclick=e=>{
 if(e.target.closest('#svTabToggle')){$('#svTabs').classList.toggle('expanded');return}
 let b=e.target.closest('[data-tab]');if(!b)return;
 tab=b.dataset.tab;
 $('#svTabs').querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));
 $('#svTabs').classList.remove('expanded');
 render();
};

let pendingTvmazeId=null;
let autoMatches=[];
async function autoFind(){
 const q=$('#svName').value.trim();
 const results=$('#svAutoResults'),msg=$('#svAutoMessage'),btn=$('#svAutoFind');
 if(!q){msg.textContent='First enter a series name.';return}
 btn.disabled=true;btn.textContent='Searching...';results.innerHTML='';
 msg.textContent='Searching TVmaze database...';
 try{
  const r=await fetch('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q));
  if(!r.ok)throw new Error('Search service unavailable');
  autoMatches=await r.json();
  if(!autoMatches.length){msg.textContent='No matching series found. Try another title.';return}
  results.innerHTML=autoMatches.slice(0,6).map((item,i)=>{
   const x=item.show;
   const year=(x.premiered||'').slice(0,4);
   return `<button type="button" class="sv-auto-result" data-auto="${i}">
    ${x.image?.medium?`<img src="${esc(x.image.medium)}" alt="">`:'<span class="sv-auto-placeholder">✦</span>'}
    <span><b>${esc(x.name)}</b><small>${esc(year||'Year unknown')} · ${esc((x.genres||[]).slice(0,3).join(', ')||'Genre unknown')}</small></span>
    <strong>＋</strong>
   </button>`;
  }).join('');
  msg.textContent='Select the correct title to fill its details.';
 }catch(e){
  msg.textContent='Could not fetch details. Check your internet and try again.';
  console.warn('Series metadata:',e);
 }finally{
  btn.disabled=false;btn.textContent='✦ Find Details Automatically';
 }
}
$('#svAutoFind').onclick=autoFind;
$('#svAutoResults').onclick=async e=>{
 const b=e.target.closest('[data-auto]');
 if(!b)return;
 const item=autoMatches[Number(b.dataset.auto)];
 if(!item?.show)return;
 const x=item.show,msg=$('#svAutoMessage');
 msg.textContent='Loading seasons and episode counts...';
 try{
  const r=await fetch(`https://api.tvmaze.com/shows/${x.id}/episodes`);
  if(!r.ok)throw new Error('Episode lookup failed');
  const eps=await r.json(),groups=new Map();
  eps.forEach(ep=>{
   if(!ep.season||!ep.number)return;
   groups.set(ep.season,(groups.get(ep.season)||0)+1);
  });
  $('#svName').value=x.name||'';
  $('#svPoster').value=x.image?.original||x.image?.medium||'';
  $('#svGenre').value=(x.genres||[]).join(', ');
  $('#svYear').value=(x.premiered||'').slice(0,4);
  $('#svPlatform').value=x.network?.name||x.webChannel?.name||'';
  if(groups.size)$('#svSeasons').value=[...groups.values()].join(', ');
  if(!$('#svNote').value.trim()&&x.summary){
   const temp=document.createElement('div');
   temp.innerHTML=x.summary;
   $('#svNote').value=temp.textContent.trim();
  }
  $('#svType').value=x.type==='Animation'?'Anime':'Series';
  pendingTvmazeId=x.id||null;
  $('#svAutoResults').innerHTML='';
  msg.textContent='✓ Details filled. Review them and press Save title.';
 }catch(e){
  msg.textContent='Series found, but episode details could not load. You can still enter them manually.';
  console.warn('Series episodes:',e);
 }
};

function form(x){
 editing=x?.id||null;
 pendingTvmazeId=x?.tvmazeId||null;
 $('#svFormTitle').textContent=x?'Edit title':'Add to library';
 $('#svAutoResults').innerHTML='';
 $('#svAutoMessage').textContent='Search a series to automatically fill its details.';
 $('#svName').value=x?.name||'';
 $('#svType').value=x?.type||'Series';
 $('#svStatus').value=x?.status||'watching';
 $('#svPoster').value=x?.poster||'';
 $('#svGenre').value=x?.genre||'';
 $('#svPlatform').value=x?.platform||'';
 $('#svYear').value=x?.year||'';
 $('#svRating').value=x?.rating||'';
 $('#svSeasons').value=x?.seasons?.map(s=>s.episodes.length).join(', ')||'';
 $('#svNote').value=x?.note||'';
 $('#svDelete').hidden=!x;
 editor.hidden=false;
}
$('#svSave').onclick=()=>{
 let name=$('#svName').value.trim();
 if(!name)return svAlert('Title Required','Title name enter karo.');
 let old=items.find(x=>x.id===editing);
 if(!old&&items.some(x=>x.name.toLowerCase()===name.toLowerCase()))return svAlert('Already Added','Ye title pehle se library mein hai.');
 let nums=$('#svSeasons').value.split(',').map(v=>parseInt(v.trim())).filter(v=>Number.isFinite(v)&&v>0&&v<=300);
 let seasons=nums.map((n,i)=>({number:i+1,episodes:Array.from({length:n},(_,j)=>old?.seasons?.[i]?.episodes?.[j]===true)}));
 if(old&&old.seasons)seasons=seasons.map((s,i)=>({...s,episodes:s.episodes.map((v,j)=>old.seasons[i]?.episodes[j]===true)}));
 let x=old||{id:id(),created:Date.now(),favorite:false};
 Object.assign(x,{name,type:$('#svType').value,status:$('#svStatus').value,poster:$('#svPoster').value.trim(),genre:$('#svGenre').value.trim(),platform:$('#svPlatform').value.trim(),year:$('#svYear').value,rating:Math.min(10,Math.max(0,Number($('#svRating').value)||0)),seasons,note:$('#svNote').value.trim(),updated:Date.now(),...(pendingTvmazeId?{tvmazeId:pendingTvmazeId}:{})});
 if(!old)items.unshift(x);
 editor.hidden=true;save();
};
$('#svDelete').onclick=async()=>{
 if(!editing||!(await svConfirm('Delete Title','Is title ko delete karna hai?','Delete',true)))return;
 items=items.filter(x=>x.id!==editing);editor.hidden=true;save();
};
function render(){
 let ep=items.reduce((a,x)=>a+watched(x),0),all=items.reduce((a,x)=>a+total(x),0);
 $('#svTotal').textContent=items.length+' Titles';
 $('#svSub').textContent=all?ep+' of '+all+' episodes watched':'Your entertainment, organized.';
 $('#svWatching').textContent=count('watching');
 $('#svCompleted').textContent=count('completed');
 $('#svEpisodes').textContent=ep;
 $('#svRated').textContent=items.filter(x=>x.rating>0).length;
 $('#svPercent').textContent=all?Math.round(ep/all*100)+'%':'0%';
 $('#svRing').style.setProperty('--progress',all?ep/all*100:0);
 svUpdateListRibbon();
 let list=items.filter(x=>(tab==='all'||x.status===tab)&&(!query||(x.name+' '+x.genre+' '+x.platform+' '+x.type).toLowerCase().includes(query)));
 $('#svCount').textContent=list.length+' titles';
 $('#svHeading').textContent=tab==='all'?'Your Library':tab[0].toUpperCase()+tab.slice(1);
 $('#svList').innerHTML=list.length?list.map(x=>`
 <article class="sv-card" data-id="${x.id}">
  <div class="sv-poster">${x.poster?`<img src="${esc(x.poster)}" onerror="this.remove()">`:''}<span>${esc(x.name[0]?.toUpperCase()||'S')}</span><button class="sv-heart${x.favorite?' is-fav':''}" data-act="fav" aria-label="Favorite"><svg viewBox="0 0 24 24" fill="${x.favorite?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s-7-4.5-9.2-9C1 8.4 3.4 4.5 7.4 4.5c2 0 3.7 1 4.6 2.6.9-1.6 2.6-2.6 4.6-2.6 4 0 6.4 3.9 4.6 7.5C19 16.5 12 21 12 21z"/></svg></button></div>
  <div class="sv-cardbody"><div class="sv-cardtop"><span>${esc(x.type)}${x.year?' · '+esc(x.year):''}</span><button data-act="edit" aria-label="Edit"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button></div>
   <b>${esc(x.name)}</b><small>${esc(x.genre||x.platform||'')}</small>
   ${x.rating?`<div class="sv-rating">★ ${x.rating}/10</div>`:''}
   <div class="sv-progress"><div style="width:${pct(x)}%"></div></div>
   <small>${watched(x)} / ${total(x)} episodes · ${pct(x)}%</small>
   <button class="sv-open" data-act="open">View seasons</button>
   ${pct(x)===100&&total(x)>0
    ? `<div class="sv-mark-done"><span class="sv-done-ico">${svCheckSvg}</span>Fully Watched</div>`
    : '<button class="sv-mark-all" data-act="all-watched">Mark All Watched</button>'}
  </div>
 </article>`).join(''):`<div class="sv-empty"><div>✦</div><b>Your library is waiting</b><p>Add your first series, anime or movie.</p><button id="svEmptyAdd">Add your first title</button></div>`;
 $('#svEmptyAdd')?.addEventListener('click',()=>form());
}
$('#svList').onclick=async e=>{
 let card=e.target.closest('[data-id]');if(!card)return;
 let x=items.find(z=>z.id===card.dataset.id);if(!x)return;
 let act=e.target.closest('[data-act]')?.dataset.act;
 if(act==='fav'){x.favorite=!x.favorite;save()}
 else if(act==='edit')form(x);
 else if(act==='all-watched'){
  if(!total(x))return svAlert('No Episodes','Pehle series ke season aur episode details add karo.');
  if(!(await svConfirm('Mark All Watched','Is series ke tamam episodes watched mark kar dein?','Mark All')))return;
  x.seasons.forEach(z=>z.episodes.fill(true));
  x.status='completed';
  save();
 }
 else if(act==='open')showDetail(x);
};
function showDetail(x){
 detail=x;season=0;detailBox.hidden=false;
 const statusMeta={
  watching:{label:'Watching',cls:'is-watching'},
  completed:{label:'Completed',cls:'is-completed'},
  planned:{label:'Watchlist',cls:'is-planned'},
  paused:{label:'Paused',cls:'is-paused'},
  dropped:{label:'Dropped',cls:'is-dropped'}
 };
 const findNextEp=()=>{
  const ss=Array.isArray(x.seasons)?x.seasons:[];
  for(let si=0;si<ss.length;si++){
   const eps=Array.isArray(ss[si]?.episodes)?ss[si].episodes:[];
   const ei=eps.findIndex(v=>!v);
   if(ei>=0)return {si,ei,sNum:ss[si].number||(si+1),epNum:ei+1};
  }
  return null;
 };
 const draw=()=>{
 const seasons=Array.isArray(x.seasons)?x.seasons:[];
 if(season>=seasons.length)season=0;
 let s=seasons[season];
 const seen=watched(x),all=total(x),left=Math.max(0,all-seen),progress=pct(x);
 const st=statusMeta[x.status]||statusMeta.planned;
 const nextEp=findNextEp();
 const circ=2*Math.PI*28;
 const dash=(circ*(1-progress/100)).toFixed(2);
 const genreTags=String(x.genre||'').split(/[,/|]+/).map(g=>g.trim()).filter(Boolean).slice(0,3);
 const plat=String(x.platform||'').trim();
 const hue=svHueFromStr(x.name||'S');
 const isRated=Number(x.rating)>0;
 const sSeen=s?(s.episodes||[]).filter(Boolean).length:0;
 const sLen=s?(s.episodes||[]).length:0;

 $('#svDetailContent').innerHTML=`
 <div class="sv-dt-wrap">
  <div class="sv-dt-backdrop" aria-hidden="true">
   ${x.poster?`<img src="${esc(x.poster)}" alt="" onerror="this.remove()">`:`<div class="sv-dt-bg-grad" style="background:radial-gradient(ellipse at 30% 10%,hsl(${hue} 55% 42%),transparent 65%),radial-gradient(ellipse at 85% 40%,hsl(${(hue+60)%360} 50% 28%),transparent 65%)"></div>`}
   <div class="sv-dt-bg-fade"></div>
  </div>
  <div class="sv-dt-inner">
   <div class="sv-dt-head">
    <button type="button" class="sv-dt-circle" id="svDBack" aria-label="Back to library"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg></button>
    <div class="sv-dt-head-r">
     <button type="button" class="sv-dt-circle sv-dt-fav${x.favorite?' is-fav':''}" id="svDFav" aria-label="Toggle favorite"><svg viewBox="0 0 24 24" fill="${x.favorite?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 21s-7-4.5-9.2-9C1 8.4 3.4 4.5 7.4 4.5c2 0 3.7 1 4.6 2.6.9-1.6 2.6-2.6 4.6-2.6 4 0 6.4 3.9 4.6 7.5C19 16.5 12 21 12 21z"/></svg></button>
     <button type="button" class="sv-dt-edit" id="svDEdit"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>Edit</button>
    </div>
   </div>

   <div class="sv-dt-hero">
    <div class="sv-dt-poster" style="background:linear-gradient(145deg,hsl(${hue} 42% 30%),hsl(${(hue+48)%360} 38% 12%))">
     ${x.poster?`<img src="${esc(x.poster)}" alt="${esc(x.name)}" onerror="this.remove()">`:''}
     <span class="sv-dt-mono">${esc((x.name||'S')[0].toUpperCase())}</span>
     <span class="sv-dt-status ${st.cls}">${st.label}</span>
    </div>
    <div class="sv-dt-info">
     <div class="sv-dt-eyebrow">${esc(x.type||'Series')}${x.year?'<span>·</span>'+esc(x.year):''}</div>
     <h2>${esc(x.name)}</h2>
     ${(genreTags.length||plat)?`<div class="sv-dt-tags">${genreTags.map(g=>`<span>${esc(g)}</span>`).join('')}${plat?`<span class="is-plat">${esc(plat)}</span>`:''}</div>`:''}
     <button type="button" class="sv-dt-rate${isRated?' is-rated':''}" id="svDRate">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/></svg>
      ${isRated?`<b>${x.rating}</b><small>/ 10</small>`:`<span>Rate show</span>`}
     </button>
    </div>
   </div>

   <div class="sv-dt-progcard">
    <div class="sv-dt-prog-top">
     <div class="sv-dt-ring">
      <svg viewBox="0 0 68 68" aria-hidden="true">
       <circle class="sv-dt-ring-bg" cx="34" cy="34" r="28"/>
       <circle class="sv-dt-ring-fg${progress===100&&all>0?' is-done':''}" cx="34" cy="34" r="28" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${dash}"/>
      </svg>
      <b>${progress}%</b>
     </div>
     <div class="sv-dt-prog-stats">
      <div><b>${seen}</b><small>Watched</small></div>
      <div><b>${left}</b><small>Left</small></div>
      <div><b>${seasons.length}</b><small>Season${seasons.length===1?'':'s'}</small></div>
     </div>
    </div>
    <div class="sv-dt-bar"><i class="${progress===100&&all>0?'is-done':''}" style="width:${progress}%"></i></div>
    ${all>0
     ?(nextEp
      ?`<button type="button" class="sv-dt-nextbtn" id="svDNext"><span class="sv-dt-play"><svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7V5Z"/></svg></span><span>Mark S${nextEp.sNum} · Ep ${nextEp.epNum} Watched</span></button>`
      :`<div class="sv-dt-donebar"><span class="sv-done-ico">${svCheckSvg}</span>All ${all} episodes completed</div>`)
     :''}
   </div>

   ${typeof svDetailListHtml==='function'?svDetailListHtml(x.id):''}

   <div class="sv-dt-sec-head">
    <small>EPISODES</small>
    ${s?`<span>Season ${s.number} · ${sSeen}/${sLen} watched</span>`:''}
   </div>
   <div class="sv-dt-seasons">${seasons.map((z,i)=>{
    const eps=Array.isArray(z.episodes)?z.episodes:[];
    const dn=eps.filter(Boolean).length;
    const full=eps.length>0&&dn===eps.length;
    return `<button type="button" data-season="${i}" class="${i===season?'active':''}${full?' is-full':''}"><span>Season ${z.number}</span><small>${full?svCheckSvg:dn+'/'+eps.length}</small></button>`;
   }).join('')||'<div class="sv-dt-noseason">No seasons added yet. Tap Edit to add seasons.</div>'}</div>

   ${s?`
   <div class="sv-dt-eps">${s.episodes.map((v,i)=>{
    const isNext=!!(nextEp&&nextEp.si===season&&nextEp.ei===i);
    return `<button type="button" data-episode="${i}" class="${v?'watched':''}${isNext?' is-next':''}" aria-label="Episode ${i+1}${v?' watched':''}">
     <small>${isNext?'NEXT':'EP'}</small>
     <b>${i+1}</b>
     <span class="sv-ep-mark">${v?svCheckSvg:svDotSvg}</span>
    </button>`;
   }).join('')}</div>
   <div class="sv-dt-epactions">
    <button type="button" class="is-fill" id="svAll">${svCheckSvg}Mark season watched</button>
    <button type="button" id="svNone">Reset season</button>
   </div>`:''}

   <div class="sv-dt-review">
    <div class="sv-dt-rev-head">
     <small>YOUR REVIEW</small>
     <button type="button" id="svDNoteEdit">${x.note?'Edit':'+ Add'}</button>
    </div>
    <p${x.note?'':' class="is-empty"'}>${esc(x.note||'Write your thoughts, favorite moments, or rating notes.')}</p>
   </div>
  </div>
 </div>`;

 $('#svDBack').onclick=()=>detailBox.hidden=true;
 $('#svDEdit').onclick=()=>{detailBox.hidden=true;form(x)};
 $('#svDRate').onclick=()=>{detailBox.hidden=true;form(x)};
 $('#svDNoteEdit').onclick=()=>{detailBox.hidden=true;form(x)};
 $('#svDFav').onclick=()=>{x.favorite=!x.favorite;save();draw()};
 $('#svDNext')?.addEventListener('click',()=>{
  if(!nextEp)return;
  x.seasons[nextEp.si].episodes[nextEp.ei]=true;
  season=nextEp.si;
  if(pct(x)===100&&total(x)>0)x.status='completed';
  save();draw();
 });
 if(typeof svBindDetailList==='function')svBindDetailList(x,draw);
 $('#svDetailContent').querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>{season=+b.dataset.season;draw()});
 $('#svDetailContent').querySelectorAll('[data-episode]').forEach(b=>b.onclick=()=>{
  s.episodes[+b.dataset.episode]=!s.episodes[+b.dataset.episode];
  if(pct(x)===100&&total(x)>0)x.status='completed';
  save();draw()
 });
 $('#svAll')?.addEventListener('click',()=>{s.episodes.fill(true);if(pct(x)===100&&total(x)>0)x.status='completed';save();draw()});
 $('#svNone')?.addEventListener('click',()=>{s.episodes.fill(false);save();draw()});
 const actPill=$('#svDetailContent .sv-dt-seasons button.active');
 if(actPill&&typeof actPill.scrollIntoView==='function'){
  try{actPill.scrollIntoView({inline:'nearest',block:'nearest'})}catch(_){}
 }
 };
 detailBox.querySelector('.sv-detailbox').scrollTop=0;
 draw();
}
document.getElementById('csMore').onclick=open;
let swipeStart=null;
modal.addEventListener('touchstart',e=>{
 const t=e.touches[0];
 swipeStart=t.clientX<28?{x:t.clientX,y:t.clientY}:null;
},{passive:true});
modal.addEventListener('touchend',e=>{
 if(!swipeStart)return;
 const t=e.changedTouches[0],dx=t.clientX-swipeStart.x,dy=t.clientY-swipeStart.y;
 swipeStart=null;
 if(dx>95&&Math.abs(dy)<75)close();
},{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('open'))close()});

let completionMigrated=false;
items.forEach(x=>{
 if(total(x)>0&&watched(x)===total(x)&&x.status!=='completed'){
  x.status='completed';
  completionMigrated=true;
 }
});
if(completionMigrated)save();
else render();

if(typeof sb!=='undefined'&&sb?.auth){
 sb.auth.onAuthStateChange((ev,sess)=>{
  if(sess?.user){
   const user=sess.user;
   setTimeout(()=>activateSeriesSync(user),0);
  }else if(ev==='SIGNED_OUT'){
   activateSeriesSync(null);
  }
 });
 sb.auth.getSession().then(({data})=>{
  if(data?.session?.user)activateSeriesSync(data.session.user);
 }).catch(e=>console.warn('Series Vault session:',e.message||e));
}

window.addEventListener('online',()=>{
 if(syncUser)setTimeout(()=>syncNow(),500);
});
window.addEventListener('focus',()=>{
 if(syncUser)setTimeout(()=>syncNow(),500);
});

/* SV_ANALYTICS_V1 — screenshot-inspired statistics */
const svAnalytics=document.createElement('section');
svAnalytics.id='svAnalytics';
svAnalytics.innerHTML=`
 <div class="sva-top">
  <span></span><b>Stats</b>
  <div>
   <button id="svaThemeToggle" type="button" aria-label="Toggle theme"></button>
   <button id="svaShare" aria-label="Share">
    <svg viewBox="0 0 24 24" aria-hidden="true">
     <path d="M12 15V3m-5 5 5-5 5 5"/>
     <path d="M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/>
    </svg>
   </button>
   <button id="svaSettings" aria-label="Settings">
    <svg viewBox="0 0 24 24" aria-hidden="true">
     <path d="M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z"/>
     <path d="m19.4 13.5 1.1.9-1.5 2.6-1.4-.5a7.7 7.7 0 0 1-1.7 1l-.3 1.5h-3l-.3-1.5a7.7 7.7 0 0 1-1.7-1l-1.4.5-1.5-2.6 1.1-.9a7 7 0 0 1 0-2l-1.1-.9 1.5-2.6 1.4.5a7.7 7.7 0 0 1 1.7-1l.3-1.5h3l.3 1.5a7.7 7.7 0 0 1 1.7 1l1.4-.5 1.5 2.6-1.1.9a7 7 0 0 1 0 2Z" transform="translate(-1.4 -1.5)"/>
    </svg>
   </button>
  </div>
 </div>
 <section class="sva-rank">
  <h3><svg class="sva-rank-medal" viewBox="0 0 32 32" aria-hidden="true"><path d="m9 3 7 10 7-10h-6l-1 5-1-5z" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"/><circle cx="16" cy="21" r="8" fill="none" stroke="currentColor" stroke-width="2.3"/><path d="m16 16 1.6 3.2 3.5.5-2.5 2.4.6 3.5-3.2-1.7-3.2 1.7.6-3.5-2.5-2.4 3.5-.5z" fill="currentColor"/></svg> &nbsp;Viewer Rank</h3>
  <div class="sva-rankbody">
   <div class="sva-chip"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="17" y="17" width="30" height="30" rx="3" fill="none" stroke="currentColor" stroke-width="3.5"/><rect x="24" y="24" width="16" height="16" rx="1" fill="none" stroke="currentColor" stroke-width="3"/><path d="M23 7v10M32 7v10M41 7v10M23 47v10M32 47v10M41 47v10M7 23h10M7 32h10M7 41h10M47 23h10M47 32h10M47 41h10" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg></div>
   <div><h2 id="svaRank">New Viewer</h2><p id="svaRankText">Your viewing journey starts here.</p></div>
  </div>
  <div class="sva-rankline"><i id="svaRankFill"></i></div>
  <div class="sva-ranklabels"><span id="svaRankCount">0 episodes watched</span><span id="svaRankNext">Start watching</span></div>
 </section>
 <div class="sva-grid">
  <article><span class="sva-icon green"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="currentColor"/><path d="M16 11.5 29 20 16 28.5z" fill="#17251b"/></svg></span><b id="svaEpisodes">0</b><small>Episodes Watched</small></article>
  <article><span class="sva-icon blue"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="currentColor"/><path d="M20 8v12h12A12 12 0 0 0 20 8Z" fill="#172438"/><path d="M20 20V8A12 12 0 1 0 32 20Z" fill="#172438" opacity=".3"/></svg></span><b id="svaTime">Not tracked</b><small>Watch Time</small></article>
  <article><span class="sva-icon purple"><svg viewBox="0 0 40 40"><rect x="5" y="9" width="30" height="23" rx="4" fill="currentColor"/><path d="M16 35h8M20 32v3" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></span><b id="svaShows">0</b><small>Total Shows</small></article>
  <article><span class="sva-icon orange"><svg viewBox="0 0 40 40"><path d="M20 3c3 0 4 5 7 5s7-2 9 1-1 6 1 9-2 6-5 8-3 8-7 9-5-3-9-3-7 0-8-4 2-6 0-9 1-7 5-9 3-7 7-7Z" fill="currentColor"/><path d="m20 11 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="#70451d"/></svg></span><b id="svaCompleted">0</b><small>Completed</small></article>
 </div>
 <section class="sva-genres">
  <h3><svg class="sva-heading-icon" viewBox="0 0 40 40" aria-hidden="true"><path d="M5 8 22 5l4 21-17 4z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M10 16h4m2-1 3 2M12 22q4 5 8-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="m23 11 12 2-3 20-13-2z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="m25 19 3 1m3 0 2-1m-8 7q3 3 6 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg> &nbsp;Top Genres</h3>
  <div id="svaGenreList"></div>
 </section>

 <section class="sva-achievements">
  <div class="sva-ach-head">
   <div><h3>🏆 Trophy Room</h3><p>Your journey. Your legacy.</p></div>
   <span id="svaAchievementCount">0 / 25</span>
  </div>
  <div class="sva-reward-wallet">
   <div class="sva-wallet-top">
    <div><small>YOUR REWARD WALLET</small><strong>✦ <b id="svaRewardXP">0</b> XP</strong></div>
    <div class="sva-wallet-claimed"><b id="svaRewardClaimed">0</b><small>CLAIMED</small></div>
   </div>
   <div class="sva-wallet-history">
    <span>RECENT CLAIMS</span>
    <div id="svaRewardHistory">No rewards claimed yet.</div>
   </div>
  </div>
  <div class="sva-rewards-center" id="svaRewardsCenter">
   <div class="sva-rewards-heading"><div><small>EXCLUSIVE REWARDS</small><h3>✦ Rewards Center</h3><p>Earn XP. Unlock your collection.</p></div><span>✦ XP</span></div>
   <div class="sva-daily-card">
    <div class="sva-daily-top"><div><small>DAILY BONUS</small><h4>🎁 Daily Check-in</h4><p id="svaDailyMessage">Your next reward is waiting.</p></div><div class="sva-streak"><b id="svaStreakCount">0</b><small>DAY STREAK</small></div></div>
    <button type="button" id="svaDailyClaim" data-daily>CLAIM DAILY REWARD</button>
   </div>
   <div class="sva-shop-head"><div><small>SPEND YOUR XP</small><h4>🛍️ Rewards Shop</h4></div><span id="svaShopBalance">0 XP</span></div>
   <div class="sva-shop-grid" id="svaShopGrid"></div>
   <div class="sva-badge-section"><div class="sva-shop-head"><div><small>YOUR COLLECTION</small><h4>🏅 Collectible Badges</h4></div></div><div id="svaBadgeCollection"></div></div>
   <div class="sva-reward-ledger"><div class="sva-shop-head"><div><small>YOUR ACTIVITY</small><h4>📜 Rewards History</h4></div></div><div id="svaRewardLedger">No transactions yet.</div></div>
  </div>
  <div class="sva-ach-summary">
   <div class="sva-ach-total"><strong id="svaAchUnlocked">0</strong><span>UNLOCKED</span></div>
   <div class="sva-ach-total"><strong id="svaAchRemaining">25</strong><span>REMAINING</span></div>
   <div class="sva-ach-overall">
    <div><span>COLLECTION PROGRESS</span><b id="svaAchPercent">0%</b></div>
    <div class="sva-ach-overall-track"><i id="svaAchOverallFill"></i></div>
   </div>
  </div>
  <div class="sva-ach-grid" id="svaAchievementGrid"></div>
 </section>
 <p class="sva-note">Statistics are calculated from your Series Vault library.</p>
`;
modal.querySelector('.sv-app').appendChild(svAnalytics);

const svPlaceholder=document.createElement('section');
svPlaceholder.id='svPlaceholder';
svPlaceholder.innerHTML='<div class="sva-placeholder-icon">✦</div><h2 id="svaPlaceholderTitle">Coming soon</h2><p id="svaPlaceholderText">This section is being prepared.</p>';
modal.querySelector('.sv-app').appendChild(svPlaceholder);


const SV_PROFILE_KEY='series_vault_profile_v1';
let svProfileData={name:'Player',avatar:''};
try{
 const p=JSON.parse(localStorage.getItem(SV_PROFILE_KEY)||'{}');
 if(p&&typeof p==='object'){
  svProfileData.name=String(p.name||'Player').slice(0,24);
  svProfileData.avatar=typeof p.avatar==='string'?p.avatar:'';
 }
}catch(e){}
function svProfileSave(){
 localStorage.setItem(SV_PROFILE_KEY,JSON.stringify(svProfileData));
}

const svProfile=document.createElement('section');
svProfile.id='svProfile';
svProfile.innerHTML=`
 <div class="svp-cinematic">
  <div class="svp-cover-art"><span>🎞</span></div>
  <div class="svp-avatar-wrap">
   <img id="svpAvatar" alt="Profile avatar">
   <span id="svpInitial">P</span>
   <label for="svpPhoto" class="svp-camera">📷</label>
   <input id="svpPhoto" type="file" accept="image/*" hidden>
  </div>
  <div class="svp-identity">
   <h2><span id="svpName">Player</span> <b>♛</b></h2>
   <small>SERIES VAULT MEMBER</small>
   <button id="svpEditName" type="button">✎ Edit Profile</button>
  </div>
  <div class="svp-rank">
   <div class="svp-shield"><span>★</span><b id="svpLevel">LEVEL 1</b></div>
   <strong id="svpXP">0 XP</strong>
  </div>
  <div class="svp-xpbar"><i id="svpProgress"></i></div>
  <small class="svp-next" id="svpNext">250 XP to next level</small>
 </div>

 <div class="svp-stats">
  <article><span class="svp-stat-icon blue">▣</span><div><strong id="svpShows">0</strong><small>Titles</small></div></article>
  <article><span class="svp-stat-icon purple">▶</span><div><strong id="svpEpisodes">0</strong><small>Episodes watched</small></div></article>
  <article><span class="svp-stat-icon green">✓</span><div><strong id="svpCompleted">0</strong><small>Completed</small></div></article>
  <article><span class="svp-stat-icon gold">🏆</span><div><strong id="svpBadgeCount">0</strong><small>Badges</small></div></article>
 </div>

 <div class="svp-mid-grid">
  <section class="svp-panel svp-equipped">
   <h3>Equipped Badge</h3>
   <div id="svpBadge" class="svp-badge">
    <span>🏆</span><div><strong>No badge equipped</strong><small>Equip a badge in Trophy Room</small></div>
   </div>
  </section>
  <section class="svp-panel">
   <div class="svp-panel-heading"><h3>Achievement Showcase</h3><small>YOUR MILESTONES</small></div>
   <div class="svp-achievements" id="svpAchievements"></div>
  </section>
 </div>

 <section class="svp-panel svp-appearance">
  <div class="svp-appearance-head"><h3>Appearance</h3><small id="svpThemeLabel">Dark</small></div>
  <div class="sv-theme-seg" id="svThemeSeg">
   <button type="button" data-theme="dark"><svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>Dark</button>
   <button type="button" data-theme="light"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>Light</button>
   <button type="button" data-theme="auto"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg>Auto</button>
  </div>
 </section>

 <div class="svp-bottom-grid">
  <section class="svp-panel">
   <h3>Favorite Genres</h3>
   <div id="svpGenres"></div>
  </section>
  <section class="svp-journey">
   <span>★</span>
   <div><h3>Your Watching Journey</h3>
   <p id="svpJourneyText">Your story in Series Vault starts here.</p>
   <small id="svpStreak">Keep watching to build your journey.</small></div>
  </section>
 </div>
 <p class="svp-foot">SERIES VAULT · YOUR PERSONAL WATCHING PROFILE</p>
`;
modal.querySelector('.sv-app').appendChild(svProfile);

function svProfileRender(){
 const xp=Math.max(0,Number(rewardData.xp)||0);
 const level=Math.floor(xp/500)+1;
 const progress=xp%500;
 const episodes=items.reduce((n,x)=>n+watched(x),0);
 const completed=items.filter(x=>x.status==='completed').length;
 const badge=svRewardShop.find(x=>x.id===rewardData.equippedBadge&&x.type==='badge');
 const ownedBadges=svRewardShop.filter(x=>x.type==='badge'&&rewardData.owned&&rewardData.owned[x.id]).length;

 $('#svpName').textContent=svProfileData.name;
 $('#svpInitial').textContent=(svProfileData.name.trim()[0]||'P').toUpperCase();
 const avatar=$('#svpAvatar');
 avatar.src=svProfileData.avatar||'';
 avatar.style.display=svProfileData.avatar?'block':'none';
 $('#svpInitial').style.display=svProfileData.avatar?'none':'grid';

 $('#svpLevel').textContent='LEVEL '+level;
 $('#svpXP').textContent=xp.toLocaleString()+' XP';
 $('#svpProgress').style.width=(progress/500*100)+'%';
 $('#svpNext').textContent=progress+' / 500 XP to next level';

 $('#svpShows').textContent=items.length;
 $('#svpEpisodes').textContent=episodes;
 $('#svpCompleted').textContent=completed;
 $('#svpBadgeCount').textContent=ownedBadges;

 const badgeBox=$('#svpBadge');
 badgeBox.innerHTML=badge
  ?'<span></span><div><strong></strong><small>✦ Currently equipped</small></div>'
  :'<span>🏆</span><div><strong>No badge equipped</strong><small>Choose one in Trophy Room</small></div>';
 if(badge){
  badgeBox.querySelector('span').innerHTML=svBadgeArt(badge.id);
  badgeBox.querySelector('strong').textContent=badge.name;
 }

 const milestones=[
  {icon:'🏆',name:'First Steps',desc:'Add your first title',done:items.length>=1},
  {icon:'🎬',name:'Episode Explorer',desc:'Watch 10 episodes',done:episodes>=10},
  {icon:'🏁',name:'Finisher',desc:'Complete a series',done:completed>=1},
  {icon:'⭐',name:'Vault Veteran',desc:'Earn 500 XP',done:xp>=500}
 ];
 $('#svpAchievements').innerHTML=milestones.map(a=>
  '<article class="'+(a.done?'unlocked':'locked')+'"><span>'+a.icon+'</span><small>'+a.name+'</small><b>'+(a.done?'✓':'🔒')+'</b></article>'
 ).join('');

 const genreCounts={};
 items.forEach(x=>{
  let g=x.genre||x.genres||x.category;
  if(typeof g==='string')g=g.split(',');
  if(Array.isArray(g))g.forEach(v=>{
   if(typeof v==='string'&&v.trim())genreCounts[v.trim()]=(genreCounts[v.trim()]||0)+1;
  });
 });
 const genres=Object.entries(genreCounts).sort((a,b)=>b[1]-a[1]).slice(0,4);
 const maxGenre=Math.max(1,...genres.map(x=>x[1]));
 const genreIcons=['🍿','🎭','📺','💜'];
 $('#svpGenres').innerHTML=genres.length?genres.map((g,i)=>
  '<div class="svp-genre"><span>'+genreIcons[i]+'</span><small>'+esc(g[0])+'</small><i><b style="width:'+(g[1]/maxGenre*100)+'%"></b></i><strong>'+Math.round(g[1]/items.length*100)+'%</strong></div>'
 ).join(''):'<p class="svp-no-genres">Add genre information to your titles to see your favorites here.</p>';

 const streak=Math.max(0,Number(rewardData.streak)||0);
 $('#svpJourneyText').textContent=episodes
  ?'You have watched '+episodes.toLocaleString()+' episodes. Your journey keeps growing!'
  :'Your Series Vault journey is just getting started.';
 $('#svpStreak').textContent=streak?('🔥 '+streak+' day streak'): 'Every great watchlist starts with one show.';
}
svProfile.addEventListener('click',async e=>{
 if(e.target.closest('#svpEditName')){
  const name=await svPrompt('Edit Profile Name',svProfileData.name,'Your player name');
  if(name!==null&&name.trim()){
   svProfileData.name=name.trim().slice(0,24);
   try{svProfileSave();svProfileRender()}
   catch(err){svAlert('Error','Could not save profile.')}
  }
 }
});
$('#svpPhoto').addEventListener('change',e=>{
 const file=e.target.files&&e.target.files[0];
 if(!file)return;
 if(!file.type.startsWith('image/')||file.size>900*1024){
  svAlert('Image Too Large','Choose an image under 900 KB.');
  e.target.value='';
  return;
 }
 const reader=new FileReader();
 reader.onload=()=>{
  svProfileData.avatar=String(reader.result||'');
  try{svProfileSave();svProfileRender()}
  catch(err){svAlert('Error','Image could not be saved. Try a smaller photo.')}
 };
 reader.readAsDataURL(file);
});

const svBottom=document.createElement('nav');
svBottom.id='svBottomNav';
svBottom.innerHTML=`
 <i class="sva-liquid-indicator"></i>
 <button data-page="watchlist"><span><svg viewBox="0 0 32 32"><rect x="5" y="4" width="23" height="25" rx="3" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M11 11h12M11 16h12M11 21h12M7 11h1M7 16h1M7 21h1" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/></svg></span><small>Watchlist</small></button>
 <button data-page="recommend"><span><svg viewBox="0 0 32 32"><path d="M16 3.5 19.4 11.2 27.5 12 21.3 17.5 23.2 25.6 16 21.3 8.8 25.6 10.7 17.5 4.5 12 12.6 11.2Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M25.5 3.5v5M23 6h5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></span><small>Recommend</small></button>
 <button data-page="shows" class="selected"><span><svg viewBox="0 0 32 32"><rect x="4" y="5" width="24" height="17" rx="2.5" fill="currentColor"/><path d="M12 27h8M16 22v5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></span><small>TV Shows</small></button>
 <button data-page="discover"><span><svg viewBox="0 0 32 32"><rect x="4" y="4" width="7" height="7" rx="2" fill="currentColor"/><rect x="12.5" y="4" width="7" height="7" rx="2" fill="currentColor" opacity=".78"/><rect x="21" y="4" width="7" height="7" rx="2" fill="currentColor" opacity=".5"/><rect x="4" y="12.5" width="7" height="7" rx="2" fill="currentColor" opacity=".72"/><rect x="12.5" y="12.5" width="7" height="7" rx="2" fill="currentColor"/><rect x="21" y="12.5" width="7" height="7" rx="2" fill="currentColor" opacity=".82"/><rect x="4" y="21" width="7" height="7" rx="2" fill="currentColor" opacity=".45"/><rect x="12.5" y="21" width="7" height="7" rx="2" fill="currentColor" opacity=".85"/><rect x="21" y="21" width="7" height="7" rx="2" fill="currentColor"/></svg></span><small>Ratings</small></button>
 <button data-page="stats"><span><svg viewBox="0 0 32 32"><rect x="4" y="17" width="6" height="12" rx="2" fill="currentColor"/><rect x="13" y="9" width="6" height="20" rx="2" fill="currentColor"/><rect x="22" y="3" width="6" height="26" rx="2" fill="currentColor"/></svg></span><small>Stats</small></button>
 <button data-page="profile"><span><svg viewBox="0 0 32 32"><circle cx="16" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M4 28c0-7 5-11 12-11s12 4 12 11" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></span><small>Profile</small></button>`;
modal.appendChild(svBottom);

function svAnalyticsRender(){
 const episodes=items.reduce((n,x)=>n+watched(x),0);
 const shows=items.length;
 const completed=items.filter(x=>x.status==='completed').length;
 const tiers=[
  {name:'New Viewer',min:0,max:10,desc:'Your viewing journey starts here.'},
  {name:'Casual Viewer',min:10,max:100,desc:'You are building your watch history.'},
  {name:'Binge Watcher',min:100,max:500,desc:'Your dedication is showing.'},
  {name:'The Algorithm',min:500,max:5000,desc:"Streaming platforms don't recommend shows to you. You recommend shows to them."},
  {name:'The Diviner',min:5000,max:10000,desc:'You have reached elite viewer status.'},
  {name:'Legendary Viewer',min:10000,max:10000,desc:'An extraordinary viewing journey.'}
 ];
 let rank=tiers.findIndex((t,i)=>episodes>=t.min&&(i===tiers.length-1||episodes<t.max));
 if(rank<0)rank=tiers.length-1;
 const tier=tiers[rank];
 const next=tiers[rank+1];
 const progress=next?Math.max(0,Math.min(100,(episodes-tier.min)/(tier.max-tier.min)*100)):100;
 $('#svaRank').textContent=tier.name;
 $('#svaRankText').textContent=tier.desc;
 $('#svaRankFill').style.width=progress+'%';
 $('#svaRankCount').textContent=episodes.toLocaleString()+' episodes watched';
 $('#svaRankNext').textContent=next?(next.min-episodes).toLocaleString()+' to '+next.name:'Maximum rank reached';
 $('#svaEpisodes').textContent=episodes.toLocaleString();
 $('#svaShows').textContent=shows.toLocaleString();
 $('#svaCompleted').textContent=completed.toLocaleString();
 $('#svaTime').textContent='Not tracked';

 const genres={};
 items.forEach(x=>{
  const names=String(x.genre||'').split(',').map(g=>g.trim()).filter(Boolean);
  if(!names.length)return;
  const weight=watched(x)||1;
  names.forEach(g=>genres[g]=(genres[g]||0)+weight/names.length);
 });
 const sorted=Object.entries(genres).sort((a,b)=>b[1]-a[1]).slice(0,8);
 const max=sorted[0]?.[1]||1;
 const colors=['#ed5151','#65c96b','#7479ed','#d58b42','#b44cdb','#36b8b5','#e17caa','#8b9aaa'];
 $('#svaGenreList').innerHTML=sorted.length?sorted.map(([name,value],i)=>`
  <div class="sva-genre">
   <span>${esc(name)}</span>
   <div><i style="width:${Math.max(2,value/max*100)}%;background:${colors[i]}"></i></div>
   <small>${Math.round(value/sorted.reduce((n,x)=>n+x[1],0)*100)}%</small>
  </div>`).join(''):'<p class="sva-empty">Add genres to your titles to see your top genres.</p>';


 const uniqueGenres=new Set(items.flatMap(x=>String(x.genre||'').split(',').map(g=>g.trim().toLowerCase()).filter(Boolean))).size;

 const achievements=[
  {name:'First Step',desc:'Watch your first episode',icon:'▶️',tier:'bronze',type:'episodes',goal:1},
  {name:'Warm Up',desc:'Watch 10 episodes',icon:'🎬',tier:'bronze',type:'episodes',goal:10},
  {name:'Episode Hunter',desc:'Watch 50 episodes',icon:'🎯',tier:'bronze',type:'episodes',goal:50},
  {name:'Century Club',desc:'Reach 100 episodes',icon:'💯',tier:'silver',type:'episodes',goal:100},
  {name:'Binge Master',desc:'Watch 500 episodes',icon:'🔥',tier:'silver',type:'episodes',goal:500},
  {name:'Marathon Viewer',desc:'Watch 1,000 episodes',icon:'🍿',tier:'gold',type:'episodes',goal:1000},
  {name:'Screen Legend',desc:'Watch 2,000 episodes',icon:'🎥',tier:'gold',type:'episodes',goal:2000},
  {name:'Streaming Titan',desc:'Watch 5,000 episodes',icon:'⚡',tier:'diamond',type:'episodes',goal:5000},
  {name:'Immortal Viewer',desc:'Watch 10,000 episodes',icon:'👑',tier:'legendary',type:'episodes',goal:10000},

  {name:'Collector',desc:'Add 5 titles to your vault',icon:'📚',tier:'bronze',type:'shows',goal:5},
  {name:'Vault Builder',desc:'Collect 10 titles',icon:'🏛️',tier:'silver',type:'shows',goal:10},
  {name:'Curator',desc:'Collect 20 titles',icon:'🗂️',tier:'gold',type:'shows',goal:20},
  {name:'Grand Collector',desc:'Collect 50 titles',icon:'💎',tier:'diamond',type:'shows',goal:50},
  {name:'The Archive',desc:'Collect 100 titles',icon:'🏆',tier:'legendary',type:'shows',goal:100},

  {name:'First Finale',desc:'Complete your first title',icon:'🏁',tier:'bronze',type:'completed',goal:1},
  {name:'Completionist',desc:'Complete 5 titles',icon:'✅',tier:'silver',type:'completed',goal:5},
  {name:'Finisher',desc:'Complete 10 titles',icon:'🎖️',tier:'gold',type:'completed',goal:10},
  {name:'Master Finisher',desc:'Complete 25 titles',icon:'🥇',tier:'diamond',type:'completed',goal:25},
  {name:'Perfect Record',desc:'Complete 50 titles',icon:'🌟',tier:'legendary',type:'completed',goal:50},
  {name:'Ultimate Completionist',desc:'Complete 100 titles',icon:'👑',tier:'legendary',type:'completed',goal:100},

  {name:'Genre Explorer',desc:'Explore 3 genres',icon:'🧭',tier:'bronze',type:'genres',goal:3},
  {name:'Genre Master',desc:'Explore 6 genres',icon:'🌌',tier:'silver',type:'genres',goal:6},
  {name:'Genre Universe',desc:'Explore 10 genres',icon:'🌐',tier:'gold',type:'genres',goal:10},

  {name:'Ultimate Fan',desc:'Watch 100 episodes and complete 5 titles',icon:'💠',tier:'diamond',type:'special',goal:100,value:Math.min(episodes/100,completed/5)*100},
  {name:'Living Legend',desc:'Watch 1,000 episodes and collect 20 titles',icon:'👑',tier:'legendary',type:'special',goal:100,value:Math.min(episodes/1000,shows/20)*100}
 ];

 const values={episodes,shows,completed,genres:uniqueGenres};
 achievements.forEach(a=>{if(a.value===undefined)a.value=values[a.type]||0;});
 achievements.sort((a,b)=>{
  const doneA=a.value>=a.goal, doneB=b.value>=b.goal;
  if(doneA!==doneB)return Number(doneB)-Number(doneA);
  const category={episodes:1,shows:2,completed:3,genres:4,special:5};
  return (category[a.type]||9)-(category[b.type]||9) || a.goal-b.goal;
 });
 const unlocked=achievements.filter(a=>a.value>=a.goal).length;
 const percent=Math.round(unlocked/achievements.length*100);
 $('#svaAchievementCount').textContent=unlocked+' / '+achievements.length+' unlocked';
 $('#svaAchUnlocked').textContent=unlocked;
 $('#svaAchRemaining').textContent=achievements.length-unlocked;
 $('#svaAchPercent').textContent=percent+'%';
 $('#svaAchOverallFill').style.width=percent+'%';

 const tierLabel={bronze:'BRONZE',silver:'SILVER',gold:'GOLD',diamond:'DIAMOND',legendary:'LEGENDARY'};
 const rewardXP={bronze:50,silver:100,gold:150,diamond:250,legendary:500};

 $('#svaRewardXP').textContent=rewardData.xp.toLocaleString();
 $('#svaRewardClaimed').textContent=Object.keys(rewardData.claimed).length;

 const recent=rewardData.history.slice(0,5);
 $('#svaRewardHistory').innerHTML=recent.length
  ?recent.map(x=>`<div><span>${esc(x.name)}</span><b>+${Number(x.xp)||0} XP</b></div>`).join('')
  :'No rewards claimed yet.';


 const today=svRewardDate();
 const yesterday=svRewardYesterday();
 const dailyClaimed=rewardData.daily.lastDate===today;
 const nextStreak=rewardData.daily.lastDate===yesterday
  ?Math.max(0,Number(rewardData.streak)||0)+1:1;
 const dailyXP=50+Math.min(nextStreak-1,6)*25;

 $('#svaStreakCount').textContent=rewardData.streak||0;
 $('#svaDailyMessage').textContent=dailyClaimed
  ?'You have claimed today’s reward. Come back tomorrow!'
  :'Claim '+dailyXP+' XP and keep your streak alive.';
 const dailyBtn=$('#svaDailyClaim');
 dailyBtn.disabled=dailyClaimed;
 dailyBtn.textContent=dailyClaimed?'✓ CLAIMED TODAY':'CLAIM +'+dailyXP+' XP';
 $('#svaShopBalance').textContent=rewardData.xp.toLocaleString()+' XP';

 $('#svaShopGrid').innerHTML=svRewardShop.map(item=>{
  const owned=!!rewardData.owned[item.id];
  const action=owned
   ?(item.type==='theme'
     ?`<button type="button" data-apply="${item.id}">APPLY THEME</button>`
     :'<button type="button" disabled>✓ OWNED</button>')
   :`<button type="button" data-buy="${item.id}" ${rewardData.xp<item.cost?'disabled':''}>UNLOCK · ${item.cost} XP</button>`;
  return `<article class="sva-shop-item ${owned?'is-owned':''}">
   <div class="sva-shop-icon">${item.type==='badge'?svBadgeArt(item.id):item.icon}</div>
   <b>${esc(item.name)}</b><small>${item.type==='theme'?'PREMIUM THEME':'COLLECTIBLE BADGE'}</small>
   ${action}
  </article>`;
 }).join('');

 const badges=svRewardShop.filter(x=>x.type==='badge'&&rewardData.owned[x.id]);
 $('#svaBadgeCollection').innerHTML=badges.length
  ?badges.map(x=>`<button type="button" class="sva-owned-badge ${rewardData.equippedBadge===x.id?'equipped':''}" data-equip="${x.id}">${svBadgeArt(x.id)} ${esc(x.name)} ${rewardData.equippedBadge===x.id?'✓ EQUIPPED':'EQUIP'}</button>`).join('')
  :'<p class="sva-reward-empty">Your badge collection is waiting for its first unlock.</p>';

 const ledger=rewardData.history.slice(0,12);
 $('#svaRewardLedger').innerHTML=ledger.length
  ?ledger.map(x=>`<div class="sva-ledger-row"><span>${esc(x.name||'Reward')}</span><b class="${Number(x.xp)<0?'spent':'earned'}">${Number(x.xp)>0?'+':''}${Number(x.xp)||0} XP</b></div>`).join('')
  :'<p class="sva-reward-empty">Your reward activity will appear here.</p>';

 const center=$('#svaRewardsCenter');
 if(center&&!center.dataset.bound){
  center.dataset.bound='1';
  center.addEventListener('click',e=>{
   const daily=e.target.closest('[data-daily]');
   const buy=e.target.closest('[data-buy]');
   const apply=e.target.closest('[data-apply]');
   const equip=e.target.closest('[data-equip]');
   const old=JSON.stringify(rewardData);
   let changed=false;

   if(daily){
    const date=svRewardDate();
    if(rewardData.daily.lastDate===date)return;
    const streak=rewardData.daily.lastDate===svRewardYesterday()
     ?Math.max(0,Number(rewardData.streak)||0)+1:1;
    const amount=50+Math.min(streak-1,6)*25;
    rewardData.streak=streak;
    rewardData.daily={...rewardData.daily,lastDate:date};
    rewardData.xp+=amount;
    rewardData.history.unshift({name:'Daily Check-in · Day '+streak,xp:amount,claimedAt:new Date().toISOString()});
    changed=true;
   }else if(buy){
    const item=svRewardShop.find(x=>x.id===buy.dataset.buy);
    if(!item||rewardData.owned[item.id]||rewardData.xp<item.cost)return;
    rewardData.xp-=item.cost;
    rewardData.owned[item.id]=true;
    rewardData.history.unshift({name:'Unlocked '+item.name,xp:-item.cost,claimedAt:new Date().toISOString()});
    if(item.type==='theme'){
     try{
      const look=JSON.parse(localStorage.getItem('tk_look')||'{}');
      look.acc=item.theme;
      localStorage.setItem('tk_look',JSON.stringify(look));
      if(typeof lookApply==='function')lookApply();
     }catch(err){}
    }
    changed=true;
   }else if(apply){
    const item=svRewardShop.find(x=>x.id===apply.dataset.apply);
    if(!item||item.type!=='theme'||!rewardData.owned[item.id])return;
    try{
     const look=JSON.parse(localStorage.getItem('tk_look')||'{}');
     look.acc=item.theme;
     localStorage.setItem('tk_look',JSON.stringify(look));
     if(typeof lookApply==='function')lookApply();
    }catch(err){}
    return;
   }else if(equip){
    const item=svRewardShop.find(x=>x.id===equip.dataset.equip);
    if(!item||item.type!=='badge'||!rewardData.owned[item.id])return;
    rewardData.equippedBadge=item.id;
    changed=true;
   }
   if(!changed)return;
   rewardData.history=rewardData.history.slice(0,100);
   try{saveRewardData();}
   catch(err){
    rewardData=JSON.parse(old);
    svAlert('Storage Full','Could not save reward. Check device storage.');
    return;
   }
   svAnalyticsRender();
  });
 }

 $('#svaAchievementGrid').innerHTML=achievements.map(a=>{
  const done=a.value>=a.goal;
  const progress=Math.min(100,Math.round(a.value/a.goal*100));
  const shown=a.type==='special'
   ?Math.min(100,Math.round(a.value))+'%'
   :Math.min(a.value,a.goal).toLocaleString()+' / '+a.goal.toLocaleString();
  const key=a.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const claimed=!!rewardData.claimed[key];
  const reward=rewardXP[a.tier]||50;
  const action=claimed
   ?'<button class="sva-claim-btn claimed" disabled>✓ CLAIMED</button>'
   :done
    ?`<button class="sva-claim-btn" type="button" data-claim="${esc(key)}">CLAIM +${reward} XP</button>`
    :'';

  return `<article class="sva-ach-card ${done?'is-unlocked':'is-locked'} ${a.tier}">
   <div class="sva-ach-icon ${a.tier}">${done?a.icon:'🔒'}</div>
   <div class="sva-ach-info">
    <div class="sva-ach-title">${esc(a.name)}</div>
    <p>${esc(a.desc)}</p>
    <div class="sva-ach-progress"><i style="width:${progress}%"></i></div>
    <div class="sva-ach-meta"><span>${tierLabel[a.tier]}</span><span>${done?'✓ UNLOCKED':shown}</span></div>
    ${action}
   </div>
   ${!done?'<span class="sva-ach-state">LOCKED</span>':''}
  </article>`;
 }).join('');

 $('#svaAchievementGrid').onclick=e=>{
  const btn=e.target.closest('[data-claim]');
  if(!btn)return;

  const key=btn.dataset.claim;
  const a=achievements.find(x=>
   x.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')===key
  );
  if(!a||a.value<a.goal||rewardData.claimed[key])return;

  const amount=rewardXP[a.tier]||50;
  const entry={name:a.name,xp:amount,claimedAt:new Date().toISOString()};

  rewardData.claimed[key]={xp:amount,claimedAt:entry.claimedAt};
  rewardData.xp+=amount;
  rewardData.history.unshift(entry);

  try{
   saveRewardData();
  }catch(err){
   delete rewardData.claimed[key];
   rewardData.xp-=amount;
   rewardData.history.shift();
   svAlert('Storage Full','Could not save reward. Check device storage.');
   return;
  }

  svAnalyticsRender();
 };


}

function svNavigate(page){
 if(svSharePreview&&!svSharePreview.hidden)svCloseSharePreview();
 modal.classList.remove('sv-analytics-mode','sv-special-mode','sv-profile-mode','sv-discover-mode','sv-recommend-mode','sv-lists-mode','sv-scrolled');
 modal.scrollTop=0;
 const navTarget=page==='lists'?'shows':page;
 svBottom.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.page===navTarget));
 requestAnimationFrame(svUpdateLiquid);
 if(page==='profile'){
  modal.classList.add('sv-profile-mode');
  svProfileRender();
 }else if(page==='stats'){
  modal.classList.add('sv-analytics-mode');
  svAnalyticsRender();
 }else if(page==='discover'){
  modal.classList.add('sv-discover-mode');
  svDiscoverOpen();
 }else if(page==='recommend'){
  modal.classList.add('sv-recommend-mode');
  svRecommendOpen();
 }else if(page==='lists'){
  modal.classList.add('sv-lists-mode');
  if(typeof svListsRender==='function')svListsRender();
 }else{
  if(page==='watchlist')tab='planned';
  else tab='all';
  $('#svTabs').querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  render();
 }
}

let svPageOrder=['watchlist','recommend','shows','discover','stats','profile'];
let svDrag=null,svSuppressClick=false;
const svLiquid=svBottom.querySelector('.sva-liquid-indicator');

function svUpdateLiquid(){
 const active=svBottom.querySelector('button.selected');
 if(!active||!svLiquid)return;
 const navRect=svBottom.getBoundingClientRect();
 const activeRect=active.getBoundingClientRect();
 const width=activeRect.width;
 const height=navRect.height-10;
 const x=activeRect.left-navRect.left+svBottom.scrollLeft;
 svLiquid.style.width=width+'px';
 svLiquid.style.height=height+'px';
 svLiquid.style.top='50%';
 svLiquid.style.bottom='auto';
 svLiquid.style.borderRadius='999px';
 svLiquid.style.transform='translate3d('+x+'px,-50%,0)';
}

function svPageAt(center){
 const buttons=[...svBottom.querySelectorAll('button[data-page]')];
 return buttons.reduce((best,b)=>{
  const r=b.getBoundingClientRect();
  const d=Math.abs(center-(r.left+r.width/2));
  return !best||d<best.d?{page:b.dataset.page,d}:best;
 },null)?.page;
}

svBottom.addEventListener('click',e=>{
 if(svSuppressClick){
  e.preventDefault();
  e.stopImmediatePropagation();
  return;
 }
 const b=e.target.closest('button[data-page]');
 if(b)svNavigate(b.dataset.page);
});

svBottom.addEventListener('pointerdown',e=>{
 const b=e.target.closest('#svBottomNav button.selected');
 if(e.button!==0||!b)return;

 const rect=svBottom.getBoundingClientRect();
 const br=b.getBoundingClientRect();
 const width=br.width;
 const pillLeft=br.left;
 svDrag={
  id:e.pointerId,
  startX:e.clientX,
  offset:e.clientX-pillLeft,
  width:width,
  startLeft:pillLeft-rect.left,
  targetPage:b.dataset.page,
  moved:false
 };
});

svBottom.addEventListener('pointermove',e=>{
 if(!svDrag||e.pointerId!==svDrag.id)return;

 const drag=svDrag;
 const dx=Math.abs(e.clientX-drag.startX);

 if(dx<6)return;

 if(!drag.moved){
  drag.moved=true;
  if(svBottom.setPointerCapture){
   try{svBottom.setPointerCapture(e.pointerId)}catch(_){}
  }
  svBottom.classList.add('sv-dragging');
 }

 const rect=svBottom.getBoundingClientRect();
 const max=svBottom.clientWidth-5-drag.width;
 const x=Math.max(5,Math.min(max,e.clientX-rect.left-drag.offset));

 svLiquid.style.width=drag.width+'px';
 svLiquid.style.height=(rect.height-10)+'px';
 svLiquid.style.top='50%';
 svLiquid.style.bottom='auto';
 svLiquid.style.borderRadius='999px';
 svLiquid.style.transform='translate3d('+x+'px,-50%,0)';

 drag.targetPage=svPageAt(rect.left+x+drag.width/2)||drag.targetPage;
});

function svFinishDrag(e){
 if(!svDrag||e.pointerId!==svDrag.id)return;

 const drag=svDrag;
 svDrag=null;
 svBottom.classList.remove('sv-dragging');

 if(drag.moved){
  svSuppressClick=true;
  svNavigate(drag.targetPage);
  setTimeout(()=>{svSuppressClick=false},350);
 }else{
  svUpdateLiquid();
 }
}

svBottom.addEventListener('pointerup',svFinishDrag);
svBottom.addEventListener('pointercancel',e=>{
 if(!svDrag||e.pointerId!==svDrag.id)return;
 svDrag=null;
 svBottom.classList.remove('sv-dragging');
 svUpdateLiquid();
});

window.addEventListener('resize',()=>{
 if(!svDrag)svUpdateLiquid();
});
/* SV_WATCHED_SHARE_V1 — compact watched-list card that fits one 1080x1920 image */
const SV_SHARE_W=1080,SV_SHARE_H=1920,SV_SHARE_PAD=64;
const SV_SHARE_GRID_TOP=396,SV_SHARE_GRID_BOTTOM=1800;
const SV_SHARE_MIN_TILE_H=58,SV_SHARE_MIN_TILE_W=96,SV_SHARE_MAX_COLS=8;
const SV_SHARE_FONT='-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",Roboto,Arial,sans-serif';
const SV_SHARE_STATUS={
 completed:{label:'Completed',color:'#30D158'},
 watching:{label:'Watching',color:'#64B5FF'},
 paused:{label:'Paused',color:'#FF9F0A'},
 dropped:{label:'Dropped',color:'#98989F'},
 planned:{label:'Watchlist',color:'#BF5AF2'}
};
const svShareProgress=x=>{
 const seasons=Array.isArray(x?.seasons)?x.seasons:[];
 let seen=0,total=0;
 seasons.forEach(s=>{
  const eps=Array.isArray(s?.episodes)?s.episodes:[];
  total+=eps.length;
  seen+=eps.filter(Boolean).length;
 });
 return {seen,total};
};
const svShareNum=n=>String(Math.max(0,Math.floor(Number(n)||0))).replace(/\B(?=(\d{3})+(?!\d))/g,',');
const svShareYmd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function svShareEntries(){
 const priority={completed:0,watching:1,paused:2,dropped:3,planned:4};
 return items.map((x,i)=>{
  const p=svShareProgress(x);
  const status=(x.status==='completed'||(p.total>0&&p.seen===p.total))?'completed':(x.status||'watching');
  return {x,i,p,status};
 }).filter(e=>e.p.seen>0||e.status==='completed'||e.status==='watching')
  .sort((a,b)=>((priority[a.status]??9)-(priority[b.status]??9))||(a.i-b.i));
}
const svShareItems=()=>svShareEntries().map(e=>e.x);

function svShareLayout(count){
 const total=Math.max(1,Math.floor(Number(count)||0));
 const width=SV_SHARE_W-SV_SHARE_PAD*2;
 const areaH=SV_SHARE_GRID_BOTTOM-SV_SHARE_GRID_TOP;
 const pick=(cols,forCount)=>{
  const gap=cols>=6?10:cols>=4?12:14;
  const rows=Math.max(1,Math.ceil(forCount/cols));
  const tileW=Math.floor((width-gap*(cols-1))/cols);
  const tileH=Math.min(cols===1?150:126,Math.floor((areaH-gap*(rows-1))/rows));
  return {cols,rows,gap,tileW,tileH};
 };
 let box=null;
 if(total<=4)box=pick(1,total);
 else{
  for(let c=2;c<=SV_SHARE_MAX_COLS;c++){
   const cand=pick(c,total);
   if(cand.tileW>=SV_SHARE_MIN_TILE_W&&cand.tileH>=SV_SHARE_MIN_TILE_H){box=cand;break}
  }
  if(!box){
   const gap=10;
   const maxRows=Math.max(1,Math.floor((areaH+gap)/(SV_SHARE_MIN_TILE_H+gap)));
   const visible=Math.min(total,SV_SHARE_MAX_COLS*maxRows);
   box=pick(SV_SHARE_MAX_COLS,visible);
  }
 }
 const capacity=box.cols*box.rows;
 const visible=Math.min(total,capacity);
 const hidden=Math.max(0,total-visible);
 const usedH=box.rows*box.tileH+Math.max(0,box.rows-1)*box.gap;
 const gridY=SV_SHARE_GRID_TOP+Math.max(0,Math.floor((areaH-usedH)/2));
 return {
  total,visible,hidden,
  width:SV_SHARE_W,height:SV_SHARE_H,
  x:SV_SHARE_PAD,y:gridY,gridTop:SV_SHARE_GRID_TOP,gridBottom:SV_SHARE_GRID_BOTTOM,
  gridY,usedH,areaW:width,...box
 };
}

function svShareRoundRect(ctx,x,y,w,h,r){
 r=Math.max(0,Math.min(r,w/2,h/2));
 ctx.beginPath();
 ctx.moveTo(x+r,y);
 ctx.lineTo(x+w-r,y);
 ctx.quadraticCurveTo(x+w,y,x+w,y+r);
 ctx.lineTo(x+w,y+h-r);
 ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
 ctx.lineTo(x+r,y+h);
 ctx.quadraticCurveTo(x,y+h,x,y+h-r);
 ctx.lineTo(x,y+r);
 ctx.quadraticCurveTo(x,y,x+r,y);
 ctx.closePath();
}
function svShareText(ctx,text,x,y,font,color,align='left'){
 ctx.font=font;
 ctx.fillStyle=color;
 ctx.textAlign=align;
 ctx.textBaseline='middle';
 ctx.fillText(String(text),x,y);
}
function svShareEllipsis(ctx,text,maxW){
 text=String(text??'');
 if(ctx.measureText(text).width<=maxW)return text;
 const chars=Array.from(text);
 let lo=0,hi=chars.length;
 while(lo<hi){
  const mid=Math.ceil((lo+hi)/2);
  if(ctx.measureText(chars.slice(0,mid).join('')+'…').width<=maxW)lo=mid;
  else hi=mid-1;
 }
 const out=chars.slice(0,lo).join('').replace(/\s+$/,'');
 return (out||chars[0]||'')+'…';
}
function svShareWrap(ctx,text,maxW,maxLines){
 text=String(text??'').trim()||'Untitled';
 if(maxLines<=1||ctx.measureText(text).width<=maxW)return [svShareEllipsis(ctx,text,maxW)];
 const words=text.split(/\s+/);
 const lines=[];
 let idx=0;
 while(idx<words.length&&lines.length<maxLines-1){
  let line=words[idx++];
  if(ctx.measureText(line).width>maxW){lines.push(svShareEllipsis(ctx,line,maxW));continue}
  while(idx<words.length){
   const test=line+' '+words[idx];
   if(ctx.measureText(test).width<=maxW){line=test;idx++}
   else break;
  }
  lines.push(line);
 }
 if(idx<words.length&&lines.length<maxLines)lines.push(svShareEllipsis(ctx,words.slice(idx).join(' '),maxW));
 return lines.slice(0,maxLines);
}

const SV_WATCHED_THEMES={
 obsidian:{
  bg1:'#060608',bg2:'#100F13',bg3:'#08080A',
  glow1:'rgba(232,197,123,.22)',glow2:'rgba(96,130,255,.16)',glow3:'rgba(232,197,123,.10)',
  frame:'rgba(255,244,218,.14)',spec:'rgba(232,197,123,.68)',
  ink:'#FAF7F0',ink2:'rgba(245,238,224,.66)',ink3:'rgba(245,238,224,.44)',
  accent:'#E8C57B',accentSoft:'rgba(232,197,123,.16)',accentLine:'rgba(232,197,123,.40)',
  strip:'rgba(255,250,240,.06)',stripLine:'rgba(255,244,218,.14)',
  div:'rgba(255,244,218,.14)',tileBorder:'rgba(255,248,232,.14)',
  doneBg:'rgba(16,185,129,.88)',doneInk:'#FFFFFF',
  barBg:'rgba(255,255,255,.26)',barFill:'#E8C57B'
 },
 cinema:{
  bg1:'#04070F',bg2:'#0B1326',bg3:'#060B17',
  glow1:'rgba(10,132,255,.32)',glow2:'rgba(191,90,242,.20)',glow3:'rgba(100,210,255,.14)',
  frame:'rgba(255,255,255,.14)',spec:'rgba(100,210,255,.72)',
  ink:'#FFFFFF',ink2:'rgba(226,236,255,.68)',ink3:'rgba(226,236,255,.46)',
  accent:'#64D2FF',accentSoft:'rgba(10,132,255,.18)',accentLine:'rgba(100,210,255,.42)',
  strip:'rgba(255,255,255,.06)',stripLine:'rgba(255,255,255,.14)',
  div:'rgba(255,255,255,.14)',tileBorder:'rgba(255,255,255,.16)',
  doneBg:'rgba(48,209,88,.90)',doneInk:'#FFFFFF',
  barBg:'rgba(255,255,255,.24)',barFill:'#64D2FF'
 },
 pearl:{
  bg1:'#F7F5F0',bg2:'#ECE8DF',bg3:'#F2EFE9',
  glow1:'rgba(154,112,38,.12)',glow2:'rgba(0,122,255,.09)',glow3:'rgba(154,112,38,.08)',
  frame:'rgba(20,20,24,.10)',spec:'rgba(154,112,38,.55)',
  ink:'#141418',ink2:'rgba(20,20,24,.64)',ink3:'rgba(20,20,24,.46)',
  accent:'#9A7026',accentSoft:'rgba(154,112,38,.11)',accentLine:'rgba(154,112,38,.32)',
  strip:'rgba(255,255,255,.78)',stripLine:'rgba(20,20,24,.10)',
  div:'rgba(20,20,24,.12)',tileBorder:'rgba(20,20,24,.10)',
  doneBg:'rgba(36,161,72,.92)',doneInk:'#FFFFFF',
  barBg:'rgba(255,255,255,.35)',barFill:'#E8C57B'
 }
};
let svWatchedTheme='obsidian';
let svWatchedRenderSeq=0;

function svSharePosterLayout(count){
 const total=Math.max(1,Math.floor(Number(count)||0));
 const pad=50,top=376,bottom=1822;
 const areaW=SV_SHARE_W-pad*2,areaH=bottom-top;
 let cols;
 if(total<=1)cols=1;
 else if(total<=4)cols=2;
 else if(total<=9)cols=3;
 else if(total<=16)cols=4;
 else if(total<=25)cols=5;
 else if(total<=36)cols=6;
 else if(total<=49)cols=7;
 else cols=8;
 const gap=cols>=7?9:cols===6?11:14;
 const minTileH=cols>=7?125:cols===6?150:170;
 const maxRows=Math.max(1,Math.floor((areaH+gap)/(minTileH+gap)));
 const rowsNeeded=Math.ceil(total/cols);
 const rows=Math.min(rowsNeeded,maxRows);
 const capacity=cols*rows;
 const visible=Math.min(total,capacity);
 const hidden=Math.max(0,total-visible);
 // Keep true portrait movie-poster ratio (~1:1.42 matching TVmaze native 210x295)
 const ratio=1.42;
 const maxTileW=Math.floor((areaW-gap*(cols-1))/cols);
 const fitH=Math.floor((areaH-gap*(rows-1))/rows);
 const tileW=Math.max(76,Math.min(maxTileW,Math.floor(fitH/ratio)));
 const tileH=Math.max(110,Math.min(fitH,Math.floor(tileW*ratio)));
 const usedW=cols*tileW+gap*(cols-1);
 const usedH=rows*tileH+gap*(rows-1);
 const startX=Math.floor((SV_SHARE_W-usedW)/2);
 const startY=top+Math.max(0,Math.floor((areaH-usedH)/2));
 return {total,visible,hidden,cols,rows,gap,tileW,tileH,x:startX,y:startY,width:SV_SHARE_W,height:SV_SHARE_H,gridTop:top,gridBottom:bottom,gridY:startY,usedH,areaW};
}

function svShareLoadImg(url,cors,timeoutMs=4200){
 return new Promise(resolve=>{
  if(!url)return resolve(null);
  const img=new Image();
  let settled=false;
  const done=val=>{if(settled)return;settled=true;clearTimeout(tm);resolve(val)};
  const tm=setTimeout(()=>done(null),timeoutMs);
  if(cors)img.crossOrigin='anonymous';
  img.onload=()=>done(img.naturalWidth>0?img:null);
  img.onerror=()=>done(null);
  img.src=url;
 });
}
function svHueFromStr(s){
 let h=0;
 const t=String(s||'');
 for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%360;
 return h;
}
function svDrawCover(ctx,img,x,y,w,h){
 const ir=img.naturalWidth/img.naturalHeight,br=w/h;
 let sx=0,sy=0,sw=img.naturalWidth,sh=img.naturalHeight;
 if(ir>br){sw=img.naturalHeight*br;sx=(img.naturalWidth-sw)/2}
 else{sh=img.naturalWidth/br;sy=(img.naturalHeight-sh)*0.22}
 ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);
}

function svPaintWatchedCard(entries,imgMap,avImg,opts={}){
 const themeKey=opts.theme||svWatchedTheme||'obsidian';
 const t=SV_WATCHED_THEMES[themeKey]||SV_WATCHED_THEMES.obsidian;
 const now=opts.now instanceof Date?opts.now:new Date();
 const profile=opts.profile||svProfileData||{};
 const profileName=(String(profile.name||'Player').trim()||'Player').slice(0,24);
 const allItems=entries.map(e=>e.x);
 const layout=svSharePosterLayout(entries.length);
 const visibleEntries=entries.slice(0,layout.visible);
 const visibleItems=visibleEntries.map(e=>e.x);
 const episodes=entries.reduce((n,e)=>n+e.p.seen,0);
 const totalEpisodes=entries.reduce((n,e)=>n+e.p.total,0);
 const overallPct=totalEpisodes>0?Math.round(episodes/totalEpisodes*100):0;
 const completed=entries.filter(e=>e.status==='completed').length;
 const ratedList=entries.map(e=>Number(e.x.rating)||0).filter(r=>r>0);
 const avgRating=ratedList.length?(ratedList.reduce((a,b)=>a+b,0)/ratedList.length).toFixed(1):'';

 const canvas=document.createElement('canvas');
 canvas.width=SV_SHARE_W;
 canvas.height=SV_SHARE_H;
 const ctx=canvas.getContext('2d');
 if(!ctx)throw new Error('Image rendering is not available on this device.');

 // 1) Editorial background gradient + atmospheric glows
 const bg=ctx.createLinearGradient(0,0,SV_SHARE_W,SV_SHARE_H);
 bg.addColorStop(0,t.bg1);bg.addColorStop(.52,t.bg2);bg.addColorStop(1,t.bg3);
 ctx.fillStyle=bg;ctx.fillRect(0,0,SV_SHARE_W,SV_SHARE_H);

 const glow=(x,y,r,color)=>{
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,SV_SHARE_W,SV_SHARE_H);
 };
 glow(920,110,640,t.glow1);
 glow(120,1740,560,t.glow2);
 glow(540,940,520,t.glow3);

 // Subtle cinema dot texture
 ctx.fillStyle=themeKey==='pearl'?'rgba(20,20,24,.035)':'rgba(255,255,255,.028)';
 for(let yy=40;yy<SV_SHARE_H;yy+=44){
  for(let xx=40;xx<SV_SHARE_W;xx+=44){
   ctx.fillRect(xx,yy,2,2);
  }
 }

 // Outer luxury hairline frame + top specular edge
 svShareRoundRect(ctx,26,26,SV_SHARE_W-52,SV_SHARE_H-52,40);
 ctx.strokeStyle=t.frame;ctx.lineWidth=2;ctx.stroke();
 const spec=ctx.createLinearGradient(160,26,SV_SHARE_W-160,26);
 spec.addColorStop(0,'rgba(255,255,255,0)');
 spec.addColorStop(.5,t.spec);
 spec.addColorStop(1,'rgba(255,255,255,0)');
 ctx.beginPath();ctx.moveTo(160,27);ctx.lineTo(SV_SHARE_W-160,27);
 ctx.strokeStyle=spec;ctx.lineWidth=2.5;ctx.stroke();

 // 2) Magazine Hero Header
 const year=now.getFullYear();
 svShareText(ctx,'✦  SERIES VAULT  ·  WATCH ARCHIVE '+year,60,72,'700 18px '+SV_SHARE_FONT,t.accent,'left');

 // Circular avatar (real photo or crisp monogram)
 const ax=SV_SHARE_W-60-44,ay=122,ar=42;
 ctx.save();
 ctx.beginPath();ctx.arc(ax,ay,ar+4,0,Math.PI*2);
 ctx.strokeStyle=t.accent;ctx.lineWidth=2.5;ctx.stroke();
 ctx.beginPath();ctx.arc(ax,ay,ar,0,Math.PI*2);ctx.clip();
 if(avImg)svDrawCover(ctx,avImg,ax-ar,ay-ar,ar*2,ar*2);
 else{
  ctx.fillStyle=t.accentSoft;ctx.fillRect(ax-ar,ay-ar,ar*2,ar*2);
  svShareText(ctx,(profileName[0]||'P').toUpperCase(),ax,ay+1,'800 36px '+SV_SHARE_FONT,t.ink,'center');
 }
 ctx.restore();

 svShareText(ctx,'My Watched List',60,136,'800 68px '+SV_SHARE_FONT,t.ink,'left');
 const dateText=now.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
 const subMeta=profileName+'  ·  '+dateText+(avgRating?'  ·  ★ '+avgRating+' avg':'');
 ctx.font='500 23px '+SV_SHARE_FONT;
 svShareText(ctx,svShareEllipsis(ctx,subMeta,780),60,192,'500 23px '+SV_SHARE_FONT,t.ink2,'left');

 // 3) ONE Unified Frosted Stats Strip (4 balanced segments with hairline dividers)
 const stripX=58,stripY=232,stripW=SV_SHARE_W-116,stripH=112;
 svShareRoundRect(ctx,stripX,stripY,stripW,stripH,26);
 ctx.fillStyle=t.strip;ctx.fill();
 ctx.strokeStyle=t.stripLine;ctx.lineWidth=1.5;ctx.stroke();
 const segW=stripW/4;
 const stripStats=[
  ['SHOWS',svShareNum(entries.length),t.ink],
  ['EPISODES',svShareNum(episodes),t.accent],
  ['FINISHED',svShareNum(completed),t.ink],
  ['COMPLETE',overallPct+'%',t.accent]
 ];
 stripStats.forEach((s,i)=>{
  const cx=stripX+segW*i+segW/2;
  if(i>0){
   ctx.beginPath();ctx.moveTo(stripX+segW*i,stripY+22);ctx.lineTo(stripX+segW*i,stripY+stripH-22);
   ctx.strokeStyle=t.div;ctx.lineWidth=1.5;ctx.stroke();
  }
  svShareText(ctx,s[1],cx,stripY+44,'800 42px '+SV_SHARE_FONT,s[2],'center');
  svShareText(ctx,s[0],cx,stripY+82,'700 15px '+SV_SHARE_FONT,t.ink3,'center');
 });

 // 4) Real Poster-Wall Grid (with seamless fallback cinema tiles!)
 const dense=layout.cols>=6;
 const totalVisible=visibleEntries.length;
 visibleEntries.forEach((e,idx)=>{
  const col=idx%layout.cols,row=Math.floor(idx/layout.cols);
  const itemsInRow=row===layout.rows-1?(totalVisible-row*layout.cols):layout.cols;
  const rowW=itemsInRow*layout.tileW+Math.max(0,itemsInRow-1)*layout.gap;
  const rowStartX=Math.floor((SV_SHARE_W-rowW)/2);
  const tx=rowStartX+col*(layout.tileW+layout.gap);
  const ty=layout.y+row*(layout.tileH+layout.gap);
  const tw=layout.tileW,th=layout.tileH;
  const r=dense?11:15;
  const isDone=e.status==='completed';
  const pctVal=e.p.total>0?Math.round(e.p.seen/e.p.total*100):(isDone?100:0);
  const posterImg=imgMap&&imgMap.get(e.x.id);
  const name=String(e.x.name||'Untitled').trim()||'Untitled';

  // Drop shadow behind poster
  ctx.save();
  ctx.shadowColor=themeKey==='pearl'?'rgba(20,20,24,.18)':'rgba(0,0,0,.55)';
  ctx.shadowBlur=16;ctx.shadowOffsetY=7;
  svShareRoundRect(ctx,tx,ty,tw,th,r);
  ctx.fillStyle='#101218';ctx.fill();
  ctx.restore();

  // Clip & draw poster artwork OR bespoke cinema gradient monogram
  ctx.save();
  svShareRoundRect(ctx,tx,ty,tw,th,r);
  ctx.clip();
  if(posterImg){
   svDrawCover(ctx,posterImg,tx,ty,tw,th);
  }else{
   const hue=svHueFromStr(name);
   const pg=ctx.createLinearGradient(tx,ty,tx+tw,ty+th);
   pg.addColorStop(0,`hsl(${hue} 42% 28%)`);
   pg.addColorStop(1,`hsl(${(hue+48)%360} 38% 12%)`);
   ctx.fillStyle=pg;ctx.fillRect(tx,ty,tw,th);
   svShareText(ctx,(name[0]||'S').toUpperCase(),tx+tw/2,ty+th*0.42,'800 '+Math.round(tw*0.46)+'px '+SV_SHARE_FONT,'rgba(255,255,255,.22)','center');
  }

  // Smooth cinematic bottom scrim for crisp typography
  const scrim=ctx.createLinearGradient(tx,ty+th*0.36,tx,ty+th);
  scrim.addColorStop(0,'rgba(0,0,0,0)');
  scrim.addColorStop(.52,'rgba(0,0,0,.46)');
  scrim.addColorStop(1,'rgba(0,0,0,.92)');
  ctx.fillStyle=scrim;ctx.fillRect(tx,ty,tw,th);

  // Subtle top corner status pill
  if(isDone){
   const cr=dense?10:13;
   const ccx=tx+tw-cr-8,ccy=ty+cr+8;
   ctx.beginPath();ctx.arc(ccx,ccy,cr,0,Math.PI*2);
   ctx.fillStyle=t.doneBg;ctx.fill();
   ctx.beginPath();
   ctx.moveTo(ccx-cr*0.42,ccy+1);
   ctx.lineTo(ccx-cr*0.08,ccy+cr*0.36);
   ctx.lineTo(ccx+cr*0.46,ccy-cr*0.32);
   ctx.strokeStyle=t.doneInk;ctx.lineWidth=Math.max(2,cr*0.24);ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
  }else{
   const pTxt=pctVal+'%';
   const pf='700 '+(dense?11:13)+'px '+SV_SHARE_FONT;
   ctx.font=pf;
   const pw=ctx.measureText(pTxt).width+14,ph=dense?20:24;
   svShareRoundRect(ctx,tx+tw-pw-7,ty+7,pw,ph,ph/2);
   ctx.fillStyle='rgba(0,0,0,.68)';ctx.fill();
   svShareText(ctx,pTxt,tx+tw-pw/2-7,ty+7+ph/2+1,pf,'#FFFFFF','center');
  }

  // Title + episode count at poster bottom
  const px=tx+(dense?8:10),mw=tw-(dense?16:20);
  const titlePx=dense?13:(layout.cols<=2?28:(layout.cols===3?22:(layout.cols===4?18:15)));
  const subPx=dense?10:(layout.cols<=2?19:(layout.cols===3?15:(layout.cols===4?12:11)));
  const titleFont='700 '+titlePx+'px '+SV_SHARE_FONT;
  const metaFont='600 '+subPx+'px '+SV_SHARE_FONT;
  const epLabel=e.p.total>0?(isDone?e.p.total+' eps':e.p.seen+'/'+e.p.total):(SV_SHARE_STATUS[e.status]?.label||'');
  const barH=dense?3:4,barY=ty+th-barH-8;
  const metaY=barY-Math.round(subPx*0.72)-4;
  const titleY=metaY-Math.round((subPx+titlePx)*0.56)-2;

  ctx.font=titleFont;
  svShareText(ctx,svShareEllipsis(ctx,name,mw),px,titleY,titleFont,'#FFFFFF','left');
  ctx.font=metaFont;
  svShareText(ctx,svShareEllipsis(ctx,epLabel,mw),px,metaY,metaFont,'rgba(255,255,255,.78)','left');

  // Hairline progress bar
  svShareRoundRect(ctx,px,barY,mw,barH,barH/2);
  ctx.fillStyle=t.barBg;ctx.fill();
  if(pctVal>0){
   svShareRoundRect(ctx,px,barY,Math.max(barH,mw*(pctVal/100)),barH,barH/2);
   ctx.fillStyle=isDone?'#30D158':t.barFill;ctx.fill();
  }
  ctx.restore();

  // Crisp subtle glass border on top of poster
  svShareRoundRect(ctx,tx,ty,tw,th,r);
  ctx.strokeStyle=t.tileBorder;ctx.lineWidth=1.2;ctx.stroke();
 });

 // 5) Minimal Editorial Footer
 ctx.beginPath();ctx.moveTo(60,1842);ctx.lineTo(SV_SHARE_W-60,1842);
 ctx.strokeStyle=t.div;ctx.lineWidth=1.5;ctx.stroke();
 svShareText(ctx,'✦ SERIES VAULT',60,1870,'700 18px '+SV_SHARE_FONT,t.accent,'left');
 svShareText(ctx,'CURATED BY '+profileName.toUpperCase(),SV_SHARE_W/2,1870,'600 16px '+SV_SHARE_FONT,t.ink3,'center');
 const note=layout.hidden>0?('+'+svShareNum(layout.hidden)+' MORE'):(svShareNum(entries.length)+' SHOW'+(entries.length===1?'':'S'));
 svShareText(ctx,note,SV_SHARE_W-60,1870,'700 17px '+SV_SHARE_FONT,t.ink2,'right');

 const dataUrl=canvas.toDataURL('image/png');
 if(!dataUrl||dataUrl==='data:,')throw new Error('Image could not be generated.');
 return {
  canvas,dataUrl,layout,items:visibleItems,allItems,episodes,completed,profileName,
  fileName:'series-watched-'+svShareYmd(now)+'.png'
 };
}

async function svRenderWatchedShareCardAsync(entries,opts={}){
 const layout=svSharePosterLayout(entries.length);
 const visibleEntries=entries.slice(0,layout.visible);
 const avSrc=(svProfileData?.avatar||'').startsWith('data:image/')?svProfileData.avatar:'';
 const [avImg,posterPairs]=await Promise.all([
  svShareLoadImg(avSrc,false,2500),
  Promise.all(visibleEntries.map(async e=>{
   const url=String(e.x.poster||'').trim();
   if(!url)return [e.x.id,null];
   if(url.startsWith('data:image/'))return [e.x.id,await svShareLoadImg(url,false,2500)];
   return [e.x.id,await svShareLoadImg(url,true,4200)];
  }))
 ]);
 const imgMap=new Map(posterPairs);
 try{
  return svPaintWatchedCard(entries,imgMap,avImg,opts);
 }catch(_){
  // Safety net: if any remote image tainted canvas, re-render cleanly with monogram tiles
  return svPaintWatchedCard(entries,new Map(),avImg,opts);
 }
}
function svRenderWatchedShareCard(entries,opts={}){
 return svPaintWatchedCard(entries,new Map(),null,opts);
}
function svBuildWatchedShareCard(opts={}){
 const entries=svShareEntries();
 if(!entries.length)return null;
 return svRenderWatchedShareCard(entries,opts);
}

function svShareSetBusy(busy){
 ['#svShareSend','#svShareDownload','#svShareClose'].forEach(sel=>{
  const el=$(sel);
  if(el)el.disabled=!!busy;
 });
 const send=$('#svShareSend');
 if(send)send.textContent=busy?'Opening…':'Share image';
}
function svCloseSharePreview(){
 if(!svSharePreview)return;
 svWatchedRenderSeq++;
 svSharePreview.hidden=true;
 const img=$('#svShareImage');
 if(img)img.removeAttribute('src');
 svShareState=null;
 svShareSetBusy(false);
}
function svOpenWatchedShare(){
 const entries=svShareEntries();
 if(!entries.length){
  svAlert('No watched shows yet','Mark episodes as watched or add a show to your list first.');
  return;
 }
 svSharePreview.hidden=false;
 const seq=++svWatchedRenderSeq;
 const img=$('#svShareImage');
 const meta=$('#svShareMeta');
 $('#svShareThemes')?.querySelectorAll('[data-wtheme]').forEach(x=>x.classList.toggle('active',x.dataset.wtheme===svWatchedTheme));
 // Instant preview render while real posters load in parallel
 try{
  const quick=svRenderWatchedShareCard(entries,{theme:svWatchedTheme});
  svShareState=quick;
  if(img)img.src=quick.dataUrl;
  if(meta)meta.textContent='Loading show posters…';
 }catch(e){
  svAlert('Could not create image',String(e?.message||e));
  return;
 }
 svShareSetBusy(false);
 try{$('#svShareClose').focus({preventScroll:true})}catch(e){}
 // Upgrade preview with real HD posters!
 svRenderWatchedShareCardAsync(entries,{theme:svWatchedTheme}).then(card=>{
  if(seq!==svWatchedRenderSeq||svSharePreview.hidden)return;
  svShareState=card;
  if(img)img.src=card.dataUrl;
  if(meta){
   let line=card.items.length+' watched show'+(card.items.length===1?'':'s')+' · '+card.episodes+' episode'+(card.episodes===1?'':'s')+' watched';
   if(card.layout.hidden>0)line+=' · '+card.layout.hidden+' more not shown';
   meta.textContent=line;
  }
 }).catch(()=>{
  if(seq!==svWatchedRenderSeq||svSharePreview.hidden||!meta||!svShareState)return;
  meta.textContent=svShareState.items.length+' watched shows · '+svShareState.episodes+' episodes watched';
 });
}
$('#svShareThemes')?.addEventListener('click',e=>{
 const b=e.target.closest('[data-wtheme]');
 if(!b||b.dataset.wtheme===svWatchedTheme)return;
 svWatchedTheme=b.dataset.wtheme;
 $('#svShareThemes').querySelectorAll('[data-wtheme]').forEach(x=>x.classList.toggle('active',x===b));
 svOpenWatchedShare();
});

const svShareIsCancel=e=>!!e&&(e.name==='AbortError'||/cancel|abort|dismiss/i.test(String(e.message||e)));
function svShareDataUrlToBlob(dataUrl){
 const parts=String(dataUrl||'').split(',');
 if(parts.length<2)throw new Error('Image data is missing.');
 const mime=(parts[0].match(/data:([^;]+)/)||[])[1]||'image/png';
 const bin=atob(parts[1]);
 const bytes=new Uint8Array(bin.length);
 for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 return new Blob([bytes],{type:mime});
}
function svShareTriggerDownload(dataUrl,fileName){
 let href=dataUrl,revoke=null;
 try{
  if(typeof URL!=='undefined'&&typeof URL.createObjectURL==='function'&&typeof Blob==='function'){
   const u=URL.createObjectURL(svShareDataUrlToBlob(dataUrl));
   if(u){href=u;revoke=u}
  }
 }catch(e){}
 const a=document.createElement('a');
 a.href=href;
 a.download=fileName;
 a.rel='noopener';
 a.style.display='none';
 document.body.appendChild(a);
 try{a.click()}
 finally{
  a.remove();
  if(revoke)setTimeout(()=>{try{URL.revokeObjectURL(revoke)}catch(e){}},1000);
 }
}
function svShareGalleryPlugin(){
 const C=window.Capacitor;
 if(!C)return null;
 const P=C.Plugins||{};
 let gallery=P.GallerySaver;
 if(!gallery&&typeof C.registerPlugin==='function'){
  try{gallery=C.registerPlugin('GallerySaver')}catch(e){gallery=null}
 }
 return gallery&&typeof gallery.save==='function'?gallery:null;
}
async function svSaveWatchedImage(dataUrl,fileName){
 const b64=String(dataUrl||'').split(',')[1]||'';
 const gallery=svShareGalleryPlugin();
 if(gallery){
  try{
   await gallery.save({base64:b64,name:fileName.replace(/\.png$/i,'')});
   if(typeof toast==='function')toast('Saved to Gallery ✓');
   return 'gallery';
  }catch(e){}
 }
 svShareTriggerDownload(dataUrl,fileName);
 if(typeof toast==='function')toast('Image downloaded — share it from your gallery.');
 return 'downloaded';
}
async function svShareWatchedImage(dataUrl,fileName){
 const P=(window.Capacitor&&window.Capacitor.Plugins)||{};
 const F=P.Filesystem,S=P.Share;
 if(F&&S&&typeof F.writeFile==='function'&&typeof S.share==='function'){
  try{
   const b64=String(dataUrl||'').split(',')[1]||'';
   const r=await F.writeFile({path:fileName,data:b64,directory:'CACHE'});
   if(!r||!r.uri)throw new Error('Could not prepare the image file.');
   await S.share({title:'My Watched List',text:'My watched list from Series Vault',files:[r.uri]});
   return 'native';
  }catch(e){
   if(svShareIsCancel(e))return 'cancelled';
  }
 }
 try{
  const blob=svShareDataUrlToBlob(dataUrl);
  const file=typeof File==='function'?new File([blob],fileName,{type:'image/png'}):null;
  const nav=typeof navigator!=='undefined'?navigator:null;
  let canShareFiles=false;
  if(file&&nav&&typeof nav.share==='function'){
   try{canShareFiles=typeof nav.canShare!=='function'||!!nav.canShare({files:[file]})}
   catch(e){canShareFiles=false}
  }
  if(file&&canShareFiles){
   try{
    await nav.share({title:'My Watched List',text:'My watched list from Series Vault',files:[file]});
    return 'web';
   }catch(e){
    if(svShareIsCancel(e))return 'cancelled';
   }
  }
 }catch(e){}
 return await svSaveWatchedImage(dataUrl,fileName);
}

$('#svShareWatched').onclick=svOpenWatchedShare;
$('#svShareClose').onclick=svCloseSharePreview;
svSharePreview.addEventListener('click',e=>{if(e.target===svSharePreview)svCloseSharePreview()});
$('#svShareSend').onclick=()=>{
 if(!svShareState)return;
 const state=svShareState;
 svShareSetBusy(true);
 svShareWatchedImage(state.dataUrl,state.fileName).catch(e=>{
  if(!svShareIsCancel(e))svAlert('Share failed',String(e?.message||e));
 }).finally(()=>{if(svShareState===state)svShareSetBusy(false)});
};
$('#svShareDownload').onclick=()=>{
 if(!svShareState)return;
 const state=svShareState;
 svShareSetBusy(true);
 svSaveWatchedImage(state.dataUrl,state.fileName).catch(e=>{
  svAlert('Save failed',String(e?.message||e));
 }).finally(()=>{if(svShareState===state)svShareSetBusy(false)});
};
window.__tkSeriesShare={
 items:svShareItems,
 layout:svShareLayout,
 build:()=>svBuildWatchedShareCard(),
 open:svOpenWatchedShare,
 close:svCloseSharePreview,
 share:svShareWatchedImage
};

$('#svaShare').onclick=()=>svOpenShareCard();

/* ==========================================================================
   SHAREABLE STATS POSTER CARD (1080×1920 9:16 Story PNG via Canvas)
   ========================================================================== */
const svShareSheet=document.createElement('div');
svShareSheet.id='svShareSheet';
svShareSheet.className='sv-poster-sheet';
svShareSheet.hidden=true;
svShareSheet.innerHTML=`
 <div class="sv-poster-box" role="dialog" aria-modal="true" aria-label="Share Stats Card">
  <div class="sv-grabber" aria-hidden="true"></div>
  <div class="sv-edithead"><b>Share Stats Card</b><button type="button" id="svShClose" aria-label="Close">✕</button></div>
  <div class="sv-poster-preview">
   <canvas id="svShCanvas" width="1080" height="1920"></canvas>
  </div>
  <div class="sv-poster-themes" id="svShThemes" aria-label="Card theme">
   <button type="button" data-shtheme="midnight" class="active"><i style="background:linear-gradient(135deg,#0A84FF,#64D2FF)"></i>Midnight</button>
   <button type="button" data-shtheme="violet"><i style="background:linear-gradient(135deg,#BF5AF2,#FF375F)"></i>Violet</button>
   <button type="button" data-shtheme="gold"><i style="background:linear-gradient(135deg,#FFD60A,#FF9F0A)"></i>Gold</button>
   <button type="button" data-shtheme="light"><i style="background:linear-gradient(135deg,#FFFFFF,#007AFF)"></i>Light</button>
  </div>
  <div class="sv-poster-actions">
   <button type="button" class="sv-sh-primary" id="svShShare">
    <svg viewBox="0 0 24 24"><path d="M12 15V3m-4 4 4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>
    <span>Share Card</span>
   </button>
   <button type="button" class="sv-sh-sec" id="svShSave">
    <svg viewBox="0 0 24 24"><path d="M12 3v12m-4-4 4 4 4-4"/><path d="M5 20h14"/></svg>
    <span>Save PNG</span>
   </button>
   <button type="button" class="sv-sh-sec" id="svShText">
    <svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>
    <span>Copy Text</span>
   </button>
  </div>
 </div>
`;
modal.appendChild(svShareSheet);

let svShTheme='midnight';
const SV_SH_THEMES={
 midnight:{
  bg1:'#04070E',bg2:'#091122',glow1:'rgba(10,132,255,.42)',glow2:'rgba(100,210,255,.22)',
  card:'rgba(255,255,255,.06)',card2:'rgba(255,255,255,.045)',border:'rgba(255,255,255,.14)',
  ink:'#FFFFFF',ink2:'rgba(235,235,245,.68)',ink3:'rgba(235,235,245,.45)',
  accent:'#0A84FF',accent2:'#64D2FF',track:'rgba(255,255,255,.12)',
  barColors:['#0A84FF','#64D2FF','#30D158','#BF5AF2']
 },
 violet:{
  bg1:'#090312',bg2:'#170829',glow1:'rgba(191,90,242,.44)',glow2:'rgba(255,55,95,.25)',
  card:'rgba(255,255,255,.065)',card2:'rgba(255,255,255,.045)',border:'rgba(255,255,255,.15)',
  ink:'#FFFFFF',ink2:'rgba(242,232,255,.7)',ink3:'rgba(242,232,255,.45)',
  accent:'#BF5AF2',accent2:'#FF375F',track:'rgba(255,255,255,.12)',
  barColors:['#BF5AF2','#FF375F','#64D2FF','#FFD60A']
 },
 gold:{
  bg1:'#0C0903',bg2:'#1D1506',glow1:'rgba(255,159,10,.36)',glow2:'rgba(255,214,10,.22)',
  card:'rgba(255,240,200,.06)',card2:'rgba(255,240,200,.045)',border:'rgba(255,214,10,.24)',
  ink:'#FFFDF6',ink2:'rgba(255,240,205,.72)',ink3:'rgba(255,240,205,.46)',
  accent:'#FFD60A',accent2:'#FF9F0A',track:'rgba(255,255,255,.12)',
  barColors:['#FFD60A','#FF9F0A','#FF6B6B','#30D158']
 },
 light:{
  bg1:'#F5F7FC',bg2:'#E8EEF9',glow1:'rgba(0,122,255,.20)',glow2:'rgba(90,200,250,.22)',
  card:'rgba(255,255,255,.88)',card2:'rgba(255,255,255,.72)',border:'rgba(15,23,42,.10)',
  ink:'#0A0E17',ink2:'rgba(30,41,59,.72)',ink3:'rgba(51,65,85,.52)',
  accent:'#007AFF',accent2:'#32ADE6',track:'rgba(15,23,42,.10)',
  barColors:['#007AFF','#30B0C7','#24A148','#AF52DE']
 }
};

function svRoundRect(ctx,x,y,w,h,r){
 r=Math.min(r,w/2,h/2);
 ctx.beginPath();
 ctx.moveTo(x+r,y);
 ctx.arcTo(x+w,y,x+w,y+h,r);
 ctx.arcTo(x+w,y+h,x,y+h,r);
 ctx.arcTo(x,y+h,x,y,r);
 ctx.arcTo(x,y,x+w,y,r);
 ctx.closePath();
}
function svWrapText(ctx,text,x,y,maxW,lineH,maxLines){
 const words=String(text||'').split(/\s+/);
 let line='',lines=[];
 for(const w of words){
  const test=line?line+' '+w:w;
  if(ctx.measureText(test).width>maxW&&line){
   lines.push(line);line=w;
   if(lines.length>=maxLines-1)break;
  }else line=test;
 }
 if(line)lines.push(line);
 lines.slice(0,maxLines).forEach((ln,i)=>ctx.fillText(ln,x,y+i*lineH));
}
function svDrawCrest(ctx,cx,cy,size,badgeId){
 const styles={
  'bronze-elite':['#5b2819','#d99a52','#ffe0a0'],
  'silver-star':['#32134e','#bd65ff','#f2caff'],
  'golden-legend':['#54220b','#ffbd38','#fff0a0'],
  'diamond-soul':['#24105d','#d46cff','#a8f6ff'],
  'royal-crown':['#351052','#e58aff','#ffe1ff']
 };
 const s=styles[badgeId]||styles['golden-legend'];
 ctx.save();
 ctx.translate(cx,cy);
 const sc=size/100;
 ctx.scale(sc,sc);
 const g=ctx.createLinearGradient(-40,-45,40,48);
 g.addColorStop(0,s[2]);g.addColorStop(.5,s[1]);g.addColorStop(1,s[0]);
 ctx.beginPath();
 ctx.moveTo(0,-48);ctx.lineTo(38,-28);ctx.lineTo(34,16);ctx.quadraticCurveTo(22,38,0,50);
 ctx.quadraticCurveTo(-22,38,-34,16);ctx.lineTo(-38,-28);ctx.closePath();
 ctx.fillStyle='#100c19';ctx.fill();
 ctx.lineWidth=6;ctx.strokeStyle=g;ctx.stroke();
 ctx.beginPath();
 ctx.moveTo(0,-34);ctx.lineTo(25,-20);ctx.lineTo(22,12);ctx.quadraticCurveTo(14,27,0,36);
 ctx.quadraticCurveTo(-14,27,-22,12);ctx.lineTo(-25,-20);ctx.closePath();
 ctx.fillStyle=s[0];ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=s[2];ctx.stroke();
 // Star
 ctx.beginPath();
 for(let i=0;i<10;i++){
  const r=i%2===0?18:8;
  const a=i*Math.PI/5-Math.PI/2;
  const px=Math.cos(a)*r,py=Math.sin(a)*r;
  if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
 }
 ctx.closePath();ctx.fillStyle=s[2];ctx.fill();
 ctx.restore();
}
function svGatherStats(){
 const episodes=items.reduce((n,x)=>n+watched(x),0);
 const totalEps=items.reduce((n,x)=>n+total(x),0);
 const shows=items.length;
 const completed=items.filter(x=>x.status==='completed').length;
 const xp=Math.max(0,Number(rewardData.xp)||0);
 const level=Math.floor(xp/500)+1;
 const streak=Math.max(0,Number(rewardData.streak)||0);
 const pctAll=totalEps?Math.round(episodes/totalEps*100):0;
 const tiers=[
  {name:'New Viewer',min:0,max:10,desc:'Your viewing journey starts here.'},
  {name:'Casual Viewer',min:10,max:100,desc:'Building a great watch history.'},
  {name:'Binge Watcher',min:100,max:500,desc:'Your dedication is showing.'},
  {name:'The Algorithm',min:500,max:5000,desc:'You recommend shows to algorithms.'},
  {name:'The Diviner',min:5000,max:10000,desc:'Elite viewer status unlocked.'},
  {name:'Legendary Viewer',min:10000,max:10000,desc:'An extraordinary viewing journey.'}
 ];
 let rank=tiers.findIndex((t,i)=>episodes>=t.min&&(i===tiers.length-1||episodes<t.max));
 if(rank<0)rank=tiers.length-1;
 const tier=tiers[rank],next=tiers[rank+1];
 const progress=next?Math.max(0,Math.min(1,(episodes-tier.min)/(tier.max-tier.min))):1;
 const gmap={};
 items.forEach(x=>{
  const names=String(x.genre||'').split(',').map(g=>g.trim()).filter(Boolean);
  if(!names.length)return;
  const w=watched(x)||1;
  names.forEach(g=>gmap[g]=(gmap[g]||0)+w/names.length);
 });
 const gSorted=Object.entries(gmap).sort((a,b)=>b[1]-a[1]).slice(0,4);
 const gSum=gSorted.reduce((s,x)=>s+x[1],0)||1;
 const topGenres=gSorted.map(([name,val])=>({name,pct:Math.round(val/gSum*100)}));
 const badge=svRewardShop.find(x=>x.id===rewardData.equippedBadge&&x.type==='badge')||null;
 return {episodes,totalEps,shows,completed,xp,level,streak,pctAll,tier,next,progress,topGenres,badge};
}
function svLoadAvatarImg(){
 return new Promise(res=>{
  const src=svProfileData.avatar||'';
  if(!src||!src.startsWith('data:image/'))return res(null);
  const img=new Image();
  img.onload=()=>res(img);
  img.onerror=()=>res(null);
  img.src=src;
 });
}
async function svRenderShareCard(themeKey){
 const cv=$('#svShCanvas');if(!cv)return;
 const ctx=cv.getContext('2d');
 const W=1080,H=1920;
 const t=SV_SH_THEMES[themeKey]||SV_SH_THEMES.midnight;
 const st=svGatherStats();
 const font='-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",Roboto,sans-serif';
 const avImg=await svLoadAvatarImg();

 // Background gradient
 const bg=ctx.createLinearGradient(0,0,W,H);
 bg.addColorStop(0,t.bg1);bg.addColorStop(1,t.bg2);
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);

 // Soft ambient glows
 const drawGlow=(cx,cy,r,col)=>{
  const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
  g.addColorStop(0,col);g.addColorStop(1,'transparent');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 };
 drawGlow(W*0.86,H*0.12,620,t.glow1);
 drawGlow(W*0.12,H*0.78,600,t.glow2);
 drawGlow(W*0.5,H*0.42,500,t.glow1.replace(/\.[\d]+\)/,'.12)'));

 // Outer subtle frame
 svRoundRect(ctx,56,64,W-112,H-128,56);
 ctx.fillStyle=t.card;ctx.fill();
 ctx.lineWidth=2.5;ctx.strokeStyle=t.border;ctx.stroke();

 // Top brand header
 ctx.textBaseline='middle';
 svRoundRect(ctx,112,126,270,58,29);
 ctx.fillStyle=t.accent+'28';ctx.fill();
 ctx.lineWidth=2;ctx.strokeStyle=t.accent+'66';ctx.stroke();
 ctx.fillStyle=t.accent2;ctx.font='700 24px '+font;
 ctx.fillText('✦  SERIES VAULT',144,156);

 const year=new Date().getFullYear();
 ctx.textAlign='right';ctx.fillStyle=t.ink3;ctx.font='600 26px '+font;
 ctx.fillText(year+' WRAP',W-112,156);
 ctx.textAlign='left';

 // Profile Identity
 const avX=182,avY=300,avR=70;
 ctx.save();
 ctx.beginPath();ctx.arc(avX,avY,avR+6,0,Math.PI*2);
 const avG=ctx.createLinearGradient(avX-avR,avY-avR,avX+avR,avY+avR);
 avG.addColorStop(0,t.accent);avG.addColorStop(1,t.accent2);
 ctx.fillStyle=avG;ctx.fill();
 ctx.beginPath();ctx.arc(avX,avY,avR,0,Math.PI*2);ctx.clip();
 if(avImg){
  const ratio=Math.max(avR*2/avImg.width,avR*2/avImg.height);
  const dw=avImg.width*ratio,dh=avImg.height*ratio;
  ctx.drawImage(avImg,avX-dw/2,avY-dh/2,dw,dh);
 }else{
  ctx.fillStyle=t.bg2;ctx.fillRect(avX-avR,avY-avR,avR*2,avR*2);
  ctx.fillStyle=t.ink;ctx.textAlign='center';ctx.font='800 58px '+font;
  ctx.fillText((svProfileData.name.trim()[0]||'P').toUpperCase(),avX,avY+4);
  ctx.textAlign='left';
 }
 ctx.restore();

 ctx.fillStyle=t.ink;ctx.font='800 54px '+font;
 ctx.fillText(String(svProfileData.name||'Player').slice(0,18),290,278);
 ctx.fillStyle=t.ink2;ctx.font='600 28px '+font;
 ctx.fillText('LEVEL '+st.level+'  ·  '+st.xp.toLocaleString()+' XP',290,334);

 // Viewer Rank Hero Card
 const rkX=104,rkY=426,rkW=W-208,rkH=260;
 svRoundRect(ctx,rkX,rkY,rkW,rkH,40);
 const rkG=ctx.createLinearGradient(rkX,rkY,rkX+rkW,rkY+rkH);
 rkG.addColorStop(0,t.accent+'30');rkG.addColorStop(1,t.card2);
 ctx.fillStyle=rkG;ctx.fill();
 ctx.lineWidth=2;ctx.strokeStyle=t.accent+'55';ctx.stroke();

 ctx.fillStyle=t.accent2;ctx.font='700 22px '+font;
 ctx.fillText('VIEWER RANK',rkX+44,rkY+54);
 ctx.fillStyle=t.ink;ctx.font='800 58px '+font;
 ctx.fillText(st.tier.name,rkX+44,rkY+118);
 ctx.fillStyle=t.ink2;ctx.font='500 25px '+font;
 ctx.fillText(st.tier.desc.slice(0,46),rkX+44,rkY+164);

 // Rank progress bar
 const pbX=rkX+44,pbY=rkY+206,pbW=rkW-88,pbH=14;
 svRoundRect(ctx,pbX,pbY,pbW,pbH,7);
 ctx.fillStyle=t.track;ctx.fill();
 const fw=Math.max(pbH,pbW*st.progress);
 svRoundRect(ctx,pbX,pbY,fw,pbH,7);
 const fG=ctx.createLinearGradient(pbX,pbY,pbX+fw,pbY);
 fG.addColorStop(0,t.accent);fG.addColorStop(1,t.accent2);
 ctx.fillStyle=fG;ctx.fill();

 // 2x2 Stats Bento Grid
 const gridY=732,gap=28,cellW=(W-208-gap)/2,cellH=210;
 const statsData=[
  {label:'EPISODES WATCHED',val:st.episodes.toLocaleString(),sub:st.pctAll+'% of library',col:t.accent2},
  {label:'TOTAL TITLES',val:st.shows.toLocaleString(),sub:'In your vault',col:'#BF5AF2'},
  {label:'COMPLETED',val:st.completed.toLocaleString(),sub:'Finished series',col:'#30D158'},
  {label:'DAY STREAK',val:st.streak.toLocaleString(),sub:st.streak?'Active streak':'Start today',col:'#FF9F0A'}
 ];
 statsData.forEach((s,i)=>{
  const col=i%2,row=Math.floor(i/2);
  const cx=104+col*(cellW+gap),cy=gridY+row*(cellH+gap);
  svRoundRect(ctx,cx,cy,cellW,cellH,36);
  ctx.fillStyle=t.card2;ctx.fill();
  ctx.lineWidth=2;ctx.strokeStyle=t.border;ctx.stroke();

  ctx.beginPath();ctx.arc(cx+44,cy+52,10,0,Math.PI*2);
  ctx.fillStyle=s.col;ctx.fill();
  ctx.fillStyle=t.ink3;ctx.font='700 20px '+font;
  ctx.fillText(s.label,cx+68,cy+54);
  ctx.fillStyle=t.ink;ctx.font='800 72px '+font;
  ctx.fillText(s.val,cx+40,cy+124);
  ctx.fillStyle=t.ink2;ctx.font='500 24px '+font;
  ctx.fillText(s.sub,cx+40,cy+174);
 });

 // Top Genres Card
 const gX=104,gY=1224,gW=W-208,gH=300;
 svRoundRect(ctx,gX,gY,gW,gH,38);
 ctx.fillStyle=t.card2;ctx.fill();
 ctx.lineWidth=2;ctx.strokeStyle=t.border;ctx.stroke();
 ctx.fillStyle=t.ink;ctx.font='700 28px '+font;
 ctx.fillText('Top Genres',gX+42,gY+54);
 if(st.topGenres.length){
  const maxP=Math.max(1,...st.topGenres.map(x=>x.pct));
  st.topGenres.forEach((g,i)=>{
   const gy=gY+108+i*46;
   ctx.fillStyle=t.ink2;ctx.font='600 25px '+font;
   ctx.fillText(g.name.slice(0,14),gX+42,gy);
   const bx=gX+270,bw=gW-410,bh=16;
   svRoundRect(ctx,bx,gy-bh/2,bw,bh,8);
   ctx.fillStyle=t.track;ctx.fill();
   svRoundRect(ctx,bx,gy-bh/2,Math.max(bh,bw*(g.pct/maxP)),bh,8);
   ctx.fillStyle=t.barColors[i%t.barColors.length];ctx.fill();
   ctx.textAlign='right';ctx.fillStyle=t.ink;ctx.font='700 24px '+font;
   ctx.fillText(g.pct+'%',gX+gW-42,gy);
   ctx.textAlign='left';
  });
 }else{
  ctx.fillStyle=t.ink3;ctx.font='500 26px '+font;
  ctx.fillText('Add genres to your library to feature them here.',gX+42,gY+160);
 }

 // Equipped Crest Badge Strip
 const bX=104,bY=1564,bW=W-208,bH=146;
 svRoundRect(ctx,bX,bY,bW,bH,36);
 ctx.fillStyle=t.card2;ctx.fill();
 ctx.lineWidth=2;ctx.strokeStyle=t.border;ctx.stroke();
 svDrawCrest(ctx,bX+86,bY+bH/2,86,st.badge?st.badge.id:'golden-legend');
 ctx.fillStyle=t.accent2;ctx.font='700 20px '+font;
 ctx.fillText(st.badge?'EQUIPPED BADGE':'VAULT COMPLETION',bX+156,bY+50);
 ctx.fillStyle=t.ink;ctx.font='800 38px '+font;
 ctx.fillText(st.badge?st.badge.name:(st.pctAll+'% Watched Overall'),bX+156,bY+96);

 // Footer signature
 ctx.textAlign='center';
 ctx.fillStyle=t.ink3;ctx.font='700 22px '+font;
 ctx.fillText('SERIES VAULT  ·  PERSONAL WATCH STATS',W/2,1796);
 ctx.textAlign='left';
}
function svCanvasToDataUrl(){
 const cv=$('#svShCanvas');
 return cv?cv.toDataURL('image/png'):'';
}
function svStatsSummaryText(){
 const st=svGatherStats();
 return [
  '✦ Series Vault Stats — '+svProfileData.name,
  'Rank: '+st.tier.name+' (Lv '+st.level+' · '+st.xp.toLocaleString()+' XP)',
  'Episodes watched: '+st.episodes.toLocaleString()+' ('+st.pctAll+'%)',
  'Titles: '+st.shows+' · Completed: '+st.completed,
  st.topGenres.length?'Top Genres: '+st.topGenres.map(g=>g.name+' '+g.pct+'%').join(', '):null,
  st.badge?'Badge: '+st.badge.name:null
 ].filter(Boolean).join('\n');
}
async function svSharePosterImage(){
 const btn=$('#svShShare');
 if(btn)btn.disabled=true;
 try{
  const dataUrl=svCanvasToDataUrl();
  const base64=dataUrl.split(',')[1];
  const fileName='series-vault-stats.png';
  const P=(window.Capacitor&&Capacitor.Plugins)||{},F=P.Filesystem,S=P.Share;
  if(F&&S&&base64){
   const saved=await F.writeFile({path:fileName,data:base64,directory:'CACHE'});
   await S.share({title:'My Series Vault Stats',text:'My Series Vault Watch Stats ✦',files:[saved.uri]});
   return;
  }
  const cv=$('#svShCanvas');
  if(cv&&cv.toBlob&&navigator.canShare){
   const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
   if(blob){
    const file=new File([blob],fileName,{type:'image/png'});
    if(navigator.canShare({files:[file]})){
     await navigator.share({title:'My Series Vault Stats',text:'My Series Vault Watch Stats ✦',files:[file]});
     return;
    }
   }
  }
  svDownloadPosterImage();
 }catch(e){
  if(!/cancel|abort/i.test((e&&e.message)||'')) svAlert('Share Failed','Could not share the image. Try Save PNG instead.');
 }finally{
  if(btn)btn.disabled=false;
 }
}
async function svDownloadPosterImage(){
 try{
  const dataUrl=svCanvasToDataUrl();
  const fileName='series-vault-stats.png';
  const base64=dataUrl.split(',')[1];
  const P=(window.Capacitor&&Capacitor.Plugins)||{},F=P.Filesystem,S=P.Share;
  if(F&&S&&base64){
   const saved=await F.writeFile({path:fileName,data:base64,directory:'CACHE'});
   await S.share({title:'Save Series Vault Stats',files:[saved.uri]});
   return;
  }
  const a=document.createElement('a');
  a.href=dataUrl;a.download=fileName;a.click();
  if(typeof toast==='function')toast('Stats poster saved!');
 }catch(e){
  if(!/cancel|abort/i.test((e&&e.message)||'')) svAlert('Save Failed','Could not save the image.');
 }
}
function svOpenShareCard(){
 svShareSheet.hidden=false;
 svRenderShareCard(svShTheme);
}
svShareSheet.addEventListener('click',e=>{if(e.target===svShareSheet)svShareSheet.hidden=true});
$('#svShClose').onclick=()=>{svShareSheet.hidden=true};
$('#svShThemes').addEventListener('click',e=>{
 const b=e.target.closest('[data-shtheme]');if(!b)return;
 svShTheme=b.dataset.shtheme;
 $('#svShThemes').querySelectorAll('[data-shtheme]').forEach(x=>x.classList.toggle('active',x===b));
 svRenderShareCard(svShTheme);
});
$('#svShShare').onclick=svSharePosterImage;
$('#svShSave').onclick=svDownloadPosterImage;
$('#svShText').onclick=()=>{
 const text=svStatsSummaryText();
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>toast('Stats copied!')).catch(()=>svAlert('My Series Stats',text));
 else svAlert('My Series Stats',text);
};
$('#svaSettings').onclick=()=>toast('Stats settings coming soon');

function svStripHtml(s){
 const d=document.createElement('div');
 d.innerHTML=String(s||'');
 return (d.textContent||'').trim();
}
function svInLibrary(name){
 const k=String(name||'').trim().toLowerCase();
 return !!k&&items.some(x=>String(x.name||'').trim().toLowerCase()===k);
}
async function svQuickAddShow(show,btn){
 if(!show||!show.name)return;
 if(svInLibrary(show.name)){
  if(btn){btn.disabled=true;btn.textContent='✓ In Library';btn.classList.add('added')}
  if(typeof toast==='function')toast('Already in your library');
  return;
 }
 if(btn){btn.disabled=true;btn.textContent='Adding...'}
 let seasons=[];
 try{
  const r=await fetch(`https://api.tvmaze.com/shows/${show.id}/episodes`);
  if(r.ok){
   const eps=await r.json(),groups=new Map();
   eps.forEach(ep=>{
    if(!ep.season||!ep.number)return;
    groups.set(ep.season,(groups.get(ep.season)||0)+1);
   });
   seasons=[...groups.values()].map((n,i)=>({number:i+1,episodes:Array.from({length:n},()=>false)}));
  }
 }catch(e){}
 const now=Date.now();
 const item={
  id:id(),
  tvmazeId:show.id||null,
  name:show.name,
  type:show.type==='Animation'?'Anime':'Series',
  status:'planned',
  poster:show.image?.original||show.image?.medium||'',
  genre:(show.genres||[]).join(', '),
  platform:show.network?.name||show.webChannel?.name||'',
  year:(show.premiered||'').slice(0,4),
  rating:Number(show.rating?.average)||0,
  seasons,
  note:svStripHtml(show.summary).slice(0,600),
  favorite:false,
  created:now,
  updated:now
 };
 items.unshift(item);
 save();
 if(btn){btn.disabled=true;btn.textContent='✓ Added';btn.classList.add('added')}
 if(typeof toast==='function')toast(show.name+' added to Watchlist');
}

/* ==========================================================================
   EPISODE RATINGS HEATMAP (SeriesGraph-style) — Replaces Discover tab
   Uses real TVmaze per-episode ratings (CORS-verified) + Shareable 9:16 PNG
   ========================================================================== */
var svrgReady=false;
const SVRG_TIERS=[
 {key:'abs',label:'Absolute',range:'9.5+',min:9.5,bg:'#0D5C46',ink:'#FFF7D6',border:'#FFD60A'},
 {key:'awe',label:'Awesome',range:'9.0+',min:9.0,bg:'#1D8348',ink:'#FFFFFF',border:'transparent'},
 {key:'grt',label:'Great',range:'8.0+',min:8.0,bg:'#2ECC71',ink:'#052E16',border:'transparent'},
 {key:'god',label:'Good',range:'7.0+',min:7.0,bg:'#F4D03F',ink:'#2B2100',border:'transparent'},
 {key:'reg',label:'Regular',range:'6.0+',min:6.0,bg:'#F39C12',ink:'#2B1400',border:'transparent'},
 {key:'bad',label:'Bad',range:'4.5+',min:4.5,bg:'#E74C3C',ink:'#FFFFFF',border:'transparent'},
 {key:'gar',label:'Garbage',range:'<4.5',min:0,bg:'#8E44AD',ink:'#FFFFFF',border:'transparent'}
];
function svrgTierOf(val){
 if(val===null||val===undefined||Number.isNaN(Number(val))||Number(val)<=0)return null;
 const r=Number(val);
 for(const t of SVRG_TIERS){if(r>=t.min)return t}
 return SVRG_TIERS[SVRG_TIERS.length-1];
}

const svDiscover=document.createElement('section');
svDiscover.id='svDiscover';
svDiscover.innerHTML=`
 <div class="svx-head svrg-head">
  <div><small id="svrgEyebrowTop">IMDB · EPISODE HEATMAP</small><h2>Ratings</h2></div>
  <div class="sv-head-actions">
   <button class="sv-theme-btn" id="svdThemeToggle" type="button" aria-label="Toggle theme"></button>
   <button class="sv-export" id="svrgShareBtn" type="button" aria-label="Share ratings graph" title="Share ratings graph"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3m-4 4 4-4 4 4"/><path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/></svg></button>
  </div>
 </div>
 <div class="svrg-search-wrap">
  <div class="svx-search svrg-search">
   <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
   <input id="svrgSearch" type="search" placeholder="Search any show to view episode ratings...">
   <button id="svrgClear" type="button" aria-label="Clear search" hidden>✕</button>
  </div>
  <div id="svrgSuggest" class="svrg-suggest" hidden></div>
 </div>
 <div id="svrgLibStrip" class="svrg-lib-strip"></div>
 <div id="svrgBody" class="svrg-body"></div>
`;
modal.querySelector('.sv-app').appendChild(svDiscover);

// Episode Detail Bottom Sheet
const svrgEpSheet=document.createElement('div');
svrgEpSheet.id='svrgEpSheet';
svrgEpSheet.className='svrg-sheet-bg';
svrgEpSheet.hidden=true;
svrgEpSheet.innerHTML=`
 <div class="svrg-sheet" role="dialog" aria-modal="true" aria-label="Episode rating details">
  <div class="sv-grabber" aria-hidden="true"></div>
  <div id="svrgEpBody"></div>
 </div>`;
modal.appendChild(svrgEpSheet);

// Shareable 1080×1920 SeriesGraph Poster Preview Sheet (distinct .svrg-share-* namespace)
const svrgShareSheet=document.createElement('div');
svrgShareSheet.id='svrgShareSheet';
svrgShareSheet.className='svrg-share-bg';
svrgShareSheet.hidden=true;
svrgShareSheet.innerHTML=`
 <div class="svrg-share-sheet" role="dialog" aria-modal="true" aria-labelledby="svrgShareTitle">
  <div class="sv-grabber" aria-hidden="true"></div>
  <div class="svrg-share-head">
   <div><small>SERIESGRAPH POSTER</small><h3 id="svrgShareTitle">Share Rating Graph</h3></div>
   <button type="button" id="svrgShareClose" aria-label="Close">✕</button>
  </div>
  <div class="svrg-share-frame"><img id="svrgShareImg" alt="Episode rating graph poster"></div>
  <div class="svrg-share-themes" id="svrgShareThemes">
   <button type="button" data-gtheme="obsidian" class="active"><i style="background:linear-gradient(135deg,#1A1712,#E8C57B)"></i>Obsidian</button>
   <button type="button" data-gtheme="cinema"><i style="background:linear-gradient(135deg,#071326,#38BDF8)"></i>Cinema</button>
   <button type="button" data-gtheme="pearl"><i style="background:linear-gradient(135deg,#FFFFFF,#9A7026)"></i>Pearl</button>
  </div>
  <div class="svrg-share-meta" id="svrgShareMeta"></div>
  <div class="svrg-share-actions">
   <button type="button" id="svrgShareSave" class="svrg-sh-dl">Save image</button>
   <button type="button" id="svrgShareSend" class="svrg-sh-send">Share image</button>
  </div>
 </div>`;
modal.appendChild(svrgShareSheet);

const SVRG_OMDB_KEY_STORAGE='series_vault_omdb_key';
const SVRG_OMDB_DEFAULT_KEY='1578f204';
const SVRG_IMDB_CACHE_KEY='series_vault_imdb_cache_v1';
const SVRG_IMDB_TTL=7*24*60*60*1000;
function svrgOmdbKey(){
 try{return (localStorage.getItem(SVRG_OMDB_KEY_STORAGE)||SVRG_OMDB_DEFAULT_KEY).trim()}catch(_){return SVRG_OMDB_DEFAULT_KEY}
}
function svrgReadImdbCache(){
 try{
  const raw=JSON.parse(localStorage.getItem(SVRG_IMDB_CACHE_KEY)||'{}');
  return raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 }catch(_){return {}}
}
function svrgWriteImdbCache(imdbId,data){
 try{
  const all=svrgReadImdbCache();
  all[imdbId]={ts:Date.now(),data};
  // Keep latest 40 shows cached so localStorage stays lightweight
  const keys=Object.keys(all);
  if(keys.length>40){
   keys.sort((a,b)=>(all[a]?.ts||0)-(all[b]?.ts||0)).slice(0,keys.length-40).forEach(k=>delete all[k]);
  }
  localStorage.setItem(SVRG_IMDB_CACHE_KEY,JSON.stringify(all));
 }catch(_){}
}
async function svrgFetchImdbData(imdbId){
 if(!imdbId)return null;
 const key=svrgOmdbKey();
 if(!key)return null;
 const cached=svrgReadImdbCache()[imdbId];
 if(cached&&cached.data&&(Date.now()-(Number(cached.ts)||0))<SVRG_IMDB_TTL)return cached.data;
 try{
  const sr=await fetch('https://www.omdbapi.com/?i='+encodeURIComponent(imdbId)+'&apikey='+encodeURIComponent(key));
  if(!sr.ok)return null;
  const sJson=await sr.json();
  if(!sJson||sJson.Response==='False')return null;
  const totalS=Math.min(20,Math.max(0,Number(sJson.totalSeasons)||0));
  const seasonResults=await Promise.all(
   Array.from({length:totalS},(_,i)=>i+1).map(async sn=>{
    try{
     const r=await fetch('https://www.omdbapi.com/?i='+encodeURIComponent(imdbId)+'&Season='+sn+'&apikey='+encodeURIComponent(key));
     if(!r.ok)return null;
     const j=await r.json();
     if(!j||j.Response==='False'||!Array.isArray(j.Episodes))return null;
     return {sn,episodes:j.Episodes};
    }catch(_){return null}
   })
  );
  const epsMap={};
  seasonResults.forEach(srObj=>{
   if(!srObj)return;
   srObj.episodes.forEach(ep=>{
    const en=Number(ep.Episode)||0;
    if(en<1)return;
    const rt=ep.imdbRating&&ep.imdbRating!=='N/A'?Number(ep.imdbRating):null;
    epsMap[srObj.sn+'x'+en]={
     rating:rt!==null&&!Number.isNaN(rt)&&rt>0?rt:null,
     imdbId:ep.imdbID&&ep.imdbID!=='N/A'?String(ep.imdbID):'',
     title:ep.Title?String(ep.Title):''
    };
   });
  });
  const data={
   imdbId,
   imdbRating:sJson.imdbRating&&sJson.imdbRating!=='N/A'?Number(sJson.imdbRating):null,
   imdbVotes:sJson.imdbVotes&&sJson.imdbVotes!=='N/A'?String(sJson.imdbVotes):'',
   totalSeasons:totalS,
   epsMap
  };
  svrgWriteImdbCache(imdbId,data);
  return data;
 }catch(_){return null}
}
function svrgFormatVotes(v){
 const n=Number(String(v||'').replace(/,/g,''));
 if(!n||Number.isNaN(n))return '';
 if(n>=1e6)return (n/1e6).toFixed(1).replace(/\.0$/,'')+'M';
 if(n>=1e3)return Math.round(n/1e3)+'K';
 return String(n);
}

const svrgCache=new Map();
let svrgCurrent=null;
let svrgFilterKey=null;
let svrgLoadSeq=0;
let svrgSearchTimer=null;
let svrgTheme='obsidian';
let svrgShareSeq=0;
let svrgShareState=null;
let svrgAutoLoaded=false;
svrgReady=true;

function svrgRenderLibStrip(){
 const strip=$('#svrgLibStrip');
 if(!strip)return;
 if(!items.length){strip.hidden=true;return}
 strip.hidden=false;
 const activeName=(svrgCurrent?.show?.name||'').toLowerCase();
 strip.innerHTML=items.slice(0,28).map(x=>{
  const isAct=activeName&&x.name.toLowerCase()===activeName;
  const hue=svHueFromStr(x.name||'S');
  return `<button type="button" class="svrg-lib-pill${isAct?' active':''}" data-rg-lib="${esc(x.id)}">
   <span class="svrg-lp-img" style="background:linear-gradient(145deg,hsl(${hue} 42% 30%),hsl(${(hue+48)%360} 38% 12%))">
    ${x.poster?`<img src="${esc(x.poster)}" alt="" loading="lazy" onerror="this.remove()">`:''}
    <i>${esc((x.name||'S')[0].toUpperCase())}</i>
   </span>
   <b>${esc(x.name)}</b>
  </button>`;
 }).join('');
}

function svrgBuildModel(show,rawEps,imdbData=null){
 const seasonsMap=new Map();
 let allRated=[];
 let best=null,worst=null;
 let maxEp=0;
 let imdbEpCount=0;
 const epsMap=imdbData?.epsMap||{};
 (Array.isArray(rawEps)?rawEps:[]).forEach(e=>{
  if(!e||!e.season||e.season<1)return;
  const epNum=Number(e.number)||0;
  if(epNum<1)return;
  const im=epsMap[e.season+'x'+epNum];
  const hasImdb=!!(im&&im.rating!==null&&im.rating>0);
  const rawR=e.rating?.average;
  const tvR=(rawR!==null&&rawR!==undefined&&Number(rawR)>0)?Number(rawR):null;
  const r=hasImdb?im.rating:tvR;
  if(hasImdb)imdbEpCount++;
  const item={
   id:e.id,season:Number(e.season),number:epNum,
   name:String(e.name||im?.title||('Episode '+epNum)),
   rating:r,
   source:hasImdb?'imdb':(tvR!==null?'tvmaze':'none'),
   imdbId:im?.imdbId||'',
   airdate:String(e.airdate||''),
   runtime:Number(e.runtime)||0,
   image:e.image?.medium||e.image?.original||'',
   summary:svStripHtml(e.summary||'')
  };
  if(!seasonsMap.has(item.season))seasonsMap.set(item.season,[]);
  seasonsMap.get(item.season).push(item);
  if(epNum>maxEp)maxEp=epNum;
  if(r!==null){
   allRated.push(r);
   if(!best||r>best.rating)best=item;
   if(!worst||r<worst.rating)worst=item;
  }
 });
 const seasons=[...seasonsMap.entries()]
  .sort((a,b)=>a[0]-b[0])
  .map(([num,eps])=>{
   eps.sort((a,b)=>a.number-b.number);
   const rs=eps.filter(e=>e.rating!==null).map(e=>e.rating);
   const avg=rs.length?(rs.reduce((a,b)=>a+b,0)/rs.length):null;
   return {num,eps,avg,ratedCount:rs.length};
  });
 const avgAll=allRated.length?(allRated.reduce((a,b)=>a+b,0)/allRated.length):null;
 const source=imdbEpCount>0?'imdb':'tvmaze';
 return {
  show,seasons,maxEp,avgAll,best,worst,
  ratedCount:allRated.length,
  totalEps:seasons.reduce((n,s)=>n+s.eps.length,0),
  source,
  imdbEpCount,
  imdbId:imdbData?.imdbId||show?.externals?.imdb||'',
  imdbRating:imdbData?.imdbRating||null,
  imdbVotes:imdbData?.imdbVotes||''
 };
}

function svrgRenderTrendSvg(seasons){
 const valid=seasons.filter(s=>s.avg!==null);
 if(valid.length<2)return '';
 const W=360,H=124,padL=30,padR=16,padT=18,padB=26;
 const innerW=W-padL-padR,innerH=H-padT-padB;
 const vals=valid.map(s=>s.avg);
 const minV=Math.max(0,Math.floor(Math.min(...vals)-0.6));
 const maxV=Math.min(10,Math.ceil(Math.max(...vals)+0.3));
 const span=Math.max(1,maxV-minV);
 const xAt=i=>padL+(valid.length===1?innerW/2:(i/(valid.length-1))*innerW);
 const yAt=v=>padT+innerH-((v-minV)/span)*innerH;
 const pts=valid.map((s,i)=>[xAt(i),yAt(s.avg),s]);
 const lineD=pts.map((p,i)=>(i===0?'M':'L')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
 const areaD=lineD+' L'+pts[pts.length-1][0].toFixed(1)+','+(padT+innerH)+' L'+pts[0][0].toFixed(1)+','+(padT+innerH)+' Z';
 const midV=((minV+maxV)/2).toFixed(1);
 return `<div class="svrg-trend-card">
  <div class="svrg-card-hd"><b>Season Average Trend</b><small>${valid.length} seasons</small></div>
  <svg viewBox="0 0 ${W} ${H}" class="svrg-trend-svg" role="img" aria-label="Season average rating trend">
   <defs>
    <linearGradient id="svrgAreaGrad" x1="0" y1="0" x2="0" y2="1">
     <stop offset="0%" stop-color="#2ECC71" stop-opacity=".35"/>
     <stop offset="100%" stop-color="#2ECC71" stop-opacity="0"/>
    </linearGradient>
   </defs>
   <line x1="${padL}" y1="${padT}" x2="${W-padR}" y2="${padT}" class="svrg-gridline"/>
   <line x1="${padL}" y1="${padT+innerH/2}" x2="${W-padR}" y2="${padT+innerH/2}" class="svrg-gridline"/>
   <line x1="${padL}" y1="${padT+innerH}" x2="${W-padR}" y2="${padT+innerH}" class="svrg-gridline"/>
   <text x="${padL-6}" y="${padT+3}" class="svrg-ax">${maxV}</text>
   <text x="${padL-6}" y="${padT+innerH/2+3}" class="svrg-ax">${midV}</text>
   <text x="${padL-6}" y="${padT+innerH+3}" class="svrg-ax">${minV}</text>
   <path d="${areaD}" fill="url(#svrgAreaGrad)"/>
   <path d="${lineD}" fill="none" stroke="#2ECC71" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
   ${pts.map(([px,py,s])=>{
    const t=svrgTierOf(s.avg);
    return `<g>
     <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" fill="${t?t.bg:'#2ECC71'}" stroke="var(--surf-1)" stroke-width="2"/>
     <text x="${px.toFixed(1)}" y="${(py-9).toFixed(1)}" class="svrg-pt-lbl">${s.avg.toFixed(1)}</text>
     <text x="${px.toFixed(1)}" y="${H-7}" class="svrg-ax-x">S${s.num}</text>
    </g>`;
   }).join('')}
  </svg>
 </div>`;
}

function svrgRender(){
 const body=$('#svrgBody');
 svrgRenderLibStrip();
 if(!svrgCurrent){return}
 const m=svrgCurrent,show=m.show;
 const poster=show.image?.medium||show.image?.original||'';
 const bg=show.image?.original||poster;
 const year=(show.premiered||'').slice(0,4);
 const inLib=svInLibrary(show.name);
 const isImdb=m.source==='imdb';
 const overallR=m.imdbRating?m.imdbRating.toFixed(1):(m.avgAll!==null?m.avgAll.toFixed(1):(show.rating?.average?Number(show.rating.average).toFixed(1):'—'));
 const votesFmt=svrgFormatVotes(m.imdbVotes);
 const net=show.network?.name||show.webChannel?.name||'';
 const hue=svHueFromStr(show.name||'S');
 const topEye=$('#svrgEyebrowTop');
 if(topEye)topEye.textContent=isImdb?'IMDb · OFFICIAL EPISODE RATINGS':'TVMAZE · EPISODE HEATMAP';
 const fKey=svrgFilterKey;
 const tierCounts=new Map();
 SVRG_TIERS.forEach(t=>tierCounts.set(t.key,0));
 m.seasons.forEach(s=>s.eps.forEach(e=>{
  const t=svrgTierOf(e.rating);
  if(t)tierCounts.set(t.key,(tierCounts.get(t.key)||0)+1);
 }));

 const gridRows=Array.from({length:m.maxEp},(_,idx)=>{
  const epNum=idx+1;
  return `<div class="svrg-row">
   <span class="svrg-ep-lbl">E${epNum}</span>
   ${m.seasons.map(s=>{
    const ep=s.eps.find(e=>e.number===epNum);
    if(!ep)return `<span class="svrg-cell is-void"></span>`;
    const t=svrgTierOf(ep.rating);
    const dim=fKey&&(!t||t.key!==fKey);
    const isAbs=t&&t.key==='abs';
    if(!t){
     return `<button type="button" class="svrg-cell is-na${dim?' is-dim':''}" data-rg-s="${s.num}" data-rg-e="${epNum}" aria-label="S${s.num} E${epNum} unrated"><span>—</span></button>`;
    }
    return `<button type="button" class="svrg-cell${isAbs?' is-abs':''}${dim?' is-dim':''}" data-rg-s="${s.num}" data-rg-e="${epNum}" style="background:${t.bg};color:${t.ink}${isAbs?';border-color:'+t.border:''}" aria-label="S${s.num} E${epNum} ${ep.rating.toFixed(1)}">${ep.rating.toFixed(1)}</button>`;
   }).join('')}
  </div>`;
 }).join('');

 const avgRow=`<div class="svrg-row is-avg">
  <span class="svrg-ep-lbl">AVG</span>
  ${m.seasons.map(s=>{
   if(s.avg===null)return `<span class="svrg-cell is-na">—</span>`;
   const t=svrgTierOf(s.avg);
   return `<span class="svrg-cell is-avgcell" style="background:${t.bg};color:${t.ink}">${s.avg.toFixed(1)}</span>`;
  }).join('')}
 </div>`;

 body.innerHTML=`
  <article class="svrg-hero" style="background:linear-gradient(145deg,hsl(${hue} 38% 18%),#08090d)">
   ${bg?`<img class="svrg-hero-bg" src="${esc(bg)}" alt="" onerror="this.remove()">`:''}
   <div class="svrg-hero-scrim"></div>
   <div class="svrg-hero-in">
    <div class="svrg-hero-poster" style="background:linear-gradient(145deg,hsl(${hue} 42% 30%),hsl(${(hue+48)%360} 38% 12%))">
     ${poster?`<img src="${esc(poster)}" alt="${esc(show.name)}" onerror="this.remove()">`:''}
     <span>${esc((show.name||'S')[0].toUpperCase())}</span>
    </div>
    <div class="svrg-hero-meta">
     <div class="svrg-eyebrow">${esc(year||'SERIES')}${net?' · '+esc(net):''}</div>
     <h3>${esc(show.name)}</h3>
     ${show.genres?.length?`<div class="svrg-gtags">${show.genres.slice(0,3).map(g=>`<span>${esc(g)}</span>`).join('')}</div>`:''}
     <div class="svrg-hero-btns">
      <span class="svrg-overall${isImdb?' is-imdb':''}">${isImdb?'<em class="svrg-imdb-tag">IMDb</em>':'<i>★</i>'}<b>${overallR}</b><small>/10${votesFmt?' · '+votesFmt:''}</small></span>
      <button type="button" class="svrg-addbtn${inLib?' added':''}" id="svrgAddLib"${inLib?' disabled':''}>${inLib?svCheckSvg+'In Library':'+ Watchlist'}</button>
     </div>
    </div>
   </div>
  </article>

  <div class="svrg-stats">
   <div><b>${m.avgAll!==null?m.avgAll.toFixed(2):'—'}</b><small>Avg Rating</small></div>
   <button type="button" class="is-tap" id="svrgBestBtn"${m.best?'':' disabled'}>
    <b class="is-best">${m.best?m.best.rating.toFixed(1):'—'}</b>
    <small>${m.best?'Best · S'+m.best.season+'E'+m.best.number:'Best Ep'}</small>
   </button>
   <button type="button" class="is-tap" id="svrgWorstBtn"${m.worst?'':' disabled'}>
    <b class="is-low">${m.worst?m.worst.rating.toFixed(1):'—'}</b>
    <small>${m.worst?'Low · S'+m.worst.season+'E'+m.worst.number:'Lowest Ep'}</small>
   </button>
   <div><b>${m.ratedCount}</b><small>Rated Eps</small></div>
  </div>

  <div class="svrg-legend" id="svrgLegend" aria-label="Filter by rating tier">
   ${SVRG_TIERS.map(t=>{
    const cnt=tierCounts.get(t.key)||0;
    const on=fKey===t.key;
    return `<button type="button" class="svrg-leg-pill${on?' is-on':''}${fKey&&!on?' is-dim':''}" data-lg="${t.key}">
     <i style="background:${t.bg}${t.key==='abs'?';box-shadow:inset 0 0 0 1.5px '+t.border:''}"></i>
     <span>${t.label}</span>
     <small>${cnt}</small>
    </button>`;
   }).join('')}
  </div>

  <div class="svrg-graph-card">
   <div class="svrg-card-hd">
    <b>Episode Ratings Grid</b>
    <small>${fKey?'Tap legend to clear':'Tap any cell for details'}</small>
   </div>
   ${m.ratedCount?`
   <div class="svrg-scroll">
    <div class="svrg-table" style="--cols:${m.seasons.length}">
     <div class="svrg-row is-head">
      <span class="svrg-ep-lbl svrg-corner">EP</span>
      ${m.seasons.map(s=>`<span class="svrg-s-hdr">S${s.num}</span>`).join('')}
     </div>
     ${gridRows}
     ${avgRow}
    </div>
   </div>`:`<div class="svrg-no-data">TVmaze doesn't have episode ratings for this show yet. Try another series above!</div>`}
  </div>

  ${svrgRenderTrendSvg(m.seasons)}
  <p class="svrg-foot">${isImdb?'Live IMDb episode ratings via OMDb':'Ratings via TVmaze (IMDb unavailable for this title)'} · Tap Share for a 9:16 PNG poster</p>
 `;

 $('#svrgAddLib')?.addEventListener('click',b=>svQuickAddShow(show,b.currentTarget));
 $('#svrgBestBtn')?.addEventListener('click',()=>{if(m.best)svrgOpenEpSheet(m.best)});
 $('#svrgWorstBtn')?.addEventListener('click',()=>{if(m.worst)svrgOpenEpSheet(m.worst)});
 $('#svrgLegend')?.querySelectorAll('[data-lg]').forEach(btn=>{
  btn.onclick=()=>{
   svrgFilterKey=svrgFilterKey===btn.dataset.lg?null:btn.dataset.lg;
   svrgRender();
  };
 });
 body.querySelectorAll('[data-rg-s]').forEach(btn=>{
  btn.onclick=()=>{
   const sn=Number(btn.dataset.rgS),en=Number(btn.dataset.rgE);
   const seasonObj=m.seasons.find(s=>s.num===sn);
   const ep=seasonObj?.eps.find(e=>e.number===en);
   if(ep)svrgOpenEpSheet(ep);
  };
 });
}

function svrgOpenEpSheet(ep){
 if(!svrgCurrent)return;
 const show=svrgCurrent.show;
 const t=svrgTierOf(ep.rating);
 const libShow=items.find(x=>x.name.trim().toLowerCase()===show.name.trim().toLowerCase());
 const libSeason=libShow?.seasons?.find(s=>Number(s.number)===ep.season);
 const canMark=!!(libSeason&&Array.isArray(libSeason.episodes)&&ep.number<=libSeason.episodes.length);
 const isWatched=canMark?!!libSeason.episodes[ep.number-1]:false;

 $('#svrgEpBody').innerHTML=`
  ${ep.image?`<div class="svrg-ep-thumb"><img src="${esc(ep.image)}" alt="" onerror="this.parentElement.remove()"></div>`:''}
  <div class="svrg-ep-head">
   <div>
    <small>${esc(show.name)} · S${ep.season} E${ep.number}</small>
    <h3>${esc(ep.name)}</h3>
    <div class="svrg-ep-meta">${ep.airdate?esc(ep.airdate):''}${ep.runtime?(ep.airdate?' · ':'')+ep.runtime+' min':''}</div>
   </div>
   <div class="svrg-ep-badge" style="background:${t?t.bg:'var(--fill-1)'};color:${t?t.ink:'var(--ink-2)'}${t&&t.key==='abs'?';box-shadow:0 0 0 2px '+t.border:''}">
    <b>${ep.rating!==null?ep.rating.toFixed(1):'—'}</b>
    <small>${ep.source==='imdb'?'IMDb':(t?t.label:'N/A')}</small>
   </div>
  </div>
  ${ep.summary?`<p class="svrg-ep-sum">${esc(ep.summary.slice(0,320))}${ep.summary.length>320?'…':''}</p>`:''}
  <div class="svrg-ep-actions">
   ${canMark?`<button type="button" class="svrg-ep-watch${isWatched?' is-on':''}" id="svrgEpToggle">${isWatched?svCheckSvg+'Watched':'Mark Watched'}</button>`:''}
   ${ep.imdbId?`<a class="svrg-ep-imdb" href="https://www.imdb.com/title/${encodeURIComponent(ep.imdbId)}/" target="_blank" rel="noopener">IMDb ↗</a>`:''}
   <button type="button" class="svrg-ep-close" id="svrgEpClose">Close</button>
  </div>`;
 $('#svrgEpClose').onclick=()=>svrgEpSheet.hidden=true;
 $('#svrgEpToggle')?.addEventListener('click',()=>{
  libSeason.episodes[ep.number-1]=!libSeason.episodes[ep.number-1];
  if(pct(libShow)===100&&total(libShow)>0)libShow.status='completed';
  save();
  svrgOpenEpSheet(ep);
 });
 svrgEpSheet.hidden=false;
}
svrgEpSheet.addEventListener('click',e=>{if(e.target===svrgEpSheet)svrgEpSheet.hidden=true});

function svrgSkeleton(){
 $('#svrgBody').innerHTML=`
  <div class="svrg-skel-hero"></div>
  <div class="svrg-skel-stats"><div></div><div></div><div></div><div></div></div>
  <div class="svrg-skel-grid"></div>`;
}

async function svrgLoadByShow(show){
 if(!show||!show.id)return;
 const seq=++svrgLoadSeq;
 svrgFilterKey=null;
 $('#svrgSuggest').hidden=true;
 if(svrgCache.has(show.id)){
  svrgCurrent=svrgCache.get(show.id);
  svrgRender();
  return;
 }
 svrgSkeleton();
 try{
  const epsReq=fetch('https://api.tvmaze.com/shows/'+encodeURIComponent(show.id)+'/episodes').then(r=>{
   if(!r.ok)throw new Error('HTTP '+r.status);
   return r.json();
  });
  let imdbId=show.externals?.imdb||'';
  if(!imdbId){
   try{
    const sr=await fetch('https://api.tvmaze.com/shows/'+encodeURIComponent(show.id));
    if(sr.ok){const full=await sr.json();if(full?.externals?.imdb)imdbId=full.externals.imdb;show={...show,...full}}
   }catch(_){}
  }
  const [eps,imdbData]=await Promise.all([epsReq,imdbId?svrgFetchImdbData(imdbId):Promise.resolve(null)]);
  if(seq!==svrgLoadSeq)return;
  const model=svrgBuildModel(show,eps,imdbData);
  svrgCache.set(show.id,model);
  svrgCurrent=model;
  svrgRender();
 }catch(e){
  if(seq!==svrgLoadSeq)return;
  $('#svrgBody').innerHTML=`<div class="svx-empty"><b>Could not load episode ratings</b><p>Check your internet connection and tap Retry.</p><button type="button" id="svrgRetry">Retry</button></div>`;
  $('#svrgRetry')?.addEventListener('click',()=>svrgLoadByShow(show));
 }
}

async function svrgLoadByQuery(name,knownId){
 const seq=++svrgLoadSeq;
 svrgFilterKey=null;
 svrgSkeleton();
 try{
  let show=null;
  if(knownId){
   const r=await fetch('https://api.tvmaze.com/shows/'+encodeURIComponent(knownId));
   if(r.ok)show=await r.json();
  }
  if(!show){
   const r=await fetch('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(name));
   if(!r.ok)throw new Error('HTTP '+r.status);
   const list=await r.json();
   const norm=name.trim().toLowerCase();
   show=(list.find(x=>x.show?.name?.trim().toLowerCase()===norm)||list[0])?.show||null;
  }
  if(seq!==svrgLoadSeq)return;
  if(!show){
   $('#svrgBody').innerHTML=`<div class="svx-empty"><b>Show not found</b><p>Try searching “${esc(name)}” with a slightly different title.</p></div>`;
   return;
  }
  await svrgLoadByShow(show);
 }catch(e){
  if(seq!==svrgLoadSeq)return;
  $('#svrgBody').innerHTML=`<div class="svx-empty"><b>Could not load ratings</b><p>Check your internet connection and tap Retry.</p><button type="button" id="svrgRetry">Retry</button></div>`;
  $('#svrgRetry')?.addEventListener('click',()=>svrgLoadByQuery(name,knownId));
 }
}

async function svrgSuggestSearch(q){
 const box=$('#svrgSuggest');
 try{
  const r=await fetch('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q));
  if(!r.ok)throw new Error('HTTP '+r.status);
  const data=await r.json();
  if($('#svrgSearch').value.trim()!==q)return;
  const picks=data.map(x=>x.show).filter(Boolean).slice(0,6);
  if(!picks.length){box.innerHTML='<div class="svrg-sug-empty">No matching series found.</div>';box.hidden=false;return}
  box.innerHTML=picks.map((s,i)=>{
   const p=s.image?.medium||'';
   const yr=(s.premiered||'').slice(0,4);
   const rt=s.rating?.average?('★ '+s.rating.average.toFixed(1)):'';
   return `<button type="button" class="svrg-sug-row" data-sug="${i}">
    <span class="svrg-sug-img">${p?`<img src="${esc(p)}" alt="" onerror="this.remove()">`:''}<i>${esc((s.name||'S')[0].toUpperCase())}</i></span>
    <span class="svrg-sug-txt"><b>${esc(s.name)}</b><small>${[yr,rt,s.genres?.[0]].filter(Boolean).join(' · ')}</small></span>
   </button>`;
  }).join('');
  box.hidden=false;
  box.querySelectorAll('[data-sug]').forEach(btn=>{
   btn.onclick=()=>{
    const picked=picks[Number(btn.dataset.sug)];
    $('#svrgSearch').value=picked.name;
    $('#svrgClear').hidden=false;
    box.hidden=true;
    svrgLoadByShow(picked);
   };
  });
 }catch(_){
  box.hidden=true;
 }
}

function svDiscoverOpen(){
 svrgRenderLibStrip();
 if(!svrgAutoLoaded&&!svrgCurrent){
  svrgAutoLoaded=true;
  const first=items[0];
  if(first)svrgLoadByQuery(first.name,first.tvmazeId);
  else svrgLoadByQuery('Breaking Bad',169);
 }else if(svrgCurrent){
  svrgRender();
 }
}

// 1080×1920 Shareable SeriesGraph Poster Card PNG
function svrgPaintPoster(model,posterImg,avImg,themeKey){
 const t=SV_WATCHED_THEMES[themeKey]||SV_WATCHED_THEMES.obsidian;
 const now=new Date();
 const show=model.show;
 const profileName=(String(svProfileData?.name||'Player').trim()||'Player').slice(0,24);

 const canvas=document.createElement('canvas');
 canvas.width=SV_SHARE_W;canvas.height=SV_SHARE_H;
 const ctx=canvas.getContext('2d');
 if(!ctx)throw new Error('Image export is not available.');

 const bg=ctx.createLinearGradient(0,0,SV_SHARE_W,SV_SHARE_H);
 bg.addColorStop(0,t.bg1);bg.addColorStop(.52,t.bg2);bg.addColorStop(1,t.bg3);
 ctx.fillStyle=bg;ctx.fillRect(0,0,SV_SHARE_W,SV_SHARE_H);
 const glow=(x,y,r,c)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,SV_SHARE_W,SV_SHARE_H)};
 glow(860,140,640,'rgba(46,204,113,.22)');glow(140,1720,560,t.glow2);

 svShareRoundRect(ctx,26,26,SV_SHARE_W-52,SV_SHARE_H-52,40);
 ctx.strokeStyle=t.frame;ctx.lineWidth=2;ctx.stroke();

 svShareText(ctx,model.source==='imdb'?'✦  SERIES VAULT  ·  IMDb EPISODE RATINGS':'✦  SERIES VAULT  ·  EPISODE RATINGS',60,70,'700 18px '+SV_SHARE_FONT,model.source==='imdb'?'#F5C518':t.accent,'left');

 // Hero poster + title
 const px=58,py=108,pw=156,ph=222;
 ctx.save();
 svShareRoundRect(ctx,px,py,pw,ph,20);ctx.clip();
 if(posterImg)svDrawCover(ctx,posterImg,px,py,pw,ph);
 else{
  const hue=svHueFromStr(show.name||'S');
  const pg=ctx.createLinearGradient(px,py,px+pw,py+ph);
  pg.addColorStop(0,`hsl(${hue} 42% 30%)`);pg.addColorStop(1,`hsl(${(hue+48)%360} 38% 12%)`);
  ctx.fillStyle=pg;ctx.fillRect(px,py,pw,ph);
  svShareText(ctx,(show.name||'S')[0].toUpperCase(),px+pw/2,py+ph/2,'800 72px '+SV_SHARE_FONT,'rgba(255,255,255,.28)','center');
 }
 ctx.restore();
 svShareRoundRect(ctx,px,py,pw,ph,20);ctx.strokeStyle=t.tileBorder;ctx.lineWidth=2;ctx.stroke();

 const mx=240,mw=SV_SHARE_W-240-60;
 ctx.font='800 54px '+SV_SHARE_FONT;
 svShareText(ctx,svShareEllipsis(ctx,show.name||'Series',mw),mx,146,'800 54px '+SV_SHARE_FONT,t.ink,'left');
 const yr=(show.premiered||'').slice(0,4);
 const metaLine=[yr,show.network?.name||show.webChannel?.name||'',show.genres?.slice(0,2).join(', ')].filter(Boolean).join('  ·  ');
 ctx.font='500 22px '+SV_SHARE_FONT;
 svShareText(ctx,svShareEllipsis(ctx,metaLine,mw),mx,196,'500 22px '+SV_SHARE_FONT,t.ink2,'left');

 // Hero stats strip beside poster
 const stats=[
  [model.source==='imdb'?'IMDb':'AVG',model.imdbRating?model.imdbRating.toFixed(1):(model.avgAll!==null?model.avgAll.toFixed(2):'—'),model.source==='imdb'?'#F5C518':t.accent],
  ['BEST',model.best?model.best.rating.toFixed(1):'—','#2ECC71'],
  ['LOW',model.worst?model.worst.rating.toFixed(1):'—','#F39C12'],
  ['EPS',String(model.ratedCount),t.ink]
 ];
 const sw=Math.floor((mw-24)/4);
 stats.forEach((s,i)=>{
  const sx=mx+i*(sw+8),sy=232;
  svShareRoundRect(ctx,sx,sy,sw,94,18);
  ctx.fillStyle=t.strip;ctx.fill();ctx.strokeStyle=t.stripLine;ctx.lineWidth=1.5;ctx.stroke();
  svShareText(ctx,s[1],sx+sw/2,sy+36,'800 34px '+SV_SHARE_FONT,s[2],'center');
  svShareText(ctx,s[0],sx+sw/2,sy+70,'700 13px '+SV_SHARE_FONT,t.ink3,'center');
 });

 // Compact legend strip
 const lgY=358,lgGap=8,lgW=Math.floor((SV_SHARE_W-116-lgGap*(SVRG_TIERS.length-1))/SVRG_TIERS.length);
 SVRG_TIERS.forEach((tr,i)=>{
  const lx=58+i*(lgW+lgGap);
  svShareRoundRect(ctx,lx,lgY,lgW,44,12);
  ctx.fillStyle=tr.bg;ctx.fill();
  if(tr.key==='abs'){ctx.strokeStyle=tr.border;ctx.lineWidth=2;ctx.stroke()}
  svShareText(ctx,tr.range+' '+tr.label,lx+lgW/2,lgY+23,'700 14px '+SV_SHARE_FONT,tr.ink,'center');
 });

 // Dynamic Heatmap Grid
 const cols=Math.max(1,model.seasons.length);
 const maxEps=Math.min(30,Math.max(1,model.maxEp));
 const gx=58,gy=428,gw=SV_SHARE_W-116,gh=1376;
 const lblW=56,hdrH=44,avgH=52;
 const gapX=cols>12?4:cols>8?6:8,gapY=maxEps>20?4:6;
 const cellW=Math.max(36,Math.floor((gw-lblW-gapX*cols)/cols));
 const cellH=Math.max(24,Math.min(54,Math.floor((gh-hdrH-avgH-gapY*(maxEps+1))/maxEps)));
 const gridW=lblW+cols*(cellW+gapX);
 const startX=gx+Math.max(0,Math.floor((gw-gridW)/2));

 // Header row (S1, S2...)
 model.seasons.forEach((s,ci)=>{
  const cx=startX+lblW+ci*(cellW+gapX);
  svShareText(ctx,'S'+s.num,cx+cellW/2,gy+hdrH/2,'800 '+(cellW<50?14:20)+'px '+SV_SHARE_FONT,t.ink2,'center');
 });

 // Episode rows
 for(let ei=1;ei<=maxEps;ei++){
  const ry=gy+hdrH+(ei-1)*(cellH+gapY);
  svShareText(ctx,'E'+ei,startX+lblW/2-4,ry+cellH/2,'700 '+(cellH<30?12:17)+'px '+SV_SHARE_FONT,t.ink3,'center');
  model.seasons.forEach((s,ci)=>{
   const ep=s.eps.find(e=>e.number===ei);
   const cx=startX+lblW+ci*(cellW+gapX);
   if(!ep)return;
   const tr=svrgTierOf(ep.rating);
   const rad=Math.min(11,Math.floor(cellH/3.5));
   svShareRoundRect(ctx,cx,ry,cellW,cellH,rad);
   if(!tr){
    ctx.fillStyle=t.strip;ctx.fill();
    svShareText(ctx,'—',cx+cellW/2,ry+cellH/2+1,'700 14px '+SV_SHARE_FONT,t.ink3,'center');
   }else{
    ctx.fillStyle=tr.bg;ctx.fill();
    if(tr.key==='abs'){ctx.strokeStyle=tr.border;ctx.lineWidth=2.5;ctx.stroke()}
    const fs=Math.max(12,Math.min(23,Math.floor(Math.min(cellW*0.36,cellH*0.58))));
    svShareText(ctx,ep.rating.toFixed(1),cx+cellW/2,ry+cellH/2+1,'800 '+fs+'px '+SV_SHARE_FONT,tr.ink,'center');
   }
  });
 }

 // AVG row
 const ay=gy+hdrH+maxEps*(cellH+gapY)+8;
 svShareText(ctx,'AVG',startX+lblW/2-4,ay+avgH/2,'800 15px '+SV_SHARE_FONT,t.accent,'center');
 model.seasons.forEach((s,ci)=>{
  const cx=startX+lblW+ci*(cellW+gapX);
  svShareRoundRect(ctx,cx,ay,cellW,avgH,10);
  if(s.avg===null){ctx.fillStyle=t.strip;ctx.fill();return}
  const tr=svrgTierOf(s.avg);
  ctx.fillStyle=tr.bg;ctx.fill();
  const fs=Math.max(12,Math.min(21,Math.floor(cellW*0.34)));
  svShareText(ctx,s.avg.toFixed(1),cx+cellW/2,ay+avgH/2+1,'800 '+fs+'px '+SV_SHARE_FONT,tr.ink,'center');
 });

 ctx.beginPath();ctx.moveTo(60,1842);ctx.lineTo(SV_SHARE_W-60,1842);ctx.strokeStyle=t.div;ctx.lineWidth=1.5;ctx.stroke();
 svShareText(ctx,model.source==='imdb'?'✦ SERIES VAULT · IMDb':'✦ SERIES VAULT',60,1870,'700 18px '+SV_SHARE_FONT,model.source==='imdb'?'#F5C518':t.accent,'left');
 svShareText(ctx,'SHARED BY '+profileName.toUpperCase(),SV_SHARE_W/2,1870,'600 16px '+SV_SHARE_FONT,t.ink3,'center');
 svShareText(ctx,model.maxEp>30?'FIRST 30 EPS/SEASON':(model.ratedCount+' RATED EPS'),SV_SHARE_W-60,1870,'700 17px '+SV_SHARE_FONT,t.ink2,'right');

 const dataUrl=canvas.toDataURL('image/png');
 if(!dataUrl||dataUrl==='data:,')throw new Error('Image could not be generated.');
 const slug=(show.name||'series').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'series';
 return {dataUrl,fileName:'ratings-'+slug+'-'+svShareYmd(now)+'.png',meta:show.name+' · '+model.ratedCount+' rated episodes'};
}

async function svrgOpenShare(){
 if(!svrgCurrent||!svrgCurrent.ratedCount){
  svAlert('No Ratings Yet','Load a show with episode ratings before sharing its graph.');
  return;
 }
 const seq=++svrgShareSeq;
 const paint=(pImg,aImg)=>{
  try{return svrgPaintPoster(svrgCurrent,pImg,aImg,svrgTheme)}
  catch(_){return svrgPaintPoster(svrgCurrent,null,aImg,svrgTheme)}
 };
 $('#svrgShareThemes').querySelectorAll('[data-gtheme]').forEach(x=>x.classList.toggle('active',x.dataset.gtheme===svrgTheme));
 svrgShareSheet.hidden=false;
 const quick=paint(null,null);
 svrgShareState=quick;
 $('#svrgShareImg').src=quick.dataUrl;
 $('#svrgShareMeta').textContent='Loading show poster…';

 const pUrl=svrgCurrent.show.image?.medium||svrgCurrent.show.image?.original||'';
 const avSrc=(svProfileData?.avatar||'').startsWith('data:image/')?svProfileData.avatar:'';
 const [pImg,aImg]=await Promise.all([
  svShareLoadImg(pUrl,true,4200),
  svShareLoadImg(avSrc,false,2500)
 ]);
 if(seq!==svrgShareSeq||svrgShareSheet.hidden)return;
 const final=paint(pImg,aImg);
 svrgShareState=final;
 $('#svrgShareImg').src=final.dataUrl;
 $('#svrgShareMeta').textContent=final.meta;
}
function svrgCloseShare(){
 svrgShareSeq++;
 svrgShareSheet.hidden=true;
 svrgShareState=null;
 $('#svrgShareImg')?.removeAttribute('src');
}
function svCloseTopRgOverlay(){
 if(!svrgReady)return false;
 if(!svrgShareSheet.hidden){svrgCloseShare();return true}
 if(!svrgEpSheet.hidden){svrgEpSheet.hidden=true;return true}
 return false;
}

// Event wiring
$('#svrgShareBtn').onclick=svrgOpenShare;
$('#svrgShareClose').onclick=svrgCloseShare;
svrgShareSheet.addEventListener('click',e=>{if(e.target===svrgShareSheet)svrgCloseShare()});
$('#svrgShareThemes').onclick=e=>{
 const b=e.target.closest('[data-gtheme]');
 if(!b||b.dataset.gtheme===svrgTheme)return;
 svrgTheme=b.dataset.gtheme;
 svrgOpenShare();
};
$('#svrgShareSave').onclick=()=>{
 if(!svrgShareState)return;
 svSaveWatchedImage(svrgShareState.dataUrl,svrgShareState.fileName).catch(e=>svAlert('Save failed',String(e?.message||e)));
};
$('#svrgShareSend').onclick=()=>{
 if(!svrgShareState)return;
 svShareWatchedImage(svrgShareState.dataUrl,svrgShareState.fileName).catch(e=>{if(!svShareIsCancel(e))svAlert('Share failed',String(e?.message||e))});
};
$('#svrgSearch').addEventListener('input',e=>{
 const val=e.target.value.trim();
 $('#svrgClear').hidden=!val;
 clearTimeout(svrgSearchTimer);
 if(!val){$('#svrgSuggest').hidden=true;return}
 svrgSearchTimer=setTimeout(()=>svrgSuggestSearch(val),320);
});
$('#svrgSearch').addEventListener('keydown',e=>{
 if(e.key==='Enter'){
  const val=e.target.value.trim();
  if(val){$('#svrgSuggest').hidden=true;svrgLoadByQuery(val)}
 }
});
$('#svrgClear').addEventListener('click',()=>{
 $('#svrgSearch').value='';
 $('#svrgClear').hidden=true;
 $('#svrgSuggest').hidden=true;
});
$('#svrgLibStrip').addEventListener('click',e=>{
 const b=e.target.closest('[data-rg-lib]');
 if(!b)return;
 const x=items.find(z=>z.id===b.dataset.rgLib);
 if(x){
  $('#svrgSearch').value='';
  $('#svrgClear').hidden=true;
  $('#svrgSuggest').hidden=true;
  svrgLoadByQuery(x.name,x.tvmazeId);
 }
});

/* ==========================================================================
   RECOMMEND TAB — Smart TVmaze picks based on your library taste
   ========================================================================== */
const svRec=document.createElement('section');
svRec.id='svRecommend';
svRec.innerHTML=`
 <div class="svx-head">
  <div><small>SMART PICKS FOR YOU</small><h2>Recommended</h2></div>
  <div class="sv-head-actions">
   <button class="sv-theme-btn" id="svrRefresh" type="button" aria-label="Refresh recommendations"><svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></button>
   <button class="sv-theme-btn" id="svrThemeToggle" type="button" aria-label="Toggle theme"></button>
  </div>
 </div>
 <div class="svx-seg svr-seg" id="svrMode">
  <button type="button" data-rmode="foryou" class="active">For You</button>
  <button type="button" data-rmode="top">Top Rated</button>
  <button type="button" data-rmode="hidden">Hidden Gems</button>
  <button type="button" data-rmode="must">Must Watch</button>
 </div>
 <div class="svr-taste" id="svrTaste"></div>
 <div class="svx-chips" id="svrGenres"></div>
 <div id="svrBody"></div>
`;
modal.querySelector('.sv-app').appendChild(svRec);

let svrPool=null,svrMode='foryou',svrGenre='all',svrList=[],svrLoading=false;
const SVR_PAGES=[0,1,2,3,385,386,387];
const SVR_FALLBACK_GENRES=['Drama','Comedy','Action','Science-Fiction','Anime','Crime','Thriller','Fantasy'];
const SVR_MUST_GENRE_ORDER=['Drama','Anime','Crime','Comedy','Science-Fiction','Action','Thriller','Fantasy','Adventure','Mystery','Horror','Supernatural','Romance'];
const SVR_MUST=[{"id":169,"name":"Breaking Bad","type":"Scripted","language":"English","genres":["Drama","Crime","Thriller"],"status":"Ended","premiered":"2008-01-20","ended":"2019-10-11","runtime":60,"averageRuntime":60,"rating":{"average":9.2},"weight":100,"network":{"name":"AMC","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"22:00","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/501/1253519.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg"},"summary":"Breaking Bad follows protagonist Walter White, a chemistry teacher who lives in New Mexico with his wife and teenage son who has cerebral palsy. White is diagnosed with Stage III cancer and given a prognosis of two years left to live. With a new sense of fearlessness based on his medical prognosis, and a desire to secure his family's financial security, White chooses to enter a dangerous world of drugs and crime and ascends to power in this world. The series explores how a fatal diagnosis such as White's releases a typical man from the daily concerns and constraints of normal society and follows his transformation from mild family man to a kingpin of the drug trade.","mustWhy":"All-time great"},{"id":82,"name":"Game of Thrones","type":"Scripted","language":"English","genres":["Drama","Adventure","Fantasy"],"status":"Ended","premiered":"2011-04-17","ended":"2019-05-19","runtime":60,"averageRuntime":61,"rating":{"average":8.9},"weight":100,"network":{"name":"HBO","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"21:00","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/498/1245274.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/498/1245274.jpg"},"summary":"Based on the bestselling book series A Song of Ice and Fire by George R.R. Martin, this sprawling new HBO drama is set in a world where summers span decades and winters can last a lifetime. From the scheming south and the savage eastern lands, to the frozen north and ancient Wall that protects the realm from the mysterious darkness beyond, the powerful families of the Seven Kingdoms are locked in a battle for the Iron Throne. This is a story of duplicity and treachery, nobility and honor, conquest and triumph. In the Game of Thrones, you either win or you die.","mustWhy":"Epic fantasy"},{"id":179,"name":"The Wire","type":"Scripted","language":"English","genres":["Drama","Crime"],"status":"Ended","premiered":"2002-06-02","ended":"2008-03-09","runtime":60,"averageRuntime":60,"rating":{"average":8.9},"weight":99,"network":{"name":"HBO","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"21:00","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/504/1260189.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/504/1260189.jpg"},"summary":"The first season of The Wire (2002) concentrated on the often-futile efforts of police to infiltrate a West Baltimore drug ring headed by Avon Barksdale and his lieutenant, Stringer Bell. In Seasons Two and Three, as the Barksdale investigation escalated, new storylines involving pressures on the working class and the city's political leadership were introduced. Season Four focused on the stories of several young boys in the public school system, struggling with problems at home and the lure of the corner - set against the rise of a new drug empire in West Baltimore and a new Mayor in City Hall. The fifth and final season of The Wire centers on the media's role in addressing - or failing to address - the fundamental political, economic and social realities depicted over the course of the series, while also resolving storylines of the numerous characters woven throughout the narrative arc","mustWhy":"All-time great"},{"id":527,"name":"The Sopranos","type":"Scripted","language":"English","genres":["Drama","Crime"],"status":"Ended","premiered":"1999-01-10","ended":"2007-06-10","runtime":60,"averageRuntime":58,"rating":{"average":8.8},"weight":100,"network":{"name":"HBO","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"21:00","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/4/11341.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/4/11341.jpg"},"summary":"The Sopranos, writer-producer-director David Chase's extraordinary television series, is nominally an urban gangster drama, but its true impact strikes closer to home: Like 1999's other screen touchstone, American Beauty, the HBO series chronicles a dysfunctional, suburban American family in bold relief. And for protagonist Tony Soprano, there's the added complexity posed by heading twin families, his collegial mob clan and his own, nouveau riche brood.","mustWhy":"All-time great"},{"id":335,"name":"Sherlock","type":"Scripted","language":"English","genres":["Drama","Crime","Mystery"],"status":"Ended","premiered":"2010-07-25","ended":"2017-01-15","runtime":90,"averageRuntime":90,"rating":{"average":8.9},"weight":99,"network":{"name":"BBC One","country":{"name":"United Kingdom"}},"webChannel":null,"schedule":{"time":"21:00","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/171/428042.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/171/428042.jpg"},"summary":"Sherlock Holmes and Dr. John Watson's adventures in 21st Century London. A thrilling, funny, fast-paced contemporary reimagining of the Arthur Conan Doyle classic.","mustWhy":"Fan favorite"},{"id":618,"name":"Better Call Saul","type":"Scripted","language":"English","genres":["Drama","Crime","Legal"],"status":"Ended","premiered":"2015-02-08","ended":"2022-08-15","runtime":60,"averageRuntime":64,"rating":{"average":8.6},"weight":99,"network":{"name":"AMC","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"21:00","days":["Monday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/501/1253515.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/501/1253515.jpg"},"summary":"Better Call Saul is the prequel to the award-winning series Breaking Bad, set six years before Saul Goodman became Walter White's lawyer. When we meet him, the man who will become Saul Goodman is known as Jimmy McGill, a small-time lawyer searching for his destiny, and, more immediately, hustling to make ends meet. Working alongside, and often against, Jimmy is \"fixer\" Mike Ehrmantraut, a beloved character introduced in Breaking Bad. The series will track Jimmy's transformation into Saul Goodman, the man who puts \"criminal\" in \"criminal lawyer.","mustWhy":"All-time great"},{"id":30770,"name":"Chernobyl","type":"Scripted","language":"English","genres":["Drama","History"],"status":"Ended","premiered":"2019-05-06","ended":"2019-06-03","runtime":0,"averageRuntime":70,"rating":{"average":8.9},"weight":99,"network":{"name":"HBO","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"21:00","days":["Monday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/193/482599.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/193/482599.jpg"},"summary":"Chernobyl dramatizes the true story of one of the worst man-made catastrophes in history and tells of the brave men and women who sacrificed to save Europe from unimaginable disaster. The miniseries focuses on the heartbreaking scope of the nuclear plant disaster that occurred in Ukraine in April 1986, revealing how and why it happened and telling the shocking, remarkable stories of the heroes who fought and fell.","mustWhy":"Mini-series masterpiece"},{"id":465,"name":"Band of Brothers","type":"Scripted","language":"English","genres":["Drama","Action","War"],"status":"Ended","premiered":"2001-09-09","ended":"2001-11-04","runtime":60,"averageRuntime":59,"rating":{"average":9},"weight":99,"network":{"name":"HBO","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"20:00","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/80/201679.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/80/201679.jpg"},"summary":"Drawn from interviews with survivors of Easy Company, as well as their journals and letters, Band of Brothers chronicles the experiences of these men from paratrooper training in Georgia through the end of the war. As an elite rifle company parachuting into Normandy early on D-Day morning, participants in the Battle of the Bulge, and witness to the horrors of war, the men of Easy knew extraordinary bravery and extraordinary fear - and became the stuff of legend. Based on Stephen E. Ambrose's acclaimed book of the same name.","mustWhy":"War masterpiece"},{"id":269,"name":"Peaky Blinders","type":"Scripted","language":"English","genres":["Drama","Crime","History"],"status":"Running","premiered":"2013-09-12","ended":"","runtime":0,"averageRuntime":61,"rating":{"average":8.5},"weight":99,"network":{"name":"BBC One","country":{"name":"United Kingdom"}},"webChannel":null,"schedule":{"time":"21:00","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/48/122213.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/48/122213.jpg"},"summary":"An epic gangster drama set in the lawless streets of 1920s Birmingham.","mustWhy":"Fan favorite"},{"id":17861,"name":"Dark","type":"Scripted","language":"German","genres":["Drama","Science-Fiction","Supernatural"],"status":"Ended","premiered":"2017-12-01","ended":"2020-06-27","runtime":0,"averageRuntime":56,"rating":{"average":8.2},"weight":100,"network":null,"webChannel":{"name":"Netflix","country":{"name":""}},"schedule":{"time":"","days":[]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/504/1262352.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/504/1262352.jpg"},"summary":"A family saga with a supernatural twist, Dark is set in a German town in present day where the disappearance of two young children exposes the double lives and fractured relationships among four families.","mustWhy":"Mind-bending sci-fi"},{"id":2993,"name":"Stranger Things","type":"Scripted","language":"English","genres":["Drama","Horror","Science-Fiction"],"status":"Ended","premiered":"2016-07-15","ended":"2025-12-31","runtime":0,"averageRuntime":65,"rating":{"average":8.4},"weight":100,"network":null,"webChannel":{"name":"Netflix","country":{"name":""}},"schedule":{"time":"","days":["Wednesday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/595/1489169.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/595/1489169.jpg"},"summary":"When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces and one strange little girl.","mustWhy":"Netflix hit"},{"id":27436,"name":"Money Heist","type":"Scripted","language":"Spanish","genres":["Action","Crime","Thriller"],"status":"Ended","premiered":"2017-05-02","ended":"2021-12-03","runtime":0,"averageRuntime":60,"rating":{"average":8},"weight":98,"network":null,"webChannel":{"name":"Netflix","country":{"name":""}},"schedule":{"time":"","days":[]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/376/940830.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/376/940830.jpg"},"summary":"A group of very peculiar robbers have assaulted the Factory of Moneda and Timbre to carry out the most perfect robbery in the history of Spain and taking home 2,400 million euros.","mustWhy":"Netflix hit"},{"id":46562,"name":"The Last of Us","type":"Scripted","language":"English","genres":["Drama","Action","Horror"],"status":"Running","premiered":"2023-01-15","ended":"","runtime":0,"averageRuntime":61,"rating":{"average":7.9},"weight":100,"network":{"name":"HBO","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"21:00","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/563/1409008.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/563/1409008.jpg"},"summary":"After a global pandemic destroys civilization, a hardened survivor takes charge of a 14-year-old girl who may be humanity's last hope.","mustWhy":"Modern hit"},{"id":15299,"name":"The Boys","type":"Scripted","language":"English","genres":["Action","Fantasy","Adult"],"status":"Ended","premiered":"2019-07-26","ended":"2026-05-20","runtime":0,"averageRuntime":63,"rating":{"average":8.3},"weight":100,"network":null,"webChannel":{"name":"Prime Video","country":{"name":""}},"schedule":{"time":"","days":["Wednesday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/619/1547768.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/619/1547768.jpg"},"summary":"In a world where superheroes embrace the darker side of their massive celebrity and fame, The Boys centres on a group of vigilantes known informally as \"The Boys,\" who set out to take down corrupt superheroes with no more than blue collar grit and a willingness to fight dirty.","mustWhy":"Superhero twist"},{"id":43687,"name":"Squid Game","type":"Scripted","language":"Korean","genres":["Drama","Thriller","Mystery"],"status":"Ended","premiered":"2021-09-17","ended":"2025-06-27","runtime":0,"averageRuntime":59,"rating":{"average":7.9},"weight":99,"network":null,"webChannel":{"name":"Netflix","country":{"name":""}},"schedule":{"time":"","days":[]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/576/1440521.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/576/1440521.jpg"},"summary":"Hundreds of cash-strapped players accept a strange invitation to compete in children's games. Inside, a tempting prize awaits — with deadly high stakes.","mustWhy":"Global phenomenon"},{"id":53647,"name":"Wednesday","type":"Scripted","language":"English","genres":["Comedy","Mystery","Supernatural"],"status":"Running","premiered":"2022-11-23","ended":"","runtime":0,"averageRuntime":54,"rating":{"average":7.9},"weight":100,"network":null,"webChannel":{"name":"Netflix","country":{"name":""}},"schedule":{"time":"","days":[]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/657/1643958.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/657/1643958.jpg"},"summary":"Smart, sarcastic and a little dead inside, Wednesday Addams investigates a murder spree while making new friends — and foes — at Nevermore Academy.","mustWhy":"Netflix hit"},{"id":38963,"name":"The Mandalorian","type":"Scripted","language":"English","genres":["Action","Adventure","Science-Fiction"],"status":"Ended","premiered":"2019-11-12","ended":"2023-04-19","runtime":0,"averageRuntime":40,"rating":{"average":8.5},"weight":99,"network":null,"webChannel":{"name":"Disney+","country":{"name":""}},"schedule":{"time":"","days":["Wednesday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/501/1253498.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/501/1253498.jpg"},"summary":"After the stories of Jango and Boba Fett, another warrior emerges in the Star Wars universe. The Mandalorian is set after the fall of the Empire and before the emergence of the First Order. We follow the travails of a lone gunfighter in the outer reaches of the galaxy far from the authority of the New Republic...","mustWhy":"Star Wars pick"},{"id":55138,"name":"Arcane: League of Legends","type":"Animation","language":"English","genres":["Action","Adventure","Fantasy"],"status":"Ended","premiered":"2021-11-06","ended":"2024-11-23","runtime":0,"averageRuntime":41,"rating":{"average":8.5},"weight":99,"network":null,"webChannel":{"name":"Netflix","country":{"name":""}},"schedule":{"time":"","days":["Saturday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/536/1340287.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/536/1340287.jpg"},"summary":"Set in utopian Piltover and the oppressed underground of Zaun, the story follows the origins of two iconic League champions — and the power that will tear them apart.","mustWhy":"Animation masterpiece"},{"id":44933,"name":"Severance","type":"Scripted","language":"English","genres":["Drama","Science-Fiction","Mystery"],"status":"Running","premiered":"2022-02-18","ended":"","runtime":0,"averageRuntime":49,"rating":{"average":7.7},"weight":100,"network":null,"webChannel":{"name":"Apple TV","country":{"name":""}},"schedule":{"time":"","days":["Friday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/548/1371406.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/548/1371406.jpg"},"summary":"Mark Scout leads a team at Lumon Industries, whose employees have undergone a severance procedure, which surgically divides their memories between their work and personal lives. This daring experiment in \"work-life balance\" is called into question as Mark finds himself at the center of an unraveling mystery that will force him to confront the true nature of his work… and of himself.","mustWhy":"Modern hit"},{"id":41428,"name":"The Queen's Gambit","type":"Scripted","language":"English","genres":["Drama"],"status":"Ended","premiered":"2020-10-23","ended":"2020-10-23","runtime":0,"averageRuntime":56,"rating":{"average":8.5},"weight":96,"network":null,"webChannel":{"name":"Netflix","country":{"name":""}},"schedule":{"time":"","days":[]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/510/1275203.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/510/1275203.jpg"},"summary":"Chronicling the life of an orphan chess prodigy, the story - set during the Cold War era - follows Beth Harmon from the age of eight to twenty-two, as she struggles with addiction in a quest to become the greatest chess player in the world.","mustWhy":"Mini-series hit"},{"id":305,"name":"Black Mirror","type":"Scripted","language":"English","genres":["Drama","Science-Fiction","Thriller"],"status":"Running","premiered":"2011-12-04","ended":"","runtime":0,"averageRuntime":62,"rating":{"average":8.4},"weight":100,"network":null,"webChannel":{"name":"Netflix","country":{"name":""}},"schedule":{"time":"","days":[]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/564/1411764.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/564/1411764.jpg"},"summary":"Over the last ten years, technology has transformed almost every aspect of our lives before we've had time to stop and question it. In every home; on every desk; in every palm - a plasma screen; a monitor; a smartphone--a black mirror of our 21st Century existence. Black Mirror is a contemporary British re-working of The Twilight Zone with stories that tap into the collective unease about our modern world.","mustWhy":"Sci-fi anthology"},{"id":37336,"name":"Shōgun","type":"Scripted","language":"English","genres":["Drama","Adventure","History"],"status":"Running","premiered":"2024-02-27","ended":"","runtime":0,"averageRuntime":59,"rating":{"average":8.5},"weight":100,"network":null,"webChannel":{"name":"Hulu","country":{"name":"United States"}},"schedule":{"time":"","days":["Tuesday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/506/1265637.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/506/1265637.jpg"},"summary":"Shōgun is set in Japan in the year 1600 at the dawn of a century-defining civil war. Lord Yoshii Toranaga is fighting for his life as his enemies on the Council of Regents unite against him, when a mysterious European ship is found marooned in a nearby fishing village.","mustWhy":"Prestige drama"},{"id":54198,"name":"The Bear","type":"Scripted","language":"English","genres":["Drama","Comedy","Food"],"status":"Ended","premiered":"2022-06-23","ended":"2026-06-25","runtime":0,"averageRuntime":35,"rating":{"average":7.4},"weight":99,"network":null,"webChannel":{"name":"Hulu","country":{"name":"United States"}},"schedule":{"time":"","days":[]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/629/1574642.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/629/1574642.jpg"},"summary":"Carmy, a young fine-dining chef, comes home to Chicago to run his family sandwich shop. As he fights to transform the shop and himself, he works alongside a rough-around-the-edges crew that ultimately reveal themselves as his chosen family.","mustWhy":"Modern hit"},{"id":44778,"name":"House of the Dragon","type":"Scripted","language":"English","genres":["Drama","Action","Fantasy"],"status":"Running","premiered":"2022-08-21","ended":"","runtime":0,"averageRuntime":66,"rating":{"average":7.6},"weight":100,"network":{"name":"HBO","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"21:00","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/627/1568449.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/627/1568449.jpg"},"summary":"Set 200 years before the events of Game of Thrones, House of the Dragon tells the history of House Targaryen as they fight through a civil war.","mustWhy":"Epic fantasy"},{"id":44458,"name":"Ted Lasso","type":"Scripted","language":"English","genres":["Drama","Comedy","Sports"],"status":"Running","premiered":"2020-08-14","ended":"","runtime":0,"averageRuntime":43,"rating":{"average":8.1},"weight":100,"network":null,"webChannel":{"name":"Apple TV","country":{"name":""}},"schedule":{"time":"","days":["Wednesday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/634/1585930.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/634/1585930.jpg"},"summary":"Ted Lasso centers on an idealistic — and clueless — all-American football coach hired to manage an English football club — despite having no soccer coaching experience at all.","mustWhy":"Feel-good favorite"},{"id":541,"name":"Prison Break","type":"Scripted","language":"English","genres":["Drama","Crime","Thriller"],"status":"Ended","premiered":"2005-08-29","ended":"2017-05-30","runtime":60,"averageRuntime":60,"rating":{"average":8.2},"weight":99,"network":{"name":"FOX","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"21:00","days":["Tuesday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/104/261034.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/104/261034.jpg"},"summary":"Lincoln Burrows is currently on death row and scheduled to die in a few months for an assassination his younger brother Michael is convinced he did not commit. With no other options and time winding down, Michael takes drastic measures to get himself incarcerated alongside his brother in Fox River State Penitentiary. Once he's inside, Michael - a structural engineer with the blueprints for the prison - begins to execute an elaborate plan to break Lincoln out and prove him innocent. When Michael arrives at Fox River State Penitentiary, he meets the prison denizens who will, unknowingly, help in his escape plans - his cellmate, the lovelorn Sucre; beautiful prison doctor Dr. Sara Tancredi, who happens to be the governor's daughter; former mob boss John Abruzzi; and Warden Henry Pope. Meanwhile, outside the prison walls, the brothers' childhood friend and Lincoln's lost love, attorney Veron","mustWhy":"Binge classic"},{"id":123,"name":"Lost","type":"Scripted","language":"English","genres":["Drama","Adventure","Supernatural"],"status":"Ended","premiered":"2004-09-22","ended":"2010-05-23","runtime":60,"averageRuntime":60,"rating":{"average":8.2},"weight":99,"network":{"name":"ABC","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"21:00","days":["Tuesday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/0/1389.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/0/1389.jpg"},"summary":"Out of the blackness, the first thing Jack senses is pain. Then burning sun. A Bamboo forest. Smoke. Screams. With a rush comes the horrible awareness that the plane he was on tore apart in mid-air and crashed on a Pacific island. From there it's a blur, as his doctor's instinct kicks in: people need his help.Stripped of everything, the 48 survivors scavenge what they can from the plane for their survival. Some panic. Some pin their hopes on rescue. A few find inner strength they never knew they had -- like Kate, who, with no medical training, suddenly finds herself suturing the doctor's wounds. Hurley - a man with a warm sense of humor despite the desperate situation - does his best to keep his cool as he helps those around him to survive. Charlie is a faded rock star who harbors a painful secret. Sayid is a Middle Eastern man who must wrestle with the racial profiling directed at him b","mustWhy":"Cult classic"},{"id":73,"name":"The Walking Dead","type":"Scripted","language":"English","genres":["Drama","Action","Horror"],"status":"Ended","premiered":"2010-10-31","ended":"2022-11-20","runtime":0,"averageRuntime":62,"rating":{"average":7.9},"weight":100,"network":null,"webChannel":{"name":"AMC+","country":{"name":"United States"}},"schedule":{"time":"","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/424/1061900.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/424/1061900.jpg"},"summary":"The Walking Dead tells the story of the months and years that follow after a zombie apocalypse. It follows a group of survivors, led by former police officer Rick Grimes, who travel in search of a safe and secure home. As the world overrun by the dead takes its toll on the survivors, their interpersonal conflicts present a greater danger to their continuing survival than the walkers that roam the country. Over time, the characters are changed by the constant exposure to death and some grow willing to do anything to survive.Based on the comic book series of the same name by Robert Kirkman, Tony Moore, and Charlie Adlard.","mustWhy":"Zombie classic"},{"id":172,"name":"Suits","type":"Scripted","language":"English","genres":["Drama","Legal"],"status":"Ended","premiered":"2011-06-23","ended":"2019-09-25","runtime":60,"averageRuntime":60,"rating":{"average":8.1},"weight":99,"network":{"name":"USA Network","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"21:00","days":["Wednesday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/393/983536.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/393/983536.jpg"},"summary":"Suits delves into the fast-paced, high-stakes world of a top Manhattan corporate law firm where hotshot associate Harvey Specter makes a risky move by hiring Mike Ross a brilliant but unmotivated college dropout, as his associate. As he becomes enmeshed in this unfamiliar world, Mike relies heavily on the firm's best paralegal Rachel Zane and Harvey's no-nonsense assistant Donna Paulsen to help him serve justice. With a photographic memory and the street smarts of a hustler, Mike proves to be a legal prodigy despite the absence of bonafide legal credentials.","mustWhy":"Binge favorite"},{"id":919,"name":"Attack on Titan","type":"Animation","language":"Japanese","genres":["Action","Anime","Fantasy","Horror"],"status":"Ended","premiered":"2013-04-07","ended":"2023-11-05","runtime":25,"averageRuntime":26,"rating":{"average":8.9},"weight":99,"network":{"name":"NHK","country":{"name":"Japan"}},"webChannel":null,"schedule":{"time":"00:10","days":["Saturday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/632/1582290.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/632/1582290.jpg"},"summary":"Known in Japan as Shingeki no Kyojin, many years ago, the last remnants of humanity were forced to retreat behind the towering walls of a fortified city to escape the massive, man-eating Titans that roamed the land outside their fortress. Only the heroic members of the Scouting Legion dared to stray beyond the safety of the walls – but even those brave warriors seldom returned alive. Those within the city clung to the illusion of a peaceful existence until the day that dream was shattered, and their slim chance at survival was reduced to one horrifying choice: kill – or be devoured!","mustWhy":"Anime essential"},{"id":40,"name":"Death Note","type":"Animation","language":"Japanese","genres":["Anime","Fantasy","Thriller"],"status":"Ended","premiered":"2006-10-03","ended":"2007-06-26","runtime":30,"averageRuntime":30,"rating":{"average":8.8},"weight":98,"network":{"name":"NTV","country":{"name":"Japan"}},"webChannel":null,"schedule":{"time":"13:00","days":["Tuesday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/499/1249019.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/499/1249019.jpg"},"summary":"Death Note is an anime series based around a manga of the same name whereby a human finds a death god's notebook. Any person's name written in this notebook will die. The main character who finds this noteboook is Light Yagami who faces off against an unfaced character named L who tries to challenge him.","mustWhy":"Anime essential"},{"id":2071,"name":"Fullmetal Alchemist: Brotherhood","type":"Animation","language":"Japanese","genres":["Action","Adventure","Anime","Fantasy"],"status":"Ended","premiered":"2009-04-05","ended":"2010-07-04","runtime":25,"averageRuntime":25,"rating":{"average":7.8},"weight":84,"network":{"name":"TBS","country":{"name":"Japan"}},"webChannel":null,"schedule":{"time":"17:00","days":["Thursday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/485/1214095.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/485/1214095.jpg"},"summary":"Fullmetal Alchemist: Brotherhood is set in a fictional world where alchemy – the transmutation of raw materials into objects – is science, and the way of life. The series follows the Elric brothers, Edward and Alphonse, on their perilous journey in search of the legendary \"Philosopher's Stone\". They set forth hoping that the magical artifact can restore their bodies after a failed attempt to revive their dead mother cost Edward his left leg and right arm, while Alphonse's entire body was taken away leaving his soul affixed to a suit of armor.Source: Anime News Network","mustWhy":"Anime essential"},{"id":1505,"name":"One Piece","type":"Animation","language":"Japanese","genres":["Action","Adventure","Anime","Fantasy"],"status":"Running","premiered":"1999-10-20","ended":"","runtime":25,"averageRuntime":26,"rating":{"average":8.7},"weight":99,"network":{"name":"Fuji TV","country":{"name":"Japan"}},"webChannel":null,"schedule":{"time":"23:15","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/504/1262497.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/504/1262497.jpg"},"summary":"One Piece animation is based on the successful comic by Eiichiro Oda. The comic has sold more than 260 million copies. The success doesn't stop; the One Piece animation series is in its top 5 TV ratings for kids programs in Japan for past few years and the series' most recent feature film title \"One Piece Film Z\" which was released on December 2012 has gathered 5.6 million viewers so far. The success goes beyond borders; receives high popularity on animation at terrestrial channel in Taiwan, no.1 rating on animation at a DTT channel in France, received high popularity among age 3-13 on a terrestrial channel in Germany in year 2010. The animation series has been broadcasted in many parts of the world: USA, UK, Australia, France, Spain, Portugal, Germany, Italy, Greece, Turkey, Israel, South Korea, Taiwan, China, Hong Kong, Philippine, Thailand, Singapore, Malaysia, Indonesia, Ecuador, Nic","mustWhy":"Anime essential"},{"id":41469,"name":"Demon Slayer","type":"Animation","language":"Japanese","genres":["Action","Anime","Fantasy","Horror"],"status":"Ended","premiered":"2019-04-06","ended":"2024-06-30","runtime":30,"averageRuntime":31,"rating":{"average":7.9},"weight":98,"network":{"name":"Fuji TV","country":{"name":"Japan"}},"webChannel":null,"schedule":{"time":"23:15","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/456/1140750.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/456/1140750.jpg"},"summary":"Since ancient times, rumors have abounded of man-eating demons lurking in the woods. Because of this, the local townsfolk never venture outside at night. Legend has it that a demon slayer also roams the night, hunting down these bloodthirsty demons. For young Tanjiro, these rumors will soon to become his harsh reality… Ever since the death of his father, Tanjiro has taken it upon himself to support his family. Although their lives may be hardened by tragedy, they've found happiness. But that ephemeral warmth is shattered one day when Tanjiro finds his family slaughtered and the lone survivor, his sister Nezuko, turned into a demon. To his surprise, however, Nezuko still shows signs of human emotion and thought… Thus begins Tanjiro's quest to fight demons and turn his sister human again.","mustWhy":"Anime favorite"},{"id":48450,"name":"Jujutsu Kaisen","type":"Animation","language":"Japanese","genres":["Action","Anime","Horror","Supernatural"],"status":"To Be Determined","premiered":"2020-10-02","ended":"","runtime":30,"averageRuntime":30,"rating":{"average":7.6},"weight":99,"network":{"name":"MBS","country":{"name":"Japan"}},"webChannel":null,"schedule":{"time":"23:56","days":["Thursday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/608/1521905.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/608/1521905.jpg"},"summary":"Although Yuji Itadori looks like your average teenager, his immense physical strength is something to behold! Every sports club wants him to join, but Itadori would rather hang out with the school outcasts in the Occult Research Club. One day, the club manages to get their hands on a sealed cursed object. Little do they know the terror they'll unleash when they break the seal…","mustWhy":"Anime favorite"},{"id":1536,"name":"Hunter x Hunter","type":"Animation","language":"Japanese","genres":["Action","Adventure","Anime","Fantasy"],"status":"Ended","premiered":"2011-10-02","ended":"2014-09-24","runtime":25,"averageRuntime":25,"rating":{"average":8.6},"weight":97,"network":{"name":"NTV","country":{"name":"Japan"}},"webChannel":null,"schedule":{"time":"01:30","days":["Wednesday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/223/559165.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/223/559165.jpg"},"summary":"Remake of the 1999 TV series of Hunter x Hunter based on the manga by Togashi Yoshihiro. A Hunter is one who travels the world doing all sorts of dangerous tasks. From capturing criminals to searching deep within uncharted lands for any lost treasures. Gon is a young boy whose father disappeared long ago, being a Hunter. He believes if he could also follow his father's path, he could one day reunite with him. After becoming 12, Gon leaves his home and takes on the task of entering the Hunter exam, notorious for its low success rate and high probability of death to become an official Hunter. He befriends the revenge-driven Kurapica, the doctor-to-be Leorio and the rebellious ex-assassin Killua in the exam, with their friendship prevailing throughout the many trials and threats they come upon taking on the dangerous career of a Hunter.","mustWhy":"Anime essential"},{"id":555,"name":"Avatar: The Last Airbender","type":"Animation","language":"English","genres":["Action","Adventure","Fantasy"],"status":"Ended","premiered":"2005-02-21","ended":"2026-07-25","runtime":30,"averageRuntime":30,"rating":{"average":8.8},"weight":98,"network":{"name":"Nickelodeon","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"11:00","days":["Saturday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/79/199224.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/79/199224.jpg"},"summary":"Water. Earth. Fire. Air. Only the Avatar was the master of all four elements. Only he could stop the ruthless Fire Nation from conquering the world. But when the world needed him most, he disappeared. Until now... On the South Pole, a lone Water Tribe village struggles to survive. It's here that a young Waterbender named Katara and her warrior brother Sokka rescue a strange boy named Aang from a cavernous iceberg. Not only is Aang an Airbender--a race of people no one has seen in a century--but they soon discover that Aang is also the long lost Avatar. Now it's up to Katara and Sokka to make sure Aang faces his destiny to save the tribe--and himself. Did we mention he's only 12?","mustWhy":"Animated classic"},{"id":216,"name":"Rick and Morty","type":"Animation","language":"English","genres":["Comedy","Adventure","Science-Fiction"],"status":"Running","premiered":"2013-12-02","ended":"","runtime":30,"averageRuntime":30,"rating":{"average":8.7},"weight":100,"network":{"name":"Adult Swim","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"23:00","days":["Sunday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/626/1566363.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/626/1566363.jpg"},"summary":"Rick is a mentally gifted, but sociopathic and alcoholic scientist and a grandfather to Morty; an awkward, impressionable, and somewhat spineless teenage boy. Rick moves into the family home of Morty, where he immediately becomes a bad influence.","mustWhy":"Cult favorite"},{"id":526,"name":"The Office","type":"Scripted","language":"English","genres":["Comedy"],"status":"Ended","premiered":"2005-03-24","ended":"2013-05-16","runtime":30,"averageRuntime":30,"rating":{"average":8.5},"weight":99,"network":{"name":"NBC","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"21:00","days":["Thursday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/481/1204342.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/481/1204342.jpg"},"summary":"Steve Carell stars in The Office, a fresh and funny mockumentary-style glimpse into the daily interactions of the eccentric workers at the Dunder Mifflin paper supply company. Based on the smash-hit British series of the same name and adapted for American Television by Greg Daniels, this fast-paced comedy parodies contemporary American water-cooler culture. Earnest but clueless regional manager Michael Scott believes himself to be an exceptional boss and mentor, but actually receives more eye-rolls than respect from his oddball staff.","mustWhy":"Comedy classic"},{"id":431,"name":"Friends","type":"Scripted","language":"English","genres":["Comedy","Romance"],"status":"Ended","premiered":"1994-09-22","ended":"2004-05-06","runtime":30,"averageRuntime":30,"rating":{"average":8.5},"weight":99,"network":{"name":"NBC","country":{"name":"United States"}},"webChannel":null,"schedule":{"time":"20:00","days":["Thursday"]},"image":{"medium":"https://static.tvmaze.com/uploads/images/medium_portrait/41/104565.jpg","original":"https://static.tvmaze.com/uploads/images/original_untouched/41/104565.jpg"},"summary":"Six young (20-something) people from New York City (Manhattan), on their own and struggling to survive in the real world, find the companionship, comfort and support they get from each other to be the perfect antidote to the pressures of life.This average group of buddies goes through massive mayhem, family trouble, past and future romances, fights, laughs, tears and surprises as they learn what it really means to be a friend.","mustWhy":"Comedy classic"}];
const svrMustGenres=SVR_MUST_GENRE_ORDER.filter(g=>SVR_MUST.some(s=>(s.genres||[]).includes(g)));
function svrTaste(){
 const raw={};
 let total=0,shows=0;
 items.forEach(it=>{
  let gs=String(it.genre||'').split(',').map(s=>s.trim()).filter(Boolean);
  if(!gs.length&&it.type==='Anime')gs=['Anime'];
  if(!gs.length)return;
  let w=1;
  if(it.favorite)w+=1.2;
  if(it.status==='watching')w+=1;
  else if(it.status==='completed')w+=.8;
  else if(it.status==='paused')w-=.25;
  w+=Math.min(.8,watched(it)/120);
  w=Math.max(.4,w);
  gs.forEach(g=>{raw[g]=(raw[g]||0)+w/gs.length;total+=w/gs.length});
  shows++;
 });
 const list=Object.entries(raw).sort((a,b)=>b[1]-a[1]).map(([name,w])=>({name,w,share:w/total}));
 return {list,shows};
}
function svrGet(url){
 const timeout=new Promise(resolve=>setTimeout(()=>resolve([]),15000));
 return Promise.race([fetch(url).then(r=>r.ok?r.json():[]).catch(()=>[]),timeout]);
}
function svrSkeleton(){
 $('#svrBody').innerHTML=`<div class="svx-skel-hero"></div><div class="svx-grid">${Array.from({length:6},()=>'<div class="svx-skel-card"></div>').join('')}</div>`;
}
async function svrLoad(force){
 if(svrLoading)return;
 if(svrPool&&!force){svrBuild();return}
 svrLoading=true;
 svrSkeleton();
 try{
  const pages=await Promise.all(SVR_PAGES.map(p=>svrGet('https://api.tvmaze.com/shows?page='+p)));
  const map=new Map();
  pages.forEach(list=>{
   if(!Array.isArray(list))return;
   list.forEach(s=>{
    if(s&&s.id&&s.name&&s.image?.medium&&s.rating?.average)map.set(s.id,s);
   });
  });
  const pool=[...map.values()];
  if(!pool.length){
   svrLoading=false;
   if(svrPool){toast('Refresh fail hua, purani picks dikh rahi hain');svrBuild();return}
   if(svrMode==='must'){svrBuild();return}
   $('#svrTaste').innerHTML='';
   $('#svrGenres').innerHTML='';
   $('#svrBody').innerHTML=`<div class="svx-empty"><b>Could not load recommendations</b><p>Check your internet connection and tap Retry.</p><button type="button" id="svrRetry">Retry</button></div>`;
   return;
  }
  svrPool=pool;
  svrLoading=false;
  svrBuild();
 }catch(e){
  svrLoading=false;
  if(svrMode==='must'){svrBuild();return}
  $('#svrBody').innerHTML=`<div class="svx-empty"><b>Could not load recommendations</b><p>Check your internet connection and tap Retry.</p><button type="button" id="svrRetry">Retry</button></div>`;
 }
}
function svrBuild(){
 const isMust=svrMode==='must';
 if(!svrPool&&!isMust)return;
 const taste=svrTaste(), hasTaste=taste.list.length>0;
 const shareMap={};
 taste.list.forEach(x=>shareMap[x.name]=x.share);
 const maxShare=taste.list[0]?.share||1;
 const chipGenres=isMust?svrMustGenres:(taste.list.length?taste.list.slice(0,8).map(x=>x.name):SVR_FALLBACK_GENRES);
 if(svrGenre!=='all'&&!chipGenres.includes(svrGenre))svrGenre='all';
 $('#svrGenres').innerHTML=`<button type="button" data-rgenre="all" class="${svrGenre==='all'?'active':''}">All genres</button>`+chipGenres.map(g=>`<button type="button" data-rgenre="${esc(g)}" class="${svrGenre===g?'active':''}">${esc(g)}</button>`).join('');
 $('#svrTaste').innerHTML=isMust
  ? `<span class="svr-spark" aria-hidden="true">🔥</span><div><b>Must Watch collection</b><small>${SVR_MUST.length} hand-picked shows that big YouTubers and fans recommend the most.</small></div>`
  : hasTaste
  ? `<span class="svr-spark" aria-hidden="true">✦</span><div><b>Your taste profile</b><small>${items.length} show${items.length===1?'':'s'} in library · ${taste.list.slice(0,3).map(x=>esc(x.name)+' '+Math.round(x.share*100)+'%').join(' · ')}</small></div>`
  : `<span class="svr-spark" aria-hidden="true">✦</span><div><b>Start your taste profile</b><small>Add shows to your library — picks will adapt to your genres and favorites.</small></div>`;

 const libNames=new Set(items.map(x=>String(x.name||'').trim().toLowerCase()));
 const seenNames=isMust?new Set():new Set(libNames);
 const inLib=name=>libNames.has(String(name||'').trim().toLowerCase());
 const yearOf=s=>String(s.premiered||'').slice(0,4);
 let hiddenMaxW=85,hiddenMinR=7.2;
 if(svrMode==='hidden'&&svrPool){
  const count=svrPool.filter(s=>!inLib(s.name)&&(Number(s.rating?.average)||0)>=hiddenMinR&&(Number(s.weight)||0)<=hiddenMaxW).length;
  if(count<8){hiddenMinR=7.0;hiddenMaxW=93;}
 }
 const rows=[];
 const source=isMust?SVR_MUST:svrPool;

 source.forEach((show,sourceIdx)=>{
  const rating=Number(show.rating?.average)||0;
  const genres=show.genres||[];
  if(svrGenre!=='all'&&!genres.includes(svrGenre))return;
  const key=String(show.name||'').trim().toLowerCase();
  if(seenNames.has(key))return;
  if(isMust){
   seenNames.add(key);
   rows.push({show,rating,weight:Number(show.weight)||0,year:Number(yearOf(show))||0,tag:'★ '+rating.toFixed(1),reason:'Must-watch · '+(show.mustWhy||'Fan favorite'),sortKey:SVR_MUST.length-sourceIdx,genres});
   return;
  }
  if(inLib(show.name))return;
  if(rating<5.5)return;
  const weight=Math.max(0,Math.min(100,Number(show.weight)||0));
  const year=Number(yearOf(show))||0;
  const matched=genres.filter(g=>shareMap[g]).sort((a,b)=>shareMap[b]-shareMap[a]);
  const gSum=matched.reduce((n,g)=>n+shareMap[g],0);
  const gNorm=Math.min(1,gSum/(maxShare*1.65));
  const rNorm=Math.min(1,rating/10);
  let sortKey=0,tag='',reason='';
  if(svrMode==='top'){
   sortKey=rating*100+weight;
   tag='★ '+rating.toFixed(1);
   reason=genres.length?'Top rated in '+genres.slice(0,2).join(' & '):'Top rated pick';
  }else if(svrMode==='hidden'){
   if(rating<hiddenMinR||weight>hiddenMaxW)return;
   sortKey=rating*10-weight*.06;
   tag='★ '+rating.toFixed(1);
   reason='High rated · under the radar';
  }else{
   const animeBonus=hasTaste&&(show.type==='Animation'||genres.includes('Anime'))&&taste.list.some(x=>x.name==='Anime')?.06:0;
   const recScore=hasTaste?Math.min(1,.60*gNorm+.28*rNorm+.07*(weight/100)+.05*Math.min(1,year/2020)+animeBonus):rNorm;
   sortKey=recScore;
   if(hasTaste){
    tag=Math.round(35+recScore*63)+'%';
    reason=matched.length?'Because you like '+matched.slice(0,2).join(' & '):'Top pick · ★ '+rating.toFixed(1);
   }else{
    tag='★ '+rating.toFixed(1);
    reason='Popular pick to get started';
   }
  }
  seenNames.add(key);
  rows.push({show,rating,weight,year,tag,reason,sortKey,genres});
 });
 rows.sort((a,b)=>b.sortKey-a.sortKey||b.rating-a.rating);
 svrList=rows.slice(0,isMust?40:30);
 const body=$('#svrBody');
 if(!svrList.length){
  body.innerHTML=`<div class="svx-empty"><b>No picks found</b><p>${svrGenre!=='all'?'Try another genre or switch mode.':'Try another mode or refresh.'}</p><button type="button" id="svrRetry">Refresh</button></div>`;
  return;
 }
 const f=svrList[0];
 const fBg=f.show.image?.original||f.show.image?.medium||'';
 const fSum=svStripHtml(f.show.summary).slice(0,110);
 const fLib=inLib(f.show.name);
 const fMeta=[];
 if(!f.tag.includes('★'))fMeta.push('★ '+f.rating.toFixed(1));
 if(f.year)fMeta.push(String(f.year));
 if(f.genres.length)fMeta.push(f.genres.slice(0,2).join(', '));
 let html=`<article class="svx-spot svr-hero svr-open" data-rec-open="0">
  ${fBg?`<img src="${esc(fBg)}" alt="" onerror="this.remove()">`:''}
  <div class="svx-spot-shade"></div>
  <div class="svx-spot-body">
   <div class="svx-spot-meta">
    <span class="svx-rate">${esc(f.tag)}</span>
    ${fMeta.length?`<span>${esc(fMeta.join(' · '))}</span>`:''}
   </div>
   <h3>${esc(f.show.name)}</h3>
   <p><b class="svr-reason">${esc(f.reason)}</b>${fSum?' — '+esc(fSum)+'…':''}</p>
   <button type="button" class="svx-add-btn${fLib?' added':''}" data-rec-idx="0" ${fLib?'disabled':''}>${fLib?'✓ In Library':'＋ Add to Watchlist'}</button>
  </div>
 </article>`;
 const rest=svrList.slice(1);
 if(rest.length){
  html+=`<div class="svx-sec"><b>${isMust?'Must Watch picks':'More picks'}</b><small>${rest.length} shows</small></div><div class="svx-grid">`+rest.map((row,i)=>{
   const s=row.show,isLib=inLib(s.name),poster=s.image?.medium||s.image?.original||'';
   return `<article class="svx-card svr-open" data-rec-open="${i+1}">
    <div class="svx-poster">
     ${poster?`<img src="${esc(poster)}" alt="" loading="lazy" onerror="this.remove()">`:''}
     <span>${esc((s.name||'S')[0].toUpperCase())}</span>
     <em class="svx-badge">${esc(row.tag)}</em>
    </div>
    <div class="svx-body">
     <b>${esc(s.name)}</b>
     <small>${esc(row.reason)}</small>
     <button type="button" class="svx-add-btn sm${isLib?' added':''}" data-rec-idx="${i+1}" ${isLib?'disabled':''}>${isLib?'✓ Added':'＋ Add'}</button>
    </div>
   </article>`;
  }).join('')+`</div>`;
 }
 body.innerHTML=html;
}
function svrShowDetail(show,row){
 if(!show)return;
 const poster=show.image?.original||show.image?.medium||'';
 const genres=show.genres||[];
 const net=show.network?.name||show.webChannel?.name||'';
 const country=show.network?.country?.name||show.webChannel?.country?.name||'';
 const rating=Number(show.rating?.average)||0;
 const seasonStr=(show.premiered?String(show.premiered).slice(0,4):'')+(show.ended?' – '+String(show.ended).slice(0,4):(show.status==='Running'?' – present':''));
 const runtime=Number(show.averageRuntime||show.runtime)||0;
 const schedDays=show.schedule?.days||[];
 const sched=[schedDays.join(', '),show.schedule?.time].filter(Boolean).join(' · ');
 const summary=svStripHtml(show.summary)||'No summary available.';
 const isLib=svInLibrary(show.name);
 const facts=[
  ['Rating',rating?'★ '+rating.toFixed(1)+' / 10':'Not rated'],
  ['Status',show.status||'Unknown'],
  ['Premiere',seasonStr||'Unknown'],
  ['Runtime',runtime?runtime+' min':'Unknown'],
  ['Network',net||'Unknown'],
  ['Country',country||'Unknown'],
  ['Language',show.language||'Unknown'],
  ['Schedule',sched||'Unknown']
 ];
 $('#svDetailContent').innerHTML=`
  <div class="sv-detailhead"><button id="svrDBack">‹ Back</button><span class="svr-detail-tag">${esc(row?.tag||(rating?'★ '+rating.toFixed(1):''))}</span></div>
  <div class="sv-detailhero">
   ${poster?`<img src="${esc(poster)}" alt="" onerror="this.remove()">`:''}
   <div>
    <small>${esc(show.type||'Show')}${show.premiered?' · '+esc(String(show.premiered).slice(0,4)):''}</small>
    <h2>${esc(show.name)}</h2>
    <p>${esc(genres.join(', ')||'No genres')}</p>
    ${rating?`<b>★ ${rating.toFixed(1)}/10</b>`:''}
   </div>
  </div>
  ${row?.reason?`<p class="svr-detail-reason">✦ ${esc(row.reason)}</p>`:''}
  <div class="svr-dchips">${genres.map(g=>`<span>${esc(g)}</span>`).join('')}</div>
  <div class="svr-dmeta">${facts.map(([k,v])=>`<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>
  <h3 class="svr-dsumhead">Storyline</h3>
  <p class="svr-dsummary">${esc(summary)}</p>
  <div class="svr-eps" id="svrEps"></div>
  <button type="button" class="svx-add-btn svr-detail-add${isLib?' added':''}" id="svrDAdd" ${isLib?'disabled':''}>${isLib?'✓ In Library':'＋ Add to Watchlist'}</button>`;
 detailBox.hidden=false;
 $('#svDetail .sv-detailbox')?.scrollTo?.(0,0);
 $('#svrDBack').onclick=()=>{detailBox.hidden=true};
 $('#svrDAdd').onclick=()=>svQuickAddShow(show,$('#svrDAdd'));
 svrLoadEpisodes(show);
}
let svrEpsReq=0;
async function svrLoadEpisodes(show){
 const box=$('#svrEps');
 if(!box)return;
 const req=++svrEpsReq;
 box.innerHTML=`<div class="svr-eps-title"><h3>Seasons &amp; Episodes</h3></div><div class="svr-eplist">${Array.from({length:3},()=>'<div class="svx-skel-row" style="height:52px"></div>').join('')}</div>`;
 try{
  const r=await fetch('https://api.tvmaze.com/shows/'+show.id+'/episodes');
  if(!r.ok)throw new Error('HTTP '+r.status);
  const eps=await r.json();
  if(req!==svrEpsReq)return;
  const map=new Map();
  (Array.isArray(eps)?eps:[]).forEach(ep=>{
   const sn=Number(ep.season)||0;
   if(!map.has(sn))map.set(sn,[]);
   map.get(sn).push(ep);
  });
  const seasons=[...map.entries()].map(([number,list])=>({number,list:list.sort((a,b)=>(Number(a.number)||0)-(Number(b.number)||0))}))
   .sort((a,b)=>{if(a.number===0)return 1;if(b.number===0)return -1;return a.number-b.number});
  if(!seasons.length){
   box.innerHTML=`<div class="svr-eps-title"><h3>Seasons &amp; Episodes</h3></div><div class="svr-eps-msg">No episodes listed yet.</div>`;
   return;
  }
  const totalEps=seasons.reduce((n,s)=>n+s.list.length,0);
  const label=s=>s.number===0?'Specials':'Season '+s.number;
  const drawList=idx=>{
   const s=seasons[idx]||seasons[0];
   const list=$('#svrEpList');
   if(!list)return;
   list.innerHTML=s.list.map(ep=>{
    const dt=ep.airdate?new Date(ep.airdate+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'TBA';
    const meta=[dt,ep.runtime?ep.runtime+' min':''].filter(Boolean).join(' · ');
    return `<div class="svr-ep">
     <span class="svr-epnum">E${ep.number||'?'}</span>
     <div><b>${esc(ep.name||'TBA')}</b><small>${esc(meta)}</small></div>
    </div>`;
   }).join('')||'<div class="svr-eps-msg">No episodes in this season.</div>';
  };
  box.innerHTML=`
   <div class="svr-eps-title"><h3>Seasons &amp; Episodes</h3><small>${seasons.length} season${seasons.length===1?'':'s'} · ${totalEps} episodes</small></div>
   <div class="svr-seasonbar">${seasons.map((s,i)=>`<button type="button" data-rseason="${i}" class="${i===0?'active':''}">${esc(label(s))} <small>(${s.list.length})</small></button>`).join('')}</div>
   <div class="svr-eplist" id="svrEpList"></div>`;
  const bar=box.querySelector('.svr-seasonbar');
  bar.onclick=e=>{
   const btn=e.target.closest('[data-rseason]');
   if(!btn)return;
   bar.querySelectorAll('[data-rseason]').forEach(x=>x.classList.toggle('active',x===btn));
   drawList(Number(btn.dataset.rseason));
  };
  drawList(0);
 }catch(e){
  if(req!==svrEpsReq)return;
  box.innerHTML=`<div class="svr-eps-title"><h3>Seasons &amp; Episodes</h3></div><div class="svr-eps-msg">Could not load seasons &amp; episodes.<br><button type="button" id="svrEpsRetry">Retry</button></div>`;
  box.querySelector('#svrEpsRetry').onclick=()=>svrLoadEpisodes(show);
 }
}
function svRecommendOpen(){
 $('#svrMode').querySelectorAll('[data-rmode]').forEach(b=>b.classList.toggle('active',b.dataset.rmode===svrMode));
 if(svrMode==='must')svrBuild();
 else if(svrPool)svrBuild();
 else svrLoad(false);
}
$('#svrMode').addEventListener('click',e=>{
 const b=e.target.closest('[data-rmode]');
 if(!b||b.dataset.rmode===svrMode)return;
 svrMode=b.dataset.rmode;
 $('#svrMode').querySelectorAll('[data-rmode]').forEach(x=>x.classList.toggle('active',x===b));
 if(svrMode==='must')svrBuild();
 else if(svrPool)svrBuild();
 else svrLoad(false);
});
$('#svrGenres').addEventListener('click',e=>{
 const b=e.target.closest('[data-rgenre]');
 if(!b)return;
 svrGenre=b.dataset.rgenre;
 if(svrPool||svrMode==='must')svrBuild();
});
$('#svrRefresh').addEventListener('click',()=>{
 if(svrMode==='must')svrBuild();
 else svrLoad(true);
});
svRec.addEventListener('click',e=>{
 const b=e.target.closest('[data-rec-idx]');
 if(b){
  const row=svrList[Number(b.dataset.recIdx)];
  if(row?.show)svQuickAddShow(row.show,b);
  return;
 }
 const open=e.target.closest('[data-rec-open]');
 if(open){
  const row=svrList[Number(open.dataset.recOpen)];
  if(row?.show)svrShowDetail(row.show,row);
  return;
 }
 if(e.target.closest('#svrRetry'))svrLoad(true);
});

/* ==========================================================================
   SV_LISTS — Custom Collections & Tier List (S / A / B / C / D)
   With 1080×1920 Poster-Wall Share Card export (Obsidian / Cinema / Pearl)
   ========================================================================== */
const SV_LISTS_KEY='series_vault_lists_v1';
const SV_TIERS=[
 {key:'S',label:'Masterpiece',c1:'#FF453A',c2:'#FF9F0A',glow:'rgba(255,95,58,.42)',text:'#FFFFFF'},
 {key:'A',label:'Amazing',c1:'#FF9F0A',c2:'#FFD60A',glow:'rgba(255,180,10,.38)',text:'#1C1400'},
 {key:'B',label:'Great',c1:'#30D158',c2:'#64D2FF',glow:'rgba(48,209,88,.34)',text:'#032114'},
 {key:'C',label:'Good',c1:'#0A84FF',c2:'#BF5AF2',glow:'rgba(10,132,255,.36)',text:'#FFFFFF'},
 {key:'D',label:'Meh',c1:'#8E8E93',c2:'#52525B',glow:'rgba(142,142,147,.28)',text:'#FFFFFF'}
];
const SV_TIER_MAP=Object.fromEntries(SV_TIERS.map(t=>[t.key,t]));
const SV_COL_EMOJIS=['🔥','👑','🎬','🧠','💀','❤️','⚡','🌙','🏆','✨','🎭','📺'];
const SV_COL_COLORS=[
 {id:'blue',hex:'#0A84FF',hex2:'#5AC8FA'},
 {id:'gold',hex:'#E8A935',hex2:'#FFD60A'},
 {id:'purple',hex:'#BF5AF2',hex2:'#FF375F'},
 {id:'green',hex:'#30D158',hex2:'#64D2FF'},
 {id:'rose',hex:'#FF375F',hex2:'#FF9F0A'},
 {id:'teal',hex:'#32ADE6',hex2:'#5856D6'}
];
const SV_COL_COLOR_MAP=Object.fromEntries(SV_COL_COLORS.map(c=>[c.id,c]));
const SV_COL_PRESETS=[
 {name:'Best Thrillers',desc:'Edge-of-your-seat tension & plot twists',emoji:'🧠',color:'rose'},
 {name:'Rewatch List',desc:'Timeless shows worth watching again',emoji:'👑',color:'gold'},
 {name:'Peak Anime',desc:'Unforgettable arcs & animation',emoji:'⚡',color:'purple'},
 {name:'Late Night Picks',desc:'Dark, moody & bingeable after midnight',emoji:'🌙',color:'blue'}
];

var svListsReady=false;
function svEmptyLists(){
 return {tiers:{S:[],A:[],B:[],C:[],D:[]},collections:[]};
}
let svListsData=svEmptyLists();
function svLoadLists(){
 try{
  const raw=JSON.parse(localStorage.getItem(SV_LISTS_KEY)||'null');
  if(!raw||typeof raw!=='object')return svEmptyLists();
  const tiers={S:[],A:[],B:[],C:[],D:[]};
  const srcT=raw.tiers&&typeof raw.tiers==='object'?raw.tiers:{};
  SV_TIERS.forEach(t=>{
   tiers[t.key]=Array.isArray(srcT[t.key])?[...new Set(srcT[t.key].filter(Boolean).map(String))]:[];
  });
  const cols=Array.isArray(raw.collections)?raw.collections.filter(c=>c&&c.id&&c.name).map(c=>({
   id:String(c.id),
   name:String(c.name).slice(0,36),
   desc:String(c.desc||'').slice(0,110),
   emoji:SV_COL_EMOJIS.includes(c.emoji)?c.emoji:'🎬',
   color:SV_COL_COLOR_MAP[c.color]?c.color:'blue',
   showIds:Array.isArray(c.showIds)?[...new Set(c.showIds.filter(Boolean).map(String))]:[],
   created:Number(c.created)||Date.now(),
   updated:Number(c.updated)||Date.now()
  })):[];
  return {tiers,collections:cols};
 }catch(_){return svEmptyLists()}
}
svListsData=svLoadLists();
svListsReady=true;

let svListsTab='tiers';
let svActiveColId=null;
let svUnrankedOpen=true;
let svlTheme='obsidian';
let svlShareSeq=0;
let svlShareState=null;
let svlEditingColId=null;
let svlPickTarget=null;
let svlPickSearch='';
let svlRankShowId=null;
let svlFormEmoji='🔥';
let svlFormColor='blue';

function svCleanLists(){
 const valid=new Set(items.map(x=>x.id));
 const seen=new Set();
 SV_TIERS.forEach(t=>{
  const next=[];
  (svListsData.tiers[t.key]||[]).forEach(sid=>{
   if(valid.has(sid)&&!seen.has(sid)){seen.add(sid);next.push(sid)}
  });
  svListsData.tiers[t.key]=next;
 });
 svListsData.collections.forEach(c=>{
  c.showIds=(c.showIds||[]).filter(sid=>valid.has(sid));
 });
}
function svSaveLists(){
 svCleanLists();
 try{localStorage.setItem(SV_LISTS_KEY,JSON.stringify(svListsData))}catch(_){}
 svUpdateListRibbon();
}
function svGetShowTier(sid){
 for(const t of SV_TIERS){
  if((svListsData.tiers[t.key]||[]).includes(sid))return t.key;
 }
 return null;
}
function svSetShowTier(sid,tierKey,toggleOff=false){
 const current=svGetShowTier(sid);
 SV_TIERS.forEach(t=>{
  svListsData.tiers[t.key]=(svListsData.tiers[t.key]||[]).filter(x=>x!==sid);
 });
 if(tierKey&&SV_TIER_MAP[tierKey]&&!(toggleOff&&current===tierKey)){
  svListsData.tiers[tierKey].push(sid);
 }
 svSaveLists();
}
function svMoveInTier(sid,dir){
 const tk=svGetShowTier(sid);
 if(!tk)return;
 const arr=svListsData.tiers[tk];
 const i=arr.indexOf(sid);
 const j=i+dir;
 if(i<0||j<0||j>=arr.length)return;
 [arr[i],arr[j]]=[arr[j],arr[i]];
 svSaveLists();
}
function svMoveInCollection(colId,sid,dir){
 const col=svListsData.collections.find(c=>c.id===colId);
 if(!col)return;
 const i=col.showIds.indexOf(sid);
 const j=i+dir;
 if(i<0||j<0||j>=col.showIds.length)return;
 [col.showIds[i],col.showIds[j]]=[col.showIds[j],col.showIds[i]];
 col.updated=Date.now();
 svSaveLists();
}
function svToggleShowInCol(colId,sid){
 const col=svListsData.collections.find(c=>c.id===colId);
 if(!col)return false;
 const idx=col.showIds.indexOf(sid);
 let added=false;
 if(idx>=0)col.showIds.splice(idx,1);
 else{col.showIds.push(sid);added=true}
 col.updated=Date.now();
 svSaveLists();
 return added;
}
function svTotalRanked(){
 const valid=new Set(items.map(x=>x.id));
 return SV_TIERS.reduce((n,t)=>n+(svListsData.tiers[t.key]||[]).filter(id=>valid.has(id)).length,0);
}
function svUpdateListRibbon(){
 if(!svListsReady)return;
 const tm=$('#svTierMeta'),cm=$('#svColMeta');
 if(tm){
  const r=svTotalRanked();
  tm.textContent=r?r+' ranked title'+(r===1?'':'s'):'Rank S · A · B · C';
 }
 if(cm){
  const c=svListsData.collections.length;
  cm.textContent=c?c+' collection'+(c===1?'':'s'):'Curated lists';
 }
}

function svDetailListHtml(sid){
 if(!svListsReady)return '';
 const curTier=svGetShowTier(sid);
 const memberCols=svListsData.collections.filter(c=>c.showIds.includes(sid));
 return `<div class="svl-detail-card">
  <div class="svl-dc-row">
   <span class="svl-dc-label">Tier Rank</span>
   <div class="svl-dc-tiers">${SV_TIERS.map(t=>`<button type="button" class="svl-tbtn${curTier===t.key?' is-on':''}" data-dtier="${t.key}" style="--tc1:${t.c1};--tc2:${t.c2};--tg:${t.glow};--tt:${t.text}" aria-label="Tier ${t.key}">${t.key}</button>`).join('')}</div>
  </div>
  <div class="svl-dc-row svl-dc-cols">
   <span class="svl-dc-label">Lists</span>
   <div class="svl-dc-chips">
    ${memberCols.map(c=>`<span class="svl-dc-chip" style="--cc:${(SV_COL_COLOR_MAP[c.color]||SV_COL_COLORS[0]).hex}">${esc(c.emoji)} ${esc(c.name)}</span>`).join('')}
    <button type="button" class="svl-dc-add" id="svDetailAddCol">${memberCols.length?'Manage':'+ Add to List'}</button>
   </div>
  </div>
 </div>`;
}
function svBindDetailList(x,redraw){
 $('#svDetailContent')?.querySelectorAll('[data-dtier]').forEach(btn=>{
  btn.onclick=()=>{
   svSetShowTier(x.id,btn.dataset.dtier,true);
   redraw();
  };
 });
 $('#svDetailAddCol')?.addEventListener('click',()=>svOpenAssignColSheet(x.id,redraw));
}

// Build main #svLists section
const svListsSection=document.createElement('section');
svListsSection.id='svLists';
svListsSection.innerHTML=`
 <header class="svl-top">
  <button type="button" class="svl-icon-btn" id="svlBack" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg></button>
  <div class="svl-top-title"><small id="svlEyebrow">CURATED RANKINGS</small><h2 id="svlTitle">Tier List</h2></div>
  <div class="svl-top-actions">
   <button type="button" class="sv-theme-btn" id="svlThemeToggle" aria-label="Toggle theme"></button>
   <button type="button" class="svl-icon-btn svl-share-btn" id="svlShare" aria-label="Share poster" title="Share poster"><svg viewBox="0 0 24 24"><path d="M12 15V3m-4 4 4-4 4 4"/><path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/></svg></button>
  </div>
 </header>
 <div class="svl-seg-wrap" id="svlSegWrap">
  <div class="svl-seg" id="svlSeg" role="tablist">
   <button type="button" data-ltab="tiers" class="active" role="tab">🏆 Tier List</button>
   <button type="button" data-ltab="collections" role="tab">🗂 Collections</button>
  </div>
 </div>
 <div id="svlBody" class="svl-body"></div>
`;
modal.querySelector('.sv-app').appendChild(svListsSection);

// Sheets: Collection Editor, Show Picker, Quick Rank Sheet, Share Poster Sheet
const svlColEditor=document.createElement('div');
svlColEditor.id='svlColEditor';
svlColEditor.className='svl-sheet-bg';
svlColEditor.hidden=true;
svlColEditor.innerHTML=`
 <div class="svl-sheet" role="dialog" aria-modal="true" aria-labelledby="svlColFormTitle">
  <div class="sv-grabber" aria-hidden="true"></div>
  <div class="svl-sheet-head"><b id="svlColFormTitle">New Collection</b><button type="button" id="svlColClose" aria-label="Close">✕</button></div>
  <label class="svl-lbl">Collection name</label>
  <input id="svlColName" class="svl-input" maxlength="36" placeholder="e.g. Best Thrillers, Rewatch List">
  <label class="svl-lbl">Short vibe / note (optional)</label>
  <input id="svlColDesc" class="svl-input" maxlength="110" placeholder="What makes these shows special?">
  <label class="svl-lbl">Icon</label>
  <div class="svl-emoji-grid" id="svlEmojiGrid">${SV_COL_EMOJIS.map(em=>`<button type="button" data-emoji="${em}">${em}</button>`).join('')}</div>
  <label class="svl-lbl">Accent theme</label>
  <div class="svl-color-row" id="svlColorRow">${SV_COL_COLORS.map(c=>`<button type="button" data-color="${c.id}" style="--c1:${c.hex};--c2:${c.hex2}" aria-label="${c.id}"></button>`).join('')}</div>
  <button type="button" class="svl-primary-btn" id="svlColSave">Create Collection</button>
 </div>`;
modal.appendChild(svlColEditor);

const svlPicker=document.createElement('div');
svlPicker.id='svlPicker';
svlPicker.className='svl-sheet-bg';
svlPicker.hidden=true;
svlPicker.innerHTML=`
 <div class="svl-sheet svl-picker-sheet" role="dialog" aria-modal="true" aria-labelledby="svlPickerTitle">
  <div class="sv-grabber" aria-hidden="true"></div>
  <div class="svl-sheet-head"><b id="svlPickerTitle">Add Shows</b><button type="button" id="svlPickerClose" aria-label="Close">✕</button></div>
  <div class="svl-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="svlPickerSearch" placeholder="Search your library..."></div>
  <div class="svl-picker-list" id="svlPickerList"></div>
  <button type="button" class="svl-primary-btn" id="svlPickerDone">Done</button>
 </div>`;
modal.appendChild(svlPicker);

const svlRankSheet=document.createElement('div');
svlRankSheet.id='svlRankSheet';
svlRankSheet.className='svl-sheet-bg';
svlRankSheet.hidden=true;
svlRankSheet.innerHTML=`
 <div class="svl-sheet" role="dialog" aria-modal="true" aria-label="Manage show rank">
  <div class="sv-grabber" aria-hidden="true"></div>
  <div id="svlRankBody"></div>
 </div>`;
modal.appendChild(svlRankSheet);

const svlShareSheet=document.createElement('div');
svlShareSheet.id='svlShareSheet';
svlShareSheet.className='svl-share-bg';
svlShareSheet.hidden=true;
svlShareSheet.innerHTML=`
 <div class="svl-share-sheet" role="dialog" aria-modal="true" aria-labelledby="svlShareTitle">
  <div class="sv-grabber" aria-hidden="true"></div>
  <div class="svl-share-head">
   <div><small id="svlShareEyebrow">SERIES VAULT POSTER</small><h3 id="svlShareTitle">Share Tier List</h3></div>
   <button type="button" id="svlShareClose" aria-label="Close">✕</button>
  </div>
  <div class="svl-share-frame"><img id="svlShareImg" alt="Shareable poster preview"></div>
  <div class="svl-share-themes" id="svlShareThemes">
   <button type="button" data-ltheme="obsidian" class="active"><i style="background:linear-gradient(135deg,#1A1712,#E8C57B)"></i>Obsidian</button>
   <button type="button" data-ltheme="cinema"><i style="background:linear-gradient(135deg,#071326,#38BDF8)"></i>Cinema</button>
   <button type="button" data-ltheme="pearl"><i style="background:linear-gradient(135deg,#FFFFFF,#9A7026)"></i>Pearl</button>
  </div>
  <div class="svl-share-meta" id="svlShareMeta"></div>
  <div class="svl-share-actions">
   <button type="button" id="svlShareSave" class="svl-sh-dl">Save image</button>
   <button type="button" id="svlShareSend" class="svl-sh-send">Share image</button>
  </div>
 </div>`;
modal.appendChild(svlShareSheet);

function svlPosterTileHtml(x,extra=''){
 const hue=svHueFromStr(x.name||'S');
 return `<div class="svl-p-art" style="background:linear-gradient(145deg,hsl(${hue} 42% 30%),hsl(${(hue+48)%360} 38% 14%))">
  ${x.poster?`<img src="${esc(x.poster)}" alt="" loading="lazy" onerror="this.remove()">`:''}
  <span class="svl-p-mono">${esc((x.name||'S')[0].toUpperCase())}</span>
  ${extra}
 </div>`;
}

function svListsRender(){
 svCleanLists();
 const inColDetail=svListsTab==='collections'&&svActiveColId;
 const col=inColDetail?svListsData.collections.find(c=>c.id===svActiveColId):null;
 if(inColDetail&&!col){svActiveColId=null}

 $('#svlSegWrap').hidden=!!col;
 $('#svlSeg').querySelectorAll('[data-ltab]').forEach(b=>b.classList.toggle('active',b.dataset.ltab===svListsTab));
 if(col){
  $('#svlEyebrow').textContent='COLLECTION';
  $('#svlTitle').textContent=col.name;
 }else if(svListsTab==='tiers'){
  $('#svlEyebrow').textContent='CURATED RANKINGS';
  $('#svlTitle').textContent='Tier List';
 }else{
  $('#svlEyebrow').textContent='PERSONAL SHELVES';
  $('#svlTitle').textContent='Collections';
 }

 const body=$('#svlBody');
 if(col){body.innerHTML=svlRenderColDetail(col);svlBindColDetail(col);return}
 if(svListsTab==='tiers'){body.innerHTML=svlRenderTiers();svlBindTiers();return}
 body.innerHTML=svlRenderCollections();svlBindCollections();
}

function svlRenderTiers(){
 const byId=new Map(items.map(x=>[x.id,x]));
 const rankedIds=new Set();
 SV_TIERS.forEach(t=>(svListsData.tiers[t.key]||[]).forEach(sid=>{if(byId.has(sid))rankedIds.add(sid)}));
 const unranked=items.filter(x=>!rankedIds.has(x.id));
 const sCount=(svListsData.tiers.S||[]).filter(id=>byId.has(id)).length;

 if(!items.length){
  return `<div class="svl-empty"><span>🏆</span><b>Your Tier List awaits</b><p>Add some TV shows or anime to your library first, then rank your favorites S to D.</p><button type="button" id="svlGoAdd">Add your first show</button></div>`;
 }

 return `
  <div class="svl-summary-bar">
   <div><b>${rankedIds.size}</b><small>Ranked</small></div>
   <div><b class="is-gold">${sCount}</b><small>S-Tier</small></div>
   <div><b>${unranked.length}</b><small>Unranked</small></div>
   <button type="button" class="svl-reset-btn" id="svlTierReset"${rankedIds.size?'':' disabled'}>Reset</button>
  </div>
  <div class="svl-tier-board">
   ${SV_TIERS.map(t=>{
    const shows=(svListsData.tiers[t.key]||[]).map(sid=>byId.get(sid)).filter(Boolean);
    return `<div class="svl-tier-row" style="--tc1:${t.c1};--tc2:${t.c2};--tg:${t.glow};--tt:${t.text}">
     <div class="svl-tier-badge"><b>${t.key}</b><small>${t.label}</small><span>${shows.length}</span></div>
     <div class="svl-tier-rail">
      ${shows.map(x=>`<button type="button" class="svl-tcard" data-rank-show="${esc(x.id)}" aria-label="${esc(x.name)}">
       ${svlPosterTileHtml(x,`<span class="svl-tcard-cap">${esc(x.name)}</span>`)}
      </button>`).join('')}
      <button type="button" class="svl-tadd" data-add-tier="${t.key}"><span>+</span><small>Add</small></button>
     </div>
    </div>`;
   }).join('')}
  </div>
  <section class="svl-unranked${svUnrankedOpen?' is-open':''}">
   <button type="button" class="svl-unranked-head" id="svlToggleUnranked">
    <div><b>Unranked Library</b><small>${unranked.length?unranked.length+' show'+(unranked.length===1?'':'s')+' ready to rank':'Every show in your library is ranked! 🎉'}</small></div>
    <span class="svl-un-chev">${svUnrankedOpen?'▾':'▸'}</span>
   </button>
   ${svUnrankedOpen&&unranked.length?`<div class="svl-unranked-list">
    ${unranked.map(x=>`<div class="svl-un-row">
     <button type="button" class="svl-un-info" data-open-detail="${esc(x.id)}">
      ${svlPosterTileHtml(x)}
      <div><b>${esc(x.name)}</b><small>${esc(x.type)}${x.rating?' · ★ '+x.rating:''}</small></div>
     </button>
     <div class="svl-un-btns">${SV_TIERS.map(t=>`<button type="button" data-qrank="${t.key}" data-sid="${esc(x.id)}" style="--tc1:${t.c1};--tc2:${t.c2};--tt:${t.text}">${t.key}</button>`).join('')}</div>
    </div>`).join('')}
   </div>`:''}
  </section>
  <p class="svl-foot">Tap any ranked poster to move, reorder, or remove it · Share exports a 9:16 PNG poster</p>`;
}

function svlBindTiers(){
 $('#svlGoAdd')?.addEventListener('click',()=>{svNavigate('shows');form()});
 $('#svlTierReset')?.addEventListener('click',async()=>{
  if(!(await svConfirm('Reset Tier List?','Clear all S–D tier rankings? Your library shows will not be deleted.','Reset',true)))return;
  svListsData.tiers={S:[],A:[],B:[],C:[],D:[]};
  svSaveLists();svListsRender();
 });
 $('#svlToggleUnranked')?.addEventListener('click',()=>{svUnrankedOpen=!svUnrankedOpen;svListsRender()});
 $('#svlBody').querySelectorAll('[data-add-tier]').forEach(btn=>{
  btn.onclick=()=>svOpenPicker({type:'tier',key:btn.dataset.addTier});
 });
 $('#svlBody').querySelectorAll('[data-rank-show]').forEach(btn=>{
  btn.onclick=()=>svOpenRankSheet(btn.dataset.rankShow);
 });
 $('#svlBody').querySelectorAll('[data-qrank]').forEach(btn=>{
  btn.onclick=()=>{
   svSetShowTier(btn.dataset.sid,btn.dataset.qrank,false);
   svListsRender();
  };
 });
 $('#svlBody').querySelectorAll('[data-open-detail]').forEach(btn=>{
  btn.onclick=()=>{const x=items.find(z=>z.id===btn.dataset.openDetail);if(x)showDetail(x)};
 });
}

function svlRenderCollections(){
 const byId=new Map(items.map(x=>[x.id,x]));
 const existingNames=new Set(svListsData.collections.map(c=>c.name.trim().toLowerCase()));
 const presets=SV_COL_PRESETS.filter(p=>!existingNames.has(p.name.toLowerCase()));

 const cardsHtml=svListsData.collections.map(col=>{
  const cTheme=SV_COL_COLOR_MAP[col.color]||SV_COL_COLORS[0];
  const shows=col.showIds.map(sid=>byId.get(sid)).filter(Boolean);
  const eps=shows.reduce((n,x)=>n+watched(x),0);
  const fan=shows.slice(0,3);
  return `<button type="button" class="svl-col-card" data-open-col="${esc(col.id)}" style="--cc1:${cTheme.hex};--cc2:${cTheme.hex2}">
   <div class="svl-col-fan">
    ${fan.length?fan.map((x,i)=>`<div class="svl-fan-item fi-${i}">${svlPosterTileHtml(x)}</div>`).join(''):`<div class="svl-fan-empty">${esc(col.emoji)}</div>`}
    <span class="svl-col-badge">${esc(col.emoji)}</span>
   </div>
   <div class="svl-col-meta">
    <b>${esc(col.name)}</b>
    ${col.desc?`<p>${esc(col.desc)}</p>`:`<p>Personal collection</p>`}
    <div class="svl-col-pills">
     <span>${shows.length} show${shows.length===1?'':'s'}</span>
     ${eps?`<span>${eps} eps</span>`:''}
    </div>
   </div>
  </button>`;
 }).join('');

 return `
  <div class="svl-col-toprow">
   <div><b>${svListsData.collections.length} Collection${svListsData.collections.length===1?'':'s'}</b><small>Group shows by mood, genre, or rewatch vibe</small></div>
   <button type="button" class="svl-new-btn" id="svlNewCol"><span>+</span> New List</button>
  </div>
  ${svListsData.collections.length
   ?`<div class="svl-col-grid">${cardsHtml}</div>`
   :`<div class="svl-empty"><span>🗂</span><b>Create your first collection</b><p>Build custom shelves like “Best Thrillers”, “Peak Anime”, or “Rewatch List” — and share them as poster walls.</p><button type="button" id="svlEmptyNewCol">+ Create Collection</button></div>`}
  ${presets.length?`<div class="svl-presets">
   <small>QUICK STARTER LISTS</small>
   <div class="svl-preset-row">${presets.map((p,i)=>`<button type="button" class="svl-preset-chip" data-preset="${i}"><span>${p.emoji}</span>${esc(p.name)}<i>+</i></button>`).join('')}</div>
  </div>`:''}`;
}

function svlBindCollections(){
 const openNew=()=>svOpenColEditor(null);
 $('#svlNewCol')?.addEventListener('click',openNew);
 $('#svlEmptyNewCol')?.addEventListener('click',openNew);
 $('#svlBody').querySelectorAll('[data-open-col]').forEach(btn=>{
  btn.onclick=()=>{svActiveColId=btn.dataset.openCol;modal.scrollTop=0;svListsRender()};
 });
 const existingNames=new Set(svListsData.collections.map(c=>c.name.trim().toLowerCase()));
 const presets=SV_COL_PRESETS.filter(p=>!existingNames.has(p.name.toLowerCase()));
 $('#svlBody').querySelectorAll('[data-preset]').forEach(btn=>{
  btn.onclick=()=>{
   const p=presets[Number(btn.dataset.preset)];
   if(!p)return;
   const col={id:id(),name:p.name,desc:p.desc,emoji:p.emoji,color:p.color,showIds:[],created:Date.now(),updated:Date.now()};
   svListsData.collections.unshift(col);
   svSaveLists();
   svActiveColId=col.id;
   svListsRender();
  };
 });
}

function svlRenderColDetail(col){
 const byId=new Map(items.map(x=>[x.id,x]));
 const cTheme=SV_COL_COLOR_MAP[col.color]||SV_COL_COLORS[0];
 const shows=col.showIds.map(sid=>byId.get(sid)).filter(Boolean);
 const totalEps=shows.reduce((n,x)=>n+watched(x),0);
 const doneCount=shows.filter(x=>x.status==='completed').length;
 const bgPoster=shows.find(x=>x.poster)?.poster||'';
 return `
  <div class="svl-cd-hero" style="--cc1:${cTheme.hex};--cc2:${cTheme.hex2}">
   ${bgPoster?`<img class="svl-cd-bg" src="${esc(bgPoster)}" alt="" onerror="this.remove()">`:''}
   <div class="svl-cd-scrim"></div>
   <div class="svl-cd-content">
    <span class="svl-cd-emoji">${esc(col.emoji)}</span>
    <h3>${esc(col.name)}</h3>
    ${col.desc?`<p>${esc(col.desc)}</p>`:''}
    <div class="svl-cd-stats">
     <span><b>${shows.length}</b> titles</span>
     <span><b>${totalEps}</b> eps</span>
     <span><b>${doneCount}</b> done</span>
    </div>
    <div class="svl-cd-actions">
     <button type="button" class="svl-cd-primary" id="svlCdAdd">+ Add Shows</button>
     <button type="button" class="svl-cd-sec" id="svlCdShare">Share</button>
     <button type="button" class="svl-cd-sec" id="svlCdEdit">Edit</button>
     <button type="button" class="svl-cd-del" id="svlCdDelete" aria-label="Delete collection">🗑</button>
    </div>
   </div>
  </div>
  ${shows.length?`<div class="svl-cd-grid">
   ${shows.map((x,idx)=>{
    const tKey=svGetShowTier(x.id);
    const tObj=tKey?SV_TIER_MAP[tKey]:null;
    return `<article class="svl-cd-card">
     <button type="button" class="svl-cd-poster" data-cd-open="${esc(x.id)}">
      ${svlPosterTileHtml(x,`<span class="svl-cd-num">${String(idx+1).padStart(2,'0')}</span>${tObj?`<span class="svl-cd-tier" style="background:linear-gradient(135deg,${tObj.c1},${tObj.c2});color:${tObj.text}">${tObj.key}</span>`:''}`)}
     </button>
     <div class="svl-cd-info">
      <b>${esc(x.name)}</b>
      <small>${watched(x)}/${total(x)} eps${x.rating?' · ★ '+x.rating:''}</small>
      <div class="svl-cd-ctrl">
       <button type="button" data-cd-move="-1" data-sid="${esc(x.id)}"${idx===0?' disabled':''} aria-label="Move up">↑</button>
       <button type="button" data-cd-move="1" data-sid="${esc(x.id)}"${idx===shows.length-1?' disabled':''} aria-label="Move down">↓</button>
       <button type="button" class="is-rm" data-cd-rm="${esc(x.id)}" aria-label="Remove">✕</button>
      </div>
     </div>
    </article>`;
   }).join('')}
  </div>`:`<div class="svl-empty"><span>${esc(col.emoji)}</span><b>This shelf is empty</b><p>Tap “+ Add Shows” to add series, anime, or movies into ${esc(col.name)}.</p><button type="button" id="svlCdEmptyAdd">+ Add Shows</button></div>`}
 `;
}

function svlBindColDetail(col){
 const addFn=()=>svOpenPicker({type:'collection',key:col.id});
 $('#svlCdAdd')?.addEventListener('click',addFn);
 $('#svlCdEmptyAdd')?.addEventListener('click',addFn);
 $('#svlCdShare')?.addEventListener('click',()=>svOpenListShare());
 $('#svlCdEdit')?.addEventListener('click',()=>svOpenColEditor(col));
 $('#svlCdDelete')?.addEventListener('click',async()=>{
  if(!(await svConfirm('Delete collection?','Delete “'+col.name+'”? Shows in your library will stay safe.','Delete',true)))return;
  svListsData.collections=svListsData.collections.filter(c=>c.id!==col.id);
  svActiveColId=null;
  svSaveLists();svListsRender();
 });
 $('#svlBody').querySelectorAll('[data-cd-open]').forEach(btn=>{
  btn.onclick=()=>{const x=items.find(z=>z.id===btn.dataset.cdOpen);if(x)showDetail(x)};
 });
 $('#svlBody').querySelectorAll('[data-cd-move]').forEach(btn=>{
  btn.onclick=()=>{svMoveInCollection(col.id,btn.dataset.sid,Number(btn.dataset.cdMove));svListsRender()};
 });
 $('#svlBody').querySelectorAll('[data-cd-rm]').forEach(btn=>{
  btn.onclick=()=>{svToggleShowInCol(col.id,btn.dataset.cdRm);svListsRender()};
 });
}

// Collection Editor Sheet
function svOpenColEditor(col){
 svlEditingColId=col?col.id:null;
 svlFormEmoji=col?col.emoji:'🔥';
 svlFormColor=col?col.color:'blue';
 $('#svlColFormTitle').textContent=col?'Edit Collection':'New Collection';
 $('#svlColSave').textContent=col?'Save Changes':'Create Collection';
 $('#svlColName').value=col?col.name:'';
 $('#svlColDesc').value=col?col.desc:'';
 $('#svlEmojiGrid').querySelectorAll('[data-emoji]').forEach(b=>b.classList.toggle('active',b.dataset.emoji===svlFormEmoji));
 $('#svlColorRow').querySelectorAll('[data-color]').forEach(b=>b.classList.toggle('active',b.dataset.color===svlFormColor));
 svlColEditor.hidden=false;
 setTimeout(()=>{try{$('#svlColName').focus()}catch(_){}},60);
}
$('#svlColClose').onclick=()=>svlColEditor.hidden=true;
svlColEditor.addEventListener('click',e=>{if(e.target===svlColEditor)svlColEditor.hidden=true});
$('#svlEmojiGrid').onclick=e=>{
 const b=e.target.closest('[data-emoji]');if(!b)return;
 svlFormEmoji=b.dataset.emoji;
 $('#svlEmojiGrid').querySelectorAll('[data-emoji]').forEach(x=>x.classList.toggle('active',x===b));
};
$('#svlColorRow').onclick=e=>{
 const b=e.target.closest('[data-color]');if(!b)return;
 svlFormColor=b.dataset.color;
 $('#svlColorRow').querySelectorAll('[data-color]').forEach(x=>x.classList.toggle('active',x===b));
};
$('#svlColSave').onclick=()=>{
 const name=$('#svlColName').value.trim().slice(0,36);
 if(!name){svAlert('Name required','Please enter a name for your collection.');return}
 const desc=$('#svlColDesc').value.trim().slice(0,110);
 if(svlEditingColId){
  const col=svListsData.collections.find(c=>c.id===svlEditingColId);
  if(col){col.name=name;col.desc=desc;col.emoji=svlFormEmoji;col.color=svlFormColor;col.updated=Date.now()}
 }else{
  const col={id:id(),name,desc,emoji:svlFormEmoji,color:svlFormColor,showIds:[],created:Date.now(),updated:Date.now()};
  svListsData.collections.unshift(col);
  if(svListsTab==='collections')svActiveColId=col.id;
 }
 svSaveLists();
 svlColEditor.hidden=true;
 if(modal.classList.contains('sv-lists-mode'))svListsRender();
 if(svlAssignCb){const cb=svlAssignCb;svlAssignCb=null;cb()}
};

// Picker Sheet (Tier / Collection / Assign show to collections)
let svlAssignCb=null;
function svOpenPicker(target){
 svlPickTarget=target;
 svlPickSearch='';
 $('#svlPickerSearch').value='';
 $('#svlPickerSearch').parentElement.hidden=target.type==='assign';
 $('#svlPickerTitle').textContent=
  target.type==='tier'?('Add to '+target.key+'-Tier'):
  target.type==='collection'?'Add Shows to List':
  'Add to Collections';
 svRenderPickerList();
 svlPicker.hidden=false;
}
function svOpenAssignColSheet(sid,onDone){
 svlAssignCb=onDone||null;
 svOpenPicker({type:'assign',key:sid});
}
function svRenderPickerList(){
 const box=$('#svlPickerList');
 if(!svlPickTarget)return;
 if(svlPickTarget.type==='assign'){
  const sid=svlPickTarget.key;
  const cols=svListsData.collections;
  box.innerHTML=(cols.length?cols.map(c=>{
   const on=c.showIds.includes(sid);
   return `<button type="button" class="svl-pick-row${on?' is-on':''}" data-pick-col="${esc(c.id)}">
    <span class="svl-pick-ico" style="background:${(SV_COL_COLOR_MAP[c.color]||SV_COL_COLORS[0]).hex}22">${esc(c.emoji)}</span>
    <span class="svl-pick-txt"><b>${esc(c.name)}</b><small>${c.showIds.length} show${c.showIds.length===1?'':'s'}</small></span>
    <span class="svl-pick-chk">${on?svCheckSvg:svPlusSvg}</span>
   </button>`;
  }).join(''):'<div class="svl-pick-empty">No collections yet. Create one below!</div>')+
  `<button type="button" class="svl-pick-new" id="svlPickNewCol">+ Create New Collection</button>`;
  box.querySelectorAll('[data-pick-col]').forEach(b=>{
   b.onclick=()=>{svToggleShowInCol(b.dataset.pickCol,sid);svRenderPickerList();if(svlAssignCb)svlAssignCb()};
  });
  $('#svlPickNewCol')?.addEventListener('click',()=>{svlPicker.hidden=true;svOpenColEditor(null)});
  return;
 }
 const q=svlPickSearch.toLowerCase();
 const list=items.filter(x=>!q||(x.name+' '+(x.genre||'')+' '+(x.type||'')).toLowerCase().includes(q));
 if(!list.length){box.innerHTML='<div class="svl-pick-empty">No matching shows found.</div>';return}

 if(svlPickTarget.type==='tier'){
  const targetKey=svlPickTarget.key;
  const inThis=[],unranked=[],inOther=[];
  list.forEach(x=>{
   const cur=svGetShowTier(x.id);
   if(cur===targetKey)inThis.push({x,cur});
   else if(cur)inOther.push({x,cur});
   else unranked.push({x,cur:null});
  });
  const rowHtml=({x,cur},kind)=>{
   const tObj=cur?SV_TIER_MAP[cur]:null;
   const sub=kind==='this'
    ?('In '+targetKey+'-Tier · Tap to remove')
    :(kind==='other'
     ?('In '+cur+'-Tier · Tap to move')
     :(esc(x.type)+(x.rating?' · ★ '+x.rating:'')));
   const right=kind==='other'&&tObj
    ?`<span class="svl-pick-tierbadge" style="--tc1:${tObj.c1};--tc2:${tObj.c2};--tt:${tObj.text};--tg:${tObj.glow}" title="Already in ${cur}-Tier">${cur}</span>`
    :`<span class="svl-pick-chk">${kind==='this'?svCheckSvg:svPlusSvg}</span>`;
   return `<button type="button" class="svl-pick-row${kind==='this'?' is-on':(kind==='other'?' is-other':'')}" data-pick-show="${esc(x.id)}" data-pick-cur="${cur||''}">
    <span class="svl-pick-thumb">${svlPosterTileHtml(x)}</span>
    <span class="svl-pick-txt"><b>${esc(x.name)}</b><small>${sub}</small></span>
    ${right}
   </button>`;
  };
  let html='';
  if(inThis.length)html+=`<div class="svl-pick-sec">In ${targetKey}-Tier (${inThis.length})</div>`+inThis.map(r=>rowHtml(r,'this')).join('');
  if(unranked.length)html+=`<div class="svl-pick-sec">Unranked (${unranked.length})</div>`+unranked.map(r=>rowHtml(r,'free')).join('');
  if(inOther.length)html+=`<div class="svl-pick-sec is-other">Already in Other Tiers (${inOther.length})</div>`+inOther.map(r=>rowHtml(r,'other')).join('');
  box.innerHTML=html||'<div class="svl-pick-empty">No shows available.</div>';
  box.querySelectorAll('[data-pick-show]').forEach(b=>{
   b.onclick=async()=>{
    const sid=b.dataset.pickShow;
    const cur=b.dataset.pickCur;
    if(cur&&cur!==targetKey){
     const show=items.find(z=>z.id===sid);
     const ok=await svConfirm(
      'Move to '+targetKey+'-Tier?',
      '“'+(show?.name||'This show')+'” is already ranked in '+cur+'-Tier. Move it to '+targetKey+'-Tier?',
      'Move'
     );
     if(!ok)return;
     svSetShowTier(sid,targetKey,false);
    }else{
     svSetShowTier(sid,targetKey,true);
    }
    svRenderPickerList();
    if(modal.classList.contains('sv-lists-mode'))svListsRender();
   };
  });
  return;
 }

 const col=svlPickTarget.type==='collection'?svListsData.collections.find(c=>c.id===svlPickTarget.key):null;
 box.innerHTML=list.map(x=>{
  const on=col?col.showIds.includes(x.id):false;
  const curTier=svGetShowTier(x.id);
  const tObj=curTier?SV_TIER_MAP[curTier]:null;
  return `<button type="button" class="svl-pick-row${on?' is-on':''}" data-pick-show="${esc(x.id)}">
   <span class="svl-pick-thumb">${svlPosterTileHtml(x)}</span>
   <span class="svl-pick-txt"><b>${esc(x.name)}</b><small>${esc(x.type)}${x.rating?' · ★ '+x.rating:''}</small></span>
   ${tObj?`<span class="svl-pick-minitier" style="--tc1:${tObj.c1};--tc2:${tObj.c2};--tt:${tObj.text}">${curTier}</span>`:''}
   <span class="svl-pick-chk">${on?svCheckSvg:svPlusSvg}</span>
  </button>`;
 }).join('');
 box.querySelectorAll('[data-pick-show]').forEach(b=>{
  b.onclick=()=>{
   svToggleShowInCol(svlPickTarget.key,b.dataset.pickShow);
   svRenderPickerList();
   if(modal.classList.contains('sv-lists-mode'))svListsRender();
  };
 });
}
$('#svlPickerSearch').oninput=e=>{svlPickSearch=e.target.value;svRenderPickerList()};
$('#svlPickerClose').onclick=$('#svlPickerDone').onclick=()=>{svlPicker.hidden=true;svlAssignCb=null;if(modal.classList.contains('sv-lists-mode'))svListsRender()};
svlPicker.addEventListener('click',e=>{if(e.target===svlPicker){svlPicker.hidden=true;svlAssignCb=null}});

// Quick Rank Sheet for tapping a poster inside a Tier row
function svOpenRankSheet(sid){
 const x=items.find(z=>z.id===sid);if(!x)return;
 svlRankShowId=sid;
 const tk=svGetShowTier(sid);
 const arr=tk?svListsData.tiers[tk]:[];
 const idx=arr.indexOf(sid);
 const draw=()=>{
  const cur=svGetShowTier(sid);
  const a=cur?svListsData.tiers[cur]:[];
  const pos=a.indexOf(sid);
  $('#svlRankBody').innerHTML=`
   <div class="svl-rk-head">
    <div class="svl-rk-thumb">${svlPosterTileHtml(x)}</div>
    <div class="svl-rk-info"><b>${esc(x.name)}</b><small>${esc(x.type)}${x.year?' · '+x.year:''}${x.rating?' · ★ '+x.rating:''}</small><span>${cur?cur+'-Tier · #'+(pos+1)+' of '+a.length:'Unranked'}</span></div>
    <button type="button" class="svl-rk-x" id="svlRkClose" aria-label="Close">✕</button>
   </div>
   <div class="svl-rk-label">Move to tier</div>
   <div class="svl-rk-tiers">${SV_TIERS.map(t=>`<button type="button" data-rktier="${t.key}" class="${cur===t.key?'is-on':''}" style="--tc1:${t.c1};--tc2:${t.c2};--tg:${t.glow};--tt:${t.text}"><b>${t.key}</b><small>${t.label}</small></button>`).join('')}</div>
   ${cur?`<div class="svl-rk-order">
    <button type="button" id="svlRkLeft"${pos<=0?' disabled':''}>← Move Left</button>
    <button type="button" id="svlRkRight"${pos>=a.length-1?' disabled':''}>Move Right →</button>
   </div>`:''}
   <div class="svl-rk-actions">
    <button type="button" class="svl-rk-open" id="svlRkOpen">View Show Details</button>
    ${cur?`<button type="button" class="svl-rk-rm" id="svlRkRemove">Unrank</button>`:''}
   </div>`;
  $('#svlRkClose').onclick=()=>svlRankSheet.hidden=true;
  $('#svlRankBody').querySelectorAll('[data-rktier]').forEach(b=>{
   b.onclick=()=>{svSetShowTier(sid,b.dataset.rktier,false);svListsRender();draw()};
  });
  $('#svlRkLeft')?.addEventListener('click',()=>{svMoveInTier(sid,-1);svListsRender();draw()});
  $('#svlRkRight')?.addEventListener('click',()=>{svMoveInTier(sid,1);svListsRender();draw()});
  $('#svlRkOpen')?.addEventListener('click',()=>{svlRankSheet.hidden=true;showDetail(x)});
  $('#svlRkRemove')?.addEventListener('click',()=>{svSetShowTier(sid,null);svlRankSheet.hidden=true;svListsRender()});
 };
 draw();
 svlRankSheet.hidden=false;
}
svlRankSheet.addEventListener('click',e=>{if(e.target===svlRankSheet)svlRankSheet.hidden=true});

// 1080×1920 Shareable Poster Generator for Tier List & Custom Collection
function svPaintTierCard(imgMap,avImg,themeKey){
 const t=SV_WATCHED_THEMES[themeKey]||SV_WATCHED_THEMES.obsidian;
 const now=new Date();
 const profileName=(String(svProfileData?.name||'Player').trim()||'Player').slice(0,24);
 const byId=new Map(items.map(x=>[x.id,x]));
 const rows=SV_TIERS.map(tr=>({tier:tr,shows:(svListsData.tiers[tr.key]||[]).map(sid=>byId.get(sid)).filter(Boolean)}));
 const rankedCount=rows.reduce((n,r)=>n+r.shows.length,0);
 const sCount=rows[0].shows.length;

 const canvas=document.createElement('canvas');
 canvas.width=SV_SHARE_W;canvas.height=SV_SHARE_H;
 const ctx=canvas.getContext('2d');
 if(!ctx)throw new Error('Image rendering is not available on this device.');

 const bg=ctx.createLinearGradient(0,0,SV_SHARE_W,SV_SHARE_H);
 bg.addColorStop(0,t.bg1);bg.addColorStop(.52,t.bg2);bg.addColorStop(1,t.bg3);
 ctx.fillStyle=bg;ctx.fillRect(0,0,SV_SHARE_W,SV_SHARE_H);
 const glow=(x,y,r,c)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,SV_SHARE_W,SV_SHARE_H)};
 glow(920,120,620,t.glow1);glow(120,1740,560,t.glow2);glow(540,940,500,t.glow3);

 svShareRoundRect(ctx,26,26,SV_SHARE_W-52,SV_SHARE_H-52,40);
 ctx.strokeStyle=t.frame;ctx.lineWidth=2;ctx.stroke();

 svShareText(ctx,'✦  SERIES VAULT  ·  TIER LIST '+now.getFullYear(),60,72,'700 18px '+SV_SHARE_FONT,t.accent,'left');
 const ax=SV_SHARE_W-104,ay=122,ar=42;
 ctx.save();
 ctx.beginPath();ctx.arc(ax,ay,ar+4,0,Math.PI*2);ctx.strokeStyle=t.accent;ctx.lineWidth=2.5;ctx.stroke();
 ctx.beginPath();ctx.arc(ax,ay,ar,0,Math.PI*2);ctx.clip();
 if(avImg)svDrawCover(ctx,avImg,ax-ar,ay-ar,ar*2,ar*2);
 else{ctx.fillStyle=t.accentSoft;ctx.fillRect(ax-ar,ay-ar,ar*2,ar*2);svShareText(ctx,(profileName[0]||'P').toUpperCase(),ax,ay+1,'800 36px '+SV_SHARE_FONT,t.ink,'center')}
 ctx.restore();

 svShareText(ctx,'My Show Tier List',60,136,'800 64px '+SV_SHARE_FONT,t.ink,'left');
 const dateText=now.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
 svShareText(ctx,profileName+'  ·  '+dateText+'  ·  '+rankedCount+' ranked  ·  '+sCount+' S-Tier',60,192,'500 22px '+SV_SHARE_FONT,t.ink2,'left');

 const topY=244,botY=1818,gapY=18;
 const rowH=Math.floor((botY-topY-gapY*(SV_TIERS.length-1))/SV_TIERS.length);
 const rx=54,rw=SV_SHARE_W-108,badgeW=126;

 rows.forEach((entry,i)=>{
  const tr=entry.tier,ry=topY+i*(rowH+gapY);
  svShareRoundRect(ctx,rx,ry,rw,rowH,26);
  ctx.fillStyle=t.strip;ctx.fill();
  ctx.strokeStyle=t.stripLine;ctx.lineWidth=1.5;ctx.stroke();

  // Metallic Tier Badge
  ctx.save();
  svShareRoundRect(ctx,rx,ry,badgeW,rowH,26);
  ctx.clip();
  const tg=ctx.createLinearGradient(rx,ry,rx+badgeW,ry+rowH);
  tg.addColorStop(0,tr.c1);tg.addColorStop(1,tr.c2);
  ctx.fillStyle=tg;ctx.fillRect(rx,ry,badgeW,rowH);
  ctx.restore();
  svShareText(ctx,tr.key,rx+badgeW/2,ry+rowH*0.44,'900 72px '+SV_SHARE_FONT,tr.text,'center');
  svShareText(ctx,tr.label.toUpperCase(),rx+badgeW/2,ry+rowH*0.72,'700 13px '+SV_SHARE_FONT,tr.text,'center');

  // Posters inside tier row (supports up to 2 crisp stacked rows if many shows!)
  const areaX=rx+badgeW+16,areaW=rw-badgeW-32,padY=14,areaH=rowH-padY*2;
  const shows=entry.shows;
  if(!shows.length){
   svShareText(ctx,'No shows ranked in '+tr.key+'-Tier yet',areaX+12,ry+rowH/2,'500 22px '+SV_SHARE_FONT,t.ink3,'left');
   return;
  }
  const pg=10;
  const oneRowMax=Math.max(1,Math.floor((areaW+pg)/(Math.floor(areaH/1.42)+pg)));
  const useTwo=shows.length>oneRowMax;
  const gridRows=useTwo?2:1;
  const ph=useTwo?Math.floor((areaH-pg)/2):areaH;
  const pw=Math.floor(ph/1.42);
  const cols=Math.max(1,Math.floor((areaW+pg)/(pw+pg)));
  const cap=cols*gridRows;
  const shown=shows.slice(0,cap);
  const extra=shows.length-shown.length;

  shown.forEach((x,idx)=>{
   const c=idx%cols,r=Math.floor(idx/cols);
   const px=areaX+c*(pw+pg),py=ry+padY+r*(ph+pg);
   const rad=useTwo?10:14;
   ctx.save();
   svShareRoundRect(ctx,px,py,pw,ph,rad);ctx.clip();
   const im=imgMap&&imgMap.get(x.id);
   if(im)svDrawCover(ctx,im,px,py,pw,ph);
   else{
    const hue=svHueFromStr(x.name||'S');
    const mg=ctx.createLinearGradient(px,py,px+pw,py+ph);
    mg.addColorStop(0,`hsl(${hue} 42% 30%)`);mg.addColorStop(1,`hsl(${(hue+48)%360} 38% 12%)`);
    ctx.fillStyle=mg;ctx.fillRect(px,py,pw,ph);
    svShareText(ctx,(x.name||'S')[0].toUpperCase(),px+pw/2,py+ph*0.44,'800 '+Math.round(pw*0.44)+'px '+SV_SHARE_FONT,'rgba(255,255,255,.25)','center');
   }
   const sc=ctx.createLinearGradient(px,py+ph*0.5,px,py+ph);
   sc.addColorStop(0,'rgba(0,0,0,0)');sc.addColorStop(1,'rgba(0,0,0,.88)');
   ctx.fillStyle=sc;ctx.fillRect(px,py,pw,ph);
   const fs=useTwo?11:15;
   ctx.font='700 '+fs+'px '+SV_SHARE_FONT;
   svShareText(ctx,svShareEllipsis(ctx,x.name||'Show',pw-10),px+pw/2,py+ph-(useTwo?9:12),'700 '+fs+'px '+SV_SHARE_FONT,'#FFFFFF','center');
   if(extra>0&&idx===shown.length-1){
    ctx.fillStyle='rgba(0,0,0,.68)';ctx.fillRect(px,py,pw,ph);
    svShareText(ctx,'+'+extra,px+pw/2,py+ph/2,'800 '+(useTwo?24:36)+'px '+SV_SHARE_FONT,'#FFFFFF','center');
   }
   ctx.restore();
   svShareRoundRect(ctx,px,py,pw,ph,rad);ctx.strokeStyle=t.tileBorder;ctx.lineWidth=1.2;ctx.stroke();
  });
 });

 ctx.beginPath();ctx.moveTo(60,1842);ctx.lineTo(SV_SHARE_W-60,1842);ctx.strokeStyle=t.div;ctx.lineWidth=1.5;ctx.stroke();
 svShareText(ctx,'✦ SERIES VAULT',60,1870,'700 18px '+SV_SHARE_FONT,t.accent,'left');
 svShareText(ctx,'RANKED BY '+profileName.toUpperCase(),SV_SHARE_W/2,1870,'600 16px '+SV_SHARE_FONT,t.ink3,'center');
 svShareText(ctx,rankedCount+' TITLES',SV_SHARE_W-60,1870,'700 17px '+SV_SHARE_FONT,t.ink2,'right');

 const dataUrl=canvas.toDataURL('image/png');
 if(!dataUrl||dataUrl==='data:,')throw new Error('Could not generate image.');
 return {dataUrl,fileName:'series-tier-list-'+svShareYmd(now)+'.png',meta:rankedCount+' ranked shows · '+sCount+' S-Tier'};
}

function svPaintColCard(col,imgMap,avImg,themeKey){
 const t=SV_WATCHED_THEMES[themeKey]||SV_WATCHED_THEMES.obsidian;
 const cTheme=SV_COL_COLOR_MAP[col.color]||SV_COL_COLORS[0];
 const now=new Date();
 const profileName=(String(svProfileData?.name||'Player').trim()||'Player').slice(0,24);
 const byId=new Map(items.map(x=>[x.id,x]));
 const shows=col.showIds.map(sid=>byId.get(sid)).filter(Boolean);
 const episodes=shows.reduce((n,x)=>n+watched(x),0);
 const completed=shows.filter(x=>x.status==='completed').length;
 const layout=svSharePosterLayout(Math.max(1,shows.length));
 const visible=shows.slice(0,layout.visible);

 const canvas=document.createElement('canvas');
 canvas.width=SV_SHARE_W;canvas.height=SV_SHARE_H;
 const ctx=canvas.getContext('2d');
 if(!ctx)throw new Error('Image rendering is not available on this device.');

 const bg=ctx.createLinearGradient(0,0,SV_SHARE_W,SV_SHARE_H);
 bg.addColorStop(0,t.bg1);bg.addColorStop(.52,t.bg2);bg.addColorStop(1,t.bg3);
 ctx.fillStyle=bg;ctx.fillRect(0,0,SV_SHARE_W,SV_SHARE_H);
 const glow=(x,y,r,c)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,SV_SHARE_W,SV_SHARE_H)};
 glow(860,140,680,cTheme.hex+(themeKey==='pearl'?'26':'44'));
 glow(160,1700,560,cTheme.hex2+(themeKey==='pearl'?'1E':'33'));

 svShareRoundRect(ctx,26,26,SV_SHARE_W-52,SV_SHARE_H-52,40);
 ctx.strokeStyle=t.frame;ctx.lineWidth=2;ctx.stroke();

 svShareText(ctx,'✦  SERIES VAULT  ·  CURATED COLLECTION',60,72,'700 18px '+SV_SHARE_FONT,t.accent,'left');
 const ax=SV_SHARE_W-104,ay=122,ar=42;
 ctx.save();
 ctx.beginPath();ctx.arc(ax,ay,ar+4,0,Math.PI*2);ctx.strokeStyle=cTheme.hex;ctx.lineWidth=3;ctx.stroke();
 ctx.beginPath();ctx.arc(ax,ay,ar,0,Math.PI*2);ctx.clip();
 if(avImg)svDrawCover(ctx,avImg,ax-ar,ay-ar,ar*2,ar*2);
 else{ctx.fillStyle=t.accentSoft;ctx.fillRect(ax-ar,ay-ar,ar*2,ar*2);svShareText(ctx,(profileName[0]||'P').toUpperCase(),ax,ay+1,'800 36px '+SV_SHARE_FONT,t.ink,'center')}
 ctx.restore();

 ctx.font='800 58px '+SV_SHARE_FONT;
 svShareText(ctx,svShareEllipsis(ctx,col.emoji+' '+col.name,800),60,136,'800 58px '+SV_SHARE_FONT,t.ink,'left');
 const descLine=col.desc||('Curated by '+profileName+' · '+now.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}));
 ctx.font='500 22px '+SV_SHARE_FONT;
 svShareText(ctx,svShareEllipsis(ctx,descLine,790),60,192,'500 22px '+SV_SHARE_FONT,t.ink2,'left');

 // Stats strip
 const sx=58,sy=232,sw=SV_SHARE_W-116,sh=108;
 svShareRoundRect(ctx,sx,sy,sw,sh,26);
 ctx.fillStyle=t.strip;ctx.fill();ctx.strokeStyle=t.stripLine;ctx.lineWidth=1.5;ctx.stroke();
 const seg=sw/3;
 [['SHOWS',svShareNum(shows.length)],['EPISODES',svShareNum(episodes)],['COMPLETED',svShareNum(completed)]].forEach((s,i)=>{
  const cx=sx+seg*i+seg/2;
  if(i>0){ctx.beginPath();ctx.moveTo(sx+seg*i,sy+20);ctx.lineTo(sx+seg*i,sy+sh-20);ctx.strokeStyle=t.div;ctx.lineWidth=1.5;ctx.stroke()}
  svShareText(ctx,s[1],cx,sy+42,'800 42px '+SV_SHARE_FONT,i===1?t.accent:t.ink,'center');
  svShareText(ctx,s[0],cx,sy+80,'700 15px '+SV_SHARE_FONT,t.ink3,'center');
 });

 const dense=layout.cols>=6;
 visible.forEach((x,idx)=>{
  const colIdx=idx%layout.cols,rowIdx=Math.floor(idx/layout.cols);
  const inRow=rowIdx===layout.rows-1?(visible.length-rowIdx*layout.cols):layout.cols;
  const rowW=inRow*layout.tileW+Math.max(0,inRow-1)*layout.gap;
  const tx=Math.floor((SV_SHARE_W-rowW)/2)+colIdx*(layout.tileW+layout.gap);
  const ty=layout.y+rowIdx*(layout.tileH+layout.gap);
  const tw=layout.tileW,th=layout.tileH,r=dense?11:15;
  ctx.save();
  ctx.shadowColor=themeKey==='pearl'?'rgba(20,20,24,.18)':'rgba(0,0,0,.55)';
  ctx.shadowBlur=16;ctx.shadowOffsetY=7;
  svShareRoundRect(ctx,tx,ty,tw,th,r);ctx.fillStyle='#101218';ctx.fill();
  ctx.restore();

  ctx.save();
  svShareRoundRect(ctx,tx,ty,tw,th,r);ctx.clip();
  const im=imgMap&&imgMap.get(x.id);
  if(im)svDrawCover(ctx,im,tx,ty,tw,th);
  else{
   const hue=svHueFromStr(x.name||'S');
   const mg=ctx.createLinearGradient(tx,ty,tx+tw,ty+th);
   mg.addColorStop(0,`hsl(${hue} 42% 30%)`);mg.addColorStop(1,`hsl(${(hue+48)%360} 38% 12%)`);
   ctx.fillStyle=mg;ctx.fillRect(tx,ty,tw,th);
   svShareText(ctx,(x.name||'S')[0].toUpperCase(),tx+tw/2,ty+th*0.42,'800 '+Math.round(tw*0.44)+'px '+SV_SHARE_FONT,'rgba(255,255,255,.24)','center');
  }
  const sc=ctx.createLinearGradient(tx,ty+th*0.42,tx,ty+th);
  sc.addColorStop(0,'rgba(0,0,0,0)');sc.addColorStop(1,'rgba(0,0,0,.92)');
  ctx.fillStyle=sc;ctx.fillRect(tx,ty,tw,th);

  // Number rank pill top-left
  const num=String(idx+1).padStart(2,'0');
  const nf='700 '+(dense?11:13)+'px '+SV_SHARE_FONT;
  ctx.font=nf;const nw=ctx.measureText(num).width+12,nh=dense?19:23;
  svShareRoundRect(ctx,tx+8,ty+8,nw,nh,nh/2);
  ctx.fillStyle='rgba(0,0,0,.66)';ctx.fill();
  svShareText(ctx,num,tx+8+nw/2,ty+8+nh/2+1,nf,'#FFFFFF','center');

  const fs=dense?13:(layout.cols<=2?28:(layout.cols===3?22:(layout.cols===4?18:15)));
  ctx.font='700 '+fs+'px '+SV_SHARE_FONT;
  svShareText(ctx,svShareEllipsis(ctx,x.name||'Show',tw-18),tx+10,ty+th-fs*0.95,'700 '+fs+'px '+SV_SHARE_FONT,'#FFFFFF','left');
  ctx.restore();
  svShareRoundRect(ctx,tx,ty,tw,th,r);ctx.strokeStyle=t.tileBorder;ctx.lineWidth=1.2;ctx.stroke();
 });

 ctx.beginPath();ctx.moveTo(60,1842);ctx.lineTo(SV_SHARE_W-60,1842);ctx.strokeStyle=t.div;ctx.lineWidth=1.5;ctx.stroke();
 svShareText(ctx,'✦ SERIES VAULT',60,1870,'700 18px '+SV_SHARE_FONT,t.accent,'left');
 svShareText(ctx,'CURATED BY '+profileName.toUpperCase(),SV_SHARE_W/2,1870,'600 16px '+SV_SHARE_FONT,t.ink3,'center');
 svShareText(ctx,layout.hidden>0?('+'+layout.hidden+' MORE'):(shows.length+' SHOW'+(shows.length===1?'':'S')),SV_SHARE_W-60,1870,'700 17px '+SV_SHARE_FONT,t.ink2,'right');

 const dataUrl=canvas.toDataURL('image/png');
 if(!dataUrl||dataUrl==='data:,')throw new Error('Could not generate image.');
 const slug=col.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'list';
 return {dataUrl,fileName:'series-list-'+slug+'-'+svShareYmd(now)+'.png',meta:shows.length+' show'+(shows.length===1?'':'s')+' · '+episodes+' eps'};
}

async function svOpenListShare(){
 svCleanLists();
 const isCol=svListsTab==='collections'&&svActiveColId;
 const col=isCol?svListsData.collections.find(c=>c.id===svActiveColId):null;
 if(svListsTab==='collections'&&!col){
  svAlert('Open a Collection','Tap any collection card first, then hit Share to export its poster wall.');
  return;
 }
 if(col&&!col.showIds.length){
  svAlert('Empty Collection','Add at least one show to “'+col.name+'” before sharing.');
  return;
 }
 if(!col&&!svTotalRanked()){
  svAlert('No Ranked Shows','Rank at least one show in S–D tiers before sharing your Tier List.');
  return;
 }

 const seq=++svlShareSeq;
 const paint=(imgMap,avImg)=>{
  try{return col?svPaintColCard(col,imgMap,avImg,svlTheme):svPaintTierCard(imgMap,avImg,svlTheme)}
  catch(_){return col?svPaintColCard(col,new Map(),avImg,svlTheme):svPaintTierCard(new Map(),avImg,svlTheme)}
 };

 $('#svlShareEyebrow').textContent=col?'COLLECTION POSTER':'TIER LIST POSTER';
 $('#svlShareTitle').textContent=col?('Share “'+col.name+'”'):'Share Tier List';
 $('#svlShareThemes').querySelectorAll('[data-ltheme]').forEach(x=>x.classList.toggle('active',x.dataset.ltheme===svlTheme));
 svlShareSheet.hidden=false;

 const quick=paint(new Map(),null);
 svlShareState=quick;
 $('#svlShareImg').src=quick.dataUrl;
 $('#svlShareMeta').textContent='Loading show posters…';

 const byId=new Map(items.map(x=>[x.id,x]));
 const neededIds=col
  ?col.showIds.slice(0,49)
  :[...new Set(SV_TIERS.flatMap(t=>(svListsData.tiers[t.key]||[]).slice(0,18)))];
 const avSrc=(svProfileData?.avatar||'').startsWith('data:image/')?svProfileData.avatar:'';
 const [avImg,pairs]=await Promise.all([
  svShareLoadImg(avSrc,false,2500),
  Promise.all(neededIds.map(async sid=>{
   const x=byId.get(sid);
   const url=String(x?.poster||'').trim();
   if(!url)return [sid,null];
   if(url.startsWith('data:image/'))return [sid,await svShareLoadImg(url,false,2500)];
   return [sid,await svShareLoadImg(url,true,4200)];
  }))
 ]);
 if(seq!==svlShareSeq||svlShareSheet.hidden)return;
 const final=paint(new Map(pairs),avImg);
 svlShareState=final;
 $('#svlShareImg').src=final.dataUrl;
 $('#svlShareMeta').textContent=final.meta;
}
function svlCloseShare(){
 svlShareSeq++;
 svlShareSheet.hidden=true;
 svlShareState=null;
 $('#svlShareImg')?.removeAttribute('src');
}
$('#svlShareClose').onclick=svlCloseShare;
svlShareSheet.addEventListener('click',e=>{if(e.target===svlShareSheet)svlCloseShare()});
$('#svlShareThemes').onclick=e=>{
 const b=e.target.closest('[data-ltheme]');
 if(!b||b.dataset.ltheme===svlTheme)return;
 svlTheme=b.dataset.ltheme;
 svOpenListShare();
};
$('#svlShareSave').onclick=()=>{
 if(!svlShareState)return;
 svSaveWatchedImage(svlShareState.dataUrl,svlShareState.fileName).catch(e=>svAlert('Save failed',String(e?.message||e)));
};
$('#svlShareSend').onclick=()=>{
 if(!svlShareState)return;
 svShareWatchedImage(svlShareState.dataUrl,svlShareState.fileName).catch(e=>{if(!svShareIsCancel(e))svAlert('Share failed',String(e?.message||e))});
};

function svCloseTopListOverlay(){
 if(!svlShareSheet.hidden){svlCloseShare();return true}
 if(!svlRankSheet.hidden){svlRankSheet.hidden=true;return true}
 if(!svlPicker.hidden){svlPicker.hidden=true;svlAssignCb=null;return true}
 if(!svlColEditor.hidden){svlColEditor.hidden=true;return true}
 if(modal.classList.contains('sv-lists-mode')){
  if(svListsTab==='collections'&&svActiveColId){svActiveColId=null;svListsRender();return true}
  svNavigate('shows');return true;
 }
 return false;
}
function svListsReset(){
 svListsData=svEmptyLists();
 svListsTab='tiers';
 svActiveColId=null;
 svlShareSeq++;
 svlShareState=null;
 svlColEditor.hidden=true;
 svlPicker.hidden=true;
 svlRankSheet.hidden=true;
 svlShareSheet.hidden=true;
 svUpdateListRibbon();
}

// Wire top nav & ribbon buttons
$('#svOpenTierList')?.addEventListener('click',()=>{svListsTab='tiers';svActiveColId=null;svNavigate('lists')});
$('#svOpenCollections')?.addEventListener('click',()=>{svListsTab='collections';svActiveColId=null;svNavigate('lists')});
$('#svlBack').onclick=()=>{
 if(svListsTab==='collections'&&svActiveColId){svActiveColId=null;svListsRender()}
 else svNavigate('shows');
};
$('#svlShare').onclick=svOpenListShare;
$('#svlThemeToggle').onclick=svToggleTheme;
$('#svlSeg').onclick=e=>{
 const b=e.target.closest('[data-ltab]');
 if(!b||b.dataset.ltab===svListsTab)return;
 svListsTab=b.dataset.ltab;
 svActiveColId=null;
 svListsRender();
};
svUpdateListRibbon();

/* SV_THEME — Professional iOS 26 Dark / Light / Auto appearance */
const SV_THEME_KEY='series_vault_theme_v1';
const svSunSvg='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>';
const svMoonSvg='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>';
const svMediaLight=window.matchMedia?window.matchMedia('(prefers-color-scheme: light)'):null;
let svThemeMode='dark';
try{
 const savedTheme=localStorage.getItem(SV_THEME_KEY);
 if(savedTheme==='dark'||savedTheme==='light'||savedTheme==='auto')svThemeMode=savedTheme;
}catch(e){}
function svResolveTheme(mode){
 return mode==='auto'?(svMediaLight?.matches?'light':'dark'):mode;
}
function svApplyTheme(mode){
 if(mode==='dark'||mode==='light'||mode==='auto')svThemeMode=mode;
 try{localStorage.setItem(SV_THEME_KEY,svThemeMode)}catch(e){}
 const resolved=svResolveTheme(svThemeMode);
 modal.setAttribute('data-sv-theme',resolved);
 const icon=resolved==='dark'?svSunSvg:svMoonSvg;
 const label=resolved==='dark'?'Switch to Light Mode':'Switch to Dark Mode';
 const b1=$('#svThemeToggle'),b2=$('#svaThemeToggle'),b3=$('#svdThemeToggle'),b4=$('#svrThemeToggle'),b5=$('#svlThemeToggle');
 [b1,b2,b3,b4,b5].forEach(b=>{if(b){b.innerHTML=icon;b.title=label;b.setAttribute('aria-label',label)}});
 const tLabel=$('#svpThemeLabel');
 if(tLabel)tLabel.textContent=svThemeMode==='auto'?'Auto ('+(resolved==='dark'?'Dark':'Light')+')':(svThemeMode==='dark'?'Dark':'Light');
 $('#svThemeSeg')?.querySelectorAll('[data-theme]').forEach(btn=>btn.classList.toggle('active',btn.dataset.theme===svThemeMode));
}
function svToggleTheme(){
 const resolved=svResolveTheme(svThemeMode);
 svApplyTheme(resolved==='dark'?'light':'dark');
}
$('#svThemeToggle')?.addEventListener('click',svToggleTheme);
$('#svaThemeToggle')?.addEventListener('click',svToggleTheme);
$('#svdThemeToggle')?.addEventListener('click',svToggleTheme);
$('#svrThemeToggle')?.addEventListener('click',svToggleTheme);
$('#svThemeSeg')?.addEventListener('click',e=>{
 const btn=e.target.closest('[data-theme]');
 if(btn)svApplyTheme(btn.dataset.theme);
});
if(svMediaLight){
 const onSysTheme=()=>{if(svThemeMode==='auto')svApplyTheme('auto')};
 if(svMediaLight.addEventListener)svMediaLight.addEventListener('change',onSysTheme);
 else if(svMediaLight.addListener)svMediaLight.addListener(onSysTheme);
}
svApplyTheme(svThemeMode);

function svResetState(){
 try{activateSeriesSync(null)}catch(e){}
 try{svCloseSharePreview()}catch(e){}
 svGen++;
 syncUser=null;syncReady=false;syncBusy=false;syncAgain=false;clearTimeout(syncTimer);syncTimer=null;
 items=[];deletedIds={};lastSnapshot='[]';tab='all';query='';editing=null;detail=null;season=0;svShareState=null;
 rewardData={xp:0,claimed:{},history:[],daily:{},streak:0,owned:{},equippedBadge:''};
 svProfileData={name:'Player',avatar:''};
 try{editor.hidden=true;detailBox.hidden=true}catch(e){}
 if(typeof svListsReset==='function')svListsReset();
 try{svrgCache.clear();svrgCurrent=null;svrgFilterKey=null;svrgAutoLoaded=false;svrgShareSeq++;svrgShareState=null;svrgEpSheet.hidden=true;svrgShareSheet.hidden=true}catch(e){}
 modal.classList.remove('open','closing','sv-lists-mode'); modal.style.display='none';
 svThemeMode='dark'; modal.setAttribute('data-sv-theme','dark');
 [KEY,DELETED_KEY,REWARDS_KEY,SV_PROFILE_KEY,SV_THEME_KEY,'series_vault_lists_v1'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
 try{render()}catch(e){}
}
modal._svReset=svResetState;
window.__tkSeriesReset=svResetState;

})();
