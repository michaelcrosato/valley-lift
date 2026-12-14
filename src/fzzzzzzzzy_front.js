// ---------------------------------------------------------------- the war correspondent: a newspaper reporter wants pictures of a skirmish between two factions. Close in for better footage, but low and close puts you in the crossfire. Bring the reporter home to the paper, or let an officer of the side that looks bad pay to make the film disappear
const jyOf=()=>CAR&&CAR.jy||null;
const JY_NEED=60,JY_FAR=250,JY_NEAR=150,JY_ALT=120,JY_FIRE=60,JY_DMG=3,JY_GOOD=20,JY_BOARD=60,JY_TOWN=80,JY_LIMIT=1200,JY_W=60;
function jyMake(){const tw=towns();if(tw.length<2||FACS.length<2)return null;for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(1500,3000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;
    if(Math.abs(x)>MAPR*.88||Math.abs(z)>MAPR*.88||terrH(x,z)<WATER+3)continue;const A=pick(FACS);let Bf=pick(FACS);for(let i=0;i<10&&Bf===A;i++)Bf=pick(FACS);if(Bf===A)continue;
    let M=null,md=1e9;for(const o of tw){if(o.id===T.id)continue;const s=SITE[o.id];const dd=Math.hypot(o.x-T.x,o.z-T.z)-(s&&s.own===A?1e5:0);if(dd<md){md=dd;M=o}}if(!M)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,mkt:M.id,x,z,ang:Math.random()*Math.PI,a:A,b:Bf,own:FACS.includes(own)?own:null,st:'offer',ph:'board',t:0,film:0,hit:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function jyStart(){if(jyOf())return null;const J=jyMake();if(!J)return null;CAR.jy=J;radio('ops','ops.jy_call',{town:siteName(J.town),a:facName(J.a),b:facName(J.b)});jyMarks();saveCareer();return J}
function jyTake(){const J=jyOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.jy_take',{town:siteName(J.town)});jyMarks();saveCareer();return'ok'}
function jyMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.jy2);const J=jyOf();if(!J)return;const T=SITE[J.town],M=SITE[J.mkt];
  if(J.st==='offer'||J.ph==='board'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.jy_paper',jy2:1});return}
  if(J.ph==='film')G.marks.push({x:J.x,z:J.z,k:'mark.jy_fight',jy2:1});else{if(T)G.marks.push({x:T.x,z:T.z,k:'mark.jy_paper',jy2:1});if(M)G.marks.push({x:M.x,z:M.z,k:'mark.jy_officer',jy2:1})}}
function jyBoard(){const J=jyOf();if(!J||J.ph!=='board')return'no';J.ph='film';radio('pilot','pilot.jy_board',{a:facName(J.a),b:facName(J.b)});jyMarks();saveCareer();return'ok'}
function jyPaper(){const J=jyOf();if(!J||J.ph!=='home')return'no';let cr=J.per*5;if(J.close>=JY_GOOD)cr+=J.per*2;money(cr);addXP(14);deed('honor',1);if(J.hit)deed('dare',1);if(J.own)addRep(J.own,2,true);addRep(J.a,-1,true);
  radio('ops',J.close>=JY_GOOD?'ops.jy_front':'ops.jy_paper',{cr:nf(cr),a:facName(J.a)});logE('log.jy_paper',{cr:nf(cr)});jyEnd('paper');return'ok'}
function jyBury(){const J=jyOf();if(!J||J.ph!=='home')return'no';const cr=J.per*7;money(cr);addXP(8);deed('greed',1);deed('ruth',1);addRep(J.a,2,true);if(J.own)addRep(J.own,-3,true);
  radio('ops','ops.jy_bury',{cr:nf(cr),a:facName(J.a)});logE('log.jy_bury',{cr:nf(cr),a:facName(J.a)});jyEnd('buried');return'ok'}
function jyAction(h){const J=jyOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;const T=SITE[J.town],M=SITE[J.mkt];
  if(J.ph==='board')return T&&Math.hypot(h.x-T.x,h.z-T.z)<JY_BOARD?{k:'act.jy_board',v:{},fn:()=>jyBoard()}:null;if(J.ph!=='home')return null;
  if(T&&Math.hypot(h.x-T.x,h.z-T.z)<JY_TOWN)return{k:'act.jy_paper',v:{},fn:()=>jyPaper()};if(M&&Math.hypot(h.x-M.x,h.z-M.z)<JY_TOWN)return{k:'act.jy_bury',v:{a:facName(J.a)},fn:()=>jyBury()};return null}
function jyEnd(how){CAR.jyN=(CAR.jyN||0)+1;CAR.jyK=CAR.jyK||{paper:0,buried:0,lost:0};if(CAR.jyK[how]!=null)CAR.jyK[how]++;CAR.jy=null;jyMarks();saveCareer()}
function jyFx(J){const c=Math.cos(J.ang),s=Math.sin(J.ang);for(const side of[-1,1]){if(Math.random()>.5)continue;const u=rnd(-JY_W,JY_W),x=J.x+c*u-s*side*40,z=J.z+s*u+c*side*40;
    emit(x,terrH(x,z)+1.2,z,0,.5,0,.15,.6,1.4,1,.85,.4,.2,2,0);if(Math.random()<.08)emit(x+s*side*30,terrH(x,z)+1,z-c*side*30,rnd(-1,1),rnd(3,6),rnd(-1,1),3,2,8,.45,.42,.4,.3,2,-.2)}}
function updFront(dt){const J=jyOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.jy2))jyMarks();J.t+=dt;
  if(J.t>JY_LIMIT&&J.ph!=='home'){if(J.own)addRep(J.own,-1,true);radio('ops','ops.jy_lost');jyEnd('lost');return}if(J.ph!=='film')return;const h=HL;
  if(h&&Math.hypot(h.x-J.x,h.z-J.z)<2500)jyFx(J);if(!h||h.kind!=='heli'||!h.alive)return;const d=Math.hypot(h.x-J.x,h.z-J.z),agl=h.y-terrH(h.x,h.z);
  if(d<JY_NEAR&&agl<JY_FIRE){hurt(h,JY_DMG*dt,'crossfire');if(!J.hit){J.hit=1;radio('pilot','pilot.jy_hit')}}
  if(d<JY_FAR&&agl<JY_ALT){J.film+=dt*(d<JY_NEAR?2:1);if(d<JY_NEAR)J.close=(J.close||0)+dt;G.prompt={k:'ui.jy_film',v:{p:Math.min(100,Math.round(J.film/JY_NEED*100))},age:0}}else if(d<800)G.prompt={k:'ui.jy_close',v:{d:JY_FAR,h:JY_ALT},age:0};
  if(J.film>=JY_NEED){J.ph='home';addXP(4);radio('pilot','pilot.jy_got',{town:siteName(J.town),mkt:siteName(J.mkt),a:facName(J.a)});jyMarks();saveCareer()}}
function jyDay(){const J=jyOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.jy=null;jyMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)jyStart()}
function jyHTML(){const J=jyOf();if(!J&&!CAR.jyN)return'';const K=CAR.jyK||{paper:0,buried:0,lost:0};let s=`<div class="item"><b>${th('jy.title')}</b>`+(CAR.jyN?` ${chip(th('jy.n',{a:K.paper,b:K.buried,c:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('jy.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('jy.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('jy.take'),()=>{jyTake();renderUI()},{k:'jytake'})+'</div>';
  return s+`<p>${th('jy.'+J.ph,{town:siteName(J.town),mkt:siteName(J.mkt),a:facName(J.a),p:Math.min(100,Math.round(J.film/JY_NEED*100)),cr:nf(J.per*7)})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+jyHTML()}
