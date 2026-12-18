// ---------------------------------------------------------------- menus: one set of screens for pad, keyboard and mouse, and touch
// Everything focusable has the class "fo". A pad or the arrow keys move the focus by screen position, the mouse moves it by hovering,
// and Cross, Enter, a click or a tap presses it. Circle or Esc goes back, L1 and R1 (Q and E) change tabs.
const UI={stack:[],tab:'jobs',foc:null,acts:[],sel:{},open:{}};
const uiRoot=$('ui'),radioRoot=$('radio'),toastRoot=$('toasts'),promptEl=$('prompt');
const A=fn=>{UI.acts.push(fn);return UI.acts.length-1};
function B(label,fn,o){o=o||{};return `<button class="fo ${o.cls||''}${o.off?' off':''}" data-a="${A(fn)}" data-k="${esc(o.k||String(label).replace(/<[^>]*>/g,''))}"${o.off?' aria-disabled="true"':''}${o.style?` style="${o.style}"`:''}>${label}</button>`}
const chip=(txt,col,cls)=>`<span class="chip ${cls||''}"${col?` style="--c:${col}"`:''}>${txt}</span>`;
const barH=(v,col,cls)=>`<span class="bar ${cls||''}"><i style="width:${clamp(v,0,1)*100}%;${col?'background:'+col:''}"></i></span>`;
const facChip=f=>chip(esc(f==='you'?t('fac.you'):facName(f)),FAC[f]?FAC[f].col:'#9effb0');
const repTxt=(f,n)=>chip((n>0?'+':'')+nf(n)+' '+esc(facName(f)),n>0?'#9effb0':'#ff7a6a','small');
const crTxt=n=>`<b class="cr">${esc(t('ui.cr_n',{cr:nf(n)}))}</b>`;
const top=()=>UI.stack[UI.stack.length-1];
const menuOpen=()=>UI.stack.length>0;
function focusables(){return[...uiRoot.querySelectorAll('.fo')].filter(e=>e.offsetParent!==null)}
function setFocus(el,quiet){if(UI.foc===el)return;if(UI.foc)UI.foc.classList.remove('foc');UI.foc=el;if(el){el.classList.add('foc');try{el.focus({preventScroll:true})}catch(e){}if(LASTDEV!=='kbm'||!quiet)el.scrollIntoView({block:'nearest',inline:'nearest'});if(!quiet)SFX.tick&&SFX.tick()}}
function navDir(dx,dy){const els=focusables();if(!els.length)return;const cur=UI.foc&&els.includes(UI.foc)?UI.foc:null;if(!cur){setFocus(els[0]);return}
  const a=cur.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2;let best=null,bs=1e9;
  for(const e of els){if(e===cur)continue;const b=e.getBoundingClientRect(),vx=b.left+b.width/2-ax,vy=b.top+b.height/2-ay,along=vx*dx+vy*dy;if(along<=6)continue;
    const perp=Math.abs(vx*dy-vy*dx),gap=dx?Math.max(0,Math.max(a.top,b.top)-Math.min(a.bottom,b.bottom)):Math.max(0,Math.max(a.left,b.left)-Math.min(a.right,b.right));
    const s=along+perp*(gap>0?3:.6);if(s<bs){bs=s;best=e}}
  if(best)setFocus(best)}
function press(el){if(!el)return;if(el.getAttribute('aria-disabled')==='true'){SFX.click&&SFX.click();const why=el.dataset.why;if(why)toast(why,'bad');return}
  const i=+el.dataset.a;const fn=UI.acts[i];SFX.ok&&SFX.ok(.4);if(fn)fn(el)}
uiRoot.addEventListener('click',e=>{const el=e.target.closest('.fo');if(el){setFocus(el,true);press(el)}});
uiRoot.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const el=e.target.closest('.fo');if(el){setDev('kbm');setFocus(el,true)}});
uiRoot.addEventListener('contextmenu',e=>e.preventDefault());
// swipe: a horizontal flick closes a card, a sideways flick on the hub changes tabs, a downward flick on a top bar closes the menu
function swipe(el,fn,axis){let sx=0,sy=0,id=null,dx=0,dy=0;el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;id=e.pointerId;sx=e.clientX;sy=e.clientY;dx=dy=0});
  el.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;dx=e.clientX-sx;dy=e.clientY-sy;if(axis!=='y'&&Math.abs(dx)>Math.abs(dy)&&el.dataset.drag)el.style.transform=`translateX(${dx}px)`;});
  const end=e=>{if(e.pointerId!==id)return;id=null;el.style.transform='';if(axis==='y'){if(dy>70&&Math.abs(dy)>Math.abs(dx)*1.3)fn('down')}else if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.3)fn(dx>0?'right':'left')};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',e=>{id=null;el.style.transform=''})}
// ---------------------------------------------------------------- the screen stack
function openScreen(id,o){if(UI.stack.length&&top().id===id)return;UI.stack.push(Object.assign({id},o||{}));if(state==='play'&&!top().live){state='menu';if(document.exitPointerLock&&document.pointerLockElement)document.exitPointerLock()}renderUI(true)}
function closeScreen(){const s=UI.stack.pop();if(s&&s.onClose)s.onClose();if(!UI.stack.length){if(state==='menu')state='play';uiRoot.classList.add('hidden');uiRoot.innerHTML='';UI.foc=null;showTouch()}else renderUI(true)}
function closeAll(){UI.stack=[];if(state==='menu')state='play';uiRoot.classList.add('hidden');uiRoot.innerHTML='';UI.foc=null;showTouch()}
function back(){const s=top();if(!s)return;if(s.id==='title')return;if(s.id==='hub'&&UI.sel.slot){UI.sel.slot=null;renderUI();return}if(s.noBack)return;closeScreen()}
function renderUI(fresh){const s=top();if(!s){uiRoot.classList.add('hidden');return}const prevK=UI.foc&&UI.foc.dataset.k,scr=uiRoot.querySelector('.scroll'),st=scr?scr.scrollTop:0;
  UI.acts=[];uiRoot.classList.remove('hidden');uiRoot.className='ui-'+s.id+(s.live?' live':'');uiRoot.innerHTML=SCR[s.id](s);UI.foc=null;
  const sc=uiRoot.querySelector('.scroll');if(sc&&!fresh)sc.scrollTop=st;
  for(const el of uiRoot.querySelectorAll('[data-swipe]'))swipe(el,d=>{if(d==='down'||d==='right'&&s.id!=='hub')back();else if(s.id==='hub')tabStep(d==='left'?1:-1)},el.dataset.swipe);
  if(s.id==='hub'&&UI.tab==='map')drawHubMap();
  const els=focusables();let f=els.find(e=>e.dataset.k===prevK&&!fresh)||(s.fk&&els.find(e=>e.dataset.k===s.fk))||els.find(e=>e.classList.contains('primary'))||els[0];
  if(f&&(LASTDEV!=='touch'))setFocus(f,true);showTouch()}
