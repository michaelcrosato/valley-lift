// ---------------------------------------------------------------- wanted posters: named outlaws in the hills, brought in alive, dead, or let go for a price
const BTY_NICK=12,BTY_CRIME=8;
const btyName=B=>tn(B.n1)+' '+tn(B.n2);
const btyAlive=B=>Math.round((1400+B.lvl*380)*callK('hunter')/50)*50;
const btyDead=B=>Math.round(btyAlive(B)*.6/50)*50;
const btyBribe=B=>Math.round(btyAlive(B)*.8/50)*50;
function btyList(){return CAR?(CAR.wanted=CAR.wanted||[]):[]}
function newBounty(){const L=btyList();const posters=FACS.filter(f=>f!=='relief'&&FAC[f]);if(!posters.length)return null;const f=pick(posters);
  const ex=pick(FACS.filter(x=>x!==f&&x!=='relief'&&FAC[x]))||f;const s=pick(SITES.filter(x=>x.type!=='base'));if(!s)return null;const p=landSpot(s.x,s.z,rnd(1200,2600));if(!p)return null;
  const B={id:uid(),n1:pick(NAMES1),n2:pick(NAMES2),nick:Math.random()*BTY_NICK|0,crime:Math.random()*BTY_CRIME|0,f,ex,x:p.x,z:p.z,ox:rnd(-200,200),oz:rnd(-200,200),
    gang:3+(Math.random()*5|0),lvl:Math.max(1,(CAR.pilot?CAR.pilot.lvl:1)+(Math.random()*3|0)),left:6+(Math.random()*5|0),st:'open'};L.push(B);return B}
function btyMarks(){const L=btyList();G.marks=(G.marks||[]).filter(m=>!m.bty);
  for(const B of L){if(B.st==='hunt')G.marks.push({x:B.x+B.ox,z:B.z+B.oz,k:'mark.bty',bty:1});else if(B.st==='alive'||B.st==='dead')G.marks.push({x:B.bx,z:B.bz,k:'mark.bty_down',bty:1})}}
function btyDay(){const L=btyList();for(const B of L.slice()){if(B.st==='held'||B.st==='proof')continue;B.left--;
    if(B.left<=0){CAR.wanted=btyList().filter(x=>x!==B);if(B.st!=='open')logE('log.bty_gone',{name:btyName(B)})}}
  const open=btyList().filter(B=>B.st==='open').length;if(open<3&&Math.random()<.6)newBounty();if(G)btyMarks()}
function takeBounty(id){const B=btyList().find(x=>x.id===id);if(!B||B.st!=='open')return'';if(hostileTo(B.f))return'host';
  if(btyList().filter(x=>x.st!=='open').length>=2)return'full';B.st='hunt';btyMarks();return'ok'}
function dropBounty(id){const B=btyList().find(x=>x.id===id);if(!B)return;if(B.st==='held'&&HL&&HL.bty)HL.bty=HL.bty.filter(x=>x!==id);
  CAR.wanted=btyList().filter(x=>x!==B);if(G.btySp)delete G.btySp[id];btyMarks()}
function spawnGang(B){G.btySp=G.btySp||{};if(G.btySp[B.id])return;G.btySp[B.id]=1;
  const boss=infantry(B.x,B.z,'e',null);boss.fac=B.ex;boss.hunt=1;boss.btyG=1;boss.btyB=B.id;boss.hp=45;boss.grp='bty'+B.id;G.ents.push(boss);
  for(let i=0;i<B.gang;i++){const a=rnd(0,TAU),d=rnd(20,70),x=B.x+Math.cos(a)*d,z=B.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1)continue;
    const e=infantry(x,z,'e',null);e.fac=B.ex;e.hunt=1;e.btyG=1;e.grp='bty'+B.id;G.ents.push(e)}
  radio('ops','ops.bty_near',{name:btyName(B)})}
function btyDown(e,me){const B=btyList().find(x=>x.id===e.btyB);if(!B||B.st!=='hunt')return;delete e.surr;e.taken=1;B.bx=e.x;B.bz=e.z;
  B.st=Math.random()<.45+nmSurr()?'alive':'dead';radio('ops',B.st==='alive'?'ops.bty_alive':'ops.bty_dead',{name:btyName(B)});btyMarks()}
{const _hit=hitEnt;hitEnt=function(e,n,me){const was=e.hp>0;_hit(e,n,me);if(was&&e.hp<=0&&e.btyB)btyDown(e,me)}}
function btyAction(h){if(!CAR||!landedOK(h))return null;const B=btyList().find(x=>(x.st==='alive'||x.st==='dead')&&Math.hypot(x.bx-h.x,x.bz-h.z)<55);if(!B)return null;
  if(B.st==='dead')return{k:'act.bty_proof',v:{name:btyName(B)},fn:()=>{B.st='proof';deed('ruth',1);btyMarks();radio('pilot','pilot.bty_proof')}};
  return{k:'act.bty_take',v:{name:btyName(B)},fn:()=>{const free=h.S.seats-paxN(h)-h.crates*CRATE_SEATS-(h.pris?h.pris.length:0);if(free<1){G.prompt={k:'ui.no_seats',age:0};return}
    h.bty=(h.bty||[]).concat([B.id]);B.st='held';SFX.board&&SFX.board();btyMarks();radio('pilot','pilot.bty_aboard',{name:btyName(B)})}}}
