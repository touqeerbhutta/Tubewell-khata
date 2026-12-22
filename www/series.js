/* SERIES VAULT — Fresh Edition */
(()=>{
'use strict';
const KEY='series_vault_pro_v1';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
let items=[],tab='all',query='',editing=null,detail=null,season=0;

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

let syncUser=null,syncReady=false,syncBusy=false,syncAgain=false,syncTimer=null;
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
 const uid=syncUser.id;
 try{
  const {data:row,error}=await sb.from('series_vault_sync')
   .select('items,deleted_ids').eq('user_id',uid).maybeSingle();
  if(error)throw error;
  if(!syncUser||syncUser.id!==uid)return;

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

  if(!syncUser||syncUser.id!==uid)return;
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
  console.warn('Series Vault cloud sync:',e.message||e);
 }finally{
  syncBusy=false;
  if(syncAgain){
   syncAgain=false;
   setTimeout(()=>syncNow(),300);
  }
 }
}

async function activateSeriesSync(user){
 if(!user){syncUser=null;syncReady=false;clearTimeout(syncTimer);return}
 if(syncUser?.id===user.id&&syncReady)return;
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
  <button class="sv-export" id="svExport" aria-label="Export backup"><svg viewBox="0 0 24 24"><path d="M12 15V3m-4 4 4-4 4 4"/><path d="M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/></svg></button>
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
    ? '<div class="sv-mark-done">✓ Fully Watched</div>'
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
 const draw=()=>{
 const seasons=Array.isArray(x.seasons)?x.seasons:[];
 if(season>=seasons.length)season=0;
 let s=seasons[season];
 $('#svDetailContent').innerHTML=`
 <div class="sv-detailhead"><button id="svDBack">‹ Library</button><button id="svDEdit">Edit</button></div>
 <div class="sv-detailhero">${x.poster?`<img src="${esc(x.poster)}" onerror="this.remove()">`:''}<div><small>${esc(x.type)} · ${esc(x.year||'')}</small><h2>${esc(x.name)}</h2><p>${esc(x.genre||'')}${x.platform?' · '+esc(x.platform):''}</p><b>★ ${x.rating||'Not rated'}/10</b></div></div>
 <div class="sv-detailstats"><b>${watched(x)} / ${total(x)}</b><small>Episodes watched · ${pct(x)}%</small></div>
 <div class="sv-seasonbar">${seasons.map((z,i)=>`<button data-season="${i}" class="${i===season?'active':''}">Season ${z.number}</button>`).join('')||'<span>No seasons added. Edit title to add seasons.</span>'}</div>
 ${s?`<h3>Season ${s.number} <small>${s.episodes.filter(Boolean).length}/${s.episodes.length} watched</small></h3>
 <div class="sv-episodes">${s.episodes.map((v,i)=>`<button data-episode="${i}" class="${v?'watched':''}"><small>EP</small><b>${i+1}</b><span>${v?'✓':'○'}</span></button>`).join('')}</div>
 <div class="sv-epactions"><button id="svAll">Mark all watched</button><button id="svNone">Reset season</button></div>`:''}
 <label class="sv-reviewlabel">Your review</label><p>${esc(x.note||'No personal notes yet.')}</p>`;
 $('#svDBack').onclick=()=>detailBox.hidden=true;
 $('#svDEdit').onclick=()=>{detailBox.hidden=true;form(x)};
 $('#svDetailContent').querySelectorAll('[data-season]').forEach(b=>b.onclick=()=>{season=+b.dataset.season;draw()});
 $('#svDetailContent').querySelectorAll('[data-episode]').forEach(b=>b.onclick=()=>{
  s.episodes[+b.dataset.episode]=!s.episodes[+b.dataset.episode];
  if(pct(x)===100&&total(x)>0)x.status='completed';
  save();draw()
 });
 $('#svAll')?.addEventListener('click',()=>{s.episodes.fill(true);if(pct(x)===100&&total(x)>0)x.status='completed';save();draw()});
 $('#svNone')?.addEventListener('click',()=>{s.episodes.fill(false);save();draw()});
 };
 draw();
}
$('#svExport').onclick=()=>{
 let blob=new Blob([JSON.stringify(items,null,2)],{type:'application/json'}),a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download='series-vault-backup.json';a.click();URL.revokeObjectURL(a.href);
};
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
 <button data-page="schedule"><span><svg viewBox="0 0 32 32"><rect x="5" y="5" width="22" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M5 12h22M11 3v5M21 3v5M9 17h14M9 22h9" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><path d="M2 9v17" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></span><small>Schedule</small></button>
 <button data-page="shows" class="selected"><span><svg viewBox="0 0 32 32"><rect x="4" y="5" width="24" height="17" rx="2.5" fill="currentColor"/><path d="M12 27h8M16 22v5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg></span><small>TV Shows</small></button>
 <button data-page="discover"><span><svg viewBox="0 0 32 32"><circle cx="14" cy="14" r="9" fill="none" stroke="currentColor" stroke-width="2.8"/><path d="m21 21 7 7" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg></span><small>Discover</small></button>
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
 modal.classList.remove('sv-analytics-mode','sv-special-mode','sv-profile-mode','sv-discover-mode','sv-schedule-mode','sv-scrolled');
 modal.scrollTop=0;
 svBottom.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.page===page));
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
 }else if(page==='schedule'){
  modal.classList.add('sv-schedule-mode');
  svScheduleOpen();
 }else{
  if(page==='watchlist')tab='planned';
  else tab='all';
  $('#svTabs').querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  render();
 }
}

