// ---------------------------------------------------------------- the wet cherries: rain has fallen on a ripe cherry orchard, and the fruit will split if it stays wet. The grower pays you to hover low and slow over the rows so the rotor wash shakes the water off. Too high does nothing, too low snaps the branches
const zbOf=()=>CAR&&CAR.zb||null;
const ZB_N=3,ZB_GAP=25,ZB_R=12,ZB_LO=5,ZB_HI=15,ZB_BRK=4,ZB_V=6,ZB_DRY=25,ZB_LIMIT=300;
function zbMake(){const tw=towns();for(let k=0;k<60;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(300,900),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;
    const g=terrH(x,z);if(g<WATER+3)continue;let ok=true;const cells=[];for(let i=0;i<ZB_N&&ok;i++)for(let j=0;j<ZB_N;j++){const cx=x+(i-1)*ZB_GAP,cz=z+(j-1)*ZB_GAP,cg=terrH(cx,cz);if(cg<WATER+2||Math.abs(cg-g)>12){ok=false;break}cells.push({x:cx,z:cz,w:100,br:0})}
    if(!ok)continue;const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,x,z,cells,own:FACS.includes(own)?own:null,st:'offer',t:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function zbStart(){if(zbOf())return null;const J=zbMake();if(!J)return null;CAR.zb=J;radio('ops','ops.zb_call',{town:siteName(J.town)});zbMarks();saveCareer();return J}
function zbTake(){const J=zbOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.zb_take',{s:ZB_LIMIT});zbEnts();zbMarks();saveCareer();return'ok'}
function zbMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.zb2);const J=zbOf();if(!J)return;G.marks.push({x:J.x,z:J.z,k:'mark.zb_orchard',zb2:1})}
function zbEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='zbtree');const J=zbOf();if(!J||J.st!=='on')return;J.cells.forEach((c,i)=>G.ents.push({k:'zbtree',i,x:c.x,y:terrH(c.x,c.z),z:c.z,t:Math.random()}))}
function zbDry(J){return J.cells.filter(c=>c.w<=0).length}
function zbFinish(){const J=zbOf();if(!J)return;const n=zbDry(J),br=J.cells.filter(c=>c.br).length;let cr=Math.round(J.per*5*n/J.cells.length/10)*10-Math.round(J.per/2)*br;if(n===J.cells.length&&!br)cr+=J.per;cr=Math.max(0,cr);
  if(cr)money(cr);if(n===J.cells.length)deed('honor',1);if(br)deed('ruth',br);if(J.own)addRep(J.own,n>=7&&!br?1:n<3||br>2?-1:0,true);addXP(2+n);
  const how=n>=7?'saved':n>0?'part':'lost';radio('ops','ops.zb_'+how,{n,b:br,cr:nf(cr)});logE('log.zb',{n,cr:nf(cr)});zbEnd(how)}
function zbEnd(how){CAR.zbN=(CAR.zbN||0)+1;CAR.zbK=CAR.zbK||{saved:0,part:0,lost:0};if(CAR.zbK[how]!=null)CAR.zbK[how]++;CAR.zb=null;if(G)G.ents=G.ents.filter(e=>e.k!=='zbtree');zbMarks();saveCareer()}
function updCherry(dt){const J=zbOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.zb2))zbMarks();if(!G.ents.some(e=>e.k==='zbtree'))zbEnts();J.t+=dt;
  if(J.t>ZB_LIMIT||zbDry(J)===J.cells.length){zbFinish();return}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;if(Math.hypot(h.x-J.x,h.z-J.z)>ZB_GAP*3)return;let near=null,nd=1e9;for(const c of J.cells){const d=Math.hypot(h.x-c.x,h.z-c.z);if(d<nd){nd=d;near=c}}
  if(!near||nd>ZB_R)return;const agl=h.y-terrH(near.x,near.z),v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(agl<ZB_BRK){if(!near.br){near.br=1;radio('pilot','pilot.zb_snap')}G.prompt={k:'ui.zb_low',v:{},age:0};return}
  if(agl>ZB_HI){G.prompt={k:'ui.zb_high',v:{},age:0};return}if(v>ZB_V){G.prompt={k:'ui.zb_fast',v:{},age:0};return}
  if(agl>=ZB_LO&&near.w>0){near.w=Math.max(0,near.w-ZB_DRY*dt);G.prompt={k:'ui.zb_dry',v:{n:zbDry(J),of:J.cells.length,s:Math.max(0,Math.ceil(ZB_LIMIT-J.t))},age:0}}}
function zbDay(){const J=zbOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.zb=null;zbMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)zbStart()}
function zbHTML(){const J=zbOf();if(!J&&!CAR.zbN)return'';const K=CAR.zbK||{saved:0,part:0,lost:0};let s=`<div class="item"><b>${th('zb.title')}</b>`+(CAR.zbN?` ${chip(th('zb.n',{a:K.saved,b:K.part,c:K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('zb.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('zb.offer',{town:siteName(J.town),cr:nf(J.per*6)})}</p>`+B(th('zb.take'),()=>{zbTake();renderUI()},{k:'zbtake'})+'</div>';
  return s+`<p>${th('zb.on',{n:zbDry(J),of:J.cells.length,s:Math.max(0,Math.ceil(ZB_LIMIT-J.t))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+zbHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='zbtree')return d2(e,s);const J=zbOf(),c=J&&J.cells[e.i],w=c?c.w/100:0;drawMesh(MESH.pole,model(e.x,e.y,e.z,0,0,0,.6,3,.6),[.35,.25,.18]);
  drawMesh(MESH.ball,model(e.x,e.y+5,e.z,0,0,0,4,3,4),c&&c.br?[.4,.3,.2]:[.2+.05*w,.45-.1*w,.2+.2*w])}}
