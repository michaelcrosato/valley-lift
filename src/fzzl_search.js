// ---------------------------------------------------------------- the searchlight and the night search: someone hasn't come home, and a beam of light on the hills is how you find them
const SLIGHT={k:'slight',cr:900};
const lostOf=()=>CAR&&CAR.lost||null;
function beamOn(h){return !!(h&&h.alive&&h.kind==='heli'&&!h.onGround&&h.g&&h.g.slight&&nightK()>.4&&!(SET.noLight))}
function updBeam(dt){const h=HL;G.beam=null;if(!G||!CAR||state!=='play'||!beamOn(h))return;const A=h.az||[0,0,1],fx=-A[0],fz=-A[2];const agl=h.y-terrH(h.x,h.z);if(agl>220)return;
  const ahead=clamp(agl*.8,20,120),bx=h.x+fx*ahead,bz=h.z+fz*ahead,gy=Math.max(groundAt(bx,bz),WATER),r=clamp(agl*.25,12,40);G.beam={x:bx,z:bz,r};
  G.beamT=(G.beamT||0)-dt;if(G.beamT<=0){G.beamT=.06;const k=nightK();emit(bx,gy+.5,bz,0,0,0,.14,r*1.1,r*1.1,1.3*k,1.3*k,1.15*k,0,0,0)}}
function lostMake(){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;
  let c=null;for(let i=0;i<30&&!c;i++){const a=rnd(0,TAU),d=rnd(700,1500),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85||terrH(x,z)<=WATER+1)continue;c={x,z}}if(!c)return null;
  let p=null;for(let i=0;i<30&&!p;i++){const a=rnd(0,TAU),d=rnd(0,420);const x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;if(terrH(x,z)>WATER+1)p={x,z}}if(!p)return null;
  return{site:s.id,cx:c.x,cz:c.z,x:p.x,z:p.z,who:pick(['child','herder','hiker','elder']),found:false,aboard:false,pay:Math.round((700+CAR.pilot.lvl*80)/50)*50,due:CAR.day+1}}
function lostMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.lost);const L=lostOf();if(!L)return;if(L.aboard){const s=SITE[L.site];G.marks.push({x:s.x,z:s.z,k:'mark.lost_home',lost:1})}
  else if(L.found)G.marks.push({x:L.x,z:L.z,k:'mark.lost_found',lost:1});else G.marks.push({x:L.cx,z:L.cz,k:'mark.lost_area',lost:1})}
function lostTake(){const o=CAR.lostOff;if(!o||lostOf())return'no';CAR.lost=o;CAR.lostOff=null;radio('ops','ops.lost_go',{place:siteName(o.site),who:t('lost.w_'+o.who)});lostMarks();saveCareer();return'ok'}
function lostEnd(why){const L=lostOf();if(!L)return;CAR.lost=null;lostMarks();if(why==='done'){money(L.pay);deed('mercy',1);addXP(60);const s=SITE[L.site];if(FAC[s.own])addRep(s.own,3,true);if(s.own==='you'&&typeof tw==='function'){const W=tw(s);if(W)W.loy=clamp(W.loy+5,0,100)}
  CAR.lostN=(CAR.lostN||0)+1;radio('pilot','pilot.lost_home',{cr:nf(L.pay)});logE('log.lost_home',{who:t('lost.w_'+L.who),place:siteName(L.site),cr:nf(L.pay)})}else logE('log.lost_gone',{who:t('lost.w_'+L.who),place:siteName(L.site)});saveCareer()}
function updLost(dt){const L=lostOf();if(!L||!G)return;if(!G.marks||!G.marks.some(k=>k.lost))lostMarks();if(L.found)return;const h=HL;if(!h||!h.alive||h.kind!=='heli')return;
  const agl=h.y-terrH(h.x,h.z),d=Math.hypot(L.x-h.x,L.z-h.z);let seen=false;
  if(nightK()>.4){const B=G.beam;if(B&&Math.hypot(B.x-L.x,B.z-L.z)<B.r+8)seen=true;else if(d<14&&agl<40)seen=true}
  else if(d<45&&agl<90)seen=true;
  if(seen){L.found=true;radio('pilot','pilot.lost_seen');lostMarks();saveCareer()}}
function lostAction(h){const L=lostOf();if(!L||!G||!landedOK(h))return null;
  if(L.found&&!L.aboard&&Math.hypot(L.x-h.x,L.z-h.z)<30){if(freeSeats(h)<1)return null;return{k:'act.lost_board',v:{who:t('lost.w_'+L.who)},fn:()=>{L.aboard=true;radio('pilot','pilot.lost_board');lostMarks();saveCareer()}}}
  if(L.aboard&&atTown(h,L.site))return{k:'act.lost_hand',v:{who:t('lost.w_'+L.who)},fn:()=>lostEnd('done')};return null}
function lostDay(){const L=lostOf();if(L){if(CAR.day>L.due&&!L.aboard)lostEnd('gone');return}if(CAR.lostOff&&CAR.day>CAR.lostOff.due)CAR.lostOff=null;if(!CAR.lostOff&&CAR.day>1&&Math.random()<.22)CAR.lostOff=lostMake()}
function lostHTML(){const L=lostOf(),o=CAR.lostOff;if(!L&&!o)return'';let s=`<div class="item"><b>${th('lost.title')}</b>`+(CAR.lostN?` ${chip(th('lost.found_n',{count:CAR.lostN}),'#b7f0b7')}`:'');
  if(L)s+=`<p>${th(L.aboard?'lost.home':L.found?'lost.seen':'lost.search',{who:th('lost.w_'+L.who),place:siteName(L.site),cr:nf(L.pay)})}</p><p class="small">${th('lost.how')}</p>`;
  else s+=`<p>${th('lost.offer',{who:th('lost.w_'+o.who),place:siteName(o.site),cr:nf(o.pay)})}</p>`+B(th('lost.take'),()=>{lostTake();renderUI()},{k:'lostt',cls:'primary'});return s+'</div>'}
function slightGarHTML(){const g=activeVeh();if(!g||!VEH[g.v]||VEH[g.v].kind!=='heli')return'';let s=`<div class="item"><b>${th('lost.light')}</b>`;
  s+=g.slight?`<p class="small">${th('lost.has_light')}</p>`:`<p class="small">${th('lost.what_light')}</p>`+B(th('lost.buy_light',{cr:nf(SLIGHT.cr)}),()=>{if(!canPay(SLIGHT.cr))return toast(t('sky.cash'));money(-SLIGHT.cr);g.slight=1;logE('log.lost_light');saveCareer();renderUI()},{k:SLIGHT.k,off:!canPay(SLIGHT.cr)});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+lostHTML()}
{const gg=TAB.garage;TAB.garage=()=>gg()+slightGarHTML()}
