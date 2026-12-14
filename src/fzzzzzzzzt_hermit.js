// ---------------------------------------------------------------- the hermit: an old prospector lives alone on a high ridge and fires warning shots at any aircraft that comes close. The family pays for supply crates, dropped by parachute from upwind so the wind carries them onto the ridge. A land company pays more to have the old prospector frightened off the claim
const zgOf=()=>CAR&&CAR.zg||null;
const ZG_MIN=2000,ZG_MAX=4000,ZG_N=3,ZG_SHOOT=150,ZG_FAR=600,ZG_UP=60,ZG_V=2,ZG_HOLD=3,ZG_FALL=4,ZG_HIT=30,ZG_DMG=2,ZG_HARASS=60,ZG_HLO=20,ZG_HHI=60,ZG_HT=6,ZG_LIMIT=900;
function zgMake(){const tw=towns();for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;let cx=0,cz=0,ch=-1e9;
    for(let i=0;i<120;i++){const a=Math.random()*TAU,r=rnd(ZG_MIN,ZG_MAX),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.9||Math.abs(z)>MAPR*.9)continue;const g=terrH(x,z);if(g>ch){ch=g;cx=x;cz=z}}
    if(ch<WATER+10||tw.some(o=>Math.hypot(o.x-cx,o.z-cz)<800))continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,x:cx,z:cz,g:ch,own:FACS.includes(own)?own:null,st:'offer',t:0,hold:0,w:[0,0],C:[],got:0,lost:0,shot:0,deal:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function zgStart(){if(zgOf())return null;const J=zgMake();if(!J)return null;CAR.zg=J;radio('ops','ops.zg_call',{town:siteName(J.town)});zgMarks();saveCareer();return J}
function zgTake(){const J=zgOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;let W=windV(),s=Math.hypot(W[0],W[1]);if(s<3){const a=Math.random()*TAU,m=rnd(3,5);W=[Math.cos(a)*m,Math.sin(a)*m]}J.w=W;
  radio('ops','ops.zg_take',{n:ZG_N,d:dirWord(-W[0],-W[1]),s:Math.round(Math.hypot(W[0],W[1])),r:ZG_SHOOT});zgEnts();zgMarks();saveCareer();return'ok'}
function zgMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zg2);const J=zgOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.zg_town',zg2:1});return}G.marks.push({x:J.x,z:J.z,k:'mark.zg_cabin',zg2:1})}
function zgEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='zgcabin');const J=zgOf();if(!J||J.st!=='on')return;G.ents.push({k:'zgcabin',x:J.x,y:J.g,z:J.z})}
function zgDeal(){const J=zgOf();if(!J||J.st!=='on'||J.deal)return'no';J.deal=1;J.hold=0;radio('ops','ops.zg_deal',{cr:nf(J.per*6),s:ZG_HT});saveCareer();return'ok'}
function zgFinish(){const J=zgOf();if(!J)return;if(J.got>=2){let cr=J.per*2*J.got;if(!J.shot)cr+=J.per;money(cr);addXP(12);deed('mercy',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.zg_fed',{cr:nf(cr),n:J.got});logE('log.zg_fed',{cr:nf(cr)});zgEnd('fed');return}
  const cr=J.per*J.got;if(cr)money(cr);if(J.own)addRep(J.own,-1,true);radio('ops','ops.zg_short',{cr:nf(cr),n:J.got});zgEnd('short')}
function zgEvict(){const J=zgOf();if(!J)return;const cr=J.per*6;money(cr);deed('greed',1);deed('ruth',1);if(J.own)addRep(J.own,-3,true);radio('ops','ops.zg_evicted',{cr:nf(cr)});logE('log.zg_evicted',{cr:nf(cr)});zgEnd('evicted')}
function zgEnd(how){const J=zgOf();if(!J)return;if(how==='late')radio('ops','ops.zg_late');CAR.zgN=(CAR.zgN||0)+1;CAR.zgK=CAR.zgK||{fed:0,short:0,late:0,evicted:0};if(CAR.zgK[how]!=null)CAR.zgK[how]++;CAR.zg=null;if(G)G.ents=G.ents.filter(e=>e.k!=='zgcabin');zgMarks();saveCareer()}
function updHermit(dt){const J=zgOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='zgcabin'))zgEnts();if(!G.marks.some(k=>k.zg2))zgMarks();J.t+=dt;
  if(J.t>ZG_LIMIT){if(J.own)addRep(J.own,-1,true);zgEnd('late');return}
  for(let i=J.C.length-1;i>=0;i--){const c=J.C[i];c.x+=J.w[0]*dt;c.z+=J.w[1]*dt;c.y-=ZG_FALL*dt;if(c.y<=terrH(c.x,c.z)){J.C.splice(i,1);const ok=Math.hypot(c.x-J.x,c.z-J.z)<ZG_HIT;if(ok)J.got++;else J.lost++;
      radio('pilot',ok?'pilot.zg_hit':'pilot.zg_miss',{n:ZG_N-J.got-J.lost});if(J.got+J.lost>=ZG_N){zgFinish();return}}}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround){J.hold=0;return}const d=Math.hypot(h.x-J.x,h.z-J.z),up=h.y-J.g,v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(d<ZG_SHOOT&&up<ZG_SHOOT){hurt(h,ZG_DMG*dt,'gun');J.shot=1;if(Math.random()<dt*4)emit(J.x,J.g+2,J.z,(h.x-J.x)/d*60,(h.y-J.g-2)/d*60,(h.z-J.z)/d*60,.4,.2,.4,1,.9,.5,0,0,0)}
  if(J.deal){if(d<ZG_HARASS&&up>=ZG_HLO&&up<=ZG_HHI){J.hold+=dt;G.prompt={k:'ui.zg_harass',v:{s:Math.max(0,Math.ceil(ZG_HT-J.hold))},age:0};if(J.hold>=ZG_HT){zgEvict();return}}else J.hold=0;return}
  if(d<ZG_SHOOT&&up<ZG_SHOOT){J.hold=0;G.prompt={k:'ui.zg_shots',v:{},age:0};return}
  const can=J.C.length===0&&J.got+J.lost<ZG_N;if(can&&d>=ZG_SHOOT&&d<=ZG_FAR&&up>=ZG_UP&&v<ZG_V){J.hold+=dt;G.prompt={k:'ui.zg_drop',v:{s:Math.max(0,Math.ceil(ZG_HOLD-J.hold))},age:0};
    if(J.hold>=ZG_HOLD){J.hold=0;J.C.push({x:h.x,y:h.y-3,z:h.z});radio('pilot','pilot.zg_away')}}
  else{J.hold=0;if(d<ZG_FAR*2)G.prompt={k:J.C.length?'ui.zg_fall':'ui.zg_line',v:{d:dirWord(-J.w[0],-J.w[1]),s:Math.round(Math.hypot(J.w[0],J.w[1])),up:ZG_UP},age:0}}}
function zgDay(){const J=zgOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.zg=null;zgMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)zgStart()}
function zgHTML(){const J=zgOf();if(!J&&!CAR.zgN)return'';const K=CAR.zgK||{fed:0,short:0,late:0,evicted:0};let s=`<div class="item"><b>${th('zg.title')}</b>`+(CAR.zgN?` ${chip(th('zg.n',{a:K.fed,b:K.short+K.late,c:K.evicted}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('zg.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('zg.offer',{town:siteName(J.town),cr:nf(J.per*6)})}</p>`+B(th('zg.take'),()=>{zgTake();renderUI()},{k:'zgtake'})+'</div>';
  s+=`<p>${th(J.deal?'zg.deal_on':'zg.on',{a:J.got,b:J.lost,n:ZG_N,s:Math.max(0,Math.ceil(ZG_LIMIT-J.t))})}</p>`;return J.deal?s+'</div>':s+B(th('zg.deal',{cr:nf(J.per*6)}),()=>{zgDeal();renderUI()},{k:'zgdeal'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+zgHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='zgcabin')return d2(e,s);const J=zgOf();if(!J)return;drawMesh(MESH.house,model(e.x,e.y,e.z,.7,0,0,.6,.6,.6),[.5,.38,.28]);
  for(const c of J.C){drawMesh(MESH.crate,model(c.x,c.y,c.z,0,0,0,.8,.8,.8),[.6,.5,.3]);drawMesh(MESH.ball,model(c.x,c.y+5,c.z,0,0,0,2.5,1,2.5),[.95,.95,.92])}}}
