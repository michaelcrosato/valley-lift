// ---------------------------------------------------------------- downwash work: the rotor's wind is a tool. After a summer storm an orchard pays to have the rain blown off its cherries before the fruit splits; in winter a farm pays to have heavy snow blown off barn roofs before they give way. Hover low and slow over each tree row or roof in turn, but not too low, or you do the damage yourself
const DW_HOLD=2.5,DW_T=300;
const DW_K={cherry:{n:6,lo:6,hi:20,pay:90},snow:{n:4,lo:8,hi:22,pay:140}};
const dwOf=()=>CAR&&CAR.dw||null;
function dwMake(k){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));const s=pick(T);if(!s)return null;const p=landSpot(s.x,s.z,rnd(350,550));if(!p)return null;const K=DW_K[k],a=rnd(0,TAU);
  const cells=[];for(let i=0;i<K.n;i++){const r=i%2,c=i>>1,x=p.x+Math.cos(a)*c*26-Math.sin(a)*r*26,z=p.z+Math.sin(a)*c*26+Math.cos(a)*r*26;cells.push({x,z,t:0,done:0,bad:0})}
  return{k,site:s.id,cells,per:Math.round((K.pay+CAR.pilot.lvl*6)/10)*10,due:CAR.day+1,st:'wait',t:DW_T}}
function dwTake(){const o=CAR.dwOff;if(!o||dwOf())return'no';CAR.dw=o;CAR.dwOff=null;radio('ops','ops.dw_go_'+o.k,{place:siteName(o.site)});dwEnts();dwMarks();saveCareer();return'ok'}
function dwMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.dw2);const J=dwOf();if(!J)return;const c=J.cells[0];G.marks.push({x:c.x,z:c.z,k:'mark.dw_'+J.k,dw2:1})}
function dwEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='dwcell');const J=dwOf();if(!J)return;J.cells.forEach((c,i)=>G.ents.push({k:'dwcell',i,kind:J.k,x:c.x,z:c.z,y:terrH(c.x,c.z)}))}
function dwEnd(){const J=dwOf();if(!J)return 0;CAR.dw=null;const s=SITE[J.site];const good=J.cells.filter(c=>c.done&&!c.bad).length,bad=J.cells.filter(c=>c.bad).length;const pay=good*J.per;
  if(pay){money(pay);addXP(6+good*2)}if(FAC[s.own])addRep(s.own,bad?-1:good>=J.cells.length?1:0,true);CAR.dwN=(CAR.dwN||0)+(good?1:0);
  radio('ops',pay?'ops.dw_paid':'ops.dw_none',{cr:nf(pay),count:bad});logE('log.dw_done_'+J.k,{place:siteName(J.site),cr:nf(pay)});if(G)G.ents=G.ents.filter(e=>e.k!=='dwcell');dwMarks();saveCareer();return pay}
function updWash(dt){const J=dwOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.dw2))dwMarks();if(!G.ents.some(e=>e.k==='dwcell'))dwEnts();const h=HL;if(!h||!h.alive)return;
  const c0=J.cells[0];if(J.st==='wait'){if(Math.hypot(h.x-c0.x,h.z-c0.z)<400){J.st='on';radio('pilot','pilot.dw_on_'+J.k)}return}
  J.t-=dt;if(J.t<=0){radio('pilot','pilot.dw_late');dwEnd();return}if(h.onGround)return;const K=DW_K[J.k];
  const c=J.cells.find(q=>!q.done&&Math.hypot(q.x-h.x,q.z-h.z)<10);const left=J.cells.filter(q=>!q.done).length;
  if(!c){G.prompt={k:'ui.dw_find',v:{count:left,s:Math.ceil(J.t)},age:0};return}
  const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz);
  if(agl<K.lo-1&&!c.bad){c.bad=1;c.done=1;radio('pilot','pilot.dw_bad_'+J.k);if(J.cells.every(q=>q.done))dwEnd();return}
  if(agl>=K.lo&&agl<=K.hi&&sp<5){c.t+=dt;G.prompt={k:'ui.dw_hold',v:{n:Math.min(99,Math.round(c.t/DW_HOLD*100)),count:left,s:Math.ceil(J.t)},age:0};
    if(Math.random()<.6){const y=terrH(c.x,c.z)+2;for(let i=0;i<3;i++)emit(c.x+rnd(-8,8),y+rnd(0,3),c.z+rnd(-8,8),rnd(-6,6),rnd(0,2),rnd(-6,6),.8,.4,1.2,J.k==='snow'?1:.75,J.k==='snow'?1:.85,J.k==='snow'?1:.95,.6,2,.5)}
    if(c.t>=DW_HOLD){c.done=1;if(J.cells.every(q=>q.done))dwEnd();else saveCareer()}}
  else G.prompt={k:'ui.dw_height',v:{lo:K.lo,hi:K.hi},age:0}}
function dwDay(){const J=dwOf();if(J){if(CAR.day>J.due)dwEnd();return}if(CAR.dwOff&&CAR.day>CAR.dwOff.due)CAR.dwOff=null;const se=seasonOf();
  if(!CAR.dwOff&&CAR.day>2){if(se==='summer'&&Math.random()<(wevOn('storm')?.5:.12))CAR.dwOff=dwMake('cherry');else if(se==='winter'&&Math.random()<.15)CAR.dwOff=dwMake('snow')}}
function dwHTML(){const J=dwOf(),o=CAR.dwOff;if(!J&&!o)return'';const k=(J||o).k;let s=`<div class="item"><b>${th('dw.title_'+k)}</b>`+(CAR.dwN?` ${chip(th('dw.n',{count:CAR.dwN}),'#d8f0c0')}`:'');
  if(J)s+=`<p>${th('dw.on',{place:siteName(J.site),count:J.cells.filter(c=>!c.done).length})}</p><p class="small">${th('dw.how_'+k,{lo:DW_K[k].lo,hi:DW_K[k].hi})}</p>`;
  else s+=`<p>${th('dw.offer_'+k,{place:siteName(o.site),count:o.cells.length,cr:nf(o.per)})}</p><p class="small">${th('dw.how_'+k,{lo:DW_K[k].lo,hi:DW_K[k].hi})}</p>`+B(th('dw.take'),()=>{dwTake();renderUI()},{k:'dwt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+dwHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='dwcell')return d2(e,s);const J=dwOf(),c=J&&J.cells[e.i],dn=c&&c.done,bd=c&&c.bad;
  if(e.kind==='cherry'){for(let k=-1;k<=1;k++)drawMesh(MESH.crate,model(e.x+k*7,e.y,e.z,0,0,0,2.4,2.6,2.4),bd?[.45,.3,.2]:dn?[.25,.6,.25]:[.35,.5,.3])}
  else{drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,9,3.5,7),bd?[.35,.25,.2]:[.55,.3,.22]);drawMesh(MESH.crate,model(e.x,e.y+3.9,e.z,0,0,0,9.5,.4,7.5),dn&&!bd?[.4,.35,.3]:[.95,.96,1])}}}