let svPageOrder=['watchlist','schedule','shows','discover','stats','profile'];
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
$('#svaShare').onclick=()=>{
 const text='My Series Vault Stats\nShows: '+items.length+'\nEpisodes watched: '+items.reduce((n,x)=>n+watched(x),0)+'\nCompleted: '+items.filter(x=>x.status==='completed').length;
 if(navigator.share)navigator.share({title:'My Series Stats',text}).catch(()=>{});
 else if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>svAlert('Copied','Stats copied to clipboard.'));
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
 svsMyCache=null;
 if(btn){btn.disabled=true;btn.textContent='✓ Added';btn.classList.add('added')}
 if(typeof toast==='function')toast(show.name+' added to Watchlist');
}

/* ==========================================================================
   DISCOVER TAB — Real TVmaze Browse, Genre Filters, Search & 1-Tap Add
   ========================================================================== */
const svDiscover=document.createElement('section');
svDiscover.id='svDiscover';
svDiscover.innerHTML=`
 <div class="svx-head">
  <div><small>EXPLORE TVMAZE</small><h2>Discover</h2></div>
  <button class="sv-theme-btn" id="svdThemeToggle" type="button" aria-label="Toggle theme"></button>
 </div>
 <div class="svx-search">
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
  <input id="svdSearch" type="search" placeholder="Search TV shows, anime, dramas...">
  <button id="svdClear" type="button" aria-label="Clear search" hidden>✕</button>
 </div>
 <div class="svx-chips" id="svdGenres">
  <button type="button" data-genre="all" class="active">Popular</button>
  <button type="button" data-genre="Drama">Drama</button>
  <button type="button" data-genre="Action">Action</button>
  <button type="button" data-genre="Science-Fiction">Sci-Fi</button>
  <button type="button" data-genre="Comedy">Comedy</button>
  <button type="button" data-genre="Crime">Crime</button>
  <button type="button" data-genre="Thriller">Thriller</button>
  <button type="button" data-genre="Anime">Anime</button>
  <button type="button" data-genre="Horror">Horror</button>
 </div>
 <div id="svdSpot"></div>
 <div class="svx-sec"><b id="svdHeading">Top Rated</b><small id="svdCount"></small></div>
 <div id="svdGrid" class="svx-grid"></div>
`;
modal.querySelector('.sv-app').appendChild(svDiscover);

