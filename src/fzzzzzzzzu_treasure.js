// ---------------------------------------------------------------- the treasure hunt: an old eccentric's will left a chest of gold at the end of a trail of three cairns, each clue a bearing and a distance from the last. The heirs hire you to find it before the treasure hunters do. When you lift the lid, you decide whose gold it is
const vqOf=()=>CAR&&CAR.vq||null;
const VQ_N=3,VQ_MIN=600,VQ_MAX=1200,VQ_DIG=25,VQ_TOWN=80,VQ_LIMIT=1200,VQ_QUICK=600;
function vqLeg(x,z){for(let k=0;k<30;k++){const s=Math.random()*8|0,a=s*Math.PI/4,d=Math.round(rnd(VQ_MIN,VQ_MAX)/100)*100,nx=x+Math.sin(a)*d,nz=z-Math.cos(a)*d;
    if(Math.abs(nx)>MAPR*.9||Math.abs(nz)>MAPR*.9||terrH(nx,nz)<WATER+1)continue;return{x:nx,z:nz,s,d}}return null}
function vqMake(){const tw=towns();for(let k=0;k<40;k++){const T=pick(tw);if(!T)continue;const P=[];let x=T.x,z=T.z;for(let i=0;i<VQ_N;i++){const L=vqLeg(x,z);if(!L)break;P.push(L);x=L.x;z=L.z}if(P.length<VQ_N)continue;
    const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,P,i:0,own:FACS.includes(own)?own:null,st:'offer',ph:'hunt',t:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
const vqClue=J=>{const L=J.P[J.i];return{d:t('dir.'+L.s),m:nf(L.d),from:J.i?th('vq.from_cairn'):siteName(J.town),n:J.i+1,of:VQ_N}};
function vqStart(){if(vqOf())return null;const J=vqMake();if(!J)return null;CAR.vq=J;radio('ops','ops.vq_call',{town:siteName(J.town)});vqMarks();saveCareer();return J}
function vqTake(){const J=vqOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.vq_take',vqClue(J));vqEnts();vqMarks();saveCareer();return'ok'}
function vqMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.vq2);const J=vqOf();if(!J)return;const T=SITE[J.town];if((J.st==='offer'||J.ph==='chest'||J.i===0)&&T)G.marks.push({x:T.x,z:T.z,k:J.ph==='chest'?'mark.vq_heirs':'mark.vq_town',vq2:1})}
function vqEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='vqcairn');const J=vqOf();if(!J||J.st!=='on')return;for(let i=0;i<=Math.min(J.i,VQ_N-1);i++){const L=J.P[i];if(i===VQ_N-1&&J.ph==='chest')continue;G.ents.push({k:'vqcairn',x:L.x,y:terrH(L.x,L.z),z:L.z,i})}}
function vqDig(){const J=vqOf();if(!J||J.st!=='on'||J.ph!=='hunt')return'no';J.i++;addXP(4);if(J.i>=VQ_N){J.ph='chest';radio('pilot','pilot.vq_chest',{town:siteName(J.town)})}else radio('pilot','pilot.vq_cairn',vqClue(J));vqEnts();vqMarks();saveCareer();return'ok'}
function vqHeirs(){const J=vqOf();if(!J||J.ph!=='chest')return'no';let cr=J.per*5;if(J.t<VQ_QUICK)cr+=J.per;money(cr);addXP(14);deed('honor',1);if(J.own)addRep(J.own,2,true);radio('ops','ops.vq_heirs',{cr:nf(cr)});logE('log.vq_heirs',{cr:nf(cr)});vqEnd('returned');return'ok'}
function vqKeep(){const J=vqOf();if(!J||J.ph!=='chest')return'no';const cr=J.per*8;money(cr);deed('greed',2);if(J.own)addRep(J.own,-3,true);radio('ops','ops.vq_kept',{cr:nf(cr)});logE('log.vq_kept',{cr:nf(cr)});vqEnd('kept');return'ok'}
function vqAction(h){const J=vqOf();if(!J||J.st!=='on'||!h||h.kind!=='heli'||!landedOK(h))return null;
  if(J.ph==='hunt'){const L=J.P[J.i];return Math.hypot(h.x-L.x,h.z-L.z)<VQ_DIG?{k:'act.vq_dig',v:{},fn:()=>vqDig()}:null}
  const T=SITE[J.town];return T&&Math.hypot(h.x-T.x,h.z-T.z)<VQ_TOWN?{k:'act.vq_heirs',v:{},fn:()=>vqHeirs()}:null}
function vqEnd(how){const J=vqOf();if(!J)return;if(how==='beaten')radio('ops','ops.vq_beaten');CAR.vqN=(CAR.vqN||0)+1;CAR.vqK=CAR.vqK||{returned:0,kept:0,beaten:0};if(CAR.vqK[how]!=null)CAR.vqK[how]++;CAR.vq=null;if(G)G.ents=G.ents.filter(e=>e.k!=='vqcairn');vqMarks();saveCareer()}
function updTreasure(dt){const J=vqOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.ents.some(e=>e.k==='vqcairn'))vqEnts();J.t+=dt;
  if(J.ph==='hunt'&&J.t>VQ_LIMIT){if(J.own)addRep(J.own,-1,true);vqEnd('beaten');return}const h=HL;if(!h||h.kind!=='heli')return;
  if(J.ph==='hunt'){const L=J.P[J.i],d=Math.hypot(h.x-L.x,h.z-L.z);G.prompt={k:d<VQ_DIG*4?'ui.vq_near':'ui.vq_clue',v:vqClue(J),age:0}}}
function vqDay(){const J=vqOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.vq=null;vqMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)vqStart()}
function vqHTML(){const J=vqOf();if(!J&&!CAR.vqN)return'';const K=CAR.vqK||{returned:0,kept:0,beaten:0};let s=`<div class="item"><b>${th('vq.title')}</b>`+(CAR.vqN?` ${chip(th('vq.n',{a:K.returned,b:K.kept,c:K.beaten}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('vq.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('vq.offer',{town:siteName(J.town),cr:nf(J.per*5)})}</p>`+B(th('vq.take'),()=>{vqTake();renderUI()},{k:'vqtake'})+'</div>';
  if(J.ph==='hunt')return s+`<p>${th('vq.clue',vqClue(J))}</p></div>`;
  return s+`<p>${th('vq.chest',{town:siteName(J.town)})}</p>`+B(th('vq.keep',{cr:nf(J.per*8)}),()=>{vqKeep();renderUI()},{k:'vqkeep'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+vqHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='vqcairn')return d2(e,s);if(e.i===VQ_N-1)drawMesh(MESH.crate,model(e.x,e.y,e.z,.3,0,0,1.2,.7,.8),[.45,.3,.15]);else drawMesh(MESH.drum,model(e.x,e.y,e.z,0,0,0,1.2,1.3,1.2),[.6,.6,.58])}}
