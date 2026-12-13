// ---------------------------------------------------------------- prisoner exchanges: the relief people broker a swap between two outfits. Pick up the prisoners one side holds, land at the field between them and sit still while both sides check the faces, then fly the other side's people home. A third outfit would pay well to have the prisoners land in its town instead, and somebody always wants the swap to fail
const PX_HOLD=12;
const pxOf=()=>CAR&&CAR.px||null;
function pxMake(){const T=towns().filter(s=>FAC[s.own]&&!hostileTo(s.own));for(let i=0;i<30;i++){const a=pick(T),b=pick(T);if(!a||!b||a.own===b.own)continue;const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<1200||d>4500)continue;
    const p=landSpot((a.x+b.x)/2,(a.z+b.z)/2,rnd(0,200));if(!p)continue;const c=pick(FACS.filter(f=>f!==a.own&&f!==b.own&&f!=='relief'&&FAC[f]));const ct=c&&pick(SITES.filter(s=>s.type==='town'&&s.own===c));
    const per=Math.round((250+CAR.pilot.lvl*20)/50)*50;return{ta:a.id,tb:b.id,A:a.own,B:b.own,f:{x:p.x,z:p.z},n:2+(Math.random()*2|0),st:'board',t:0,amb:Math.random()<.3,ambDone:0,per,c:ct?c:null,ct:ct?ct.id:null,bribe:Math.round(per*2.2/50)*50,due:CAR.day+1}}return null}
function pxTake(){const o=CAR.pxOff;if(!o||pxOf())return'no';o.due=CAR.day+2;CAR.px=o;CAR.pxOff=null;radio('ops','ops.px_go',{place:siteName(o.ta)});pxMarks();pxEnts();saveCareer();return'ok'}
function pxMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.px2);const J=pxOf();if(!J)return;const s=SITE[J.ta];
  if((J.st==='board'||J.st==='back')&&s)G.marks.push({x:s.x,z:s.z,k:'mark.px_town',px2:1});if(J.st==='out'||J.st==='wait')G.marks.push({x:J.f.x,z:J.f.z,k:'mark.px_field',px2:1})}
function pxEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='pxfield');const J=pxOf();if(J)G.ents.push({k:'pxfield',x:J.f.x,z:J.f.z,y:terrH(J.f.x,J.f.z),A:J.A,B:J.B})}
function pxBoard(h){const J=pxOf();if(!J||J.st!=='board')return'no';if(freeSeats(h)<J.n)return'seats';J.st='out';radio('pilot','pilot.px_boarded');pxMarks();saveCareer();return'ok'}
function pxAmbush(){const J=pxOf();if(!J||!G||J.ambDone)return;J.ambDone=1;const f=pick(FACS.filter(x=>x!==J.A&&x!==J.B&&x!=='relief'))||'front';const a0=rnd(0,TAU);
  for(let i=0;i<4;i++){const a=a0+rnd(-.4,.4),d=rnd(220,320);let x=J.f.x+Math.cos(a)*d,z=J.f.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1){x=J.f.x+150+i*3;z=J.f.z}const e=infantry(x,z,'e',null);e.fac=f;e.hunt=1;e.btyG=1;e.grp='px';G.ents.push(e)}radio('ops','ops.px_ambush')}
function pxSwap(){const J=pxOf();if(!J||J.st!=='wait')return'no';J.st='back';J.t=0;radio('pilot','pilot.px_swapped');pxMarks();saveCareer();return'ok'}
function pxHome(){const J=pxOf();if(!J||J.st!=='back')return 0;CAR.px=null;const pay=J.per;money(pay);addXP(30);addRep('relief',2,true);addRep(J.A,1,true);addRep(J.B,1,true);deed('honor');CAR.pxN=(CAR.pxN||0)+1;
  radio('ops','ops.px_paid',{place:siteName(J.ta),cr:nf(pay)});logE('log.px_done',{cr:nf(pay)});pxClean();saveCareer();return pay}
function pxSell(){const J=pxOf();if(!J||J.st!=='out'||!J.c)return 0;CAR.px=null;money(J.bribe);addRep(J.c,2,true);addRep(J.A,-3,true);addRep(J.B,-4,true);addRep('relief',-3,true);
  radio('ops','ops.px_sold',{fac:facName(J.c),cr:nf(J.bribe)});logE('log.px_done',{cr:nf(J.bribe)});pxClean();saveCareer();return J.bribe}
