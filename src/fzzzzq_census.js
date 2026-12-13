// ---------------------------------------------------------------- wildlife counts: the relief office wants the wild herds counted before the season's hunting permits are set. Fly over each marked count area low and slow enough to count, but not so low that the herds bolt, then bring the tally sheets back to base. Poachers would pay well for a map of where the herds are
const CN_R=180,CN_HOLD=8,CN_LO=40,CN_HI=150,CN_SPD=25;
const cnOf=()=>CAR&&CAR.cn||null;
function cnMake(){const B=SITE.base,n=Math.round(rnd(3,4)),zs=[];for(let i=0;i<30&&zs.length<n;i++){const q=landSpot(B.x,B.z,rnd(1500,4200));if(!q||terrH(q.x,q.z)<WATER+5)continue;
  if(SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<500)||zs.some(z=>Math.hypot(z.x-q.x,z.z-q.z)<700))continue;zs.push({x:q.x,z:q.z,t:0,low:0,done:0,spook:0})}
  if(zs.length<3)return null;const per=Math.round((180+CAR.pilot.lvl*15)/10)*10;return{zs,per,bribe:Math.round(per*zs.length*1.6/50)*50,due:CAR.day+1}}
function cnTake(){const o=CAR.cnOff;if(!o||cnOf())return'no';o.due=CAR.day+5;CAR.cn=o;CAR.cnOff=null;radio('ops','ops.cn_go',{count:o.zs.length});cnMarks();saveCareer();return'ok'}
function cnMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.cn2);const J=cnOf();if(J)for(const z of J.zs)if(!z.done)G.marks.push({x:z.x,z:z.z,k:'mark.cn_zone',cn2:1})}
const cnLeft=J=>J.zs.filter(z=>!z.done).length;
function cnHand(){const J=cnOf();if(!J||cnLeft(J))return 0;const good=J.zs.filter(z=>!z.spook).length,bad=J.zs.length-good;let pay=good*J.per+Math.round(bad*J.per*.5);if(!bad)pay+=J.per;
  CAR.cn=null;money(pay);addXP(25);addRep('relief',bad?1:2,true);if(!bad)deed('mercy');CAR.cnN=(CAR.cnN||0)+1;radio('ops',bad?'ops.cn_paid_spooked':'ops.cn_paid',{cr:nf(pay),count:bad});logE('log.cn_done',{cr:nf(pay)});cnMarks();saveCareer();return pay}
function cnSell(){const J=cnOf();if(!J||cnLeft(J))return 0;CAR.cn=null;money(J.bribe);addRep('relief',-3,true);const W=wildPop();for(const z of J.zs){const i=wzOf(z.x,z.z);W[i]=+Math.max(.1,W[i]-.15).toFixed(2)}
  radio('ops','ops.cn_sold',{cr:nf(J.bribe)});logE('log.cn_sold',{cr:nf(J.bribe)});cnMarks();saveCareer();return J.bribe}
function cnAction(h){const J=cnOf();if(!J||cnLeft(J)||!h||h.kind!=='heli'||!h.onGround||!landedOK(h)||where()!=='base')return null;return{k:'act.cn_hand',v:{},fn:()=>cnHand()}}
function updCensus(dt){const J=cnOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.cn2)&&cnLeft(J))cnMarks();const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround)return;
  const z=J.zs.find(q=>!q.done&&Math.hypot(q.x-h.x,q.z-h.z)<CN_R);if(!z)return;const agl=h.y-terrH(h.x,h.z),spd=Math.hypot(h.vx,h.vz);
  if(agl<CN_LO){z.low+=dt;if(z.low>1&&!z.spook){z.spook=1;radio('pilot','pilot.cn_spook')}}else z.low=0;
  if(agl>CN_HI){G.prompt={k:'ui.cn_high',v:{n:CN_HI},age:0};return}if(spd>CN_SPD){G.prompt={k:'ui.cn_fast',v:{n:CN_SPD},age:0};return}
  z.t+=dt;G.prompt={k:'ui.cn_count',v:{n:Math.min(99,Math.round(z.t/CN_HOLD*100))},age:0};if(z.t>=CN_HOLD){z.done=1;const l=cnLeft(J);radio('pilot',l?'pilot.cn_zone':'pilot.cn_all',{count:l});cnMarks();saveCareer()}}
function cnDay(){const J=cnOf();if(J){if(CAR.day>=J.due){CAR.cn=null;radio('ops','ops.cn_late');addRep('relief',-1,true);cnMarks();saveCareer()}return}
  if(CAR.cnOff&&CAR.day>CAR.cnOff.due)CAR.cnOff=null;if(!CAR.cnOff&&CAR.day>4&&seasonOf()!=='winter'&&Math.random()<.06)CAR.cnOff=cnMake()}
function cnHTML(){const J=cnOf(),o=CAR.cnOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('cn.title')}</b>`+(CAR.cnN?` ${chip(th('cn.n',{count:CAR.cnN}),'#b8f0a0')}`:'');const how=`<p class="small">${th('cn.how',{lo:CN_LO,hi:CN_HI,v:CN_SPD})}</p>`;
  if(J){const l=cnLeft(J);if(l)s+=`<p>${th('cn.on',{count:l})}</p>`+how;else s+=`<p>${th('cn.back')}</p>`+B(th('cn.sell',{cr:nf(J.bribe)}),()=>{cnSell();renderUI()},{k:'cnsell'})}
  else s+=`<p>${th('cn.offer',{count:o.zs.length,cr:nf(o.per)})}</p>`+how+B(th('cn.take'),()=>{cnTake();renderUI()},{k:'cntk',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+cnHTML()}
