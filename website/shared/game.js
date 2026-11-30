(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const CONFIG = window.TYCOON_CONFIG || {};
  const ACCOUNT_KEY = 'grt-mobile-accounts-v1';
  const SESSION_KEY = 'grt-mobile-session-v1';
  const SAVE_PREFIX = 'grt-mobile-save-v1-';
  const CLOUD_CONFIGURED = !!(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
  let cloudReady = false;
  let supabaseClient = null;
  async function ensureSupabase() {
    if (!CLOUD_CONFIGURED) return false;
    if (window.supabase && window.supabase.createClient) {
      supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, { auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });
      cloudReady = true; return true;
    }
    await new Promise((resolve, reject) => {
      const script = document.createElement('script'); script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2'; script.async = true;
      script.onload = resolve; script.onerror = () => reject(new Error('Cloud-Bibliothek konnte nicht geladen werden.'));
      document.head.appendChild(script);
    });
    if (!window.supabase || !window.supabase.createClient) throw new Error('Cloud-Bibliothek ist nicht verfügbar.');
    supabaseClient = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, { auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });
    cloudReady = true; return true;
  }

  const WORKERS = [
    {id:'assistant',name:'Emma Keller',role:'Büroassistentin',desc:'Organisiert den täglichen Betrieb und hält alles in Bewegung.',cost:120,payout:8,interval:8.5,accent:'#b98c5b',glow:'#607b83',skin:'#e3ae8a',hair:'#48332c',shirt:'#55717b'},
    {id:'seller',name:'Noah Weber',role:'Verkäufer',desc:'Bringt neue Kunden ins Geschäft und steigert den Umsatz.',cost:370,payout:25,interval:9.5,accent:'#7896b8',glow:'#536e87',skin:'#d39a78',hair:'#302c2a',shirt:'#49617b'},
    {id:'barista',name:'Leni Bauer',role:'Barista',desc:'Bereitet Bestellungen zu und sorgt für zufriedene Gäste.',cost:1050,payout:76,interval:10.5,accent:'#b77e62',glow:'#80645c',skin:'#edc09f',hair:'#6e4935',shirt:'#96624e'},
    {id:'stock',name:'Mateo Klein',role:'Lagerist',desc:'Füllt Regale auf und hält die Waren jederzeit verfügbar.',cost:3100,payout:230,interval:11.5,accent:'#a58d69',glow:'#6c765f',skin:'#c98e69',hair:'#342b27',shirt:'#6d765b'},
    {id:'marketing',name:'Zoe Fischer',role:'Marketing-Managerin',desc:'Macht dein Unternehmen bekannter und gewinnt neue Kunden.',cost:9200,payout:690,interval:12.5,accent:'#a47fbd',glow:'#675b7b',skin:'#e5b292',hair:'#674235',shirt:'#80618f'},
    {id:'teamlead',name:'Ben Hoffmann',role:'Teamleiter',desc:'Koordiniert die Mitarbeiter und verbessert die Abläufe.',cost:27500,payout:2100,interval:13.5,accent:'#769b8b',glow:'#526f68',skin:'#d7a07d',hair:'#4b3930',shirt:'#4d796d'},
    {id:'manager',name:'Ava Schneider',role:'Filialmanagerin',desc:'Übernimmt Verantwortung für den gesamten Standort.',cost:81000,payout:6350,interval:14.5,accent:'#b99862',glow:'#796951',skin:'#f0c5a5',hair:'#71513f',shirt:'#9b794e'},
    {id:'finance',name:'Leo Wagner',role:'Finanzberater',desc:'Optimiert Budgets und macht aus Einnahmen Wachstum.',cost:245000,payout:19500,interval:15.5,accent:'#6f9ab6',glow:'#526f84',skin:'#c58b69',hair:'#382f2a',shirt:'#4d718b'},
    {id:'regional',name:'Mila Roth',role:'Regionalleiterin',desc:'Erweitert dein Geschäft und betreut mehrere Standorte.',cost:730000,payout:59000,interval:16.5,accent:'#bd8b9b',glow:'#795d70',skin:'#e7b79a',hair:'#624434',shirt:'#966b7c'},
    {id:'director',name:'Elias Hartmann',role:'Geschäftsführer',desc:'Steuert die Strategie und erschließt neue Märkte.',cost:2200000,payout:182000,interval:17.5,accent:'#bd9c66',glow:'#746a4e',skin:'#d5a07c',hair:'#332a27',shirt:'#82704c'},
    {id:'coo',name:'Nina Winter',role:'Betriebsleiterin',desc:'Skaliert Prozesse und sorgt für reibungslose Abläufe.',cost:6800000,payout:580000,interval:18.5,accent:'#8d9ac3',glow:'#5e6686',skin:'#edc2a3',hair:'#59433d',shirt:'#6878a0'},
    {id:'ceo',name:'Paul Seidel',role:'Vorstandsvorsitzender',desc:'Führt das Unternehmen in die nächste Größenordnung.',cost:21500000,payout:1900000,interval:20,accent:'#c19e5c',glow:'#7c6946',skin:'#d9a780',hair:'#4b3b33',shirt:'#9a794b'}
  ];

  const GLOBAL_UPGRADES = [
    {id:'cashier',name:'Moderne Kasse',desc:'Mehr Umsatz aus jedem einzelnen Auftrag.',icon:'wallet',base:180,growth:1.62,bonus:'+11 % Einnahmen pro Stufe'},
    {id:'training',name:'Mitarbeiterschulung',desc:'Dein Team arbeitet effizienter und erzielt bessere Ergebnisse.',icon:'users',base:420,growth:1.68,bonus:'+15 % Mitarbeitereinnahmen'},
    {id:'marketing',name:'Lokale Werbung',desc:'Mehr Kunden sorgen für zusätzliche Aufträge.',icon:'trend',base:950,growth:1.72,bonus:'+9 % Gesamteinnahmen'},
    {id:'automation',name:'Arbeitsabläufe',desc:'Weniger Wartezeit zwischen den Einnahmen deiner Mitarbeiter.',icon:'clock',base:2100,growth:1.8,bonus:'−3 % Cooldown aller Mitarbeiter',max:20},
    {id:'offline',name:'Schlüsselübergabe',desc:'Deine Mitarbeiter können länger ohne dich weiterarbeiten.',icon:'shield',base:5200,growth:2.1,bonus:'+1 Stunde Offline-Zeit',max:4}
  ];

  const icon = (name, size=16) => {
    const paths = {
      wallet:'<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H20v16H6.5A2.5 2.5 0 0 1 4 17.5v-11Z"/><path d="M4 7h15a2 2 0 0 1 2 2v2h-5a2 2 0 0 0 0 4h5v2M16 13h.01"/>',
      users:'<path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM16 4.5a3.5 3.5 0 0 1 0 6.8M18 15h.5a3.5 3.5 0 0 1 3.5 3.5V20"/>',
      trend:'<path d="m3 17 6-6 4 4 8-9M15 6h6v6"/>',
      clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
      shield:'<path d="M12 3 20 6v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.2 2.2 4.8-4.8"/>',
      plus:'<path d="M12 5v14M5 12h14"/>',
      arrow:'<path d="M12 19V5M6 11l6-6 6 6"/>'
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]||paths.trend}</svg>`;
  };
  const money = (value) => {
    const n = Math.max(0,Number(value)||0);
    if (n >= 1e12) return '$ ' + (n/1e12).toFixed(2) + ' T';
    if (n >= 1e9) return '$ ' + (n/1e9).toFixed(2) + ' B';
    if (n >= 1e6) return '$ ' + (n/1e6).toFixed(2) + ' M';
    if (n >= 1e4) return '$ ' + (n/1e3).toFixed(1) + ' K';
    return '$ ' + Math.floor(n).toLocaleString('de-DE');
  };
  const clean = (value) => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));
  const accountStorage = () => { try { return JSON.parse(localStorage.getItem(ACCOUNT_KEY)||'{}'); } catch { return {}; } };
  const writeAccounts = (a) => localStorage.setItem(ACCOUNT_KEY,JSON.stringify(a));
  const randomBytes = (size) => { const b=new Uint8Array(size); crypto.getRandomValues(b); return b; };
  const toB64 = (bytes) => btoa(String.fromCharCode(...bytes));
  const fromB64 = (str) => Uint8Array.from(atob(str),c=>c.charCodeAt(0));

  let authTab = 'login';
  let currentUser = null;
  let authProvider = 'local';
  let state = null;
  let tickTimer = null;
  let renderTimer = null;
  let saveTimer = null;
  let toastTimer = null;
  let lastTick = Date.now();
  let isLoadingCloud = false;

  function showAuthMessage(message,type='info') {
    const box=$('authMessage'); if(!box)return;
    box.textContent=message; box.className='auth-message show '+type;
  }
  function clearAuthMessage(){ const box=$('authMessage'); if(box){box.textContent='';box.className='auth-message';} }
  function setAuthTab(tab) {
    authTab=tab;
    $('loginTab').classList.toggle('active',tab==='login'); $('registerTab').classList.toggle('active',tab==='register');
    $('loginTab').setAttribute('aria-selected',String(tab==='login')); $('registerTab').setAttribute('aria-selected',String(tab==='register'));
    $('usernameField').classList.toggle('hidden',tab!=='register');
    $('authTitle').textContent=tab==='register'?'Dein Unternehmen beginnt hier.':'Baue dein Unternehmen auf.';
    $('authSubmitText').textContent=tab==='register'?'Konto erstellen':'Anmelden';
    $('authPassword').autocomplete=tab==='register'?'new-password':'current-password';
    $('confirmPasswordField').classList.toggle('hidden',tab!=='register');
    $('authConfirmPassword').required=tab==='register';
    $('passwordHint').textContent=tab==='register'?'Mindestens 8 Zeichen':'Dein Passwort';
    clearAuthMessage();
  }
  function localModeMessage(){
    $('localModeNote').textContent=cloudReady?'Cloud-Konto aktiviert: dein Spielstand kann auf deinen Geräten synchronisiert werden.':'Lokaler Kontomodus: Konto und Spielstand bleiben auf diesem Gerät. Richte Supabase ein, um geräteübergreifend zu synchronisieren.';
    $('googleButton').disabled=!cloudReady;
    $('googleNote').textContent=cloudReady?'Melde dich sicher über dein Google-Konto an.':'Google-Anmeldung wird nach der Cloud-Einrichtung verfügbar.';
  }
  async function derivePassword(password,salt) {
    if(!crypto.subtle) throw new Error('Sichere Passwortverschlüsselung ist auf diesem Gerät nicht verfügbar. Öffne die HTTPS-Website oder aktualisiere Android System WebView.');
    const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
    const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},key,256);
    return toB64(new Uint8Array(bits));
  }
  async function localRegister(username,email,password) {
    const name=username.trim(); const mail=email.trim().toLowerCase();
    if(!/^[A-Za-z0-9_]{3,16}$/.test(name)) throw new Error('Der Benutzername muss 3–16 Zeichen haben und darf nur Buchstaben, Zahlen und _ enthalten.');
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) throw new Error('Bitte gib eine gültige E-Mail-Adresse ein.');
    if(password.length<8) throw new Error('Dein Passwort muss mindestens 8 Zeichen lang sein.');
    if(password!==$('authConfirmPassword').value) throw new Error('Die beiden Passwörter stimmen nicht überein.');
    const accounts=accountStorage();
    if(Object.values(accounts).some(a=>a.email===mail)) throw new Error('Für diese E-Mail-Adresse existiert bereits ein Konto.');
    if(Object.values(accounts).some(a=>a.username.toLowerCase()===name.toLowerCase())) throw new Error('Dieser Benutzername ist bereits vergeben.');
    const salt=randomBytes(16); const hash=await derivePassword(password,salt);
    const id=crypto.randomUUID?crypto.randomUUID():toB64(randomBytes(18));
    accounts[id]={id,username:name,email:mail,salt:toB64(salt),passwordHash:hash,createdAt:Date.now()};
    writeAccounts(accounts); localStorage.setItem(SESSION_KEY,id);
    return {id,username:name,email:mail,provider:'local'};
  }
  async function localLogin(email,password) {
    const identifier=email.trim().toLowerCase();
    const accounts=accountStorage();
    const account=Object.values(accounts).find(a=>a.email===identifier||a.username.toLowerCase()===identifier);
    if(!account) throw new Error('Konto nicht gefunden. Prüfe deine E-Mail oder erstelle ein neues Konto.');
    const hash=await derivePassword(password,fromB64(account.salt));
    if(hash!==account.passwordHash) throw new Error('Das Passwort stimmt nicht. Bitte versuche es erneut.');
    localStorage.setItem(SESSION_KEY,account.id);
    return {id:account.id,username:account.username,email:account.email,provider:'local'};
  }
  function localSession() {
    const id=localStorage.getItem(SESSION_KEY); if(!id)return null;
    const a=accountStorage()[id]; return a?{id:a.id,username:a.username,email:a.email,provider:'local'}:null;
  }
  function cloudUser(user) {
    const metadata=user.user_metadata||{};
    const fromEmail=(user.email||'Founder').split('@')[0].replace(/[^A-Za-z0-9_]/g,'').slice(0,16);
    return {id:user.id,username:metadata.username||metadata.full_name||metadata.name||fromEmail||'Founder',email:user.email||'',provider:'cloud'};
  }
  async function authenticate(event) {
    event.preventDefault(); clearAuthMessage();
    const email=$('authEmail').value.trim(); const password=$('authPassword').value; const username=$('authUsername').value.trim();
    $('authSubmit').disabled=true;
    try {
      if(cloudReady) {
        if(authTab==='register') {
          if(!/^[A-Za-z0-9_]{3,16}$/.test(username)) throw new Error('Der Benutzername muss 3–16 Zeichen haben und darf nur Buchstaben, Zahlen und _ enthalten.');
          if(password.length<8) throw new Error('Dein Passwort muss mindestens 8 Zeichen lang sein.');
          if(password!==$('authConfirmPassword').value) throw new Error('Die beiden Passwörter stimmen nicht überein.');
          const emailRedirectTo=window.AndroidApp&&typeof window.AndroidApp.openExternal==='function'?'goldrushtycoon://auth-callback':window.location.origin+window.location.pathname;
          const {data,error}=await supabaseClient.auth.signUp({email,password,options:{data:{username},emailRedirectTo}});
          if(error) throw error;
          if(data.session) await enterGame(cloudUser(data.user||data.session.user),'cloud');
          else showAuthMessage('Konto angelegt. Bitte bestätige zuerst den Link in deiner E-Mail und melde dich danach hier an.','success');
        } else {
          const {data,error}=await supabaseClient.auth.signInWithPassword({email,password});
          if(error) throw error;
          await enterGame(cloudUser(data.user),'cloud');
        }
      } else {
        const user=authTab==='register'?await localRegister(username,email,password):await localLogin(email,password);
        await enterGame(user,'local');
      }
    } catch(error) { showAuthMessage(error.message||'Anmeldung fehlgeschlagen. Bitte versuche es erneut.','error'); }
    finally { $('authSubmit').disabled=false; }
  }
  async function signInGoogle() {
    if(!cloudReady)return;
    try {
      const redirectTo=window.AndroidApp&&typeof window.AndroidApp.openExternal==='function'?'goldrushtycoon://auth-callback':window.location.origin+window.location.pathname;
      const {data,error}=await supabaseClient.auth.signInWithOAuth({provider:'google',options:{redirectTo,skipBrowserRedirect:!!(window.AndroidApp&&window.AndroidApp.openExternal)}});
      if(error)throw error;
      if(window.AndroidApp&&data.url)window.AndroidApp.openExternal(data.url);
      else if(data.url)window.location.assign(data.url);
    } catch(error) { showAuthMessage(error.message||'Google-Anmeldung konnte nicht gestartet werden.','error'); }
  }
  async function handleNativeAuthCallback(callbackUrl) {
    if(!callbackUrl)return;
    try {
      if(!supabaseClient) await ensureSupabase();
      const url=new URL(callbackUrl); const code=url.searchParams.get('code');
      if(code){const {error}=await supabaseClient.auth.exchangeCodeForSession(code);if(error)throw error;}
      else {const params=new URLSearchParams(url.hash.replace(/^#/,''));const access_token=params.get('access_token');const refresh_token=params.get('refresh_token');if(access_token&&refresh_token){const {error}=await supabaseClient.auth.setSession({access_token,refresh_token});if(error)throw error;}}
      const {data}=await supabaseClient.auth.getSession(); if(data.session)await enterGame(cloudUser(data.session.user),'cloud');
    } catch(error) { showAuthMessage(error.message||'Die Google-Anmeldung konnte nicht abgeschlossen werden.','error'); }
  }
  window.handleNativeAuthCallback=handleNativeAuthCallback;

  function defaultState() {
    return {version:1,cash:260,lifetime:0,workers:WORKERS.map((w,i)=>({count:i===0?1:0,incomeLevel:0,speedLevel:0,elapsed:0})),upgrades:{cashier:0,training:0,marketing:0,automation:0,offline:0},createdAt:Date.now(),lastAt:Date.now(),lastQuickSale:0,totalHires:1,totalWorkerUpgrades:0,totalCycles:0,claimedMilestones:[],totalEarned:0};
  }
  function normalizeState(input) {
    const base=defaultState(); const s={...base,...(input||{})};
    s.cash=Math.max(0,Number(s.cash)||0);s.lifetime=Math.max(0,Number(s.lifetime)||0);s.totalEarned=Math.max(0,Number(s.totalEarned)||0);
    s.workers=WORKERS.map((w,i)=>{const a=(input&&input.workers&&input.workers[i])||{};return{count:clamp(Math.floor(Number(a.count)||0),0,1000000),incomeLevel:clamp(Math.floor(Number(a.incomeLevel)||0),0,100),speedLevel:clamp(Math.floor(Number(a.speedLevel)||0),0,20),elapsed:clamp(Number(a.elapsed)||0,0,120)};});
    s.upgrades={...base.upgrades,...((input&&input.upgrades)||{})};
    for(const k of Object.keys(s.upgrades))s.upgrades[k]=clamp(Math.floor(Number(s.upgrades[k])||0),0,100);
    s.claimedMilestones=Array.isArray(s.claimedMilestones)?s.claimedMilestones:[];
    s.totalHires=Math.max(1,Math.floor(Number(s.totalHires)||1));s.totalWorkerUpgrades=Math.max(0,Math.floor(Number(s.totalWorkerUpgrades)||0));s.totalCycles=Math.max(0,Math.floor(Number(s.totalCycles)||0));
    return s;
  }
  function saveKey(){return SAVE_PREFIX+(currentUser?currentUser.id:'none');}
  function cashSave(){try{localStorage.setItem(saveKey(),JSON.stringify(state));$('saveStatus').textContent='Spielstand lokal gespeichert';}catch(error){$('saveStatus').textContent='Speicher fast voll';}}
  function setSaveStatus(text){const el=$('saveStatus');if(el)el.textContent=text;}
  function queueCloudSave(){if(authProvider!=='cloud'||!supabaseClient||!currentUser)return;setSaveStatus('Synchronisiere …');clearTimeout(saveTimer);saveTimer=setTimeout(saveCloudNow,3500);}
  async function saveCloudNow(){if(authProvider!=='cloud'||!supabaseClient||!currentUser||!state)return;try{const {error}=await supabaseClient.from('game_saves').upsert({user_id:currentUser.id,save_data:state,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)throw error;setSaveStatus('Cloud synchronisiert');}catch(error){console.error('Cloud save failed',error);setSaveStatus('Cloud-Speicherung nicht verfügbar');}}
  function persist(){if(!state)return;state.lastAt=Date.now();cashSave();queueCloudSave();}
  function showToast(message){const el=$('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2100);}
  function setVisibleGame(visible){$('authGate').classList.toggle('hidden',visible);$('gameShell').classList.toggle('hidden',!visible);document.body.classList.toggle('game-active',visible);}
  async function enterGame(user,provider) {
    if(!user)return;
    currentUser=user;authProvider=provider||user.provider||'local';
    if(authProvider==='cloud'&&supabaseClient){
      try{const {data:profile}=await supabaseClient.from('profiles').select('username').eq('id',user.id).maybeSingle();if(profile&&profile.username)currentUser.username=profile.username;}catch(error){console.warn('Could not load player profile.',error);}
    }
    state=defaultState();
    const local=localStorage.getItem(saveKey());
    const hadLocalSave=!!local;
    if(local){try{state=normalizeState(JSON.parse(local));}catch{state=defaultState();}}
    let offlineAmount=0; const now=Date.now(); const previous=Number(state.lastAt)||now;
    if(authProvider==='cloud'&&supabaseClient){
      isLoadingCloud=true;setSaveStatus('Lade Cloud-Spielstand …');
      try{const {data,error}=await supabaseClient.from('game_saves').select('save_data,updated_at').eq('user_id',user.id).maybeSingle();if(error)throw error;if(data&&data.save_data){const remote=normalizeState(data.save_data);const remoteAt=Date.parse(data.updated_at||'')||0;const localAt=Number(state.lastAt)||0;if(remoteAt>=localAt||!local){state=remote;localStorage.setItem(saveKey(),JSON.stringify(state));}}}
      catch(error){console.error('Cloud load failed',error);setSaveStatus('Lokaler Spielstand – Cloud nicht erreichbar');}
      finally{isLoadingCloud=false;}
    }
    const elapsed=clamp((now-(Number(state.lastAt)||now))/1000,0,(4+state.upgrades.offline)*3600);
    if(elapsed>15){offlineAmount=incomePerSecond()*elapsed;state.cash+=offlineAmount;state.lifetime+=offlineAmount;state.totalEarned+=offlineAmount;}
    state.lastAt=now;currentUser.username=currentUser.username||user.username||(user.email||'Founder').split('@')[0];
    $('accountName').textContent=currentUser.username;$('accountAvatar').textContent=(currentUser.username[0]||'G').toUpperCase();$('welcomeName').textContent=currentUser.username;
    setVisibleGame(true);lastTick=Date.now();renderAll();cashSave();
    if(offlineAmount>1){$('offlineMessage').textContent=`Deine Mitarbeiter haben ${Math.floor(elapsed/60)} Minuten weitergearbeitet.`;$('offlineAmount').textContent='+'+money(offlineAmount);$('rewardModal').classList.add('open');$('rewardModal').setAttribute('aria-hidden','false');}
    if(tickTimer)clearInterval(tickTimer);tickTimer=setInterval(tick,250);
    if(authProvider==='cloud'&&!hadLocalSave)saveCloudNow();
  }
  function incomeMultiplier(){return Math.pow(1.11,state.upgrades.cashier)*Math.pow(1.15,state.upgrades.training)*Math.pow(1.09,state.upgrades.marketing);}
  function speedMultiplier(){return Math.max(.45,1-.03*state.upgrades.automation);}
  function workerInterval(def,index){const w=state.workers[index];return Math.max(3,def.interval*Math.pow(.92,w.speedLevel)*speedMultiplier());}
  function workerPayout(def,index){const w=state.workers[index];return def.payout*Math.pow(1.28,w.incomeLevel)*incomeMultiplier();}
  function incomePerSecond(){if(!state)return 0;return WORKERS.reduce((sum,d,i)=>{const w=state.workers[i];return sum+(w.count? w.count*workerPayout(d,i)/workerInterval(d,i):0);},0);}
  function hireCost(def,index){const count=state.workers[index].count;return Math.ceil(def.cost*Math.pow(1.48,count));}
  function payoutUpgradeCost(def,index){const level=state.workers[index].incomeLevel;return Math.ceil(def.cost*.58*Math.pow(1.58,level));}
  function speedUpgradeCost(def,index){const level=state.workers[index].speedLevel;return Math.ceil(def.cost*.82*Math.pow(1.67,level));}
  function globalUpgradeCost(def){return Math.ceil(def.base*Math.pow(def.growth,state.upgrades[def.id]||0));}
  function teamCount(){return state.workers.reduce((sum,w)=>sum+w.count,0);}
  function workerTotalLevel(){return state.workers.reduce((sum,w)=>sum+w.incomeLevel+w.speedLevel,0);}
  function tick(){if(!state||!currentUser)return;const now=Date.now();const dt=clamp((now-lastTick)/1000,0,2);lastTick=now;let changed=false;
    WORKERS.forEach((def,i)=>{const worker=state.workers[i];if(!worker.count)return;worker.elapsed+=dt;const interval=workerInterval(def,i);let safety=0;while(worker.elapsed>=interval&&safety++<5){worker.elapsed-=interval;const earned=worker.count*workerPayout(def,i);state.cash+=earned;state.lifetime+=earned;state.totalEarned+=earned;state.totalCycles+=worker.count;changed=true;}});
    state.lastAt=now;if(changed){cashSave();queueCloudSave();}updateLiveNumbers();
  }
  function renderAvatar(def,index){
    const clip='face'+index;
    return `<svg viewBox="0 0 80 88" role="img" aria-label="Porträt von ${clean(def.name)}"><defs><clipPath id="${clip}"><rect x="0" y="0" width="80" height="88" rx="12"/></clipPath><linearGradient id="shirt${index}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="${def.shirt}"/><stop offset="1" stop-color="#1d2b37"/></linearGradient></defs><g clip-path="url(#${clip})"><path d="M0 64 Q18 53 40 56 Q64 54 80 66V92H0Z" fill="url(#shirt${index})"/><path d="M26 61 40 73 54 61 59 88H21Z" fill="#e6dfd0" opacity=".8"/><path d="M29 36 Q28 15 41 13 Q56 14 56 36L53 55Q50 66 40 66Q28 64 26 52Z" fill="${def.skin}"/><path d="M24 37Q20 11 42 9Q63 10 58 38L53 29Q49 22 40 23Q31 22 27 33Z" fill="${def.hair}"/><path d="M27 37Q22 45 26 52L22 48Q19 37 24 29ZM55 35Q60 43 54 54L59 48Q63 35 57 28Z" fill="${def.hair}"/><path d="M33 40h.5M47 40h.5" stroke="#43332d" stroke-width="2.5" stroke-linecap="round"/><path d="M36 50q4 3 8 0" fill="none" stroke="#9b5b4f" stroke-width="1.6" stroke-linecap="round"/><path d="M31 34q3-3 6-1M44 33q3-2 6 1" fill="none" stroke="${def.hair}" stroke-width="2" stroke-linecap="round"/><path d="M37 67 40 73 43 67" fill="none" stroke="#aab7bf" stroke-width="1.2"/></g></svg>`;
  }
  function renderWorkerCard(def,index){
    const w=state.workers[index];const owned=w.count>0;const hire=hireCost(def,index);const incomeCost=payoutUpgradeCost(def,index);const speedCost=speedUpgradeCost(def,index);const interval=workerInterval(def,index);const payout=workerPayout(def,index)*Math.max(1,w.count);const progress=owned?clamp(w.elapsed/interval*100,0,100):0;const remaining=owned?Math.max(0,interval-w.elapsed):interval;
    const hireText=owned?'Weiter einstellen':'Einstellen';
    return `<article class="worker-card" style="--worker-accent:${def.accent};--avatar-glow:${def.glow}">
      <div class="worker-main"><div class="worker-avatar">${renderAvatar(def,index)}<span class="worker-level">LV. ${Math.max(1,w.incomeLevel+1)}</span></div>
        <div class="worker-details"><div class="worker-role"><h3>${clean(def.name)}</h3><span class="worker-tag">${clean(def.role)}</span></div><p>${clean(def.desc)}</p><div class="worker-earnings"><span>${icon('trend',12)} <b>${owned?money(payout):money(def.payout)}</b> / Zyklus</span><span>${icon('clock',12)} <b>${interval.toFixed(1).replace('.',',')} Sek.</b></span>${owned?`<span>${icon('users',12)} <b>${w.count}×</b></span>`:''}</div></div>
        <div class="worker-hire"><small>${owned?'NÄCHSTER MITARBEITER':'EINSTELLUNG'}</small><strong>${money(hire)}</strong><button class="btn-hire" type="button" data-action="hire" data-index="${index}" ${state.cash<hire?'disabled':''}>${icon('plus',12)} ${hireText}</button></div>
      </div>
      ${owned?`<div class="worker-progress"><div class="worker-progress-track"><span id="progress-${index}" style="width:${progress.toFixed(1)}%"></span></div><small id="timer-${index}">Nächste Zahlung ${remaining.toFixed(1).replace('.',',')} s</small></div>
      <div class="worker-actions"><button class="upgrade-button" type="button" data-action="income" data-index="${index}" ${state.cash<incomeCost?'disabled':''}><span><b>Einkommen verbessern</b><small>+28 % pro Stufe · Stufe ${w.incomeLevel}</small></span><strong>${money(incomeCost)}</strong><i class="upgrade-symbol">${icon('trend',14)}</i></button><button class="upgrade-button" type="button" data-action="speed" data-index="${index}" ${state.cash<speedCost||w.speedLevel>=16?'disabled':''}><span><b>Cooldown verkürzen</b><small>−8 % pro Stufe · Stufe ${w.speedLevel}/16</small></span><strong>${w.speedLevel>=16?'MAX':money(speedCost)}</strong><i class="upgrade-symbol">${icon('clock',14)}</i></button></div>`:
      `<div class="worker-locked"><span>${icon('lock',13)} Noch nicht eingestellt</span><small>Stelle diesen Mitarbeiter ein, um seinen Einnahmenzyklus zu aktivieren.</small></div>`}
    </article>`;
  }
  function renderGlobalUpgrade(def){const level=state.upgrades[def.id]||0;const cost=globalUpgradeCost(def);const max=def.max||30;return `<article class="global-upgrade-card"><div class="global-upgrade-icon">${icon(def.icon,19)}</div><div class="global-upgrade-copy"><h3>${clean(def.name)}</h3><p>${clean(def.desc)}</p><div class="global-upgrade-meta"><span class="upgrade-level">STUFE ${level}/${max}</span><button class="btn-upgrade-global" type="button" data-action="global" data-id="${def.id}" ${state.cash<cost||level>=max?'disabled':''}>${level>=max?'MAX':money(cost)}</button></div></div></article>`;}
  function renderAll(){if(!state)return;renderWorkers();renderGlobalUpgrades();updateLiveNumbers();renderMilestone();}
  function renderWorkers(){ $('workerList').innerHTML=WORKERS.map(renderWorkerCard).join('');$('teamCount').textContent=String(teamCount()).padStart(2,'0')+' / 12 Rollen'; }
  function renderGlobalUpgrades(){$('globalUpgradeList').innerHTML=GLOBAL_UPGRADES.map(renderGlobalUpgrade).join('');}
  function updateLiveNumbers(){if(!state)return;const rate=incomePerSecond();$('cashValue').textContent=money(state.cash);$('incomeValue').textContent=money(rate)+' / Sek.';$('statCash').textContent=money(state.cash);$('statIncome').textContent=money(rate);$('statTeam').textContent=teamCount().toLocaleString('de-DE');$('ownedWorkers').textContent=teamCount().toLocaleString('de-DE');$('incomePerMinute').textContent=money(rate*60);WORKERS.forEach((def,i)=>{const w=state.workers[i];const interval=workerInterval(def,i);const fill=$('progress-'+i);const timer=$('timer-'+i);if(fill)fill.style.width=clamp(w.elapsed/interval*100,0,100).toFixed(1)+'%';if(timer)timer.textContent='Nächste Zahlung '+Math.max(0,interval-w.elapsed).toFixed(1).replace('.',',')+' s';});document.querySelectorAll('[data-action=hire]').forEach(button=>{const i=Number(button.dataset.index);button.disabled=state.cash<hireCost(WORKERS[i],i);});document.querySelectorAll('[data-action=income]').forEach(button=>{const i=Number(button.dataset.index);button.disabled=state.cash<payoutUpgradeCost(WORKERS[i],i);});document.querySelectorAll('[data-action=speed]').forEach(button=>{const i=Number(button.dataset.index);button.disabled=state.cash<speedUpgradeCost(WORKERS[i],i)||state.workers[i].speedLevel>=16;});document.querySelectorAll('[data-action=global]').forEach(button=>{const def=GLOBAL_UPGRADES.find(x=>x.id===button.dataset.id);button.disabled=!def||state.cash<globalUpgradeCost(def)||(state.upgrades[def.id]||0)>=(def.max||30);});}
  function renderMilestone(){const goals=[{n:3,title:'Erstes richtiges Team',desc:'Stelle insgesamt 3 Mitarbeiter ein.',reward:250},{n:6,title:'Ein eingespieltes Team',desc:'Stelle insgesamt 6 Mitarbeiter ein.',reward:900},{n:12,title:'Kleine Belegschaft',desc:'Stelle insgesamt 12 Mitarbeiter ein.',reward:3500},{n:25,title:'Unternehmen wächst',desc:'Stelle insgesamt 25 Mitarbeiter ein.',reward:14000},{n:50,title:'Großer Arbeitgeber',desc:'Stelle insgesamt 50 Mitarbeiter ein.',reward:65000},{n:100,title:'Marktführer',desc:'Stelle insgesamt 100 Mitarbeiter ein.',reward:350000}];const target=goals.find(g=>!state.claimedMilestones.includes(g.n))||goals[goals.length-1];const index=goals.indexOf(target);$('milestoneTitle').textContent=target.title;$('milestoneDesc').textContent=target.desc;$('milestoneProgress').textContent=Math.min(teamCount(),target.n)+' / '+target.n;$('milestoneBar').style.width=clamp(teamCount()/target.n*100,0,100)+'%';$('milestoneReward').textContent='Belohnung: '+money(target.reward)+(teamCount()>=target.n?' · Wird beim nächsten Einstellen gutgeschrieben':'');}
  function handleHire(index){const def=WORKERS[index],cost=hireCost(def,index);if(state.cash<cost)return showToast('Dafür fehlt dir noch etwas Geld.');state.cash-=cost;state.workers[index].count++;state.totalHires++;showToast(def.name+' wurde eingestellt.');const goals=[3,6,12,25,50,100];for(const g of goals){if(teamCount()>=g&&!state.claimedMilestones.includes(g)){const reward=({3:250,6:900,12:3500,25:14000,50:65000,100:350000})[g];state.cash+=reward;state.claimedMilestones.push(g);showToast('Meilenstein erreicht: +'+money(reward));break;}}renderAll();persist();}
  function handleWorkerUpgrade(index,type){const def=WORKERS[index],w=state.workers[index];if(!w.count)return;const cost=type==='income'?payoutUpgradeCost(def,index):speedUpgradeCost(def,index);if(state.cash<cost)return showToast('Dafür fehlt dir noch etwas Geld.');if(type==='speed'&&w.speedLevel>=16)return;state.cash-=cost;if(type==='income')w.incomeLevel++;else w.speedLevel++;state.totalWorkerUpgrades++;showToast(type==='income'?'Einnahmen von '+def.name+' verbessert.':'Cooldown von '+def.name+' verkürzt.');renderAll();persist();}
  function handleGlobalUpgrade(id){const def=GLOBAL_UPGRADES.find(x=>x.id===id);if(!def)return;const level=state.upgrades[id]||0;const cost=globalUpgradeCost(def);if(level>=(def.max||30)||state.cash<cost)return;state.cash-=cost;state.upgrades[id]=level+1;showToast(def.name+' auf Stufe '+(level+1)+' verbessert.');renderAll();persist();}
  function quickSale(){const now=Date.now();if(now-state.lastQuickSale<12000){const sec=Math.ceil((12000-(now-state.lastQuickSale))/1000);return showToast('Der nächste Sonderauftrag ist in '+sec+' Sek. bereit.');}const bonus=Math.max(12,incomePerSecond()*6+teamCount()*3);state.cash+=bonus;state.lifetime+=bonus;state.totalEarned+=bonus;state.lastQuickSale=now;showToast('Sonderauftrag abgeschlossen: +'+money(bonus));persist();renderAll();}
  function exportSave(){if(!state)return;const data=JSON.stringify({game:'Gold Rush Tycoon',version:1,username:currentUser.username,exportedAt:new Date().toISOString(),save:state},null,2);if(window.AndroidApp&&typeof window.AndroidApp.exportSave==='function'){window.AndroidApp.exportSave(data);return;}const blob=new Blob([data],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='gold-rush-tycoon-save.json';a.click();URL.revokeObjectURL(url);showToast('Spielstand wurde exportiert.');}
  async function signOut(){if(tickTimer)clearInterval(tickTimer);if(state){persist();if(authProvider==='cloud')await saveCloudNow();}if(authProvider==='cloud'&&supabaseClient){const {error}=await supabaseClient.auth.signOut();if(error)console.error(error);}else localStorage.removeItem(SESSION_KEY);currentUser=null;state=null;authProvider='local';setVisibleGame(false);$('authPassword').value='';showToast('Du wurdest abgemeldet.');}

  document.addEventListener('click',(event)=>{
    const tab=event.target.closest('[data-auth-tab]');if(tab){setAuthTab(tab.dataset.authTab);return;}
    const action=event.target.closest('[data-action]');if(action){const i=Number(action.dataset.index);if(action.dataset.action==='hire')handleHire(i);if(action.dataset.action==='income')handleWorkerUpgrade(i,'income');if(action.dataset.action==='speed')handleWorkerUpgrade(i,'speed');if(action.dataset.action==='global')handleGlobalUpgrade(action.dataset.id);return;}
    const nav=event.target.closest('[data-scroll]');if(nav){document.getElementById(nav.dataset.scroll)?.scrollIntoView({behavior:'smooth',block:'start'});document.querySelectorAll('.bottom-nav-item[data-scroll]').forEach(x=>x.classList.toggle('active',x===nav));}
  });
  $('authForm').addEventListener('submit',authenticate);
  $('googleButton').addEventListener('click',signInGoogle);
  $('accountButton').addEventListener('click',()=>{if(confirm('Möchtest du dich wirklich abmelden? Dein aktueller Spielstand wird vorher gespeichert.'))signOut();});
  $('bottomAccount').addEventListener('click',()=>{if(confirm('Möchtest du dich abmelden? Dein aktueller Spielstand wird vorher gespeichert.'))signOut();});
  $('claimOffline').addEventListener('click',()=>{$('rewardModal').classList.remove('open');$('rewardModal').setAttribute('aria-hidden','true');});
  $('rewardModal').addEventListener('click',(e)=>{if(e.target===$('rewardModal'))$('claimOffline').click();});
  $('exportButton').addEventListener('click',exportSave);
  $('quickSaleButton').addEventListener('click',quickSale);
  window.persistGameNow=()=>{if(state)persist();};
  window.TycoonGame={getState:()=>state,refresh:renderAll,exportSave};

  async function initialize(){
    setAuthTab('login');setVisibleGame(false);
    if(CLOUD_CONFIGURED){
      try { await ensureSupabase(); } catch(error) { console.warn('Cloud unavailable; local accounts remain available.',error); }
    }
    localModeMessage();
    if(supabaseClient){
      try{const {data,error}=await supabaseClient.auth.getSession();if(error)throw error;if(data.session){await enterGame(cloudUser(data.session.user),'cloud');return;}}
      catch(error){console.error('Session restore failed',error);showAuthMessage('Deine Sitzung konnte nicht geladen werden. Bitte melde dich erneut an.','error');}
      supabaseClient.auth.onAuthStateChange(async(event,session)=>{if(session&&(!currentUser||currentUser.id!==session.user.id))await enterGame(cloudUser(session.user),'cloud');});
    } else {
      const session=localSession();if(session){await enterGame(session,'local');return;}
    }
    // The game remains locked until a successful login or registration.
  }
  initialize();
})();