function uiRefresh(){if(menuOpen())renderUI()}
function onDevChange(){if(menuOpen())renderUI();updPromptUI(true);for(const c of radioRoot.children)if(c.dataset.k)c.querySelector('.hint')&&(c.querySelector('.hint').innerHTML='');showTouch()}
const hint=(a,txt)=>`<span class="hk">${glyphHTML(a)}<span>${esc(txt)}</span></span>`;
function footer(extra){if(LASTDEV==='touch')return '';return `<div class="foot">${hint('confirm',t('m.select'))}${hint('back',t('m.back'))}${extra||''}</div>`}
const SCR={};
// ---------------------------------------------------------------- title and pilot creation
SCR.title=()=>{const has=!!localStorage.getItem(SAVEKEY);return `<div class="title-wrap"><div class="tpanel">
  <div class="kick">${th('game.kicker')}</div><h1>${th('game.name')}</h1><p class="lede">${th('game.lede')}</p>
  <div class="col">${has?B(th('m.continue'),()=>{if(loadCareer()){if(CAR.retired)openScreen('epilogue');else beginCareer(false)}},{cls:'primary',k:'cont'}):''}${B(th('m.new_career'),()=>{if(has)openScreen('confirm',{q:t('m.overwrite'),yes:()=>{closeScreen();openScreen('create')}});else openScreen('create')},{cls:has?'':'primary',k:'new'})}
  ${B(th('m.settings'),()=>openScreen('settings'),{k:'set'})}</div>
  <p class="small dim">${th('m.title_hint')}</p><p class="small dim" id="vl-ver">${th('m.version',{n:VL_BUILD.round,d:VL_BUILD.date})}</p></div></div>`};
const CR={att:'steady',name:0,pron:'they'};
SCR.create=()=>{const atts=['bitter','steady','sunny'];const nm=PILOT_NAMES[CR.name%PILOT_NAMES.length];
  return `<div class="sheet" data-swipe="y"><div class="bar-top"><h2>${th('m.create_title')}</h2>${LASTDEV==='touch'?B('✕',back,{cls:'x',k:'x'}):''}</div><div class="scroll">
  <p class="dim">${th('m.create_lede')}</p>
  <div class="grid3">${atts.map(a=>`<div class="pcard${CR.att===a?' sel':''}">${B(`<b class="big">${th('att.'+a)}</b><span>${th('attd.'+a)}</span><span class="good">${th('attb.'+a)}</span>`,()=>{CR.att=a;renderUI()},{cls:'card-btn',k:'att'+a})}</div>`).join('')}</div>
  <div class="rowline"><span class="lab">${th('m.callsign')}</span>${B('‹',()=>{CR.name=(CR.name+PILOT_NAMES.length-1)%PILOT_NAMES.length;renderUI()},{cls:'sq',k:'nl'})}<b class="val">${esc(tn(nm))}</b>${B('›',()=>{CR.name=(CR.name+1)%PILOT_NAMES.length;renderUI()},{cls:'sq',k:'nr'})}</div>
  <div class="rowline"><span class="lab">${th('m.pronouns')}</span>${['they','she','he'].map(p=>B(th('pron.'+p),()=>{CR.pron=p;renderUI()},{cls:CR.pron===p?'on':'',k:'p'+p})).join('')}</div>
  <div class="col">${B(th('m.begin'),()=>{newCareer({name:tn(nm),pron:CR.pron,att:CR.att});beginCareer(true)},{cls:'primary',k:'begin'})}</div></div>${footer()}</div>`};
// ---------------------------------------------------------------- confirm and pause
SCR.confirm=s=>`<div class="card-c" data-swipe="x" data-drag="1"><p class="q">${esc(s.q)}</p><div class="row c">${B(th('m.yes'),s.yes,{cls:'primary',k:'yes'})}${B(th('m.no'),back,{k:'no'})}</div>${footer()}</div>`;
SCR.pause=()=>`<div class="card-c" data-swipe="x" data-drag="1"><h2>${th('m.paused')}</h2><div class="col">${B(th('m.resume'),back,{cls:'primary',k:'res'})}
  ${B(th('m.hub'),()=>{UI.stack=[];openHub()},{k:'hub'})}${B(th('m.settings'),()=>openScreen('settings'),{k:'set'})}
  ${HL&&HL.alive&&!HL.onGround?'':B(th('m.recover'),()=>{closeAll();respawn(recoverCost())},{k:'rec'})}
  ${B(th('m.quit'),()=>{saveCareer();closeAll();toTitle()},{k:'quit'})}</div><p class="small dim">${th('m.saved_note')}</p><p class="small dim">${th('m.version',{n:VL_BUILD.round,d:VL_BUILD.date})}</p>${footer()}</div>`;
SCR.crash=()=>{const g=activeVeh(),c=recoverCost();return `<div class="card-c low"><h2>${th('m.crash_title',{veh:vehName(HL.v)})}</h2><p>${esc(t(HL.why||'why.damage'))}</p>
  <p class="small">${th('m.crash_cost',{cr:nf(c)})}</p><div class="row c">${B(th('m.fly_again'),()=>{closeAll();respawn(c)},{cls:'primary',k:'again'})}${B(th('m.hub'),()=>{closeAll();respawn(c);openHub('garage')},{k:'hub'})}</div>${footer()}</div>`};
