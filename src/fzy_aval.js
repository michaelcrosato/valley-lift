// ---------------------------------------------------------------- avalanches: winter slides bury travellers; sweep low for their beacons, land on the strongest signal and dig
const avOf=()=>CAR&&CAR.aval||null;const AV_LIFE=900;
function avSpot(){let best=null,bh=-1;for(let i=0;i<120;i++){const x=rnd(-MAPR*.8,MAPR*.8),z=rnd(-MAPR*.8,MAPR*.8),y=terrH(x,z);if(y<95)continue;const sl=Math.abs(terrH(x+20,z)-y)+Math.abs(terrH(x,z+20)-y);if(sl<4||sl>26)continue;if(y>bh&&SITES.some(s=>s.type==='town'&&Math.hypot(s.x-x,s.z-z)<3200)){bh=y;best={x,z}}}return best}
function avStart(){if(avOf())return null;const p=avSpot();if(!p)return null;const n=1+(Math.random()*3|0);const vics=[];for(let i=0;i<n;i++){const a=rnd(0,TAU),d=rnd(8,70);vics.push({x:p.x+Math.cos(a)*d,z:p.z+Math.sin(a)*d,dug:0,alive:0})}
  CAR.aval={x:p.x,z:p.z,day:CAR.day,t:0,vics,aboard:0,saved:0,lost:0};const s=SITES.filter(x=>x.type==='town').sort((a,b)=>dist2(a,p)-dist2(b,p))[0];CAR.aval.site=s?s.id:null;
  radio('ops','ops.av_slide',{place:s?siteName(s.id):'',count:n});logE('log.av_slide',{count:n});avMarks();return CAR.aval}
function avMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.av);const A=avOf();if(!A)return;if(A.vics.some(v=>!v.dug))G.marks.push({x:A.x,z:A.z,k:'mark.av',av:1});if(A.aboard)for(const s of medHosp())G.marks.push({x:s.x,z:s.z,k:'mark.av_drop',av:1})}
const avNear=(h,A)=>{let b=null,bd=1e9;for(const v of A.vics){if(v.dug)continue;const d=Math.hypot(v.x-h.x,v.z-h.z);if(d<bd){bd=d;b=v}}return b?{v:b,d:bd}:null};
const avSig=d=>clamp(Math.round((1-d/160)*100),0,100);
function avDig(h){const A=avOf();const n=avNear(h,A);if(!n||n.d>14)return'far';if(freeSeats(h)-A.aboard<1)return'seats';const ch=clamp(1-A.t/AV_LIFE,0,1)*(.75+.25*Math.min(1,(h.mercs||[]).length/2));
  n.v.dug=1;n.v.alive=Math.random()<ch?1:0;if(n.v.alive){A.aboard++;radio('pilot','pilot.av_alive');SFX.ok&&SFX.ok()}else{A.lost++;radio('pilot','pilot.av_dead');moodAll(-1)}avMarks();avCheck();return'ok'}
function avHand(){const A=avOf();if(!A||!A.aboard)return;const n=A.aboard;A.saved+=n;A.aboard=0;const pay=Math.round((700+CAR.pilot.lvl*60)*n/50)*50;money(pay);addXP(60*n);deed('mercy',n);const s=A.site&&SITE[A.site];if(s&&FAC[s.own])addRep(s.own,3*n,true);
  CAR.avSaved=(CAR.avSaved||0)+n;radio('pilot','pilot.av_hand',{count:n,cr:nf(pay)});logE('log.av_saved',{count:n,cr:nf(pay)});avCheck();avMarks();saveCareer()}
function avCheck(){const A=avOf();if(!A)return;if(A.vics.every(v=>v.dug)&&!A.aboard){logE('log.av_over',{n:A.saved,count:A.vics.length});CAR.aval=null;avMarks()}}
function avAction(h){const A=avOf();if(!A||!G||!landedOK(h))return null;const n=avNear(h,A);if(n&&n.d<=14)return{k:'act.av_dig',fn:()=>{const r=avDig(h);if(r==='seats')G.prompt={k:'ui.av_seats',age:0}}};
  if(A.aboard&&medHospHere(h))return{k:'act.av_hand',v:{count:A.aboard},fn:()=>avHand()};return null}
function updAval(dt){const A=avOf();if(!A||!G||state!=='play')return;A.t+=dt;if(!G.marks||!G.marks.some(k=>k.av))avMarks();const h=HL;if(!h||!h.alive)return;
  const n=avNear(h,A);if(!n)return;const agl=h.y-terrH(h.x,h.z);if(agl>70||n.d>260)return;G.avT=(G.avT||0)-dt;const sig=avSig(n.d);
  if(G.avT<=0){G.avT=sig>0?clamp(1.4-sig/80,.2,1.4):1.6;G.prompt={k:sig>0?'ui.av_sig':'ui.av_none',v:{n:sig},age:0};if(sig>0&&SFX.tick)SFX.tick()}}
function avDay(){const A=avOf();if(A){if(CAR.day>A.day+1){const left=A.vics.filter(v=>!v.dug).length;A.lost+=left+A.aboard;if(A.aboard||left){logE('log.av_lost',{count:left+A.aboard});addRep(A.site&&SITE[A.site]?SITE[A.site].own:'relief',-2,true)}CAR.aval=null;avMarks()}return}
  if(seasonOf()==='winter'&&Math.random()<.35)avStart()}
{const cr=crash;crash=function(h){const A=avOf();const was=h&&h.alive;const r=cr.apply(this,arguments);if(was&&A&&A.aboard&&h===HL){A.lost+=A.aboard;A.aboard=0;avCheck();avMarks()}return r}}
function avHTML(){const A=avOf();if(!A&&!CAR.avSaved)return'';let h=`<div class="item"><b>${th('av.title')}</b>`;if(CAR.avSaved)h+=` ${chip(th('av.saved',{count:CAR.avSaved}),'#9effb0')}`;
  if(A){const left=A.vics.filter(v=>!v.dug).length;h+=`<p>${th('av.now',{place:A.site?siteName(A.site):'',count:left,n:A.aboard})}</p>`+barH(clamp(1-A.t/AV_LIFE,0,1),'#9fd8ff')+`<p class="small">${th('av.how')}</p>`}
  return h+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+avHTML()}
