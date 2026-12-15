// ---------------------------------------------------------------- the curfew run: the Basin Authority has put one of its towns under a night curfew, with three searchlight towers sweeping the dark around it. A syndicate buyer will pay well for a crate landed in a yard inside the town after dark. Pick the crate up at a syndicate town, then slip between the beams and set down without being lit up
const jrOf=()=>CAR&&CAR.jr||null;
const JR_LEN=700,JR_W=.13,JR_RING=600,JR_YARD=25,JR_AGL=300,JR_BLOWN=3,JR_DAYS=2;
const jrNight=()=>typeof nightK==='function'&&nightK()>.4;
function jrMake(){const tw=towns().filter(t=>SITE[t.id]&&SITE[t.id].own==='auth'),sl=towns().filter(t=>SITE[t.id]&&SITE[t.id].own==='salt');if(!sl.length)return null;
  for(let k=0;k<40;k++){const T=pick(tw);if(!T)return null;const a=Math.random()*TAU,yx=T.x+Math.cos(a)*rnd(40,70),yz=T.z+Math.sin(a)*rnd(40,70);if(terrH(yx,yz)<WATER+2)continue;
    const tow=[0,1,2].map(i=>{const b=i*TAU/3+rnd(-.3,.3);return{x:T.x+Math.cos(b)*JR_RING,z:T.z+Math.sin(b)*JR_RING,w:rnd(.32,.55)*(Math.random()<.5?-1:1),p:Math.random()*TAU}});
    return{town:T.id,yx,yz,tow,st:'offer',crate:0,seen:0,inb:0,t:0,until:CAR.day+JR_DAYS,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jrStart(){if(jrOf())return null;const J=jrMake();if(!J)return null;CAR.jr=J;radio('ops','ops.jr_call',{town:siteName(J.town),cr:nf(J.per*3)});saveCareer();return J}
function jrTake(){const J=jrOf();if(!J||J.st!=='offer')return'no';J.st='on';radio('ops','ops.jr_take',{town:siteName(J.town)});jrMarks();jrEnts();saveCareer();return'ok'}
function jrMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jr2);const J=jrOf();if(!J||J.st!=='on')return;
  if(J.crate)G.marks.push({x:J.yx,z:J.yz,k:'mark.jr_yard',jr2:1});else{const h=HL,sl=towns().filter(t=>SITE[t.id]&&SITE[t.id].own==='salt');let b=null,bd=1e9;for(const t of sl){const d=h?Math.hypot(h.x-t.x,h.z-t.z):0;if(d<bd){bd=d;b=t}}if(b)G.marks.push({x:b.x,z:b.z,k:'mark.jr_load',jr2:1})}}
function jrEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='jrtower');const J=jrOf();if(!J||J.st!=='on')return;J.tow.forEach((w,i)=>G.ents.push({k:'jrtower',x:w.x,y:terrH(w.x,w.z),z:w.z,i}))}
function jrAng(J,w){return w.p+J.t*w.w}
function jrLit(J,h){const agl=h.y-terrH(h.x,h.z);if(agl>JR_AGL)return false;for(const w of J.tow){const dx=h.x-w.x,dz=h.z-w.z,d=Math.hypot(dx,dz);if(d>JR_LEN||d<4)continue;let a=Math.atan2(dz,dx)-jrAng(J,w);a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<JR_W)return true}return false}
function jrLoad(h){const J=jrOf();if(!J||J.st!=='on'||J.crate)return'no';if(freeSeats(h)<1)return'seats';J.crate=1;radio('pilot','pilot.jr_load',{town:siteName(J.town)});jrMarks();saveCareer();return'ok'}
function jrAction(h){const J=jrOf();if(!J||J.st!=='on'||J.crate||!h||h.kind!=='heli'||!landedOK(h))return null;const T=towns().find(t=>SITE[t.id]&&SITE[t.id].own==='salt'&&Math.hypot(h.x-t.x,h.z-t.z)<60);if(!T)return null;return{k:'act.jr_load',v:{town:siteName(J.town)},fn:()=>jrLoad(h)}}
function jrFinish(how){const J=jrOf();if(!J)return;let cr=0;if(how==='done'){cr=Math.max(J.per,Math.round(J.per*3-J.per*.5*J.seen));addRep('salt',2,true);deed('dare',1);addXP(4+(J.seen?0:2))}
  else if(how==='blown'){addRep('auth',-3,true);addRep('salt',-1,true);addXP(1)}else addXP(0);if(cr)money(cr);
  radio('ops','ops.jr_'+how,{cr:nf(cr),town:siteName(J.town)});logE('log.jr',{town:siteName(J.town)});CAR.jrN=(CAR.jrN||0)+1;CAR.jrK=CAR.jrK||{done:0,clean:0,blown:0,lapsed:0};CAR.jrK[how]++;if(how==='done'&&!J.seen)CAR.jrK.clean++;
  CAR.jr=null;if(G)G.ents=G.ents.filter(e=>e.k!=='jrtower');jrMarks();saveCareer();return how}
function updCurfew(dt){const J=jrOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='jrtower'))jrEnts();if(!G.marks.some(k=>k.jr2))jrMarks();J.t+=dt;const night=jrNight();
  if(night)for(const w of J.tow){const a=jrAng(J,w),c=Math.cos(a),s=Math.sin(a),y=terrH(w.x,w.z)+9;for(let i=1;i<=6;i++){const r=i*JR_LEN/6*Math.random();emit(w.x+c*r,y+r*.02,w.z+s*r,0,0,0,.12,3,3,1,.95,.75,0,2,0)}}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive||!J.crate)return;const d=Math.hypot(h.x-J.yx,h.z-J.yz);
  if(night){const lit=jrLit(J,h);if(lit&&!J.inb){J.inb=1;J.seen++;addRep('auth',-1,true);radio('ops','ops.jr_seen',{n:J.seen});if(J.seen>=JR_BLOWN){jrFinish('blown');return}}else if(!lit)J.inb=0}
  if(d<JR_YARD&&landedOK(h)){if(night){jrFinish('done');return}G.prompt={k:'ui.jr_day',v:{},age:0};return}
  G.prompt={k:night?'ui.jr_fly':'ui.jr_wait',v:{d:Math.round(d),n:J.seen},age:0}}
function jrDay(){const J=jrOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jr=null;saveCareer();return}if(J.st==='on'&&CAR.day>=J.until)jrFinish('lapsed');return}if(CAR.day>6&&Math.random()<.03)jrStart()}
function jrHTML(){const J=jrOf();if(!J&&!CAR.jrN)return'';const K=CAR.jrK||{done:0,clean:0,blown:0,lapsed:0};let s=`<div class="item"><b>${th('jr.title')}</b>`+(CAR.jrN?` ${chip(th('jr.n',{a:K.done,b:K.clean}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jr.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jr.offer',{town:siteName(J.town),cr:nf(J.per*3)})}</p>`+B(th('jr.take'),()=>{jrTake();renderUI()},{k:'jrtake'})+'</div>';
  return s+`<p>${th(J.crate?'jr.carry':'jr.on',{town:siteName(J.town),n:J.seen})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jrHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='jrtower'){drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,1.1),[.35,.35,.38]);return}return d2(e,s)}}
