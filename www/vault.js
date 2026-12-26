(()=>{
  'use strict';
  const STORE='cloudspace_secret_vault_v1';
  const SET_KEY='cloudspace_secret_vault_settings_v1';
  const enc=new TextEncoder(), dec=new TextDecoder();
  let key=null, notes=[], passwords=[], createdAt=null, section='home';
  let noteSearch='', passSearch='', noteFilter='all', passFilter='all';
  let editing=null, expanded=new Set(), revealed=new Set(), revealTimers={};
  let settings={theme:'system',autoLock:5};
  let cloudState='idle', lastActivity=Date.now(), idleTimer=null, toastTimer=null, syncChain=Promise.resolve(), localChain=Promise.resolve();
  let openSeq=0, storeGen=0;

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
  const emptyState=(ic,title,text,actions='',tone='')=>`<div class="vt-empty"><span class="vt-empty-ico${tone?' '+tone:''}">${icon(ic)}</span><b>${title}</b><small>${text}</small>${actions?`<div class="vt-empty-actions">${actions}</div>`:''}</div>`;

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
    const g=storeGen;
    const u=await cloudUser(); if(g!==storeGen)return;
    const payload=read();
    if(!payload)throw Error('Nothing to back up');
    if(g!==storeGen)return;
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

  /* ---------- brand logos for saved logins ---------- */
  const btxt=(t,size=10,weight=800,y=0,extra='')=>`<text x="12" y="${y||(12+size*0.35)}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="${weight}" font-size="${size}" fill="currentColor" letter-spacing="-.3"${extra}>${t}</text>`;
  const mkBrand=(id,name,match,bg,glyph,o={})=>({id,name,match,bg,glyph,fg:o.fg||'#fff',lt:!!o.lt,dk:!!o.dk,vb:o.vb||'0 0 24 24'});
  const BRANDS=[
    mkBrand('gmail','Gmail',['gmail','googlemail','mail.google'],'#ffffff','<path fill="#4285F4" d="M58.18 192.05V93.14L27.51 65.08 0 49.5v125.1c0 9.65 7.82 17.45 17.45 17.45h40.73Z"/><path fill="#34A853" d="M197.82 192.05h40.73c9.65 0 17.45-7.83 17.45-17.46V49.5l-31.15 17.84-27.03 25.8v98.91Z"/><path fill="#EA4335" d="m58.18 93.14-4.17-38.65 4.17-36.99L128 69.87l69.82-52.37 4.67 35-4.67 40.64L128 145.5z"/><path fill="#FBBC04" d="M197.82 17.5v75.64L256 49.5V26.23c0-21.58-24.64-33.89-41.89-20.94l-16.29 12.21Z"/><path fill="#C5221F" d="m0 49.5 26.76 20.07 31.42 23.57V17.5L41.89 5.29C24.61-7.66 0 4.65 0 26.23V49.5Z"/>',{lt:true,vb:'0 0 256 193'}),
    mkBrand('youtube','YouTube',['youtube','youtu.be'],'#FF0000','<path d="M9.8 8.1 16.6 12l-6.8 3.9Z" fill="#fff"/>'),
    mkBrand('gemini','Gemini',['gemini'],'linear-gradient(135deg,#4285F4,#9B72CB 55%,#D96570)','<path d="M12 4c.6 4.3 2.7 6.4 7 7-4.3.6-6.4 2.7-7 7-.6-4.3-2.7-6.4-7-7 4.3-.6 6.4-2.7 7-7Z" fill="#fff"/>'),
    mkBrand('google','Google',['google','google workspace','g suite','gsuite','google drive','google docs','google play'],'#ffffff','<path fill="#4285F4" d="M21.35 11.1H12v3.8h5.35c-.23 1.2-.93 2.26-1.98 2.95v2.45h3.2c1.88-1.73 2.96-4.28 2.96-7.3 0-.65-.06-1.3-.18-1.9z"/><path fill="#34A853" d="M12 22c2.7 0 4.96-.9 6.62-2.42l-3.2-2.45c-.9.6-2.04.95-3.42.95-2.6 0-4.8-1.76-5.6-4.12H3.1v2.52C4.75 19.9 8.1 22 12 22z"/><path fill="#FBBC05" d="M6.4 13.96c-.2-.6-.32-1.25-.32-1.96s.12-1.36.32-1.96V7.52H3.1C2.4 8.9 2 10.4 2 12s.4 3.1 1.1 4.48l3.3-2.52z"/><path fill="#EA4335" d="M12 5.9c1.47 0 2.8.5 3.83 1.5l2.87-2.87C16.95 2.9 14.7 2 12 2 8.1 2 4.75 4.1 3.1 7.52l3.3 2.52C7.2 7.66 9.4 5.9 12 5.9z"/>',{lt:true}),
    mkBrand('outlook','Outlook',['outlook','hotmail','live.com','msn'],'#0F6CBD','<path d="M4.5 8.2 12 13.1l7.5-4.9v7.7h-15V8.2Z" fill="#fff"/><path d="M4.5 8.2 12 13.1l7.5-4.9" fill="none" stroke="#0F6CBD" stroke-width="1.4" stroke-linejoin="round"/>'),
    mkBrand('microsoft','Microsoft',['microsoft','office 365','office.com','onedrive','skype'],'#ffffff','<rect x="5.6" y="5.6" width="6" height="6" fill="#F25022"/><rect x="12.4" y="5.6" width="6" height="6" fill="#7FBA00"/><rect x="5.6" y="12.4" width="6" height="6" fill="#00A4EF"/><rect x="12.4" y="12.4" width="6" height="6" fill="#FFB900"/>',{lt:true}),
    mkBrand('facebook','Facebook',['facebook','fb.com','fb'],'#1877F2','<path d="M13.6 20v-6.1h2.1l.3-2.5h-2.4V9.8c0-.7.2-1.2 1.2-1.2h1.3V6.4c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.8H8.9v2.5H11V20h2.6Z" fill="#fff"/>'),
    mkBrand('instagram','Instagram',['instagram','insta','ig'],'radial-gradient(circle at 28% 106%,#fdf497 0%,#fdf497 5%,#fd5949 45%,#d6249f 60%,#285AEB 90%)','<g fill="none" stroke="#fff" stroke-width="1.9"><rect x="5.4" y="5.4" width="13.2" height="13.2" rx="4"/><circle cx="12" cy="12" r="3.2"/></g><circle cx="16.5" cy="7.5" r="1" fill="#fff"/>'),
    mkBrand('whatsapp','WhatsApp',['whatsapp','wa.me'],'#25D366','<path d="M12 4.2a7.7 7.7 0 0 0-6.5 11.8l-1 3.6 3.7-.9A7.7 7.7 0 1 0 12 4.2Z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8.5c-.3.6-.5 1.3-.2 2.2.5 1.6 1.8 3.2 3.5 4.1 1 .5 2 .6 2.6.3.4-.2.9-.7 1.1-1.1l-2-1.2c-.3.3-.6.5-1 .4-1-.3-2-1.1-2.6-2.1-.2-.4-.1-.8.1-1.2L9 8.5Z" fill="#fff"/>'),
    mkBrand('telegram','Telegram',['telegram','t.me','telegram web'],'#229ED9','<path d="M20.2 4.6 3.8 10.9c-.9.3-.9 1.5 0 1.8l4.1 1.3 1.5 4.9c.2.7 1.1.9 1.6.4l2.2-2.1 4 2.9c.6.5 1.5.1 1.7-.7l2.1-13c.2-.9-.7-1.6-1.5-1.2Z" fill="#fff"/><path d="m8.3 14 9.1-6.7-7.1 7.2-.3 3.1-1.7-3.6Z" fill="#229ED9"/>'),
    mkBrand('x','X',['twitter','x.com','x'],'#000000','<path d="M5.2 5h3.5l3.7 4.9L16.6 5h2.1l-5.4 6.2L19.2 19h-3.5l-4-5.4L7.1 19H5l5.9-6.8L5.2 5Z" fill="#fff"/>',{dk:true}),
    mkBrand('tiktok','TikTok',['tiktok','tik tok'],'#000000','<g><path d="M14.5 4.5c.4 2.3 1.9 3.7 4.1 3.9v2.7c-1.5.1-2.9-.4-4.1-1.3v5.3a4.9 4.9 0 1 1-4.2-4.9v2.8a2.2 2.2 0 1 0 1.5 2.1V4.5h2.7Z" fill="#25F4EE" transform="translate(-.55 -.25)"/><path d="M14.5 4.5c.4 2.3 1.9 3.7 4.1 3.9v2.7c-1.5.1-2.9-.4-4.1-1.3v5.3a4.9 4.9 0 1 1-4.2-4.9v2.8a2.2 2.2 0 1 0 1.5 2.1V4.5h2.7Z" fill="#FE2C55" transform="translate(.55 .25)"/><path d="M14.5 4.5c.4 2.3 1.9 3.7 4.1 3.9v2.7c-1.5.1-2.9-.4-4.1-1.3v5.3a4.9 4.9 0 1 1-4.2-4.9v2.8a2.2 2.2 0 1 0 1.5 2.1V4.5h2.7Z" fill="#fff"/></g>',{dk:true}),
    mkBrand('snapchat','Snapchat',['snapchat','snap'],'#FFFC00','<path d="M12 5.3c-2.5 0-3.7 1.7-3.7 3.9 0 .9.2 1.6.2 1.9-.1.2-.6.6-1.6.8-.3.1-.5.4-.3.8.2.4 1.1.7 1.8.9.2.1.2.4.1.8-.3.9-.9 1.7-1.9 2.2-.3.1-.3.5 0 .6.6.2 1.3.2 1.9.1.2 0 .4.3.5.6.2.6.6.9 1.3.9.5 0 .9-.2 1.6-.2s1.1.2 1.6.2c.7 0 1.1-.3 1.3-.9.1-.3.3-.6.5-.6.6.1 1.3.1 1.9-.1.3-.1.3-.5 0-.6-1-.5-1.6-1.3-1.9-2.2-.1-.4-.1-.7.1-.8.7-.2 1.6-.5 1.8-.9.2-.4 0-.7-.3-.8-1-.2-1.5-.6-1.6-.8 0-.3.2-1 .2-1.9 0-2.2-1.2-3.9-3.7-3.9Z" fill="#fff" stroke="#1a1a1a" stroke-width="1.1" stroke-linejoin="round"/>',{fg:'#1a1a1a'}),
    mkBrand('linkedin','LinkedIn',['linkedin'],'#0A66C2',btxt('in',11,800,16.1)),
    mkBrand('github','GitHub',['github'],'#24292f','<path d="M12 3.5a8.5 8.5 0 0 0-2.7 16.6c.4.1.6-.2.6-.4v-1.6c-2.4.5-2.9-1.1-2.9-1.1-.4-1-1-1.3-1-1.3-.8-.5.1-.5.1-.5.9.1 1.4.9 1.4.9.8 1.4 2.1 1 2.6.8.1-.6.3-1 .6-1.2-1.9-.2-3.9-1-3.9-4.3 0-.9.3-1.7.9-2.3-.1-.2-.4-1.1.1-2.3 0 0 .7-.2 2.4.9a8.3 8.3 0 0 1 4.3 0c1.6-1.1 2.4-.9 2.4-.9.5 1.2.2 2.1.1 2.3.5.6.9 1.4.9 2.3 0 3.3-2 4.1-3.9 4.3.3.3.6.8.6 1.6v2.3c0 .2.2.5.6.4A8.5 8.5 0 0 0 12 3.5Z" fill="#fff"/>',{dk:true}),
    mkBrand('discord','Discord',['discord'],'#5865F2','<path d="M8.3 7.2c1.1-.6 2.4-.9 3.7-.9s2.6.3 3.7.9l1.8 1c1 1.5 1.6 3.4 1.7 5.6-.9 1.2-2.2 2.1-3.8 2.8l-.8-1.4c.5-.2 1-.5 1.4-.9-2.4 1-5 1-7.4 0 .4.4.9.7 1.4.9l-.8 1.4c-1.6-.7-2.9-1.6-3.8-2.8.1-2.2.7-4.1 1.7-5.6l1-.7Z" fill="#fff"/><circle cx="9.6" cy="12.3" r="1.2" fill="#5865F2"/><circle cx="14.4" cy="12.3" r="1.2" fill="#5865F2"/>'),
    mkBrand('apple','Apple',['apple','icloud','apple id','app store'],'#111111','<path d="M16.4 12.7c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.7.8-3.4.8-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.2 0 2-1.1 2.8-2.2.9-1.3 1.3-2.6 1.3-2.6s-2.5-1-2.7-3.9ZM14.3 5.9c.6-.8 1-1.8.9-2.9-.9 0-2 .6-2.6 1.4-.6.7-1.1 1.8-.9 2.8 1 .1 1.9-.5 2.6-1.3Z" fill="#fff"/>',{dk:true}),
    mkBrand('amazon','Amazon',['amazon','amazon web services','aws','prime video','audible'],'#232F3E',btxt('a',15,800,16.2)+'<path d="M7.2 17.6c2.9 1.7 6.4 1.9 9.2.5" fill="none" stroke="#FF9900" stroke-width="1.7" stroke-linecap="round"/>'),
    mkBrand('netflix','Netflix',['netflix'],'#141414','<path d="M7.8 4.5H10.6V19.5H7.8zM13.4 4.5H16.2V19.5H13.4z" fill="#B1060F"/><path d="M7.8 4.5H10.6L16.2 19.5H13.4z" fill="#E50914"/>',{dk:true}),
    mkBrand('spotify','Spotify',['spotify'],'#1DB954','<g fill="none" stroke="#121212" stroke-linecap="round"><path d="M7.2 9.6c3.3-1 6.9-.6 9.7 1.1" stroke-width="1.9"/><path d="M7.8 12.4c2.7-.7 5.5-.3 7.7 1" stroke-width="1.6"/><path d="M8.4 15c2-.5 4.1-.2 5.7.7" stroke-width="1.3"/></g>'),
    mkBrand('paypal','PayPal',['paypal'],'#003087','<path d="M7.6 19 10 5.4h4.5c2.7 0 4.2 1.5 3.6 4-.6 2.8-2.7 4.4-5.6 4.4h-1.8L10 19H7.6Z" fill="#fff"/><path d="M11.4 19 12 15.2h1.8c2.5 0 4.3-1.3 4.9-3.6.2.8.1 1.7-.3 2.5-.8 1.8-2.6 2.8-4.9 2.8h-1.2L12 19h-.6Z" fill="#009CDE"/>'),
    mkBrand('steam','Steam',['steam','steamcommunity'],'linear-gradient(135deg,#1b2838,#2a475e)','<circle cx="14.6" cy="8.7" r="3.2" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="14.6" cy="8.7" r="1" fill="#fff"/><path d="M11.8 10.2 6 13.2" stroke="#fff" stroke-width="1.8"/><circle cx="5.1" cy="13.7" r="1.9" fill="#fff"/>'),
    mkBrand('reddit','Reddit',['reddit'],'#FF4500','<circle cx="12" cy="13.1" r="5.8" fill="#fff"/><circle cx="9.8" cy="12.5" r="1.1" fill="#FF4500"/><circle cx="14.2" cy="12.5" r="1.1" fill="#FF4500"/><path d="M9.6 15c1.5 1 3.3 1 4.8 0" fill="none" stroke="#FF4500" stroke-width="1.1" stroke-linecap="round"/><path d="m12 7.4 1-3 2.2.5" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><circle cx="15.6" cy="4.9" r="1" fill="#fff"/>'),
    mkBrand('pinterest','Pinterest',['pinterest'],'#E60023','<path d="M12 4.8c-3.7 0-5.8 2.5-5.8 5.2 0 1.3.5 2.4 1.5 2.8.2.1.4 0 .5-.2l.2-.8c.1-.2 0-.4-.1-.5-.4-.5-.7-1.1-.7-1.9 0-2 1.5-3.7 4-3.7 2.2 0 3.6 1.4 3.6 3.3 0 2.3-1 4.2-2.5 4.2-.8 0-1.4-.7-1.2-1.5.2-1 .7-2.1.7-2.8 0-.6-.3-1.1-1-1.1-.9 0-1.6.9-1.6 2.1 0 .8.3 1.3.3 1.3l-1.1 4.7c-.3 1.3 0 3 0 3.1 0 .1.2.2.3.1.1-.2 1.4-1.8 1.8-3.4l.7-2.5c.3.7 1.3 1.3 2.4 1.3 3.1 0 5.2-2.9 5.2-6.1 0-2.6-2.2-5.2-5.7-5.2Z" fill="#fff"/>'),
    mkBrand('twitch','Twitch',['twitch'],'#9146FF','<path d="M6.2 4.4h12.6v9.4l-3.5 3.5h-2.6L10.4 19.6H8.7v-2.3H5.4V6.2l.8-1.8Zm1.7 2.1v9.9h2.7v1.8l1.8-1.8h3.1l1.6-1.7V6.5H7.9Z" fill="#fff"/><path d="M11.2 9.2v3.3M14.7 9.2v3.3" stroke="#9146FF" stroke-width="1.5" stroke-linecap="round"/>'),
    mkBrand('zoom','Zoom',['zoom','zoom.us'],'#2D8CFF','<rect x="5" y="8.4" width="9.6" height="7.2" rx="1.8" fill="#fff"/><path d="m15.4 11 3.6-2.2v6.4l-3.6-2.2v-2Z" fill="#fff"/>'),
    mkBrand('dropbox','Dropbox',['dropbox'],'#0061FF','<path d="M12 5 7 8.2l5 3.2 5-3.2L12 5ZM7 14.2l5 3.2v-3.1l-2.7-1.7L7 14.2ZM17 14.2l-2.3-1.6L12 14.3v3.1l5-3.2ZM12 13.2l2.9-1.9-2.9-1.8-2.9 1.8L12 13.2Z" fill="#fff"/>'),
    mkBrand('chatgpt','ChatGPT',['chatgpt','chat gpt','openai'],'#10A37F','<g fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"><path d="M12 5.2c1.8 0 3.2 1.1 3.7 2.6 1.5.3 2.7 1.6 2.7 3.2 0 1.1-.5 2-1.4 2.6.2 1.7-.9 3.4-2.6 3.8-1 .3-2 .1-2.8-.5-1.2.9-2.9.9-4-.1-.8-.7-1.2-1.7-1.1-2.7-1.3-.6-2.1-1.9-2.1-3.3 0-1.5.9-2.8 2.3-3.3.2-1.6 1.5-2.9 3.1-3.1.8-.1 1.6.1 2.2.8Z"/><path d="M12 8.4v3.8m3.3-1.9L12 12.2m0 0-3.3-1.9m3.3 5.6v-3.7"/></g>'),
    mkBrand('canva','Canva',['canva'],'linear-gradient(135deg,#00C4CC,#7D2AE8)',btxt('C',14,800,17,' font-style="italic"')),
    mkBrand('uber','Uber',['uber','uber eats'],'#000000',btxt('U',13,800,16.5),{dk:true}),
    mkBrand('playstation','PlayStation',['playstation','psn'],'#003791',btxt('PS',9.5,800,15.3)),
    mkBrand('xbox','Xbox',['xbox','xbox live'],'#107C10','<circle cx="12" cy="12" r="7.8" fill="#fff"/><path d="M8.4 7.6c2.4 1.7 4.9 4.4 6 7.4M15.6 7.6c-2.4 1.7-4.9 4.4-6 7.4" fill="none" stroke="#107C10" stroke-width="1.9" stroke-linecap="round"/>'),
    mkBrand('figma','Figma',['figma'],'#1E1E1E','<g><path d="M9.5 4.5h2.5v5H9.5a2.5 2.5 0 0 1 0-5Z" fill="#F24E1E"/><path d="M12 4.5h2.5a2.5 2.5 0 0 1 0 5H12v-5Z" fill="#FF7262"/><path d="M9.5 9.5H12v5H9.5a2.5 2.5 0 0 1 0-5Z" fill="#A259FF"/><circle cx="14.5" cy="12" r="2.5" fill="#1ABCFE"/><path d="M9.5 14.5H12v2.3a2.5 2.5 0 1 1-2.5-2.3Z" fill="#0ACF83"/></g>',{dk:true}),
    mkBrand('yahoo','Yahoo',['yahoo','ymail'],'#5F01D1',btxt('y!',11.5,900,16.2)),
    mkBrand('proton','Proton',['proton','protonmail','proton.me'],'#6D4AFF',btxt('P',13,800,16.8)),
  ];
  const escRe=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  BRANDS.forEach(b=>{b.re=new RegExp('(?:^|[^a-z0-9])(?:'+b.match.map(escRe).join('|')+')(?:$|[^a-z0-9])')});
  const foldBrand=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const brandFor=p=>{
    const site=foldBrand(p.site), email=foldBrand(p.username);
    const at=email.indexOf('@'), userDomain=at>=0?email.slice(at+1):'';
    const hit=text=>text?BRANDS.find(b=>b.re.test(text)):null;
    const domainBrand=hit(userDomain);
    if(domainBrand&&domainBrand.id==='gmail')return domainBrand;
    return hit(site)||domainBrand;
  };
  const domainOf=p=>{
    const extract=s=>{
      let t=foldBrand(s).replace(/^[a-z][a-z0-9+.-]*:\/\//,'').replace(/^www\./,'');
      const m=t.match(/^([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?:[/?#:\s]|$)/);
      return m?m[1]:'';
    };
    const em=foldBrand(p.username).match(/@([a-z0-9-]+(?:\.[a-z0-9-]+)+)/);
    return extract(p.site)||(em?em[1]:'');
  };
  const hueFor=s=>{let h=0;const t=String(s||'?');for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%360;return h};
  const brandAvatar=(p,cls='')=>{
    const brand=brandFor(p);
    if(brand){
      const k='vt-avatar vt-brand'+(brand.lt?' lt':'')+(brand.dk?' dk':'')+(cls?' '+cls:'');
      return `<span class="${k}" data-brand="${brand.id}" style="background:${brand.bg};color:${brand.fg}" aria-hidden="true"><svg viewBox="${brand.vb}" aria-hidden="true">${brand.glyph}</svg></span>`;
    }
    const raw=String(p.site||''), letter=esc((raw.trim().charAt(0)||'?').toUpperCase());
    const hue=hueFor(raw||p.username);
    const grad=`linear-gradient(145deg,hsl(${hue} 60% 48%),hsl(${(hue+42)%360} 58% 36%))`;
    if(cls)cls=' '+cls;
    const domain=domainOf(p);
    if(domain){
      const src='https://www.google.com/s2/favicons?domain='+encodeURIComponent(domain)+'&sz=128';
      return `<span class="vt-avatar vt-brand vt-avatar-remote${cls}" data-brand="remote" style="background:${grad}" aria-hidden="true"><span class="vt-avatar-letter">${letter}</span><img src="${esc(src)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.remove()"></span>`;
    }
    return `<span class="vt-avatar vt-brand${cls}" data-brand="letter" style="background:${grad}" aria-hidden="true">${letter}</span>`;
  };
  const brandPreviewHTML=(site,username)=>{
    if(!foldBrand(site)&&!foldBrand(username))return `<span class="vt-avatar vt-brand vt-avatar-empty" aria-hidden="true">${icon('key')}</span>`;
    return brandAvatar({site,username});
  };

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
    const g=storeGen;
    const p=syncChain.catch(()=>{}).then(()=>{if(g!==storeGen)return;return cloudSave()}).then(()=>{if(g===storeGen)setCloud('synced')}).catch(e=>{if(g!==storeGen)return;console.warn('Vault cloud sync:',e);setCloud(canCloud()?'error':'local')});
    syncChain=p; return p;
  };
  const cloudAutoSync=()=>{
    if(!canCloud()){setCloud('local');return Promise.resolve()}
    setCloud('syncing');
    return startCloudSync();
  };
  const persistLocal=()=>{
    const g=storeGen;
    const p=localChain.catch(()=>{}).then(async()=>{
      if(g!==storeGen)return;
      const old=read();
      if(!old?.salt)throw Error('Vault data missing');
      if(!key)throw Error('Vault is locked');
      const box=await seal(key,{notes,passwords,createdAt:createdAt||old.createdAt||new Date().toISOString()});
      if(g!==storeGen)return;
      localStorage.setItem(STORE,JSON.stringify({version:1,salt:old.salt,...box}));
    });
    localChain=p;
    return p;
  };
  const persist=async()=>{const g=storeGen;await persistLocal();if(g!==storeGen)return;return cloudAutoSync()};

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

  const authSkeleton=()=>`
      <span class="vt-skel vt-skel-glyph"></span>
      <span class="vt-skel vt-skel-eyebrow"></span>
      <span class="vt-skel vt-skel-title"></span>
      <span class="vt-skel vt-skel-sub"></span>
      <span class="vt-skel vt-skel-sub short"></span>
      <span class="vt-skel vt-skel-label"></span>
      <span class="vt-skel vt-skel-field"></span>
      <span class="vt-skel vt-skel-err"></span>
      <span class="vt-skel vt-skel-btn"></span>
      <span class="vt-skel vt-skel-link"></span>
      <div class="vt-skel-status" role="status"><span class="vt-spin" aria-hidden="true"></span> Checking cloud backup…</div>`;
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
      const g=storeGen;
      try{
        const salt=random(16); key=await derive(p,salt); notes=[]; passwords=[]; createdAt=new Date().toISOString();
        const box=await seal(key,{notes,passwords,createdAt});
        if(g!==storeGen)return;
        localStorage.setItem(STORE,JSON.stringify({version:1,salt:b64(salt),...box}));
        section='home'; showVault(); armAutoLock();
        toast('Vault created & encrypted');
        if(canCloud()){setCloud('syncing');startCloudSync()}else setCloud('local');
      }catch(e){if(g!==storeGen)return;showError(msg,'Could not create vault: '+e.message);btn.disabled=false;btn.textContent='Create secure vault'}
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

  const vaultWheelSVG=(side='')=>{
    const ticks=Array.from({length:24},(_,i)=>{
      const a=i*15, major=i%3===0;
      const r1=major?66:70, r2=75;
      const rad=a*Math.PI/180;
      const x1=(110+r1*Math.sin(rad)).toFixed(1), y1=(110-r1*Math.cos(rad)).toFixed(1);
      const x2=(110+r2*Math.sin(rad)).toFixed(1), y2=(110-r2*Math.cos(rad)).toFixed(1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${major?'#d5e2eb':'#6f808c'}" stroke-width="${major?2.2:1.2}" stroke-linecap="round"/>`;
    }).join('');
    const bolts=Array.from({length:8},(_,i)=>{
      const rad=(i*45+22.5)*Math.PI/180;
      const cx=(110+97*Math.sin(rad)).toFixed(1), cy=(110-97*Math.cos(rad)).toFixed(1);
      return `<circle cx="${cx}" cy="${cy}" r="5.2" fill="#2c353d" stroke="#53636f" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="2.2" fill="#13191e"/>`;
    }).join('');
    const spokes=Array.from({length:6},(_,i)=>`
      <g transform="rotate(${i*60} 110 110)">
        <rect x="106.2" y="45" width="7.6" height="44" rx="3.8" fill="url(#vtSpoke${side})" stroke="#101519" stroke-width=".7"/>
        <circle cx="110" cy="48" r="6.4" fill="url(#vtKnob${side})" stroke="#12181d" stroke-width="1"/>
      </g>`).join('');
    return `<svg class="vt-door-svg" viewBox="0 0 220 220" aria-hidden="true">
      <defs>
        <radialGradient id="vtRim${side}" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#5d6e7b"/>
          <stop offset="48%" stop-color="#2c353d"/>
          <stop offset="100%" stop-color="#12171c"/>
        </radialGradient>
        <radialGradient id="vtPlate${side}" cx="40%" cy="32%" r="70%">
          <stop offset="0%" stop-color="#35414b"/>
          <stop offset="55%" stop-color="#1d252c"/>
          <stop offset="100%" stop-color="#0f1418"/>
        </radialGradient>
        <linearGradient id="vtSpoke${side}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#485662"/>
          <stop offset="50%" stop-color="#d7e4ec"/>
          <stop offset="100%" stop-color="#323d46"/>
        </linearGradient>
        <radialGradient id="vtKnob${side}" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#eef5f9"/>
          <stop offset="55%" stop-color="#7c8d99"/>
          <stop offset="100%" stop-color="#263038"/>
        </radialGradient>
      </defs>
      <circle cx="110" cy="110" r="106" fill="url(#vtRim${side})" stroke="#0b0f13" stroke-width="2"/>
      ${bolts}
      <circle cx="110" cy="110" r="88" fill="#0d1216" stroke="#222d36" stroke-width="1.5"/>
      <circle class="vt-led-ring" cx="110" cy="110" r="84" fill="none" stroke-width="4.5" stroke-dasharray="56 14 26 14 68 14 34 14" stroke-linecap="round"/>
      <circle cx="110" cy="110" r="78" fill="url(#vtPlate${side})" stroke="#455562" stroke-width="1.2"/>
      <circle cx="110" cy="110" r="64" fill="none" stroke="#10161b" stroke-width="2"/>
      ${ticks}
      <g class="vt-wheel-group">
        <circle cx="110" cy="110" r="59" fill="none" stroke="url(#vtSpoke${side})" stroke-width="7.5"/>
        <circle cx="110" cy="110" r="55" fill="none" stroke="#0c1115" stroke-width="1.2"/>
        ${spokes}
        <circle cx="110" cy="110" r="24" fill="url(#vtRim${side})" stroke="#6b7c88" stroke-width="1.4"/>
      </g>
      <circle class="vt-core-glow" cx="110" cy="110" r="20" fill="#0c1419" stroke-width="2"/>
      <g class="vt-padlock" transform="translate(110 110)">
        <path class="vt-shackle" d="M-6 -2V-6a6 6 0 0 1 12 0v4" fill="none" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="-8.5" y="-2" width="17" height="12.5" rx="3" fill="none" stroke-width="2.4"/>
        <circle cx="0" cy="4.2" r="1.8" class="vt-keyhole"/>
      </g>
    </svg>`;
  };

  let unlockAnimSeq=0;
  const showUnlock=(cloudSaved=null)=>{
    editing=null;
    const mySeq=++unlockAnimSeq;
    let dialAngle=0, errResetTimer=null;
    body.innerHTML=authShell(`
      <div class="vt-unlock-head">
        <div class="vt-eyebrow" id="vEyebrow">ENCRYPTED VAULT</div>
        <h2 id="vHeadTitle">Unlock your vault</h2>
        <p id="vHeadSub">Enter your master password to open the vault.</p>
      </div>
      <div class="vt-bracket-wrap" id="vBracketWrap">
        <i class="vt-br tl"></i><i class="vt-br tr"></i><i class="vt-br bl"></i><i class="vt-br br"></i>
        <div class="vt-secret-field">
          <input class="vt-input" id="vPass" type="password" autocomplete="current-password" placeholder="Master password">
          <button class="vt-inline-btn" id="vPassEye" type="button" aria-label="Show password">${icon('eye')}</button>
        </div>
      </div>
      <p class="vt-error" id="vMsg"></p>
      <div class="vt-vault-stage" id="vStage" aria-hidden="true">
        <div class="vt-granted">
          <div class="vt-granted-bar"><i></i><i></i><i></i></div>
          <div class="vt-granted-shield">${icon('shield')}</div>
          <b>Access Granted</b>
          <small>Protected dashboard</small>
          <div class="vt-granted-tiles">
            <span>${icon('notes')}</span><span>${icon('shieldPlain')}</span><span>${icon('key')}</span>
          </div>
        </div>
        <div class="vt-door vt-door-l">${vaultWheelSVG('L')}</div>
        <div class="vt-door vt-door-r">${vaultWheelSVG('R')}</div>
      </div>
      <button class="vt-btn primary" id="vUnlock" type="button">Unlock vault</button>
      <button class="vt-text-btn" id="vRestore" type="button">Restore from an encrypted backup file</button>
      <input type="file" id="vImportFile" accept="application/json,.json" hidden>`,'vt-unlock-card');
    bindAuthTheme(); fieldToggle('vPass','vPassEye');
    const card=body.querySelector('.vt-unlock-card');
    const passEl=body.querySelector('#vPass');
    const eyeEl=body.querySelector('#vPassEye');
    const eyeTitle=body.querySelector('#vHeadTitle');
    const headSub=body.querySelector('#vHeadSub');
    const eyebrow=body.querySelector('#vEyebrow');
    const msg=body.querySelector('#vMsg');
    const btn=body.querySelector('#vUnlock');
    const wheels=()=>body.querySelectorAll('.vt-wheel-group');
    const setDial=deg=>{wheels().forEach(w=>{w.style.transform=`rotate(${deg}deg)`})};
    const setState=(st,title,sub,eb)=>{
      if(card)card.dataset.state=st;
      if(title&&eyeTitle)eyeTitle.textContent=title;
      if(sub&&headSub)headSub.textContent=sub;
      if(eb&&eyebrow)eyebrow.textContent=eb;
    };
    setState('idle');

    passEl.addEventListener('input',()=>{
      clearTimeout(errResetTimer);
      msg.textContent=''; msg.classList.remove('on');
      if(card.dataset.state==='error'||card.dataset.state==='idle') setState('typing','Unlock your vault','Enter your master password to open the vault.','ENCRYPTED VAULT');
      dialAngle+=18;
      setDial(dialAngle);
    });

    const go=async()=>{
      if(btn.disabled)return;
      const p=passEl.value;
      clearTimeout(errResetTimer);
      if(!p){
        setState('error','Access denied','Enter your master password to continue.','LOCKED');
        showError(msg,'Enter your master password.');
        errResetTimer=setTimeout(()=>{
          if(mySeq===unlockAnimSeq&&card.dataset.state==='error')setState('idle','Unlock your vault','Enter your master password to open the vault.','ENCRYPTED VAULT');
        },1600);
        return;
      }
      btn.disabled=true;
      passEl.disabled=true;
      if(eyeEl)eyeEl.disabled=true;
      msg.textContent=''; msg.classList.remove('on');
      setState('checking','Authenticating…','Verifying your encryption key…','DECRYPTING');
      btn.innerHTML='<span class="vt-spin"></span> Opening vault…';
      let saved=null;
      const hadLocal=!!read(), g=storeGen;
      try{
        saved=read()||cloudSaved; if(!saved)throw Error('Backup missing');
        const k=await derive(p,un64(saved.salt));
        const data=await openSeal(k,saved);
        if(mySeq!==unlockAnimSeq||modal.hidden||g!==storeGen)return;
        key=k; normalizeData(data);
        if(!hadLocal)localStorage.setItem(STORE,JSON.stringify(saved));
        // Unlock celebration: green LED ring, open padlock, spinning wheel, 3D double-door split!
        dialAngle+=360;
        setDial(dialAngle);
        setState('unlocked','Vault unlocked','This vault is now open.','ACCESS GRANTED');
        btn.innerHTML=icon('check')+' Vault unlocked';
        setTimeout(()=>{
          if(mySeq!==unlockAnimSeq||modal.hidden||!key)return;
          section='home'; showVault(); lastActivity=Date.now(); armAutoLock();
          if(!canCloud())setCloud('local'); else if(cloudSaved&&!hadLocal)startCloudSync();
        },1250);
      }catch(_){
        if(mySeq!==unlockAnimSeq||modal.hidden||g!==storeGen)return;
        key=null;notes=[];passwords=[];
        setState('error','Access denied','Password didn’t match. Try again.','ACCESS DENIED');
        showError(msg,'Incorrect password or damaged vault data.');
        btn.disabled=false;
        passEl.disabled=false;
        if(eyeEl)eyeEl.disabled=false;
        btn.textContent='Unlock vault';
        dialAngle-=24;
        setDial(dialAngle);
        setTimeout(()=>{try{passEl.focus();passEl.select()}catch(_){}},60);
        errResetTimer=setTimeout(()=>{
          if(mySeq===unlockAnimSeq&&card.dataset.state==='error'){
            setState('idle','Unlock your vault','Enter your master password to open the vault.','ENCRYPTED VAULT');
          }
        },2200);
      }
    };
    body.querySelector('#vUnlock').onclick=go;
    passEl.onkeydown=e=>{if(e.key==='Enter')go()};
    body.querySelector('#vRestore').onclick=()=>body.querySelector('#vImportFile').click();
    body.querySelector('#vImportFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(f)importBackupFile(f)};
    setTimeout(()=>{try{passEl.focus()}catch(_){}},80);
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
    const g=storeGen;
    try{
      const rec=await readBackupFile(file);
      if(g!==storeGen)return;
      const ok=await askConfirm('Import this encrypted backup? It will replace the vault stored on this device. You will need the backup\u2019s master password to unlock it.','Import Backup','Import');
      if(!ok)return;
      if(g!==storeGen)return;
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
    if(section==='home'){t.textContent='Vault';s.textContent='Encrypted on this device'}
    else if(section==='notes'){t.textContent='Notes';s.textContent=notes.length?`${notes.length} encrypted note${notes.length===1?'':'s'}`:'Your private notes'}
    else if(section==='passwords'){t.textContent='Passwords';s.textContent=passwords.length?`${passwords.length} saved login${passwords.length===1?'':'s'}`:'Your secured logins'}
    else {t.textContent='Settings';s.textContent='Security, appearance & backup'}
  };
  const SECTION_ORDER={home:0,notes:1,passwords:2,settings:3};
  const goSection=(next,opts={})=>{
    const sc0=body.querySelector('#vaultSection');
    if(section==='passwords'&&next!=='passwords')clearReveals();
    if(next===section){
      if(opts.editing){editing=opts.editing;renderSection();if(opts.focus)focusFirst(opts.focus)}
      else if(sc0&&sc0.scrollTop>0){try{sc0.scrollTo({top:0,behavior:'smooth'})}catch(_){sc0.scrollTop=0}}
      return;
    }
    const dir=SECTION_ORDER[next]>=SECTION_ORDER[section]?1:-1;
    editing=opts.editing||null; section=next; renderSection();
    const sc=body.querySelector('#vaultSection');
    if(sc){
      sc.scrollTop=0;
      sc.classList.remove('vt-page-in','vt-fwd','vt-back');
      void sc.offsetWidth;
      sc.classList.add('vt-page-in',dir>0?'vt-fwd':'vt-back');
    }
    if(opts.focus)focusFirst(opts.focus);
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
      ...passwords.map(p=>({type:'passwords',id:p.id,title:p.site||'Account',sub:p.username||'Saved login',date:p.updatedAt||p.date,login:p}))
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

      ${recent.length
        ? `<div class="vt-group-label">Recent</div>
          <div class="vt-list vt-recent">${recent.map(r=>`
            <button type="button" class="vt-row recent" data-recent="${r.type}">
              ${r.login?brandAvatar(r.login,'vt-avatar-row'):`<span class="vt-row-ico accent">${icon('notes')}</span>`}
              <div class="vt-row-main"><span>${esc(r.title)}</span><small>${esc(String(r.sub).slice(0,60))}</small></div>
              <small class="vt-row-date">${fmtDate(r.date)}</small>
              <span class="vt-chev">${icon('chevron')}</span>
            </button>`).join('')}</div>`
        : `<div class="vt-group-label">Get started</div>
          ${emptyState('shieldPlain','Your vault is ready','Add a private note or save a login. Everything is encrypted on this device before it is stored.','<button class="vt-btn primary small" id="hEmptyNote" type="button">'+icon('plus')+' New Note</button><button class="vt-btn ghost small" id="hEmptyLogin" type="button">Add Login</button>')}`}

      <div class="vt-privacy"><span class="vt-privacy-ico">${icon('lock')}</span><div><b>Private by design</b><small>Records are encrypted before they are stored. Only your master password can unlock them.</small></div></div>`;

    const openNewNote=()=>goSection('notes',{editing:{type:'note',id:null},focus:'#nTitle'});
    const openNewLogin=()=>goSection('passwords',{editing:{type:'pass',id:null},focus:'#pSite'});
    host.querySelector('[data-quick="note"]').onclick=openNewNote;
    host.querySelector('[data-quick="login"]').onclick=openNewLogin;
    const hNote=host.querySelector('#hEmptyNote'); if(hNote)hNote.onclick=openNewNote;
    const hLogin=host.querySelector('#hEmptyLogin'); if(hLogin)hLogin.onclick=openNewLogin;
    host.querySelector('[data-quick="gen"]').onclick=async()=>{
      const p=generatePassword(20); const ok=await copyText(p);
      toast(ok?'Strong 20-character password copied':'Generated — open Add Login to use it');
    };
    host.querySelector('[data-quick="backup"]').onclick=async()=>{
      const btn=host.querySelector('[data-quick="backup"]');
      if(!key||!btn||btn.getAttribute('aria-busy')==='true')return;
      btn.classList.add('busy'); btn.setAttribute('aria-busy','true');
      setCloud(canCloud()?'syncing':'local');
      try{await persist();toast(cloudState==='synced'?'Encrypted backup is up to date':cloudState==='error'?'Cloud unavailable — saved on this device':'Backup saved')}
      catch(err){toast('Save failed: '+err.message)}
      finally{btn.classList.remove('busy');btn.removeAttribute('aria-busy')}
    };
    const review=host.querySelector('#hReview');
    if(review)review.onclick=()=>{passFilter=audit.weak>0?'weak':'reused';passSearch='';goSection('passwords')};
    host.querySelectorAll('[data-recent]').forEach(b=>b.onclick=()=>goSection(b.dataset.recent));
  };
  const focusFirst=sel=>setTimeout(()=>{const el=body.querySelector(sel);if(el){try{el.focus({preventScroll:false})}catch(_){el.focus()}}},80);

  /* ---------- NOTES ---------- */
  const noteForm=()=>{
    const n=editing&&editing.id?notes.find(x=>x.id===editing.id):null;
    const d=editing&&editing.draft?editing.draft:null;
    return `<div class="vt-form-card" id="noteForm">
      <div class="vt-form-head"><b>${n?'Edit note':'New private note'}</b><small>${n?'Update the encrypted record':'Encrypted before it is saved'}</small></div>
      <label class="vt-label" for="nTitle">Title</label>
      <input class="vt-input" id="nTitle" maxlength="80" placeholder="Give your note a title" autocomplete="off" value="${esc(d?d.title:(n?n.title:''))}">
      <label class="vt-label" for="nText">Note</label>
      <textarea class="vt-input vt-textarea" id="nText" maxlength="10000" rows="5" placeholder="Write something private…">${esc(d?d.text:(n?n.text:''))}</textarea>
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
    const list=noteListItems(), q=noteSearch.trim();
    if(!list.length){
      if(q){
        const extra=noteFilter==='fav'?'<button class="vt-btn ghost small" id="nEmptyAll" type="button">Show all notes</button>':'';
        return emptyState('search','No matching notes','Nothing matches “'+esc(q)+'”'+(noteFilter==='fav'?' in Favorites':'')+'. Try a different search or clear it.','<button class="vt-btn ghost small" id="nEmptyClear" type="button">Clear search</button>'+extra);
      }
      if(noteFilter==='fav'){
        return emptyState('star','No favorites yet','Tap the star on any note and it will show up here.','<button class="vt-btn primary small" id="nEmptyAll" type="button">Show all notes</button>','star');
      }
      return emptyState('notes','Your private space is empty','Create your first private note — it is encrypted on this device before it is saved.','<button class="vt-btn primary small" id="nEmptyNew" type="button">'+icon('plus')+' New Note</button>');
    }
    return list.map(n=>{
      const isOpen=expanded.has(n.id);
      return `<article class="vt-card vt-note ${isOpen?'expanded':''}">
        <div class="vt-note-head">
          <button type="button" class="vt-note-title" data-note-toggle="${esc(n.id)}" aria-expanded="${isOpen?'true':'false'}"><b>${esc(n.title||'Untitled')}</b><small>${fmtTime(n.updatedAt||n.date)}${n.fav?' · Favorite':''}</small></button>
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
    const syncChrome=()=>{
      const all=host.querySelector('[data-nfilter="all"] i'); if(all)all.textContent=notes.length;
      const fav=host.querySelector('[data-nfilter="fav"] i'); if(fav)fav.textContent=notes.filter(x=>x.fav).length;
      updateBadges(); setHeading();
    };
    const refreshList=()=>{if(listEl)listEl.innerHTML=noteListHTML();bindList()};
    const bindList=()=>{
      if(!listEl)return;
      const emptyBtn=listEl.querySelector('#nEmptyNew');
      if(emptyBtn)emptyBtn.onclick=()=>{editing={type:'note',id:null};renderSection();focusFirst('#nTitle')};
      const clearBtn=listEl.querySelector('#nEmptyClear');
      if(clearBtn)clearBtn.onclick=()=>{noteSearch='';const s=host.querySelector('#noteSearch');if(s)s.value='';refreshList();focusFirst('#noteSearch')};
      const allBtn=listEl.querySelector('#nEmptyAll');
      if(allBtn)allBtn.onclick=()=>{noteFilter='all';noteSearch='';renderSection()};
    };
    bindList();
    listEl.onclick=async e=>{
      const t=e.target.closest('[data-note-toggle],[data-note-fav],[data-note-copy],[data-note-edit],[data-note-del]');
      if(!t)return;
      const id=t.dataset.noteToggle||t.dataset.noteFav||t.dataset.noteCopy||t.dataset.noteEdit||t.dataset.noteDel;
      const idx=notes.findIndex(n=>n.id===id); if(idx<0)return;
      const n=notes[idx];
      if(t.hasAttribute('data-note-toggle')){
        const open=!expanded.has(id);
        if(open)expanded.add(id); else expanded.delete(id);
        const card=t.closest('.vt-note');
        if(card){
          card.classList.toggle('expanded',open);
          card.querySelectorAll('button.vt-link[data-note-toggle]').forEach(b=>{b.innerHTML=icon('eye')+(open?' Less':' Read')});
          const titleBtn=card.querySelector('.vt-note-title');
          if(titleBtn)titleBtn.setAttribute('aria-expanded',open?'true':'false');
        }
        return;
      }
      if(t.hasAttribute('data-note-fav')){
        n.fav=!n.fav;
        refreshList(); syncChrome();
        try{await persistLocal();cloudAutoSync()}
        catch(err){n.fav=!n.fav;refreshList();syncChrome();alertMsg('Could not update favorite',err.message)}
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
        const snapshot=notes.slice(), wasExpanded=expanded.has(id);
        notes.splice(idx,1); expanded.delete(id);
        refreshList(); syncChrome();
        try{await persistLocal();cloudAutoSync();toast('Note deleted')}
        catch(err){notes=snapshot;if(wasExpanded)expanded.add(id);refreshList();syncChrome();alertMsg('Delete Failed',err.message)}
      }
    };
    const searchEl=host.querySelector('#noteSearch');
    searchEl.oninput=()=>{noteSearch=searchEl.value;refreshList()};
    host.querySelector('#nNew').onclick=()=>{editing={type:'note',id:null};renderSection();focusFirst('#nTitle')};
    host.querySelectorAll('[data-nfilter]').forEach(b=>b.onclick=()=>{noteFilter=b.dataset.nfilter;renderSection()});

    const form=host.querySelector('#noteForm');
    if(form){
      const titleEl=form.querySelector('#nTitle'), textEl=form.querySelector('#nText'), countEl=form.querySelector('#nCount');
      const syncCount=()=>{countEl.textContent=textEl.value.length.toLocaleString()+' / 10,000'};
      syncCount(); textEl.oninput=syncCount;
      form.querySelector('#nCancel').onclick=()=>{editing=null;renderSection()};
      form.querySelector('#nSave').onclick=async()=>{
        const title=titleEl.value.trim(), text=textEl.value.trim(), msg=form.querySelector('#nMsg');
        if(!title||!text){showError(msg,'Add both a title and note before saving.');return}
        const editId=editing.id||null, now=new Date().toISOString();
        const target=editId?notes.find(n=>n.id===editId):null;
        const backup=target?{...target}:null;
        let inserted=null;
        if(target){target.title=title;target.text=text;target.updatedAt=now}
        else{inserted={id:uid(),title,text,date:now,updatedAt:now,fav:false};notes.unshift(inserted)}
        editing=null; renderSection();
        try{
          await persistLocal(); cloudAutoSync();
          toast(target?'Note updated & encrypted':'Note encrypted & saved');
        }catch(err){
          if(target&&backup)Object.assign(target,backup); else if(inserted)notes=notes.filter(n=>n!==inserted);
          if(section==='notes'&&!editing){
            editing={type:'note',id:editId,draft:{title,text}}; renderSection();
            showError(body.querySelector('#nMsg'),'Save failed: '+err.message);
          }else{
            if(section==='notes')renderSection();
            alertMsg('Save Failed',err.message);
          }
        }
      };
    }
  };

  /* ---------- PASSWORDS ---------- */
  const passForm=()=>{
    const p=editing&&editing.id?passwords.find(x=>x.id===editing.id):null;
    const d=editing&&editing.draft?editing.draft:null;
    return `<div class="vt-form-card" id="passForm">
      <div class="vt-form-head vt-brand-head"><span class="vt-brand-preview" id="pBrandPreview">${brandPreviewHTML(d?d.site:(p?p.site:''),d?d.username:(p?p.username:''))}</span><div><b>${p?'Edit login':'New login'}</b><small>${p?'Update the encrypted credentials':'Encrypted before it is saved'}</small></div></div>
      <label class="vt-label" for="pSite">Service / Website</label>
      <input class="vt-input" id="pSite" maxlength="100" placeholder="e.g. Example.com" autocomplete="off" autocapitalize="words" value="${esc(d?d.site:(p?p.site:''))}">
      <label class="vt-label" for="pUser">Username / Email</label>
      <input class="vt-input" id="pUser" maxlength="160" placeholder="Username or email" autocomplete="off" autocapitalize="none" spellcheck="false" value="${esc(d?d.username:(p?p.username:''))}">
      <label class="vt-label" for="pSecret">Password</label>
      <div class="vt-secret-field">
        <input class="vt-input" id="pSecret" type="password" maxlength="500" placeholder="Account password" autocomplete="new-password" spellcheck="false" value="${esc(d?d.secret:(p?p.secret:''))}">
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
    const list=passwordList(), q=passSearch.trim();
    if(!list.length){
      if(q){
        const extra=passFilter!=='all'?'<button class="vt-btn ghost small" id="pEmptyAll" type="button">Show all logins</button>':'';
        return emptyState('search','No matching logins','Nothing matches “'+esc(q)+'”'+(passFilter!=='all'?' in this filter':'')+'. Try a different search or clear it.','<button class="vt-btn ghost small" id="pEmptyClear" type="button">Clear search</button>'+extra);
      }
      if(passFilter==='fav'){
        return emptyState('star','No favorite logins','Tap the star on any login and it will show up here.','<button class="vt-btn primary small" id="pEmptyAll" type="button">Show all logins</button>','star');
      }
      if(passFilter==='weak'){
        return emptyState('shield','No weak passwords','Every login you have saved uses a strong password. Nice work.','<button class="vt-btn primary small" id="pEmptyAll" type="button">Show all logins</button>','good');
      }
      if(passFilter==='reused'){
        return emptyState('shield','No reused passwords','Each saved login has its own unique password. Nice work.','<button class="vt-btn primary small" id="pEmptyAll" type="button">Show all logins</button>','good');
      }
      return emptyState('key','No logins saved yet','Add your first login — it is encrypted on this device before it is saved.','<button class="vt-btn primary small" id="pEmptyNew" type="button">'+icon('plus')+' Add Login</button>');
    }
    const dup=duplicateMap();
    return list.map(p=>{
      const st=strength(p.secret), on=revealed.has(p.id), re=p.secret&&dup[p.secret]>1;
      const id=esc(p.id);
      return `<article class="vt-card vt-login">
        <div class="vt-login-head">
          ${brandAvatar(p)}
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
    const syncChrome=()=>{
      const a=auditSummary();
      const set=(f,v)=>{const el=host.querySelector(`[data-pfilter="${f}"] i`); if(el)el.textContent=v};
      set('all',passwords.length); set('fav',passwords.filter(x=>x.fav).length); set('weak',a.weak); set('reused',a.reused);
      updateBadges(); setHeading();
    };
    const refreshList=()=>{if(listEl)listEl.innerHTML=passListHTML();bindList()};
    const bindList=()=>{
      if(!listEl)return;
      const emptyBtn=listEl.querySelector('#pEmptyNew');
      if(emptyBtn)emptyBtn.onclick=()=>{editing={type:'pass',id:null};renderSection();focusFirst('#pSite')};
      const clearBtn=listEl.querySelector('#pEmptyClear');
      if(clearBtn)clearBtn.onclick=()=>{passSearch='';const s=host.querySelector('#passSearch');if(s)s.value='';refreshList();focusFirst('#passSearch')};
      const allBtn=listEl.querySelector('#pEmptyAll');
      if(allBtn)allBtn.onclick=()=>{passFilter='all';passSearch='';const s=host.querySelector('#passSearch');if(s)s.value='';renderSection()};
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
        refreshList(); syncChrome();
        try{await persistLocal();cloudAutoSync()}
        catch(err){p.fav=!p.fav;refreshList();syncChrome();alertMsg('Could not update favorite',err.message)}
        return;
      }
      if(t.hasAttribute('data-pass-edit')){
        editing={type:'pass',id}; renderSection(); focusFirst('#pSite'); return;
      }
      if(t.hasAttribute('data-pass-del')){
        if(!(await askConfirm(`Permanently delete the login for ${p.site||'this account'}? This cannot be undone.`,'Delete Login','Delete',true)))return;
        const snapshot=passwords.slice();
        passwords.splice(idx,1); hideReveal(id);
        refreshList(); syncChrome();
        try{await persistLocal();cloudAutoSync();toast('Login deleted')}
        catch(err){passwords=snapshot;refreshList();syncChrome();alertMsg('Delete Failed',err.message)}
      }
    });

    const searchEl=host.querySelector('#passSearch');
    searchEl.oninput=()=>{passSearch=searchEl.value;refreshList()};
    host.querySelector('#pNew').onclick=()=>{editing={type:'pass',id:null};renderSection();focusFirst('#pSite')};
    host.querySelectorAll('[data-pfilter]').forEach(b=>b.onclick=()=>{passFilter=b.dataset.pfilter;renderSection()});

    const form=host.querySelector('#passForm');
    if(form){
      const siteEl=form.querySelector('#pSite'), userEl=form.querySelector('#pUser'), secretEl=form.querySelector('#pSecret');
      const eyeBtn=form.querySelector('#pSecretEye'), strengthEl=form.querySelector('#pStrength');
      const syncStrength=()=>updateBars(strengthEl,strength(secretEl.value));
      syncStrength();
      const brandPrev=form.querySelector('#pBrandPreview');
      const syncBrand=()=>{if(brandPrev)brandPrev.innerHTML=brandPreviewHTML(siteEl.value,userEl.value)};
      siteEl.oninput=syncBrand; userEl.oninput=syncBrand;
      secretEl.oninput=syncStrength;
      eyeBtn.onclick=()=>{const show=secretEl.type==='password';secretEl.type=show?'text':'password';eyeBtn.innerHTML=icon(show?'eyeOff':'eye');eyeBtn.setAttribute('aria-label',show?'Hide password':'Show password')};
      form.querySelector('#pGen').onclick=()=>{
        secretEl.value=generatePassword(18); secretEl.type='text';
        eyeBtn.innerHTML=icon('eyeOff'); eyeBtn.setAttribute('aria-label','Hide password');
        const pm=form.querySelector('#pMsg'); pm.textContent=''; pm.classList.remove('on');
        syncStrength(); toast('Strong password generated');
      };
      form.querySelector('#pCancel').onclick=()=>{editing=null;renderSection()};
      form.querySelector('#pSave').onclick=async()=>{
        const site=siteEl.value.trim(), username=userEl.value.trim(), secret=secretEl.value, msg=form.querySelector('#pMsg');
        if(!site){showError(msg,'Enter the service or website name.');siteEl.focus();return}
        if(!secret){showError(msg,'Enter or generate a password.');secretEl.focus();return}
        const editId=editing.id||null, now=new Date().toISOString();
        const target=editId?passwords.find(p=>p.id===editId):null;
        const backup=target?{...target}:null;
        let inserted=null;
        if(target){target.site=site;target.username=username;target.secret=secret;target.updatedAt=now}
        else{inserted={id:uid(),site,username,secret,date:now,updatedAt:now,fav:false};passwords.unshift(inserted)}
        editing=null; renderSection();
        try{
          await persistLocal(); cloudAutoSync();
          toast(target?'Login updated & encrypted':'Login encrypted & saved');
        }catch(err){
          if(target&&backup)Object.assign(target,backup); else if(inserted)passwords=passwords.filter(x=>x!==inserted);
          if(section==='passwords'&&!editing){
            editing={type:'pass',id:editId,draft:{site,username,secret}}; renderSection();
            showError(body.querySelector('#pMsg'),'Save failed: '+err.message);
          }else{
            if(section==='passwords')renderSection();
            alertMsg('Save Failed',err.message);
          }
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
      const btn=host.querySelector('#stSync'); if(btn.disabled)return;
      btn.disabled=true; btn.setAttribute('aria-busy','true');
      setCloud(canCloud()?'syncing':'local');
      try{await persist(); toast(cloudState==='synced'?'Cloud backup is up to date':cloudState==='error'?'Cloud sync failed — saved locally':'Saved locally')}
      catch(err){toast('Save failed: '+err.message)}
      finally{btn.disabled=false;btn.removeAttribute('aria-busy')}
    };
    host.querySelector('#stExport').onclick=exportBackup;
    const impInput=host.querySelector('#stImportFile');
    host.querySelector('#stImport').onclick=()=>impInput.click();
    impInput.onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(f)importBackupFile(f)};
    host.querySelector('#stWipe').onclick=wipeVault;
  };

  /* ---------- OPEN / CLOSE ---------- */
  async function openVault(){
    const seq=++openSeq;
    modal.hidden=false; document.body.style.overflow='hidden';
    applyTheme(); updateThemeButtons();
    if(!window.crypto?.subtle||!window.crypto?.getRandomValues){
      body.innerHTML=`<div class="vt-auth"><div class="vt-auth-card vt-center"><div class="vt-auth-glyph">${icon('alert')}</div><h2>Secure encryption unavailable</h2><p>This browser does not provide Web Crypto, so the vault cannot be opened safely.</p></div></div>`;
      return;
    }
    if(read()){cloudState=canCloud()?'idle':'local';showUnlock();return}
    if(!canCloud()){cloudState='local';showSetup();return}
    body.innerHTML=authShell(authSkeleton(),'vt-auth-skel');
    bindAuthTheme();
    const card=body.querySelector('.vt-auth-card'); if(card)card.setAttribute('aria-busy','true');
    try{
      const backup=await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(new Error('Cloud request timed out')),7000);
        cloudLoad().then(v=>{clearTimeout(timer);resolve(v)},e=>{clearTimeout(timer);reject(e)});
      });
      if(seq!==openSeq||modal.hidden)return;
      if(backup){cloudState='synced';showUnlock(backup)}
      else{cloudState='idle';showSetup()}
    }catch(_){
      if(seq!==openSeq||modal.hidden)return;
      cloudState='local'; showSetup();
      setTimeout(()=>toast('Cloud backup unavailable — you can still create a local vault'),120);
    }
  }
  function closeVaultFull(){
    ++openSeq;
    clearTimeout(idleTimer); clearReveals(); ++unlockAnimSeq;
    key=null; notes=[]; passwords=[]; createdAt=null; section='home'; editing=null; cloudState='idle';
    noteSearch=''; passSearch=''; noteFilter='all'; passFilter='all'; expanded.clear();
    modal.hidden=true; document.body.style.overflow='';
  }
  modal._vaultClose=()=>{
    if(key&&section!=='home'){goSection('home');return}
    closeVaultFull();
  };
  function resetVaultState(){
    storeGen++;
    ++openSeq;
    clearTimeout(idleTimer); clearTimeout(toastTimer); clearReveals();
    key=null; notes=[]; passwords=[]; createdAt=null; section='home'; editing=null; cloudState='idle';
    noteSearch=''; passSearch=''; noteFilter='all'; passFilter='all'; expanded.clear();
    settings={theme:'system',autoLock:5};
    try{localStorage.removeItem(STORE);localStorage.removeItem(SET_KEY)}catch(_){}
    modal.hidden=true; modal.classList.remove('vt-private');
    document.body.style.overflow='';
    try{body.innerHTML=''}catch(_){}
    try{applyTheme();updateThemeButtons()}catch(_){}
  }
  modal._vaultReset=resetVaultState;
  window.__tkVaultReset=resetVaultState;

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
    if(section!=='home')goSection('home');
    else{lock();closeVaultFull()}
  },{passive:true});

})();
