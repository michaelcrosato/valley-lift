// ---------------------------------------------------------------- walkouts: the workers in a town down tools against the outfit that runs the place. The bosses will pay you to fly in replacement workers. The strike fund will pay, a little, for food to keep the picket line fed. Hunger wears the strikers down every day; if they hold out long enough they win. You can work for one side, or quietly for both, until somebody notices
const WK_PAY=60,WK_FOOD=25;
const wkOf=()=>CAR&&CAR.wk||null;
function wkMake(){const T=towns().filter(s=>FAC[s.own]&&s.own!=='relief'&&!hostileTo(s.own));const s=pick(T);if(!s)return null;return{town:s.id,f:s.own,len:Math.round(rnd(5,7)),day:0,mode:'',morale:60,w:0,fd:0,ck:'',carry:0,sides:{},caught:0}}
function wkMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.wk2);const J=wkOf();if(J){const s=SITES.find(q=>q.id===J.town);if(s)G.marks.push({x:s.x,z:s.z,k:'mark.wk',wk2:1})}}
function wkLoad(h,ck){const J=wkOf();if(!J||(J.carry&&J.ck!==ck))return 0;const n=Math.max(0,freeSeats(h));if(!n)return 0;J.carry+=n;J.ck=ck;radio('pilot',ck==='w'?'pilot.wk_workers':'pilot.wk_food',{count:J.carry});saveCareer();return n}
function wkDrop(){const J=wkOf();if(!J||!J.carry)return 0;const n=J.carry;J.carry=0;let pay;
  if(J.ck==='w'){pay=n*WK_PAY;J.w+=n;J.morale=Math.max(0,J.morale-6*n);J.sides.boss=1;addRep(J.f,1,true);addRep('relief',-1,true);radio('pilot','pilot.wk_scabs',{cr:nf(pay)})}
  else{pay=n*WK_FOOD;J.fd+=n;J.morale=Math.min(100,J.morale+5*n);J.sides.strike=1;radio('pilot','pilot.wk_fed',{cr:nf(pay)})}
  money(pay);J.ck='';if(J.morale<=0)wkEnd('broken');else saveCareer();return pay}
function wkEnd(how){const J=wkOf();if(!J)return;CAR.wk=null;const tn=siteName(J.town),fn=facName(J.f);
  if(how==='broken'){if(J.sides.boss){money(300);addXP(20)}addRep('relief',-2,true);radio('ops','ops.wk_broken',{town:tn,fac:fn});logE('log.wk_broken',{town:tn})}
  else{if(J.sides.strike){money(200);addXP(20);deed('mercy')}addRep('relief',2,true);addRep(J.f,-1,true);radio('ops','ops.wk_won',{town:tn,fac:fn});logE('log.wk_won',{town:tn})}
  CAR.wkN=(CAR.wkN||0)+1;if(G){G.wkSp=0;G.ents=G.ents.filter(e=>e.k!=='wkpick')}wkMarks();saveCareer()}
function wkAction(h){const J=wkOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(atTown(h,J.town)){if(J.carry)return{k:J.ck==='w'?'act.wk_scabs':'act.wk_food_drop',v:{count:J.carry},fn:()=>wkDrop()};return null}
  const atB=where()==='base'||towns().some(s=>s.id!==J.town&&atTown(h,s.id));if(!atB||freeSeats(h)<=0)return null;
  const ck=J.mode;if(!ck||(J.carry&&J.ck!==ck))return null;return{k:ck==='w'?'act.wk_workers':'act.wk_food',v:{cr:nf(ck==='w'?WK_PAY:WK_FOOD)},fn:()=>wkLoad(h,ck)}}
function updWalk(dt){const J=wkOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.wk2))wkMarks();if(!G.wkSp){const s=SITES.find(q=>q.id===J.town);if(s){G.wkSp=1;G.ents.push({k:'wkpick',x:s.x+40,z:s.z+30,y:terrH(s.x+40,s.z+30)})}}}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.wk;return fs(h)-(J?J.carry||0:0)}}
function wkDay(){const J=wkOf();if(J){J.day++;J.morale-=8;if(J.sides.boss&&J.sides.strike&&!J.caught&&Math.random()<.3){J.caught=1;addRep(J.f,-3,true);addRep('relief',-3,true);radio('ops','ops.wk_caught',{fac:facName(J.f)})}
    if(J.morale<=0)return wkEnd('broken');if(J.day>=J.len)return wkEnd('won');saveCareer();return}
  if(G){G.wkSp=0;G.ents=G.ents.filter(e=>e.k!=='wkpick')}if(CAR.day>7&&Math.random()<.04){const o=wkMake();if(o){CAR.wk=o;radio('ops','ops.wk_news',{town:siteName(o.town),fac:facName(o.f)});wkMarks();saveCareer()}}}
function wkHTML(){const J=wkOf();if(!J)return'';const tn=siteName(J.town);let s=`<div class="item"><b>${th('wk.title',{town:tn})}</b> ${chip(th('wk.morale',{n:Math.max(0,Math.round(J.morale))}),J.morale>40?'#b8f0a0':'#ffb36a')}`;
  s+=`<p>${th('wk.state',{fac:facName(J.f),count:Math.max(0,J.len-J.day)})}</p><p class="small">${th('wk.how',{pay:nf(WK_PAY),food:nf(WK_FOOD)})}</p>`;
  if(J.carry)s+=`<p class="small">${th(J.ck==='w'?'wk.aboard_w':'wk.aboard_f',{count:J.carry})}</p>`;if(J.sides.boss&&J.sides.strike)s+=`<p class="small">${th('wk.both')}</p>`;s+=B(th('wk.side_w'),()=>{J.mode='w';saveCareer();renderUI()},{k:'wkw',cls:J.mode==='w'?'primary':''})+B(th('wk.side_f'),()=>{J.mode='f';saveCareer();renderUI()},{k:'wkf',cls:J.mode==='f'?'primary':''});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+wkHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='wkpick')return d2(e,s);drawMesh(MESH.tent,model(e.x,e.y,e.z,.3,0,0,1,1,1),[.55,.3,.25]);drawMesh(MESH.drum,model(e.x+5,e.y,e.z+2,0,0,0,1,1,1),[.3,.3,.3]);
  for(let i=0;i<3;i++)drawMesh(MESH.pole,model(e.x-4+i*3,e.y,e.z+6,0,0,0,.2,.7,.2),[.5,.4,.3]);drawMesh(MESH.crate,model(e.x-1,e.y+4.2,e.z+6,0,0,0,4,.8,.1),[.85,.8,.7])}}
