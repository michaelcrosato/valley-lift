// ---------------------------------------------------------------- the river monster: a scandal paper wants a monster in the river. Drag a dark rubber decoy across the water on a short line while their photographer shoots from the bank, flying low enough that nobody on the bank sees a helicopter on the end of it. The honest paper in the next town would pay to hear who's behind it
const ykOf=()=>CAR&&CAR.yk||null;
const YK_ROPE=12,YK_LO=12,YK_HI=20,YK_VMIN=4,YK_VMAX=14,YK_NEAR=250,YK_FILM=20,YK_SEE=600,YK_HIGH=40,YK_SPOT=3,YK_TOWN=60,YK_LIMIT=900;
const ykWater=(x,z)=>zqWet(z)&&Math.abs(x-riverX(z))<25;
function ykMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<60;k++){const T=pick(tw);if(!T||Math.abs(T.x-riverX(T.z))>1200)continue;const z0=T.z+rnd(-600,600);if(Math.abs(z0)>MAPR*.85)continue;
    let ok=true;for(let d=-250;d<=250&&ok;d+=50)ok=zqWet(z0+d);if(!ok)continue;const side=Math.random()<.5?-1:1,rx=riverX(z0);let vx=null;for(let d=30;d<=200&&vx===null;d+=10)if(terrH(rx+side*d,z0)>WATER+.5)vx=rx+side*(d+20);if(vx===null)continue
    let P=null,pd=1e9;for(const o of tw){if(o.id===T.id)continue;const d=Math.hypot(o.x-T.x,o.z-T.z);if(d<pd){pd=d;P=o}}if(!P)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,press:P.id,vx,vz:z0,own:FACS.includes(own)?own:null,st:'offer',ph:'load',t:0,film:0,seen:0,clean:1,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function ykStart(){if(ykOf())return null;const J=ykMake();if(!J)return null;CAR.yk=J;radio('ops','ops.yk_call',{town:siteName(J.town)});ykMarks();saveCareer();return J}
function ykTake(){const J=ykOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.yk_take',{town:siteName(J.town),lo:YK_LO,hi:YK_HI});ykEnts();ykMarks();saveCareer();return'ok'}
function ykMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.yk2);const J=ykOf();if(!J)return;const T=SITE[J.town],P=SITE[J.press];if(J.st==='offer'||J.ph==='load'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.yk_decoy',yk2:1})}
  else G.marks.push({x:J.vx,z:J.vz,k:'mark.yk_bank',yk2:1});if(J.st==='on'&&P)G.marks.push({x:P.x,z:P.z,k:'mark.yk_press',yk2:1})}
function ykEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='ykcam'&&e.k!=='ykdecoy');const J=ykOf();if(!J||J.st!=='on')return;G.ents.push({k:'ykcam',x:J.vx,y:terrH(J.vx,J.vz),z:J.vz});
  const T=SITE[J.town],h=HL;if(J.ph==='load'){if(T)G.ents.push({k:'ykdecoy',x:T.x+14,y:terrH(T.x+14,T.z),z:T.z})}else G.ents.push({k:'ykdecoy',x:h?h.x:J.vx,y:h?Math.max(WATER,h.y-YK_ROPE):WATER,z:h?h.z:J.vz})}
function ykLoad(){const J=ykOf();if(!J||J.st!=='on'||J.ph!=='load')return'no';J.ph='drag';addXP(2);radio('pilot','pilot.yk_load');ykEnts();ykMarks();saveCareer();return'ok'}
function ykExpose(){const J=ykOf();if(!J||J.st!=='on')return'no';const cr=J.per*3;money(cr);deed('honor',1);addXP(4);radio('ops','ops.yk_exposed',{cr:nf(cr),town:siteName(J.town)});logE('log.yk',{cr:nf(cr)});ykEnd('exposed');return'ok'}
function ykAction(h){const J=ykOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;const P=SITE[J.press];if(P&&Math.hypot(h.x-P.x,h.z-P.z)<YK_TOWN)return{k:'act.yk_expose',v:{},fn:()=>ykExpose()};
  if(J.ph==='load'){const T=SITE[J.town];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<YK_TOWN)return{k:'act.yk_load',v:{},fn:()=>ykLoad()}}return null}
