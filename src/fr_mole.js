// ---------------------------------------------------------------- the mole: someone in camp is selling you out, and you have to work out who
const moleOf=()=>CAR&&CAR.mole||null;
const ini=m=>Array.from(mercName(m))[0]||'';
const moleLive=()=>CAR.crew.filter(m=>m.st!=='dead');
function plantMole(f){if(moleOf()||moleLive().length<4)return null;const m=pick(moleLive().filter(m=>!m.away&&(m.loy===undefined?40:m.loy)<55));if(!m)return null;
  f=f||pick(FACS.filter(x=>x!=='relief'));CAR.mole={m:m.id,f,day:CAR.day,clues:[],leaks:0,dbl:0,wrong:[],amb:0};return CAR.mole}
// a clue narrows the list: it is true of the mole, and maybe of a few others
function moleClue(){const M=moleOf();const m=M&&crewById(M.m);if(!m||M.clues.length>=4)return;const live=moleLive(),have=new Set(M.clues.map(c=>c.k));
  const opt=[['role',x=>x.role===m.role,{role:t('role.'+m.role)}],['quirk',x=>ensureLife(x).quirk===ensureLife(m).quirk,{quirk:t('quirk.'+m.quirk)}],['letter',x=>ini(x)===ini(m),{l:ini(m)}]]
    .filter(o=>!have.has(o[0])&&live.filter(o[1]).length<live.length);
  if(opt.length){const o=pick(opt);M.clues.push({k:o[0],v:o[2],ids:live.filter(o[1]).map(x=>x.id)});return}
  const other=pick(live.filter(x=>x!==m&&!M.wrong.includes(x.id)));const ids=[m.id].concat(other?[other.id]:[]).sort(()=>Math.random()-.5);
  M.clues.push({k:'night',v:{a:mercName(crewById(ids[0])),b:ids[1]?mercName(crewById(ids[1])):mercName(m)},ids})}
function moleSuspects(){const M=moleOf();if(!M)return[];return moleLive().filter(x=>!M.wrong.includes(x.id)&&M.clues.every(c=>c.ids.includes(x.id)))}
function moleLeak(k){const M=moleOf();if(!M)return;k=k||pick(['stores','ambush','ambush']);M.leaks++;
  if(k==='stores'){const g=pick(Object.keys(CAR.store||{}));if(g)storeTake(g,Math.min(3,CAR.store[g]));else k='ambush'}
  if(k==='ambush')M.amb=1;moleClue();if(M.leaks===1)radio('ops','ops.mole_first');logE('log.mole_'+k,{fac:facName(M.f)})}
function moleDay(){const M=moleOf();
  if(!M){if(CAR.day>6&&Math.random()<.04)plantMole();return}const m=crewById(M.m);if(!m){CAR.mole=null;return}
  if(M.dbl){if(Math.random()<.4){for(const o of FACS)if(o!==M.f&&o!=='relief')drelAdd(M.f,o,-.05);addRep(pick(FACS.filter(o=>o!==M.f&&o!=='relief')),1,true);logE('log.mole_lies',{name:mercName(m),fac:facName(M.f)})}
    if(Math.random()<.08){CAR.mole=null;ldrMem(M.f,'mem.mole_caught',{name:mercName(m)});mercDies(m,'hist.mole_found_out');moodAll(-4)}return}
  if(M.leaks>=6&&Math.random()<.3){const cr=Math.round(CAR.cr*.1/50)*50;money(-cr);CAR.mole=null;dismiss(m.id);logE('log.mole_gone',{name:mercName(m),cr:nf(cr)});radio('ops','ops.mole_gone',{name:mercName(m)});return}
  if(Math.random()<.35)moleLeak()}
// the leak pays off for them: people waiting for you where you set down
function updMole(dt){const M=moleOf();if(!M||!M.amb||!G||state!=='play')return;const h=HL;if(!h||!h.alive||!h.onGround)return;const b=SITE.base;if(b&&Math.hypot(b.x-h.x,b.z-h.z)<600)return;
  M.amb=0;for(let i=0;i<4;i++){const a=rnd(0,TAU),d=rnd(90,140);let x=h.x+Math.cos(a)*d,z=h.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1){x=h.x+40+i*4;z=h.z}
    const e=infantry(x,z,'e',null);e.fac=M.f;e.hunt=1;e.btyG=1;e.grp='mole';G.ents.push(e)}radio('ops','ops.mole_ambush')}
function moleAccuse(id){const M=moleOf();const m=crewById(id);if(!M||!m)return'';
  if(id===M.m){M.caught=1;deed('dare',1);saveCareer();return'caught'}
  m.mood=clamp(m.mood-30,0,100);m.loy=clamp((m.loy||40)-30,0,100);moodAll(-4);M.wrong.push(id);m.hist.push({d:CAR.day,k:'hist.mole_accused'});
  if(Math.random()<.4){dismiss(id);logE('log.mole_quit',{name:mercName(m)});saveCareer();return'quit'}saveCareer();return'wrong'}
function moleShot(){const M=moleOf();const m=M&&crewById(M.m);if(!m)return;CAR.mole=null;ldrMem(M.f,'mem.mole_shot',{name:mercName(m)});addRep(M.f,-3,true);deed('ruth',2);mercDies(m,'hist.mole_shot');moodAll(3);saveCareer()}
function moleTurn(){const M=moleOf();const m=M&&crewById(M.m);if(!m)return;M.dbl=1;M.caught=0;M.amb=0;m.loy=45;m.mood=clamp(m.mood-10,0,100);m.hist.push({d:CAR.day,k:'hist.mole_turned'});deed('dare',1);logE('log.mole_turned',{name:mercName(m)});saveCareer()}
function moleGo(){const M=moleOf();const m=M&&crewById(M.m);if(!m)return;CAR.mole=null;deed('mercy',2);logE('log.mole_freed',{name:mercName(m)});dismiss(m.id);saveCareer()}
function moleHTML(){const M=moleOf();if(!M||!M.leaks&&!M.dbl)return'';const m=crewById(M.m);if(!m)return'';const re=()=>renderUI();
  let h=`<h3>${th('mole.title')}</h3><div class="item">`;
  if(M.dbl)return h+`<p>${th('mole.dbl',{name:mercName(m),fac:facName(M.f)})}</p>`+B(th('mole.end'),()=>{moleShot();re()},{k:'molend',cls:'danger'})+B(th('mole.go'),()=>{moleGo();re()},{k:'molgo2'})+'</div>';
  if(M.caught)return h+`<p>${th('mole.caught',{name:mercName(m),fac:facName(M.f)})}</p>`+B(th('mole.shoot'),()=>{moleShot();re()},{k:'molshot',cls:'danger'})+B(th('mole.turn',{fac:facName(M.f)}),()=>{moleTurn();re()},{k:'molturn',cls:'primary'})+B(th('mole.go'),()=>{moleGo();re()},{k:'molgo'})+'</div>';
  h+=`<p>${th('mole.text',{fac:facName(M.f),count:M.leaks})}</p>`+M.clues.map(c=>`<p class="small">• ${th('mole.clue.'+c.k,c.v)}</p>`).join('');
  const S=moleSuspects();h+=`<p class="small dim">${th('mole.suspects',{count:S.length})}</p>`;
  for(const s of S)h+=B(th('mole.accuse',{name:mercName(s)}),()=>{const r=moleAccuse(s.id);toast(t('mole.t_'+r,{name:mercName(s)}),r==='caught'?'good':'bad');re()},{k:'mol'+s.id});
  return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>moleHTML()+cr()}
