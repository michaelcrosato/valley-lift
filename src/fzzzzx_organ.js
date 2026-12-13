// ---------------------------------------------------------------- organ runs: a donor organ is ready at one town's clinic and a patient waits at another. The cooler keeps it alive only so long, and less on hot days. Fly it across fast. Once it is aboard, a private clinic will offer you far more to bring it to them instead
const ogOf=()=>CAR&&CAR.og||null;
function ogMake(){const tw=towns();if(tw.length<2)return null;for(let i=0;i<12;i++){const A=pick(tw),Z=pick(tw);if(A===Z)continue;const d=Math.hypot(A.x-Z.x,A.z-Z.z);if(d<1500)continue;
    const hot=seasonOf&&seasonOf()==='summer'?.85:1,lim=Math.round((d/40*1.6+90+Math.hypot(A.x-SITE.base.x,A.z-SITE.base.z)/45)*hot);
    const f=pick(FACS.filter(x=>x!=='relief'&&FAC[x]));return{from:A.id,to:Z.id,t:lim,lim,per:Math.round((300+CAR.pilot.lvl*18)/10)*10,f,st:'go'}}return null}
function ogStart(){if(ogOf())return null;const J=ogMake();if(!J)return null;CAR.og=J;radio('ops','ops.og_call',{from:siteName(J.from),to:siteName(J.to),s:Math.round(J.t)});ogMarks();saveCareer();return J}
function ogMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.og2);const J=ogOf();if(!J)return;const S=SITE[J.st==='go'?J.from:J.to];if(S)G.marks.push({x:S.x,z:S.z,k:J.st==='go'?'mark.og_from':'mark.og_to',og2:1})}
function ogLoad(){const J=ogOf();if(!J||J.st!=='go')return'no';J.st='carry';radio('pilot','pilot.og_aboard',{fac:facName(J.f),cr:nf(J.per*3)});ogMarks();saveCareer();return'ok'}
function ogHand(){const J=ogOf();if(!J||J.st!=='carry')return 0;const k=clamp(J.t/J.lim,0,1),cr=Math.round(J.per*(1+k*.6));money(cr);addRep('relief',2,true);deed('mercy');
  radio('ops','ops.og_done',{to:siteName(J.to),cr:nf(cr)});logE('log.og_done',{to:siteName(J.to),cr:nf(cr)});ogClose();return cr}
function ogSell(){const J=ogOf();if(!J||J.st!=='carry')return'no';if(where()!=='base')return'base';const cr=J.per*3;money(cr);addRep('relief',-4,true);addRep(J.f,2,true);
  radio('ops','ops.og_sold',{fac:facName(J.f),to:siteName(J.to)});logE('log.og_sold',{cr:nf(cr)});ogClose();return'ok'}
function ogFail(){const J=ogOf();if(!J)return;addRep('relief',J.st==='carry'?-2:-1,true);radio('ops','ops.og_fail',{to:siteName(J.to)});logE('log.og_fail');ogClose()}
function ogClose(){CAR.og=null;CAR.ogN=(CAR.ogN||0)+1;ogMarks();saveCareer()}
function ogAction(h){const J=ogOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(J.st==='go'&&atTown(h,J.from))return{k:'act.og_load',v:{},fn:()=>ogLoad()};
  if(J.st==='carry'&&atTown(h,J.to))return{k:'act.og_hand',v:{},fn:()=>ogHand()};return null}
function updOrgan(dt){const J=ogOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.og2))ogMarks();J.t-=dt;if(J.t<=0){ogFail();return}
  const h=HL;if(J.st==='carry'&&h&&!h.onGround&&!G.prompt)G.prompt={k:'ui.og_time',v:{s:Math.ceil(J.t)},age:0}}
function ogDay(){if(ogOf())return;if(CAR.day>5&&Math.random()<.04)ogStart()}
function ogHTML(){const J=ogOf();if(!J&&!CAR.ogN)return'';let s=`<div class="item"><b>${th('og.title')}</b>`+(CAR.ogN?` ${chip(th('og.n',{count:CAR.ogN}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('og.none')}</p></div>`;const sec=Math.ceil(J.t);
  if(J.st==='go')return s+`<p>${th('og.go',{from:siteName(J.from),to:siteName(J.to),s:sec})}</p></div>`;
  return s+`<p>${th('og.carry',{to:siteName(J.to),s:sec})}</p><p>${th('og.offer',{fac:facName(J.f),cr:nf(J.per*3)})}</p>`+B(th('og.sell'),()=>{if(ogSell()==='base')toast(t('og.at_base'));renderUI()},{k:'ogsell'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ogHTML()}