function ykEnd(how){CAR.ykN=(CAR.ykN||0)+1;CAR.ykK=CAR.ykK||{hoax:0,busted:0,exposed:0,lost:0};if(CAR.ykK[how]!=null)CAR.ykK[how]++;CAR.yk=null;if(G)G.ents=G.ents.filter(e=>e.k!=='ykcam'&&e.k!=='ykdecoy');ykMarks();saveCareer()}
function updMonster(dt){const J=ykOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.yk2))ykMarks();if(!G.ents.some(e=>e.k==='ykcam'))ykEnts();J.t+=dt;
  if(J.t>YK_LIMIT){radio('ops','ops.yk_lost');ykEnd('lost');return}if(J.ph!=='drag')return;const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;
  const dc=G.ents.find(e=>e.k==='ykdecoy');if(dc){dc.x=h.x;dc.y=Math.max(WATER,h.y-YK_ROPE);dc.z=h.z}
  const dv=Math.hypot(h.x-J.vx,h.z-J.vz),aw=h.y-WATER,ag=h.y-Math.max(terrH(h.x,h.z),WATER);
  if(dv<YK_SEE&&ag>YK_HIGH){J.seen+=dt;J.clean=0;G.prompt={k:'ui.yk_high',v:{h:YK_HIGH},age:0};if(J.seen>=YK_SPOT){if(J.own)addRep(J.own,-1,true);radio('ops','ops.yk_busted');logE('log.yk',{cr:nf(0)});ykEnd('busted')}return}
  J.seen=Math.max(0,J.seen-dt*.5);if(dv>=YK_NEAR){if(dv<YK_SEE)G.prompt={k:'ui.yk_closer',v:{},age:0};return}const hv=Math.hypot(h.vx||0,h.vz||0);
  if(ykWater(h.x,h.z)&&aw>=YK_LO&&aw<=YK_HI&&hv>=YK_VMIN&&hv<=YK_VMAX){J.film+=dt;if(Math.random()<dt*4&&typeof emit==='function')emit(h.x+rnd(-2,2),WATER+.3,h.z+rnd(-2,2),rnd(-1,1),rnd(.5,1.5),rnd(-1,1),1.2,1,3,.85,.9,.95,.5,2,-3);
    G.prompt={k:'ui.yk_film',v:{p:Math.min(100,Math.round(J.film/YK_FILM*100))},age:0};
    if(J.film>=YK_FILM){let cr=J.per*5;if(J.clean)cr+=J.per;money(cr);deed('greed',1);deed('dare',1);if(J.own)addRep(J.own,1,true);addXP(8);radio('ops','ops.yk_hoax',{cr:nf(cr),town:siteName(J.town)});logE('log.yk',{cr:nf(cr)});ykEnd('hoax')}return}
  G.prompt={k:'ui.yk_how',v:{lo:YK_LO,hi:YK_HI},age:0}}
function ykDay(){const J=ykOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.yk=null;ykMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)ykStart()}
function ykHTML(){const J=ykOf();if(!J&&!CAR.ykN)return'';const K=CAR.ykK||{hoax:0,busted:0,exposed:0,lost:0};let s=`<div class="item"><b>${th('yk.title')}</b>`+(CAR.ykN?` ${chip(th('yk.n',{a:K.hoax,b:K.busted,c:K.exposed,d:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('yk.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('yk.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('yk.take'),()=>{ykTake();renderUI()},{k:'yktake'})+'</div>';
  return s+`<p>${th('yk.'+J.ph,{town:siteName(J.town),press:siteName(J.press),p:Math.min(100,Math.round(J.film/YK_FILM*100)),m:Math.max(0,Math.ceil((YK_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ykHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='ykcam'){drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,.18,.15,.18),[.2,.2,.2]);drawMesh(MESH.crate,model(e.x,e.y+1.5,e.z,0,0,0,.4,.25,.25),[.1,.1,.1]);return}if(e.k!=='ykdecoy')return d2(e,s);
  for(const o of[[0,.8,1.4],[3,.6,1],[5.5,.5,.7],[-2.2,1.6,.6]])drawMesh(MESH.ball,model(e.x+o[0],e.y+o[1]*.4,e.z,0,0,0,o[2],o[1],o[2]*.8),[.12,.18,.12])}}