// ---------------------------------------------------------------- settings: big rows, each value changes with a press, or with left and right
function setRow(lab,val,dec,inc,k){return `<div class="rowline set"><span class="lab">${lab}</span>${B('‹',dec,{cls:'sq',k:k+'-'})}<b class="val">${val}</b>${B('›',inc,{cls:'sq',k:k+'+'})}</div>`}
const onoff=v=>th(v?'m.on':'m.off');
function tog(k){return[()=>{SET[k]=!SET[k];saveSet();applySet();renderUI()},()=>{SET[k]=!SET[k];saveSet();applySet();renderUI()}]}
function stepSet(k,d,lo,hi,st){return()=>{SET[k]=clamp(Math.round((SET[k]+d*st)*100)/100,lo,hi);saveSet();applySet();renderUI()}}
function applySet(){setMute(SET.muted);if(typeof refreshTouch==='function')refreshTouch()}
SCR.settings=()=>{const cams=['m.cam_chase','m.cam_far','m.cam_cockpit'];const langs=availLangs();
  const r=[setRow(th('m.s_glyphs'),th(SET.glyphs==='xbox'?'m.glyph_xbox':'m.glyph_ps'),()=>{SET.glyphs=SET.glyphs==='xbox'?'ps':'xbox';saveSet();renderUI()},()=>{SET.glyphs=SET.glyphs==='xbox'?'ps':'xbox';saveSet();renderUI()},'gl'),
    setRow(th('m.s_layout'),th(SET.layout==='classic'?'m.layout_classic':'m.layout_std'),()=>{SET.layout=SET.layout==='classic'?'std':'classic';saveSet();renderUI()},()=>{SET.layout=SET.layout==='classic'?'std':'classic';saveSet();renderUI()},'lay'),
    setRow(th('m.s_assist'),onoff(SET.assist),...tog('assist'),'as'),setRow(th('m.s_invert'),onoff(SET.invert),...tog('invert'),'inv'),
    setRow(th('m.s_sens'),esc(nf1(SET.sens)),stepSet('sens',-1,.4,2.5,.1),stepSet('sens',1,.4,2.5,.1),'sens'),
    setRow(th('m.s_cam'),th(cams[SET.cam]),()=>{SET.cam=(SET.cam+2)%3;saveSet();renderUI()},()=>{SET.cam=(SET.cam+1)%3;saveSet();renderUI()},'cam'),
    setRow(th('m.s_haptics'),onoff(SET.haptics),...tog('haptics'),'hap'),
    setRow(th('m.s_volume'),esc(nf(SET.vol*100)+'%'),stepSet('vol',-1,0,1,.1),stepSet('vol',1,0,1,.1),'vol'),setRow(th('m.s_mute'),onoff(SET.muted),...tog('muted'),'mute'),
    `<h3>${th('m.s_touch')}</h3><p class="small dim">${th('m.s_touch_note')}</p>`,
    setRow(th('m.s_autofire'),onoff(SET.autoFire),...tog('autoFire'),'af'),setRow(th('m.s_autoflare'),onoff(SET.autoFlare),...tog('autoFlare'),'afl'),setRow(th('m.s_autoyaw'),onoff(SET.autoYaw),...tog('autoYaw'),'ay')];
  if(langs.length>1){const i=Math.max(0,langs.indexOf(LANG));const step=d=>()=>{const l=langs[(i+d+langs.length)%langs.length];SET.lang=l;saveSet();setLang(l);renderUI()};r.splice(1,0,setRow(th('m.s_lang'),esc(langLabel(langs[i])),step(-1),step(1),'lang'))}
  r.push(`<h3>${th('m.s_features')}</h3><p class="small dim">${th('m.s_features_note')}</p>`);
  return `<div class="sheet" data-swipe="y"><div class="bar-top"><h2>${th('m.settings')}</h2>${B('✕',back,{cls:'x',k:'x'})}</div><div class="scroll narrow">${r.join('')}</div>${footer()}</div>`};
function availLangs(){const src=GL.source||'en';return[src,...Object.keys(TRS).filter(k=>k!==src)]}
function langLabel(l){try{return new Intl.DisplayNames([l],{type:'language'}).of(l)}catch(e){return l}}
// ---------------------------------------------------------------- the hub: everything about the career, in tabs
function hubTabs(){const tabs=[];if((CAR.dec||[]).length)tabs.push('inbox');tabs.push('jobs','map','base','crew','garage','gear','pilot','factions','log');if(G.market)tabs.splice(1,0,'market');return tabs}
function openHub(tab){if(!CAR)return;if(tab)UI.tab=tab;else if((CAR.dec||[]).length)UI.tab='inbox';if(!hubTabs().includes(UI.tab))UI.tab='jobs';UI.sel={};openScreen('hub',{onClose:()=>{G.market=null}})}
function tabStep(d){const ts=hubTabs();const i=ts.indexOf(UI.tab);UI.tab=ts[(i+d+ts.length)%ts.length];UI.sel={};const s=top();if(s)s.fk=null;renderUI(true)}
SCR.hub=()=>{const ts=hubTabs();if(!ts.includes(UI.tab))UI.tab=ts[0];const P=CAR.pilot;
  const tb=ts.map(x=>B(th('tab.'+x)+(x==='inbox'?` <b class="badge">${CAR.dec.length}</b>`:''),()=>{UI.tab=x;UI.sel={};renderUI(true)},{cls:'tab'+(x===UI.tab?' on':''),k:'tab'+x})).join('');
  const body=(TAB[UI.tab]||TAB.jobs)();
  return `<div class="sheet hub"><div class="bar-top" data-swipe="y"><div class="who"><b>${esc(P.name)}</b><span>${th('m.lv',{lv:P.lvl})}</span>${crTxt(CAR.cr)}<span class="dim">${th('m.day',{day:CAR.day})}</span></div>${B('✕',back,{cls:'x',k:'x'})}</div>
  <div class="tabs">${LASTDEV==='pad'||LASTDEV==='kbm'?`<span class="tabk">${glyphHTML('tabl')}</span>`:''}${tb}${LASTDEV==='pad'||LASTDEV==='kbm'?`<span class="tabk">${glyphHTML('tabr')}</span>`:''}</div>
  <div class="scroll" data-swipe="x">${body}</div>${footer(hint('tabl',t('m.tabs')))}</div>`};
const TAB={};
const where=()=>HL&&HL.alive&&HL.onGround&&dist2(SITE.base,HL)<340?'base':'away';
// inbox: decisions the basin left for you
TAB.inbox=()=>`<h3>${th('m.inbox_title')}</h3>`+(CAR.dec||[]).map(d=>`<div class="item ev"><b class="big">${th('ev.'+d.k+'.title',d.v)}</b><p>${th('ev.'+d.k+'.text',d.v)}</p>
  <div class="row">${d.opts.map((o,i)=>B(th('ev.'+d.k+'.'+o,d.v),()=>{decide(d.id,i);renderUI()},{cls:i===0?'primary':'',k:'d'+d.id+o})).join('')}</div></div>`).join('');