function btyPay(B,alive){const cr=alive?btyAlive(B):btyDead(B);money(cr);addRep(B.f,alive?5:3,true);ldrMem(B.f,'mem.bounty',{name:btyName(B)});ldrOp(B.f,alive?4:2);
  deed(alive?'honor':'ruth',1);CAR.st.bounty=(CAR.st.bounty||0)+1;logE(alive?'log.bty_alive':'log.bty_dead',{name:btyName(B),fac:facName(B.f),cr:nf(cr)});radio('ldr:'+B.f,'ldr.bty_paid');
  CAR.wanted=btyList().filter(x=>x!==B);if(HL&&HL.bty)HL.bty=HL.bty.filter(x=>x!==B.id);btyMarks();saveCareer()}
function btyFree(id){const B=btyList().find(x=>x.id===id);if(!B||B.st!=='held')return;const cr=btyBribe(B);money(cr);deed('greed',2);logE('log.bty_bribe',{name:btyName(B),cr:nf(cr)});
  if(Math.random()<.3){addRep(B.f,-6,true);ldrMem(B.f,'mem.bty_bribe',{name:btyName(B)});radio('ldr:'+B.f,'ldr.bty_bribe')}
  CAR.wanted=btyList().filter(x=>x!==B);if(HL&&HL.bty)HL.bty=HL.bty.filter(x=>x!==id);btyMarks()}
function updBounty(dt){const h=HL;if(!h||!CAR||!G||state!=='play')return;const L=btyList();
  if(G.btyHL!==h){G.btyHL=h;btyMarks()}
  for(const B of L){if(B.st==='hunt'&&Math.hypot(B.x-h.x,B.z-h.z)<900)spawnGang(B);
    if(B.st==='held'&&!(h.bty&&h.bty.includes(B.id))){B.st='hunt';if(G.btySp)delete G.btySp[B.id];logE('log.bty_escaped',{name:btyName(B)});radio('ops','ops.bty_escaped',{name:btyName(B)});btyMarks()}}
  if(!h.alive||!landedOK(h))return;const s=SITES.find(x=>x.type==='town'&&Math.hypot(x.x-h.x,x.z-h.z)<x.ro+60);if(!s)return;
  for(const B of L.slice())if(s.own===B.f&&(B.st==='held'||B.st==='proof'))btyPay(B,B.st==='held')}
function btyCard(Q,board){const st=Q.st;
  return`<div class="item"><b>${th('bty.who',{name:btyName(Q),nick:t('bty.nick.'+Q.nick)})}</b><p>${th('bty.crime.'+Q.crime)}</p>
    <p class="small dim">${th('bty.by',{fac:facName(Q.f)})} · ${th('bty.ex',{fac:facName(Q.ex)})}</p>
    <div class="tags">${chip(th('bty.alive',{cr:nf(btyAlive(Q))}),'#7dffa0')}${chip(th('bty.dead',{cr:nf(btyDead(Q))}))}${st==='held'||st==='proof'?'':chip(th('bty.left',{count:Q.left}),Q.left<3?'#ff7a6a':'#ffd35a')}${board?'':chip(th('bty.st.'+st),'#c98bff')}</div>
    ${board?B(th('bty.take'),()=>{const r=takeBounty(Q.id);toast(t(r==='ok'?'bty.taken':r==='full'?'bty.full':'bty.hostile',{fac:facName(Q.f)}),r==='ok'?'good':'bad');renderUI()},{k:'bty'+Q.id,off:hostileTo(Q.f)})
      :(st==='held'||st==='proof'?`<p class="small">${th('bty.deliver',{fac:facName(Q.f)})}</p>`:'')+(st==='held'?`<p class="small dim">${th('bty.offer',{cr:nf(btyBribe(Q))})}</p>`+B(th('bty.bribe'),()=>{btyFree(Q.id);renderUI()},{k:'btyfree'+Q.id}):'')+(st==='held'||st==='proof'?'':B(th('bty.drop'),()=>{dropBounty(Q.id);renderUI()},{k:'btyx'+Q.id}))}</div>`}
function btyBoardHTML(){const L=btyList().filter(B=>B.st==='open');return`<h3>${th('bty.title')}</h3><p class="small dim">${th(L.length?'bty.note':'bty.none')}</p>`+(L.length?'<div class="grid2">'+L.map(B=>btyCard(B,true)).join('')+'</div>':'')}
function btyHTML(){const L=btyList().filter(B=>B.st!=='open');if(!L.length)return'';return`<h3>${th('bty.head',{count:L.length})}</h3><div class="grid2">`+L.map(B=>btyCard(B,false)).join('')+'</div>'}
{const mk=TAB.market;TAB.market=()=>{const h=mk();if(!G.market||!h)return h;return h+btyBoardHTML()}}
