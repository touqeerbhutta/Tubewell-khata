(()=>{
  'use strict';
  const STORE='cloudspace_secret_vault_v1';
  const SET_KEY='cloudspace_secret_vault_settings_v1';
  const enc=new TextEncoder(), dec=new TextDecoder();
  let key=null, notes=[], passwords=[], createdAt=null, section='home';
  let noteSearch='', passSearch='', noteFilter='all', passFilter='all';
  let editing=null, expanded=new Set(), revealed=new Set(), revealTimers={};
  let settings={theme:'system',autoLock:5};
  let cloudState='idle', lastActivity=Date.now(), idleTimer=null, toastTimer=null, syncChain=Promise.resolve();

  try{
    const s=JSON.parse(localStorage.getItem(SET_KEY)||'null');
    if(s){
      if(['system','light','dark'].includes(s.theme))settings.theme=s.theme;
      if([0,1,5,15].includes(Number(s.autoLock)))settings.autoLock=Number(s.autoLock);
    }
  }catch(_){}
  const saveSettings=()=>{try{localStorage.setItem(SET_KEY,JSON.stringify(settings))}catch(_){}};

  /* ---------- icons ---------- */
  const I={
    home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.7V20h13V9.7"/><path d="M9.5 20v-5.5h5V20"/>',
    notes:'<rect x="5" y="3" width="14" height="18" rx="3.5"/><path d="M9 8h6M9 12h6M9 16h3.5"/>',
    key:'<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8-8M16 7l2.5 2.5M13.5 9.5 16 12"/>',
    settings:'<path d="M4 7h9M18 7h2M4 12h3M11 12h9M4 17h11M20 17h0"/><circle cx="15.5" cy="7" r="2.2"/><circle cx="9" cy="12" r="2.2"/><circle cx="17.5" cy="17" r="2.2"/>',
    lock:'<rect x="5" y="11" width="14" height="10" rx="3.2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    shield:'<path d="M12 3 5 6v5c0 4.4 2.9 8.3 7 9.5 4.1-1.2 7-5.1 7-9.5V6l-7-3Z"/><path d="m9 12 2.2 2.2L15.2 10"/>',
    shieldPlain:'<path d="M12 3 5 6v5c0 4.4 2.9 8.3 7 9.5 4.1-1.2 7-5.1 7-9.5V6l-7-3Z"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.2 4.2"/>',
    star:'<path d="m12 3.8 2.6 5.2 5.7.8-4.1 4 1 5.7-5.2-2.7-5.2 2.7 1-5.7-4.1-4 5.7-.8L12 3.8Z"/>',
    copy:'<rect x="8" y="8" width="11" height="12" rx="2.6"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v9A2.5 2.5 0 0 0 6.5 18H8"/>',
    eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff:'<path d="m4 4 16 16"/><path d="M9.9 5.8A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.4 3.3M6.3 7.5A16.6 16.6 0 0 0 2.5 12S6 18.5 12 18.5c1.2 0 2.3-.25 3.3-.65"/><path d="M9.8 9.8a3 3 0 0 0 4.4 4.4"/>',
    check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    trash:'<path d="M4 7h16M9 7V4.8h6V7M6.5 7l.9 12.2h9.2L17.5 7M10 11v5M14 11v5"/>',
    edit:'<path d="M4 20h4.2L19 9.2 14.8 5 4 15.8V20Z"/><path d="m13 6.8 4.2 4.2"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',
    refresh:'<path d="M20 12a8 8 0 1 1-2.35-5.65"/><path d="M20 4v5h-5"/>',
    download:'<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 20h14"/>',
    upload:'<path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M5 20h14"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon:'<path d="M20.5 13.2A8.5 8.5 0 1 1 10.8 3.5a6.8 6.8 0 0 0 9.7 9.7Z"/>',
    cloud:'<path d="M17.5 19H7a4.3 4.3 0 0 1-.7-8.55A5.8 5.8 0 0 1 17.8 9.6 4.7 4.7 0 0 1 17.5 19Z"/>',
    sparkles:'<path d="m12 3 1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7L12 3ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
    alert:'<path d="M12 4 3 20h18L12 4Z"/><path d="M12 10v4M12 17.2v.1"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8.2v.1"/>',
    clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>'
  };
  const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]||''}</svg>`;
  const icon=(n,cls='')=>`<span class="vt-ico ${cls}">${svg(n)}</span>`;

  /* ---------- crypto / storage ---------- */
  const b64=b=>{let s='';for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s)};
  const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const random=n=>crypto.getRandomValues(new Uint8Array(n));
  const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const derive=async(password,salt)=>{
    const material=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  };
  const seal=async(k,obj)=>{
    const iv=random(12), plain=enc.encode(JSON.stringify(obj));
    const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,plain);
    return {iv:b64(iv),data:b64(new Uint8Array(data))};
  };
  const openSeal=async(k,box)=>{
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(box.iv)},k,un64(box.data));
    return JSON.parse(dec.decode(plain));
  };
  const read=()=>{try{return JSON.parse(localStorage.getItem(STORE)||'null')}catch(_){return null}};
  const canCloud=()=>typeof sb!=='undefined'&&sb&&sb.auth&&sb.from;
  const cloudUser=async()=>{if(!canCloud())throw Error('Cloud unavailable');const {data,error}=await sb.auth.getUser();if(error)throw error;if(!data.user)throw Error('Login required');return data.user};
  const cloudSave=async()=>{
    const u=await cloudUser(), payload=read();
    if(!payload)throw Error('Nothing to back up');
    const {error}=await sb.from('vault_backup').upsert({user_id:u.id,encrypted_payload:payload,format_version:1,updated_at:new Date().toISOString()},{onConflict:'user_id'});
    if(error)throw error;
  };
  const cloudLoad=async()=>{
    const u=await cloudUser();
    const {data,error}=await sb.from('vault_backup').select('encrypted_payload').eq('user_id',u.id).maybeSingle();
    if(error)throw error;
    return data?.encrypted_payload||null;
  };
  const cloudDelete=async()=>{const u=await cloudUser();const {error}=await sb.from('vault_backup').delete().eq('user_id',u.id);if(error)throw error};

  /* ---------- ui helpers ---------- */
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const askConfirm=(msg,title='Confirm',ok='Confirm',danger=false)=>{
    if(typeof window.tkConfirm==='function')return Promise.resolve(window.tkConfirm(msg,{title,ok,cancel:'Cancel',danger})).then(v=>!!v);
    return Promise.resolve(window.confirm(title+'\n\n'+msg));
  };
  const alertMsg=(title,msg)=>typeof window.tkAlert==='function'?Promise.resolve(window.tkAlert(title,msg)):Promise.resolve(window.alert(title+'\n\n'+msg));

  const modal=document.createElement('div');
  modal.id='vaultModal'; modal.className='vt'; modal.hidden=true;
  modal.innerHTML='<div class="vt-shell"><div class="vt-screen" id="vaultBody"></div><div class="vt-toast" id="vaultToast" role="status" aria-live="polite"></div></div>';
  document.body.appendChild(modal);
  const body=modal.querySelector('#vaultBody');
  const toastEl=modal.querySelector('#vaultToast');
  const toast=(msg)=>{
    if(!toastEl)return;
    toastEl.innerHTML=icon('check')+'<span>'+esc(msg)+'</span>';
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>toastEl.classList.remove('on'),2000);
  };

  /* ---------- theme ---------- */
  const mqDark=window.matchMedia?window.matchMedia('(prefers-color-scheme: dark)'):null;
  const resolvedTheme=()=>settings.theme==='light'||settings.theme==='dark'?settings.theme:(mqDark&&mqDark.matches?'dark':'light');
  const themeIcon=()=>svg(resolvedTheme()==='dark'?'sun':'moon');
  const applyTheme=()=>{modal.dataset.vt=resolvedTheme()};
  const updateThemeButtons=()=>{
    modal.querySelectorAll('[data-auth-theme] .vt-ico').forEach(el=>{el.innerHTML=themeIcon()});
  };
  const cycleTheme=()=>{
    const order=['system','light','dark'];
    settings.theme=order[(order.indexOf(settings.theme)+1)%order.length];
    saveSettings(); applyTheme(); updateThemeButtons();
    if(section==='settings'&&key)body.querySelectorAll('[data-set-theme]').forEach(x=>x.classList.toggle('on',x.dataset.setTheme===settings.theme));
    const label=settings.theme==='system'?'Automatic':settings.theme==='light'?'Light':'Dark';
    toast('Theme: '+label);
  };
  if(mqDark){
    try{mqDark.addEventListener('change',()=>{if(settings.theme==='system'){applyTheme();updateThemeButtons()}})}catch(_){}
  }
  applyTheme();

  /* ---------- password helpers ---------- */
  const strength=p=>{
    if(!p)return {score:0,tone:'empty',label:'No password'};
    let s=0;
    if(p.length>=8)s++; if(p.length>=12)s++; if(p.length>=16)s++;
    if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++;
    if(/\d/.test(p))s++;
    if(/[^A-Za-z0-9]/.test(p))s++;
    if(p.length<8||s<=2)return {score:1,tone:'weak',label:'Weak'};
    if(s===3)return {score:2,tone:'fair',label:'Fair'};
    if(s===4)return {score:3,tone:'good',label:'Good'};
    return {score:4,tone:'strong',label:'Strong'};
  };
  const duplicateMap=()=>{const m={};passwords.forEach(p=>{if(p.secret)m[p.secret]=(m[p.secret]||0)+1});return m};
  const generatePassword=(len=18)=>{
    const sets=['ABCDEFGHJKLMNPQRSTUVWXYZ','abcdefghijkmnopqrstuvwxyz','23456789','!@#$%^&*-_=+?'];
    const all=sets.join(''); const out=[];
    sets.forEach(set=>out.push(set[random(1)[0]%set.length]));
    while(out.length<len)out.push(all[random(1)[0]%all.length]);
    for(let i=out.length-1;i>0;i--){const j=random(1)[0]%(i+1);[out[i],out[j]]=[out[j],out[i]]}
    return out.join('');
  };
  const copyText=async text=>{
    try{await navigator.clipboard.writeText(text);return true}catch(_){}
    try{
      const ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok;
    }catch(_){return false}
  };
  const fmtDate=iso=>{
    const d=new Date(iso); if(isNaN(d.getTime()))return '';
    const now=new Date(), sameYear=d.getFullYear()===now.getFullYear();
    try{return d.toLocaleDateString(undefined,{month:'short',day:'numeric',...(sameYear?{}:{year:'numeric'})})}catch(_){return d.toLocaleDateString()}
  };
  const fmtTime=iso=>{const d=new Date(iso);if(isNaN(d.getTime()))return '';try{return d.toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}catch(_){return d.toLocaleString()}};

  const normalizeData=data=>{
    const now=new Date().toISOString();
    const srcNotes=Array.isArray(data?.notes)?data.notes:[];
    const srcPass=Array.isArray(data?.passwords)?data.passwords:[];
    notes=srcNotes.map(n=>({id:n.id||uid(),title:String(n.title||''),text:String(n.text||''),date:n.date||now,updatedAt:n.updatedAt||n.date||null,fav:!!n.fav}));
    passwords=srcPass.map(p=>({id:p.id||uid(),site:String(p.site||''),username:String(p.username||''),secret:String(p.secret||''),date:p.date||now,updatedAt:p.updatedAt||p.date||null,fav:!!p.fav}));
    createdAt=data?.createdAt||now;
  };

  /* ---------- cloud state ---------- */
  const cloudMeta=()=>{
    if(cloudState==='syncing')return {tone:'accent',text:'Syncing encrypted backup…',row:'Encrypting and uploading to Cloud Space…'};
    if(cloudState==='synced')return {tone:'green',text:'Backed up to Cloud Space',row:'Your encrypted backup is up to date'};
    if(cloudState==='error')return {tone:'red',text:'Cloud sync failed — saved locally',row:'Saved on this device. Check login / internet.'};
    if(cloudState==='local')return {tone:'gray',text:'Saved on this device',row:'Cloud Space is unavailable right now'};
    return {tone:'gray',text:'Waiting for first change',row:'Changes sync automatically when online'};
  };
  const refreshCloudUI=()=>{
    const m=cloudMeta();
    const s=modal.querySelector('#cloudStatus'); if(s)s.textContent=m.row;
    const r=modal.querySelector('#cloudRow'); if(r){r.dataset.tone=m.tone;}
    const i=modal.querySelector('#cloudIco'); if(i){i.dataset.tone=m.tone;}
    const i2=modal.querySelector('#cloudIco2'); if(i2){i2.textContent=m.text;}
  };
  const setCloud=state=>{cloudState=state;refreshCloudUI()};
  const startCloudSync=()=>{
    const p=syncChain.catch(()=>{}).then(()=>cloudSave()).then(()=>{setCloud('synced')}).catch(e=>{console.warn('Vault cloud sync:',e);setCloud(canCloud()?'error':'local')});
    syncChain=p; return p;
  };
  const cloudAutoSync=()=>{
    if(!canCloud()){setCloud('local');return Promise.resolve()}
    setCloud('syncing');
    return startCloudSync();
  };
  const persist=async()=>{
    const old=read();
    if(!old?.salt)throw Error('Vault data missing');
    if(!key)throw Error('Vault is locked');
    const box=await seal(key,{notes,passwords,createdAt:createdAt||old.createdAt||new Date().toISOString()});
    localStorage.setItem(STORE,JSON.stringify({version:1,salt:old.salt,...box}));
    return cloudAutoSync();
  };

  /* ---------- auto lock ---------- */
  const touch=()=>{if(!key)return;lastActivity=Date.now();armAutoLock()};
  function armAutoLock(){
    clearTimeout(idleTimer);
    const mins=Number(settings.autoLock)||0;
    if(!key||!mins)return;
    idleTimer=setTimeout(()=>{if(key){lock();toast('Vault locked automatically')}},mins*60000);
  }
  const clearReveals=()=>{
    revealed.clear();
    Object.values(revealTimers).forEach(t=>clearTimeout(t));
    revealTimers={};
  };
  function lock(){
    clearTimeout(idleTimer); clearReveals();
    key=null;notes=[];passwords=[];createdAt=null;section='home';editing=null;
    noteSearch='';passSearch='';noteFilter='all';passFilter='all';expanded.clear();cloudState='idle';
    showUnlock();
  }

  /* ---------- auth screens ---------- */
  const authShell=(inner,extra='')=>`<div class="vt-auth ${extra}">
    <div class="vt-auth-top">
      <div class="vt-auth-brand"><span class="vt-auth-mark">${icon('shield')}</span><span>SECRET VAULT</span></div>
      <div class="vt-top-actions">
        <button class="vt-icon-btn" data-auth-theme type="button" aria-label="Change theme"><span class="vt-ico">${themeIcon()}</span></button>
        <button class="vt-icon-btn" data-auth-close type="button" aria-label="Close vault">${icon('close')}</button>
      </div>
    </div>
    <div class="vt-auth-card">${inner}</div>
    <div class="vt-auth-foot">${icon('lock')}<span>AES-256-GCM · PBKDF2-SHA256 · On-device encryption</span></div>
  </div>`;

  const bindAuthTheme=()=>{
    const b=body.querySelector('[data-auth-theme]');
    if(b)b.onclick=cycleTheme;
    const c=body.querySelector('[data-auth-close]');
    if(c)c.onclick=()=>closeVaultFull();
  };
  const fieldToggle=(inputId,btnId)=>{
    const b=body.querySelector('#'+btnId), inp=body.querySelector('#'+inputId);
    if(!b||!inp)return;
    b.onclick=()=>{const show=inp.type==='password';inp.type=show?'text':'password';b.innerHTML=icon(show?'eyeOff':'eye');inp.focus()};
  };

  const showSetup=()=>{
    editing=null;
    body.innerHTML=authShell(`
      <div class="vt-auth-glyph">${icon('shieldPlain')}</div>
      <div class="vt-eyebrow">YOUR PRIVATE SPACE</div>
      <h2>Create your vault</h2>
      <p>One master password protects your private notes and logins with on-device encryption.</p>
      <label class="vt-label" for="vPass">Master password</label>
      <div class="vt-secret-field">
        <input class="vt-input" id="vPass" type="password" autocomplete="new-password" placeholder="At least 8 characters">
        <button class="vt-inline-btn" id="vPassEye" type="button" aria-label="Show password">${icon('eye')}</button>
      </div>
      <div class="vt-strength" id="vSetupStrength"><div class="vt-bars"><i></i><i></i><i></i><i></i></div><span>Password strength</span></div>
      <label class="vt-label" for="vConfirm">Confirm password</label>
      <div class="vt-secret-field">
        <input class="vt-input" id="vConfirm" type="password" autocomplete="new-password" placeholder="Repeat master password">
        <button class="vt-inline-btn" id="vConfirmEye" type="button" aria-label="Show password">${icon('eye')}</button>
      </div>
      <p class="vt-error" id="vMsg"></p>
      <button class="vt-btn primary" id="vCreate" type="button">Create secure vault</button>
      <p class="vt-note">There is no password reset. Keep your master password safe — it never leaves this device.</p>
      <button class="vt-text-btn" id="vRestore" type="button">Restore from an encrypted backup file</button>
      <input type="file" id="vImportFile" accept="application/json,.json" hidden>`);
    bindAuthTheme(); fieldToggle('vPass','vPassEye'); fieldToggle('vConfirm','vConfirmEye');
    const passEl=body.querySelector('#vPass');
    passEl.oninput=()=>updateBars(body.querySelector('#vSetupStrength'),strength(passEl.value));
    body.querySelector('#vCreate').onclick=async()=>{
      const p=passEl.value,c=body.querySelector('#vConfirm').value,msg=body.querySelector('#vMsg'),btn=body.querySelector('#vCreate');
      if(p.length<8){showError(msg,'Password must be at least 8 characters.');return}
      if(p!==c){showError(msg,'Passwords do not match.');return}
      btn.disabled=true;btn.innerHTML='<span class="vt-spin"></span> Creating encrypted vault…';
      try{
        const salt=random(16); key=await derive(p,salt); notes=[]; passwords=[]; createdAt=new Date().toISOString();
        const box=await seal(key,{notes,passwords,createdAt});
        localStorage.setItem(STORE,JSON.stringify({version:1,salt:b64(salt),...box}));
        section='home'; showVault(); armAutoLock();
        toast('Vault created & encrypted');
        if(canCloud()){setCloud('syncing');startCloudSync()}else setCloud('local');
      }catch(e){showError(msg,'Could not create vault: '+e.message);btn.disabled=false;btn.textContent='Create secure vault'}
    };
    body.querySelector('#vRestore').onclick=()=>body.querySelector('#vImportFile').click();
    body.querySelector('#vImportFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(f)importBackupFile(f)};
    passEl.focus();
  };

  const updateBars=(wrap,st)=>{
    if(!wrap)return;
    wrap.dataset.st=st.tone;
    const bars=wrap.querySelectorAll('.vt-bars i');
    bars.forEach((b,i)=>b.classList.toggle('on',i<st.score));
    const label=wrap.querySelector('span');
    if(label)label.textContent=st.score?('Strength: '+st.label):(wrap.dataset.idle||'Password strength');
  };
  const showError=(el,msg)=>{if(!el)return;el.textContent=msg;el.classList.add('on');const card=el.closest('.vt-auth-card,.vt-form-card');if(card){card.classList.remove('vt-shake');void card.offsetWidth;card.classList.add('vt-shake')}};

  const showUnlock=(cloudSaved=null)=>{
    editing=null;
    body.innerHTML=authShell(`
      <div class="vt-auth-glyph">${icon('shieldPlain')}</div>
      <div class="vt-eyebrow">WELCOME BACK</div>
      <h2>Unlock your vault</h2>
      <p>Your private space is encrypted. Enter your master password to continue.</p>
      <label class="vt-label" for="vPass">Master password</label>
      <div class="vt-secret-field">
        <input class="vt-input" id="vPass" type="password" autocomplete="current-password" placeholder="Master password">
        <button class="vt-inline-btn" id="vPassEye" type="button" aria-label="Show password">${icon('eye')}</button>
      </div>
      <p class="vt-error" id="vMsg"></p>
      <button class="vt-btn primary" id="vUnlock" type="button">Unlock vault</button>
      <button class="vt-text-btn" id="vRestore" type="button">Restore from an encrypted backup file</button>
      <input type="file" id="vImportFile" accept="application/json,.json" hidden>`);
    bindAuthTheme(); fieldToggle('vPass','vPassEye');
    const passEl=body.querySelector('#vPass');
    const go=async()=>{
      const p=passEl.value,msg=body.querySelector('#vMsg'),btn=body.querySelector('#vUnlock');
      if(!p){showError(msg,'Enter your master password.');return}
      btn.disabled=true;btn.innerHTML='<span class="vt-spin"></span> Decrypting…';
      let saved=null;
      const hadLocal=!!read();
      try{
        saved=read()||cloudSaved; if(!saved)throw Error('Backup missing');
        const k=await derive(p,un64(saved.salt));
        const data=await openSeal(k,saved);
        key=k; normalizeData(data);
        if(!hadLocal)localStorage.setItem(STORE,JSON.stringify(saved));
        section='home'; showVault(); lastActivity=Date.now(); armAutoLock();
        if(!canCloud())setCloud('local'); else if(cloudSaved&&!hadLocal)startCloudSync();
      }catch(_){
        key=null;notes=[];passwords=[];
        showError(msg,'Incorrect password or damaged vault data.');
        btn.disabled=false;btn.textContent='Unlock vault';
      }
    };
    body.querySelector('#vUnlock').onclick=go;
    passEl.onkeydown=e=>{if(e.key==='Enter')go()};
    body.querySelector('#vRestore').onclick=()=>body.querySelector('#vImportFile').click();
    body.querySelector('#vImportFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(f)importBackupFile(f)};
    setTimeout(()=>{try{passEl.focus()}catch(_){}},60);
  };

  const readBackupFile=file=>new Promise((resolve,reject)=>{
    const fr=new FileReader();
    fr.onload=()=>{
      try{
        const obj=JSON.parse(String(fr.result||''));
        if(!obj||typeof obj!=='object'||typeof obj.salt!=='string'||typeof obj.iv!=='string'||typeof obj.data!=='string')throw Error('Invalid file');
        if(obj.version!==undefined&&obj.version!==1)throw Error('Unsupported version');
        resolve({version:1,salt:obj.salt,iv:obj.iv,data:obj.data});
      }catch(e){reject(new Error('This is not a valid Secret Vault backup file.'))}
    };
    fr.onerror=()=>reject(new Error('Could not read the selected file.'));
    fr.readAsText(file);
  });
  const importBackupFile=async file=>{
    try{
      const rec=await readBackupFile(file);
      const ok=await askConfirm('Import this encrypted backup? It will replace the vault stored on this device. You will need the backup\u2019s master password to unlock it.','Import Backup','Import');
      if(!ok)return;
      localStorage.setItem(STORE,JSON.stringify(rec));
      clearTimeout(idleTimer); clearReveals(); key=null; notes=[]; passwords=[]; section='home'; editing=null; cloudState='idle';
      showUnlock(); toast('Backup imported — unlock with its master password');
    }catch(e){alertMsg('Import Failed',e.message)}
  };

  /* ---------- main vault chrome ---------- */
  const tab=(id,ic,label)=>`<button type="button" data-nav="${id}" aria-label="${label}">${icon(ic)}<span>${label}</span><i class="vt-badge" data-badge="${id}"></i></button>`;
  const updateBadges=()=>{
    const set=(id,val)=>{const el=body.querySelector(`[data-badge="${id}"]`);if(el)el.textContent=val>0?String(val>99?'99+':val):''};
    set('notes',notes.length); set('passwords',passwords.length);
  };
  const setHeading=()=>{
    const t=body.querySelector('#vtTitle'), s=body.querySelector('#vtSubtitle');
    if(!t||!s)return;
    if(section==='home'){t.textContent='Vault';s.textContent='Private space · end-to-end encrypted on this device'}
    else if(section==='notes'){t.textContent='Notes';s.textContent=notes.length?`${notes.length} encrypted note${notes.length===1?'':'s'}`:'Your private notes'}
    else if(section==='passwords'){t.textContent='Passwords';s.textContent=passwords.length?`${passwords.length} saved login${passwords.length===1?'':'s'}`:'Your secured logins'}
    else {t.textContent='Settings';s.textContent='Security, appearance & backup'}
  };
  const goSection=next=>{
    if(section==='passwords')clearReveals();
    editing=null; section=next; renderSection();
    const sc=body.querySelector('#vaultSection'); if(sc)sc.scrollTop=0;
  };

  const showVault=()=>{
    clearReveals(); editing=null;
    body.innerHTML=`<div class="vt-app">
      <header class="vt-header">
        <div class="vt-topline">
          <div class="vt-brand"><span class="vt-brand-mark">${icon('shield')}</span><span class="vt-brand-text"><b>SECRET VAULT</b><small>Private · Encrypted</small></span></div>
          <div class="vt-top-actions">
            <button class="vt-icon-btn" data-auth-theme type="button" aria-label="Change theme"><span class="vt-ico">${themeIcon()}</span></button>
            <button class="vt-icon-btn lock" id="vLock" type="button" aria-label="Lock vault">${icon('lock')}</button>
          </div>
        </div>
        <div class="vt-large"><h1 id="vtTitle">Vault</h1><p id="vtSubtitle"></p></div>
      </header>
      <main class="vt-content" id="vaultSection"></main>
      <nav class="vt-tabbar" aria-label="Vault navigation">
        ${tab('home','home','Home')}${tab('notes','notes','Notes')}${tab('passwords','key','Passwords')}${tab('settings','settings','Settings')}
      </nav>
    </div>`;
    const tb=body.querySelector('[data-auth-theme]'); if(tb)tb.onclick=cycleTheme;
    body.querySelector('#vLock').onclick=()=>{lock();toast('Vault locked')};
    body.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>goSection(b.dataset.nav));
    renderSection();
  };

  const renderSection=()=>{
    const host=body.querySelector('#vaultSection'); if(!host)return;
    body.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===section));
    setHeading(); updateBadges();
    if(section==='home')renderHome(host);
    else if(section==='notes')renderNotes(host);
    else if(section==='passwords')renderPasswords(host);
    else renderSettings(host);
  };

  /* ---------- HOME ---------- */
  const auditSummary=()=>{
    const dup=duplicateMap();
    let weak=0,reused=0;
    passwords.forEach(p=>{
      if(strength(p.secret).tone==='weak')weak++;
      if(p.secret&&dup[p.secret]>1)reused++;
    });
    return {weak,reused,total:passwords.length};
  };
  const renderHome=host=>{
    const audit=auditSummary();
    const recent=[
      ...notes.map(n=>({type:'notes',id:n.id,title:n.title||'Untitled',sub:n.text||'',date:n.updatedAt||n.date,ic:'notes'})),
      ...passwords.map(p=>({type:'passwords',id:p.id,title:p.site||'Account',sub:p.username||'Saved login',date:p.updatedAt||p.date,ic:'key'}))
    ].sort((a,b)=>new Date(b.date||0)-new Date(a.date||0)).slice(0,4);

    const auditBlock=audit.total===0
      ? `<div class="vt-audit neutral"><span class="vt-audit-ico">${icon('shieldPlain')}</span><div><b>Security check</b><small>Add logins and notes to see your privacy overview.</small></div></div>`
      : (audit.weak+audit.reused===0
        ? `<div class="vt-audit ok"><span class="vt-audit-ico">${icon('check')}</span><div><b>Security check passed</b><small>No weak or reused passwords found across ${audit.total} login${audit.total===1?'':'s'}.</small></div><span class="vt-pill ok">Excellent</span></div>`
        : `<div class="vt-audit warn"><span class="vt-audit-ico">${icon('alert')}</span><div><b>Security needs attention</b><small>${audit.weak} weak · ${audit.reused} reused across ${audit.total} login${audit.total===1?'':'s'}.</small></div><button class="vt-mini-btn" id="hReview" type="button">Review</button></div>`);

    host.innerHTML=`
      <section class="vt-hero">
        <div class="vt-hero-top">
          <div class="vt-hero-copy">
            <div class="vt-hero-kicker"><i></i> VAULT SECURED</div>
            <h2>Your private<br>world, protected.</h2>
            <p>AES-256-GCM encryption active on every record.</p>
          </div>
          <div class="vt-hero-badge">${icon('shield')}</div>
        </div>
        <div class="vt-hero-stats">
          <div><small>NOTES</small><b>${notes.length}</b></div>
          <div><small>LOGINS</small><b>${passwords.length}</b></div>
          <div><small>ENCRYPTION</small><b>256<em>-bit</em></b></div>
        </div>
      </section>

      <div class="vt-quick">
        <button type="button" class="vt-quick-btn" data-quick="note"><span class="vt-quick-ico blue">${icon('notes')}</span><span>New Note</span></button>
        <button type="button" class="vt-quick-btn" data-quick="login"><span class="vt-quick-ico green">${icon('key')}</span><span>Add Login</span></button>
        <button type="button" class="vt-quick-btn" data-quick="gen"><span class="vt-quick-ico purple">${icon('sparkles')}</span><span>Generator</span></button>
        <button type="button" class="vt-quick-btn" data-quick="backup"><span class="vt-quick-ico orange">${icon('cloud')}</span><span>Sync Now</span></button>
      </div>

      <div class="vt-group-label">Security check</div>
      ${auditBlock}

      <div class="vt-group-label">Recent</div>
      ${recent.length?`<div class="vt-list vt-recent">${recent.map(r=>`
        <button type="button" class="vt-row recent" data-recent="${r.type}">
          <span class="vt-row-ico soft">${I[r.ic]}</span>
          <div class="vt-row-main"><span>${esc(r.title)}</span><small>${esc(String(r.sub).slice(0,60))}</small></div>
          <small class="vt-row-date">${fmtDate(r.date)}</small>
          <span class="vt-chev">${icon('chevron')}</span>
        </button>`).join('')}</div>`
      :`<div class="vt-empty"><span class="vt-empty-ico">${icon('shieldPlain')}</span><b>Nothing here yet</b><small>Your encrypted notes and logins will appear here.</small></div>`}

      <div class="vt-privacy"><span class="vt-privacy-ico">${icon('lock')}</span><div><b>Private by design</b><small>Records are encrypted before they are stored. Only your master password can unlock them.</small></div></div>`;

    host.querySelector('[data-quick="note"]').onclick=()=>{section='notes';editing={type:'note',id:null};renderSection();focusFirst('#nTitle')};
    host.querySelector('[data-quick="login"]').onclick=()=>{section='passwords';editing={type:'pass',id:null};renderSection();focusFirst('#pSite')};
    host.querySelector('[data-quick="gen"]').onclick=async()=>{
      const p=generatePassword(20); const ok=await copyText(p);
      toast(ok?'Strong 20-character password copied':'Generated — open Add Login to use it');
    };
    host.querySelector('[data-quick="backup"]').onclick=async()=>{
      if(!key)return;
      await persist().catch(()=>{});
      toast(cloudState==='synced'?'Encrypted backup is up to date':cloudState==='error'?'Cloud unavailable — saved on this device':'Backup saved');
    };
    const review=host.querySelector('#hReview');
    if(review)review.onclick=()=>{passFilter=audit.weak>0?'weak':'reused';passSearch='';goSection('passwords')};
    host.querySelectorAll('[data-recent]').forEach(b=>b.onclick=()=>goSection(b.dataset.recent));
  };
  const focusFirst=sel=>setTimeout(()=>{const el=body.querySelector(sel);if(el){try{el.focus({preventScroll:false})}catch(_){el.focus()}}},80);

  /* ---------- NOTES ---------- */
  const noteForm=()=>{
    const n=editing&&editing.id?notes.find(x=>x.id===editing.id):null;
    return `<div class="vt-form-card" id="noteForm">
      <div class="vt-form-head"><b>${n?'Edit note':'New private note'}</b><small>${n?'Update the encrypted record':'Encrypted before it is saved'}</small></div>
      <label class="vt-label" for="nTitle">Title</label>
      <input class="vt-input" id="nTitle" maxlength="80" placeholder="Give your note a title" autocomplete="off" value="${esc(n?n.title:'')}">
      <label class="vt-label" for="nText">Note</label>
      <textarea class="vt-input vt-textarea" id="nText" maxlength="10000" rows="5" placeholder="Write something private…">${esc(n?n.text:'')}</textarea>
      <div class="vt-char" id="nCount">0 / 10,000</div>
      <p class="vt-error" id="nMsg"></p>
      <div class="vt-form-actions">
        <button class="vt-btn ghost" id="nCancel" type="button">Cancel</button>
        <button class="vt-btn primary" id="nSave" type="button">${n?'Save Changes':'Encrypt & Save'}</button>
      </div>
    </div>`;
  };
  const noteListItems=()=>{
    const q=noteSearch.trim().toLowerCase();
    return notes.filter(n=>(noteFilter!=='fav'||n.fav)&&(!q||n.title.toLowerCase().includes(q)||n.text.toLowerCase().includes(q)));
  };
  const noteListHTML=()=>{
    const list=noteListItems();
    if(!list.length){
      const filtered=noteSearch.trim()||noteFilter!=='all';
      return `<div class="vt-empty"><span class="vt-empty-ico">${icon('notes')}</span><b>${filtered?'No matching notes':'Your space is empty'}</b><small>${filtered?'Try a different search or filter.':'Create your first private note — it is encrypted on this device.'}</small>${filtered?'':'<button class="vt-btn primary small" id="nEmptyNew" type="button">New Note</button>'}</div>`;
    }
    return list.map(n=>{
      const isOpen=expanded.has(n.id);
      return `<article class="vt-card vt-note ${isOpen?'expanded':''}">
        <div class="vt-note-head">
          <button type="button" class="vt-note-title" data-note-toggle="${esc(n.id)}"><b>${esc(n.title||'Untitled')}</b><small>${fmtTime(n.updatedAt||n.date)}${n.fav?' · Favorite':''}</small></button>
          <button type="button" class="vt-star ${n.fav?'on':''}" data-note-fav="${esc(n.id)}" aria-label="${n.fav?'Remove from favorites':'Add to favorites'}">${icon('star')}</button>
        </div>
        <p class="vt-note-text" data-note-toggle="${esc(n.id)}">${esc(n.text)}</p>
        <div class="vt-card-actions">
          <button type="button" class="vt-link" data-note-toggle="${esc(n.id)}">${icon('eye')} ${isOpen?'Less':'Read'}</button>
          <button type="button" class="vt-link" data-note-copy="${esc(n.id)}">${icon('copy')} Copy</button>
          <button type="button" class="vt-link" data-note-edit="${esc(n.id)}">${icon('edit')} Edit</button>
          <button type="button" class="vt-link danger" data-note-del="${esc(n.id)}">${icon('trash')} Delete</button>
        </div>
      </article>`;
    }).join('');
  };
  const renderNotes=host=>{
    host.innerHTML=`
      <div class="vt-toolbar">
        <div class="vt-search">${icon('search')}<input id="noteSearch" type="search" placeholder="Search notes" autocomplete="off" value="${esc(noteSearch)}"></div>
        <button class="vt-add-btn" id="nNew" type="button" aria-label="New note">${icon('plus')}<span>New</span></button>
      </div>
      <div class="vt-chips" role="tablist">
        <button type="button" class="vt-chip ${noteFilter==='all'?'on':''}" data-nfilter="all">All <i>${notes.length}</i></button>
        <button type="button" class="vt-chip ${noteFilter==='fav'?'on':''}" data-nfilter="fav">Favorites <i>${notes.filter(n=>n.fav).length}</i></button>
      </div>
      ${editing&&editing.type==='note'?noteForm():''}
      <div class="vt-note-list" id="noteList">${noteListHTML()}</div>`;

    const listEl=host.querySelector('#noteList');
    const refreshList=()=>{if(listEl)listEl.innerHTML=noteListHTML();bindList()};
    const bindList=()=>{
      if(!listEl)return;
      const emptyBtn=listEl.querySelector('#nEmptyNew');
      if(emptyBtn)emptyBtn.onclick=()=>{editing={type:'note',id:null};renderSection();focusFirst('#nTitle')};
    };
    bindList();
    listEl.onclick=async e=>{
      const t=e.target.closest('[data-note-toggle],[data-note-fav],[data-note-copy],[data-note-edit],[data-note-del]');
      if(!t)return;
      const id=t.dataset.noteToggle||t.dataset.noteFav||t.dataset.noteCopy||t.dataset.noteEdit||t.dataset.noteDel;
      const idx=notes.findIndex(n=>n.id===id); if(idx<0)return;
      const n=notes[idx];
      if(t.hasAttribute('data-note-toggle')){
        if(expanded.has(id))expanded.delete(id); else expanded.add(id);
        refreshList(); return;
      }
      if(t.hasAttribute('data-note-fav')){
        n.fav=!n.fav;
        try{await persist();refreshList()}catch(err){n.fav=!n.fav;refreshList();alertMsg('Could not update favorite',err.message)}
        return;
      }
      if(t.hasAttribute('data-note-copy')){
        const ok=await copyText((n.title?n.title+'\n\n':'')+n.text);
        toast(ok?'Note copied to clipboard':'Clipboard unavailable');
        return;
      }
      if(t.hasAttribute('data-note-edit')){
        editing={type:'note',id}; renderSection(); focusFirst('#nTitle'); return;
      }
      if(t.hasAttribute('data-note-del')){
        if(!(await askConfirm('Permanently delete this note? This cannot be undone.','Delete Note','Delete',true)))return;
        const snapshot=notes.slice(), prevUpdated=notes[idx].updatedAt;
        notes.splice(idx,1); expanded.delete(id);
        try{await persist();renderSection();toast('Note deleted')}
        catch(err){notes=snapshot;renderSection();alertMsg('Delete Failed',err.message)}
      }
    };
    const searchEl=host.querySelector('#noteSearch');
    searchEl.oninput=()=>{noteSearch=searchEl.value;if(listEl)listEl.innerHTML=noteListHTML();bindList()};
    host.querySelector('#nNew').onclick=()=>{editing={type:'note',id:null};renderSection();focusFirst('#nTitle')};
    host.querySelectorAll('[data-nfilter]').forEach(b=>b.onclick=()=>{noteFilter=b.dataset.nfilter;renderSection()});

    const form=host.querySelector('#noteForm');
    if(form){
      const titleEl=form.querySelector('#nTitle'), textEl=form.querySelector('#nText'), countEl=form.querySelector('#nCount');
      const syncCount=()=>{countEl.textContent=textEl.value.length.toLocaleString()+' / 10,000'};
      syncCount(); textEl.oninput=syncCount;
      form.querySelector('#nCancel').onclick=()=>{editing=null;renderSection()};
      form.querySelector('#nSave').onclick=async()=>{
        const title=titleEl.value.trim(), text=textEl.value.trim(), msg=form.querySelector('#nMsg'), btn=form.querySelector('#nSave');
        if(!title||!text){showError(msg,'Add both a title and note before saving.');return}
        msg.textContent='';msg.classList.remove('on');
        btn.disabled=true; const label=btn.textContent; btn.innerHTML='<span class="vt-spin"></span> Encrypting…';
        const now=new Date().toISOString();
        const target=editing.id?notes.find(n=>n.id===editing.id):null;
        const backup=target?{...target}:null;
        let inserted=null;
        try{
          if(target){target.title=title;target.text=text;target.updatedAt=now}
          else{inserted={id:uid(),title,text,date:now,updatedAt:now,fav:false};notes.unshift(inserted)}
          await persist();
          editing=null; renderSection(); toast(target?'Note updated & encrypted':'Note encrypted & saved');
        }catch(err){
          if(target&&backup)Object.assign(target,backup); else if(inserted)notes=notes.filter(n=>n!==inserted);
          btn.disabled=false;btn.textContent=label;showError(msg,'Save failed: '+err.message);
        }
      };
    }
  };

  /* ---------- PASSWORDS ---------- */
  const passForm=()=>{
    const p=editing&&editing.id?passwords.find(x=>x.id===editing.id):null;
    return `<div class="vt-form-card" id="passForm">
      <div class="vt-form-head"><b>${p?'Edit login':'New login'}</b><small>${p?'Update the encrypted credentials':'Encrypted before it is saved'}</small></div>
      <label class="vt-label" for="pSite">Service / Website</label>
      <input class="vt-input" id="pSite" maxlength="100" placeholder="e.g. Example.com" autocomplete="off" autocapitalize="words" value="${esc(p?p.site:'')}">
      <label class="vt-label" for="pUser">Username / Email</label>
      <input class="vt-input" id="pUser" maxlength="160" placeholder="Username or email" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(p?p.username:'')}">
      <label class="vt-label" for="pSecret">Password</label>
      <div class="vt-secret-field">
        <input class="vt-input" id="pSecret" type="password" maxlength="500" placeholder="Account password" autocomplete="new-password" spellcheck="false" value="${esc(p?p.secret:'')}">
        <button class="vt-inline-btn" id="pSecretEye" type="button" aria-label="Show password">${icon('eye')}</button>
      </div>
      <div class="vt-strength" id="pStrength" data-idle="Password strength"><div class="vt-bars"><i></i><i></i><i></i><i></i></div><span>Password strength</span></div>
      <p class="vt-error" id="pMsg"></p>
      <div class="vt-form-actions">
        <button class="vt-btn ghost" id="pGen" type="button">${icon('sparkles')} Generate</button>
        <button class="vt-btn ghost" id="pCancel" type="button">Cancel</button>
        <button class="vt-btn primary" id="pSave" type="button">${p?'Save Changes':'Encrypt & Save'}</button>
      </div>
      <div class="vt-form-note">${icon('info')}<span>Generate creates a strong 18-character password using secure randomness.</span></div>
    </div>`;
  };
  const passwordList=()=>{
    const q=passSearch.trim().toLowerCase(), dup=duplicateMap();
    return passwords.filter(p=>{
      if(passFilter==='fav'&&!p.fav)return false;
      if(passFilter==='weak'&&strength(p.secret).tone!=='weak')return false;
      if(passFilter==='reused'&&!(p.secret&&dup[p.secret]>1))return false;
      if(q&&!(p.site.toLowerCase().includes(q)||p.username.toLowerCase().includes(q)))return false;
      return true;
    });
  };
  const passListHTML=()=>{
    const list=passwordList();
    if(!list.length){
      const filtered=passSearch.trim()||passFilter!=='all';
      return `<div class="vt-empty"><span class="vt-empty-ico">${icon('key')}</span><b>${filtered?'No matching logins':'No logins saved yet'}</b><small>${filtered?'Try a different search or filter.':'Add your first login — it is encrypted on this device.'}</small>${filtered?'':'<button class="vt-btn primary small" id="pEmptyNew" type="button">Add Login</button>'}</div>`;
    }
    const dup=duplicateMap();
    return list.map(p=>{
      const st=strength(p.secret), on=revealed.has(p.id), re=p.secret&&dup[p.secret]>1;
      const id=esc(p.id);
      return `<article class="vt-card vt-login">
        <div class="vt-login-head">
          <span class="vt-avatar">${esc((p.site.trim().charAt(0)||'?').toUpperCase())}</span>
          <div class="vt-login-title"><b>${esc(p.site||'Account')}</b><small>${esc(p.username||'No username saved')}</small></div>
          <button type="button" class="vt-star ${p.fav?'on':''}" data-pass-fav="${id}" aria-label="${p.fav?'Remove from favorites':'Add to favorites'}">${icon('star')}</button>
        </div>
        <div class="vt-pw-row">
          <div class="vt-pw-value" id="pwVal_${id}">${on?esc(p.secret):'••••••••••••'}</div>
          <button type="button" class="vt-pw-btn" id="pwEye_${id}" data-pass-show="${id}" aria-label="${on?'Hide password':'Show password'}">${icon(on?'eyeOff':'eye')}</button>
          <button type="button" class="vt-pw-btn primary" data-pass-copy="${id}" aria-label="Copy password">${icon('copy')}</button>
        </div>
        <div class="vt-login-meta">
          <span class="vt-tag ${st.tone}"><i></i>${st.label}</span>
          ${re?'<span class="vt-tag reused"><i></i>Reused</span>':''}
          <small>${fmtDate(p.updatedAt||p.date)}</small>
        </div>
        <div class="vt-card-actions">
          <button type="button" class="vt-link" data-pass-user="${id}">${icon('copy')} Username</button>
          <button type="button" class="vt-link" data-pass-edit="${id}">${icon('edit')} Edit</button>
          <button type="button" class="vt-link danger" data-pass-del="${id}">${icon('trash')} Delete</button>
        </div>
      </article>`;
    }).join('');
  };
  const renderPasswords=host=>{
    const audit=auditSummary();
    host.innerHTML=`
      <div class="vt-toolbar">
        <div class="vt-search">${icon('search')}<input id="passSearch" type="search" placeholder="Search logins" autocomplete="off" value="${esc(passSearch)}"></div>
        <button class="vt-add-btn" id="pNew" type="button" aria-label="Add login">${icon('plus')}<span>Add</span></button>
      </div>
      <div class="vt-chips" role="tablist">
        <button type="button" class="vt-chip ${passFilter==='all'?'on':''}" data-pfilter="all">All <i>${passwords.length}</i></button>
        <button type="button" class="vt-chip ${passFilter==='fav'?'on':''}" data-pfilter="fav">Favorites <i>${passwords.filter(p=>p.fav).length}</i></button>
        <button type="button" class="vt-chip ${passFilter==='weak'?'on':''}" data-pfilter="weak">Weak <i>${audit.weak}</i></button>
        <button type="button" class="vt-chip ${passFilter==='reused'?'on':''}" data-pfilter="reused">Reused <i>${audit.reused}</i></button>
      </div>
      ${editing&&editing.type==='pass'?passForm():''}
      <div class="vt-pass-list" id="passList">${passListHTML()}</div>`;

    const listEl=host.querySelector('#passList');
    const refreshList=()=>{if(listEl)listEl.innerHTML=passListHTML();bindList()};
    const bindList=()=>{
      if(!listEl)return;
      const emptyBtn=listEl.querySelector('#pEmptyNew');
      if(emptyBtn)emptyBtn.onclick=()=>{editing={type:'pass',id:null};renderSection();focusFirst('#pSite')};
    };
    bindList();

    const syncRow=id=>{
      const p=passwords.find(x=>x.id===id); if(!p)return;
      const on=revealed.has(id);
      const val=listEl.querySelector('#pwVal_'+id);
      const eye= listEl.querySelector('#pwEye_'+id);
      if(val)val.textContent=on?p.secret:'••••••••••••';
      if(eye){eye.innerHTML=icon(on?'eyeOff':'eye');eye.setAttribute('aria-label',on?'Hide password':'Show password')}
    };
    const hideReveal=id=>{
      revealed.delete(id); clearTimeout(revealTimers[id]); delete revealTimers[id]; syncRow(id);
    };
    listEl.addEventListener('click',async e=>{
      const t=e.target.closest('[data-pass-show],[data-pass-copy],[data-pass-user],[data-pass-fav],[data-pass-edit],[data-pass-del]');
      if(!t)return;
      const id=t.dataset.passShow||t.dataset.passCopy||t.dataset.passUser||t.dataset.passFav||t.dataset.passEdit||t.dataset.passDel;
      const idx=passwords.findIndex(p=>p.id===id); if(idx<0)return;
      const p=passwords[idx];
      if(t.hasAttribute('data-pass-show')){
        if(revealed.has(id)){hideReveal(id);return}
        revealed.add(id); syncRow(id);
        clearTimeout(revealTimers[id]);
        revealTimers[id]=setTimeout(()=>{hideReveal(id)},15000);
        return;
      }
      if(t.hasAttribute('data-pass-copy')){
        const ok=await copyText(p.secret); toast(ok?'Password copied — clears from clipboard soon':'Clipboard unavailable');
        if(ok)setTimeout(()=>{navigator.clipboard?.writeText?.('').catch(()=>{})},30000);
        return;
      }
      if(t.hasAttribute('data-pass-user')){
        if(!p.username){toast('No username saved');return}
        const ok=await copyText(p.username); toast(ok?'Username copied':'Clipboard unavailable'); return;
      }
      if(t.hasAttribute('data-pass-fav')){
        p.fav=!p.fav;
        try{await persist();refreshList()}catch(err){p.fav=!p.fav;refreshList();alertMsg('Could not update favorite',err.message)}
        return;
      }
      if(t.hasAttribute('data-pass-edit')){
        editing={type:'pass',id}; renderSection(); focusFirst('#pSite'); return;
      }
      if(t.hasAttribute('data-pass-del')){
        if(!(await askConfirm(`Permanently delete the login for ${p.site||'this account'}? This cannot be undone.`,'Delete Login','Delete',true)))return;
        const snapshot=passwords.slice();
        passwords.splice(idx,1); hideReveal(id);
        try{await persist();renderSection();toast('Login deleted')}
        catch(err){passwords=snapshot;renderSection();alertMsg('Delete Failed',err.message)}
      }
    });

    const searchEl=host.querySelector('#passSearch');
    searchEl.oninput=()=>{passSearch=searchEl.value;if(listEl)listEl.innerHTML=passListHTML();bindList()};
    host.querySelector('#pNew').onclick=()=>{editing={type:'pass',id:null};renderSection();focusFirst('#pSite')};
    host.querySelectorAll('[data-pfilter]').forEach(b=>b.onclick=()=>{passFilter=b.dataset.pfilter;renderSection()});

    const form=host.querySelector('#passForm');
    if(form){
      const siteEl=form.querySelector('#pSite'), userEl=form.querySelector('#pUser'), secretEl=form.querySelector('#pSecret');
      const eyeBtn=form.querySelector('#pSecretEye'), strengthEl=form.querySelector('#pStrength');
      const syncStrength=()=>updateBars(strengthEl,strength(secretEl.value));
      syncStrength();
      secretEl.oninput=syncStrength;
      eyeBtn.onclick=()=>{const show=secretEl.type==='password';secretEl.type=show?'text':'password';eyeBtn.innerHTML=icon(show?'eyeOff':'eye');eyeBtn.setAttribute('aria-label',show?'Hide password':'Show password')};
      form.querySelector('#pGen').onclick=()=>{
        secretEl.value=generatePassword(18); secretEl.type='text';
        eyeBtn.innerHTML=icon('eyeOff'); eyeBtn.setAttribute('aria-label','Hide password');
        syncStrength(); form.querySelector('#pMsg').textContent=''; syncStrength(); toast('Strong password generated');
      };
      form.querySelector('#pCancel').onclick=()=>{editing=null;renderSection()};
      form.querySelector('#pSave').onclick=async()=>{
        const site=siteEl.value.trim(), username=userEl.value.trim(), secret=secretEl.value, msg=form.querySelector('#pMsg'), btn=form.querySelector('#pSave');
        if(!site){showError(msg,'Enter the service or website name.');siteEl.focus();return}
        if(!secret){showError(msg,'Enter or generate a password.');secretEl.focus();return}
        msg.textContent='';msg.classList.remove('on');
        btn.disabled=true; const label=btn.textContent; btn.innerHTML='<span class="vt-spin"></span> Encrypting…';
        const now=new Date().toISOString();
        const target=editing.id?passwords.find(p=>p.id===editing.id):null;
        const backup=target?{...target}:null;
        try{
          if(target){target.site=site;target.username=username;target.secret=secret;target.updatedAt=now}
          else passwords.unshift({id:uid(),site,username,secret,date:now,updatedAt:now,fav:false});
          await persist();
          editing=null; renderSection(); toast(target?'Login updated & encrypted':'Login encrypted & saved');
        }catch(err){
          if(target&&backup)Object.assign(target,backup); else passwords.shift();
          btn.disabled=false;btn.textContent=label;showError(msg,'Save failed: '+err.message);
        }
      };
    }
  };

  /* ---------- SETTINGS ---------- */
  const exportBackup=()=>{
    const data=read(); if(!data){alertMsg('Export Failed','No vault data found on this device.');return}
    const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    const d=new Date(), stamp=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    a.href=url; a.download=`secret-vault-backup-${stamp}.json`; a.style.display='none';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
    toast('Encrypted backup file exported');
  };
  const wipeVault=async()=>{
    const ok=await askConfirm('Erase your vault permanently? All encrypted notes and logins on this device and the Cloud Space backup will be deleted. This cannot be undone.','Erase Vault','Erase Everything',true);
    if(!ok)return;
    try{localStorage.removeItem(STORE)}catch(_){}
    if(canCloud()){try{await cloudDelete()}catch(e){console.warn('Vault cloud erase:',e)}}
    clearTimeout(idleTimer); clearReveals();
    key=null;notes=[];passwords=[];createdAt=null;section='home';editing=null;cloudState='idle';
    noteSearch='';passSearch='';noteFilter='all';passFilter='all';expanded.clear();
    showSetup(); toast('Vault erased from this device');
  };
  const renderSettings=host=>{
    const cm=cloudMeta();
    const segBtn=(attr,val,label,active)=>`<button type="button" data-${attr}="${val}" class="${active?'on':''}">${label}</button>`;
    host.innerHTML=`
      <div class="vt-group-label">Appearance</div>
      <div class="vt-group">
        <div class="vt-row col">
          <div class="vt-row-main"><span>Theme</span><small>Follow the system or choose a look</small></div>
          <div class="vt-seg" id="themeSeg">
            ${segBtn('set-theme','system','Auto',settings.theme==='system')}
            ${segBtn('set-theme','light','Light',settings.theme==='light')}
            ${segBtn('set-theme','dark','Dark',settings.theme==='dark')}
          </div>
        </div>
        <div class="vt-row col">
          <div class="vt-row-main"><span>Auto-lock</span><small>Lock the vault after inactivity</small></div>
          <div class="vt-seg" id="lockSeg">
            ${segBtn('set-lock','1','1 min',Number(settings.autoLock)===1)}
            ${segBtn('set-lock','5','5 min',Number(settings.autoLock)===5)}
            ${segBtn('set-lock','15','15 min',Number(settings.autoLock)===15)}
            ${segBtn('set-lock','0','Never',Number(settings.autoLock)===0)}
          </div>
        </div>
      </div>

      <div class="vt-group-label">Security</div>
      <div class="vt-group">
        <button class="vt-row" id="stChange" type="button">
          <span class="vt-row-ico accent">${icon('key')}</span>
          <div class="vt-row-main"><span>Change master password</span><small>Re-encrypts your entire vault</small></div>
          <span class="vt-chev">${icon('chevron')}</span>
        </button>
        <button class="vt-row" id="stLock" type="button">
          <span class="vt-row-ico green">${icon('lock')}</span>
          <div class="vt-row-main"><span>Lock now</span><small>Require the master password to reopen</small></div>
        </button>
      </div>
      <div class="vt-form-card vt-chpass" id="chPassWrap" hidden>
        <div class="vt-form-head"><b>Change master password</b><small>Your vault is re-encrypted with the new password.</small></div>
        <label class="vt-label" for="cpCur">Current password</label>
        <input class="vt-input" id="cpCur" type="password" autocomplete="current-password" placeholder="Current master password">
        <label class="vt-label" for="cpNew">New password</label>
        <input class="vt-input" id="cpNew" type="password" autocomplete="new-password" placeholder="At least 8 characters">
        <div class="vt-strength" id="cpStrength" data-idle="New password strength"><div class="vt-bars"><i></i><i></i><i></i><i></i></div><span>New password strength</span></div>
        <label class="vt-label" for="cpConfirm">Confirm new password</label>
        <input class="vt-input" id="cpConfirm" type="password" autocomplete="new-password" placeholder="Repeat new password">
        <p class="vt-error" id="cpMsg"></p>
        <div class="vt-form-actions">
          <button class="vt-btn ghost" id="cpCancel" type="button">Cancel</button>
          <button class="vt-btn primary" id="cpSave" type="button">Re-encrypt Vault</button>
        </div>
      </div>

      <div class="vt-group-label">Backup & Sync</div>
      <div class="vt-group">
        <div class="vt-row" id="cloudRow" data-tone="${cm.tone}">
          <span class="vt-row-ico soft" id="cloudIco" data-tone="${cm.tone}">${icon('cloud')}</span>
          <div class="vt-row-main"><span>Cloud backup</span><small id="cloudStatus">${cm.row}</small></div>
          <button class="vt-mini-btn" id="stSync" type="button">Sync</button>
        </div>
        <button class="vt-row" id="stExport" type="button">
          <span class="vt-row-ico soft">${icon('download')}</span>
          <div class="vt-row-main"><span>Export encrypted backup</span><small>Download the encrypted vault file</small></div>
          <span class="vt-chev">${icon('chevron')}</span>
        </button>
        <button class="vt-row" id="stImport" type="button">
          <span class="vt-row-ico soft">${icon('upload')}</span>
          <div class="vt-row-main"><span>Import backup</span><small>Restore from an encrypted backup file</small></div>
          <span class="vt-chev">${icon('chevron')}</span>
        </button>
        <input type="file" id="stImportFile" accept="application/json,.json" hidden>
      </div>

      <div class="vt-group-label">Danger Zone</div>
      <div class="vt-group">
        <button class="vt-row danger" id="stWipe" type="button">
          <span class="vt-row-ico red">${icon('trash')}</span>
          <div class="vt-row-main"><span>Erase vault</span><small>Permanently delete local and cloud data</small></div>
        </button>
      </div>
      <p class="vt-settings-foot">Secret Vault · iOS Edition 2.0<br>AES-256-GCM · PBKDF2-SHA256 · 310,000 iterations</p>`;

    host.querySelectorAll('[data-set-theme]').forEach(b=>b.onclick=()=>{
      settings.theme=b.dataset.setTheme; saveSettings(); applyTheme(); updateThemeButtons();
      host.querySelectorAll('[data-set-theme]').forEach(x=>x.classList.toggle('on',x===b));
      toast('Theme: '+(settings.theme==='system'?'Automatic':settings.theme==='light'?'Light':'Dark'));
    });
    host.querySelectorAll('[data-set-lock]').forEach(b=>b.onclick=()=>{
      settings.autoLock=Number(b.dataset.setLock); saveSettings(); armAutoLock();
      host.querySelectorAll('[data-set-lock]').forEach(x=>x.classList.toggle('on',x===b));
      toast(settings.autoLock?`Auto-lock: ${settings.autoLock} minute${settings.autoLock===1?'':'s'}`:'Auto-lock disabled');
    });
    host.querySelector('#stLock').onclick=()=>{lock();toast('Vault locked')};

    const wrap=host.querySelector('#chPassWrap');
    host.querySelector('#stChange').onclick=()=>{
      wrap.hidden=!wrap.hidden;
      if(!wrap.hidden){try{wrap.scrollIntoView({behavior:'smooth',block:'nearest'})}catch(_){}focusFirst('#cpCur')}
    };
    const cpNew=host.querySelector('#cpNew'), cpStrength=host.querySelector('#cpStrength');
    cpNew.oninput=()=>updateBars(cpStrength,strength(cpNew.value));
    host.querySelector('#cpCancel').onclick=()=>{wrap.hidden=true};
    host.querySelector('#cpSave').onclick=async()=>{
      const cur=host.querySelector('#cpCur').value, nw=cpNew.value, cf=host.querySelector('#cpConfirm').value, msg=host.querySelector('#cpMsg'), btn=host.querySelector('#cpSave');
      if(!cur){showError(msg,'Enter your current master password.');return}
      if(nw.length<8){showError(msg,'New password must be at least 8 characters.');return}
      if(nw!==cf){showError(msg,'New passwords do not match.');return}
      if(nw===cur){showError(msg,'Choose a password different from the current one.');return}
      msg.textContent='';msg.classList.remove('on');
      btn.disabled=true; const label=btn.textContent; btn.innerHTML='<span class="vt-spin"></span> Re-encrypting…';
      try{
        const old=read(); if(!old?.salt)throw Error('Vault data missing');
        const oldKey=await derive(cur,un64(old.salt));
        await openSeal(oldKey,old);
        const salt=random(16), newKey=await derive(nw,salt);
        const box=await seal(newKey,{notes,passwords,createdAt:createdAt||old.createdAt||new Date().toISOString()});
        localStorage.setItem(STORE,JSON.stringify({version:1,salt:b64(salt),...box}));
        key=newKey;
        cloudAutoSync();
        host.querySelector('#cpCur').value='';cpNew.value='';host.querySelector('#cpConfirm').value='';
        updateBars(cpStrength,strength(''));
        wrap.hidden=true; btn.disabled=false;btn.textContent=label;
        toast('Master password updated — vault re-encrypted');
      }catch(err){
        btn.disabled=false;btn.textContent=label;
        showError(msg,String(err&&err.message||'').includes('Vault data')||String(err&&err.message||'').includes('Cloud')?'Could not re-encrypt: '+err.message:'Current password is incorrect.');
      }
    };

    host.querySelector('#stSync').onclick=async()=>{
      const btn=host.querySelector('#stSync'); if(btn.disabled)return; btn.disabled=true;
      try{await persist(); toast(cloudState==='synced'?'Cloud backup is up to date':cloudState==='error'?'Cloud sync failed — saved locally':'Saved locally')}
      catch(err){toast('Save failed: '+err.message)}
      finally{btn.disabled=false}
    };
    host.querySelector('#stExport').onclick=exportBackup;
    const impInput=host.querySelector('#stImportFile');
    host.querySelector('#stImport').onclick=()=>impInput.click();
    impInput.onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)importBackupFile(f)};
    host.querySelector('#stWipe').onclick=wipeVault;
  };

  /* ---------- OPEN / CLOSE ---------- */
  async function openVault(){
    modal.hidden=false; document.body.style.overflow='hidden';
    applyTheme(); updateThemeButtons();
    if(!window.crypto?.subtle||!window.crypto?.getRandomValues){
      body.innerHTML=`<div class="vt-auth"><div class="vt-auth-card vt-center"><div class="vt-auth-glyph">${icon('alert')}</div><h2>Secure encryption unavailable</h2><p>This browser does not provide Web Crypto, so the vault cannot be opened safely.</p></div></div>`;
      return;
    }
    if(read()){cloudState=canCloud()?'idle':'local';showUnlock();return}
    body.innerHTML=`<div class="vt-auth"><div class="vt-auth-card vt-center"><span class="vt-spin big"></span><h2>Checking cloud backup…</h2><p>Looking for an encrypted vault linked to your account.</p></div></div>`;
    try{
      const backup=await cloudLoad();
      if(backup){cloudState='synced';showUnlock(backup)}
      else{cloudState=canCloud()?'idle':'local';showSetup()}
    }catch(_){
      cloudState='local'; showSetup();
      if(canCloud())setTimeout(()=>toast('Cloud backup unavailable — you can still create a local vault'),120);
    }
  }
  function closeVaultFull(){
    clearTimeout(idleTimer); clearReveals();
    key=null; notes=[]; passwords=[]; createdAt=null; section='home'; editing=null; cloudState='idle';
    noteSearch=''; passSearch=''; noteFilter='all'; passFilter='all'; expanded.clear();
    modal.hidden=true; document.body.style.overflow='';
  }
  modal._vaultClose=()=>{
    if(key&&section!=='home'){goSection('home');return}
    closeVaultFull();
  };

  /* ---------- EVENTS ---------- */
  modal.addEventListener('click',e=>e.stopPropagation());
  document.addEventListener('click',e=>{
    const card=e.target.closest('#csVault');
    if(card){e.preventDefault();e.stopImmediatePropagation();openVault()}
  },true);
  window.addEventListener('keydown',e=>{
    if(modal.hidden)return;
    if(e.key==='Escape'&&!document.querySelector('.tk-dlg-bg'))closeVaultFull();
  });
  modal.addEventListener('pointerdown',touch,{passive:true});
  modal.addEventListener('keydown',touch);

  document.addEventListener('visibilitychange',()=>{
    if(modal.hidden)return;
    if(document.hidden){modal.classList.add('vt-private');return}
    modal.classList.remove('vt-private');
    if(!key)return;
    const mins=Number(settings.autoLock)||0;
    if(mins&&Date.now()-lastActivity>=mins*60000){lock();toast('Vault locked automatically')}
    else armAutoLock();
  });

  // Swipe from the left edge to go back (iOS style); when locked, swipe right to close.
  let swipeStart=null;
  modal.addEventListener('touchstart',e=>{
    if(modal.hidden||!e.touches||e.touches.length!==1){swipeStart=null;return}
    const t=e.touches[0]; swipeStart={x:t.clientX,y:t.clientY};
  },{passive:true});
  modal.addEventListener('touchend',e=>{
    if(!swipeStart||!e.changedTouches||!e.changedTouches.length)return;
    const start=swipeStart; swipeStart=null;
    const t=e.changedTouches[0], dx=t.clientX-start.x, dy=t.clientY-start.y;
    if(start.x>28||dx<85||Math.abs(dy)>=75)return;
    if(!key){closeVaultFull();return}
    if(section!=='home'){
      goSection('home');
      const host=body.querySelector('#vaultSection');
      if(host){host.classList.remove('vt-edge-back');void host.offsetWidth;host.classList.add('vt-edge-back')}
    }else{lock();closeVaultFull()}
  },{passive:true});

})();
