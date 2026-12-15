// ---------------------------------------------------------------- the factory roof fire: a mill on the edge of town is burning and the workers have fled to the roof. Hover over their corner and lift them off a few at a time, but the hot air rising over the flames robs the rotor of lift, the wind leans it toward you, and the roof will not hold for long
const yhOf=()=>CAR&&CAR.yh||null;
const YH_RH=20,YH_N=9,YH_SEAT=3,YH_PR=10,YH_LO=6,YH_HI=14,YH_V=3,YH_HOLD=5,YH_R0=15,YH_R1=35,YH_FALL=300,YH_SINK=6,YH_BURN=2,YH_TOWN=60;
function yhMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(200,400),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(terrH(x,z)<WATER+2)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,x,z,g:terrH(x,z),own:FACS.includes(own)?own:null,st:'offer',t:0,left:YH_N,aboard:0,saved:0,hold:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function yhStart(){if(yhOf())return null;const J=yhMake();if(!J)return null;J.st='on';CAR.yh=J;radio('ops','ops.yh_call',{town:siteName(J.town),n:YH_N});yhEnts();yhMarks();saveCareer();return J}
function yhMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.yh2);const J=yhOf();if(!J)return;if(J.aboard){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.yh_town',yh2:1})}else G.marks.push({x:J.x,z:J.z,k:'mark.yh_fire',yh2:1})}
function yhEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='yhmill');const J=yhOf();if(!J)return;G.ents.push({k:'yhmill',x:J.x,y:J.g,z:J.z,t:0})}
function yhGeo(J){const w=windOf(),wx=Math.cos(w.a),wz=Math.sin(w.a),r=YH_R0+(YH_R1-YH_R0)*Math.min(1,J.t/YH_FALL);return{hx:J.x+wx*Math.min(15,w.s*2),hz:J.z+wz*Math.min(15,w.s*2),r,px:J.x-wx*22,pz:J.z-wz*22}}
function yhDrop(){const J=yhOf();if(!J||!J.aboard)return'no';J.saved+=J.aboard;J.aboard=0;addXP(2);radio('pilot','pilot.yh_drop',{n:J.saved});if(J.left<=0)yhFinish();else{yhMarks();saveCareer()}return'ok'}
function yhAction(h){const J=yhOf();if(!J||!J.aboard||!h||h.kind!=='heli'||!landedOK(h))return null;const T=SITE[J.town];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<YH_TOWN)return{k:'act.yh_drop',v:{n:J.aboard},fn:()=>yhDrop()};return null}
function yhFinish(){const J=yhOf();if(!J)return;const dead=YH_N-J.saved;let cr=Math.round(J.per*.8*J.saved/10)*10;if(!dead)cr+=J.per*2;if(cr)money(cr);if(J.saved)deed('mercy',1);if(J.own)addRep(J.own,dead?-1:2,true);addXP(2+J.saved);
  radio('ops',dead?'ops.yh_some':'ops.yh_all',{n:J.saved,d:dead,cr:nf(cr)});logE('log.yh',{n:J.saved,cr:nf(cr)});yhEnd(dead?'some':'all')}
function yhEnd(how){CAR.yhN=(CAR.yhN||0)+1;CAR.yhK=CAR.yhK||{all:0,some:0};if(CAR.yhK[how]!=null)CAR.yhK[how]++;CAR.yh=null;if(G)G.ents=G.ents.filter(e=>e.k!=='yhmill');yhMarks();saveCareer()}
function updRoofFire(dt){const J=yhOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.yh2))yhMarks();if(!G.ents.some(e=>e.k==='yhmill'))yhEnts();J.t+=dt;const P=yhGeo(J);
  if(J.t>=YH_FALL&&!J.fell){J.fell=1;J.left=0;radio('ops','ops.yh_fall');if(!J.aboard){yhFinish();return}}
  const m=G.ents.find(e=>e.k==='yhmill');if(m&&typeof emit==='function'&&!J.fell){m.t-=dt;if(m.t<=0){m.t=.1;emit(P.hx+rnd(-5,5),J.g+YH_RH+2,P.hz+rnd(-5,5),rnd(-1,1),rnd(4,8),rnd(-1,1),2,3,9,.25,.22,.2,.3,2,0)}}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const top=J.g+YH_RH;
  if(!J.fell&&Math.hypot(h.x-P.hx,h.z-P.hz)<P.r&&h.y<top+60){h.vy-=YH_SINK*dt;hurt(h,YH_BURN*dt,'heat');G.prompt={k:'ui.yh_heat',v:{},age:0};return}
  if(J.fell||J.left<=0)return;const d=Math.hypot(h.x-P.px,h.z-P.pz),ab=h.y-top,v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(d<YH_PR&&ab>=YH_LO&&ab<=YH_HI&&v<YH_V&&J.aboard<YH_SEAT){J.hold+=dt;G.prompt={k:'ui.yh_lift',v:{s:Math.max(0,Math.ceil(YH_HOLD-J.hold))},age:0};
    if(J.hold>=YH_HOLD){J.hold=0;const n=Math.min(YH_SEAT-J.aboard,J.left);J.aboard+=n;J.left-=n;radio('pilot','pilot.yh_up',{n:J.aboard,left:J.left});yhMarks();saveCareer()}return}
  J.hold=0;if(d<80)G.prompt={k:J.aboard>=YH_SEAT?'ui.yh_full':'ui.yh_roof',v:{left:J.left,s:Math.max(0,Math.ceil(YH_FALL-J.t))},age:0}}
function yhDay(){if(yhOf())return;if(CAR.day>6&&Math.random()<.02)yhStart()}
function yhHTML(){const J=yhOf();if(!J&&!CAR.yhN)return'';const K=CAR.yhK||{all:0,some:0};let s=`<div class="item"><b>${th('yh.title')}</b>`+(CAR.yhN?` ${chip(th('yh.n',{a:K.all,b:K.some}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('yh.none')}</p></div>`;return s+`<p>${th('yh.on',{town:siteName(J.town),left:J.left,ab:J.aboard,sv:J.saved,s:Math.max(0,Math.ceil(YH_FALL-J.t))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+yhHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='yhmill')return d2(e,s);const J=yhOf(),fell=J&&J.fell;drawMesh(MESH.house,model(e.x,e.y,e.z,0,0,0,3,fell?1.2:YH_RH/6,3),fell?[.15,.13,.12]:[.45,.35,.3]);
  if(J&&!fell){const P=yhGeo(J);for(let i=0;i<Math.min(J.left,6);i++)drawMesh(MESH.soldier,model(P.px+(i%3)*1.5,e.y+YH_RH,P.pz+Math.floor(i/3)*1.5,0,0,0,1),[.8,.6,.2])}}}
