// ---------------------------------------------------------------- the hut halves: a walking club has a mountain hut built in two halves at the sawmill in town. Fly each half up on the line to the pad on the ridge and set it down square, pointing the way the builder marked, close enough that the crew can bolt the two together. A hard landing cracks the frame
const zvOf=()=>CAR&&CAR.zv||null;
const ZV_LINE=12,ZV_R=1.5,ZV_ERR=15,ZV_VY=1.2,ZV_HS=1,ZV_OFF=2.2,ZV_CRACK=3,ZV_TOWN=60,ZV_LIMIT=1500;
function zvSpot(J,i){const s=i?ZV_OFF:-ZV_OFF;return{x:J.x+Math.sin(J.hd)*s,z:J.z-Math.cos(J.hd)*s}}
function zvMake(){const tw=towns();for(let k=0;k<200;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(2000,4000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const g=terrH(x,z);
    if(g<WATER+40||Math.abs(terrH(x+6,z)-g)>2||Math.abs(terrH(x,z+6)-g)>2)continue;const own=SITE[T.id]&&SITE[T.id].own;
    return{town:T.id,own:FACS.includes(own)?own:null,x,z,g,hd:Math.round(rnd(0,360)/15)*15*Math.PI/180,st:'offer',ph:'load',n:0,q:[],crk:0,arm:true,t:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function zvStart(){if(zvOf())return null;const J=zvMake();if(!J)return null;CAR.zv=J;radio('ops','ops.zv_call',{town:siteName(J.town)});zvMarks();saveCareer();return J}
function zvTake(){const J=zvOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.zv_take',{deg:Math.round(J.hd*180/Math.PI)});zvEnts();zvMarks();saveCareer();return'ok'}
function zvMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zv2);const J=zvOf();if(!J)return;const T=SITE[J.town];if(J.st!=='on'||J.ph==='load'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.zv_load',zv2:1})}else{const p=zvSpot(J,J.n);G.marks.push({x:p.x,z:p.z,k:'mark.zv_pad',zv2:1})}}
function zvEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='zvpad'&&e.k!=='zvhut');const J=zvOf();if(!J||J.st!=='on')return;G.ents.push({k:'zvpad',x:J.x,y:J.g,z:J.z,ry:-J.hd});
  for(let i=0;i<J.n;i++){const p=zvSpot(J,i);G.ents.push({k:'zvhut',x:p.x,y:terrH(p.x,p.z),z:p.z,ry:-J.hd,set:1})}if(J.ph==='carry')G.ents.push({k:'zvhut',x:J.x,y:J.g,z:J.z,ry:0,hang:1})}
function zvLoad(){const J=zvOf();if(!J||J.ph!=='load')return'no';J.ph='carry';J.arm=true;radio('pilot','pilot.zv_loaded',{n:J.n+1});zvEnts();zvMarks();saveCareer();return'ok'}
function zvAction(h){const J=zvOf();if(!J||J.st!=='on'||J.ph!=='load'||!h||h.kind!=='heli'||!landedOK(h))return null;const T=SITE[J.town];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<ZV_TOWN)return{k:'act.zv_load',v:{n:J.n+1},fn:()=>zvLoad()};return null}
const zvErr=(h,J)=>{let e=(heading(h)-J.hd)%TAU;if(e>Math.PI)e-=TAU;if(e<-Math.PI)e+=TAU;return Math.abs(e)*180/Math.PI};
function zvFinish(how){const J=zvOf();if(!J)return;let cr=0;for(const q of J.q)cr+=Math.round(J.per*2*q/10)*10;if(how==='built'){if(!J.crk)cr+=J.per*2;deed('honor',1);if(J.own)addRep(J.own,1,true);addXP(6)}else addXP(1);if(cr)money(cr);
  radio('ops','ops.zv_'+how,{cr:nf(cr)});logE('log.zv',{cr:nf(cr)});zvEnd(how)}
function zvEnd(how){CAR.zvN=(CAR.zvN||0)+1;CAR.zvK=CAR.zvK||{built:0,lost:0};if(CAR.zvK[how]!=null)CAR.zvK[how]++;CAR.zv=null;if(G)G.ents=G.ents.filter(e=>e.k!=='zvpad'&&e.k!=='zvhut');zvMarks();saveCareer()}
function updHutHalves(dt){const J=zvOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.zv2))zvMarks();if(!G.ents.some(e=>e.k==='zvpad'))zvEnts();J.t+=dt;if(J.t>ZV_LIMIT){zvFinish('lost');return}
  if(J.ph!=='carry')return;const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const ry=h.y-ZV_LINE,gr=terrH(h.x,h.z),p=zvSpot(J,J.n),d=Math.hypot(h.x-p.x,h.z-p.z),vy=Math.abs(h.vy||0),hs=Math.hypot(h.vx||0,h.vz||0),err=zvErr(h,J);
  const e=G.ents.find(e=>e.k==='zvhut'&&e.hang);if(e){e.x=h.x;e.y=Math.max(gr,ry);e.z=h.z;e.ry=-heading(h)}
  if(ry>gr+1.5)J.arm=true;
  if(ry<=gr+.3&&J.arm){J.arm=false;if(vy>=ZV_VY){J.crk++;radio('pilot','pilot.zv_crack',{n:ZV_CRACK-J.crk});if(J.crk>=ZV_CRACK){zvFinish('lost');return}saveCareer();return}
    if(d<ZV_R&&err<ZV_ERR&&hs<ZV_HS){const q=Math.max(.3,1-d/ZV_R*.35-err/ZV_ERR*.35-J.crk*.1);J.q.push(q);J.n++;radio('pilot','pilot.zv_set',{n:J.n});if(J.n>=2){zvFinish('built');return}J.ph='load';zvEnts();zvMarks();saveCareer();return}
    G.prompt={k:'ui.zv_off',v:{d:Math.round(d*10)/10,a:Math.round(err)},age:0};return}
  if(d<60)G.prompt={k:'ui.zv_lower',v:{h:Math.round(ry-gr),d:Math.round(d*10)/10,a:Math.round(err)},age:0};else G.prompt={k:'ui.zv_carry',v:{d:Math.round(d)},age:0}}
function zvDay(){const J=zvOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.zv=null;zvMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)zvStart()}
function zvHTML(){const J=zvOf();if(!J&&!CAR.zvN)return'';const K=CAR.zvK||{built:0,lost:0};let s=`<div class="item"><b>${th('zv.title')}</b>`+(CAR.zvN?` ${chip(th('zv.n',{a:K.built,b:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('zv.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('zv.offer',{town:siteName(J.town),cr:nf(J.per*6)})}</p>`+B(th('zv.take'),()=>{zvTake();renderUI()},{k:'zvtake'})+'</div>';
  return s+`<p>${th('zv.'+J.ph,{town:siteName(J.town),n:J.n+1,c:ZV_CRACK-J.crk,deg:Math.round(J.hd*180/Math.PI)})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+zvHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k==='zvpad'){drawMesh(MESH.crate,model(e.x,e.y-.9,e.z,e.ry,0,0,5,1,9),[.55,.55,.52]);return}
  if(e.k==='zvhut'){drawMesh(MESH.house,model(e.x,e.y,e.z,e.ry,0,0,2.2),e.set?[.62,.42,.26]:[.72,.5,.3]);if(e.hang&&HL)drawMesh(MESH.pole,model(e.x,e.y+3.4,e.z,0,0,0,.5,Math.max(.1,(HL.y-e.y-3.4)/9),.5),[.15,.15,.15]);return}return d2(e,s)}}