// jobs
function offerCard(o,cur){const fac=o.client;const tags=[chip(th('jobt.'+o.type),'#cfe')];if(o.war)tags.push(chip(th('m.tag_war'),'#ff8a5a'));if(o.urgent)tags.push(chip(th('m.tag_urgent'),'#ff6a5a'));if(o.risky||o.hot)tags.push(chip(th('m.tag_hot'),'#ffb347'));if(o.smug)tags.push(chip(th('m.tag_illegal'),'#c98bff'));
  const reps=Object.entries(o.rep).map(([f,n])=>repTxt(f,n)).join(' ');
  return `<div class="item job${cur?' cur':''}" style="--c:${FAC[fac].col}"><div class="tags">${facChip(fac)}${tags.join('')}</div><b class="big">${esc(offerTitle(o))}</b>${arcHTML(o)}<p>${esc(offerBrief(o))}</p>
  <div class="tags">${crTxt(o.reward)}${reps}${o.loot?chip(th('m.tag_loot'),'#c77dff'):''}</div>
  <div class="row">${cur?B(th('m.cancel_job'),()=>openScreen('confirm',{q:t('m.cancel_q'),yes:()=>{abandon();closeScreen();renderUI()}}),{k:'cancel'})
    :B(th('m.take_job'),()=>{if(accept(o.id)){closeAll()}},{cls:'primary',off:!!G.mission,k:'take'+o.id})+B(th('team.send_btn'),()=>{UI.sel.team=[];openScreen('team',{o:o.id})},{k:'team'+o.id,off:!teamFree().length})+hagBtn(o)}</div></div>`}
TAB.jobs=()=>{let h='';if(G.mission)h+=`<h3>${th('m.current_job')}</h3>`+offerCard(G.mission,true);h+=aboardHTML()+teamsHTML()+rumHTML()+btyHTML()+hostHTML();
  h+=`<h3>${th('m.board',{count:G.offers.length})}</h3><p class="small dim">${th('m.board_note')}</p><div class="grid2">${G.offers.map(o=>offerCard(o)).join('')||`<p class="dim">${th('m.board_empty')}</p>`}</div>`;return h};
// the map
TAB.map=()=>`<div class="mapwrap"><canvas id="hmap"></canvas><div class="legend">${FACS.map(f=>facChip(f)).join('')}${facChip('you')}<span class="small dim">${th('m.map_note')}</span></div></div>`;
function drawHubMap(){const c=$('hmap');if(!c)return;const r=c.getBoundingClientRect(),S=Math.max(100,Math.min(r.width,r.height||r.width)),d=Math.min(2,devicePixelRatio||1);c.width=S*d;c.height=S*d;c.style.height=S+'px';
  const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);if(MAPIMG)x.drawImage(MAPIMG,0,0,S,S);const P=(a,b)=>mapXY(a,b,S),fs=Math.max(11,S/52);
  x.font=`700 ${fs}px system-ui,sans-serif`;x.textAlign='left';
  for(const s of SITES){const[u,v]=P(s.x,s.z),col=s.type==='base'?'#9effb0':FAC[s.own]?FAC[s.own].col:'#9effb0';x.fillStyle=col;x.strokeStyle='rgba(0,0,0,.7)';x.lineWidth=3;
    if(s.type==='camp'){x.beginPath();x.moveTo(u,v-7);x.lineTo(u+7,v+6);x.lineTo(u-7,v+6);x.closePath();x.stroke();x.fill()}else{x.strokeRect(u-6,v-6,12,12);x.fillRect(u-6,v-6,12,12)}
    x.strokeText(s.name,u+10,v+4);x.fillStyle='#fff';x.fillText(s.name,u+10,v+4)}
  G.offers.forEach((o,i)=>{const p=o.dest;if(!p)return;const[u,v]=P(p.x,p.z);x.strokeStyle='#dfe';x.lineWidth=2;x.beginPath();x.arc(u,v,9,0,TAU);x.stroke();x.fillStyle='#fff';x.fillText(String(i+1),u-4,v-12)});
  const o=objective();if(o){const[u,v]=P(o.x,o.z);x.strokeStyle='#ffd35a';x.lineWidth=3;x.beginPath();x.arc(u,v,11,0,TAU);x.stroke()}
  if(HL){const[u,v]=P(HL.x,HL.z),a=vehHeading(HL);x.save();x.translate(u,v);x.rotate(a);x.fillStyle='#fff';x.beginPath();x.moveTo(0,-10);x.lineTo(7,8);x.lineTo(-7,8);x.closePath();x.fill();x.restore()}}
// the base
TAB.base=()=>{const b=CAR.build;let h=`<h3>${th('m.base_title')}</h3><div class="tags">${chip(th('m.crew_cap',{n:CAR.crew.length,cap:crewCap()}))}${chip(th('m.board_size',{count:boardSize()}))}${chip(th('m.wages',{cr:nf(CAR.crew.reduce((a,m)=>a+m.wage,0))}))}${chip(th('m.income',{cr:nf(ownSites('you').reduce((a,s)=>a+(s.type==='camp'?450:700),0))}))}</div>`;
  if(storeN()||holdN()||CAR.refs){const S=CAR.store||{},here=landedAtBase();h+=`<div class="item"><div class="tags"><b class="big">${th('m.storeroom')}</b>${chip(th('m.store_n',{count:storeN()}))}${CAR.refs?chip(th('m.refugees',{count:CAR.refs}),'#6fffd2'):''}${chip(th('m.hold',{n:holdN(),cap:holdCap()}))}</div>
    <p class="small">${Object.entries(S).map(([g,n])=>esc(goodName(g))+' '+n).join(' · ')||th('m.store_empty')}</p>${here?`<div class="row">${B(th('m.store_load'),()=>{storeLoad();renderUI()},{off:!storeN()||holdN()>=holdCap(),k:'stl'})}${B(th('m.store_unload'),()=>{storeUnload();renderUI()},{off:!holdN(),k:'stu'})}</div>`:`<p class="small dim">${th('m.store_land')}</p>`}</div>`}
  h+=prisHTML();
  if(b)h+=`<div class="item cur"><b>${th('m.building',{b:bldName(b.id),lv:bldLv(b.id)+1})}</b>${barH(b.t/b.T,'#ffb347')}<span class="small dim">${th('m.build_left',{s:nf(Math.ceil((b.T-b.t)/(1+staffN('engineer')*.35)))})}</span></div>`;
  h+=`<div class="grid2">${BLD_ORDER.map(id=>{const l=bldLv(id),mx=BLD[id].max,why=canBuild(id),c=l<mx?BLD[id].cost[l+1]:0;
    const reason={max:t('m.max'),busy:t('m.busy'),hq:t('m.need_hq'),cr:t('m.need_cr',{cr:nf(c)})}[why]||'';
    return `<div class="item"><div class="tags"><b class="big">${th('bld.'+id)}</b><span class="pips">${'●'.repeat(l)}${'○'.repeat(mx-l)}</span></div><p>${th('bldd.'+id)}</p>
    ${l<mx?`<div class="row">${B(th('m.build_for',{cr:nf(c)}),()=>{startBuild(id);renderUI()},{cls:why?'':'primary',off:!!why,k:'b'+id})}${why?`<span class="small warn">${esc(reason)}</span>`:''}</div>`:`<span class="small good">${th('m.max')}</span>`}</div>`}).join('')}</div>`;return h};
