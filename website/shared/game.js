(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = 'gold-rush-tycoon-business-save-v3';
  const SAVE_VERSION = 3;
  const RESEARCH_MILESTONES = [10, 30, 75, 150, 300, 550, 900, 1400, 2100, 3100];
  const BUSINESS_DEFS = [
    { id:'coffee', name:'Corner Coffee', sector:'Gastronomie', icon:'coffee', desc:'Dein erstes Café. Kleine Umsätze, treue Stammkunden und ein solides Fundament.', baseCost:0, unlock:0, cycle:15, revenue:64, managerCost:1450 },
    { id:'foodtruck', name:'Street Food Truck', sector:'Gastronomie', icon:'truck', desc:'Mobile Küche mit hoher Frequenz und kurzen Verkaufszyklen.', baseCost:2400, unlock:1900, cycle:18, revenue:330, managerCost:9800 },
    { id:'retail', name:'Urban Retail', sector:'Einzelhandel', icon:'bag', desc:'Ein moderner Store mit mehreren Produktlinien und stabiler Nachfrage.', baseCost:14500, unlock:11500, cycle:23, revenue:1650, managerCost:56000 },
    { id:'carwash', name:'Metro Car Care', sector:'Dienstleistung', icon:'car', desc:'Premium-Fahrzeugpflege mit wiederkehrenden Kunden und Zusatzservices.', baseCost:78000, unlock:65000, cycle:27, revenue:8200, managerCost:310000 },
    { id:'fitness', name:'Pulse Fitness Club', sector:'Lifestyle', icon:'dumbbell', desc:'Mitgliedschaften, Personal Training und langfristige Kundenbindung.', baseCost:420000, unlock:360000, cycle:32, revenue:43000, managerCost:1750000 },
    { id:'cinema', name:'Grand Cinema', sector:'Entertainment', icon:'film', desc:'Mehrere Säle, Premium-Sitze und volle Vorstellungen am Wochenende.', baseCost:2350000, unlock:2050000, cycle:39, revenue:245000, managerCost:9800000 },
    { id:'hotel', name:'Meridian Hotel', sector:'Hospitality', icon:'hotel', desc:'Ein internationales Hotel mit Konferenzen, Suiten und Gastronomie.', baseCost:12800000, unlock:11200000, cycle:46, revenue:1450000, managerCost:54000000 },
    { id:'logistics', name:'Northstar Logistics', sector:'Infrastruktur', icon:'factory', desc:'Regionale Warenströme, Lager und Lieferketten für große Marken.', baseCost:72000000, unlock:64000000, cycle:52, revenue:8900000, managerCost:305000000 },
    { id:'software', name:'Vertex Software', sector:'Technologie', icon:'code', desc:'SaaS-Produkte und Unternehmenskunden mit skalierbaren Verträgen.', baseCost:410000000, unlock:370000000, cycle:59, revenue:56000000, managerCost:1850000000 },
    { id:'realestate', name:'Aurelia Properties', sector:'Immobilien', icon:'home', desc:'Büroquartiere und Wohnanlagen in den gefragtesten Metropolen.', baseCost:2350000000, unlock:2100000000, cycle:66, revenue:330000000, managerCost:9800000000 }
  ];

  const RESEARCH_DEFS = [
    { id:'market', name:'Marktanalysen', icon:'chart', desc:'Optimierte Preisgestaltung steigert den Umsatz aller Unternehmen um 8 % pro Stufe.', cost:2, max:10, effect:'+8 % globaler Umsatz' },
    { id:'automation', name:'Prozessautomatisierung', icon:'target', desc:'Automatisierte Abläufe erhöhen die Managerleistung und verlängern die Offline-Zeit.', cost:3, max:5, effect:'+12 % Managerleistung · +2 h Offline-Zeit' },
    { id:'logistics', name:'Lean Logistics', icon:'truck', desc:'Bessere Abläufe verkürzen jeden Produktionszyklus um 5 % pro Stufe.', cost:3, max:5, effect:'−5 % Zykluszeit' },
    { id:'branding', name:'Premium Branding', icon:'spark', desc:'Stärkere Marken bringen mehr Ertrag aus manuellen Verkaufsaktionen.', cost:2, max:8, effect:'+25 % Verkaufsbonus' },
    { id:'finance', name:'Corporate Finance', icon:'wallet', desc:'Effizientere Finanzabteilung senkt die Kosten für Manager.', cost:4, max:5, effect:'−8 % Managerkosten' },
    { id:'hr', name:'Talent Acquisition', icon:'user', desc:'Professionelles Recruiting erhöht die Produktivität aller Standorte.', cost:5, max:5, effect:'+6 % globaler Umsatz' },
    { id:'innovation', name:'Produktinnovation', icon:'flask', desc:'Neue Angebote erhöhen den Grundumsatz jedes Geschäfts.', cost:6, max:5, effect:'+10 % Grundumsatz' },
    { id:'offline', name:'Always-On Operations', icon:'clock', desc:'Deine Firmen arbeiten länger, während du offline bist.', cost:5, max:4, effect:'+3 h Offline-Limit' }
  ];

  const ASSET_DEFS = [
    { id:'billboard', name:'City Billboard', icon:'chart', desc:'Digitale Außenwerbung mit planbaren monatlichen Erträgen.', cost:22000, income:18, unit:'pro Sekunde', unlock:10000 },
    { id:'warehouse', name:'Distribution Hub', icon:'factory', desc:'Ein eigenes Lager reduziert externe Kosten und liefert Mietumsätze.', cost:185000, income:175, unit:'pro Sekunde', unlock:90000 },
    { id:'office', name:'Office Tower', icon:'building', desc:'Flexible Büroflächen in bester Lage mit langfristigen Mietverträgen.', cost:1850000, income:1650, unit:'pro Sekunde', unlock:950000 },
    { id:'datacenter', name:'Data Center', icon:'code', desc:'Rechenleistung für Unternehmen mit langfristigen Serviceverträgen.', cost:22500000, income:20500, unit:'pro Sekunde', unlock:12000000 },
    { id:'district', name:'Business District', icon:'home', desc:'Ein ganzer Stadtteil aus Büros, Shops und Premium-Wohnungen.', cost:360000000, income:335000, unit:'pro Sekunde', unlock:190000000 },
    { id:'airport', name:'Regional Airport', icon:'globe', desc:'Logistik, Hangars und kommerzielle Flächen mit globaler Reichweite.', cost:6500000000, income:6200000, unit:'pro Sekunde', unlock:3500000000 }
  ];

  const CONTRACTS = [
    { id:'first-expansion', title:'Erste Expansion', desc:'Gründe dein zweites Unternehmen und beweise, dass dein Modell skalierbar ist.', goal:2, type:'businesses', cash:850, rp:2 },
    { id:'people-first', title:'Führung aufbauen', desc:'Stelle Manager für zwei deiner Unternehmen ein.', goal:2, type:'managers', cash:6200, rp:3 },
    { id:'steady-growth', title:'Kontinuierliches Wachstum', desc:'Schließe insgesamt 25 Verkaufszyklen ab.', goal:25, type:'cycles', cash:18500, rp:4 },
    { id:'upgrade-company', title:'Professionalisierung', desc:'Kaufe insgesamt 12 Unternehmens-Upgrades.', goal:12, type:'upgrades', cash:48000, rp:5 },
    { id:'millionaire', title:'Die erste Million', desc:'Erreiche einen Unternehmenswert von einer Million.', goal:1000000, type:'worth', cash:125000, rp:7 },
    { id:'real-estate', title:'Sachwerte aufbauen', desc:'Erwirb deine erste Immobilie.', goal:1, type:'assets', cash:350000, rp:8 },
    { id:'global-brand', title:'Eine bekannte Marke', desc:'Schalte mindestens sechs verschiedene Branchen frei.', goal:6, type:'businesses', cash:950000, rp:10 },
    { id:'investor-ready', title:'Kapitalmarktreif', desc:'Erreiche einen Unternehmenswert von 25 Millionen.', goal:25000000, type:'worth', cash:2800000, rp:16 }
  ];

  const money = (value) => {
    const n = Math.max(0, Number(value) || 0);
    if (n >= 1e15) return '$' + (n / 1e15).toFixed(2) + 'Q';
    if (n >= 1e12) return '$' + (n / 1e12).toFixed(2) + 'T';
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e4) return '$' + (n / 1e3).toFixed(1) + 'K';
    return '$' + Math.floor(n).toLocaleString('de-DE');
  };
  const number = (value) => Math.floor(Math.max(0, Number(value) || 0)).toLocaleString('de-DE');
  const fmtTime = (seconds) => {
    const s = Math.max(0, Math.ceil(seconds));
    return s >= 60 ? Math.floor(s / 60) + ' Min. ' + (s % 60) + ' Sek.' : s + ' Sek.';
  };
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = (name, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${name || 'building'}"></use></svg>`;
  const todayKey = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-'); };

  const freshBusinesses = () => Object.fromEntries(BUSINESS_DEFS.map((d, i) => [d.id, {
    owned: i === 0, branches: i === 0 ? 1 : 0, level: i === 0 ? 1 : 0, manager: false,
    progress: 0, ready: false, upgrades: {revenue:0, speed:0, marketing:0}
  }]));

  const defaultState = () => ({
    version:SAVE_VERSION, cash:420, lifetimeCash:0, reputation:0, level:1, investorShares:0, researchPoints:0,
    businesses:freshBusinesses(), research:Object.fromEntries(RESEARCH_DEFS.map(x=>[x.id,0])), assets:Object.fromEntries(ASSET_DEFS.map(x=>[x.id,false])),
    claimedContracts:[], claimedResearchMilestones:[], totalCycles:0, totalUpgrades:0, manualSales:0, totalManagers:0,
    dailyClaim:'', dailyStreak:0, lastSavedAt:Date.now(), lastSaleAt:0, chart:[], sound:false, username:'Founder'
  });

  let state = defaultState();
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (parsed && parsed.version === SAVE_VERSION) state = normalizeState({...defaultState(), ...parsed});
  } catch (e) { state = defaultState(); }

  let activeView = 'overview';
  let toastTimer = 0;
  let lastTick = Date.now();
  let lastRender = 0;

  function normalizeState(s) {
    s.businesses = s.businesses || freshBusinesses();
    for (const def of BUSINESS_DEFS) {
      const b = s.businesses[def.id] || {};
      s.businesses[def.id] = {
        owned:!!b.owned, branches:Math.max(0,Number(b.branches)||0), level:Math.max(0,Number(b.level)||0),
        manager:!!b.manager, progress:Math.max(0,Number(b.progress)||0), ready:!!b.ready,
        upgrades:{revenue:0,speed:0,marketing:0,...(b.upgrades||{})}
      };
    }
    s.research = {...Object.fromEntries(RESEARCH_DEFS.map(x=>[x.id,0])),...(s.research||{})};
    s.assets = {...Object.fromEntries(ASSET_DEFS.map(x=>[x.id,false])),...(s.assets||{})};
    s.claimedContracts = Array.isArray(s.claimedContracts)?s.claimedContracts:[];
    s.claimedResearchMilestones = Array.isArray(s.claimedResearchMilestones)?s.claimedResearchMilestones:[];
    s.chart = Array.isArray(s.chart)?s.chart.slice(-24):[];
    for (const key of ['cash','lifetimeCash','reputation','level','investorShares','researchPoints','totalCycles','totalUpgrades','manualSales','totalManagers','dailyStreak']) s[key] = Math.max(0,Number(s[key])||0);
    s.lastSavedAt = Number(s.lastSavedAt)||Date.now();
    s.dailyClaim = String(s.dailyClaim||'');
    s.username = String(s.username||'Founder').slice(0,24);
    return s;
  }

  function cloneState() { return JSON.parse(JSON.stringify(state)); }
  function ownBusinessCount() { return BUSINESS_DEFS.filter(d=>state.businesses[d.id].owned).length; }
  function managerCount() { return BUSINESS_DEFS.filter(d=>state.businesses[d.id].owned && state.businesses[d.id].manager).length; }
  function upgradeCount() { return BUSINESS_DEFS.reduce((sum,d)=>sum + Object.values(state.businesses[d.id].upgrades).reduce((a,b)=>a+(Number(b)||0),0),0); }
  function assetCount() { return ASSET_DEFS.filter(d=>state.assets[d.id]).length; }
  function globalMultiplier() { return (1 + state.investorShares * .06) * (1 + state.research.market * .08) * (1 + state.research.hr * .06); }
  function managerMultiplier() { return 1 + state.research.automation * .12; }
  function businessRevenue(def) {
    const b = state.businesses[def.id];
    if (!b.owned) return 0;
    const revenue = def.revenue * Math.pow(1.17, Math.max(0,b.level-1)) * Math.max(1,b.branches) * (1 + b.upgrades.revenue * .18) * (1 + b.upgrades.marketing * .12) * (1 + state.research.innovation * .1);
    return revenue * globalMultiplier();
  }
  function businessCycle(def) {
    const b = state.businesses[def.id];
    return Math.max(3, def.cycle * Math.pow(.92,b.upgrades.speed) * Math.pow(.95,state.research.logistics));
  }
  function businessRunIncome(def) {
    const b = state.businesses[def.id];
    if (!b.owned || !b.manager) return 0;
    return businessRevenue(def) / businessCycle(def) * managerMultiplier();
  }
  function assetIncome() { return ASSET_DEFS.reduce((sum,d)=>sum+(state.assets[d.id]?d.income:0),0); }
  function passiveIncome() { return BUSINESS_DEFS.reduce((sum,d)=>sum+businessRunIncome(d),0) + assetIncome(); }
  function hourlyIncome() { return passiveIncome()*3600; }
  function portfolioValue() {
    const businessValue = BUSINESS_DEFS.reduce((sum,d)=>{ const b=state.businesses[d.id]; return sum+(b.owned ? d.baseCost*.42*b.branches*Math.pow(1.25,Math.max(0,b.level-1)) : 0); },0);
    const assetsValue = ASSET_DEFS.reduce((sum,d)=>sum+(state.assets[d.id]?d.cost*.65:0),0);
    return businessValue + assetsValue + state.cash;
  }
  function levelForWorth() { return Math.max(1,Math.floor(Math.log10(Math.max(1,portfolioValue()))*2.15)-3); }
  function managerCost(def) { return Math.floor(def.managerCost * Math.pow(.92,state.research.finance)); }
  function branchCost(def) { const b=state.businesses[def.id]; return Math.floor(Math.max(550,def.baseCost * .9) * Math.pow(1.72,Math.max(0,b.branches-1))); }
  function levelCost(def) { const b=state.businesses[def.id]; return Math.floor(def.baseCost * .34 * Math.pow(1.58,Math.max(0,b.level-1)) * Math.max(1,b.branches)); }
  function upgradeCost(def, kind) {
    const b=state.businesses[def.id], level=b.upgrades[kind]||0;
    const factors={revenue:1.0,speed:1.25,marketing:1.55};
    return Math.floor(Math.max(110,def.baseCost*.22*factors[kind]) * Math.pow(1.68,level) * Math.max(1,b.branches*.75));
  }
  function researchCost(def) { return Math.ceil(def.cost * Math.pow(1.72,state.research[def.id]||0)); }
  function saleValue() {
    const best = BUSINESS_DEFS.filter(d=>state.businesses[d.id].owned).reduce((max,d)=>Math.max(max,businessRevenue(d)),0);
    return (10 + best*.016 + portfolioValue()*.00012) * (1 + state.research.branding*.25) * globalMultiplier();
  }
  function addCash(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    state.cash += amount;
    state.lifetimeCash += amount;
  }
  function feedback(duration=14) {
    try {
      if (window.AndroidApp && typeof window.AndroidApp.vibrate === 'function') window.AndroidApp.vibrate(duration);
      else if (navigator.vibrate) navigator.vibrate(duration);
    } catch (e) { /* Haptics are optional. */ }
  }
  function showToast(message) {
    const el=$('toast'); if(!el)return;
    el.textContent=message; el.classList.add('show'); clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>el.classList.remove('show'),2100);
  }
  function setSaveStatus(text, mode='') {
    const el=$('saveStatus'); if(!el)return;
    el.className='save-status'+(mode?' '+mode:'');
    el.lastElementChild.textContent=text;
  }
  function persist(dispatch=true) {
    state.version=SAVE_VERSION;
    state.lastSavedAt=Date.now();
    try {
      localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
      const cloudConnected = !!(window.TycoonCloud && window.TycoonCloud.getUser && window.TycoonCloud.getUser());
      setSaveStatus(cloudConnected?'Cloud-Sync ausstehend':'Lokal gespeichert', cloudConnected?'syncing':'');
    }
    catch(e){setSaveStatus('Speicher voll','error');}
    if(dispatch) window.dispatchEvent(new CustomEvent('tycoon-save-changed',{detail:{state:cloneState()}}));
  }
  window.persistGameNow=()=>persist();

  function applyOfflineEarnings() {
    const now=Date.now();
    const elapsed=Math.max(0,(now-(state.lastSavedAt||now))/1000);
    const maxHours=2 + state.research.automation*2 + state.research.offline*3;
    const seconds=Math.min(elapsed,maxHours*3600);
    if(seconds>20 && passiveIncome()>0){
      const earned=passiveIncome()*seconds;
      addCash(earned);
      setTimeout(()=>{
        $('offlineCopy').textContent=`Deine Manager und Immobilien haben ${Math.floor(seconds/60)} Minuten gearbeitet. Das Offline-Limit liegt aktuell bei ${maxHours} Stunden.`;
        $('offlineAmount').textContent='+'+money(earned);
        openModal('offlineModal');
      },450);
    }
    state.lastSavedAt=now;
  }

  function updateLevel() { state.level=levelForWorth(); state.reputation=Math.max(state.reputation,Math.floor(Math.sqrt(state.totalCycles)*2)+state.investorShares*8); }
  function awardResearchMilestones() {
    let awarded = 0;
    for (let i = 0; i < RESEARCH_MILESTONES.length; i++) {
      const threshold = RESEARCH_MILESTONES[i];
      if (state.totalCycles >= threshold && !state.claimedResearchMilestones.includes(threshold)) {
        state.claimedResearchMilestones.push(threshold);
        state.researchPoints += 1 + Math.floor(i / 3);
        awarded += 1 + Math.floor(i / 3);
      }
    }
    if (awarded > 0) showToast(`Forschungsmeilenstein erreicht: +${awarded} RP.`);
  }
  function tick(dt) {
    if(dt<=0)return;
    let changed=false;
    for(const def of BUSINESS_DEFS){
      const b=state.businesses[def.id]; if(!b.owned)continue;
      const duration=businessCycle(def);
      if(b.manager){
        b.progress += dt * managerMultiplier();
        let loops=0;
        while(b.progress>=duration && loops<50){
          b.progress-=duration;
          addCash(businessRevenue(def));
          state.totalCycles++;
          changed=true;
          loops++;
        }
      }else if(!b.ready){
        b.progress=Math.min(duration,b.progress+dt);
        if(b.progress>=duration){b.ready=true;changed=true;}
      }
    }
    const property=assetIncome()*dt;
    if(property>0){addCash(property);changed=true;}
    if(changed) { awardResearchMilestones(); updateLevel(); }
  }

  function currentContractProgress(c) {
    if(c.type==='businesses')return ownBusinessCount();
    if(c.type==='managers')return managerCount();
    if(c.type==='cycles')return state.totalCycles;
    if(c.type==='upgrades')return upgradeCount();
    if(c.type==='worth')return portfolioValue();
    if(c.type==='assets')return assetCount();
    return 0;
  }

  function renderMetrics() {
    updateLevel();
    $('metricCash').textContent=money(state.cash);
    $('metricHourly').textContent=money(hourlyIncome());
    $('metricWorth').textContent=money(portfolioValue());
    $('metricReputation').textContent=number(state.reputation);
    $('metricHourlySub').textContent=`${managerCount()} aktive Manager`;
    $('metricWorthSub').textContent=`${ownBusinessCount()} Unternehmen · ${assetCount()} Immobilien`;
    $('metricLevel').textContent=`Gründer-Level ${state.level}`;
    $('businessNavCount').textContent=ownBusinessCount();
    $('avatarInitial').textContent=(state.username||'G').slice(0,1).toUpperCase();
    if(window.TycoonCloud && window.TycoonCloud.getUser()){
      const u=window.TycoonCloud.getUser();
      $('accountButtonLabel').textContent=state.username || (u.email||'Konto').split('@')[0];
    }else $('accountButtonLabel').textContent='Gastkonto';
    $('dailyDot').style.display=state.dailyClaim===todayKey()?'none':'inline-block';
  }

  function chartSvg() {
    const data=state.chart.length?state.chart:[0,0,0,0,0,0,0,0,0,0,0,0];
    const vals=data.slice(-18); const max=Math.max(1,...vals); const min=Math.min(...vals);
    const points=vals.map((v,i)=>`${(i/(Math.max(1,vals.length-1)))*300},${90-((v-min)/(max-min||1))*76}`).join(' ');
    const pointTokens=points.split(' ');
    const first=pointTokens[0],last=pointTokens[pointTokens.length-1];
    return `<svg viewBox="0 0 300 100" preserveAspectRatio="none" role="img" aria-label="Umsatzverlauf"><defs><linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e8b964"/><stop offset="1" stop-color="#e8b964" stop-opacity="0"/></linearGradient></defs><path class="chart-grid" d="M0 15H300M0 52H300M0 90H300"/><polygon class="chart-fill" points="${first} ${points} 300,100 0,100"/><polyline class="chart-line" points="${points}"/><circle cx="${last.split(',')[0]}" cy="${last.split(',')[1]}" r="3.4" fill="#f2d394"/></svg>`;
  }

  function businessCard(def, compact=false) {
    const b=state.businesses[def.id];
    const allowed=portfolioValue()>=def.unlock && (def.id==='coffee'||state.businesses[BUSINESS_DEFS[BUSINESS_DEFS.findIndex(x=>x.id===def.id)-1]?.id]?.owned);
    const baseIcon=icon(def.icon,21);
    if(!b.owned){
      const canUnlock=allowed&&state.cash>=def.baseCost;
      return `<article class="business-card locked"><div class="business-card-top"><div class="business-card-icon">${baseIcon}</div><span class="business-tag">${esc(def.sector)}</span></div><h3>${esc(def.name)}</h3><div class="business-card-desc">${esc(def.desc)}</div><div class="business-earnings"><strong>${money(def.revenue)}</strong><span>pro Zyklus</span></div><div class="business-card-actions"><button class="button-small gold full" data-action="buy-business" data-id="${def.id}" ${!canUnlock?'disabled':''}>${icon('plus',12)} Eröffnen · ${money(def.baseCost)}</button></div>${!allowed?`<div class="lock-overlay">${icon('lock',24)}<strong>Noch nicht verfügbar</strong><small>Schalte zuerst die vorherige Branche frei.</small></div>`:''}</article>`;
    }
    const dur=businessCycle(def), pct=b.manager?Math.min(100,b.progress/dur*100):Math.min(100,b.progress/dur*100);
    const earnings=businessRevenue(def);
    const managerIncome=businessRunIncome(def);
    const nextBranch=branchCost(def), nextLevel=levelCost(def);
    const actionLabel=b.ready?'Umsatz abholen':'Produktion läuft';
    return `<article class="business-card"><div class="business-card-top"><div class="business-card-icon">${baseIcon}</div><span class="business-tag">${esc(def.sector)} · LV ${b.level}</span></div><h3>${esc(def.name)}</h3><div class="business-card-desc">${esc(def.desc)}</div><div class="business-earnings"><strong>${money(earnings)}</strong><span>pro Zyklus</span></div><div class="mini-progress"><span style="width:${pct.toFixed(1)}%"></span></div><div class="cycle-line"><span>${b.manager?'Automatisiert':b.ready?'Umsatz bereit':'Nächster Umsatz'}</span><span>${b.manager?money(managerIncome)+'/Sek.':b.ready?'Jetzt abholen':fmtTime(dur-b.progress)}</span></div><div class="business-card-actions">${b.manager?`<button class="button-small success full" disabled>${icon('check',12)} Manager aktiv</button>`:`<button class="button-small gold full" data-action="collect" data-id="${def.id}" ${!b.ready?'disabled':''}>${icon('wallet',12)} ${actionLabel}</button>`}<button class="button-small" data-action="upgrade-business" data-id="${def.id}" title="Unternehmen ausbauen">Ausbau ${money(nextLevel)}</button></div>${!compact?`<div class="business-card-actions"><button class="button-small full" data-action="hire-manager" data-id="${def.id}" ${b.manager||state.cash<managerCost(def)?'disabled':''}>Manager · ${money(managerCost(def))}</button><button class="button-small full" data-action="buy-branch" data-id="${def.id}" ${state.cash<nextBranch?'disabled':''}>Standort · ${money(nextBranch)}</button></div><div class="business-card-actions compact-actions"><button class="button-small full" data-action="upgrade-specific" data-kind="revenue" data-id="${def.id}" ${state.cash<upgradeCost(def,'revenue')?'disabled':''}>Umsatz ${b.upgrades.revenue} · ${money(upgradeCost(def,'revenue'))}</button><button class="button-small full" data-action="upgrade-specific" data-kind="speed" data-id="${def.id}" ${state.cash<upgradeCost(def,'speed')?'disabled':''}>Tempo ${b.upgrades.speed} · ${money(upgradeCost(def,'speed'))}</button><button class="button-small full" data-action="upgrade-specific" data-kind="marketing" data-id="${def.id}" ${state.cash<upgradeCost(def,'marketing')?'disabled':''}>Marke ${b.upgrades.marketing} · ${money(upgradeCost(def,'marketing'))}</button></div><div class="progress-label"><span>${b.branches} Standort${b.branches===1?'':'e'} · ${b.manager?'Automatisiert':'Manuell'}</span><span>+${number(b.upgrades.revenue+b.upgrades.speed+b.upgrades.marketing)} Upgrades</span></div>`:''}</article>`;
  }

  function heroGraphic() {
    return `<div class="hero-graphic" aria-hidden="true"><svg viewBox="0 0 230 205"><path class="ground" d="M8 188H224"/><path class="building-fill" d="M45 187V77l39-25 39 25v110Z"/><path class="building-fill" d="M115 187V30l42-17 42 17v157Z"/><path class="building-fill" d="M157 187v-92l31-19 31 19v92Z"/><path class="ground" d="M34 187h194"/><g class="window"><path d="M58 91h12v15H58zM83 91h12v15H83zM107 91h8v15h-8zM58 122h12v15H58zM83 122h12v15H83zM107 122h8v15h-8zM58 153h12v15H58zM83 153h12v15H83zM107 153h8v15h-8zM130 43h12v14h-12zM155 43h12v14h-12zM179 43h12v14h-12zM130 72h12v14h-12zM155 72h12v14h-12zM179 72h12v14h-12zM130 101h12v14h-12zM155 101h12v14h-12zM179 101h12v14h-12zM130 130h12v14h-12zM155 130h12v14h-12zM179 130h12v14h-12zM169 159h22v28h-22z"/></g></svg></div>`;
  }

  function overviewView() {
    const top=BUSINESS_DEFS.filter(d=>state.businesses[d.id].owned).slice(0,3);
    const latest=top.length?top.map(d=>`<div class="business-mini"><div class="business-icon">${icon(d.icon,18)}</div><div><div class="business-name">${esc(d.name)}</div><div class="business-meta">${state.businesses[d.id].branches} Standort${state.businesses[d.id].branches===1?'':'e'} · ${state.businesses[d.id].manager?'Manager aktiv':'Manuelle Leitung'}</div></div><div class="business-mini-right"><strong>${money(businessRevenue(d))}</strong><small>pro Zyklus</small></div></div>`).join(''):'<div class="empty-state">Noch keine Unternehmen vorhanden.</div>';
    const topIncome=BUSINESS_DEFS.filter(d=>state.businesses[d.id].owned).sort((a,b)=>businessRunIncome(b)-businessRunIncome(a)).slice(0,4);
    const recent=topIncome.map(d=>`<div class="stat-line"><span>${esc(d.name)}</span><strong>${money(businessRunIncome(d)*3600)}/h</strong></div>`).join('');
    const next=BUSINESS_DEFS.find(d=>!state.businesses[d.id].owned);
    const nextText=next?`${next.name} wird ab einem Unternehmenswert von ${money(next.unlock)} verfügbar.`:'Du hast alle Branchen erschlossen. Baue Standorte und Forschung weiter aus.';
    return `<section class="empire-hero"><div class="hero-glow"></div>${heroGraphic()}<div class="hero-copy"><span class="hero-badge"><span class="badge-dot"></span> FOUNDER STATUS · LEVEL ${state.level}</span><h2>Dein Imperium wächst.<br>Dein nächster Schritt zählt.</h2><p>Investiere in deine Unternehmen, professionalisiere deine Abläufe und baue ein Netzwerk, das auch ohne dich Umsatz erwirtschaftet.</p><div class="hero-actions"><button class="button button-primary" data-action="manual-sale">${icon('trend',14)} Verkauf abschließen</button><button class="button button-quiet" data-view="businesses">Unternehmen ansehen ${icon('arrow',13)}</button></div><div class="hero-cash-line">Dein aktueller Unternehmenswert <strong>${money(portfolioValue())}</strong></div></div></section>
    <div class="dashboard-grid"><div><div class="section-heading"><div><div class="section-kicker">OPERATIVER ÜBERBLICK</div><h2>Deine Unternehmen</h2><p>Alle Standorte und ihre aktuelle Leistung.</p></div><button class="button button-quiet" data-view="businesses">Alle anzeigen ${icon('arrow',13)}</button></div><div class="panel panel-pad"><div class="business-list">${latest}</div></div>
    <div class="overview-columns" style="margin-top:14px"><section class="panel performance-card"><div class="panel-title-row"><h3>Umsatzentwicklung</h3><span class="business-tag">LETZTE STUNDEN</span></div><div class="chart-area">${chartSvg()}</div><div class="chart-caption"><span>Vor 18 Messpunkten</span><span>Jetzt</span></div></section><section class="panel panel-pad"><div class="panel-title-row"><h3>Nächster Meilenstein</h3>${icon('target',16)}</div><p class="panel-note">${esc(nextText)}</p><div class="progress-label"><span>Unternehmenswert</span><strong>${money(portfolioValue())}</strong></div><div class="mini-progress"><span style="width:${next?Math.min(100,portfolioValue()/Math.max(1,next.unlock)*100):100}%"></span></div><div class="stat-list"><div class="stat-line"><span>Aktive Manager</span><strong>${managerCount()} / ${ownBusinessCount()}</strong></div><div class="stat-line"><span>Forschungspunkte</span><strong>${number(state.researchPoints)} RP</strong></div></div></section></div></div>
    <aside><section class="panel panel-pad"><div class="panel-title-row"><h3>Unternehmensleistung</h3><span class="business-tag">PRO STUNDE</span></div><div class="stat-list">${recent||'<div class="empty-state">Stelle Manager ein, um passive Umsätze zu erzielen.</div>'}</div><div class="stat-line"><span>Immobilien-Ertrag</span><strong>${money(assetIncome()*3600)}/h</strong></div><div class="stat-line"><span>Gesamtumsatz</span><strong>${money(hourlyIncome())}/h</strong></div></section><section class="panel panel-pad" style="margin-top:13px"><div class="panel-title-row"><h3>Unternehmensstrategie</h3>${icon('spark',16)}</div><p class="panel-note">${state.researchPoints>0?`Du hast ${number(state.researchPoints)} Forschungspunkte. Investiere in Marktanalysen und Automatisierung, um dein Wachstum zu beschleunigen.`:'Erledige Aufträge, um Forschungspunkte zu erhalten. Damit verbesserst du Prozesse und steigerst deine langfristige Rendite.'}</p><button class="button button-quiet" style="margin-top:13px;width:100%" data-view="research">Forschung öffnen ${icon('arrow',13)}</button></section></aside></div>`;
  }

  function businessesView() {
    return `<div class="section-heading"><div><div class="section-kicker">DEIN PORTFOLIO</div><h2>Unternehmen & Standorte</h2><p>Eröffne neue Branchen, stelle Manager ein und baue deine Firmen systematisch aus.</p></div><span class="business-tag">${ownBusinessCount()} / ${BUSINESS_DEFS.length} BRANCHEN</span></div><div class="business-grid">${BUSINESS_DEFS.map(d=>businessCard(d)).join('')}</div>`;
  }

  function researchView() {
    const nextMilestone = RESEARCH_MILESTONES.find(value => !state.claimedResearchMilestones.includes(value));
    const milestoneProgress = nextMilestone ? Math.min(100, state.totalCycles / nextMilestone * 100) : 100;
    const milestonePanel = nextMilestone
      ? `<div class="panel panel-pad" style="margin-bottom:13px"><div class="panel-title-row"><h3>Nächster Forschungsmeilenstein</h3><span class="business-tag">+${1 + Math.floor(RESEARCH_MILESTONES.indexOf(nextMilestone) / 3)} RP</span></div><div class="stat-line"><span>Abgeschlossene Produktionszyklen</span><strong>${number(state.totalCycles)} / ${number(nextMilestone)}</strong></div><div class="contract-progress"><span style="width:${milestoneProgress}%"></span></div><p class="panel-note" style="margin-top:8px">Mit jedem erreichten Meilenstein erhältst du zusätzliche Forschungspunkte. Die Ziele werden mit deinem Unternehmen anspruchsvoller.</p></div>`
      : `<div class="panel panel-pad" style="margin-bottom:13px"><div class="panel-title-row"><h3>Alle Forschungsmeilensteine erreicht</h3><span class="business-tag">ABGESCHLOSSEN</span></div><p class="panel-note">Du hast alle regulären Forschungs-Meilensteine abgeschlossen. Arbeite an neuen Branchen und Investor-Anteilen.</p></div>`;
    const cards=RESEARCH_DEFS.map(d=>{
      const lvl=state.research[d.id]||0,cost=researchCost(d),max=lvl>=d.max;
      return `<article class="research-card"><div class="research-top"><div class="research-icon">${icon(d.icon,18)}</div><span class="level-pill">STUFE ${lvl} / ${d.max}</span></div><h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p><div class="research-bottom"><span class="research-cost">${max?'MAXIMAL':cost+' RP'}</span><button class="button-small gold" data-action="research" data-id="${d.id}" ${max||state.researchPoints<cost?'disabled':''}>${max?'Abgeschlossen':'Investieren'}</button></div></article>`;
    }).join('');
    return `<div class="section-heading"><div><div class="section-kicker">LANGFRISTIGE WETTBEWERBSVORTEILE</div><h2>Forschung & Entwicklung</h2><p>Nutze deine Forschungspunkte, um Margen, Produktivität und Automatisierung zu verbessern.</p></div><span class="business-tag">${number(state.researchPoints)} RP VERFÜGBAR</span></div><div class="panel panel-pad" style="margin-bottom:13px;display:flex;align-items:center;justify-content:space-between;gap:14px"><div><div class="section-kicker">FORSCHUNGSBUDGET</div><div style="font-size:21px;font-weight:900;color:#f0d098">${number(state.researchPoints)} <span style="font-size:10px;color:#90a2b1">Forschungspunkte</span></div></div><p class="panel-note" style="max-width:330px">Forschungspunkte erhältst du durch abgeschlossene Aufträge und wichtige Unternehmensmeilensteine.</p></div>${milestonePanel}<div class="research-grid">${cards}</div>`;
  }

  function contractsView() {
    return `<div class="section-heading"><div><div class="section-kicker">ZIELE UND VERTRÄGE</div><h2>Aufträge & Meilensteine</h2><p>Erfülle konkrete Ziele und investiere die Belohnungen in dein Wachstum.</p></div><span class="business-tag">${state.claimedContracts.length} / ${CONTRACTS.length} ABGESCHLOSSEN</span></div><div class="contract-grid">${CONTRACTS.map(c=>{
      const progress=currentContractProgress(c),done=progress>=c.goal,claimed=state.claimedContracts.includes(c.id),pct=Math.min(100,progress/c.goal*100);
      return `<article class="contract-card ${claimed?'complete':''}"><div class="section-kicker">UNTERNEHMENSAUFTRAG</div><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p><div class="contract-reward">Belohnung: ${money(c.cash)} + ${c.rp} RP</div><div class="contract-progress"><span style="width:${pct}%"></span></div><div class="contract-progress-label"><span>${c.type==='worth'?money(Math.min(progress,c.goal)):number(Math.min(progress,c.goal))} / ${c.type==='worth'?money(c.goal):number(c.goal)}</span><span>${Math.floor(pct)} %</span></div><button class="button-small ${claimed?'success':'gold'}" data-action="claim-contract" data-id="${c.id}" ${!done||claimed?'disabled':''}>${claimed?'Abgeschlossen':done?'Belohnung abholen':'In Arbeit'}</button></article>`;
    }).join('')}</div>`;
  }

  function assetsView() {
    const cards=ASSET_DEFS.map(d=>{
      const owned=!!state.assets[d.id],available=portfolioValue()>=d.unlock;
      return `<article class="asset-card"><div class="business-card-top"><div class="business-icon">${icon(d.icon,20)}</div><span class="business-tag">${owned?'IM BESITZ':'SACHWERT'}</span></div><h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p><div class="asset-value">${money(d.cost)}</div><div class="asset-yield">${owned?'Aktiver Cashflow: ': 'Ertrag: '}${money(d.income*3600)} / Stunde</div><button class="button-small ${owned?'success':'gold'} full" style="margin-top:13px" data-action="buy-asset" data-id="${d.id}" ${owned||!available||state.cash<d.cost?'disabled':''}>${owned?'Im Portfolio':!available?'Noch gesperrt':'Erwerben · '+money(d.cost)}</button>${!available?`<div class="progress-label"><span>Benötigter Unternehmenswert</span><span>${money(d.unlock)}</span></div>`:''}</article>`;
    }).join('');
    return `<div class="section-heading"><div><div class="section-kicker">LANGFRISTIGE VERMÖGENSWERTE</div><h2>Immobilien & Beteiligungen</h2><p>Baue neben deinen operativen Unternehmen ein zweites Standbein mit laufenden Erträgen auf.</p></div><span class="business-tag">${assetCount()} / ${ASSET_DEFS.length} ASSETS</span></div><div class="panel panel-pad" style="margin-bottom:13px"><div class="stat-list"><div class="stat-line"><span>Wert deiner Sachwerte</span><strong>${money(ASSET_DEFS.reduce((sum,d)=>sum+(state.assets[d.id]?d.cost:0),0))}</strong></div><div class="stat-line"><span>Passiver Immobilienertrag</span><strong>${money(assetIncome()*3600)} / Stunde</strong></div></div></div><div class="asset-grid">${cards}</div>`;
  }

  function profileView() {
    const cloudUser=window.TycoonCloud&&window.TycoonCloud.getUser();
    const name=state.username||cloudUser?.email?.split('@')[0]||'Founder';
    return `<div class="section-heading"><div><div class="section-kicker">DEIN FORTSCHRITT</div><h2>Gründerprofil</h2><p>Verwalte deinen Spielstand und behalte deine Unternehmensgeschichte im Blick.</p></div><button class="button button-quiet" data-action="export-save">${icon('download',14)} Exportieren</button></div><div class="profile-layout"><div><div class="profile-hero"><div class="profile-large-avatar">${esc(name.slice(0,1).toUpperCase())}</div><div><h2>${esc(name)}</h2><p>${cloudUser?'Cloud-Konto verbunden':'Gastkonto · Lokaler Spielstand'} · Gründer-Level ${state.level}</p></div></div><div class="panel panel-pad"><div class="panel-title-row"><h3>Unternehmenskennzahlen</h3><span class="business-tag">KARRIERE</span></div><div class="profile-stat-grid"><div class="profile-stat"><span>GESAMTUMSATZ</span><strong>${money(state.lifetimeCash)}</strong></div><div class="profile-stat"><span>UNTERNEHMENSWERT</span><strong>${money(portfolioValue())}</strong></div><div class="profile-stat"><span>ABGESCHLOSSENE ZYKLEN</span><strong>${number(state.totalCycles)}</strong></div><div class="profile-stat"><span>MANUELLE VERKÄUFE</span><strong>${number(state.manualSales)}</strong></div><div class="profile-stat"><span>MANAGER</span><strong>${managerCount()}</strong></div><div class="profile-stat"><span>INVESTORENANTEILE</span><strong>${number(state.investorShares)}</strong></div></div></div><div class="panel panel-pad" style="margin-top:13px"><div class="panel-title-row"><h3>Spielstand</h3><span class="business-tag">V${SAVE_VERSION}</span></div><p class="panel-note">Dein Fortschritt wird automatisch auf diesem Gerät gesichert. Mit einem Konto kannst du den Spielstand zusätzlich mit Website und Android synchronisieren.</p><div class="business-card-actions"><button class="button-small gold full" data-action="export-save">Spielstand exportieren</button><button class="button-small full" data-action="import-save">Spielstand importieren</button></div><input type="file" id="importFile" accept="application/json" hidden></div></div><aside><section class="panel panel-pad"><div class="panel-title-row"><h3>Konto & Synchronisierung</h3>${icon('cloud',16)}</div><div class="stat-line"><span>Status</span><strong>${cloudUser?'Verbunden':'Nur lokal'}</strong></div><div class="stat-line"><span>Benutzername</span><strong>${cloudUser?esc(name):'Gast'}</strong></div><div class="stat-line"><span>Cloud-Speicher</span><strong>${cloudUser?'Aktiv':'Nicht verbunden'}</strong></div><button class="button button-primary button-wide" style="margin-top:14px" data-action="open-account">${cloudUser?'Kontoeinstellungen öffnen':'Konto erstellen / anmelden'}</button>${cloudUser?`<button class="button button-quiet button-wide" style="margin-top:8px" data-action="sync-now">Jetzt synchronisieren</button><button class="button button-quiet button-wide" style="margin-top:8px" data-action="sign-out">Abmelden</button>`:''}</section><section class="panel panel-pad" style="margin-top:13px"><div class="panel-title-row"><h3>Investor-Anteile</h3>${icon('crown',16)}</div><p class="panel-note">Deine Anteile erhöhen dauerhaft den Ertrag aller Unternehmen um 6 % pro Anteil.</p><div class="asset-value">${number(state.investorShares)} Anteile</div><button class="button button-quiet button-wide" style="margin-top:12px" data-action="open-investor">Investor-Börsengang ansehen</button></section></aside></div>`;
  }

  function renderView() {
    const meta={overview:['DEIN UNTERNEHMEN','Guten Tag, Gründer.','Dein nächster großer Schritt beginnt mit einer guten Investition.'],businesses:['PORTFOLIO','Deine Unternehmen.','Baue neue Branchen auf und bringe jeden Standort auf das nächste Level.'],research:['STRATEGIE','Forschung mit Weitblick.','Investiere heute in bessere Margen und effizientere Abläufe von morgen.'],contracts:['ZIELE UND AUFTRÄGE','Jeder Fortschritt zählt.','Schließe Aufträge ab und verwandle Leistung in neue Möglichkeiten.'],assets:['VERMÖGENSAUFBAU','Werte schaffen.','Erweitere dein Portfolio um Sachwerte mit langfristigem Cashflow.'],profile:['PERSÖNLICHER BEREICH','Deine Gründerkarriere.','Deine Entscheidungen, dein Fortschritt und dein Unternehmensimperium.']}[activeView];
    $('pageEyebrow').textContent=meta[0];$('pageTitle').textContent=meta[1];$('pageSubtitle').textContent=meta[2];
    document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view===activeView));
    const views={overview:overviewView,businesses:businessesView,research:researchView,contracts:contractsView,assets:assetsView,profile:profileView};
    $('viewContainer').innerHTML=views[activeView]();
  }
  function render() { renderMetrics(); renderView(); lastRender=Date.now(); }

  function openModal(id) { $(id).classList.add('open'); $(id).setAttribute('aria-hidden','false'); }
  function closeModals() { document.querySelectorAll('.modal-backdrop.open').forEach(el=>{el.classList.remove('open');el.setAttribute('aria-hidden','true');}); }

  function manualSale() {
    const now=Date.now();
    if(now-state.lastSaleAt<1250){showToast('Der nächste Verkauf wird vorbereitet.');return;}
    state.lastSaleAt=now;
    const value=saleValue();addCash(value);state.manualSales++;state.reputation+=1;feedback(12);persist();renderMetrics();
    showToast(`Verkauf abgeschlossen: +${money(value)}`);
  }
  function buyBusiness(id) {
    const def=BUSINESS_DEFS.find(d=>d.id===id);if(!def)return;
    const idx=BUSINESS_DEFS.indexOf(def),previous=idx>0?state.businesses[BUSINESS_DEFS[idx-1].id].owned:true;
    if(!previous||portfolioValue()<def.unlock||state.cash<def.baseCost)return;
    state.cash-=def.baseCost;feedback(22);const b=state.businesses[id];b.owned=true;b.level=1;b.branches=1;b.progress=0;b.ready=false;state.reputation+=3;persist();render();showToast(`${def.name} wurde eröffnet.`);
  }
  function buyBranch(id) {
    const def=BUSINESS_DEFS.find(d=>d.id===id),b=state.businesses[id];if(!def||!b?.owned)return;
    const cost=branchCost(def);if(state.cash<cost)return;
    state.cash-=cost;b.branches++;persist();render();showToast(`Neuer Standort für ${def.name} eröffnet.`);
  }
  function upgradeBusiness(id) {
    const def=BUSINESS_DEFS.find(d=>d.id===id),b=state.businesses[id];if(!def||!b?.owned)return;
    const cost=levelCost(def);if(state.cash<cost)return;
    state.cash-=cost;b.level++;state.totalUpgrades++;persist();render();showToast(`${def.name} auf Level ${b.level} verbessert.`);
  }
  function hireManager(id) {
    const def=BUSINESS_DEFS.find(d=>d.id===id),b=state.businesses[id];if(!def||!b?.owned||b.manager)return;
    const cost=managerCost(def);if(state.cash<cost)return;
    state.cash-=cost;b.manager=true;b.progress=Math.min(b.progress,businessCycle(def));state.totalManagers++;persist();render();showToast(`Manager für ${def.name} eingestellt. Die Produktion läuft jetzt automatisch.`);
  }
  function upgradeBranch(id,kind) {
    const def=BUSINESS_DEFS.find(d=>d.id===id),b=state.businesses[id];if(!def||!b?.owned||!['revenue','speed','marketing'].includes(kind))return;
    const cost=upgradeCost(def,kind);if(state.cash<cost)return;
    state.cash-=cost;b.upgrades[kind]++;state.totalUpgrades++;persist();render();
  }
  function collectBusiness(id) {
    const def=BUSINESS_DEFS.find(d=>d.id===id),b=state.businesses[id];if(!def||!b?.owned||b.manager||!b.ready)return;
    const amount=businessRevenue(def);addCash(amount);feedback(16);state.totalCycles++;awardResearchMilestones();b.progress=0;b.ready=false;state.reputation++;persist();render();
    showToast(`${def.name}: ${money(amount)} Umsatz eingesammelt.`);
  }
  function buyResearch(id) {
    const def=RESEARCH_DEFS.find(d=>d.id===id);if(!def)return;
    const lvl=state.research[id]||0,cost=researchCost(def);if(lvl>=def.max||state.researchPoints<cost)return;
    state.researchPoints-=cost;state.research[id]++;feedback(18);persist();render();showToast(`${def.name} auf Stufe ${state.research[id]} verbessert.`);
  }
  function buyAsset(id) {
    const def=ASSET_DEFS.find(d=>d.id===id);if(!def||state.assets[id]||portfolioValue()<def.unlock||state.cash<def.cost)return;
    state.cash-=def.cost;state.assets[id]=true;persist();render();showToast(`${def.name} wurde deinem Portfolio hinzugefügt.`);
  }
  function claimContract(id) {
    const c=CONTRACTS.find(x=>x.id===id);if(!c||state.claimedContracts.includes(id)||currentContractProgress(c)<c.goal)return;
    state.claimedContracts.push(id);addCash(c.cash);state.researchPoints+=c.rp;state.reputation+=4;persist();render();showToast(`Auftrag abgeschlossen: +${money(c.cash)} und ${c.rp} Forschungspunkte.`);
  }
  function claimDaily() {
    const day=todayKey();if(state.dailyClaim===day){showToast('Dein Tagesbonus wurde bereits abgeholt.');return;}
    const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);const prev=[yesterday.getFullYear(),String(yesterday.getMonth()+1).padStart(2,'0'),String(yesterday.getDate()).padStart(2,'0')].join('-');
    state.dailyStreak=state.dailyClaim===prev?state.dailyStreak+1:1;state.dailyClaim=day;
    const reward=Math.max(180,Math.floor(260+portfolioValue()*.014))*Math.min(3,1+state.dailyStreak*.08);
    addCash(reward);persist();renderMetrics();showToast(`Tagesbonus abgeholt: +${money(reward)}.`);
  }
  function investorGain() { return Math.max(0,Math.floor(Math.sqrt(state.lifetimeCash/5000000))-state.investorShares); }
  function openInvestor() {
    const gain=investorGain();
    const body=`<div class="auth-info">Ein Börsengang setzt dein aktuelles Unternehmen zurück: Cash, Standorte, Manager, Immobilien und Forschung. Dein Gesamtumsatz und deine Investor-Anteile bleiben erhalten.</div><div class="profile-stat-grid"><div class="profile-stat"><span>NEUE ANTEILE</span><strong>${number(gain)}</strong></div><div class="profile-stat"><span>DAUERHAFTER BONUS</span><strong>+${(gain*6).toFixed(0)} %</strong></div></div><button class="button button-primary button-wide" style="margin-top:16px" data-action="confirm-investor" ${gain<1?'disabled':''}>${gain>0?'Börsengang durchführen':'Noch nicht bereit'}</button>`;
    showCustomModal('Investor-Börsengang','Dein nächster Wachstumsschritt',body);
  }
  function showCustomModal(title,copy,body) {
    const modal=$('accountModal');
    $('accountModalBody').innerHTML=`<div class="auth-info">${esc(copy)}</div>${body}`;
    $('accountTitle').textContent=title;openModal('accountModal');
  }
  function confirmInvestor() {
    const gain=investorGain();if(gain<1)return;
    state.investorShares+=gain;feedback(30);state.cash=420;state.businesses=freshBusinesses();state.research=Object.fromEntries(RESEARCH_DEFS.map(x=>[x.id,0]));state.researchPoints=0;state.assets=Object.fromEntries(ASSET_DEFS.map(x=>[x.id,false]));state.claimedContracts=[];state.claimedResearchMilestones=[];state.totalCycles=0;state.totalUpgrades=0;state.totalManagers=0;state.manualSales=0;state.reputation+=gain*8;persist();closeModals();activeView='overview';render();showToast(`Börsengang erfolgreich: ${gain} neue Investor-Anteile.`);
  }
  function exportSave() {
    const data=JSON.stringify({...state,exportedAt:new Date().toISOString()},null,2);
    if(window.AndroidApp&&typeof window.AndroidApp.exportSave==='function'){window.AndroidApp.exportSave(data);return;}
    const blob=new Blob([data],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='gold-rush-tycoon-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);
  }
  function importSave() { const input=$('importFile');if(input)input.click(); }
  function handleImport(file) {
    const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(String(reader.result||''));if(!data||data.version!==SAVE_VERSION)throw new Error('Unbekannte Spielstand-Version.');if(!confirm('Deinen aktuellen Spielstand wirklich durch die importierte Datei ersetzen?'))return;state=normalizeState(data);persist();render();showToast('Spielstand erfolgreich importiert.');}catch(e){showToast(e.message||'Die Datei konnte nicht gelesen werden.');}};reader.readAsText(file);
  }

  document.addEventListener('click',(event)=>{
    const view=event.target.closest('[data-view]');
    if(view){event.preventDefault();activeView=view.dataset.view;render();window.scrollTo({top:0,behavior:'smooth'});return;}
    const action=event.target.closest('[data-action]');if(!action)return;
    const id=action.dataset.id;
    switch(action.dataset.action){
      case 'manual-sale':manualSale();break;
      case 'buy-business':buyBusiness(id);break;
      case 'buy-branch':buyBranch(id);break;
      case 'upgrade-business':upgradeBusiness(id);break;
      case 'upgrade-specific':upgradeBranch(id,action.dataset.kind);break;
      case 'hire-manager':hireManager(id);break;
      case 'collect':collectBusiness(id);break;
      case 'research':buyResearch(id);break;
      case 'buy-asset':buyAsset(id);break;
      case 'claim-contract':claimContract(id);break;
      case 'daily-reward':claimDaily();break;
      case 'open-investor':openInvestor();break;
      case 'confirm-investor':confirmInvestor();break;
      case 'close-modal':closeModals();break;
      case 'export-save':exportSave();break;
      case 'import-save':importSave();break;
      case 'open-account':openAccountModal();break;
      case 'sign-out':if(window.TycoonCloud)window.TycoonCloud.signOut();break;
      case 'sync-now':if(window.TycoonCloud)window.TycoonCloud.syncNow();break;
      case 'auth-tab':renderAuthForm(action.dataset.tab);break;
      case 'auth-submit':submitAuth(action.dataset.mode);break;
      case 'google-auth':googleAuth();break;
    }
  });
  document.addEventListener('change',(event)=>{if(event.target.id==='importFile'&&event.target.files?.[0])handleImport(event.target.files[0]);});
  $('accountButton').addEventListener('click',openAccountModal);
  document.querySelectorAll('.modal-backdrop').forEach(el=>el.addEventListener('click',(e)=>{if(e.target===el)closeModals();}));
  document.addEventListener('keydown',(e)=>{if(e.key==='Escape')closeModals();});

  let authMode='signin';
  function openAccountModal() {
    $('accountTitle').textContent='Dein Imperium. Überall.';
    renderAuthForm(authMode);
    openModal('accountModal');
  }
  function renderAuthForm(mode='signin',message='') {
    authMode=mode;
    const cloudConfigured=window.TycoonCloud&&window.TycoonCloud.isConfigured();
    const user=window.TycoonCloud&&window.TycoonCloud.getUser();
    if(user){
      $('accountTitle').textContent='Konto verbunden';
      $('accountModalBody').innerHTML=`<div class="auth-info">Du bist als <strong>${esc(state.username||user.email||'Founder')}</strong> angemeldet. Dein Fortschritt wird mit deinem Konto synchronisiert.</div><div class="stat-line"><span>E-Mail</span><strong>${esc(user.email||'Verbunden')}</strong></div><div class="stat-line"><span>Cloud-Speicher</span><strong>Aktiv</strong></div><button class="button button-quiet button-wide" style="margin-top:12px" data-action="sync-now">Jetzt synchronisieren</button><button class="button button-quiet button-wide" style="margin-top:8px" data-action="sign-out">Abmelden</button>`;
      return;
    }
    $('accountTitle').textContent=mode==='signup'?'Konto erstellen':'Willkommen zurück.';
    const configNote=cloudConfigured?'':'<div class="auth-info">Der Cloud-Dienst ist noch nicht eingerichtet. Das Spiel funktioniert bereits lokal. Für echte Konten, Google-Login und geräteübergreifende Spielstände musst du einmalig Supabase konfigurieren. Die Anleitung liegt im Projekt unter <strong>supabase/SETUP.md</strong>.</div>';
    const disabled=cloudConfigured?'':'disabled';
    $('accountModalBody').innerHTML=`${configNote}<div class="auth-tabs"><button class="auth-tab ${mode==='signin'?'active':''}" data-action="auth-tab" data-tab="signin">Anmelden</button><button class="auth-tab ${mode==='signup'?'active':''}" data-action="auth-tab" data-tab="signup">Registrieren</button></div>${mode==='signup'?`<div class="field"><label for="authUsername">BENUTZERNAME</label><input id="authUsername" maxlength="20" autocomplete="username" placeholder="z. B. alex_tycoon"></div>`:''}<div class="field"><label for="authEmail">E-MAIL-ADRESSE</label><input id="authEmail" type="email" autocomplete="email" placeholder="name@example.com"></div><div class="field"><label for="authPassword">PASSWORT</label><input id="authPassword" type="password" minlength="8" autocomplete="${mode==='signup'?'new-password':'current-password'}" placeholder="Mindestens 8 Zeichen"></div>${message?`<div class="auth-error">${esc(message)}</div>`:''}<button class="button button-primary auth-submit" data-action="auth-submit" data-mode="${mode}" ${disabled}>${mode==='signup'?'Konto erstellen':'Anmelden'}</button><div class="auth-divider">ODER</div><button class="auth-google" data-action="google-auth" ${disabled}>${icon('google',16)} Mit Google fortfahren</button>${!cloudConfigured?'<div class="modal-footnote">Lokaler Gastmodus ist sofort spielbar. Für Cloud-Funktionen ist eine einmalige Einrichtung notwendig.</div>':''}`;
  }
  async function submitAuth(mode) {
    if(!window.TycoonCloud||!window.TycoonCloud.isConfigured()){showToast('Bitte zuerst Supabase konfigurieren.');return;}
    const email=$('authEmail')?.value?.trim()||'',password=$('authPassword')?.value||'',username=$('authUsername')?.value?.trim()||'';
    if(!email||!password){renderAuthForm(mode,'Bitte E-Mail und Passwort eingeben.');return;}
    if(mode==='signup'&&password.length<8){renderAuthForm(mode,'Das Passwort muss mindestens 8 Zeichen lang sein.');return;}
    if(mode==='signup'&&(!/^[a-zA-Z0-9_]{3,20}$/.test(username))){renderAuthForm(mode,'Der Benutzername muss 3–20 Zeichen haben und darf nur Buchstaben, Zahlen und _ enthalten.');return;}
    try{
      const btn=document.querySelector('[data-action="auth-submit"]');if(btn){btn.disabled=true;btn.textContent='Wird verarbeitet…';}
      const result=mode==='signup'?await window.TycoonCloud.signUp(email,password,username):await window.TycoonCloud.signIn(email,password);
      if(result.error)throw result.error;
      if(mode==='signup'&&!result.data?.session){renderAuthForm('signin','Registrierung erfolgreich. Bitte bestätige deine E-Mail und melde dich danach an.');return;}
      closeModals();showToast(mode==='signup'?'Konto erstellt.':'Willkommen zurück.');
    }catch(error){renderAuthForm(mode,error.message||'Anmeldung fehlgeschlagen.');}
  }
  async function googleAuth() {
    if(!window.TycoonCloud||!window.TycoonCloud.isConfigured()){showToast('Bitte zuerst Supabase konfigurieren.');return;}
    try{const result=await window.TycoonCloud.signInGoogle();if(result?.error)throw result.error;}catch(error){renderAuthForm(authMode,error.message||'Google-Anmeldung fehlgeschlagen.');}
  }

  window.TycoonGame={
    getState:cloneState,
    loadCloud:(cloudState)=>{
      if(!cloudState||cloudState.version!==SAVE_VERSION)return false;
      state=normalizeState(cloudState);
      applyOfflineEarnings();
      persist(false);
      render();
      showToast('Cloud-Spielstand geladen.');
      return true;
    },
    replaceState:(newState)=>{state=normalizeState(newState);persist(false);render();},
    setUsername:(name)=>{if(name){state.username=String(name).slice(0,24);persist();render();}},
    refresh:render
  };

  applyOfflineEarnings();
  let historyTimer=Date.now();
  setInterval(()=>{
    const now=Date.now(),dt=Math.min(5,Math.max(0,(now-lastTick)/1000));lastTick=now;tick(dt);renderMetrics();
    if(activeView!=='overview') renderView();
    if(now-historyTimer>60000){state.chart.push(hourlyIncome());state.chart=state.chart.slice(-24);historyTimer=now;}
  },1000);
  setInterval(()=>persist(),7000);
  window.addEventListener('beforeunload',()=>persist(false));
  window.addEventListener('pagehide',()=>persist(false));
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')persist();});
  render();
})();
