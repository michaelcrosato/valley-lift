// ---------------------------------------------------------------- the petal drop: a couple wants rose petals to come down over the chapel the moment they kiss. Be overhead, low and slow, inside a short window: too soon and the petals land on an empty yard, too late and the guests have gone in. A jilted suitor pays you to drop a sack of flour instead
const qzOf=()=>CAR&&CAR.qz||null;
const QZ_AT=240,QZ_WIN=20,QZ_R=60,QZ_HI=120,QZ_SLOW=20;
function qzMake(){const tw=towns();for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;const a=rnd(0,TAU),r=rnd(80,180),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r,g=terrH(x,z);if(g<=WATER+1)continue;
    const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,x,z,g,a:rnd(0,TAU),own:FACS.includes(own)?own:null,st:'offer',t:0,flour:false,per:Math.round((50+CAR.pilot.lvl*5)/10)*10}}return null}
function qzStart(){if(qzOf())return null;const J=qzMake();if(!J)return null;CAR.qz=J;radio('ops','ops.qz_call',{town:siteName(J.town)});qzMarks();saveCareer();return J}
function qzTake(){const J=qzOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.qz_take',{s:QZ_AT,w:QZ_WIN});qzEnts();qzMarks();saveCareer();return'ok'}
function qzFlour(){const J=qzOf();if(!J||J.st!=='on'||J.flour)return'no';J.flour=true;radio('pilot','pilot.qz_flour');saveCareer();return'ok'}
function qzMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.qz2);const J=qzOf();if(!J)return;if(J.st==='offer'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.qz_town',qz2:1});return}G.marks.push({x:J.x,z:J.z,k:'mark.qz_chapel',qz2:1})}
function qzEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='qzchapel');const J=qzOf();if(!J||J.st==='offer')return;G.ents.push({k:'qzchapel',x:J.x,y:J.g,z:J.z,a:J.a})}
function qzOver(h,J){if(!h||!h.alive||h.onGround)return false;return Math.hypot(h.x-J.x,h.z-J.z)<=QZ_R&&h.y-J.g<=QZ_HI&&Math.hypot(h.vx||0,h.vz||0)<=QZ_SLOW}
function qzDrop(J){const fl=J.flour,c=fl?[.95,.95,.92]:[.9,.2,.35];for(let i=0;i<60;i++)emit(J.x+rnd(-20,20),J.g+rnd(25,50),J.z+rnd(-20,20),rnd(-2,2),rnd(-1,0),rnd(-2,2),rnd(5,9),fl?1.2:.5,fl?2.5:.5,c[0],c[1],c[2],.9,0,.12);
  if(fl){const cr=J.per*5;money(cr);deed('greed',1);deed('ruth',1);if(J.own)addRep(J.own,-3,true);radio('ops','ops.qz_floured',{cr:nf(cr)});logE('log.qz_floured',{cr:nf(cr)});qzEnd('floured');return}
  {const cr=J.per*4;money(cr);addXP(12);deed('mercy',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.qz_done',{cr:nf(cr)});logE('log.qz_done',{cr:nf(cr)});qzEnd('kissed')}}
function qzEnd(how){const J=qzOf();if(!J)return;if(how==='late')radio('ops','ops.qz_late');CAR.qzN=(CAR.qzN||0)+1;CAR.qzK=CAR.qzK||{kissed:0,floured:0,missed:0};const k=how==='late'?'missed':how;if(CAR.qzK[k]!=null)CAR.qzK[k]++;
  CAR.qz=null;if(G)G.ents=G.ents.filter(e=>e.k!=='qzchapel');qzMarks();saveCareer()}
function updPetals(dt){const J=qzOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='qzchapel'))qzEnts();if(!G.marks.some(k=>k.qz2))qzMarks();J.t+=dt;
  if(J.t>QZ_AT+QZ_WIN){qzEnd('late');return}const h=HL;if(!h||h.kind!=='heli')return;const near=Math.hypot(h.x-J.x,h.z-J.z)<QZ_R*3;
  if(J.t<QZ_AT){if(near)G.prompt={k:'ui.qz_wait',v:{s:Math.ceil(QZ_AT-J.t)},age:0};return}
  if(qzOver(h,J))qzDrop(J);else if(near)G.prompt={k:'ui.qz_now',v:{h:QZ_HI,v:QZ_SLOW},age:0}}
function qzDay(){const J=qzOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.qz=null;qzMarks();saveCareer()}return}if(CAR.day>5&&Math.random()<.03)qzStart()}
function qzHTML(){const J=qzOf();if(!J&&!CAR.qzN)return'';const K=CAR.qzK||{kissed:0,floured:0,missed:0};let s=`<div class="item"><b>${th('qz.title')}</b>`+(CAR.qzN?` ${chip(th('qz.n',{a:K.kissed,b:K.floured,c:K.missed}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('qz.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('qz.offer',{town:siteName(J.town),cr:nf(J.per*4)})}</p>`+B(th('qz.take'),()=>{qzTake();renderUI()},{k:'qztake'})+'</div>';
  s+=`<p>${J.t<QZ_AT?th('qz.wait',{s:Math.ceil(QZ_AT-J.t)}):th('qz.now',{s:Math.max(0,Math.ceil(QZ_AT+QZ_WIN-J.t)),h:QZ_HI,v:QZ_SLOW})}</p>`;if(J.flour)return s+`<p>${th('qz.flouring')}</p></div>`;
  return s+B(th('qz.flour',{cr:nf(J.per*5)}),()=>{qzFlour();renderUI()},{k:'qzflour'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+qzHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='qzchapel')return d2(e,s);drawMesh(MESH.house,model(e.x,e.y,e.z,e.a,0,0,.9,1.3,1.4),[.92,.9,.85]);drawMesh(MESH.pole,model(e.x,e.y+5,e.z,0,0,0,.4,.5,.4),[.85,.85,.8]);
  for(let i=0;i<10;i++){const a=e.a+i/10*TAU;drawMesh(MESH.soldier,model(e.x+Math.sin(a)*14,e.y,e.z+Math.cos(a)*14,a+Math.PI,0,0,1,1,1),i<2?[.95,.95,.95]:[.3,.3,.4])}}}
