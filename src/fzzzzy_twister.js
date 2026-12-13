// ---------------------------------------------------------------- twisters: in spring and summer a funnel can drop out of a storm and track across the valley toward a town. Get there first and land to sound the warning. A storm-chasing crew will pay to be flown alongside it, close enough to film but not so close that it pulls you in
const tnOf=()=>CAR&&CAR.tn||null;
const TN_PULL=320,TN_CORE=70;
function tnMake(){const tw=towns();if(!tw.length)return null;const T=pick(tw);for(let i=0;i<12;i++){const a=rnd(0,TAU),d=rnd(2600,3400),x=T.x+Math.cos(a)*d,z=T.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.9||Math.abs(z)>MAPR*.9)continue;
    return{town:T.id,x,z,life:rnd(330,420),warned:0,hit:0,ch:null,per:Math.round((180+CAR.pilot.lvl*10)/10)*10}}return null}
function tnStart(){if(tnOf())return null;const J=tnMake();if(!J)return null;CAR.tn=J;radio('ops','ops.tn_call',{town:siteName(J.town)});tnMarks();if(G)G.tnSp=0;saveCareer();return J}
function tnMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.tn2);const J=tnOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.tn',tn2:1});if(!J.warned&&!J.hit){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.tn_warn',tn2:1})}}
function tnSpawn(){if(!G)return;G.tnSp=1;G.ents=G.ents.filter(e=>e.k!=='tnfunnel');const J=tnOf();if(J)G.ents.push({k:'tnfunnel',x:J.x,z:J.z,y:terrH(J.x,J.z),spin:0})}
function tnWarn(){const J=tnOf();if(!J||J.warned||J.hit)return'no';J.warned=1;money(J.per);addRep('relief',2,true);deed('dare');radio('ops','ops.tn_warned',{town:siteName(J.town),cr:nf(J.per)});logE('log.tn_warned',{town:siteName(J.town)});tnMarks();saveCareer();return'ok'}
function tnChase(h){const J=tnOf();if(!J||J.ch)return'no';if(h&&freeSeats(h)<2)return'seats';J.ch={film:0,back:0};radio('pilot','pilot.tn_chasers');saveCareer();return'ok'}
function tnChHand(){const c=CAR.tnCh;if(!c)return 0;const cr=Math.round(c.per*clamp(c.film/20,0,1.5));if(cr>0){money(cr);addXP(30)}radio('ops','ops.tn_film',{cr:nf(cr)});logE('log.tn_film',{cr:nf(cr)});CAR.tnCh=null;saveCareer();return cr}
function tnEnd(){const J=tnOf();if(!J)return;if(J.ch)CAR.tnCh={film:J.ch.film,per:J.per};CAR.tn=null;CAR.tnN=(CAR.tnN||0)+1;radio('ops','ops.tn_gone');tnMarks();tnSpawn();saveCareer()}
function tnAction(h){if(!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;const J=tnOf();
  if(J&&!J.warned&&!J.hit&&atTown(h,J.town))return{k:'act.tn_warn',v:{},fn:()=>tnWarn()};
  if(CAR.tnCh&&where()==='base')return{k:'act.tn_film',v:{},fn:()=>tnChHand()};return null}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.tn;return fs(h)-((J&&J.ch)||(CAR&&CAR.tnCh)?2:0)}}
function updTwister(dt){const J=tnOf();if(!J||!G||state!=='play')return;if(!G.tnSp)tnSpawn();J.life-=dt;const T=SITE[J.town];
  if(T){const dx=T.x-J.x,dz=T.z-J.z,d=Math.hypot(dx,dz)||1,v=J.hit?11:9;J.x+=(dx/d*v+Math.sin(J.life*.05)*3)*dt;J.z+=(dz/d*v+Math.cos(J.life*.04)*3)*dt;
    if(!J.hit&&d<250){J.hit=1;if(J.warned){radio('ops','ops.tn_safe',{town:siteName(J.town)})}else{addRep('relief',-1,true);radio('ops','ops.tn_hit',{town:siteName(J.town)});logE('log.tn_hit',{town:siteName(J.town)})}tnMarks()}}
  const e=G.ents.find(e=>e.k==='tnfunnel');if(e){e.x=J.x;e.z=J.z;e.y=terrH(J.x,J.z);e.spin+=dt*4}const m=G.marks.find(k=>k.tn2&&k.k==='mark.tn');if(m){m.x=J.x;m.z=J.z}
  if(Math.random()<dt*20)emit(J.x+rnd(-20,20),terrH(J.x,J.z)+rnd(0,60),J.z+rnd(-20,20),rnd(-6,6),rnd(4,10),rnd(-6,6),1.5,3,8,.45,.4,.36,.5,2,-.2);
  const h=HL;if(h&&h.kind==='heli'&&!h.onGround){const dx=J.x-h.x,dz=J.z-h.z,d=Math.hypot(dx,dz)||1;
    if(d<TN_PULL){const a=(1-d/TN_PULL)*16;h.vx+=(dx/d*a-dz/d*a*.7)*dt;h.vz+=(dz/d*a+dx/d*a*.7)*dt;if(d<TN_CORE)hurt(h,dt*12,'storm');G.prompt={k:'ui.tn_pull',age:0}}
    if(J.ch&&d>=150&&d<=450){J.ch.film+=dt;if(!G.prompt)G.prompt={k:'ui.tn_film',v:{s:Math.floor(J.ch.film)},age:0}}}
  if(J.life<=0)tnEnd()}
function tnDay(){if(tnOf())return;const se=seasonOf&&seasonOf();if(se!=='spring'&&se!=='summer')return;if(CAR.day>6&&Math.random()<.035)tnStart()}
function tnHTML(){const J=tnOf(),c=CAR.tnCh;if(!J&&!c&&!CAR.tnN)return'';let s=`<div class="item"><b>${th('tn.title')}</b>`+(CAR.tnN?` ${chip(th('tn.n',{count:CAR.tnN}),'#b8f0a0')}`:'');
  if(c)return s+`<p>${th('tn.back',{s:Math.floor(c.film)})}</p></div>`;if(!J)return s+`<p>${th('tn.none')}</p></div>`;
  s+=`<p>${th(J.warned?'tn.warned':J.hit?'tn.hit':'tn.go',{town:siteName(J.town)})}</p>`;
  if(!J.ch)s+=`<p>${th('tn.chase_offer',{cr:nf(J.per)})}</p>`+B(th('tn.chase'),()=>{if(tnChase(HL)==='seats')toast(t('tn.seats'));renderUI()},{k:'tnch'});else s+=`<p>${th('tn.filming',{s:Math.floor(J.ch.film)})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+tnHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='tnfunnel')return d2(e,s);for(let i=0;i<9;i++){const r=3+i*i*.55;drawMesh(MESH.drum,model(e.x+Math.sin(e.spin+i)*i*.8,e.y+i*14,e.z+Math.cos(e.spin+i)*i*.8,e.spin*(1+i*.1),0,0,r,7,r),[.42,.4,.38])}}}