function pxClean(){if(G)G.ents=G.ents.filter(e=>e.k!=='pxfield');pxMarks()}
function pxAction(h){const J=pxOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(J.st==='board'&&atTown(h,J.ta)){if(freeSeats(h)<J.n){G.prompt={k:'ui.tour_seats',age:0};return null}return{k:'act.px_board',v:{count:J.n},fn:()=>pxBoard(h)}}
  if(J.st==='back'&&atTown(h,J.ta))return{k:'act.px_home',v:{count:J.n},fn:()=>pxHome()};
  if(J.st==='out'&&J.ct&&atTown(h,J.ct))return{k:'act.px_sell',v:{fac:facName(J.c),cr:nf(J.bribe)},fn:()=>pxSell()};return null}
function updPx(dt){const J=pxOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.px2))pxMarks();if(!G.ents.some(e=>e.k==='pxfield'))pxEnts();const h=HL;if(!h||h.kind!=='heli')return;
  const at=h.onGround&&landedOK(h)&&Math.hypot(J.f.x-h.x,J.f.z-h.z)<60;
  if(J.st==='out'&&at){J.st='wait';J.t=0;if(J.amb)pxAmbush();pxMarks();return}
  if(J.st==='wait'){if(!at){J.st='out';J.t=0;radio('pilot','pilot.px_abort');return}J.t+=dt;G.prompt={k:'ui.px_wait',v:{s:Math.max(0,Math.ceil(PX_HOLD-J.t))},age:0};if(J.t>=PX_HOLD)pxSwap()}}
function pxDay(){const J=pxOf();if(J){if(CAR.day>=J.due){CAR.px=null;if(J.st!=='board')addRep('relief',-1,true);radio('ops','ops.px_late');pxClean();saveCareer()}return}
  if(CAR.pxOff&&CAR.day>CAR.pxOff.due)CAR.pxOff=null;if(!CAR.pxOff&&CAR.day>6&&Math.random()<.05)CAR.pxOff=pxMake()}
function pxHTML(){const J=pxOf(),o=CAR.pxOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('px.title')}</b>`+(CAR.pxN?` ${chip(th('px.n',{count:CAR.pxN}),'#cfe3ff')}`:'');
  if(J){const k={board:'px.board',out:'px.out',wait:'px.out',back:'px.back'}[J.st];s+=`<p>${th(k,{place:siteName(J.ta)})}</p>`;if(J.st==='out'&&J.c)s+=`<p class="small">${th('px.bribe',{fac:facName(J.c),cr:nf(J.bribe),place:siteName(J.ct)})}</p>`}
  else s+=`<p>${th('px.offer',{a:facName(o.A),b:facName(o.B),pa:siteName(o.ta),pb:siteName(o.tb),count:o.n,cr:nf(o.per)})}</p>`+B(th('px.take'),()=>{pxTake();renderUI()},{k:'pxtk',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+pxHTML()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.px;return fs(h)-(J&&J.st!=='board'?J.n:0)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='pxfield')return d2(e,s);const ca=(FAC[e.A]&&FAC[e.A].rgb)||[.7,.7,.7],cb=(FAC[e.B]&&FAC[e.B].rgb)||[.7,.7,.7];
  drawMesh(MESH.crate,model(e.x,e.y,e.z,0,0,0,4,1.1,1.6),[.55,.42,.3]);
  [[-18,ca],[18,cb]].forEach(([dx,c])=>{drawMesh(MESH.pole,model(e.x+dx,e.y,e.z,0,0,0,.3,.3,.3),[.75,.75,.75]);drawMesh(MESH.crate,model(e.x+dx,e.y+5.6,e.z+.7,0,0,0,.1,.9,1.4),c);drawMesh(MESH.truck,model(e.x+dx*1.6,e.y,e.z-6,dx>0?-1.4:1.4,0,0,1,1,1),[.45,.45,.4])});
  drawMesh(MESH.crate,model(e.x,e.y+.01,e.z,0,0,0,60,.05,1),[.9,.9,.85])}}
