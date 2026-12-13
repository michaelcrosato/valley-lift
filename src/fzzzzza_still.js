// ---------------------------------------------------------------- moonshine: a hill-country still needs a fast pilot to run its jugs into town past the authority. Run them, buy a share of the still and take a cut each day, or tip off the authority for a bounty. Every run and every day of the share warms the heat, and night runs warm it less. When the heat is high enough, the raid comes
const mnOf=()=>CAR&&CAR.mn||null;
function mnMake(){const tw=towns();if(!tw.length)return null;const T=pick(tw);let p=null;for(let i=0;i<12&&!p;i++){const q=landSpot(T.x,T.z,rnd(1200,2400));if(q&&!SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<500))p=q}if(!p)return null;
  const f=pick(['salt','front','corv'].filter(x=>FAC[x]&&!hostileTo(x)));if(!f)return null;const per=Math.round((150+CAR.pilot.lvl*10)/10)*10;
  return{town:T.id,x:p.x,z:p.z,f,per,price:Math.round(per*5/50)*50,share:0,heat:0,days:rnd(8,12)|0,st:'idle',ran:0,ranToday:0}}
function mnOffer(){if(mnOf())return null;const J=mnMake();if(!J)return null;CAR.mn=J;radio('ops','ops.mn_offer',{fac:facName(J.f),town:siteName(J.town)});mnMarks();if(G)G.mnSp=0;saveCareer();return J}
function mnMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.mn2);const J=mnOf();if(!J)return;if(J.st==='carry'){const T=SITE[J.town];if(T)G.marks.push({x:T.x,z:T.z,k:'mark.mn_town',mn2:1})}else G.marks.push({x:J.x,z:J.z,k:'mark.mn',mn2:1})}
function mnSpawn(){if(!G)return;G.mnSp=1;G.ents=G.ents.filter(e=>e.k!=='mnstill');const J=mnOf();if(J)G.ents.push({k:'mnstill',x:J.x,z:J.z,y:terrH(J.x,J.z)})}
function mnLoad(h){const J=mnOf();if(!J||J.st!=='idle')return'no';if(J.ranToday)return'today';if(h&&freeSeats(h)<1)return'seats';J.st='carry';J.ranToday=1;radio('pilot','pilot.mn_load',{town:siteName(J.town)});mnMarks();saveCareer();return'ok'}
function mnSell(){const J=mnOf();if(!J||J.st!=='carry')return 0;const night=(typeof nightK==='function'?nightK():0)>.5;J.heat+=night?6:15;J.st='idle';J.ran++;money(J.per);addRep(J.f,1,true);
  radio('ops',night?'ops.mn_sold_night':'ops.mn_sold',{cr:nf(J.per)});logE('log.mn_run',{cr:nf(J.per)});mnMarks();saveCareer();return J.per}
function mnBuy(){const J=mnOf();if(!J||J.share)return'no';if(!canPay(J.price))return'cr';money(-J.price);J.share=1;addRep(J.f,2,true);radio('ops','ops.mn_share',{fac:facName(J.f)});logE('log.mn_share',{cr:nf(J.price)});saveCareer();return'ok'}
function mnTip(){const J=mnOf();if(!J)return'no';const cr=Math.round(J.per*2.5);money(cr);addRep('auth',3,true);addRep(J.f,-4,true);radio('ops','ops.mn_tip',{fac:facName(J.f),cr:nf(cr)});logE('log.mn_tip',{cr:nf(cr)});mnClose();return'ok'}
function mnRaid(){const J=mnOf();if(!J)return;const fine=J.share||J.ran?Math.round(J.per*2):0;if(fine)money(-Math.min(fine,Math.max(0,CAR.cr)));if(J.share||J.ran)addRep('auth',-3,true);
  radio('ops','ops.mn_raid',{town:siteName(J.town),cr:nf(fine)});logE('log.mn_raid');mnClose()}
function mnClose(){CAR.mn=null;CAR.mnN=(CAR.mnN||0)+1;mnMarks();mnSpawn();saveCareer()}
{const fs=freeSeats;freeSeats=function(h){const J=CAR&&CAR.mn;return fs(h)-(J&&J.st==='carry'?1:0)}}
function mnAction(h){const J=mnOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;
  if(J.st==='idle'&&!J.ranToday&&Math.hypot(J.x-h.x,J.z-h.z)<70)return{k:'act.mn_load',v:{},fn:()=>mnLoad(h)};
  if(J.st==='carry'&&atTown(h,J.town))return{k:'act.mn_sell',v:{},fn:()=>mnSell()};return null}
function updStill(dt){const J=mnOf();if(!J||!G||state!=='play')return;if(!G.mnSp)mnSpawn();if(!G.marks.some(k=>k.mn2))mnMarks();
  const e=G.ents.find(e=>e.k==='mnstill');if(e&&Math.random()<dt*3)emit(e.x+2,e.y+3,e.z,rnd(-.5,.5),rnd(1,2),rnd(-.5,.5),3,1,4,.7,.7,.72,.2,2,-.1)}
function mnDay(){const J=mnOf();if(J){J.ranToday=0;if(J.share){J.heat+=5;const cut=Math.round(J.per*.4);money(cut);logE('log.mn_cut',{cr:nf(cut)})}else if(!J.ran)J.heat=Math.max(0,J.heat-5);
    J.days--;if(Math.random()<J.heat/200){mnRaid();return}if(J.days<=0){radio('ops','ops.mn_done',{fac:facName(J.f)});mnClose()}return}
  if(CAR.day>6&&Math.random()<.04)mnOffer()}
function mnHTML(){const J=mnOf();if(!J&&!CAR.mnN)return'';let s=`<div class="item"><b>${th('mn.title')}</b>`+(CAR.mnN?` ${chip(th('mn.n',{count:CAR.mnN}),'#b8f0a0')}`:'');
  if(!J)return s+`<p>${th('mn.none')}</p></div>`;s+=`<p>${th('mn.about',{fac:facName(J.f),town:siteName(J.town),cr:nf(J.per)})}</p><p>${th('mn.heat',{h:Math.round(J.heat)})}</p>`;
  if(J.st==='carry')s+=`<p>${th('mn.carry',{town:siteName(J.town)})}</p>`;else if(J.ranToday)s+=`<p>${th('mn.today')}</p>`;
  if(!J.share)s+=B(th('mn.buy',{cr:nf(J.price)}),()=>{if(mnBuy()==='cr')toast(t('ui.need_cr',{cr:nf(J.price)}));renderUI()},{k:'mnbuy'});else s+=`<p>${th('mn.shared')}</p>`;
  return s+B(th('mn.tip',{cr:nf(Math.round(J.per*2.5))}),()=>{mnTip();renderUI()},{k:'mntip'})+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+mnHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='mnstill')return d2(e,s);drawMesh(MESH.house,model(e.x-4,e.y,e.z,.2,0,0,5,3,4),[.45,.36,.26]);drawMesh(MESH.drum,model(e.x+2,e.y,e.z,0,0,0,1.6,1.4,1.6),[.6,.4,.2]);
  for(let i=0;i<4;i++)drawMesh(MESH.drum,model(e.x+5+i*.9,e.y,e.z+2,0,0,0,.4,.6,.4),[.85,.8,.7])}}
