// ---------------------------------------------------------------- hunting charters: town sportsmen pay to be flown into the wild country, set down near a herd and fetched back with what they shot. Some ask to shoot from the open door instead, which pays well and costs the herds and the wardens' goodwill
const HC_HUNT=60;
const hcOf=()=>CAR&&CAR.hc||null;
function hcMake(){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));const s=pick(T);if(!s)return null;const P=wildPop();let zi=-1,best=-1;
  for(let i=0;i<P.length;i++)if(i!==CAR.wildRes&&P[i]>best){best=P[i];zi=i}if(zi<0||best<.3)return null;const n=2+(Math.random()*2|0);
  return{site:s.id,zi,n,per:Math.round((200+CAR.pilot.lvl*10)/10)*10,due:CAR.day+2,st:'wait',t:0,bag:0,door:0,px:0,pz:0}}
function hcTake(){const o=CAR.hcOff;if(!o||hcOf())return'no';CAR.hc=o;CAR.hcOff=null;radio('ops','ops.hc_go',{place:siteName(o.site),count:o.n});hcMarks();saveCareer();return'ok'}
function hcMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.hc2);const J=hcOf();if(!J)return;const s=SITE[J.site],c=wzCentre(J.zi);
  const at={wait:[s,'mark.hc_hunters'],fly:[c,'mark.hc_zone'],out:[{x:J.px,z:J.pz},'mark.hc_pick'],home:[s,'mark.hc_home']}[J.st];if(at)G.marks.push({x:at[0].x,z:at[0].z,k:at[1],hc2:1})}
const hcWild=(x,z,r)=>G?G.ents.filter(e=>e.k==='wild'&&!e.dead&&Math.hypot(e.x-x,e.z-z)<r).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z)):[];
function hcShoot(list,n){let k=0;for(const e of list){if(k>=n)break;wildKill(e);k++}return k}
function hcEnd(){const J=hcOf();if(!J)return 0;CAR.hc=null;const s=SITE[J.site];const pay=J.st==='home'?Math.round(J.n*J.per+J.bag*J.per*.3*(J.door?1.5:1)):0;if(pay)money(pay);
  if(pay){addXP(10+J.bag*4);if(FAC[s.own])addRep(s.own,1,true)}else if(FAC[s.own])addRep(s.own,-1,true);if(J.door)addRep('relief',-2,true);CAR.hcN=(CAR.hcN||0)+(pay?1:0);
  radio('ops',pay?'ops.hc_paid':'ops.hc_none',{cr:nf(pay),count:J.bag});logE('log.hc_done',{place:siteName(J.site),count:J.bag,cr:nf(pay)});hcMarks();saveCareer();return pay}
function hcAction(h){const J=hcOf();if(!J||!G)return null;
  if(J.st==='wait'){if(!landedOK(h)||!atTown(h,J.site))return null;return{k:'act.hc_board',fn:()=>{if(freeSeats(h)<J.n){G.prompt={k:'ui.tour_seats',v:{count:J.n},age:0};return}J.st='fly';radio('pilot','pilot.hc_aboard',{count:J.n});hcMarks();saveCareer()}}}
  if(J.st==='fly'){if(wzOf(h.x,h.z)!==J.zi)return null;
    if(landedOK(h)&&hcWild(h.x,h.z,300).length)return{k:'act.hc_out',fn:()=>{J.st='out';J.t=HC_HUNT;J.px=h.x;J.pz=h.z;radio('pilot','pilot.hc_out');hcMarks();saveCareer()}};
    const agl=h.y-terrH(h.x,h.z);const near=hcWild(h.x,h.z,120);if(!h.onGround&&agl<60&&near.length&&J.door<1)return{k:'act.hc_door',fn:()=>{const k=hcShoot(near,J.n);J.bag+=k;J.door=1;J.st='home';radio('pilot','pilot.hc_door',{count:k});hcMarks();saveCareer()}};
    return null}
  if(J.st==='out'&&J.t<=0&&landedOK(h)&&Math.hypot(h.x-J.px,h.z-J.pz)<80)return{k:'act.hc_pick',fn:()=>{if(freeSeats(h)<J.n){G.prompt={k:'ui.tour_seats',v:{count:J.n},age:0};return}J.st='home';radio('pilot','pilot.hc_back',{count:J.bag});hcMarks();saveCareer()}};
  if(J.st==='home'&&landedOK(h)&&atTown(h,J.site))return{k:'act.hc_home',fn:hcEnd};
  return null}
function updHunt(dt){const J=hcOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.hc2))hcMarks();if(J.st!=='out'||J.t<=0)return;J.t-=dt;
  const h=HL;if(h&&h.alive&&Math.hypot(h.x-J.px,h.z-J.pz)<600)G.prompt={k:'ui.hc_hunt',v:{s:Math.max(0,Math.ceil(J.t))},age:0};
  if(J.t<=0){let k=0;for(let i=0;i<J.n;i++)if(Math.random()<.7)k++;k=hcShoot(hcWild(J.px,J.pz,600),k);J.bag+=k;radio('pilot','pilot.hc_done',{count:k});hcMarks()}}
function hcDay(){const J=hcOf();if(J){if(CAR.day>J.due)hcEnd();return}if(CAR.hcOff&&CAR.day>CAR.hcOff.due)CAR.hcOff=null;const se=seasonOf();if(!CAR.hcOff&&CAR.day>2&&(se==='autumn'||se==='winter')&&Math.random()<.2)CAR.hcOff=hcMake()}
function hcHTML(){const J=hcOf(),o=CAR.hcOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('hc.title')}</b>`+(CAR.hcN?` ${chip(th('hc.n',{count:CAR.hcN}),'#e8d4b0')}`:'');
  if(J)s+=`<p>${th('hc.st_'+J.st,{place:siteName(J.site),count:J.n,bag:J.bag})}</p>`+(J.st==='fly'?`<p class="small">${th('hc.door')}</p>`:'');
  else s+=`<p>${th('hc.offer',{place:siteName(o.site),count:o.n,cr:nf(o.per)})}</p>`+B(th('hc.take'),()=>{hcTake();renderUI()},{k:'hct',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+hcHTML()}