// crew
function mercCard(m,cand){const mood=m.mood,mc=mood<30?'#ff6a5a':mood<55?'#ffd35a':'#9effb0',open=UI.open['m'+m.id];
  const friends=cand?'':CAR.crew.filter(o=>o!==m&&Math.abs(m.rel[o.id]||0)>=30).map(o=>chip(esc(t((m.rel[o.id]>0?'m.friend':'m.rival'),{name:mercName(o)})),(m.rel[o.id]>0?'#9effb0':'#ff7a6a'),'small')).join('');
  let h=`<div class="item merc${m.st==='hurt'?' hurt':''}"><div class="tags"><b class="big">${esc(mercName(m))}</b>${chip(th('role.'+m.role))}${chip(th('m.lv',{lv:m.lvl}))}${chip(th('trait.'+m.trait),'#c9d')}${chip(th('quirk.'+ensureLife(m).quirk),'#8cf')}</div>
  <p class="small dim">${th('traitd.'+m.trait)} ${th('quirkd.'+m.quirk)} ${th('roled.'+m.role)}</p>`;
  if(cand)return h+`<div class="tags">${chip(th('m.fee',{cr:nf(m.fee)}))}${chip(th('m.wage',{cr:nf(m.wage)}))}${chip(th('m.age',{n:m.age}))}</div><div class="row">${B(th('m.hire'),()=>{const r=hire(m.id);if(r==='full')toast(t('ui.crew_full'),'bad');else if(r==='cr')toast(t('ui.need_cr',{cr:nf(m.fee)}),'bad');else if(r==='nm')toast(t('ui.nm_refuse',{name:mercName(m),title:t('nmt.'+CAR.nm.title)}),'bad');renderUI()},{cls:'primary',k:'h'+m.id})}</div></div>`;
  h+=`<div class="stat"><span>${th('m.mood')}</span>${barH(mood/100,mc)}</div><div class="stat"><span>${th('m.health')}</span>${barH(m.hp/100,m.hp<40?'#ff6a5a':'#9effb0')}</div><div class="stat"><span>${th('m.fatigue')}</span>${barH(m.fat/100,m.fat>=85?'#ff6a5a':m.fat>60?'#ffd35a':'#8cf')}</div>${goalHTML(m)}
  <div class="tags">${chip(th('st_m.'+m.st))}${chip(th('m.wage',{cr:nf(m.wage)}))}${chip(th('m.kills_jobs',{k:m.kills,j:m.jobs}))}${tooTired(m)?chip(th('m.exhausted'),'#ff6a5a'):''}${isLoyal(m)?chip(th('m.loyal'),'#9effb0'):''}${m.away?chip(th('m.away'),'#ffd35a'):''}${m.partner&&crewById(m.partner)?chip(th('m.partner',{name:mercName(crewById(m.partner))}),'#ff9ad5'):''}${m.scars.map(s=>chip(th('scar.'+s),'#ffb347','small')).join('')}${friends}</div>
  <div class="row">${['squad','base','idle'].map(a=>B(th('assign.'+a),()=>{m.assign=a;saveCareer();renderUI()},{cls:m.assign===a?'on':'',k:'as'+m.id+a})).join('')}${m.assign==='base'?B(th('m.post',{post:t('post.'+postOf(m))}),()=>{cyclePost(m);renderUI()},{k:'po'+m.id}):''}
  ${B(th(open?'m.less':'m.more'),()=>{UI.open['m'+m.id]=!open;renderUI()},{k:'mo'+m.id})}</div>`;
  if(open)h+=`<div class="hist">${m.hist.filter(x=>x&&typeof x==="object"&&x.k).slice(-8).reverse().map(x=>`<p class="small"><span class="dim">${th('m.day',{day:x.d})}</span> ${th(x.k,x.v||{})}</p>`).join('')}</div><div class="row">${B(th('m.dismiss'),()=>openScreen('confirm',{q:t('m.dismiss_q',{name:mercName(m)}),yes:()=>{dismiss(m.id);closeScreen()}}),{k:'dm'+m.id})}</div>`;
  return h+'</div>'}
TAB.crew=()=>{const sq=squad().length;let h=`<h3>${th('m.your_crew',{n:CAR.crew.length,cap:crewCap()})}</h3><p class="small dim">${th('m.crew_note',{n:sq})}</p><div class="grid2">${CAR.crew.map(m=>mercCard(m)).join('')||`<p class="dim">${th('m.no_crew')}</p>`}</div>`;
  h+=`<h3>${th('m.recruits')}</h3><p class="small dim">${th('m.recruits_note')}</p><div class="grid2">${CAR.cands.map(m=>mercCard(m,true)).join('')}</div>`;
  if((CAR.dead||[]).length)h+=`<h3>${th('m.fallen')}</h3><p class="small dim">${CAR.dead.slice(-12).map(d=>esc(tn(d.n1)+' '+tn(d.n2))).join(' · ')}</p>`;return h};
// garage: switch vehicles at the base, buy new ones, pay to fix wrecks
const repairCost=g=>g.hull<=0?Math.round(Math.max(800,VEH[g.v].price*.25)/50)*50:Math.round((vstats(g).hull-g.hull)*12/10)*10;
const recoverCost=()=>{const g=activeVeh();return g?repairCost(Object.assign({},g,{hull:0})):800};
TAB.garage=()=>{const atBase=!HL||!HL.alive||where()==='base';let h=`<h3>${th('m.garage_title')}</h3>${atBase?'':`<p class="warn small">${th('m.garage_away')}</p>`}<div class="grid2">`;
  for(const g of CAR.gar){const S=vstats(g),act=g.u===CAR.act,wreck=g.hull<=0,rc=repairCost(g);
    h+=`<div class="item${act?' cur':''}"><div class="tags"><b class="big">${esc(vehLabel(g))}</b>${chip(th('kind.'+VEH[g.v].kind))}${paintChip(g)}${act?chip(th('m.active'),'#ffd35a'):''}${wreck?chip(th('m.wrecked'),'#ff6a5a'):''}</div>
    <p class="small">${th('vehd.'+g.v)}</p><div class="stat"><span>${th('m.hull')}</span>${barH(g.hull/S.hull,wreck?'#ff6a5a':'#9effb0')}</div>
    <div class="tags">${chip(th('m.seats',{n:S.seats}))}${S.crates?chip(th('m.crates',{n:S.crates})):''}${S.gun?chip(esc(t('ib.'+S.gun.b))):''}${S.pod?chip(esc(t('ib.'+S.pod.b))):''}</div>
    <div class="row">${act&&!wreck?'':B(th('m.fly_this'),()=>{if(wreck){toast(t('m.fix_first'),'bad');return}CAR.act=g.u;saveCareer();closeAll();switchVehicle()},{cls:'primary',off:!atBase||wreck||!!g.lease||!!g.held,k:'fly'+g.u})}
    ${g.hull<S.hull?B(th('m.repair_for',{cr:nf(rc)}),()=>{money(-rc);g.hull=S.hull;if(HL&&HL.g===g)HL.hull=S.hull;saveCareer();renderUI()},{off:!atBase||!canPay(rc)||!!g.lease||!!g.held,k:'rep'+g.u}):''}${paintBtns(g,atBase)}</div></div>`}
  h+=`</div><h3>${th('m.dealer')}</h3><p class="small dim">${th('m.dealer_note')}</p><div class="grid2">`;
  for(const v of VEH_ORDER){const d=VEH[v];if(!d.price)continue;const req=d.req,ok=!req||bldLv(req[0])>=req[1];
    h+=`<div class="item"><div class="tags"><b class="big">${esc(vehName(v))}</b>${chip(th('kind.'+d.kind))}</div><p class="small">${th('vehd.'+v)}</p>
    <div class="tags">${crTxt(d.price)}${req?chip(th('m.needs',{b:bldName(req[0]),lv:req[1]}),ok?'#9effb0':'#ff7a6a'):''}</div>
    <div class="row">${B(th('m.buy'),()=>{money(-d.price);addVehicle(v);logE('log.bought_veh',{veh:vehName(v)});saveCareer();renderUI()},{cls:'primary',off:!ok||!canPay(d.price),k:'buy'+v})}</div></div>`}
  return h+'</div>'};
