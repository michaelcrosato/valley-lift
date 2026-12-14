// ---------------------------------------------------------------- the lost eagle: a falconer's eagle has flown off with a radio tag on its leg. There's no map mark, only a signal that grows stronger as you get closer. Find the bird, land and lure it in, and bring it home. A rare-bird collector pays more to have it delivered to a ranch instead
const wjOf=()=>CAR&&CAR.wj||null;
const WJ_MIN=1500,WJ_MAX=3500,WJ_HOP=120,WJ_HOPR=500,WJ_RANGE=4000,WJ_LURE=40,WJ_TOWN=80,WJ_LIMIT=1200,WJ_QUICK=600;
function wjPerch(x0,z0,rmin,rmax){for(let k=0;k<30;k++){const a=Math.random()*TAU,r=rnd(rmin,rmax),x=x0+Math.cos(a)*r,z=z0+Math.sin(a)*r;if(Math.abs(x)>MAPR*.9||Math.abs(z)>MAPR*.9||terrH(x,z)<WATER+1)continue;return[x,z]}return null}
function wjMake(){const tw=towns();if(tw.length<2)return null;for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;const P=wjPerch(T.x,T.z,WJ_MIN,WJ_MAX);if(!P)continue;
    let R=null,rd=0;for(const o of tw){if(o.id===T.id)continue;const d=Math.hypot(o.x-T.x,o.z-T.z);if(d>rd){rd=d;R=o}}if(!R)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,ranch:R.id,x:P[0],z:P[1],own:FACS.includes(own)?own:null,st:'offer',ph:'find',t:0,hop:0,last:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
const wjSig=J=>{const h=HL;if(!h)return 0;const d=Math.hypot(h.x-J.x,h.z-J.z);return Math.max(0,Math.round(100*(1-d/WJ_RANGE)))};
function wjStart(){if(wjOf())return null;const J=wjMake();if(!J)return null;CAR.wj=J;radio('ops','ops.wj_call',{town:siteName(J.town)});wjMarks();saveCareer();return J}
function wjTake(){const J=wjOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;J.last=wjSig(J);radio('ops','ops.wj_take');wjEnts();wjMarks();saveCareer();return'ok'}
function wjMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.wj2);const J=wjOf();if(!J)return;const T=SITE[J.town],R=SITE[J.ranch];
  if(J.st==='offer'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.wj_town',wj2:1});return}if(J.ph==='home'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.wj_falconer',wj2:1});if(R)G.marks.push({x:R.x,z:R.z,k:'mark.wj_ranch',wj2:1})}}
function wjEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='wjbird');const J=wjOf();if(!J||J.st!=='on'||J.ph!=='find')return;G.ents.push({k:'wjbird',x:J.x,y:terrH(J.x,J.z),z:J.z})}
function wjLure(){const J=wjOf();if(!J||J.st!=='on'||J.ph!=='find')return'no';J.ph='home';addXP(6);radio('pilot','pilot.wj_got',{town:siteName(J.town),ranch:siteName(J.ranch)});wjEnts();wjMarks();saveCareer();return'ok'}
function wjHome(){const J=wjOf();if(!J||J.ph!=='home')return'no';let cr=J.per*5;if(J.t<WJ_QUICK)cr+=J.per;money(cr);addXP(14);deed('honor',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.wj_home',{cr:nf(cr)});logE('log.wj_home',{cr:nf(cr)});wjEnd('home');return'ok'}
function wjSell(){const J=wjOf();if(!J||J.ph!=='home')return'no';const cr=J.per*7;money(cr);deed('greed',1);deed('ruth',1);if(J.own)addRep(J.own,-3,true);radio('ops','ops.wj_sold',{cr:nf(cr)});logE('log.wj_sold',{cr:nf(cr)});wjEnd('sold');return'ok'}
function wjAction(h){const J=wjOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;if(J.ph==='find')return Math.hypot(h.x-J.x,h.z-J.z)<WJ_LURE?{k:'act.wj_lure',v:{},fn:()=>wjLure()}:null;
  const T=SITE[J.town],R=SITE[J.ranch];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<WJ_TOWN)return{k:'act.wj_home',v:{},fn:()=>wjHome()};if(R&&Math.hypot(h.x-R.x,h.z-R.z)<WJ_TOWN)return{k:'act.wj_sell',v:{},fn:()=>wjSell()};return null}
function wjEnd(how){const J=wjOf();if(!J)return;if(how==='lost')radio('ops','ops.wj_lost');CAR.wjN=(CAR.wjN||0)+1;CAR.wjK=CAR.wjK||{home:0,sold:0,lost:0};if(CAR.wjK[how]!=null)CAR.wjK[how]++;CAR.wj=null;if(G)G.ents=G.ents.filter(e=>e.k!=='wjbird');wjMarks();saveCareer()}
function updEagle(dt){const J=wjOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.wj2)&&J.ph==='home')wjMarks();J.t+=dt;if(J.ph!=='find')return;if(!G.ents.some(e=>e.k==='wjbird'))wjEnts();
  if(J.t>WJ_LIMIT){if(J.own)addRep(J.own,-1,true);wjEnd('lost');return}J.hop+=dt;const h=HL;
  if(J.hop>=WJ_HOP){J.hop=0;const near=h&&Math.hypot(h.x-J.x,h.z-J.z)<200;if(!near){const P=wjPerch(J.x,J.z,100,WJ_HOPR);if(P){J.x=P[0];J.z=P[1];wjEnts()}}}
  if(!h||h.kind!=='heli')return;const s=wjSig(J),k=s>J.last+1?'ui.wj_up':s<J.last-1?'ui.wj_down':'ui.wj_same';if(Math.abs(s-J.last)>1)J.last=s;G.prompt={k:Math.hypot(h.x-J.x,h.z-J.z)<WJ_LURE*3?'ui.wj_near':k,v:{s},age:0}}
function wjDay(){const J=wjOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.wj=null;wjMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)wjStart()}
function wjHTML(){const J=wjOf();if(!J&&!CAR.wjN)return'';const K=CAR.wjK||{home:0,sold:0,lost:0};let s=`<div class="item"><b>${th('wj.title')}</b>`+(CAR.wjN?` ${chip(th('wj.n',{a:K.home,b:K.sold,c:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('wj.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('wj.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('wj.take'),()=>{wjTake();renderUI()},{k:'wjtake'})+'</div>';
  return s+`<p>${th(J.ph==='find'?'wj.find':'wj.home',{s:wjSig(J),town:siteName(J.town),ranch:siteName(J.ranch),cr:nf(J.per*7),m:Math.max(0,Math.ceil((WJ_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+wjHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='wjbird')return d2(e,s);drawMesh(MESH.ball,model(e.x,e.y+.5,e.z,0,0,0,.35,.5,.35),[.3,.22,.15]);drawMesh(MESH.ball,model(e.x,e.y+1.05,e.z,0,0,0,.18,.18,.18),[.95,.93,.88])}}
