// ---------------------------------------------------------------- night runs: smugglers who only meet after dark, and customs men who can't see much at night either
{const cc=custChance;custChance=function(s){return cc(s)*(1-.55*nightK())}}
const darkOf=()=>CAR&&CAR.dark||null;
function darkMake(){const f=pick(['corv','salt'].filter(x=>FAC[x]));const src=pick(SITES.filter(s=>s.type==='town'&&!(FAC[s.own]&&hostileTo(s.own))));if(!f||!src)return null;
  let p=null;for(let i=0;i<20&&!p;i++){const a=rnd(0,TAU),d=rnd(1800,3800);const x=src.x+Math.cos(a)*d,z=src.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.9||Math.abs(z)>MAPR*.9)continue;if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<s.ro+500))continue;p=landSpot(x,z,60)}if(!p)return null;
  const g=pick(['arms','spirits']),n=3+(Math.random()*4|0);return{f,src:src.id,x:p.x,z:p.z,g,n,pay:Math.round((GOODS[g].p*n*1.6+900+CAR.pilot.lvl*120)/50)*50,patrol:Math.random()<.3,due:CAR.day+2}}
function darkTake(){const o=CAR.darkOff;if(!o||darkOf())return'no';CAR.dark=Object.assign(o,{loaded:false,spawned:false});CAR.darkOff=null;radio('ops','ops.dark_go',{fac:facName(o.f),place:siteName(o.src)});darkMarks();saveCareer();return'ok'}
function darkMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.dark);const D=darkOf();if(!D)return;if(!D.loaded){const s=SITE[D.src];G.marks.push({x:s.x,z:s.z,k:'mark.dark_pick',dark:1})}else G.marks.push({x:D.x,z:D.z,k:'mark.dark_drop',dark:1})}
function darkEnd(why){const D=darkOf();if(!D)return;CAR.dark=null;if(G)G.ents=G.ents.filter(e=>e.grp!=='dark');darkMarks();
  if(why==='done'){money(D.pay);addRep(D.f,6,true);addRep('auth',-1,true);deed('greed',1);addXP(70);CAR.darkN=(CAR.darkN||0)+1;radio('pilot','pilot.dark_paid',{cr:nf(D.pay)});logE('log.dark_done',{fac:facName(D.f),cr:nf(D.pay)})}
  else if(why==='stole'){addRep(D.f,-25,true);postBounty(D.f,D.pay*2,'betray');deed('greed',3);logE('log.dark_stole',{fac:facName(D.f)});radio('ops','ops.dark_stole',{fac:facName(D.f)})}
  else{addRep(D.f,-5,true);logE('log.dark_late',{fac:facName(D.f)})}saveCareer()}
function darkAction(h){const D=darkOf();if(!D||!G||!landedOK(h))return null;
  if(!D.loaded){if(!atTown(h,D.src))return null;return{k:'act.dark_load',v:{count:D.n,what:goodName(D.g)},fn:()=>{const H=holdOf();H[D.g]=(H[D.g]||0)+D.n;D.loaded=true;radio('pilot','pilot.dark_loaded');darkMarks();saveCareer()}}}
  if(Math.hypot(D.x-h.x,D.z-h.z)>40)return null;
  if(nightK()<.5)return{k:'act.dark_wait',fn:()=>{G.prompt={k:'ui.dark_day',age:0}}};
  return{k:'act.dark_hand',v:{count:D.n,what:goodName(D.g)},fn:()=>{const H=holdOf();if((H[D.g]||0)<D.n){G.prompt={k:'ui.dark_short',v:{count:D.n},age:0};return}H[D.g]-=D.n;if(!H[D.g])delete H[D.g];darkEnd('done')}}}
function updDark(dt){const D=darkOf();if(!D||!G)return;if(!G.marks||!G.marks.some(k=>k.dark))darkMarks();const h=HL;if(!h||!h.alive||!D.loaded||!D.patrol||D.spawned)return;
  if(Math.hypot(D.x-h.x,D.z-h.z)<700){D.spawned=true;radio('pilot','pilot.dark_patrol');for(let i=0;i<3;i++){const a=rnd(0,TAU),e=infantry(D.x+Math.cos(a)*rnd(40,90),D.z+Math.sin(a)*rnd(40,90),'e',null);e.fac='auth';e.hunt=1;e.grp='dark';G.ents.push(e)}}}
function darkDay(){const D=darkOf();if(D){if(CAR.day>D.due){const H=holdOf();darkEnd(D.loaded&&(H[D.g]||0)<D.n?'stole':'late')}return}if(CAR.darkOff&&CAR.day>CAR.darkOff.due)CAR.darkOff=null;if(!CAR.darkOff&&CAR.day>2&&Math.random()<.3)CAR.darkOff=darkMake()}
function darkHTML(){const D=darkOf(),o=CAR.darkOff;if(!D&&!o)return'';let h=`<div class="item"><b>${th('dark.title')}</b>`+(CAR.darkN?` ${chip(th('dark.done',{count:CAR.darkN}),'#b7a6ff')}`:'');
  if(D)h+=`<p>${th(D.loaded?'dark.drop':'dark.pick',{place:siteName(D.src),count:D.n,what:goodName(D.g),cr:nf(D.pay)})}</p><p class="small">${th('dark.how')}</p>`;
  else h+=`<p>${th('dark.offer',{fac:facName(o.f),place:siteName(o.src),count:o.n,what:goodName(o.g),cr:nf(o.pay)})}</p>`+B(th('dark.take'),()=>{darkTake();renderUI()},{k:'darkt',cls:'primary'});return h+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+darkHTML()}
