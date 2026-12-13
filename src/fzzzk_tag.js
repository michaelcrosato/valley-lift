// ---------------------------------------------------------------- wildlife collars: fly a researcher low and slow behind a herd, dart one animal, then land beside it and fit the collar before it wakes. Collared herds show on the map for a week
const TAG_SLEEP=60,TAG_DAYS=7;
const tagOf=()=>CAR&&CAR.tag||null;
function tagMake(){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;const n=2+(Math.random()*2|0);
  return{site:s.id,n,per:Math.round((260+CAR.pilot.lvl*12)/10)*10,due:CAR.day+3,aboard:0,done:0,miss:0}}
function tagTake(){const o=CAR.tagOff;if(!o||tagOf())return'no';CAR.tag=o;CAR.tagOff=null;radio('ops','ops.tag_go',{place:siteName(o.site),count:o.n});tagMarks();saveCareer();return'ok'}
function tagMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.tag2);const J=tagOf();if(J&&(!J.aboard||J.done>=J.n)){const s=SITE[J.site];G.marks.push({x:s.x,z:s.z,k:J.aboard?'mark.tag_home':'mark.tag_vet',tag2:1})}
  for(const z of CAR.tagZ||[]){const c=wzCentre(z.zi);G.marks.push({x:c.x,z:c.z,k:'mark.tag_herd',tag2:1})}
  if(G.ents)for(const e of G.ents)if(e.k==='wild'&&e.sleep>0)G.marks.push({x:e.x,z:e.z,k:'mark.tag_asleep',tag2:1})}
function tagEnd(why){const J=tagOf();if(!J)return 0;CAR.tag=null;const s=SITE[J.site],pay=why==='late'?0:J.done*J.per;if(pay>0)money(pay);CAR.tagN=(CAR.tagN||0)+J.done;
  if(J.done){addXP(15+J.done*10);addRep('relief',J.done>=J.n?2:1,true)}else if(FAC[s.own])addRep(s.own,-1,true);
  radio('pilot',J.done?'pilot.tag_paid':'pilot.tag_none',{cr:nf(pay),count:J.done});logE('log.tag_done',{place:siteName(J.site),count:J.done,cr:nf(pay)});tagMarks();saveCareer();return pay}
{const uw=updWild;updWild=function(dt){const keep=[];if(G)for(const e of G.ents)if(e.k==='wild'&&e.sleep>0)keep.push([e,e.x,e.z]);uw.apply(this,arguments);
  for(const[e,x,z]of keep){if(e.dead){e.sleep=0;continue}e.x=x;e.z=z;e.vx=e.vz=0;e.y=groundAt(x,z);e.rz=Math.PI/2;e.sleep-=dt;
    if(e.sleep<=0){e.rz=0;e.scare=2;const J=tagOf();if(J&&!e.tagged){J.miss++;radio('pilot','pilot.tag_woke')}tagMarks()}}}}
function tagAction(h){const J=tagOf();if(!J||!G)return null;
  if(!J.aboard){if(!atTown(h,J.site))return null;return{k:'act.tag_board',fn:()=>{if(freeSeats(h)<1){G.prompt={k:'ui.tour_seats',v:{count:1},age:0};return}J.aboard=1;radio('pilot','pilot.tag_aboard');tagMarks();saveCareer()}}}
  if(J.done>=J.n){if(atTown(h,J.site))return{k:'act.tag_drop',fn:()=>tagEnd('done')};return null}
  let best=null,bd=1e9;for(const e of G.ents){if(e.k!=='wild'||e.dead||e.tagged)continue;const d=Math.hypot(e.x-h.x,e.z-h.z);if(d<bd){bd=d;best=e}}if(!best)return null;
  if(best.sleep>0&&landedOK(h)&&bd<30)return{k:'act.tag_collar',fn:()=>{best.tagged=1;best.sleep=Math.min(best.sleep,3);J.done++;CAR.tagZ=(CAR.tagZ||[]).filter(z=>z.zi!==best.zi);CAR.tagZ.push({zi:best.zi,till:CAR.day+TAG_DAYS});
    radio('pilot',J.done>=J.n?'pilot.tag_last':'pilot.tag_collared',{count:J.n-J.done});tagMarks();saveCareer()}};
  const agl=h.y-terrH(h.x,h.z);if(!best.sleep&&!h.onGround&&bd<60&&agl<25&&Math.hypot(h.vx,h.vz)<14)return{k:'act.tag_dart',fn:()=>{best.sleep=TAG_SLEEP;best.vx=best.vz=0;radio('pilot','pilot.tag_hit',{s:TAG_SLEEP});tagMarks()}};
  return null}
function updTag(dt){const J=tagOf();if(!G||state!=='play')return;if(CAR.tagZ&&CAR.tagZ.length&&!G.marks.some(k=>k.tag2))tagMarks();if(!J||!J.aboard||J.done>=J.n)return;const h=HL;if(!h||!h.alive||h.onGround)return;
  const s=G.ents.find(e=>e.k==='wild'&&e.sleep>0&&!e.tagged);if(s)G.prompt={k:'ui.tag_land',v:{s:Math.ceil(s.sleep)},age:0};
  else if(G.ents.some(e=>e.k==='wild'&&!e.dead&&Math.hypot(e.x-h.x,e.z-h.z)<200))G.prompt={k:'ui.tag_close',age:0}}
function tagDay(){if(CAR.tagZ){CAR.tagZ=CAR.tagZ.filter(z=>CAR.day<=z.till);tagMarks()}const J=tagOf();if(J){if(CAR.day>J.due)tagEnd(J.done?'done':'late');return}
  if(CAR.tagOff&&CAR.day>CAR.tagOff.due)CAR.tagOff=null;if(!CAR.tagOff&&CAR.day>2&&Math.random()<.12)CAR.tagOff=tagMake()}
// a collared herd is easier on the game: the zone recovers a little faster while the researchers watch it
{const wd=wildDay;wildDay=function(){const r=wd.apply(this,arguments);if(CAR.tagZ){const P=wildPop();for(const z of CAR.tagZ)P[z.zi]=+Math.min(1,P[z.zi]+.01).toFixed(2)}return r}}
function tagHTML(){const J=tagOf(),o=CAR.tagOff,z=(CAR.tagZ||[]).length;if(!J&&!o&&!z)return'';let s=`<div class="item"><b>${th('tag.title')}</b>`+(CAR.tagN?` ${chip(th('tag.n',{count:CAR.tagN}),'#d9f0c8')}`:'');
  if(J)s+=`<p>${th(!J.aboard?'tag.on':J.done>=J.n?'tag.home':'tag.flying',{place:siteName(J.site),count:J.n-J.done,cr:nf(J.per)})}</p><p class="small">${th('tag.how',{s:TAG_SLEEP})}</p>`;
  else if(o)s+=`<p>${th('tag.offer',{place:siteName(o.site),count:o.n,cr:nf(o.per)})}</p>`+B(th('tag.take'),()=>{tagTake();renderUI()},{k:'tagt',cls:'primary'});
  if(z)s+=`<p class="small">${th('tag.zones',{count:z})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+tagHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='wild'||!(e.sleep>0||e.tagged)||e.dead)return d2(e,s);const sl=e.sleep>0;if(sl)e.dead=1;try{d2(e,s)}finally{if(sl)e.dead=0}
  if(e.tagged)drawMesh(MESH.crate,model(e.x+Math.sin(e.ry||0)*.9,e.y+(sl?.6:1.4),e.z+Math.cos(e.ry||0)*.9,e.ry||0,0,0,.35,.25,.35),[1,.5,.1])}}
