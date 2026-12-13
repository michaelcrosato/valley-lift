// ---------------------------------------------------------------- crop spraying: low straight passes over a farmer's field, row by row, while the wind tries to carry the spray away
const SPRAYG={k:'spray',cr:1200},SPR_N=8,SPR_CELL=20,SPR_LOAD=200,SPR_TANK=60;
const sprOf=()=>CAR&&CAR.spr||null;
function sprChance(){const s=seasonOf();return s==='spring'?.35:s==='summer'?.3:s==='autumn'?.12:0}
function sprFlat(x,z){const e=10;return Math.hypot(terrH(x+e,z,true)-terrH(x-e,z,true),terrH(x,z+e,true)-terrH(x,z-e,true))/(2*e)}
function sprMake(){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;let c=null;
  for(let i=0;i<40&&!c;i++){const a=rnd(0,TAU),d=rnd(250,450),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const y=terrH(x,z);if(y<=WATER+2)continue;
    let ok=true;for(const [dx,dz] of [[-70,-70],[70,-70],[-70,70],[70,70],[0,0]])if(terrH(x+dx,z+dz)<=WATER+1||sprFlat(x+dx,z+dz)>.14){ok=false;break}if(ok)c={x,z}}if(!c)return null;
  return{site:s.id,x:c.x,z:c.z,cells:'0'.repeat(SPR_N*SPR_N),pay:Math.round((900+CAR.pilot.lvl*60)/50)*50,due:CAR.day+2}}
const sprDone=S=>S.cells.split('').filter(c=>c==='1').length/(SPR_N*SPR_N);
function sprMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.spr);const S=sprOf();if(S)G.marks.push({x:S.x,z:S.z,k:'mark.spr',spr:1})}
function sprTake(){const o=CAR.sprOff;if(!o||sprOf())return'no';CAR.spr=o;CAR.sprOff=null;CAR.sprTank=CAR.sprTank||0;radio('ops','ops.spr_go',{place:siteName(o.site)});sprMarks();saveCareer();return'ok'}
function sprEnd(why){const S=sprOf();if(!S)return;CAR.spr=null;sprMarks();const k=sprDone(S),s=SITE[S.site];
  if(why==='done'){const pay=Math.round(S.pay*Math.min(1.15,k)/10)*10;money(pay);addXP(50);if(FAC[s.own])addRep(s.own,2,true);CAR.sprN=(CAR.sprN||0)+1;CAR.sprCheap={site:S.site,until:CAR.day+5};
    radio('pilot','pilot.spr_paid',{cr:nf(pay)});logE('log.spr_done',{place:siteName(S.site),n:Math.round(k*100),cr:nf(pay)})}
  else logE('log.spr_late',{place:siteName(S.site)});saveCareer()}
function sprCell(S,x,z){const half=SPR_N*SPR_CELL/2,i=Math.floor((x-S.x+half)/SPR_CELL),j=Math.floor((z-S.z+half)/SPR_CELL);return(i<0||j<0||i>=SPR_N||j>=SPR_N)?-1:j*SPR_N+i}
function updSpray(dt){const S=sprOf();if(!S||!G||state!=='play')return;if(!G.marks||!G.marks.some(k=>k.spr))sprMarks();const h=HL;if(!h||!h.alive||h.kind!=='heli'||h.onGround||!(h.g&&h.g.spray))return;
  const d=Math.hypot(S.x-h.x,S.z-h.z);if(d>220)return;const agl=h.y-terrH(h.x,h.z),sp=Math.hypot(h.vx,h.vz);
  if(!(CAR.sprTank>0)){if(d<120)G.prompt={k:'ui.spr_empty',age:0};return}
  if(agl>15||agl<2||sp<12||sp>50){if(d<110)G.prompt={k:agl>15?'ui.spr_low':'ui.spr_speed',age:0};return}
  CAR.sprTank=Math.max(0,CAR.sprTank-dt);const W=typeof windV==='function'?windV():[0,0],off=agl*.25,sx=h.x+W[0]*off,sz=h.z+W[1]*off;
  const vx=h.vx/sp,vz=h.vz/sp;let hit=false;for(const t of [-1,-.5,0,.5,1]){const c=sprCell(S,sx-vz*SPR_CELL*.6*t,sz+vx*SPR_CELL*.6*t);if(c>=0&&S.cells[c]!=='1'){S.cells=S.cells.slice(0,c)+'1'+S.cells.slice(c+1);hit=true}}
  G.sprT=(G.sprT||0)-dt;if(G.sprT<=0){G.sprT=.05;for(let i=0;i<3;i++)emit(h.x+rnd(-4,4),h.y-2,h.z+rnd(-4,4),W[0]*.6+rnd(-1,1),-2,W[1]*.6+rnd(-1,1),1.2,3,8,.85,.92,.8,.35,2,.2)}
  if(hit&&sprDone(S)>=.85){radio('pilot','pilot.spr_full');sprEnd('done')}}
