// ---------------------------------------------------------------- closed skies: now and then an outfit closes the sky around one of its towns for a few days. Fly in without a permit and the warning comes over the radio; stay and the guns start firing. Buy a permit from them, be on good enough terms with them, or go round
const xwOf=()=>CAR&&CAR.xw||null;
const XW_R=1500,XW_GRACE=20,XW_FLAK=3,XW_HIT=6,XW_DAYS=3,XW_FRIEND=40;
function xwStart(){if(xwOf())return null;const tw=towns().filter(t=>SITE[t.id]&&FACS.includes(SITE[t.id].own)&&SITE[t.id].own!=='relief');const T=pick(tw);if(!T)return null;
  const J={town:T.id,f:SITE[T.id].own,x:T.x,z:T.z,until:CAR.day+XW_DAYS,permit:0,inz:0,flak:0,warned:0,hits:0,cost:Math.round((60+CAR.pilot.lvl*5)*2/10)*10};CAR.xw=J;radio('ops','ops.xw_call',{f:facName(J.f),town:siteName(J.town),n:XW_DAYS});xwMarks();saveCareer();return J}
function xwMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.xw2);const J=xwOf();if(!J||J.permit)return;G.marks.push({x:J.x,z:J.z,k:'mark.xw_zone',xw2:1})}
const xwFree=J=>J.permit||rep(J.f)>=XW_FRIEND;
function xwBuy(){const J=xwOf();if(!J||J.permit)return'no';if(CAR.cr<J.cost)return'poor';money(-J.cost);J.permit=1;radio('ops','ops.xw_permit',{f:facName(J.f)});xwMarks();saveCareer();return'ok'}
function xwEnd(){const J=xwOf();if(!J)return;radio('ops','ops.xw_open',{town:siteName(J.town)});CAR.xwN=(CAR.xwN||0)+1;CAR.xw=null;xwMarks();saveCareer()}
function updClosedSky(dt){const J=xwOf();if(!J||!G||state!=='play')return;if(!J.permit&&!G.marks.some(k=>k.xw2))xwMarks();const h=HL;if(!h||h.kind!=='heli'||!h.alive||h.onGround)return;const d=Math.hypot(h.x-J.x,h.z-J.z);
  if(d>XW_R||xwFree(J)){if(J.inz>0){J.inz=0;J.warned=0}return}
  if(!J.warned){J.warned=1;addRep(J.f,-1,true);radio('ops','ops.xw_warn',{f:facName(J.f)})}J.inz+=dt;
  if(J.inz<XW_GRACE){G.prompt={k:'ui.xw_warn',v:{s:Math.ceil(XW_GRACE-J.inz)},age:0};return}
  J.flak-=dt;if(J.flak<=0){J.flak=XW_FLAK;const ox=rnd(-15,15),oz=rnd(-15,15),oy=rnd(-6,6);for(let i=0;i<6;i++)emit(h.x+ox,h.y+oy,h.z+oz,rnd(-2,2),rnd(-2,2),rnd(-2,2),1.5,3,7,.08,.08,.08,.5,2,0);if(Math.random()<.6){hurt(h,XW_HIT);J.hits++}}
  G.prompt={k:'ui.xw_flak',v:{d:Math.round(XW_R-d)},age:0}}
function xwDay(){const J=xwOf();if(J){if(CAR.day>=J.until)xwEnd();return}if(CAR.day>6&&Math.random()<.04)xwStart()}
function xwHTML(){const J=xwOf();if(!J&&!CAR.xwN)return'';let s=`<div class="item"><b>${th('xw.title')}</b>`;if(!J)return s+`<p>${th('xw.none')}</p></div>`;
  s+=`<p>${th('xw.on',{f:facName(J.f),town:siteName(J.town),n:Math.max(1,J.until-CAR.day)})}</p>`;if(J.permit)return s+`<p>${th('xw.have')}</p></div>`;if(rep(J.f)>=XW_FRIEND)return s+`<p>${th('xw.friend')}</p></div>`;
  return s+B(th('xw.buy',{cr:nf(J.cost)}),()=>{if(xwBuy()==='poor')toast(th('xw.poor'),'bad');renderUI()},{k:'xwbuy'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+xwHTML()}
