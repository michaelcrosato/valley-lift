// ---------------------------------------------------------------- the pit strike: the miners at a Corvane town have walked out. The company will pay you to fly in hired crews from other towns to work the pit; the strikers in their camp outside town need food to hold out. You can help one side, not both, and in four days the strike is broken, won, or settled
const znOf=()=>CAR&&CAR.zn||null;
const ZN_DAYS=4,ZN_PAD=60,ZN_CREW=6,ZN_FOOD=3;
function znMake(){const tw=towns().filter(t=>SITE[t.id]&&SITE[t.id].own==='corv');for(let k=0;k<40;k++){const T=pick(tw);if(!T)return null;const a=Math.random()*TAU,cx=T.x+Math.cos(a)*rnd(140,220),cz=T.z+Math.sin(a)*rnd(140,220);if(terrH(cx,cz)<WATER+3)continue;
    return{town:T.id,x:T.x,z:T.z,cx,cz,until:CAR.day+ZN_DAYS,side:null,crew:0,food:0,load:null,lc:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function znStart(){if(znOf())return null;const J=znMake();if(!J)return null;CAR.zn=J;radio('ops','ops.zn_call',{town:siteName(J.town),n:ZN_DAYS});znMarks();znEnts();saveCareer();return J}
function znMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zn2);const J=znOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.zn_mine',zn2:1});if(J.side!=='co')G.marks.push({x:J.cx,z:J.cz,k:'mark.zn_camp',zn2:1})}
function znEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='zncamp'&&e.k!=='znman');const J=znOf();if(!J)return;const y=terrH(J.cx,J.cz);G.ents.push({k:'zncamp',x:J.cx,y,z:J.cz},{k:'zncamp',x:J.cx+9,y:terrH(J.cx+9,J.cz+4),z:J.cz+4});
  for(let i=0;i<3+Math.min(3,J.food);i++){const a=i*1.9,x=J.cx+Math.cos(a)*6,z=J.cz+Math.sin(a)*6;G.ents.push({k:'znman',x,y:terrH(x,z),z,i})}}
function znTownAt(h){return towns().find(t=>Math.hypot(h.x-t.x,h.z-t.z)<ZN_PAD)||null}
function znHire(h){const J=znOf();if(!J||J.load||J.side==='men')return'no';const n=Math.min(4,freeSeats(h));if(n<1)return'seats';J.load='crew';J.lc=n;radio('pilot','pilot.zn_hire',{n});znMarks();saveCareer();return'ok'}
function znFood(h){const J=znOf();if(!J||J.load||J.side==='co')return'no';const c=Math.round(J.per*.5);if(CAR.cr<c)return'poor';money(-c);J.load='food';radio('pilot','pilot.zn_food',{cr:nf(c)});znMarks();saveCareer();return'ok'}
function znAction(h){const J=znOf();if(!J||J.load||!h||h.kind!=='heli'||!landedOK(h))return null;const T=znTownAt(h);if(!T||T.id===J.town)return null;
  if(J.side!=='men'&&SITE[T.id]&&SITE[T.id].own!=='corv'&&freeSeats(h)>0)return{k:'act.zn_hire',v:{n:Math.min(4,freeSeats(h)),town:siteName(J.town)},fn:()=>znHire(h)};
  if(J.side!=='co')return{k:'act.zn_food',v:{cr:nf(Math.round(J.per*.5))},fn:()=>znFood(h)};return null}
function znDeliver(h){const J=znOf();if(!J)return;if(J.load==='crew'){const n=J.lc;J.crew+=n;J.side='co';money(Math.round(J.per*.4*n));addRep('corv',1,true);addRep('front',-1,true);deed('ruth',1);addXP(2);
    radio('ops','ops.zn_crew',{n,t:J.crew});if(Math.random()<.3){hurt(h,4);radio('ops','ops.zn_stones',{})}}
  else if(J.load==='food'){J.food++;J.side='men';addRep('front',1,true);addRep('corv',-1,true);deed('mercy',1);addXP(2);radio('ops','ops.zn_fed',{n:J.food})}
  J.load=null;J.lc=0;znEnts();znMarks();saveCareer()}
function updPitStrike(dt){const J=znOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.zn2))znMarks();if(!G.ents.some(e=>e.k==='zncamp'))znEnts();if(!J.load)return;
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const tx=J.load==='crew'?J.x:J.cx,tz=J.load==='crew'?J.z:J.cz,d=Math.hypot(h.x-tx,h.z-tz);
  if(d<(J.load==='crew'?ZN_PAD:40)&&landedOK(h)){znDeliver(h);return}
  G.prompt={k:J.load==='crew'?'ui.zn_crew':'ui.zn_food',v:{d:Math.round(d)},age:0}}
function znEnd(){const J=znOf();if(!J)return;const out=J.crew>=ZN_CREW?'broken':J.food>=ZN_FOOD?'held':'settled';let cr=0;
  if(out==='broken'){addRep('front',-1,true);if(J.side==='co'){cr=J.per*3;addRep('corv',3,true)}}
  else if(out==='held'){addRep('corv',-1,true);if(J.side==='men'){cr=J.per*2;addRep('front',3,true);addRep('relief',1,true);deed('honor',1)}}
  if(cr)money(cr);addXP(out==='settled'?1:3);radio('ops','ops.zn_'+out,{town:siteName(J.town),cr:nf(cr)});logE('log.zn',{town:siteName(J.town)});
  CAR.znN=(CAR.znN||0)+1;CAR.znK=CAR.znK||{broken:0,held:0,settled:0};CAR.znK[out]++;CAR.zn=null;if(G)G.ents=G.ents.filter(e=>e.k!=='zncamp'&&e.k!=='znman');znMarks();saveCareer();return out}
function znDay(){const J=znOf();if(J){if(CAR.day>=J.until)znEnd();return}if(CAR.day>6&&Math.random()<.03)znStart()}
function znHTML(){const J=znOf();if(!J&&!CAR.znN)return'';const K=CAR.znK||{broken:0,held:0,settled:0};let s=`<div class="item"><b>${th('zn.title')}</b>`+(CAR.znN?` ${chip(th('zn.n',{a:K.broken,b:K.held,c:K.settled}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('zn.none')}</p></div>`;s+=`<p>${th('zn.on',{town:siteName(J.town),n:Math.max(0,J.until-CAR.day),c:J.crew,cn:ZN_CREW,f:J.food,fn:ZN_FOOD})}</p>`;
  return s+`<p>${th(J.side==='co'?'zn.co':J.side==='men'?'zn.men':'zn.open')}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+znHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='zncamp'){drawMesh(MESH.tent,model(e.x,e.y,e.z,0,0,0,1.3),[.7,.62,.5]);return}if(e.k==='znman'){drawMesh(MESH.soldier,model(e.x,e.y,e.z,e.i*1.3,0,0,1),[.45,.4,.35]);return}return d2(e,s)}}