let svdPopularCache=null,svdGenre='all',svdQuery='',svdSearchItems=null,svdSearchTimer=null,svdShownList=[];
function svdSkeleton(){
 $('#svdSpot').innerHTML='<div class="svx-skel-hero"></div>';
 $('#svdGrid').innerHTML=Array.from({length:6},()=>'<div class="svx-skel-card"></div>').join('');
}
function svdRender(){
 const pool=svdQuery&&svdSearchItems?svdSearchItems:(svdPopularCache||[]);
 const filtered=svdQuery?pool:pool.filter(x=>{
  if(svdGenre==='all')return true;
  if(svdGenre==='Anime')return x.type==='Animation'||(x.genres||[]).includes('Anime');
  return (x.genres||[]).includes(svdGenre);
 });
 svdShownList=filtered.slice(0,30);
 const spot=$('#svdSpot'),grid=$('#svdGrid');
 $('#svdHeading').textContent=svdQuery?'Search Results':(svdGenre==='all'?'Top Rated':(svdGenre==='Science-Fiction'?'Sci-Fi':svdGenre));
 $('#svdCount').textContent=svdShownList.length?svdShownList.length+' shows':'';

 if(!svdShownList.length){
  spot.innerHTML='';
  grid.innerHTML=`<div class="svx-empty"><b>No shows found</b><p>${svdQuery?'Try another title or clear your search.':'Check your connection and try again.'}</p>${!svdPopularCache?'<button type="button" id="svdRetry">Retry</button>':''}</div>`;
  $('#svdRetry')?.addEventListener('click',()=>svdLoadPopular(true));
  return;
 }

 const featured=!svdQuery?svdShownList[0]:null;
 const rest=featured?svdShownList.slice(1):svdShownList;

 if(featured){
  const inLib=svInLibrary(featured.name);
  const bg=featured.image?.original||featured.image?.medium||'';
  const sumText=svStripHtml(featured.summary).slice(0,120);
  const year=(featured.premiered||'').slice(0,4);
  const rating=featured.rating?.average;
  spot.innerHTML=`<article class="svx-spot">
   ${bg?`<img src="${esc(bg)}" alt="" onerror="this.remove()">`:''}
   <div class="svx-spot-shade"></div>
   <div class="svx-spot-body">
    <div class="svx-spot-meta">
     ${rating?`<span class="svx-rate">★ ${rating.toFixed(1)}</span>`:''}
     <span>${esc(year||'')}${featured.genres?.length?' · '+esc(featured.genres.slice(0,2).join(', ')):''}</span>
    </div>
    <h3>${esc(featured.name)}</h3>
    ${sumText?`<p>${esc(sumText)}${sumText.length>=120?'…':''}</p>`:''}
    <button type="button" class="svx-add-btn${inLib?' added':''}" data-add-idx="0" ${inLib?'disabled':''}>${inLib?'✓ In Library':'＋ Add to Watchlist'}</button>
   </div>
  </article>`;
 }else{
  spot.innerHTML='';
 }

 grid.innerHTML=rest.map((x,i)=>{
  const idx=featured?i+1:i;
  const inLib=svInLibrary(x.name);
  const poster=x.image?.medium||x.image?.original||'';
  const year=(x.premiered||'').slice(0,4);
  const rating=x.rating?.average;
  return `<article class="svx-card">
   <div class="svx-poster">
    ${poster?`<img src="${esc(poster)}" alt="" loading="lazy" onerror="this.remove()">`:''}
    <span>${esc((x.name||'S')[0].toUpperCase())}</span>
    ${rating?`<em class="svx-badge">★ ${rating.toFixed(1)}</em>`:''}
   </div>
   <div class="svx-body">
    <b>${esc(x.name)}</b>
    <small>${esc(year||'TV')}${x.genres?.length?' · '+esc(x.genres[0]):''}</small>
    <button type="button" class="svx-add-btn sm${inLib?' added':''}" data-add-idx="${idx}" ${inLib?'disabled':''}>${inLib?'✓ Added':'＋ Add'}</button>
   </div>
  </article>`;
 }).join('');
}
async function svdLoadPopular(force){
 if(svdPopularCache&&!force){svdRender();return}
 svdSkeleton();
 try{
  const r=await fetch('https://api.tvmaze.com/shows?page=0');
  if(!r.ok)throw new Error('HTTP '+r.status);
  const data=await r.json();
  svdPopularCache=data
   .filter(x=>x&&x.name&&x.image?.medium)
   .sort((a,b)=>(Number(b.rating?.average)||0)-(Number(a.rating?.average)||0));
  svdRender();
 }catch(e){
  $('#svdSpot').innerHTML='';
  $('#svdGrid').innerHTML=`<div class="svx-empty"><b>Could not load shows</b><p>Check your internet connection and tap Retry.</p><button type="button" id="svdRetry">Retry</button></div>`;
  $('#svdRetry')?.addEventListener('click',()=>svdLoadPopular(true));
 }
}
async function svdRunSearch(q){
 $('#svdGrid').innerHTML=Array.from({length:6},()=>'<div class="svx-skel-card"></div>').join('');
 $('#svdSpot').innerHTML='';
 try{
  const r=await fetch('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(q));
  if(!r.ok)throw new Error('HTTP '+r.status);
  const data=await r.json();
  if(q!==svdQuery)return;
  svdSearchItems=data.map(x=>x.show).filter(Boolean);
  svdRender();
 }catch(e){
  if(q!==svdQuery)return;
  $('#svdGrid').innerHTML=`<div class="svx-empty"><b>Search failed</b><p>Check your internet connection and try again.</p></div>`;
 }
}
function svDiscoverOpen(){
 if(!svdPopularCache&&!svdQuery)svdLoadPopular(false);
 else svdRender();
}
$('#svdSearch').addEventListener('input',e=>{
 const val=e.target.value.trim();
 svdQuery=val;
 $('#svdClear').hidden=!val;
 clearTimeout(svdSearchTimer);
 if(!val){svdSearchItems=null;svdLoadPopular(false);return}
 svdSearchTimer=setTimeout(()=>svdRunSearch(val),380);
});
$('#svdClear').addEventListener('click',()=>{
 $('#svdSearch').value='';
 svdQuery='';
 svdSearchItems=null;
 $('#svdClear').hidden=true;
 svdLoadPopular(false);
});
$('#svdGenres').addEventListener('click',e=>{
 const b=e.target.closest('[data-genre]');
 if(!b)return;
 svdGenre=b.dataset.genre;
 svdQuery='';
 svdSearchItems=null;
 $('#svdSearch').value='';
 $('#svdClear').hidden=true;
 $('#svdGenres').querySelectorAll('[data-genre]').forEach(x=>x.classList.toggle('active',x===b));
 if(svdPopularCache)svdRender();else svdLoadPopular(false);
});
svDiscover.addEventListener('click',e=>{
 const b=e.target.closest('[data-add-idx]');
 if(!b)return;
 const show=svdShownList[Number(b.dataset.addIdx)];
 if(show)svQuickAddShow(show,b);
});

/* ==========================================================================
   SCHEDULE TAB — Upcoming Episodes (My Shows + Today on TV)
   ========================================================================== */
const svSchedule=document.createElement('section');
svSchedule.id='svSchedule';
svSchedule.innerHTML=`
 <div class="svx-head">
  <div><small>UPCOMING EPISODES</small><h2>Schedule</h2></div>
  <div class="sv-head-actions">
   <button class="sv-theme-btn" id="svsRefresh" type="button" aria-label="Refresh schedule"><svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg></button>
   <button class="sv-theme-btn" id="svsThemeToggle" type="button" aria-label="Toggle theme"></button>
  </div>
 </div>
 <div class="svx-seg" id="svsMode">
  <button type="button" data-smode="mine" class="active">My Shows</button>
  <button type="button" data-smode="tv">Today on TV</button>
 </div>
 <div class="svx-chips" id="svsDays" hidden></div>
 <div id="svsList" class="svx-sched-list"></div>
`;
modal.querySelector('.sv-app').appendChild(svSchedule);

let svsMode='mine',svsDayOffset=0,svsTvCache={},svsMyCache=null,svsShowIdCache={},svsTvList=[];
function svsDateStr(offset){
 const d=new Date();
 d.setDate(d.getDate()+offset);
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function svsDayLabel(airdate){
 if(!airdate)return '';
 const today=svsDateStr(0);
 const tom=svsDateStr(1);
 const yest=svsDateStr(-1);
 if(airdate===today)return 'Today';
 if(airdate===tom)return 'Tomorrow';
 if(airdate===yest)return 'Yesterday';
 const diff=Math.round((new Date(airdate+'T00:00:00')-new Date(today+'T00:00:00'))/86400000);
 if(diff>1&&diff<=14)return 'In '+diff+' days';
 try{return new Date(airdate+'T00:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}catch(e){return airdate}
}
function svsRenderDays(){
 const labels=[-1,0,1,2,3];
 $('#svsDays').innerHTML=labels.map(off=>{
  const d=new Date();d.setDate(d.getDate()+off);
  const txt=off===-1?'Yesterday':off===0?'Today':off===1?'Tomorrow':d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric'});
  return `<button type="button" data-doff="${off}" class="${off===svsDayOffset?'active':''}">${txt}</button>`;
 }).join('');
}
function svsSkel(){
 $('#svsList').innerHTML=Array.from({length:5},()=>'<div class="svx-skel-row"></div>').join('');
}
async function svsLoadMine(force){
 if(svsMyCache&&!force){svsRenderMine(svsMyCache);return}
 const targets=items.filter(x=>x.status==='watching'||x.status==='planned').slice(0,18);
 if(!targets.length){
  $('#svsList').innerHTML=`<div class="svx-empty"><b>No active shows yet</b><p>Add shows to Watching or Watchlist to track upcoming episodes here, or switch to Today on TV.</p><button type="button" id="svsGoTv">Browse Today on TV</button></div>`;
  $('#svsGoTv')?.addEventListener('click',()=>{svsMode='tv';svsSyncMode();svsLoadTv(false)});
  return;
 }
 svsSkel();
 const upcoming=[];
 try{
  for(const item of targets){
   let tid=item.tvmazeId||svsShowIdCache[item.id]||null;
   if(!tid){
    const r=await fetch('https://api.tvmaze.com/singlesearch/shows?q='+encodeURIComponent(item.name));
    if(r.ok){
     const s=await r.json();
     if(s?.id){tid=s.id;svsShowIdCache[item.id]=tid}
    }
   }
   if(!tid)continue;
   const r2=await fetch(`https://api.tvmaze.com/shows/${tid}?embed=nextepisode`);
   if(!r2.ok)continue;
   const full=await r2.json();
   const next=full?._embedded?.nextepisode;
   if(next&&next.airdate){
    upcoming.push({
     show:full,
     ep:next,
     localName:item.name,
     poster:item.poster||full.image?.medium||''
    });
   }
  }
  upcoming.sort((a,b)=>String(a.ep.airdate).localeCompare(String(b.ep.airdate)));
  svsMyCache=upcoming;
  svsRenderMine(upcoming);
 }catch(e){
  $('#svsList').innerHTML=`<div class="svx-empty"><b>Could not load schedule</b><p>Check your internet connection and tap Refresh.</p></div>`;
 }
}
function svsRenderMine(list){
 if(!list.length){
  $('#svsList').innerHTML=`<div class="svx-empty"><b>All caught up!</b><p>No upcoming episode dates announced yet for your Watching/Watchlist titles.</p><button type="button" id="svsGoTv">See Today on TV</button></div>`;
  $('#svsGoTv')?.addEventListener('click',()=>{svsMode='tv';svsSyncMode();svsLoadTv(false)});
  return;
 }
 $('#svsList').innerHTML=list.map(row=>{
  const badge=svsDayLabel(row.ep.airdate);
  const isToday=badge==='Today';
  const net=row.show.network?.name||row.show.webChannel?.name||'';
  return `<article class="svx-sched-card">
   <div class="svx-sched-poster">${row.poster?`<img src="${esc(row.poster)}" alt="" loading="lazy" onerror="this.remove()">`:`<span>${esc((row.localName||'S')[0].toUpperCase())}</span>`}</div>
   <div class="svx-sched-info">
    <div class="svx-sched-top"><b>${esc(row.localName)}</b><em class="svx-when${isToday?' today':''}">${esc(badge)}</em></div>
    <p>S${row.ep.season||'?'} · E${row.ep.number||'?'}${row.ep.name?' — '+esc(row.ep.name):''}</p>
    <small>${esc(row.ep.airtime||'')}${row.ep.airtime&&net?' · ':''}${esc(net)}${!row.ep.airtime&&!net?esc(row.ep.airdate):''}</small>
   </div>
  </article>`;
 }).join('');
}
async function svsLoadTv(force){
 const dateKey=svsDateStr(svsDayOffset);
 if(svsTvCache[dateKey]&&!force){svsRenderTv(svsTvCache[dateKey]);return}
 svsSkel();
 try{
  const r=await fetch('https://api.tvmaze.com/schedule?country=US&date='+dateKey);
  if(!r.ok)throw new Error('HTTP '+r.status);
  const data=await r.json();
  const seen=new Set();
  const clean=data
   .filter(ep=>{const id=ep?.show?.id;if(!id||seen.has(id)||!ep.show.image?.medium)return false;seen.add(id);return true})
   .sort((a,b)=>(Number(b.show.rating?.average)||0)-(Number(a.show.rating?.average)||0))
   .slice(0,30);
  svsTvCache[dateKey]=clean;
  svsRenderTv(clean);
 }catch(e){
  $('#svsList').innerHTML=`<div class="svx-empty"><b>Could not load TV schedule</b><p>Check your internet connection and tap Refresh.</p></div>`;
 }
}
function svsRenderTv(list){
 svsTvList=list;
 if(!list.length){
  $('#svsList').innerHTML=`<div class="svx-empty"><b>No listings for this day</b><p>Try picking another date above.</p></div>`;
  return;
 }
 $('#svsList').innerHTML=list.map((ep,i)=>{
  const s=ep.show;
  const inLib=svInLibrary(s.name);
  const poster=s.image?.medium||'';
  const net=s.network?.name||s.webChannel?.name||'';
  return `<article class="svx-sched-card">
   <div class="svx-sched-poster">${poster?`<img src="${esc(poster)}" alt="" loading="lazy" onerror="this.remove()">`:`<span>${esc((s.name||'S')[0].toUpperCase())}</span>`}</div>
   <div class="svx-sched-info">
    <div class="svx-sched-top"><b>${esc(s.name)}</b><em class="svx-when">${esc(ep.airtime||'TBA')}</em></div>
    <p>S${ep.season||'?'} · E${ep.number||'?'}${ep.name?' — '+esc(ep.name):''}</p>
    <div class="svx-sched-foot">
     <small>${esc(net||'TV')}${s.rating?.average?' · ★ '+s.rating.average.toFixed(1):''}</small>
     <button type="button" class="svx-mini-add${inLib?' added':''}" data-tv-idx="${i}" ${inLib?'disabled':''}>${inLib?'✓ Added':'＋ Add'}</button>
    </div>
   </div>
  </article>`;
 }).join('');
}
function svsSyncMode(){
 $('#svsMode').querySelectorAll('[data-smode]').forEach(b=>b.classList.toggle('active',b.dataset.smode===svsMode));
 $('#svsDays').hidden=svsMode!=='tv';
 if(svsMode==='tv')svsRenderDays();
}
function svScheduleOpen(){
 svsSyncMode();
 if(svsMode==='mine')svsLoadMine(false);
 else svsLoadTv(false);
}
$('#svsMode').addEventListener('click',e=>{
 const b=e.target.closest('[data-smode]');
 if(!b||b.dataset.smode===svsMode)return;
 svsMode=b.dataset.smode;
 svScheduleOpen();
});
$('#svsDays').addEventListener('click',e=>{
 const b=e.target.closest('[data-doff]');
 if(!b)return;
 svsDayOffset=Number(b.dataset.doff);
 svsRenderDays();
 svsLoadTv(false);
});
$('#svsRefresh').addEventListener('click',()=>{
 if(svsMode==='mine')svsLoadMine(true);
 else svsLoadTv(true);
});
svSchedule.addEventListener('click',e=>{
 const b=e.target.closest('[data-tv-idx]');
 if(!b)return;
 const ep=svsTvList[Number(b.dataset.tvIdx)];
 if(ep?.show)svQuickAddShow(ep.show,b);
});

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
 const b1=$('#svThemeToggle'),b2=$('#svaThemeToggle'),b3=$('#svdThemeToggle'),b4=$('#svsThemeToggle');
 [b1,b2,b3,b4].forEach(b=>{if(b){b.innerHTML=icon;b.title=label;b.setAttribute('aria-label',label)}});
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
$('#svsThemeToggle')?.addEventListener('click',svToggleTheme);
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

})();
