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
 <button class="sv-back" id="svClose">‹</button>
 <div><small>YOUR PERSONAL LIBRARY</small><h1>Series <span>Vault</span></h1></div>
 <button class="sv-export" id="svExport">⇩</button>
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
 <div class="sv-search">⌕ <input id="svSearch" placeholder="Search your library..."></div>
 <button id="svAdd" class="sv-add">＋ Add title</button>
</div>
<nav class="sv-tabs" id="svTabs"><button type="button" id="svTabToggle" class="sv-tab-toggle">☷ Filters</button>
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
  <div class="sv-edithead"><b id="svFormTitle">Add to library</b><button id="svCancel">✕</button></div>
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
 <div class="sv-detailbox" id="svDetailContent"></div>
</div>`;
document.body.appendChild(modal);

const editor=$('#svEditor'),detailBox=$('#svDetail');
function open(){modal.style.display='block';modal.classList.remove('closing');modal.classList.add('open');render()}
function close(){
 if(!editor.hidden){editor.hidden=true;return}
 if(!detailBox.hidden){detailBox.hidden=true;return}
 modal.classList.add('closing');
 setTimeout(()=>{if(modal.classList.contains('closing')){modal.classList.remove('open','closing');modal.style.display='none';editing=null;detail=null}},230);
}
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
  $('#svType').value='Series';
  $('#svAutoResults').innerHTML='';
  msg.textContent='✓ Details filled. Review them and press Save title.';
 }catch(e){
  msg.textContent='Series found, but episode details could not load. You can still enter them manually.';
  console.warn('Series episodes:',e);
 }
};

function form(x){
 editing=x?.id||null;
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
 if(!name)return alert('Title name enter karo.');
 let old=items.find(x=>x.id===editing);
 if(!old&&items.some(x=>x.name.toLowerCase()===name.toLowerCase()))return alert('Ye title pehle se library mein hai.');
 let nums=$('#svSeasons').value.split(',').map(v=>parseInt(v.trim())).filter(v=>Number.isFinite(v)&&v>0&&v<=300);
 let seasons=nums.map((n,i)=>({number:i+1,episodes:Array.from({length:n},(_,j)=>old?.seasons?.[i]?.episodes?.[j]===true)}));
 if(old&&old.seasons)seasons=seasons.map((s,i)=>({...s,episodes:s.episodes.map((v,j)=>old.seasons[i]?.episodes[j]===true)}));
 let x=old||{id:id(),created:Date.now(),favorite:false};
 Object.assign(x,{name,type:$('#svType').value,status:$('#svStatus').value,poster:$('#svPoster').value.trim(),genre:$('#svGenre').value.trim(),platform:$('#svPlatform').value.trim(),year:$('#svYear').value,rating:Math.min(10,Math.max(0,Number($('#svRating').value)||0)),seasons,note:$('#svNote').value.trim(),updated:Date.now()});
 if(!old)items.unshift(x);
 editor.hidden=true;save();
};
$('#svDelete').onclick=()=>{
 if(!editing||!confirm('Is title ko delete karna hai?'))return;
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
  <div class="sv-poster">${x.poster?`<img src="${esc(x.poster)}" onerror="this.remove()">`:''}<span>${esc(x.name[0]?.toUpperCase()||'S')}</span><button class="sv-heart" data-act="fav">${x.favorite?'♥':'♡'}</button></div>
  <div class="sv-cardbody"><div class="sv-cardtop"><span>${esc(x.type)}${x.year?' · '+esc(x.year):''}</span><button data-act="edit">•••</button></div>
   <b>${esc(x.name)}</b><small>${esc(x.genre||x.platform||'')}</small>
   ${x.rating?`<div class="sv-rating">★ ${x.rating}/10</div>`:''}
   <div class="sv-progress"><div style="width:${pct(x)}%"></div></div>
   <small>${watched(x)} / ${total(x)} episodes · ${pct(x)}%</small>
   <button class="sv-open" data-act="open">View seasons →</button>
   ${pct(x)===100&&total(x)>0
    ? '<div class="sv-mark-done">✓ Fully Watched</div>'
    : '<button class="sv-mark-all" data-act="all-watched">✓ Mark All Watched</button>'}
  </div>
 </article>`).join(''):`<div class="sv-empty"><div>✦</div><b>Your library is waiting</b><p>Add your first series, anime or movie.</p><button id="svEmptyAdd">＋ Add your first title</button></div>`;
 $('#svEmptyAdd')?.addEventListener('click',()=>form());
}
$('#svList').onclick=e=>{
 let card=e.target.closest('[data-id]');if(!card)return;
 let x=items.find(z=>z.id===card.dataset.id);if(!x)return;
 let act=e.target.closest('[data-act]')?.dataset.act;
 if(act==='fav'){x.favorite=!x.favorite;save()}
 else if(act==='edit')form(x);
 else if(act==='all-watched'){
  if(!total(x))return alert('Pehle series ke season aur episode details add karo.');
  if(!confirm('Is series ke tamam episodes watched mark kar dein?'))return;
  x.seasons.forEach(z=>z.episodes.fill(true));
  x.status='completed';
  save();
 }
 else if(act==='open')showDetail(x);
};
function showDetail(x){
 detail=x;season=0;detailBox.hidden=false;
 const draw=()=>{
 let s=x.seasons[season];
 $('#svDetailContent').innerHTML=`
 <div class="sv-detailhead"><button id="svDBack">‹ Library</button><button id="svDEdit">Edit</button></div>
 <div class="sv-detailhero">${x.poster?`<img src="${esc(x.poster)}">`:''}<div><small>${esc(x.type)} · ${esc(x.year||'')}</small><h2>${esc(x.name)}</h2><p>${esc(x.genre||'')}${x.platform?' · '+esc(x.platform):''}</p><b>★ ${x.rating||'Not rated'}/10</b></div></div>
 <div class="sv-detailstats"><b>${watched(x)} / ${total(x)}</b><small>Episodes watched · ${pct(x)}%</small></div>
 <div class="sv-seasonbar">${x.seasons.map((z,i)=>`<button data-season="${i}" class="${i===season?'active':''}">Season ${z.number}</button>`).join('')||'<span>No seasons added. Edit title to add seasons.</span>'}</div>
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
  save();showDetail(x)
 });
 $('#svAll')?.addEventListener('click',()=>{s.episodes.fill(true);save();showDetail(x)});
 $('#svNone')?.addEventListener('click',()=>{s.episodes.fill(false);save();showDetail(x)});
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
})();
