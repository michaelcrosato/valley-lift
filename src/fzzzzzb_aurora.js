// ---------------------------------------------------------------- northern lights tours: on clear autumn and winter nights the sky can light up green over the valley. Visitors in town pay to be flown far from the town lights, high up, while the lights are dancing. Clouds and storms spoil the view
const arOf=()=>CAR&&CAR.ar||null;
const AR_DARK=1500,AR_ALT=300,AR_FULL=40;
function arMake(){const tw=towns();if(!tw.length)return null;const T=pick(tw),n=2+(Math.random()<.5?1:0);return{town:T.id,n,per:Math.round((70+CAR.pilot.lvl*5)/10)*10,st:'wait',seen:0,due:CAR.day+1}}
function arOffer(){if(arOf())return null;const J=arMake();if(!J)return null;CAR.ar=J;radio('ops','ops.ar_offer',{town:siteName(J.town),count:J.n});arMarks();saveCareer();return J}
function arMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ar2);const J=arOf();if(!J)return;const S=SITE[J.town];if(S)G.marks.push({x:S.x,z:S.z,k:'mark.ar',ar2:1})}
function arBoard(h){const J=arOf();if(!J||J.st!=='wait')return'no';if(h&&freeSeats(h)<J.n)return'seats';J.st='up';radio('pilot','pilot.ar_board');saveCareer();return'ok'}
function arGlow(){const n=typeof nightK==='function'?nightK():0;if(n<.6)return 0;if(wevOn&&(wevOn('storm')||wevOn('fog')))return 0;const t=CAR.dayT||0;return clamp(n*(.55+.45*Math.sin(t*.031)*Math.sin(t*.017+1)),0,1)}
function arDark(h){return !SITES.some(s=>Math.hypot(s.x-h.x,s.z-h.z)<AR_DARK)}
function arHand(){const J=arOf();if(!J||J.st!=='up')return 0;const k=clamp(J.seen/AR_FULL,0,1.25),cr=Math.round(J.per*J.n*(.2+k));money(cr);if(k>=1){addRep('relief',1,true);deed('dare')}
  radio('ops',k>=1?'ops.ar_great':k>0?'ops.ar_some':'ops.ar_none',{cr:nf(cr)});logE('log.ar',{count:J.n,cr:nf(cr)});CAR.ar=null;CAR.arN=(CAR.arN||0)+1;arMarks();saveCareer();return cr}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.ar;return fs(h)-(J&&J.st==='up'?J.n:0)}}
function arAction(h){const J=arOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h)||!atTown(h,J.town))return null;
  if(J.st==='wait')return{k:'act.ar_board',v:{count:J.n},fn:()=>arBoard(h)};if(J.st==='up')return{k:'act.ar_hand',v:{count:J.n},fn:()=>arHand()};return null}
function updAurora(dt){const J=arOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.ar2))arMarks();const g=arGlow(),h=HL;
  if(g>0&&h&&Math.random()<dt*14*g){const a=rnd(0,TAU),r=rnd(500,1400);emit(h.x+Math.cos(a)*r,h.y+rnd(350,650),h.z+Math.sin(a)*r,rnd(-2,2),rnd(-1,1),rnd(-2,2),4,40,90,.25,.95,.55,.1,2,0)}
  if(J.st!=='up'||!h||h.onGround)return;const agl=h.y-Math.max(terrH(h.x,h.z),WATER);
  if(g<=0){if(!G.prompt)G.prompt={k:'ui.ar_wait',age:0};return}if(!arDark(h)){if(!G.prompt)G.prompt={k:'ui.ar_dark',age:0};return}if(agl<AR_ALT){if(!G.prompt)G.prompt={k:'ui.ar_climb',age:0};return}
  J.seen+=dt*g;if(!G.prompt)G.prompt={k:'ui.ar_seen',v:{p:Math.round(clamp(J.seen/AR_FULL,0,1)*100)},age:0}}
function arDay(){const J=arOf();if(J){if(J.st==='wait'&&CAR.day>J.due){CAR.ar=null;arMarks();saveCareer()}return}const se=seasonOf&&seasonOf();if(se!=='autumn'&&se!=='winter')return;if(CAR.day>4&&Math.random()<.06)arOffer()}
function arHTML(){const J=arOf();if(!J&&!CAR.arN)return'';let s=`<div class="item"><b>${th('ar.title')}</b>`+(CAR.arN?` ${chip(th('ar.n',{count:CAR.arN}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('ar.none')}</p></div>`;if(J.st==='wait')return s+`<p>${th('ar.wait',{town:siteName(J.town),count:J.n,cr:nf(J.per)})}</p></div>`;
  return s+`<p>${th('ar.up',{town:siteName(J.town),p:Math.round(clamp(J.seen/AR_FULL,0,1)*100)})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+arHTML()}
