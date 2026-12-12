// ---------------------------------------------------------------- teams in the field: send crew on a job without you, and hear how it went
const TEAM_HARD={supply:0,recon:.02,smuggle:.06,troops:.08,extract:.1,escort:.1,convoy:.14,strike:.2,hunt:.24};
const tTitle=T=>offerTitle(T);
const teamFree=()=>CAR?CAR.crew.filter(m=>m.st==='ok'&&!m.away&&!tooTired(m)&&!(HL&&HL.mercs.includes(m))):[];
function teamChance(o,ids){const ms=ids.map(crewById).filter(Boolean);if(!ms.length)return 0;let c=.3+ms.reduce((a,m)=>a+m.lvl*.05+(['rifle','gunner'].includes(m.role)?.05:0)+(m.mood>70?.02:0)-(m.fat||0)/1000,0);
  c-=TEAM_HARD[o.type]||.1;if(o.hot||o.risky)c-=.1;if(o.war)c-=.08;if(ms.length<2)c-=.1;return clamp(c,.1,.95)}
function sendTeam(oid,ids){const i=G.offers.findIndex(o=>o.id===oid),o=G.offers[i];const ms=ids.map(crewById).filter(m=>m&&teamFree().includes(m));if(!o||!ms.length)return false;
  CAR.teams=CAR.teams||[];const T={id:uid(),type:o.type,client:o.client,v:o.v,reward:o.reward,rep:o.rep,ch:teamChance(o,ms.map(m=>m.id)),crew:ms.map(m=>m.id),t:180+(TEAM_HARD[o.type]||.1)*600};
  for(const m of ms){m.away=T.id;if(HL)HL.mercs=HL.mercs.filter(x=>x!==m)}G.offers.splice(i,1);CAR.teams.push(T);
  radio('m:'+mercName(ms[0]),'team.off',{job:tTitle(T)});logE('log.team_sent',{job:tTitle(T),count:ms.length});saveCareer();return true}
function updTeams(dt){if(!CAR||!CAR.teams||!CAR.teams.length)return;for(const T of CAR.teams.slice()){T.t-=dt;if(T.t>0)continue;CAR.teams=CAR.teams.filter(x=>x!==T);teamBack(T)}}
function teamBack(T){const ms=T.crew.map(crewById).filter(Boolean);for(const m of ms)m.away=0;const medic=ms.some(m=>m.role==='medic'),ok=Math.random()<T.ch;
  for(const m of ms){m.fat=clamp((m.fat||0)+20,0,100);m.jobs+=ok?1:0;mercXP(m,ok?50:20)}
  const hurt=[],dead=[];for(const m of ms){const r=Math.random();const dk=(ok?.02:.08)*(medic?.5:1),hk=(ok?.15:.4)*(medic?.5:1);
    if(r<dk){dead.push(m)}else if(r<dk+hk){m.st='hurt';m.hp=30;m.hurtT=0;hurt.push(m);m.hist.push({d:CAR.day,k:'hist.wounded'});lifeWound(m)}}
  if(ok){const pay=Math.round(T.reward*.8);money(pay);for(const f in T.rep)addRep(f,T.rep[f]*.8);CAR.st.jobs++;bond(ms,6);moodAll(4,ms);deed('honor',1);
    for(const m of ms)m.hist.push({d:CAR.day,k:'hist.team_ok',v:{job:tTitle(T)}});radio('m:'+mercName(ms[0]),'team.ok',{job:tTitle(T),cr:nf(pay)});logE('log.team_ok',{job:tTitle(T),cr:nf(pay)});
    goalsJob({rep:T.rep,client:T.client},ms)}
  else{addRep(T.client,-3);moodAll(-6,ms);for(const m of ms)m.hist.push({d:CAR.day,k:'hist.team_fail',v:{job:tTitle(T)}});radio('m:'+mercName(ms[0]||{n1:'',n2:''}),'team.fail',{job:tTitle(T)});logE('log.team_fail',{job:tTitle(T)})}
  for(const m of dead)mercDies(m);
  if(hurt.length)logE('log.team_hurt',{count:hurt.length});saveCareer()}
function teamsHTML(){const T=CAR.teams||[];if(!T.length)return'';
  return`<h3>${th('team.head',{count:T.length})}</h3><div class="grid2">`+T.map(x=>`<div class="item"><b>${esc(tTitle(x))}</b><p class="small">${esc(x.crew.map(crewById).filter(Boolean).map(mercName).join(', '))}</p><div class="tags">${chip(th('team.back',{s:Math.ceil(x.t)}))}${chip(th('team.odds',{pct:Math.round(x.ch*100)}),'#ffd35a')}</div></div>`).join('')+'</div>'}
SCR.team=s=>{const o=G.offers.find(x=>x.id===s.o);if(!o)return`<div class="card-c"><p>${th('m.board_empty')}</p>${B(th('m.no'),back,{k:'no'})}</div>`;
  UI.sel.team=(UI.sel.team||[]).filter(id=>teamFree().some(m=>m.id===id));const sel=UI.sel.team,free=teamFree(),ch=teamChance(o,sel);
  return`<div class="sheet" data-swipe="y"><div class="bar-top"><h2>${th('team.pick',{job:offerTitle(o)})}</h2>${B('✕',back,{cls:'x',k:'x'})}</div><div class="scroll"><p class="small dim">${th('team.note')}</p><div class="grid2">`+
    (free.map(m=>B(`${esc(mercName(m))} <span class="dim">${th('role.'+m.role)} · ${th('m.lv',{lv:m.lvl})}</span>`,()=>{const i=sel.indexOf(m.id);if(i>=0)sel.splice(i,1);else if(sel.length<4)sel.push(m.id);renderUI()},{cls:sel.includes(m.id)?'on':'',k:'tm'+m.id})).join('')||`<p class="dim">${th('team.none')}</p>`)+
    `</div><p><b>${th('team.chance',{pct:Math.round(ch*100)})}</b></p><div class="row">${B(th('team.send',{count:sel.length}),()=>{if(sendTeam(o.id,sel.slice())){UI.sel.team=[];closeScreen();renderUI()}},{cls:'primary',k:'tsend',off:!sel.length})}</div></div></div>`};
