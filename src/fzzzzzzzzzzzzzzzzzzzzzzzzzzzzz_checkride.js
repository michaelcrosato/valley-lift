// ---------------------------------------------------------------- the check ride: an examiner from the air board flies with you for your rating. Once you are high and moving, without warning, the examiner cuts the engine. Glide the rotor down to a safe landing on the field the examiner names, and the rating is yours
const yjOf=()=>CAR&&CAR.yj||null;
const YJ_TOWN=60,YJ_AGL=300,YJ_V=15,YJ_WAIT=5,YJ_FIELD=150,YJ_HURT=15,YJ_AUTO=150,YJ_LIMIT=1200;
function yjMake(){const tw=towns();const T=pick(tw);if(!T)return null;const own=SITE[T.id]&&SITE[T.id].own;return{town:T.id,own:FACS.includes(own)?own:null,st:'offer',ph:'board',t:0,hold:0,cut:0,fee:Math.round((60+CAR.pilot.lvl*5)/10)*10,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}
function yjStart(){if(yjOf())return null;const J=yjMake();if(!J)return null;CAR.yj=J;radio('ops','ops.yj_call',{town:siteName(J.town)});yjMarks();saveCareer();return J}
function yjTake(){const J=yjOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.yj_take',{town:siteName(J.town)});yjMarks();saveCareer();return'ok'}
function yjMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.yj2);const J=yjOf();if(!J)return;if(J.ph==='auto'&&J.fx!=null)G.marks.push({x:J.fx,z:J.fz,k:'mark.yj_field',yj2:1});else{const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.yj_board',yj2:1})}}
function yjBoard(){const J=yjOf();if(!J||J.ph!=='board')return'no';if(CAR.cr<J.fee){radio('ops','ops.yj_broke',{cr:nf(J.fee)});return'no'}money(-J.fee);J.ph='climb';addXP(1);radio('pilot','pilot.yj_board',{a:YJ_AGL});yjMarks();saveCareer();return'ok'}
function yjAction(h){const J=yjOf();if(!J||J.st!=='on'||J.ph!=='board'||!h||h.kind!=='heli'||!landedOK(h))return null;const T=SITE[J.town];if(T&&Math.hypot(h.x-T.x,h.z-T.z)<YJ_TOWN)return{k:'act.yj_board',v:{cr:nf(J.fee)},fn:()=>yjBoard()};return null}
function yjField(h){const hd=Math.atan2(h.vz||0,h.vx||1);let best=null,bs=1e9;for(let k=0;k<40;k++){const a=hd+rnd(-.8,.8),r=rnd(300,900),x=h.x+Math.cos(a)*r,z=h.z+Math.sin(a)*r,g=terrH(x,z);if(g<WATER+2)continue;
    const sl=Math.abs(terrH(x+10,z)-g)+Math.abs(terrH(x,z+10)-g);if(sl<bs){bs=sl;best={x,z}}}return best||{x:h.x,z:h.z}}
function yjPower(h){if(h&&!h.eng&&h.engHP>0&&h.fuel>0)h.eng=true}
function yjEnd(how){const J=yjOf();if(J&&J.cut)yjPower(HL);CAR.yjN=(CAR.yjN||0)+1;CAR.yjK=CAR.yjK||{pass:0,fail:0,lost:0};if(CAR.yjK[how]!=null)CAR.yjK[how]++;CAR.yj=null;yjMarks();saveCareer()}
function updCheckRide(dt){const J=yjOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.yj2))yjMarks();J.t+=dt;
  if(J.t>YJ_LIMIT&&J.ph!=='auto'){radio('ops','ops.yj_lost');yjEnd('lost');return}const h=HL;if(!h||h.kind!=='heli')return;
  if(J.ph==='climb'){if(!h.alive)return;const agl=h.y-Math.max(terrH(h.x,h.z),WATER),v=Math.hypot(h.vx||0,h.vz||0);if(agl>YJ_AGL&&v>YJ_V&&h.eng){J.hold+=dt;if(J.hold>=J.wait){const f=yjField(h);J.fx=f.x;J.fz=f.z;J.ph='auto';J.cut=1;J.at=0;J.hull=h.hull;h.eng=false;radio('pilot','pilot.yj_cut');yjMarks()}}else J.hold=0;
    if(J.wait==null)J.wait=YJ_WAIT+rnd(0,20);G.prompt={k:'ui.yj_climb',v:{a:YJ_AGL},age:0};return}
  if(J.ph!=='auto')return;J.at+=dt;if(!h.alive){radio('ops','ops.yj_crash');yjEnd('fail');return}
  if(landedOK(h)){const d=Math.hypot(h.x-J.fx,h.z-J.fz),lost=J.hull-h.hull;if(lost>=YJ_HURT){radio('ops','ops.yj_hard',{d:Math.round(lost)});deed('dare',1);yjEnd('fail');return}
    let cr=J.per*3;if(d<=YJ_FIELD)cr+=J.per*2;money(cr);CAR.yjRated=1;deed('honor',1);addXP(d<=YJ_FIELD?15:10);radio('ops','ops.yj_pass',{d:Math.round(d),cr:nf(cr)});logE('log.yj',{cr:nf(cr)});yjEnd('pass');return}
  if(J.at>YJ_AUTO){yjPower(h);radio('ops','ops.yj_saved');yjEnd('fail');return}
  G.prompt={k:'ui.yj_auto',v:{d:Math.round(Math.hypot(h.x-J.fx,h.z-J.fz))},age:0}}
function yjDay(){const J=yjOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.yj=null;yjMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)yjStart()}
function yjHTML(){const J=yjOf();if(!J&&!CAR.yjN)return'';const K=CAR.yjK||{pass:0,fail:0,lost:0};let s=`<div class="item"><b>${th('yj.title')}</b>`+(CAR.yjN?` ${chip(th('yj.n',{a:K.pass,b:K.fail+K.lost}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th(CAR.yjRated?'yj.rated':'yj.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('yj.offer',{town:siteName(J.town),fee:nf(J.fee),cr:nf(J.per*5)})}</p>`+B(th('yj.take'),()=>{yjTake();renderUI()},{k:'yjtake'})+'</div>';
  return s+`<p>${th('yj.'+J.ph,{town:siteName(J.town),a:YJ_AGL,m:Math.max(0,Math.ceil((YJ_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+yjHTML()}