// gear: what is fitted to the active vehicle, and what sits in the stores
const slotOK=(it,g)=>{const b=IB[it.b];return VEH[g.v].slots.includes(b.slot)&&b.k.split(' ').includes(VEH[g.v].kind)&&(!b.v||b.v===g.v)};
function statLines(it){const S=itemStats(it),out=[];const p=(k,v)=>out.push(t('stat.'+k,{v}));
  if(S.dmg)p('dmg',nf(S.dmg));if(S.rof)p('rof',nf1(S.rof));if(S.ammo)p('ammo',nf(S.ammo));if(S.splash)p('splash',nf(S.splash));if(S.hull)p('hull',nf(S.hull));if(S.dr)p('dr',nf(S.dr*100));
  if(S.power)p('power',nf(S.power*100));if(S.fuel)p('fuel',nf(S.fuel*100));if(S.thirst)p('thirst',nf(S.thirst*100));if(S.speed)p('speed',nf(S.speed*100));if(S.flares)p('flares',nf(S.flares));if(S.radar)p('radar',nf(S.radar));if(S.lock)p('lock',nf(S.lock*100));
  if(S.aim)p('aim','');if(S.stab)p('stab','');if(S.guided)p('guided','');if(S.smoke)p('smoke','');if(S.nv)p('nv','');if(S.howl)p('howl','');if(S.jam)p('jam','');if(S.fan)p('fan',nf(S.fan));if(S.heat)p('heat','');if(S.bomb)p('bomb','');if(S.pay)p('pay',nf(S.pay*100));if(S.loot)p('loot',nf(S.loot*100));if(S.sys)p('sys',nf(S.sys*100));if(S.rep)p('rep',nf(S.rep*100));
  for(const[a,v]of it.a){const abs=Math.abs(AFX[a].r[1])>=2||a==='regen';out.push(t('afx.'+a,{v:abs?nf1(v):nf(v*100)}))}
  if(it.lg)out.push(t('legfx.'+LEG[it.lg].fx));return out}
function itemCard(it,btns){return `<div class="item gear" style="--c:${RARITY[it.r].col}"><div class="tags"><b class="big rc">${esc(itemName(it))}</b></div>
  <div class="tags">${chip(th('rar.'+it.r),RARITY[it.r].col)}${chip(th('slot.'+IB[it.b].slot))}${chip(th('m.ilv',{lv:it.l}))}</div><ul>${statLines(it).map(s=>`<li>${esc(s)}</li>`).join('')}</ul>${btns?`<div class="row">${btns}</div>`:''}</div>`}
const canRefit=()=>!HL||!HL.alive||HL.onGround||state==='title';
TAB.gear=()=>{const g=activeVeh(),d=VEH[g.v],S=vstats(g),sel=UI.sel.slot;
  let h=`<h3>${th('m.gear_title',{veh:vehName(g.v)})}</h3><div class="tags">${chip(th('m.hull_n',{n:S.hull}))}${chip(th('m.dmg_n',{n:nf(S.dmg*100)}))}${chip(th('m.flares_n',{n:S.flares}))}${S.dr?chip(th('m.armor_n',{n:nf(S.dr*100)})):''}</div>
  ${canRefit()?'':`<p class="warn small">${th('m.land_refit')}</p>`}${canRework()?`<div class="row"><span class="small">${th('m.workshop_open',{n:partsN()})}</span>${B(th(UI.ws?'m.ws_close':'m.ws_open'),()=>{UI.ws=!UI.ws;renderUI()},{cls:UI.ws?'on':'',k:'wsx'})}</div>`:bldLv('shop')?`<p class="small dim">${th('m.workshop_land')}</p>`:''}<div class="grid3">`;
  for(const slot of d.slots){const it=CAR.items[g.eq[slot]];h+=`<div class="slot${sel===slot?' sel':''}">${B(`<span class="dim small">${th('slot.'+slot)}</span><b style="color:${it?RARITY[it.r].col:'#889'}">${esc(it?itemName(it):t('m.empty'))}</b>`,()=>{UI.sel.slot=sel===slot?null:slot;renderUI()},{cls:'card-btn',k:'sl'+slot})}</div>`}
  h+='</div>';
  if(sel){const cur=CAR.items[g.eq[sel]];const opts=invItems().filter(it=>IB[it.b].slot===sel&&slotOK(it,g)).sort((a,b)=>b.r-a.r||b.l-a.l);
    h+=`<h3>${th('m.choose_for',{slot:t('slot.'+sel)})}</h3>`;if(cur)h+=itemCard(cur,B(th('m.unequip'),()=>{delete g.eq[sel];refreshStats();saveCareer();renderUI()},{off:!canRefit(),k:'uneq'}));
    if(cur&&canRework())h+=`<div class="row">${reworkBtns(cur,1)}</div>`;h+=`<div class="grid2">${opts.map(it=>itemCard(it,B(th('m.equip'),()=>{g.eq[sel]=it.u;refreshStats();saveCareer();UI.sel.slot=null;renderUI()},{cls:'primary',off:!canRefit(),k:'eq'+it.u}))).join('')||`<p class="dim">${th('m.none_fit')}</p>`}</div>`;return h}
  const inv=invItems().sort((a,b)=>b.r-a.r||b.l-a.l);const sellK=sellRate();
  h+=`<h3>${th('m.stores',{n:inv.length,cap:60})}</h3>${sellK?'':`<p class="small dim">${th('m.sell_where')}</p>`}<div class="grid2">${inv.map(it=>itemCard(it,(sellK&&!UI.ws?B(th('m.sell_for',{cr:nf(itemValue(it)*sellK)}),()=>{money(Math.round(itemValue(it)*sellK));delete CAR.items[it.u];saveCareer();renderUI()},{k:'sell'+it.u}):'')+reworkBtns(it))).join('')||`<p class="dim">${th('m.stores_empty')}</p>`}</div>`;return h};
