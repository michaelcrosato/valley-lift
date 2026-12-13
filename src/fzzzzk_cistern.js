// ---------------------------------------------------------------- dry wells: in a hot summer the cisterns in the hill villages run dry. Dip the bucket in the river, climb up to each village and empty it over the cistern, slowly, because a full bucket slops out if you rush. The water seller in town pays more for the same bucket, and the villages will hear where their water went
const CS_LO=30,CS_R=25,CS_DAYS=4,CS_SPILL=32;
const csOf=()=>CAR&&CAR.cs||null;
function csMake(){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));const s=pick(T);if(!s)return null;const st=[],n=Math.random()<.5?2:3;
  for(let i=0;i<n&&st.length<n;i++){let best=null;for(let k=0;k<8;k++){const p=landSpot(s.x,s.z,rnd(800,1600));if(!p||st.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<350))continue;const y=terrH(p.x,p.z);if(!best||y>best.y)best={x:p.x,z:p.z,y}}
    if(best)st.push({x:best.x,z:best.z,need:3+(Math.random()*3|0),got:0})}
  if(!st.length)return null;const tk=landSpot(s.x,s.z,160)||{x:s.x+120,z:s.z};const per=Math.round((60+CAR.pilot.lvl*5)/10)*10;
  return{site:s.id,st,tank:{x:tk.x,z:tk.z},per,sell:Math.round(per*1.6/10)*10,sold:0,dry:0,due:CAR.day+1,spT:0}}
function csTake(){const o=CAR.csOff;if(!o||csOf())return'no';o.due=CAR.day+CS_DAYS;CAR.cs=o;CAR.csOff=null;radio('ops','ops.cs_go',{place:siteName(o.site)});csMarks();csEnts();saveCareer();return'ok'}
function csMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.cs2);const J=csOf();if(!J)return;J.st.forEach(q=>{if(q.got<q.need)G.marks.push({x:q.x,z:q.z,k:'mark.cs_well',cs2:1})});G.marks.push({x:J.tank.x,z:J.tank.z,k:'mark.cs_tank',cs2:1})}
function csEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='cswell'&&e.k!=='cstank');const J=csOf();if(!J)return;J.st.forEach((q,i)=>G.ents.push({k:'cswell',i,x:q.x,z:q.z,y:terrH(q.x,q.z)}));G.ents.push({k:'cstank',x:J.tank.x,z:J.tank.z,y:terrH(J.tank.x,J.tank.z)})}
function csLeft(J){return J.st.reduce((a,q)=>a+Math.max(0,q.need-q.got),0)}
function csSplash(x,y,z){for(let i=0;i<18;i++)emit(x+rnd(-4,4),y,z+rnd(-4,4),rnd(-2,2),rnd(-10,-5),rnd(-2,2),1.2,1.2,3.5,.75,.85,.95,.4,2,1)}
function csDrop(h){const J=csOf();if(!J||!h||!h.bucket||h.onGround)return null;const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz);if(agl>CS_LO||sp>8)return null;
  const q=J.st.find(s=>s.got<s.need&&Math.hypot(s.x-h.x,s.z-h.z)<CS_R);
  if(q){h.bucket=0;q.got++;money(J.per);addXP(2);csSplash(h.x,h.y-4,h.z);if(q.got>=q.need){radio('pilot','pilot.cs_full');csMarks()}else radio('pilot','pilot.cs_load',{count:q.need-q.got});if(!csLeft(J))csEnd();else saveCareer();return'well'}
  if(Math.hypot(J.tank.x-h.x,J.tank.z-h.z)<CS_R){h.bucket=0;J.sold++;money(J.sell);csSplash(h.x,h.y-4,h.z);radio('ops','ops.cs_sold',{cr:nf(J.sell)});saveCareer();return'sold'}return null}
function csEnd(){const J=csOf();if(!J)return 0;CAR.cs=null;const s=SITE[J.site],all=!csLeft(J);let pay=0;
  if(all){pay=J.st.length*80;money(pay);addXP(10);if(!J.sold)deed('mercy');CAR.csN=(CAR.csN||0)+1;radio('ops','ops.cs_paid',{place:siteName(J.site),cr:nf(pay)})}else radio('ops','ops.cs_end',{place:siteName(J.site)});
  if(s&&FAC[s.own])addRep(s.own,J.sold&&!all?-2:all?1:0,true);if(J.sold&&!all)radio('ops','ops.cs_sold_known',{place:siteName(J.site)});
  logE('log.cs_done',{place:siteName(J.site),cr:nf(pay)});if(G)G.ents=G.ents.filter(e=>e.k!=='cswell'&&e.k!=='cstank');csMarks();saveCareer();return pay}
function updCist(dt){const J=csOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.cs2))csMarks();if(!G.ents.some(e=>e.k==='cswell'))csEnts();const h=HL;if(!h||!h.alive||h.kind!=='heli'||!h.bucket)return;
  if(csDrop(h))return;const sp=Math.hypot(h.vx,h.vz);if(sp>CS_SPILL){J.spT+=dt;if(J.spT>1){J.spT=0;if(Math.random()<.15){h.bucket=0;radio('pilot','pilot.cs_spill');csSplash(h.x,h.y-4,h.z)}}}else J.spT=0}
function csDay(){const J=csOf();if(J){if(csLeft(J)){J.dry++;radio('ops','ops.cs_dry',{place:siteName(J.site)})}if(CAR.day>=J.due)csEnd();return}
  if(CAR.csOff&&CAR.day>CAR.csOff.due)CAR.csOff=null;const hot=CAR.tmp&&CAR.tmp.w>0;if(!CAR.csOff&&CAR.day>3&&(seasonOf()==='summer'||hot)&&Math.random()<(hot?.35:.06))CAR.csOff=csMake()}
function csHTML(){const J=csOf(),o=CAR.csOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('cs.title')}</b>`+(CAR.csN?` ${chip(th('cs.n',{count:CAR.csN}),'#8fd3ff')}`:'');
  if(J){s+=`<p>${th('cs.on',{place:siteName(J.site),count:csLeft(J)})}</p>`+(J.sold?`<p>${th('cs.sold',{count:J.sold})}</p>`:'')+`<p class="small">${th('cs.how',{m:CS_LO})}</p>`}
  else s+=`<p>${th('cs.offer',{place:siteName(o.site),count:o.st.length,cr:nf(o.per)})}</p><p class="small">${th('cs.how',{m:CS_LO})}</p>`+B(th('cs.take'),()=>{csTake();renderUI()},{k:'cstk',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+csHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='cstank'){drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,4,5,4),[.45,.55,.65]);drawMesh(MESH.crate,model(e.x+5,e.y,e.z,0,0,0,2,1.2,3),[.6,.45,.3]);return}
  if(e.k!=='cswell')return d2(e,s);const J=csOf(),q=J&&J.st[e.i],full=q&&q.got>=q.need,f=q?Math.min(1,q.got/q.need):0;
  drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,7,1.6,7),[.62,.58,.5]);drawMesh(MESH.crate,model(e.x,e.y+.2+f*1.3,e.z,0,0,0,6,.2,6),full?[.35,.6,.85]:f?[.4,.55,.65]:[.55,.45,.3]);
  for(let i=0;i<3;i++){const a=i*2.1;drawMesh(MESH.crate,model(e.x+Math.cos(a)*14,e.y,e.z+Math.sin(a)*14,a,0,0,4,3,4),[.75,.68,.55])}}}
