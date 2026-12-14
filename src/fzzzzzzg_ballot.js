// ---------------------------------------------------------------- the ballot boxes: on election night the county seat needs the sealed ballot boxes flown in from the outlying towns before the count closes. A party agent would pay well for one box to go missing on the way
const vbOf=()=>CAR&&CAR.vb||null;
const VB_N=3,VB_LIMIT=900;
function vbMake(){const tw=towns();for(let k=0;k<20;k++){const C=pick(tw);if(!C)continue;const o=tw.filter(t=>t.id!==C.id).map(t=>({t,d:Math.hypot(t.x-C.x,t.z-C.z)})).filter(q=>q.d>800).sort((a,b)=>a.d-b.d).slice(0,VB_N);
    if(o.length<VB_N)continue;return{seat:C.id,towns:o.map(q=>q.t.id),got:o.map(()=>0),st:'offer',t:0,carry:0,del:0,lost:0,per:Math.round((40+CAR.pilot.lvl*4)/10)*10}}return null}
function vbStart(){if(vbOf())return null;const J=vbMake();if(!J)return null;CAR.vb=J;radio('ops','ops.vb_call',{town:siteName(J.seat)});vbMarks();saveCareer();return J}
function vbTake(){const J=vbOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.vb_take',{town:siteName(J.seat)});vbMarks();saveCareer();return'ok'}
function vbMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.vb2);const J=vbOf();if(!J)return;const C=SITE[J.seat];if(C)G.marks.push({x:C.x,z:C.z,k:'mark.vb_seat',vb2:1});if(J.st!=='on')return;
  J.towns.forEach((id,i)=>{const T=SITE[id];if(T&&!J.got[i])G.marks.push({x:T.x,z:T.z,k:'mark.vb_box',vb2:1})})}
const vbOwner=J=>{const f=SITE[J.seat]&&SITE[J.seat].own;return FACS.includes(f)?f:null};
function vbCollect(i){const J=vbOf();if(!J||J.st!=='on'||J.got[i])return'no';if(typeof freeSeats==='function'&&HL&&HL.kind==='heli'&&freeSeats(HL)<1){radio('pilot','ui.vb_seats');return'no'}
  J.got[i]=1;J.carry++;radio('pilot','pilot.vb_got',{town:siteName(J.towns[i])});vbMarks();saveCareer();return'ok'}
function vbHand(){const J=vbOf();if(!J||!J.carry)return'no';const n=J.carry;J.del+=n;J.carry=0;let cr=n*J.per;const all=J.del===VB_N;if(all)cr+=J.per*2;money(cr);addXP(6*n);
  radio('ops',all?'ops.vb_all':'ops.vb_some',{cr:nf(cr),count:n});if(J.del+J.lost>=VB_N){deed(J.lost?'greed':'honor',1);const f=vbOwner(J);if(f&&!J.lost)addRep(f,1,true);logE('log.vb_done',{a:J.del,b:VB_N});vbEnd(J.lost?'short':'counted')}else saveCareer();return'ok'}
function vbLose(){const J=vbOf();if(!J||!J.carry)return'no';J.carry--;J.lost++;const cr=J.per*4,f=vbOwner(J);money(cr);deed('ruth',1);if(f)addRep(f,-3,true);radio('ops','ops.vb_lost',{cr:nf(cr)});logE('log.vb_lost',{cr:nf(cr)});
  if(J.del+J.lost>=VB_N)vbEnd('short');else saveCareer();return'ok'}
function vbEnd(how){const J=vbOf();if(!J)return;if(how==='late')radio('ops','ops.vb_late',{count:J.carry+J.got.filter(g=>!g).length});CAR.vbN=(CAR.vbN||0)+1;CAR.vbK=CAR.vbK||{counted:0,short:0,late:0};if(CAR.vbK[how]!=null)CAR.vbK[how]++;
  CAR.vb=null;vbMarks();saveCareer()}
function vbAction(h){const J=vbOf();if(!J||J.st!=='on'||!h||h.kind!=='heli')return null;if(J.carry&&atTown(h,J.seat))return{k:'act.vb_hand',v:{count:J.carry},fn:()=>vbHand()};
  for(let i=0;i<J.towns.length;i++)if(!J.got[i]&&atTown(h,J.towns[i]))return{k:'act.vb_collect',v:{},fn:()=>vbCollect(i)};return null}
function updBallot(dt){const J=vbOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.vb2))vbMarks();J.t+=dt;if(J.t>=VB_LIMIT)vbEnd('late')}
function vbDay(){const J=vbOf();if(J){if(J.st==='offer'&&Math.random()<.5){CAR.vb=null;vbMarks();saveCareer()}return}if(CAR.day>10&&Math.random()<.025)vbStart()}
function vbHTML(){const J=vbOf();if(!J&&!CAR.vbN)return'';const K=CAR.vbK||{counted:0,short:0,late:0};let s=`<div class="item"><b>${th('vb.title')}</b>`+(CAR.vbN?` ${chip(th('vb.n',{a:K.counted,b:K.short,c:K.late}),'#e0d8c8')}`:'');
  if(!J)return s+`<p>${th('vb.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('vb.offer',{town:siteName(J.seat),cr:nf(J.per*(VB_N+2))})}</p>`+B(th('vb.take'),()=>{vbTake();renderUI()},{k:'vbtake'})+'</div>';
  const left=J.got.filter(g=>!g).length;return s+`<p>${th('vb.on',{town:siteName(J.seat),a:left,b:J.carry,s:Math.max(0,Math.round(VB_LIMIT-J.t))})}</p>`+(J.carry?B(th('vb.lose',{cr:nf(J.per*4)}),()=>{vbLose();renderUI()},{k:'vblose'}):'')+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+vbHTML()}
{const fs=freeSeats;freeSeats=function(h){return fs(h)-((CAR&&CAR.vb&&CAR.vb.carry)||0)}}