function sellRate(){if(G.market)return .4+bldLv('shop')*.05;if(HL&&HL.alive&&HL.onGround&&dist2(SITE.base,HL)<340&&bldLv('shop'))return .35+bldLv('shop')*.05;return 0}
// a market at a town, or the quartermaster at the base
function openTrader(s){if(!CAR)return;if(wevClosed(s)){toast(t('ui.flooded',{place:siteName(s.id)}),'bad');return}CAR.mk=CAR.mk||{};let m=CAR.mk[s.id];if(!m||m.day!==CAR.day){const n=4+(s.own==='you'?2:0);m={day:CAR.day,items:[]};for(let i=0;i<n;i++)m.items.push(rollItem(CAR.pilot.lvl+(Math.random()*3|0),{boost:s.own==='salt'?.6:.2}));CAR.mk[s.id]=m}
  notePrices(s);if(!CAR.seen.mk){CAR.seen.mk=1;radio('ops','ops.first_market')}G.market={site:s.id};openHub('market')}
function buyRate(){const s=G.market&&SITE[G.market.site];if(!s)return 1.4;const st=s.own==='you'?'allied':standing(s.own);return{hostile:2,wary:1.7,neutral:1.45,friendly:1.25,allied:1.1}[st]||1.4}
TAB.market=()=>{if(!G.market)return '';const s=SITE[G.market.site],m=CAR.mk[s.id],k=buyRate();
  return `<h3>${th('m.market_title',{place:siteName(s.id)})}</h3><div class="tags">${facChip(s.own)}${chip(th('m.prices',{n:nf(k*100)}))}</div>${goodsHTML(s)}<h3>${th('m.gear_here')}</h3><div class="grid2">${m.items.map(it=>{const p=Math.round(itemValue(it)*k/10)*10;
    return itemCard(it,B(th('m.buy_for',{cr:nf(p)}),()=>{if(invItems().length>=60){toast(t('ui.stores_full'),'bad');return}money(-p);gainItem(it);m.items=m.items.filter(x=>x!==it);saveCareer();renderUI()},{cls:'primary',off:!canPay(p),k:'mb'+it.u}))}).join('')||`<p class="dim">${th('m.sold_out')}</p>`}</div>
  <p class="small dim">${th('m.market_sell')}</p>`};
// goods: a card for each thing this town trades, and the job cargo you could sell out from under your client
function goodsHTML(s){const q=stock(s),H=holdOf(),cap=holdCap(),n=holdN(),m=G.mission;let h='';
  if(m&&(m.type==='supply'||m.type==='smuggle')&&m.stage==='carry'&&HL.crates>0&&dist2(m.dest,s)>200){const v=sellOutValue(m,s);
    h+=`<div class="item ev"><div class="tags"><b class="big">${th('m.sellout_title')}</b>${facChip(m.client)}</div><p>${th(v.enemy?'m.sellout_enemy':'m.sellout_text',{fac:facName(m.client),count:v.units,good:goodName(v.g),cr:nf(v.cr)})}</p>
    <div class="row">${B(th('m.sellout_btn',{cr:nf(v.cr)}),()=>{sellOut(s);renderUI()},{cls:'danger',k:'sellout'})}</div></div>`}
  h+=`<h3>${th('m.goods')}</h3><div class="tags">${chip(th('m.hold',{n,cap}))}${storeN()?chip(th('m.store_n',{count:storeN()})):''}${contraband()?chip(th('m.carrying_ill'),'#ff7a6a'):''}</div>`;
  if(!cap)h+=`<p class="dim">${th('m.no_hold')}</p>`;
  h+='<div class="grid2">';
  for(const g of GOOD_ORDER){if(!tradeOK(s,g))continue;const b=buyPrice(s,g),se=sellPrice(s,g),have=H[g]||0,need=needOf(s.own,g),best=bestSeen(s,g),full=n>=cap;
    const tags=(need<.9?chip(th('m.they_make'),'#9effb0','small'):need>=1.2?chip(th('m.they_need'),'#ffd35a','small'):'')+(GOODS[g].ill?chip(th('m.contraband'),'#ff7a6a','small'):'')+(warShort(s.own,g)>1?chip(th('m.war_price'),'#ff9a5a','small'):'');
    h+=`<div class="item"><div class="tags"><b class="big">${th('good.'+g)}</b>${tags}</div><p>${th('m.good_prices',{buy:nf(b),sell:nf(se)})}</p>
    <p class="small dim">${th('m.good_have',{have,stock:q[g]||0})}${best?' · '+th('m.best_seen',{place:siteName(best.id),cr:nf(best.p),day:best.day}):''}</p>
    <div class="row">${B(th('m.buy_n',{count:1}),()=>{buyGood(s,g,1);renderUI()},{off:!q[g]||full||!canPay(b),k:'gb1'+g})}${B(th('m.buy_n',{count:5}),()=>{buyGood(s,g,5);renderUI()},{off:!q[g]||full||!canPay(b),k:'gb5'+g})}${B(th('m.sell_all',{count:have}),()=>{sellGood(s,g,have);renderUI()},{cls:have?'primary':'',off:!have,k:'gs'+g})}</div></div>`}
  return h+'</div>'}
