// ---------------------------------------------------------------- film crew charter: fly a camera crew through a shot list. Each shot is a frame in the sky with a height, a speed and a heading, and the camera wants a steady ship
const FLM_SHOTS={low:{lo:12,hi:40,s1:25,s2:45},reveal:{lo:60,hi:130,s1:12,s2:30},high:{lo:250,hi:420,s1:8,s2:28},slow:{lo:20,hi:70,s1:4,s2:14}};
const flmOf=()=>CAR&&CAR.flm||null;
const flmWrap=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
const flmGold=()=>typeof DN!=='undefined'&&!(SET&&SET.noDN)&&DN.el>-.06&&DN.el<.14;
function flmChance(){if(wevOn('storm'))return 0;const c=CAR.flmCred||0;return(.16+(c>=3?.1:0))}
function flmMake(){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;const n=4+(Math.random()*3|0),shots=[],ks=Object.keys(FLM_SHOTS);
  for(let i=0;i<n;i++){let g=null;for(let j=0;j<40&&!g;j++){const a=rnd(0,TAU),d=rnd(500,1500),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
      if(shots.some(o=>Math.hypot(o.x-x,o.z-z)<250))continue;g={x:+x.toFixed(1),z:+z.toFixed(1),ry:+rnd(0,TAU).toFixed(2),t:i===0?'reveal':pick(ks),tries:0}}if(g)shots.push(g)}
  if(shots.length<3)return null;const c=CAR.flmCred||0;
  return{site:s.id,shots,per:Math.round((180+CAR.pilot.lvl*10)*(c>=3?1.25:1)/10)*10,due:CAR.day+2,aboard:0,cur:0,res:[],jit:0,lh:null,lvy:0}}
function flmMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.flm);const F=flmOf();if(!F)return;const s=SITE[F.site];
  if(!F.aboard||F.cur>=F.shots.length)G.marks.push({x:s.x,z:s.z,k:'mark.flm_crew',flm:1});else{const g=F.shots[F.cur];G.marks.push({x:g.x,z:g.z,k:'mark.flm_shot',flm:1})}}
function flmTake(){const o=CAR.flmOff;if(!o||flmOf())return'no';CAR.flm=o;CAR.flmOff=null;radio('ops','ops.flm_go',{place:siteName(o.site),count:o.shots.length});flmMarks();saveCareer();return'ok'}
// one shot: in the height band, in the speed band, pointed the way the frame faces, and a steady ship on the way in
function flmJudge(g,agl,sp,hd,jit){const S=FLM_SHOTS[g.t],inH=agl>=S.lo&&agl<=S.hi,inS=sp>=S.s1&&sp<=S.s2,dh=Math.abs(flmWrap(hd-g.ry)),inD=dh<.6,steady=jit<.18;
  if(inH&&inS&&inD&&steady)return{sc:1,why:'good'};if(inH&&inS&&inD)return{sc:.5,why:'shaky'};if(inH&&inS)return{sc:.5,why:'angle'};return{sc:0,why:!inH?'height':'speed'}}
function flmPass(h,F){const g=F.shots[F.cur],agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz),hd=Math.atan2(h.vx,h.vz),r=flmJudge(g,agl,sp,hd,F.jit);g.tries++;
  if(r.sc>0||g.tries>=3){const k=r.sc*(flmGold()&&r.sc>0?1.25:1);F.res.push(+k.toFixed(2));F.cur++;radio('pilot','pilot.flm_'+(r.sc>=1?'good':r.sc>0?r.why:'cut'),{n:F.cur});
    if(r.sc>=1&&flmGold())radio('pilot','pilot.flm_gold');if(F.cur>=F.shots.length)radio('ops','ops.flm_wrap',{place:siteName(F.site)})}
  else radio('pilot','pilot.flm_again_'+r.why,{n:F.cur+1});flmMarks();saveCareer();return r}
function flmEnd(why){const F=flmOf();if(!F)return 0;CAR.flm=null;flmMarks();const s=SITE[F.site];let k=0;for(const r of F.res)k+=r;
  const pay=why==='late'?0:Math.round(F.per*k/10)*10;if(pay>0)money(pay);const good=F.res.length>=F.shots.length&&k/F.shots.length>=.8;CAR.flmN=(CAR.flmN||0)+F.res.length;
  if(why!=='late'){addXP(20+F.res.length*6);if(good){CAR.flmCred=(CAR.flmCred||0)+1;if(CAR.flmCred===3)radio('ops','ops.flm_fan')}if(FAC[s.own])addRep(s.own,good?2:0,true);}else if(FAC[s.own])addRep(s.own,-1,true);
  radio('pilot',why==='late'?'pilot.flm_late':'pilot.flm_paid',{cr:nf(pay)});logE(why==='late'?'log.flm_late':'log.flm_done',{place:siteName(F.site),count:F.res.length,cr:nf(pay)});saveCareer();return pay}
