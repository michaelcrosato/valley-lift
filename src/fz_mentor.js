// ---------------------------------------------------------------- mentors: an old hand takes a new one under their wing
const mntOk=m=>m&&m.st!=='dead'&&!m.away&&m.st!=='leave';
const mentorOf=m=>m.mentor&&crewById(m.mentor);
function mntPair(rid,mid){const r=crewById(rid),m=crewById(mid);if(!mntOk(r)||!mntOk(m)||r===m||m.lvl<r.lvl+2)return false;for(const x of CAR.crew)if(x.mentor===mid)x.mentor=0;r.mentor=mid;r.mntD=CAR.day;
  logE('log.mnt_start',{a:mercName(m),b:mercName(r)});saveCareer();return true}
function mntEnd(rid){const r=crewById(rid);if(r)r.mentor=0;saveCareer()}
const mntBest=r=>CAR.crew.filter(m=>mntOk(m)&&m!==r&&m.lvl>=r.lvl+2&&!CAR.crew.some(x=>x.mentor===m.id)).sort((a,b)=>b.lvl-a.lvl+(ensureLife(b).quirk==='veteran')-(ensureLife(a).quirk==='veteran'))[0];
function mntDay(){if(!CAR)return;for(const r of CAR.crew){const m=mentorOf(r);if(!r.mentor)continue;if(!m||m.st==='dead'){r.mentor=0;continue}if(!mntOk(r)||!mntOk(m))continue;
    ensureLife(m);mercXP(r,8+m.lvl*2+(m.quirk==='veteran'?6:0));bond([r,m],2);m.mood=clamp(m.mood+(m.quirk==='storyteller'||m.quirk==='veteran'?2:1),0,100);
    if(m.quirk==='hothead'&&Math.random()<.1){bond([r,m],-12);r.mood=clamp(r.mood-8,0,100);logE('log.mnt_row',{a:mercName(m),b:mercName(r)})}
    if(r.lvl>=m.lvl){r.mentor=0;r.mood=clamp(r.mood+10,0,100);m.mood=clamp(m.mood+10,0,100);bond([r,m],10);r.hist.push({d:CAR.day,k:'hist.mnt_grad',v:{name:mercName(m)}});m.hist.push({d:CAR.day,k:'hist.mnt_taught',v:{name:mercName(r)}});
      logE('log.mnt_grad',{a:mercName(m),b:mercName(r)});radio('m:'+mercName(m),'merc.mnt_grad',{name:mercName(r)})}}}
function mntHTML(){if(!CAR)return'';const pairs=CAR.crew.filter(r=>r.mentor&&mentorOf(r));const rook=CAR.crew.filter(r=>mntOk(r)&&!r.mentor&&mntBest(r));if(!pairs.length&&!rook.length)return'';const re=()=>renderUI();
  let h=`<h3>${th('mnt.title')}</h3><div class="item"><p class="small dim">${th('mnt.note')}</p>`;
  for(const r of pairs)h+=`<p class="small">${th('mnt.pair',{a:mercName(mentorOf(r)),b:mercName(r),count:CAR.day-(r.mntD||CAR.day)})}</p>`+B(th('mnt.end'),()=>{mntEnd(r.id);re()},{k:'mntx'+r.id});
  for(const r of rook.slice(0,4)){const m=mntBest(r);h+=B(th('mnt.ask',{a:mercName(m),b:mercName(r)}),()=>{mntPair(r.id,m.id);re()},{k:'mnt'+r.id})}
  return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+mntHTML()}