// the pilot
TAB.pilot=()=>{const P=CAR.pilot,st=CAR.st;let h=`<h3>${esc(P.name)}</h3><div class="tags">${chip(th('att.'+P.att))}${chip(th('pron.'+P.pron))}${chip(th('m.lv',{lv:P.lvl}))}${P.pts?chip(th('m.points',{count:P.pts}),'#ffd35a'):''}</div>
  <div class="stat"><span>${th('m.xp')}</span>${barH(P.xp/xpNeed(P.lvl),'#ffd35a')}<span class="small">${esc(nf(P.xp)+' / '+nf(xpNeed(P.lvl)))}</span></div>
  <div class="tags">${chip(th('m.st_jobs',{n:nf(st.jobs)}))}${chip(th('m.st_kills',{n:nf(st.kills)}))}${chip(th('m.st_earned',{cr:nf(st.earned)}))}${chip(th('m.st_lost',{n:nf(st.lost)}))}${st.traded?chip(th('m.st_traded',{cr:nf(st.traded)})):''}${st.betray?chip(th('m.st_betray',{n:nf(st.betray)}),'#ff7a6a'):''}${st.leaders?chip(th('m.st_leaders',{count:st.leaders}),'#ff7a6a'):''}${st.hunters?chip(th('m.st_hunters',{count:st.hunters})):''}${st.robbed?chip(th('m.st_robbed',{count:st.robbed}),'#ffb347'):''}${st.rvheli?chip(th('m.st_rvheli',{count:st.rvheli}),'#c98bff'):''}</div>
  ${injHTML()}${nameHTML()}${chronHTML()}<h3>${th('m.perks')}</h3><div class="grid2">`;
  for(const k of PERK_ORDER){const r=P.perks[k]||0;h+=`<div class="item"><div class="tags"><b class="big">${th('perk.'+k)}</b><span class="pips">${'●'.repeat(r)}${'○'.repeat(3-r)}</span></div><p>${th('perkd.'+k,{v:nf(PERKS[k].v*100)})}</p>
    ${r<3?`<div class="row">${B(th('m.learn'),()=>{buyPerk(k);renderUI()},{cls:P.pts?'primary':'',off:!P.pts,k:'pk'+k})}</div>`:''}</div>`}
  return h+'</div>'};
// the factions
TAB.factions=()=>`<h3>${th('m.factions_title')}</h3>${heldTowns().length||CAR.banner?bannerHTML():''}${townsHTML()}${arcListHTML()}${reconHTML()}${wevHTML()}${rivalHTML()}${diploHTML()}<div class="grid2">${FACS.map(f=>{const r=rep(f),s=standing(f),F=CAR.fac[f];
  const likes=FACS.filter(o=>o!==f&&rel(f,o)>=.3).map(o=>facName(o)),hates=FACS.filter(o=>o!==f&&rel(f,o)<=-.5).map(o=>facName(o));
  return `<div class="item" style="--c:${FAC[f].col}"><div class="tags"><b class="big" style="color:${FAC[f].col}">${esc(facName(f))}</b>${chip(th('st.'+s),{hostile:'#ff6a5a',wary:'#ffb347',neutral:'#cdd',friendly:'#9effb0',allied:'#6fffd2'}[s])}</div>
  <p>${th('facd.'+f)}</p><div class="stat"><span>${th('m.standing')}</span>${barH((r+100)/200,FAC[f].col,'mid')}<span class="small">${esc(nf(r))}</span></div>
  <div class="stat"><span>${th('m.strength')}</span>${barH(F.str/100,'#aab')}</div>
  <div class="tags">${chip(th('m.holds',{count:ownSites(f).length}))}${likes.length?chip(esc(t('m.likes',{list:likes.join(', ')})),'#9effb0','small'):''}${hates.length?chip(esc(t('m.hates',{list:hates.join(', ')})),'#ff7a6a','small'):''}</div>${leaderHTML(f)}</div>`}).join('')}</div>
  ${CAR.plan?`<p class="warn">${th('m.war_plan',{att:facName(CAR.plan.att),def:facName(CAR.plan.def),site:siteName(CAR.plan.site)})}</p>`:''}`;
// the log
TAB.log=()=>`<h3>${th('m.log_title')}</h3>${CAR.log.slice(-40).reverse().map(x=>`<p class="logl"><span class="dim">${th('m.day',{day:x.d})}</span> ${th(x.k,x.v)}</p>`).join('')}`;
// ---------------------------------------------------------------- radio cards and toasts: swipe them away, or they fade
function uiRadio(c){const d=document.createElement('div');d.className='rcard';d.dataset.drag='1';const col=c.w==='ops'?'#ffd35a':c.w&&(c.w.startsWith('fac:')||c.w.startsWith('ldr:'))?FAC[c.w.slice(4)].col:c.w==='rv'?'#c98bff':c.w==='pilot'?'#9effb0':'#cde';
  d.innerHTML=`<b style="color:${col}">${esc(c.who)}</b><span>${esc(c.text)}</span>`;radioRoot.appendChild(d);while(radioRoot.children.length>3)radioRoot.firstChild.remove();
  const kill=()=>{d.classList.add('out');setTimeout(()=>d.remove(),260)};swipe(d,kill);setTimeout(kill,(c.dur+1)*1000)}
function uiToast(text,tone){const d=document.createElement('div');d.className='toast '+(tone||'');d.dataset.drag='1';const r=/^r(\d)$/.exec(tone||'');if(r)d.style.setProperty('--c',RARITY[+r[1]].col);
  d.textContent=text;toastRoot.appendChild(d);while(toastRoot.children.length>4)toastRoot.firstChild.remove();const kill=()=>{d.classList.add('out');setTimeout(()=>d.remove(),260)};swipe(d,kill);setTimeout(kill,3600)}
// the prompt under the crosshair: a glyph and what it does. On touch it is a button you can tap
let PRK='';
function currentPrompt(){if(state!=='play'||!HL)return null;const h=HL;if(!h.alive)return null;
  const a=interactAction();if(a)return{a:a.wait?null:'interact',txt:t(a.k,a.v),fn:a.wait?null:a.fn};
  if(G.service)return{txt:t('ui.servicing')};if(G.prompt)return{txt:G.prompt.k?t(G.prompt.k,G.prompt.v):G.prompt.t};return null}
function updPromptUI(force){const p=currentPrompt();const key=p?(p.a||'')+'|'+p.txt+'|'+LASTDEV:'';if(key===PRK&&!force)return;PRK=key;
  if(!p){promptEl.classList.add('hidden');return}promptEl.classList.remove('hidden');promptEl.classList.toggle('tap',!!(p.a&&LASTDEV==='touch'));
  promptEl.innerHTML=(p.a&&LASTDEV!=='touch'?glyphHTML(p.a)+' ':'')+`<span>${esc(p.txt)}</span>`}
promptEl.addEventListener('pointerdown',e=>{if(LASTDEV!=='touch'||!promptEl.classList.contains('tap'))return;e.preventDefault();e.stopPropagation();interact()});
function refreshStats(){if(!HL||!HL.g)return;const S=vstats(HL.g);HL.S=S;HL.hull=Math.min(HL.hull,S.hull);HL.gun=Math.min(HL.gun,S.gun?S.gun.ammo:0);HL.rkt=Math.min(HL.rkt,S.pod?S.pod.ammo:0);HL.flr=Math.min(HL.flr,S.flares)}
