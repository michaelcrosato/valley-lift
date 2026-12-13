// ---------------------------------------------------------------- air show displays: a town puts on a summer show and wants a helicopter display over the crowd. Fly four figures in order (a low fast pass, a pedal turn in the hover, a steep climb, a quick stop) and the judges score each. A clean display pays and makes your name; a poor one is remembered too
const SHW_FIGS=['low','pedal','climb','stop'],SHW_T=30;
const shwOf=()=>CAR&&CAR.shw||null;
function shwMake(){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));const s=pick(T);if(!s)return null;return{site:s.id,per:Math.round((600+CAR.pilot.lvl*40)/50)*50,due:CAR.day+2,st:'wait',fig:0,t:0,sc:[],acc:0,la:null,hold:0,arm:0,stopT:0}}
function shwTake(){const o=CAR.shwOff;if(!o||shwOf())return'no';CAR.shw=o;CAR.shwOff=null;radio('ops','ops.shw_go',{place:siteName(o.site)});shwMarks();saveCareer();return'ok'}
function shwMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.shw2);const J=shwOf();if(!J)return;const s=SITE[J.site];G.marks.push({x:s.x,z:s.z,k:'mark.shw',shw2:1})}
function shwFans(on){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='shwfan');if(!on)return;const J=shwOf();if(!J)return;const s=SITE[J.site];
  for(let i=0;i<14;i++){const a=i/14*TAU*.6+1.2,r=70+(i%3)*4,x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r;G.ents.push({k:'shwfan',x,z,y:terrH(x,z),ry:Math.atan2(x-s.x,z-s.z),c:pick([[.9,.3,.25],[.25,.5,.9],[.95,.8,.2],[.3,.75,.35],[.85,.85,.85]])})}}
function shwScore(v){const J=shwOf();if(!J)return;J.sc.push(Math.round(v));J.fig++;J.t=0;J.acc=0;J.la=null;J.hold=0;J.arm=0;J.stopT=0;
  radio('pilot',v>0?'pilot.shw_fig':'pilot.shw_miss',{n:Math.round(v),fig:t('shw.f_'+SHW_FIGS[J.fig-1])});
  if(v>0&&G)for(const e of G.ents)if(e.k==='shwfan'&&Math.random()<.5)emit(e.x,e.y+2,e.z,rnd(-2,2),rnd(3,6),rnd(-2,2),1.2,.25,.15,pick([1,.3]),pick([.9,.5]),pick([.2,1]),.4,1,4);
  if(J.fig>=SHW_FIGS.length)shwEnd()}
function shwEnd(){const J=shwOf();if(!J)return 0;CAR.shw=null;const s=SITE[J.site];const tot=J.sc.reduce((a,b)=>a+b,0);const pay=J.st==='fly'?Math.round(J.per*tot/400/10)*10:0;
  if(pay)money(pay);if(J.st==='fly'){addXP(10+Math.round(tot/20));if(FAC[s.own])addRep(s.own,tot>=300?2:tot>=150?1:-1,true);if(tot>=300)deed('dare',1);CAR.shwN=(CAR.shwN||0)+1;CAR.shwBest=Math.max(CAR.shwBest||0,tot)}
  else if(FAC[s.own])addRep(s.own,-1,true);
  radio('ops',J.st==='fly'?'ops.shw_done':'ops.shw_none',{n:tot,cr:nf(pay)});logE('log.shw_done',{place:siteName(J.site),n:tot,cr:nf(pay)});shwFans(false);shwMarks();saveCareer();return pay}
function shwAction(h){const J=shwOf();if(!J||!G||J.st!=='wait')return null;const s=SITE[J.site];if(h.onGround||Math.hypot(h.x-s.x,h.z-s.z)>600)return null;
  return{k:'act.shw_start',fn:()=>{J.st='fly';J.fig=0;J.t=0;J.sc=[];radio('pilot','pilot.shw_start');saveCareer()}}}
function updShow(dt){const J=shwOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.shw2))shwMarks();const s=SITE[J.site],h=HL;
  const near=h&&Math.hypot(h.x-s.x,h.z-s.z)<1500;const has=G.ents.some(e=>e.k==='shwfan');if(near&&!has)shwFans(true);
  if(J.st!=='fly'||!h)return;if(!h.alive){J.sc.push(0);shwEnd();return}J.t+=dt;const fig=SHW_FIGS[J.fig];
  const d=Math.hypot(h.x-s.x,h.z-s.z),agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz);
  G.prompt={k:'ui.shw_fig',v:{fig:t('shw.f_'+fig),hint:t('shw.h_'+fig),s:Math.max(0,Math.ceil(SHW_T-J.t))},age:0};
  if(J.t>SHW_T){shwScore(0);return}
  if(fig==='low'){if(d<120&&agl>=8&&agl<=30&&sp>30)shwScore(clamp(100-Math.abs(agl-15)*2-Math.max(0,J.t-15),50,100));return}
  if(fig==='pedal'){const a=heading(h);if(d<300&&sp<4&&agl>=10&&agl<=60){if(J.la!==null){let da=a-J.la;da=Math.atan2(Math.sin(da),Math.cos(da));J.acc+=Math.abs(da)}J.la=a;if(J.acc>=TAU)shwScore(clamp(100-Math.max(0,J.t-10)*3,40,100))}else{J.la=null;if(sp>6)J.acc=0}return}
  if(fig==='climb'){if(d<500&&h.vy>12)J.hold+=dt;else J.hold=0;if(J.hold>=3)shwScore(clamp(100-J.t*2,40,100));return}
  if(fig==='stop'){if(d>400)return;if(sp>30){J.arm=1;J.stopT=0;return}if(J.arm){J.stopT+=dt;if(sp<3&&agl<60)shwScore(clamp(100-Math.max(0,J.stopT-2)*20,40,100))}}}
function shwDay(){const J=shwOf();if(J){if(CAR.day>J.due)shwEnd();return}if(CAR.shwOff&&CAR.day>CAR.shwOff.due)CAR.shwOff=null;const se=seasonOf();
  if(!CAR.shwOff&&CAR.day>3&&(se==='summer'||se==='spring')&&Math.random()<.15)CAR.shwOff=shwMake()}
function shwHTML(){const J=shwOf(),o=CAR.shwOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('shw.title')}</b>`+(CAR.shwN?` ${chip(th('shw.best',{n:CAR.shwBest||0}),'#f6c2e0')}`:'');
  if(J)s+=`<p>${th(J.st==='fly'?'shw.flying':'shw.wait',{place:siteName(J.site),n:J.fig})}</p><p class="small">${th('shw.how')}</p>`;
  else s+=`<p>${th('shw.offer',{place:siteName(o.site),cr:nf(o.per)})}</p><p class="small">${th('shw.how')}</p>`+B(th('shw.take'),()=>{shwTake();renderUI()},{k:'shwt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+shwHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='shwfan')return d2(e,s);drawMesh(MESH.soldier,model(e.x,e.y,e.z,e.ry,0,0,1),e.c)}}
