// ---------------------------------------------------------------- power line patrol: fly slowly along the wires between two towns, find the broken insulators and the fallen trees, and set a repair crew down beside each fault
const LN_N=8;
const lnOf=()=>CAR&&CAR.ln||null;
function lnMake(){const ts=SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own)));if(ts.length<2)return null;let a=null,b=null;
  for(let i=0;i<30&&!b;i++){a=pick(ts);const near=ts.filter(x=>x!==a&&Math.hypot(x.x-a.x,x.z-a.z)>900&&Math.hypot(x.x-a.x,x.z-a.z)<2600);if(near.length)b=pick(near)}if(!b)return null;
  const pts=[];for(let i=1;i<=LN_N;i++){const k=i/(LN_N+1);pts.push({x:a.x+(b.x-a.x)*k+rnd(-30,30),z:a.z+(b.z-a.z)*k+rnd(-30,30),seen:false,bad:false,fixed:false})}
  const nb=2+(Math.random()*2|0);for(const p of lnShuf(pts.slice()).slice(0,nb))p.bad=pick(['ins','tree','wire']);
  return{a:a.id,b:b.id,pts,pay:Math.round((700+CAR.pilot.lvl*50)/50)*50,fixPay:250,due:CAR.day+2,crew:false}}
function lnShuf(A){for(let i=A.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[A[i],A[j]]=[A[j],A[i]]}return A}
function lnMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ln);const L=lnOf();if(!L)return;const nx=L.pts.find(p=>!p.seen);if(nx)G.marks.push({x:nx.x,z:nx.z,k:'mark.ln_next',ln:1});
  for(const p of L.pts)if(p.seen&&p.bad&&!p.fixed)G.marks.push({x:p.x,z:p.z,k:'mark.ln_fault',ln:1})}
function lnTake(){const o=CAR.lnOff;if(!o||lnOf())return'no';CAR.ln=o;CAR.lnOff=null;radio('ops','ops.ln_go',{a:siteName(o.a),b:siteName(o.b)});lnMarks();saveCareer();return'ok'}
const lnStat=L=>({seen:L.pts.filter(p=>p.seen).length,bad:L.pts.filter(p=>p.seen&&p.bad).length,fixed:L.pts.filter(p=>p.fixed).length});
function lnEnd(why){const L=lnOf();if(!L)return;CAR.ln=null;lnMarks();const S=lnStat(L);if(why==='late'&&!S.seen){logE('log.ln_late',{a:siteName(L.a),b:siteName(L.b)});return saveCareer()}
  const pay=Math.round(L.pay*S.seen/LN_N/10)*10+S.fixed*L.fixPay;money(pay);addXP(30+S.seen*5+S.fixed*15);for(const id of [L.a,L.b]){const s=SITE[id];if(FAC[s.own])addRep(s.own,1+S.fixed,true)}
  CAR.lnN=(CAR.lnN||0)+1;if(S.fixed)CAR.lnLit={a:L.a,b:L.b,until:CAR.day+4};radio('pilot','pilot.ln_paid',{cr:nf(pay)});logE('log.ln_done',{a:siteName(L.a),b:siteName(L.b),count:S.fixed,cr:nf(pay)});saveCareer()}
function updLine(dt){const L=lnOf();if(!L||!G||state!=='play')return;if(!G.marks||!G.marks.some(k=>k.ln))lnMarks();
  G.lnT=(G.lnT||0)-dt;if(G.lnT<=0){G.lnT=.25;for(const p of L.pts)if(p.seen&&p.bad==='wire'&&!p.fixed){const y=terrH(p.x,p.z)+12;for(let i=0;i<3;i++)emit(p.x,y,p.z,rnd(-3,3),rnd(1,4),rnd(-3,3),.3,.4,.8,1,.85,.4,.6,2,1.5)}}
  const h=HL;if(!h||!h.alive||h.kind!=='heli'||h.onGround)return;const sp=Math.hypot(h.vx,h.vz);
  for(const p of L.pts){if(p.seen)continue;const d=Math.hypot(p.x-h.x,p.z-h.z);if(d>60)continue;const agl=h.y-terrH(p.x,p.z);
    if(d<35&&agl<60&&sp<25){p.seen=true;SFX.ok&&SFX.ok();radio('pilot',p.bad?'pilot.ln_bad_'+p.bad:'pilot.ln_ok');lnMarks();if(L.pts.every(q=>q.seen))radio('ops','ops.ln_all',{count:lnStat(L).bad});saveCareer()}
    else G.prompt={k:sp>=25?'ui.ln_slow':'ui.ln_close',age:0};return}}
function lnAction(h){const L=lnOf();if(!L||!G||!landedOK(h))return null;
  if(!L.crew&&freeSeats(h)>=2&&L.pts.some(p=>!p.seen||(p.bad&&!p.fixed))&&(atTown(h,L.a)||atTown(h,L.b))){return{k:'act.ln_crew',fn:()=>{L.crew=true;radio('pilot','pilot.ln_crew');saveCareer()}}}
  if(L.crew)for(const p of L.pts)if(p.seen&&p.bad&&!p.fixed&&Math.hypot(p.x-h.x,p.z-h.z)<40)return{k:'act.ln_fix',v:{what:t('ln.f_'+p.bad)},fn:()=>{p.fixed=true;SFX.ok&&SFX.ok();radio('pilot','pilot.ln_fixed');lnMarks();saveCareer()}};
  const S=lnStat(L);if(S.seen===LN_N&&(atTown(h,L.a)||atTown(h,L.b)))return{k:'act.ln_report',v:{count:S.bad-S.fixed},fn:()=>lnEnd('done')};return null}
function lnDay(){const L=lnOf();if(L){if(CAR.day>L.due)lnEnd('late');return}if(CAR.lnLit&&CAR.day>CAR.lnLit.until)CAR.lnLit=null;if(CAR.lnOff&&CAR.day>CAR.lnOff.due)CAR.lnOff=null;
  if(!CAR.lnOff&&CAR.day>1&&Math.random()<(wevOn('storm')?.45:.2))CAR.lnOff=lnMake()}
{const f=midPrice;midPrice=function(s,g){let k=f(s,g);const c=CAR&&CAR.lnLit;if(c&&s&&(s.id===c.a||s.id===c.b)&&(g==='meds'||g==='parts'))k*=.9;return k}}
function lnHTML(){const L=lnOf(),o=CAR.lnOff;if(!L&&!o)return'';let s=`<div class="item"><b>${th('ln.title')}</b>`+(CAR.lnN?` ${chip(th('ln.done_n',{count:CAR.lnN}),'#b7f0b7')}`:'');
  if(L){const S=lnStat(L);s+=`<p>${th('ln.on',{a:siteName(L.a),b:siteName(L.b),n:S.seen,of:LN_N,count:S.bad,fixed:S.fixed})}</p><p class="small">${th(L.crew?'ln.crew_on':'ln.crew_off')}</p><p class="small">${th('ln.how')}</p>`}
  else s+=`<p>${th('ln.offer',{a:siteName(o.a),b:siteName(o.b),cr:nf(o.pay)})}</p>`+B(th('ln.take'),()=>{lnTake();renderUI()},{k:'lnt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+lnHTML()}
