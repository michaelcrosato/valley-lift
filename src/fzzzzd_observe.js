// ---------------------------------------------------------------- ceasefire observers: the relief people send two neutral observers to walk the line between two outfits that are shooting at each other. Fly them in cold: one shot from your guns and they call it off. Land at each post and hold while they look around, and be ready to leave if the post in the middle gets hot
const OB_HOLD=10,OB_R=60;
const obOf=()=>CAR&&CAR.ob||null;
function obMake(){const S=SITES.filter(s=>s.type!=='base'&&FAC[s.own]&&s.own!=='relief'&&s.own!=='you');for(let i=0;i<40;i++){const a=pick(S),b=pick(S);if(!a||!b||a.own===b.own)continue;const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<800||d>3200)continue;
    const m=landSpot((a.x+b.x)/2,(a.z+b.z)/2,rnd(40,200));if(!m)continue;const pa=landSpot(a.x,a.z,rnd(60,140))||{x:a.x,z:a.z+60},pb=landSpot(b.x,b.z,rnd(60,140))||{x:b.x,z:b.z+60};
    return{fa:a.own,fb:b.own,sa:a.id,sb:b.id,posts:[{x:pa.x,z:pa.z,site:a.id},{x:m.x,z:m.z,mid:1},{x:pb.x,z:pb.z,site:b.id}],i:0,t:0,hot:0,aboard:0,broken:0,per:Math.round((900+CAR.pilot.lvl*60)/50)*50,due:CAR.day+1}}return null}
function obTake(){const o=CAR.obOff;if(!o||obOf())return'no';o.due=CAR.day+2;CAR.ob=o;CAR.obOff=null;radio('fac:relief','ops.ob_go',{a:facName(o.fa),b:facName(o.fb)});obMarks();saveCareer();return'ok'}
function obMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ob2);const J=obOf();if(!J||!J.aboard||J.broken)return;const p=J.posts[J.i];if(p)G.marks.push({x:p.x,z:p.z,k:p.mid?'mark.ob_mid':'mark.ob_post',ob2:1});else{const B=SITE.base;G.marks.push({x:B.x,z:B.z,k:'mark.ob_home',ob2:1})}}
function obEnd(ok){const J=obOf();if(!J)return 0;CAR.ob=null;let pay=0;if(ok){pay=J.per;money(pay);addXP(14);addRep('relief',3,true);addRep(J.fa,1,true);addRep(J.fb,1,true);deed('mercy');CAR.obN=(CAR.obN||0)+1}
  else{addRep('relief',J.broken?-4:-2,true)}radio('fac:relief',ok?'ops.ob_paid':J.broken?'ops.ob_broken':'ops.ob_late',{cr:nf(pay)});logE(ok?'log.ob_done':'log.ob_fail',{a:facName(J.fa),b:facName(J.fb),cr:nf(pay)});obMarks();saveCareer();return pay}
function obShot(){const J=obOf();if(!J||!J.aboard||J.broken)return;J.broken=1;radio('pilot','pilot.ob_shot');obEnd(false)}
{const fg=fireGun;fireGun=function(h){const r=fg.apply(this,arguments);if(h===HL)obShot();return r}}
{const fr=fireRocket;fireRocket=function(h){const r=fr.apply(this,arguments);if(h===HL)obShot();return r}}
{const fs=freeSeats;freeSeats=function(h){return fs(h)-(CAR&&CAR.ob&&CAR.ob.aboard?2:0)}}
function obAction(h){const J=obOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h)||where()!=='base')return null;
  if(!J.aboard)return{k:'act.ob_board',fn:()=>{if(freeSeats(h)<2){G.prompt={k:'ui.tour_seats',age:0};return}J.aboard=1;radio('pilot','pilot.ob_board');obMarks();saveCareer()}};
  if(J.i>=J.posts.length)return{k:'act.ob_home',fn:()=>obEnd(true)};return null}
function updObs(dt){const J=obOf();if(!J||!G||state!=='play'||!J.aboard)return;if(!G.marks.some(k=>k.ob2))obMarks();const h=HL;if(!h||!h.alive)return;const p=J.posts[J.i];if(!p)return;
  const near=Math.hypot(h.x-p.x,h.z-p.z)<OB_R;
  if(near&&h.onGround){if(J.t===0){J.hot=p.mid&&Math.random()<.35?1:0;radio('pilot',J.hot?'pilot.ob_hot':'pilot.ob_look')}J.t+=dt;
    if(J.hot&&Math.random()<dt){hurt(h,(h.S.hull||100)*.025,'hard');emit(p.x+rnd(-40,40),terrH(p.x,p.z)+1,p.z+rnd(-40,40),0,3,0,.6,.3,.8,1,.7,.3,.4,3,.3)}
    G.prompt={k:J.hot?'ui.ob_hot':'ui.ob_hold',v:{n:Math.min(99,Math.round(J.t/OB_HOLD*100))},age:0};if(J.t>=OB_HOLD){obNext(J)}}
  else if(J.t>0&&!h.onGround){if(J.hot&&J.t>=OB_HOLD/2){radio('pilot','pilot.ob_enough');obNext(J)}else J.t=0}}
function obNext(J){J.i++;J.t=0;J.hot=0;radio('pilot',J.i>=J.posts.length?'pilot.ob_last':'pilot.ob_next');obMarks();saveCareer()}
function obDay(){const J=obOf();if(J){if(CAR.day>J.due)obEnd(false);return}if(CAR.obOff&&CAR.day>CAR.obOff.due)CAR.obOff=null;if(!CAR.obOff&&CAR.day>3&&standing('relief')!=='hostile'&&Math.random()<.1)CAR.obOff=obMake()}
function obHTML(){const J=obOf(),o=CAR.obOff;if(!J&&!o)return'';const X=J||o;let s=`<div class="item"><b>${th('ob.title')}</b>`+(CAR.obN?` ${chip(th('ob.n',{count:CAR.obN}),'#c8ffe8')}`:'');
  if(J)s+=`<p>${th(!J.aboard?'ob.board':J.i>=J.posts.length?'ob.home':'ob.on',{a:facName(X.fa),b:facName(X.fb),n:J.i+1,count:J.posts.length})}</p><p class="small">${th('ob.how',{s:OB_HOLD})}</p>`;
  else s+=`<p>${th('ob.offer',{a:facName(X.fa),b:facName(X.fb),cr:nf(o.per)})}</p><p class="small">${th('ob.how',{s:OB_HOLD})}</p>`+B(th('ob.take'),()=>{obTake();renderUI()},{k:'obt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+obHTML()}
