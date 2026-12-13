// ---------------------------------------------------------------- ice jams: in the cold months broken river ice can pile up above a town and dam the water. Break the jam with rockets, or carry the town's blasting charge out and set it on the ice, before the river backs up and floods the town
const IJ_HP=300,IJ_FUSE=15;
const ijOf=()=>CAR&&CAR.ij||null;
function ijStart(s){if(ijOf())return null;if(!s){const ts=SITES.filter(x=>x.type==='town'&&Math.abs(x.x-riverX(x.z))<900);s=pick(ts)}if(!s)return null;
  for(let k=0;k<20;k++){const z=s.z+(Math.random()<.5?-1:1)*rnd(700,1500);if(Math.abs(z)>MAPR*.9)continue;const x=riverX(z);
    CAR.ij={site:s.id,x,z,hp:IJ_HP,day:CAR.day,charge:0,set:null,blocks:Array.from({length:12},()=>({dx:rnd(-30,30),dz:rnd(-30,30),r:rnd(0,TAU),s:rnd(2,5)}))};
    radio('ops','ops.ij_start',{place:siteName(s.id)});logE('log.ij_start',{place:siteName(s.id)});ijMarks();return CAR.ij}return null}
function ijMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.ij2);const J=ijOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.ij_jam',ij2:1});if(!J.charge&&!J.set)G.marks.push({x:SITE[J.site].x,z:SITE[J.site].z,k:'mark.ij_charge',ij2:1})}
function ijHit(n){const J=ijOf();if(!J||J.hp<=0)return;J.hp-=n;if(J.hp<=0)ijBreak();else if(J.hp<IJ_HP*.5&&!J.half){J.half=1;radio('pilot','pilot.ij_half')}}
function ijBreak(){const J=ijOf();if(!J)return;const s=SITE[J.site],pay=Math.round((350+CAR.pilot.lvl*15)/10)*10;CAR.ij=null;money(pay);addXP(40);if(FAC[s.own])addRep(s.own,2,true);addRep('relief',1,true);CAR.ijN=(CAR.ijN||0)+1;
  if(G){G.ents=G.ents.filter(e=>e.k!=='icejam');for(let i=0;i<10;i++)emit(J.x+rnd(-25,25),WATER+1,J.z+rnd(-25,25),rnd(-6,6),rnd(8,16),rnd(-6,6),rnd(1.5,3),2,5,.85,.92,1,.3,2,9);boom(J.x,WATER+2,J.z,3,[.8,.9,1])}
  radio('ops','ops.ij_broken',{place:siteName(s.id),cr:nf(pay)});logE('log.ij_broken',{place:siteName(s.id),cr:nf(pay)});ijMarks();saveCareer()}
{const sp=splash;splash=function(x,y,z,R,dmg,me){sp.apply(this,arguments);const J=ijOf();if(J&&me&&R>=2.5&&Math.hypot(x-J.x,z-J.z)<R+30&&y<WATER+20)ijHit(dmg)}}
function ijAction(h){const J=ijOf();if(!J||!G||!landedOK(h))return null;
  if(!J.charge&&!J.set&&atTown(h,J.site))return{k:'act.ij_take',fn:()=>{J.charge=1;radio('pilot','pilot.ij_charge');ijMarks();saveCareer()}};
  if(J.charge&&!J.set&&Math.hypot(h.x-J.x,h.z-J.z)<90)return{k:'act.ij_set',fn:()=>{J.charge=0;J.set={t:IJ_FUSE};radio('pilot','pilot.ij_set',{s:IJ_FUSE});ijMarks()}};
  return null}
function updIce(dt){const J=ijOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.ij2))ijMarks();if(!G.ents.some(e=>e.k==='icejam'))G.ents.push({k:'icejam',x:J.x,z:J.z,y:WATER});
  const h=HL;if(J.set){J.set.t-=dt;if(J.set.t>0){if(h&&h.alive)G.prompt={k:'ui.ij_fuse',v:{s:Math.ceil(J.set.t)},age:0};return}
    J.set=null;boom(J.x,WATER+2,J.z,3,[.8,.9,1]);if(h&&h.alive&&Math.hypot(h.x-J.x,h.z-J.z)<45&&h.y-WATER<30){h.hull=Math.max(1,h.hull-20);radio('pilot','pilot.ij_close')}ijHit(IJ_HP*.7);if(ijOf())radio('pilot','pilot.ij_more');return}
  if(h&&h.alive&&Math.hypot(h.x-J.x,h.z-J.z)<500)G.prompt={k:'ui.ij_hint',age:0}}
function ijDay(){const J=ijOf();if(J){if(CAR.day>J.day){const s=SITE[J.site];CAR.ij=null;if(G)G.ents=G.ents.filter(e=>e.k!=='icejam');if(FAC[s.own])addRep(s.own,-1,true);
      radio('ops','ops.ij_flood',{place:siteName(s.id)});logE('log.ij_flood',{place:siteName(s.id)});ijMarks();if(typeof fldStart==='function')fldStart(s)}return}
  const se=seasonOf();if(CAR.day>3&&(se==='winter'||se==='spring')&&Math.random()<.1)ijStart()}
function ijHTML(){const J=ijOf();if(!J&&!CAR.ijN)return'';let s=`<div class="item"><b>${th('ij.title')}</b>`+(CAR.ijN?` ${chip(th('ij.n',{count:CAR.ijN}),'#d0e8ff')}`:'');
  if(J)s+=`<p>${th('ij.on',{place:siteName(J.site),pct:Math.max(0,Math.round(J.hp/IJ_HP*100))})}</p><p class="small">${th(J.charge?'ij.carry':'ij.how')}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+ijHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='icejam')return d2(e,s);const J=ijOf();if(!J)return;const k=.4+.6*Math.max(0,J.hp)/IJ_HP;
  for(const b of J.blocks)drawMesh(MESH.crate,model(J.x+b.dx*k,WATER-.6,J.z+b.dz*k,b.r,.25,.15,b.s*1.6*k,b.s*.6,b.s*k),[.82,.9,.98])}}
