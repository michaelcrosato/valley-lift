// ---------------------------------------------------------------- fire lookouts: three towers stand on high ground around the valley, empty until someone keeps them. Fly a keeper and a week's supplies out from the base and the valley council pays a daily fee for each tower kept. A kept tower spots smoke early, so a wildfire near it starts small. Keepers come down when their supplies run out
const LK_DAYS=5,LK_PAY=60;
function lkTowers(){if(!CAR)return[];if(CAR.lkL)return CAR.lkL;const out=[];const C=[];for(let i=0;i<400;i++){const x=rnd(-MAPR*.8,MAPR*.8),z=rnd(-MAPR*.8,MAPR*.8);if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<(s.ro||200)+400))continue;
    const y=terrH(x,z);if(y<=WATER+40||hstSlope(x,z)>.22)continue;C.push({x,z,y})}C.sort((a,b)=>b.y-a.y);
  for(const p of C){if(out.length>=3)break;if(out.some(o=>Math.hypot(o.x-p.x,o.z-p.z)<2500))continue;out.push({x:p.x,z:p.z,until:0})}CAR.lkL=out;return out}
const lkKept=L=>L.until>=CAR.day;
function lkMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.lk2);if(!CAR.lkOn)return;for(const L of lkTowers())G.marks.push({x:L.x,z:L.z,k:lkKept(L)?'mark.lk_kept':'mark.lk_empty',lk2:1})}
function lkEnts(){if(!G||G.ents.some(e=>e.k==='lktow'))return;for(const L of lkTowers())G.ents.push({k:'lktow',x:L.x+14,z:L.z,y:terrH(L.x+14,L.z)})}
function lkSign(){if(CAR.lkOn)return'no';CAR.lkOn=1;CAR.lkKit=0;radio('ops','ops.lk_on',{count:lkTowers().length});lkMarks();saveCareer();return'ok'}
function lkAction(h){if(!CAR.lkOn||!G||!landedOK(h))return null;
  if(where()==='base'&&(CAR.lkKit||0)<2&&freeSeats(h)>(CAR.lkKit||0))return{k:'act.lk_load',fn:()=>{CAR.lkKit=(CAR.lkKit||0)+1;radio('pilot','pilot.lk_load',{count:CAR.lkKit});saveCareer()}};
  if(!CAR.lkKit)return null;const L=lkTowers().find(o=>Math.hypot(o.x-h.x,o.z-h.z)<70);if(!L)return null;
  return{k:lkKept(L)?'act.lk_supply':'act.lk_drop',fn:()=>{const was=lkKept(L);L.until=Math.min(CAR.day+LK_DAYS*2,Math.max(L.until,CAR.day)+LK_DAYS);CAR.lkKit--;addXP(6);
    radio('pilot',was?'pilot.lk_supply':'pilot.lk_drop',{n:L.until-CAR.day});lkMarks();saveCareer()}}}
function updLook(dt){if(!G||!CAR||!CAR.lkOn||state!=='play')return;lkEnts();if(!G.marks.some(k=>k.lk2))lkMarks()}
function lkDay(){if(!CAR.lkOn)return;let n=0;for(const L of lkTowers()){if(L.until===CAR.day-1){radio('ops','ops.lk_left');addRep('relief',-1,true)}if(lkKept(L))n++}
  if(n){money(n*LK_PAY);CAR.lkPaid=(CAR.lkPaid||0)+n*LK_PAY}lkMarks()}
{const f=fireStart;fireStart=function(s){const F=f(s);if(F&&CAR.lkOn&&lkTowers().some(L=>lkKept(L)&&Math.hypot(L.x-F.x,L.z-F.z)<2500)){F.hp=30;radio('ops','ops.lk_smoke',{place:siteName(F.site)})}return F}}
function lkHTML(){if(CAR.day<3)return'';let s=`<div class="item"><b>${th('lk.title')}</b>`+(CAR.lkPaid?` ${chip(th('lk.paid',{cr:nf(CAR.lkPaid)}),'#ffd9b0')}`:'');
  if(!CAR.lkOn)return s+`<p>${th('lk.offer',{cr:nf(LK_PAY)})}</p>`+B(th('lk.sign'),()=>{lkSign();renderUI()},{k:'lkt',cls:'primary'})+'</div>';
  const T=lkTowers();s+=`<p>${th('lk.kept',{n:T.filter(lkKept).length,of:T.length,kit:CAR.lkKit||0})}</p><p class="small">${th('lk.how')}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+lkHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='lktow')return d2(e,s);drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,4,1.2,4),[.45,.35,.25]);drawMesh(MESH.crate,model(e.x,e.y+10.5,e.z,0,0,0,3,2.4,3),[.6,.45,.3])}}
