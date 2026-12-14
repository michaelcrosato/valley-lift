// ---------------------------------------------------------------- the night concert: a town is holding an open-air concert after dark and the lighting rig has failed. Hold the aircraft over the stage with the landing light on for the whole show, steady in the wind. A rival promoter pays you to fly off halfway through
const ybOf=()=>CAR&&CAR.yb||null;
const YB_WAIT=90,YB_SHOW=150,YB_R=25,YB_LO=30,YB_HI=55,YB_GOOD=.75,YB_GREAT=.9;
function ybMake(){const tw=towns();for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;const a=rnd(0,TAU),r=rnd(120,220),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r,g=terrH(x,z);if(g<=WATER+1)continue;
    const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,x,z,g,a:a+Math.PI,own:FACS.includes(own)?own:null,st:'offer',t:0,in:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function ybStart(){if(ybOf())return null;const J=ybMake();if(!J)return null;CAR.yb=J;radio('ops','ops.yb_call',{town:siteName(J.town)});ybMarks();saveCareer();return J}
function ybTake(){const J=ybOf();if(!J||J.st!=='offer')return'no';if(nightK()<.3){radio('ops','ops.yb_day');return'day'}J.st='on';J.t=0;J.in=0;radio('ops','ops.yb_take',{s:YB_WAIT,lo:YB_LO,hi:YB_HI});ybEnts();ybMarks();saveCareer();return'ok'}
function ybMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.yb2);const J=ybOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.yb_town',yb2:1});return}G.marks.push({x:J.x,z:J.z,k:'mark.yb_stage',yb2:1})}
function ybEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='ybstage');const J=ybOf();if(!J||J.st==='offer')return;G.ents.push({k:'ybstage',x:J.x,y:J.g,z:J.z,a:J.a})}
function ybIn(h,J){if(!h||!h.alive||h.onGround)return false;const agl=h.y-J.g;return Math.hypot(h.x-J.x,h.z-J.z)<=YB_R&&agl>=YB_LO&&agl<=YB_HI}
function ybSpoil(){const J=ybOf();if(!J||J.st!=='on'||J.t<YB_WAIT)return'no';const cr=J.per*6;money(cr);deed('greed',1);if(J.own)addRep(J.own,-3,true);radio('ops','ops.yb_spoiled',{cr:nf(cr)});logE('log.yb_spoiled',{cr:nf(cr)});ybEnd('spoiled');return'ok'}
function ybFinish(){const J=ybOf();if(!J)return;const f=J.in/YB_SHOW;
  if(f>=YB_GOOD){let cr=J.per*5;if(f>=YB_GREAT)cr+=J.per;money(cr);addXP(16);deed('honor',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.yb_done',{cr:nf(cr),p:Math.round(f*100)});logE('log.yb_done',{cr:nf(cr)});ybEnd('lit');return}
  const cr=J.per;money(cr);if(J.own)addRep(J.own,-1,true);radio('ops','ops.yb_dim',{cr:nf(cr),p:Math.round(f*100)});ybEnd('dim')}
function ybEnd(how){const J=ybOf();if(!J)return;CAR.ybN=(CAR.ybN||0)+1;CAR.ybK=CAR.ybK||{lit:0,dim:0,spoiled:0};if(CAR.ybK[how]!=null)CAR.ybK[how]++;CAR.yb=null;if(G)G.ents=G.ents.filter(e=>e.k!=='ybstage');ybMarks();saveCareer()}
function updConcert(dt){const J=ybOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='ybstage'))ybEnts();if(!G.marks.some(k=>k.yb2))ybMarks();
  const was=J.t;J.t+=dt;if(was<YB_WAIT&&J.t>=YB_WAIT)radio('ops','ops.yb_start');const h=HL;
  if(J.t<YB_WAIT){if(h&&Math.hypot(h.x-J.x,h.z-J.z)<300)G.prompt={k:'ui.yb_wait',v:{s:Math.ceil(YB_WAIT-J.t),lo:YB_LO,hi:YB_HI},age:0};return}
  const ok=h&&h.kind==='heli'&&ybIn(h,J);if(ok){J.in+=Math.min(dt,J.t-YB_WAIT);if(Math.random()<dt*20)emit(h.x+rnd(-1,1),h.y-2,h.z+rnd(-1,1),rnd(-1,1),-12,rnd(-1,1),.25,.8,2.5,1,1,.85,.5,0,0)}
  else if(h&&Math.hypot(h.x-J.x,h.z-J.z)<300)G.prompt={k:'ui.yb_off',v:{lo:YB_LO,hi:YB_HI},age:0};
  if(J.t>=YB_WAIT+YB_SHOW)ybFinish()}
function ybDay(){const J=ybOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.yb=null;ybMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)ybStart()}
function ybHTML(){const J=ybOf();if(!J&&!CAR.ybN)return'';const K=CAR.ybK||{lit:0,dim:0,spoiled:0};let s=`<div class="item"><b>${th('yb.title')}</b>`+(CAR.ybN?` ${chip(th('yb.n',{a:K.lit,b:K.dim,c:K.spoiled}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('yb.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('yb.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('yb.take'),()=>{ybTake();renderUI()},{k:'ybtake'})+'</div>';
  if(J.t<YB_WAIT)return s+`<p>${th('yb.wait',{s:Math.ceil(YB_WAIT-J.t),lo:YB_LO,hi:YB_HI})}</p></div>`;
  s+=`<p>${th('yb.on',{p:Math.round(J.in/YB_SHOW*100),s:Math.max(0,Math.ceil(YB_WAIT+YB_SHOW-J.t))})}</p>`;return s+B(th('yb.spoil',{cr:nf(J.per*6)}),()=>{ybSpoil();renderUI()},{k:'ybspoil'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ybHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='ybstage')return d2(e,s);drawMesh(MESH.pad,model(e.x,e.y,e.z,e.a,0,0,1.4,1,1),[.3,.25,.2]);
  for(const sd of[-1,1])drawMesh(MESH.crate,model(e.x+Math.cos(e.a)*sd*7,e.y+1.5,e.z-Math.sin(e.a)*sd*7,e.a,0,0,1.2,3,1.2),[.12,.12,.12])}}