function updFilm(dt){const F=flmOf();if(!F||!G||state!=='play')return;if(!G.marks||!G.marks.some(k=>k.flm))flmMarks();const h=HL;
  if(!F.aboard||F.cur>=F.shots.length||!h||!h.alive||h.kind!=='heli')return;
  const sp=Math.hypot(h.vx,h.vz),hd=Math.atan2(h.vx,h.vz),dh=F.lh==null||sp<2?0:Math.abs(flmWrap(hd-F.lh))/Math.max(dt,1e-3),dvy=Math.abs((h.vy||0)-F.lvy)/Math.max(dt,1e-3);
  F.lh=hd;F.lvy=h.vy||0;F.jit+=(Math.min(3,dh+dvy*.04)-F.jit)*Math.min(1,dt*1.2);
  const g=F.shots[F.cur],d=Math.hypot(g.x-h.x,g.z-h.z),S=FLM_SHOTS[g.t];
  if(d<900&&!h.onGround)G.prompt={k:'ui.flm_shot',v:{n:F.cur+1,lo:S.lo,hi:S.hi,s1:S.s1,s2:S.s2,agl:Math.round(h.y-terrH(h.x,h.z)),sp:Math.round(sp),shake:F.jit<.18?t('flm.steady'):t('flm.shaky')},age:0};
  if(d<30&&!h.onGround){if(!F.inG){F.inG=1;flmPass(h,F)}}else if(d>60)F.inG=0}
function flmAction(h){const F=flmOf();if(!F||!G)return null;
  if(!F.aboard&&!F.res.length){if(!landedOK(h)||!atTown(h,F.site))return null;return{k:'act.flm_board',fn:()=>{if(freeSeats(h)<2){G.prompt={k:'ui.tour_seats',v:{count:2},age:0};return}F.aboard=1;F.jit=0;radio('pilot','pilot.flm_aboard',{count:F.shots.length});flmMarks();saveCareer()}}}
  if(F.aboard&&F.cur>=F.shots.length&&landedOK(h)&&atTown(h,F.site))return{k:'act.flm_drop',fn:()=>flmEnd('done')};return null}
function flmDay(){const F=flmOf();if(F){if(CAR.day>F.due)flmEnd(F.res.length?'done':'late');return}if(CAR.flmOff&&CAR.day>CAR.flmOff.due)CAR.flmOff=null;
  if(!CAR.flmOff&&CAR.day>1&&Math.random()<flmChance())CAR.flmOff=flmMake()}
{const um=updFilm;updFilm=function(dt){um(dt);if(!G)return;const F=flmOf();if(!F||!F.aboard||F.cur>=F.shots.length){if(G.ents.some(e=>e.k==='flmgate'))G.ents=G.ents.filter(e=>e.k!=='flmgate');return}const g=F.shots[F.cur];if(!G.ents.some(e=>e.k==='flmgate'))G.ents.push({k:'flmgate'});const e=G.ents.find(e=>e.k==='flmgate');e.x=g.x;e.z=g.z;e.g=g}}
// the shot frame: two posts and two beams across the line the director wants, with an orange marker on the far side
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='flmgate')return d2(e,s);const F=flmOf();if(!F||!F.aboard||F.cur>=F.shots.length||!e.g)return;const g=e.g,S=FLM_SHOTS[g.t],gy=terrH(g.x,g.z),lo=gy+S.lo,hi=gy+S.hi,mid=(lo+hi)/2,hh=(hi-lo)/2,w=24,c=Math.cos(g.ry),sn=Math.sin(g.ry),col=flmGold()?[1,.75,.3]:[.95,.95,.4];
  for(const sx of[-1,1])drawMesh(MESH.crate,model(g.x+c*w*sx,lo,g.z-sn*w*sx,g.ry,0,0,1,(hi-lo)/1.1,1),col);for(const yy of[lo,hi])drawMesh(MESH.crate,model(g.x,yy-.33,g.z,g.ry,0,0,2*w/1.2,.6,1),col);
  drawMesh(MESH.crate,model(g.x+Math.sin(g.ry)*8,mid,g.z+Math.cos(g.ry)*8,g.ry,0,0,1,1,5),[.95,.4,.2])}}
function flmHTML(){const F=flmOf(),o=CAR.flmOff;if(!F&&!o)return'';let s=`<div class="item"><b>${th('flm.title')}</b>`+(CAR.flmN?` ${chip(th('flm.shot_n',{count:CAR.flmN}),'#ffd9a8')}`:'');
  if(F){const done=F.cur>=F.shots.length;s+=`<p>${th(!F.aboard?'flm.on':done?'flm.wrap':'flm.flying',{place:siteName(F.site),count:F.shots.length,n:F.cur+1,cr:nf(F.per)})}</p><p class="small">${th('flm.how')}</p>`}
  else s+=`<p>${th('flm.offer',{place:siteName(o.site),count:o.shots.length,cr:nf(o.per)})}</p>`+B(th('flm.take'),()=>{flmTake();renderUI()},{k:'flmt',cls:'primary'});
  if((CAR.flmCred||0)>=3)s+=`<p class="small">${th('flm.fan')}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+flmHTML()}
