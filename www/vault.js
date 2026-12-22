(()=>{
  const STORE='cloudspace_secret_vault_v1';
  const enc=new TextEncoder(), dec=new TextDecoder();
  let key=null, notes=[], passwords=[], section='home';
  const b64=b=>{let s='';for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return btoa(s)};
  const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const random=n=>crypto.getRandomValues(new Uint8Array(n));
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
  const cloudUser=async()=>{const {data,error}=await sb.auth.getUser();if(error)throw error;if(!data.user)throw Error('Login required');return data.user};
  const cloudSave=async()=>{const u=await cloudUser(),payload=read();const {error}=await sb.from('vault_backup').upsert({user_id:u.id,encrypted_payload:payload,format_version:1,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)throw error};
  const cloudLoad=async()=>{const u=await cloudUser();const {data,error}=await sb.from('vault_backup').select('encrypted_payload').eq('user_id',u.id).maybeSingle();if(error)throw error;return data?.encrypted_payload||null};
  const modal=document.createElement('div');
  modal.id='vaultModal'; modal.className='modal'; modal.hidden=true;
  modal.innerHTML=`
    <div class="vault-wrap">
      <header class="vault-top">
        <div class="vault-brand"><div class="vault-mark">✦</div><div><h2>SECRET VAULT</h2><div class="vault-sub">PRIVATE SPACE · ON-DEVICE ENCRYPTION</div></div></div>
        <button class="vault-back" id="vaultClose" type="button">Close</button>
      </header>
      <div id="vaultBody"></div>
      <footer class="vault-status"><span class="vault-status-dot"></span> AES-256-GCM · Encrypted on this device</footer>
    </div>`;
  document.body.appendChild(modal);
  const body=modal.querySelector('#vaultBody');
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const vConfirm=(msg,title='Delete')=>typeof window.tkConfirm==='function'?window.tkConfirm(msg,{title,ok:'Delete',cancel:'Cancel',danger:true}):Promise.resolve(false);
  const vAlert=(title,msg)=>typeof window.tkAlert==='function'?window.tkAlert(title,msg):Promise.resolve();
  const emptyData=()=>({notes:[],passwords:[],createdAt:new Date().toISOString()});
  const showMessage=(el,msg)=>{if(el)el.textContent=msg};
  const persist=async()=>{
    const old=read();
    if(!old?.salt)throw new Error('Vault salt missing');
    const box=await seal(key,{notes,passwords,createdAt:old.createdAt||new Date().toISOString()});
    localStorage.setItem(STORE,JSON.stringify({version:1,salt:old.salt,...box}));cloudSave().catch(e=>console.warn('Vault cloud sync:',e));
  };
  const nav=(active='home')=>`
    <nav class="vault-nav vault-ios-tabbar" aria-label="Vault navigation">
      <button type="button" data-nav="home" class="${active==='home'?'active':''}"><span class="vault-tab-icon">⌂</span><span class="vault-tab-label">Overview</span></button>
      <button type="button" data-nav="notes" class="${active==='notes'?'active':''}"><span class="vault-tab-icon">▤</span><span class="vault-tab-label">Notes</span><i>${notes.length}</i></button>
      <button type="button" data-nav="passwords" class="${active==='passwords'?'active':''}"><span class="vault-tab-icon">▣</span><span class="vault-tab-label">Passwords</span><i>${passwords.length}</i></button>
    </nav>`;
  const bindNav=()=>{
    body.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{section=b.dataset.nav;renderSection()});
  };
  const showSetup=()=>{
    body.innerHTML=`<section class="vault-auth"><div class="vault-auth-icon">✦</div><div class="vault-eyebrow">YOUR PRIVATE SPACE</div><h3>Create your vault</h3><p>One master password protects your private notes and password records with on-device encryption.</p><label>Master password</label><input class="vault-field" id="vPass" type="password" autocomplete="new-password" placeholder="At least 8 characters"><label>Confirm password</label><input class="vault-field" id="vConfirm" type="password" autocomplete="new-password" placeholder="Repeat master password"><button class="vault-action" id="vCreate">Create secure vault <span>→</span></button><p class="vault-error" id="vMsg"></p><small>There is no password reset. Keep your master password safe.</small></section>`;
    body.querySelector('#vCreate').onclick=async()=>{
      const p=body.querySelector('#vPass').value,c=body.querySelector('#vConfirm').value,msg=body.querySelector('#vMsg'),btn=body.querySelector('#vCreate');
      if(p.length<8){showMessage(msg,'Password must be at least 8 characters.');return}
      if(p!==c){showMessage(msg,'Passwords do not match.');return}
      btn.disabled=true;btn.textContent='Creating encrypted vault…';
      try{
        const salt=random(16);key=await derive(p,salt);notes=[];passwords=[];
        const box=await seal(key,emptyData());
        localStorage.setItem(STORE,JSON.stringify({version:1,salt:b64(salt),...box}));cloudSave().catch(e=>console.warn('Vault cloud sync:',e));
        section='home';showVault();
      }catch(e){showMessage(msg,'Could not create vault: '+e.message);btn.disabled=false;btn.textContent='Create secure vault →'}
    };
  };
  const showUnlock=(cloudSaved=null)=>{
    body.innerHTML=`<section class="vault-auth"><div class="vault-auth-icon">✦</div><div class="vault-eyebrow">WELCOME BACK</div><h3>Unlock your vault</h3><p>Your private space is encrypted. Enter your master password to continue.</p><input class="vault-field" id="vPass" type="password" autocomplete="current-password" placeholder="Master password"><button class="vault-action" id="vUnlock">Unlock vault <span>→</span></button><p class="vault-error" id="vMsg"></p></section>`;
    const go=async()=>{
      const p=body.querySelector('#vPass').value,msg=body.querySelector('#vMsg'),btn=body.querySelector('#vUnlock');
      if(!p){showMessage(msg,'Enter your master password.');return}
      btn.disabled=true;btn.textContent='Decrypting…';
      try{
        const saved=read()||cloudSaved;if(!saved)throw Error('Backup missing');key=await derive(p,un64(saved.salt));
        const data=await openSeal(key,saved);
        notes=Array.isArray(data.notes)?data.notes:[];
        passwords=Array.isArray(data.passwords)?data.passwords:[];
        if(!read())localStorage.setItem(STORE,JSON.stringify(saved));
        section='home';showVault();
      }catch(_){key=null;notes=[];passwords=[];showMessage(msg,'Incorrect password or damaged vault data.');btn.disabled=false;btn.textContent='Unlock vault →'}
    };
    body.querySelector('#vUnlock').onclick=go;
    body.querySelector('#vPass').onkeydown=e=>{if(e.key==='Enter')go()};
  };

  const showVault=()=>{
    body.innerHTML=`<section class="vault-dashboard">
      <div class="obs-header">
        <div class="obs-brand">
          <div class="obs-brand-icon">✦</div>
          <div><b>OBSIDIAN</b><small>PERSONAL SECURITY SYSTEM</small></div>
        </div>
        <button class="obs-lock" id="vLock" type="button" aria-label="Lock vault">⌑</button>
      </div>

      <div class="obs-hero">
        <div class="obs-hero-copy">
          <div class="obs-kicker"><span></span> YOUR PRIVATE WORLD</div>
          <h3>Privacy is<br><em>your power.</em></h3>
          <p>Everything important. One protected space.</p>
        </div>
        <div class="obs-emblem">
          <div class="obs-emblem-ring"></div>
          <div class="obs-emblem-core">⌑</div>
        </div>
      </div>

      <div class="obs-security">
        <div class="obs-security-icon">✓</div>
        <div><b>Vault secured</b><small>AES-256-GCM encryption active</small></div>
        <span>PROTECTED</span>
      </div>

      <div class="obs-metrics">
        <div class="obs-metric"><small>YOUR ITEMS</small><strong>${notes.length+passwords.length}</strong><span>Encrypted records</span></div>
        <div class="obs-metric"><small>ENCRYPTION</small><strong>256<span class="obs-unit">-BIT</span></strong><span>AES-GCM standard</span></div>
      </div>

      <div id="vaultSection" class="obs-content"></div>
      ${nav(section)}
    </section>`;

    body.querySelector('#vLock').onclick=lock;
    bindNav();
    renderSection();
  };

  const renderSection=()=>{
    const host=body.querySelector('#vaultSection');
    if(!host)return;

    body.querySelectorAll('[data-nav]').forEach(b=>
      b.classList.toggle('active',b.dataset.nav===section)
    );

    if(section==='home'){
      host.innerHTML=`
        <div class="obs-section-title">
          <div><small>YOUR COLLECTION</small><h4>Explore vault</h4></div>
          <span class="obs-private"><i></i> PRIVATE</span>
        </div>

        <div class="obs-grid">
          <button class="obs-card obs-card-notes" data-open="notes">
            <div class="obs-card-top"><span class="obs-card-icon">▤</span><span class="obs-arrow">↗</span></div>
            <b>Private Notes</b>
            <small>Your thoughts, ideas and memories</small>
            <div class="obs-card-bottom"><strong>${notes.length}</strong><span>RECORDS</span></div>
          </button>

          <button class="obs-card obs-card-passwords" data-open="passwords">
            <div class="obs-card-top"><span class="obs-card-icon">⌑</span><span class="obs-arrow">↗</span></div>
            <b>Password Manager</b>
            <small>Keep your account credentials safe</small>
            <div class="obs-card-bottom"><strong>${passwords.length}</strong><span>ACCOUNTS</span></div>
          </button>

          <div class="obs-card obs-card-coming">
            <div class="obs-card-top"><span class="obs-card-icon">▧</span><span class="obs-coming">SOON</span></div>
            <b>Private Photos</b>
            <small>Encrypted image collection</small>
            <div class="obs-card-bottom"><span>COMING SOON</span></div>
          </div>

          <div class="obs-card obs-card-coming">
            <div class="obs-card-top"><span class="obs-card-icon">▱</span><span class="obs-coming">SOON</span></div>
            <b>Secure Files</b>
            <small>Documents in your private space</small>
            <div class="obs-card-bottom"><span>COMING SOON</span></div>
          </div>
        </div>

        <div class="obs-privacy-note">
          <span>✧</span>
          <div><b>Your privacy comes first</b><small>Your records are encrypted before local storage. Encrypted cloud backup is also supported.</small></div>
        </div>`;
      host.querySelectorAll('[data-open]').forEach(b=>{
        b.onclick=()=>{section=b.dataset.open;renderSection()};
      });

    }else if(section==='notes'){
      host.innerHTML=`
        <div class="obs-section-title">
          <div><small>PERSONAL COLLECTION</small><h4>Private notes</h4></div>
          <button class="vault-small-action" id="nNew">＋ New note</button>
        </div>
        <div class="vault-form obs-form" id="noteForm" hidden>
          <label>NOTE TITLE</label>
          <input class="vault-field" id="vTitle" maxlength="80" placeholder="Give your note a title">
          <label>YOUR NOTE</label>
          <textarea class="vault-field" id="vText" rows="4" maxlength="10000" placeholder="Write something private…"></textarea>
          <button class="vault-action" id="vSave">Encrypt &amp; save note →</button>
          <p class="vault-error" id="nMsg"></p>
        </div>
        <div class="obs-record-heading"><span>YOUR RECORDS</span><b>${notes.length} ITEMS</b></div>
        <div class="vault-list">${notes.length?notes.map((n,i)=>`
          <article class="vault-record">
            <div><b>${esc(n.title||'Untitled')}</b><small>${esc(n.date?new Date(n.date).toLocaleString():'')}</small></div>
            <p>${esc(n.text)}</p>
            <button class="vault-delete" data-note-del="${i}">Delete</button>
          </article>`).join(''):`<div class="vault-empty"><span>▤</span><b>Your space is empty</b><small>Create your first private note.</small></div>`}</div>`;

      const form=host.querySelector('#noteForm');
      host.querySelector('#nNew').onclick=()=>{form.hidden=!form.hidden};
      host.querySelector('#vSave').onclick=async()=>{
        const title=host.querySelector('#vTitle').value.trim();
        const text=host.querySelector('#vText').value.trim();
        const btn=host.querySelector('#vSave');
        if(!title||!text){showMessage(host.querySelector('#nMsg'),'Add both a title and note.');return}
        btn.disabled=true;
        try{
          notes.unshift({title,text,date:new Date().toISOString()});
          await persist();
          renderSection();
          showVaultCounts();
        }catch(e){
          showMessage(host.querySelector('#nMsg'),'Save failed: '+e.message);
          btn.disabled=false;
        }
      };
      host.querySelectorAll('[data-note-del]').forEach(b=>b.onclick=async()=>{
        const i=Number(b.dataset.noteDel);
        if(!(await vConfirm('Permanently delete this note?','Delete Note')))return;
        const old=notes.slice();
        notes.splice(i,1);
        try{await persist();renderSection();showVaultCounts()}
        catch(e){notes=old;vAlert('Delete Failed',e.message)}
      });

    }else if(section==='passwords'){
      host.innerHTML=`
        <div class="obs-section-title">
          <div><small>CREDENTIAL STORAGE</small><h4>Password manager</h4></div>
          <button class="vault-small-action" id="pNew">＋ Add login</button>
        </div>
        <div class="vault-form obs-form" id="passForm" hidden>
          <label>SERVICE / WEBSITE</label>
          <input class="vault-field" id="pSite" maxlength="100" placeholder="e.g. Example.com">
          <label>USERNAME / EMAIL</label>
          <input class="vault-field" id="pUser" maxlength="160" placeholder="Username or email">
          <label>PASSWORD</label>
          <input class="vault-field" id="pSecret" maxlength="500" type="password" placeholder="Account password">
          <button class="vault-action" id="pSave">Encrypt &amp; save login →</button>
          <p class="vault-error" id="pMsg"></p>
        </div>
        <div class="obs-record-heading"><span>SAVED ACCOUNTS</span><b>${passwords.length} ITEMS</b></div>
        <div class="vault-list">${passwords.length?passwords.map((p,i)=>`
          <article class="vault-record vault-pass-record">
            <div><b>${esc(p.site||'Account')}</b><small>${esc(p.username||'')}</small></div>
            <div class="vault-secret-row">
              <input readonly type="password" value="${esc(p.secret)}" id="secret${i}">
              <button class="vault-reveal" data-reveal="${i}">Show</button>
              <button class="vault-reveal" data-copy="${i}">Copy</button>
            </div>
            <button class="vault-delete" data-pass-del="${i}">Delete login</button>
          </article>`).join(''):`<div class="vault-empty"><span>⌑</span><b>No accounts saved</b><small>Your saved credentials will appear here.</small></div>`}</div>`;

      const form=host.querySelector('#passForm');
      host.querySelector('#pNew').onclick=()=>{form.hidden=!form.hidden};
      host.querySelector('#pSave').onclick=async()=>{
        const site=host.querySelector('#pSite').value.trim();
        const username=host.querySelector('#pUser').value.trim();
        const secret=host.querySelector('#pSecret').value;
        const btn=host.querySelector('#pSave');
        if(!site||!secret){showMessage(host.querySelector('#pMsg'),'Enter a service name and password.');return}
        btn.disabled=true;
        try{
          passwords.unshift({site,username,secret,date:new Date().toISOString()});
          await persist();
          renderSection();
          showVaultCounts();
        }catch(e){
          passwords.shift();
          showMessage(host.querySelector('#pMsg'),'Save failed: '+e.message);
          btn.disabled=false;
        }
      };
      host.querySelectorAll('[data-reveal]').forEach(b=>b.onclick=()=>{
        const input=host.querySelector('#secret'+b.dataset.reveal);
        const show=input.type==='password';
        input.type=show?'text':'password';
        b.textContent=show?'Hide':'Show';
      });
      host.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
        const val=passwords[Number(b.dataset.copy)]?.secret||'';
        try{
          await navigator.clipboard.writeText(val);
          b.textContent='Copied';
          setTimeout(()=>b.textContent='Copy',1400);
        }catch(_){vAlert('Clipboard Unavailable','Clipboard access unavailable in this browser.')}
      });
      host.querySelectorAll('[data-pass-del]').forEach(b=>b.onclick=async()=>{
        const i=Number(b.dataset.passDel);
        if(!(await vConfirm('Permanently delete this login?','Delete Login')))return;
        const old=passwords.slice();
        passwords.splice(i,1);
        try{await persist();renderSection();showVaultCounts()}
        catch(e){passwords=old;vAlert('Delete Failed',e.message)}
      });
    }
  };

  const showVaultCounts=()=>{
    const totalEl=body.querySelector('.obs-metric strong');
    if(totalEl)totalEl.textContent=String(notes.length+passwords.length);
    const nBadge=body.querySelector('[data-nav="notes"] i');
    if(nBadge)nBadge.textContent=String(notes.length);
    const pBadge=body.querySelector('[data-nav="passwords"] i');
    if(pBadge)pBadge.textContent=String(passwords.length);
  };
  function closeVaultFull(){lock();modal.hidden=true;document.body.style.overflow=''}
  modal._vaultClose=()=>{
    if(key&&section!=='home'){
      section='home';
      renderSection();
      return;
    }
    closeVaultFull();
  };
  function lock(){key=null;notes=[];passwords=[];section='home';showUnlock()}
  async function openVault(){
    modal.hidden=false;document.body.style.overflow='hidden';
    if(!window.crypto?.subtle||!window.crypto?.getRandomValues){body.innerHTML='<section class="vault-auth"><h3>Secure encryption unavailable</h3><p>This browser does not provide Web Crypto.</p></section>';return}
    if(read()){showUnlock();return}
    body.innerHTML='<section class="vault-auth"><h3>Checking cloud backup…</h3><p>Please wait.</p></section>';
    try{const backup=await cloudLoad();if(backup)showUnlock(backup);else showSetup()}
    catch(e){body.innerHTML='<section class="vault-auth"><h3>Cloud unavailable</h3><p>Login and check your internet connection.</p><button class="vault-action" id="vRetry">Retry</button></section>';body.querySelector('#vRetry').onclick=openVault}
  }
  modal.querySelector('#vaultClose').onclick=closeVaultFull;
  modal.addEventListener('click',e=>e.stopPropagation());
  document.addEventListener('click',e=>{
    const card=e.target.closest('#csVault');
    if(card){e.preventDefault();e.stopImmediatePropagation();openVault()}
  },true);
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden&&!document.querySelector('.tk-dlg-bg'))closeVaultFull()});

  // iOS-style edge swipe: swipe right from the left edge to go back.
  let vaultTouchStart=null;
  modal.addEventListener('touchstart',e=>{
    if(modal.hidden || !e.touches || e.touches.length!==1)return;
    const t=e.touches[0];
    vaultTouchStart={x:t.clientX,y:t.clientY};
  },{passive:true});
  modal.addEventListener('touchend',e=>{
    if(!vaultTouchStart || !e.changedTouches || !e.changedTouches.length)return;
    const start=vaultTouchStart;vaultTouchStart=null;
    const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;
    if(start.x<=28 && dx>=85 && Math.abs(dy)<75){
      if(section!=='home'){
        section='home';
        renderSection();
        const host=body.querySelector('#vaultSection');
        if(host){host.classList.remove('vault-ios-edge-back');void host.offsetWidth;host.classList.add('vault-ios-edge-back')}
        body.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav==='home'));
      }else{
        lock();modal.hidden=true;document.body.style.overflow='';
      }
    }
  },{passive:true});

})();