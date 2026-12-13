// ---------------------------------------------------------------- banner tows: a long cloth sign on the line under the helicopter, flown slow and low past the towns. A merchant pays for the eyes on it; a faction pays more to put its slogan over towns that don't share it
const BT_HOLD=8;
const btOf=()=>CAR&&CAR.bt||null;
function btMake(){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));if(T.length<3)return null;const n=Math.min(T.length,3+(Math.random()*2|0));const list=T.slice().sort(()=>Math.random()-.5).slice(0,n).map(s=>s.id);
  const pol=Math.random()<.45,f=pol?pick(FACS.filter(x=>FAC[x]&&!hostileTo(x))):null;if(pol&&!f)return null;
  return{kind:pol?'fac':'shop',f,towns:list,done:[],t:{},per:Math.round((pol?260:170)+CAR.pilot.lvl*8),due:CAR.day+2,on:0,torn:0}}
function btTake(){const o=CAR.btOff;if(!o||btOf())return'no';CAR.bt=o;CAR.btOff=null;radio('ops',o.kind==='fac'?'ops.bt_go_fac':'ops.bt_go',{count:o.towns.length,fac:o.f?facName(o.f):''});btMarks();saveCareer();return'ok'}
function btMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.bt2);const J=btOf();if(!J)return;if(!J.on){G.marks.push({x:SITE.base.x,z:SITE.base.z,k:'mark.bt_hook',bt2:1});return}
  for(const id of J.towns)if(!J.done.includes(id))G.marks.push({x:SITE[id].x,z:SITE[id].z,k:'mark.bt_town',bt2:1})}
function btEnd(){const J=btOf();if(!J)return 0;CAR.bt=null;if(G)G.ents=G.ents.filter(e=>e.k!=='bntow');const n=J.done.length,pay=n*J.per;if(pay)money(pay);
  if(n){addXP(8+n*5);if(J.kind==='fac'){addRep(J.f,n>=J.towns.length?2:1,true);for(const id of J.done){const o=SITE[id].own;if(FAC[o]&&o!==J.f&&o!=='you')addRep(o,-1,true)}}}
  CAR.btN=(CAR.btN||0)+n;radio('ops',n?'ops.bt_paid':'ops.bt_none',{cr:nf(pay),count:n});logE('log.bt_done',{count:n,cr:nf(pay)});btMarks();saveCareer();return pay}
function btAction(h){const J=btOf();if(!J||!G||J.on)return null;if(where()!=='base')return null;return{k:'act.bt_hook',fn:()=>{J.on=1;radio('pilot','pilot.bt_hooked');btMarks();saveCareer()}}}
function btTail(h){const sp=Math.hypot(h.vx,h.vz),ux=sp>1?h.vx/sp:-(h.az?h.az[0]:0),uz=sp>1?h.vz/sp:-(h.az?h.az[2]:1);return{x:h.x-ux*30,z:h.z-uz*30,y:h.y-14,ry:Math.atan2(ux,uz)}}
function updBanner(dt){const J=btOf();if(!J||!G||state!=='play'||!J.on)return;if(!G.marks.some(k=>k.bt2))btMarks();const h=HL;if(!h||!h.alive)return;
  if(!G.ents.some(e=>e.k==='bntow'))G.ents.push({k:'bntow',x:h.x,y:h.y,z:h.z});const e=G.ents.find(e=>e.k==='bntow');const tl=btTail(h);Object.assign(e,tl);
  if(h.onGround)return;const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz),tagl=tl.y-terrH(tl.x,tl.z);
  if(tagl<2&&sp>6){J.torn=1;radio('pilot','pilot.bt_torn');btEnd();return}
  for(const id of J.towns){if(J.done.includes(id))continue;const s=SITE[id];if(Math.hypot(s.x-h.x,s.z-h.z)>450)continue;
    if(agl<40||agl>180||sp<8||sp>28){G.prompt={k:'ui.bt_how',age:0};continue}J.t[id]=(J.t[id]||0)+dt;G.prompt={k:'ui.bt_seen',v:{s:Math.max(0,Math.ceil(BT_HOLD-J.t[id]))},age:0};
    if(J.t[id]>=BT_HOLD){J.done.push(id);const left=J.towns.length-J.done.length;radio('pilot',left?'pilot.bt_town':'pilot.bt_all',{place:siteName(id),count:left});btMarks();if(!left)btEnd()}}}
function btDay(){const J=btOf();if(J){if(CAR.day>J.due)btEnd();return}if(CAR.btOff&&CAR.day>CAR.btOff.due)CAR.btOff=null;if(!CAR.btOff&&CAR.day>2&&Math.random()<.15)CAR.btOff=btMake()}
function btHTML(){const J=btOf(),o=CAR.btOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('bt.title')}</b>`+(CAR.btN?` ${chip(th('bt.n',{count:CAR.btN}),'#ffe8a0')}`:'');const X=J||o;
  const names=X.towns.map(id=>esc(siteName(id))).join(', ');
  if(J)s+=`<p>${th(J.on?'bt.flying':'bt.hook',{count:J.towns.length-J.done.length,places:names})}</p><p class="small">${th('bt.how')}</p>`;
  else s+=`<p>${th(o.kind==='fac'?'bt.offer_fac':'bt.offer',{count:o.towns.length,places:names,cr:nf(o.per),fac:o.f?facName(o.f):''})}</p>`+(o.kind==='fac'?`<p class="small">${th('bt.risk')}</p>`:'')+B(th('bt.take'),()=>{btTake();renderUI()},{k:'btt',cls:'primary'});
  return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+btHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='bntow')return d2(e,s);const J=btOf();const c=J&&J.kind==='fac'&&FAC[J.f]?FAC[J.f].rgb:[1,.95,.8];
  drawMesh(MESH.crate,model(e.x,e.y-2,e.z,e.ry,0,0,.15,4,18),c);drawMesh(MESH.crate,model(e.x,e.y+1.9,e.z,e.ry,0,0,.2,.15,18.2),[.2,.2,.2])}}
