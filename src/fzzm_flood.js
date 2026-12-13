// ---------------------------------------------------------------- floods: melt water and rain push the river over its banks; lift people off the high ground and fly in sandbags to hold the water back
const FLD_BAG=120,FLD_PAY=150;
const fldOf=()=>CAR&&CAR.flood||null;
function fldChance(){const s=seasonOf();return s==='spring'?.18:s==='autumn'?.08:s==='summer'?.03:0}
function fldStart(s){if(CAR.flood)return null;if(!s){const ts=SITES.filter(x=>x.type==='town').sort((a,b)=>terrH(a.x,a.z)-terrH(b.x,b.z)).slice(0,4);s=pick(ts)}if(!s)return null;
  const groups=[],n=3+(Math.random()*3|0);for(let i=0;i<n*3&&groups.length<n;i++){const p=landSpot(s.x,s.z,rnd(120,320));if(p)groups.push({x:p.x,z:p.z,n:1+(Math.random()*3|0),up:false,t:0})}if(!groups.length)return null;
  CAR.flood={site:s.id,lvl:0,levee:0,groups,day:CAR.day};radio('ops','ops.fld_start',{place:siteName(s.id),count:groups.reduce((a,g)=>a+g.n,0)});logE('log.fld_start',{place:siteName(s.id)});fldMarks();saveCareer();return CAR.flood}
function fldMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.fld);const F=fldOf();
  if(F){G.marks.push({x:SITE[F.site].x,z:SITE[F.site].z,k:'mark.fld',fld:1});for(const g of F.groups)if(!g.up)G.marks.push({x:g.x,z:g.z,k:'mark.fld_grp',fld:1})}}
const fldLeft=F=>F.groups.filter(g=>!g.up).reduce((a,g)=>a+g.n,0);
function fldRate(F){return .42*(1-.25*Math.min(3,F.levee))}
function fldPeak(){const F=fldOf();if(!F)return;CAR.flood=null;fldMarks();const s=SITE[F.site],lost=fldLeft(F),held=F.levee>=2;
  if(held){const pay=300*F.levee;money(pay);if(FAC[s.own])addRep(s.own,3,true);deed('mercy',1);addXP(50);radio('ops','ops.fld_held',{place:siteName(F.site)});logE('log.fld_held',{place:siteName(F.site),cr:nf(pay)})}
  else{if(FAC[s.own])addRep(s.own,-2,true);if(s.own==='you'){const W=tw(s);if(W){W.unrest=clamp(W.unrest+15,0,100);W.loy=clamp(W.loy-10,0,100)}}radio('ops','ops.fld_over',{place:siteName(F.site)});logE('log.fld_over',{place:siteName(F.site)})}
  if(lost){logE('log.fld_lost',{count:lost,place:siteName(F.site)});CAR.fldLost=(CAR.fldLost||0)+lost}saveCareer()}
function fldBoard(h,g){const F=fldOf();g.up=true;g.t=0;CAR.fldPax=(CAR.fldPax||0)+g.n;CAR.fldFrom=F.site;SFX.ok&&SFX.ok();radio('pilot',fldLeft(F)?'pilot.fld_board':'pilot.fld_last',{count:g.n});fldMarks();saveCareer()}
function updFlood(dt){const F=fldOf();if(!F||!G||state!=='play')return;if(!G.marks||!G.marks.some(k=>k.fld))fldMarks();
  F.lvl+=dt*fldRate(F);if(F.lvl>=100)return fldPeak();
  G.fldT=(G.fldT||0)-dt;if(G.fldT<=0){G.fldT=.12;const s=SITE[F.site],r=(s.ro||200)*(.4+F.lvl/160);for(let i=0;i<2;i++){const a=rnd(0,TAU),d=rnd(0,r),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;emit(x,Math.max(terrH(x,z),WATER)+.4,z,rnd(-1,1),.2,rnd(-1,1),2.5,6,10,.35,.45,.5,.5,2,0)}}
  const h=HL;if(!h||!h.alive||h.kind!=='heli'||h.onGround||!(h.g&&h.g.hoist))return;
  for(const g of F.groups){if(g.up)continue;const d=Math.hypot(g.x-h.x,g.z-h.z);if(d>20)continue;const agl=h.y-terrH(g.x,g.z),v=Math.hypot(h.vx,h.vy,h.vz);
    if(freeSeats(h)-(CAR.fldPax||0)<g.n){G.prompt={k:'ui.fld_full',age:0};return}
    if(d<8&&agl>5&&agl<32&&v<3){g.t+=dt;G.prompt={k:'ui.fld_hold',v:{n:Math.min(99,Math.round(g.t/(4*g.n)*100))},age:0};if(g.t>=4*g.n)fldBoard(h,g)}else g.t=Math.max(0,g.t-dt*2);return}}
function fldAction(h){if(!G||!landedOK(h))return null;const F=fldOf();
  if(F)for(const g of F.groups)if(!g.up&&Math.hypot(g.x-h.x,g.z-h.z)<25){if(freeSeats(h)-(CAR.fldPax||0)<g.n)return null;return{k:'act.fld_board',v:{count:g.n},fn:()=>fldBoard(h,g)}}
  if(F&&h.sand&&atTown(h,F.site))return{k:'act.fld_levee',fn:()=>{h.sand=0;F.levee=Math.min(3,F.levee+1);SFX.ok&&SFX.ok();radio('pilot','pilot.fld_levee',{n:F.levee});saveCareer()}};
  const s=SITES.find(x=>x.type==='town'&&atTown(h,x.id)&&!(FAC[x.own]&&hostileTo(x.own)));if(!s)return null;
  if(CAR.fldPax&&!(F&&F.site===s.id))return{k:'act.fld_hand',v:{count:CAR.fldPax},fn:()=>fldHand(s)};
  if(F&&F.site!==s.id&&!h.sand&&F.levee<3)return{k:'act.fld_bags',v:{cr:nf(FLD_BAG)},fn:()=>{if(!canPay(FLD_BAG))return toast(t('sky.cash'));money(-FLD_BAG);h.sand=1;radio('pilot','pilot.fld_bags')}};return null}
function fldHand(s){const n=CAR.fldPax||0;if(!n)return;CAR.fldPax=0;const pay=n*FLD_PAY;money(pay);deed('mercy',1);addXP(20+n*10);CAR.fldN=(CAR.fldN||0)+n;const home=SITE[CAR.fldFrom];if(home&&FAC[home.own])addRep(home.own,2,true);
  radio('pilot','pilot.fld_hand',{count:n,cr:nf(pay)});logE('log.fld_hand',{count:n,place:siteName(s.id),cr:nf(pay)});saveCareer()}
function fldDay(){const F=fldOf();if(F){if(CAR.day>F.day+1)fldPeak();return}if(CAR.day>3&&Math.random()<fldChance())fldStart()}
function fldHTML(){const F=fldOf(),p=CAR.fldPax||0;if(!F&&!p&&!CAR.fldN)return'';let s=`<div class="item"><b>${th('fld.title')}</b>`+(CAR.fldN?` ${chip(th('fld.saved',{count:CAR.fldN}),'#b7f0b7')}`:'');
  if(F)s+=`<p>${th('fld.on',{place:siteName(F.site),n:Math.round(F.lvl),levee:F.levee,count:fldLeft(F)})}</p><p class="small">${th('fld.how')}</p>`;
  if(p)s+=`<p>${th('fld.aboard',{count:p})}</p>`;if(!F&&!p)s+=`<p class="small">${th('fld.calm')}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+fldHTML()}