function sprAction(h){if(!G||!landedOK(h)||!(h.g&&h.g.spray))return null;const S=sprOf();if(!S)return null;
  if(atTown(h,S.site)&&(CAR.sprTank||0)<SPR_TANK*.5)return{k:'act.spr_load',v:{cr:nf(SPR_LOAD)},fn:()=>{if(!canPay(SPR_LOAD))return toast(t('sky.cash'));money(-SPR_LOAD);CAR.sprTank=SPR_TANK;radio('pilot','pilot.spr_loaded');saveCareer()}};return null}
function sprDay(){const S=sprOf();if(S){if(CAR.day>S.due)sprEnd(sprDone(S)>=.6?'done':'late');return}if(CAR.sprCheap&&CAR.day>CAR.sprCheap.until)CAR.sprCheap=null;
  if(CAR.sprOff&&CAR.day>CAR.sprOff.due)CAR.sprOff=null;if(!CAR.sprOff&&CAR.day>1&&Math.random()<sprChance())CAR.sprOff=sprMake()}
{const f=midPrice;midPrice=function(s,g){let k=f(s,g);const c=CAR&&CAR.sprCheap;if(c&&s&&s.id===c.site&&g==='food')k*=.85;return k}}
function sprHTML(){const S=sprOf(),o=CAR.sprOff;if(!S&&!o)return'';const g=activeVeh(),has=!!(g&&g.spray);let s=`<div class="item"><b>${th('spr.title')}</b>`+(CAR.sprN?` ${chip(th('spr.fields',{count:CAR.sprN}),'#b7f0b7')}`:'');
  if(S){let grid='<div class="sprgrid" style="display:inline-grid;grid-template-columns:repeat('+SPR_N+',10px);gap:1px;vertical-align:middle">';for(const c of S.cells)grid+=`<i style="width:10px;height:10px;background:${c==='1'?'#7c6':'#553'}"></i>`;grid+='</div>';
    s+=`<p>${th('spr.on',{place:siteName(S.site),n:Math.round(sprDone(S)*100),cr:nf(S.pay)})}</p>${grid}<p class="small">${th('spr.tank',{n:Math.round((CAR.sprTank||0)/SPR_TANK*100)})}</p><p class="small">${th('spr.how')}</p>`}
  else{s+=`<p>${th('spr.offer',{place:siteName(o.site),cr:nf(o.pay)})}</p>`;if(!has)s+=`<p class="warn small">${th('spr.need')}</p>`;s+=B(th('spr.take'),()=>{sprTake();renderUI()},{k:'sprt',cls:'primary'})}return s+'</div>'}
function sprGarHTML(){const g=activeVeh();if(!g||!VEH[g.v]||VEH[g.v].kind!=='heli')return'';let s=`<div class="item"><b>${th('spr.gear')}</b>`;
  s+=g.spray?`<p class="small">${th('spr.has')}</p>`:`<p class="small">${th('spr.what')}</p>`+B(th('spr.buy',{cr:nf(SPRAYG.cr)}),()=>{if(!canPay(SPRAYG.cr))return toast(t('sky.cash'));money(-SPRAYG.cr);g.spray=1;logE('log.spr_buy');saveCareer();renderUI()},{k:SPRAYG.k,off:!canPay(SPRAYG.cr)});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+sprHTML()}
{const gg=TAB.garage;TAB.garage=()=>gg()+sprGarHTML()}
