// ---------------------------------------------------------------- transmitter hunts: somebody is running a hidden radio transmitter in the hills, and one outfit wants it found. A direction-finder needle on the panel points at the signal, but only while it is on the air, and it wanders badly when you are low or far away. Climb, take bearings from two places, and the lines cross where it hides. Its owners guard it, and would rather pay you to say you found nothing
const DF_ON=40,DF_CYC=60,DF_SPAWN=900;
const dfOf=()=>CAR&&CAR.df||null;
function dfMake(){const B=SITE.base;const own=pick(FACS.filter(f=>f!=='relief'&&FAC[f]));const cl=pick(FACS.filter(f=>f!==own&&f!=='relief'&&FAC[f]&&!hostileTo(f)));if(!own||!cl)return null;
  let p=null;for(let i=0;i<12&&!p;i++){const q=landSpot(B.x,B.z,rnd(2000,4200));if(q&&terrH(q.x,q.z)>WATER+20&&!SITES.some(s=>Math.hypot(s.x-q.x,s.z-q.z)<600))p=q}if(!p)return null;
  const a=rnd(0,TAU),d=rnd(150,550);const per=Math.round((600+CAR.pilot.lvl*40)/50)*50;
  return{x:p.x,z:p.z,ax:p.x+Math.cos(a)*d,az:p.z+Math.sin(a)*d,own,cl,per,bribe:Math.round(per*1.4/50)*50,found:0,clock:rnd(0,DF_CYC),err:0,errT:0,errC:0,due:CAR.day+1}}
function dfTake(){const o=CAR.dfOff;if(!o||dfOf())return'no';o.due=CAR.day+4;CAR.df=o;CAR.dfOff=null;if(G)G.dfSp=0;radio('ops','ops.df_go',{fac:facName(o.cl)});dfMarks();saveCareer();return'ok'}
function dfMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.df2);const J=dfOf();if(J)G.marks.push({x:J.ax,z:J.az,k:'mark.df_area',df2:1})}
function dfOn(J){return (J.clock%DF_CYC)<DF_ON}
function dfSpawn(){const J=dfOf();if(!J||!G||G.dfSp)return;G.dfSp=1;G.ents=G.ents.filter(e=>e.k!=='dfmast');G.ents.push({k:'dfmast',x:J.x,z:J.z,y:terrH(J.x,J.z)});
  for(let i=0;i<3;i++){const a=rnd(0,TAU),d=rnd(15,40);let x=J.x+Math.cos(a)*d,z=J.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1){x=J.x+i*2;z=J.z}const e=infantry(x,z,'e',null);e.fac=J.own;e.hunt=1;e.btyG=1;e.grp='df';G.ents.push(e)}}
function dfClean(){if(!G)return;G.dfSp=0;G.ents=G.ents.filter(e=>e.k!=='dfmast'&&e.grp!=='df');dfMarks()}
function dfQual(J,h){const agl=h.y-terrH(h.x,h.z),d=Math.hypot(J.x-h.x,J.z-h.z);return clamp((agl-20)/300,0,1)*.6+clamp(1-d/4000,0,1)*.4}
function dfBearing(J,h){const dx=J.x-h.x,dz=J.z-h.z,a=Math.atan2(dx,dz)+J.err;return[Math.sin(a),Math.cos(a)]}
function dfSeize(){const J=dfOf();if(!J||!J.found)return 0;CAR.df=null;money(J.per);addXP(30);addRep(J.cl,2,true);addRep(J.own,-2,true);CAR.dfN=(CAR.dfN||0)+1;radio('ops','ops.df_seized',{fac:facName(J.cl),cr:nf(J.per)});logE('log.df_done',{cr:nf(J.per)});dfClean();saveCareer();return J.per}
function dfBribe(){const J=dfOf();if(!J||!J.found)return 0;CAR.df=null;money(J.bribe);addRep(J.own,2,true);const caught=Math.random()<.4;if(caught)addRep(J.cl,-2,true);
  radio('ops',caught?'ops.df_bribe_caught':'ops.df_bribe',{fac:facName(J.cl),cr:nf(J.bribe)});logE('log.df_done',{cr:nf(J.bribe)});dfClean();saveCareer();return J.bribe}
function dfAction(h){const J=dfOf();if(!J||!h||h.kind!=='heli'||!h.onGround||!landedOK(h))return null;if(Math.hypot(J.x-h.x,J.z-h.z)>80)return null;
  if(!J.found){J.found=1;radio('pilot','pilot.df_found');saveCareer()}return{k:'act.df_seize',v:{fac:facName(J.cl)},fn:()=>dfSeize()}}
function updDf(dt){const J=dfOf();if(!J||!G||state!=='play')return;if(!G.marks.some(k=>k.df2))dfMarks();J.clock+=dt;const h=HL;if(!h||h.kind!=='heli')return;
  const d=Math.hypot(J.x-h.x,J.z-h.z);if(!G.dfSp&&d<DF_SPAWN)dfSpawn();const amp=(1-dfQual(J,h))*.6;J.errC-=dt;if(J.errC<=0){J.errC=2;J.errT=rnd(-amp,amp)}J.err+=(J.errT-J.err)*Math.min(1,dt*1.5)}
function dfDay(){const J=dfOf();if(J){if(CAR.day>=J.due){CAR.df=null;radio('ops','ops.df_late');dfClean();saveCareer()}return}
  if(CAR.dfOff&&CAR.day>CAR.dfOff.due)CAR.dfOff=null;if(!CAR.dfOff&&CAR.day>5&&Math.random()<.05)CAR.dfOff=dfMake()}
function dfHTML(){const J=dfOf(),o=CAR.dfOff;if(!J&&!o)return'';let s=`<div class="item"><b>${th('df.title')}</b>`+(CAR.dfN?` ${chip(th('df.n',{count:CAR.dfN}),'#b8f0a0')}`:'');const how=`<p class="small">${th('df.how')}</p>`;
  if(J){s+=`<p>${th(J.found?'df.found':'df.on',{fac:facName(J.cl)})}</p>`;if(J.found)s+=B(th('df.bribe',{cr:nf(J.bribe),fac:facName(J.own)}),()=>{dfBribe();renderUI()},{k:'dfbr'});else s+=how}
  else s+=`<p>${th('df.offer',{fac:facName(o.cl),cr:nf(o.per)})}</p>`+how+B(th('df.take'),()=>{dfTake();renderUI()},{k:'dftk',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+dfHTML()}
{const dh=drawHUD;drawHUD=function(dt){const r=dh.apply(this,arguments);try{const J=dfOf(),h=HL;if(state!=='play'||!J||!h||!h.alive||h.kind!=='heli')return r;
  const cw=CW,ch=CHh,yy=PORT?ch*.42:ch*.5,bx=cw/2-(PORT?92:110)*U,by=yy+(PORT?150:120)*U,rr=16*U;const A=h.az||[0,0,1],R=h.ax||[1,0,0];const fx=-A[0],fz=-A[2],rx=R[0],rz=R[2];
  hx.strokeStyle=HGD;hx.lineWidth=1.2*U;hx.beginPath();hx.arc(bx,by,rr,0,TAU);hx.stroke();const on=dfOn(J);
  if(on){const[vx,vz]=dfBearing(J,h),f=vx*fx+vz*fz,g=vx*rx+vz*rz,n=Math.hypot(f,g)||1;hx.strokeStyle=HG;hx.lineWidth=2*U;hx.beginPath();hx.moveTo(bx,by);hx.lineTo(bx+g/n*rr,by-f/n*rr);hx.stroke();
    const st=Math.round(clamp(1-Math.hypot(J.x-h.x,J.z-h.z)/5000,0,1)*100);txt(t('hud.df',{n:st}),bx,by+rr+12*U,10,HG,'center')}else txt(t('hud.df_quiet'),bx,by+rr+12*U,10,HGD,'center');G.dfHud=1}catch(e){G.dfHudErr=String(e)}return r}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='dfmast')return d2(e,s);drawMesh(MESH.crate,model(e.x,e.y,e.z,.5,0,0,3,2.4,2.6),[.35,.33,.26]);drawMesh(MESH.pole,model(e.x+4,e.y,e.z,0,0,0,.4,1.6,.4),[.6,.6,.6]);
  drawMesh(MESH.crate,model(e.x+4,e.y+15,e.z,0,0,0,3,.12,.12),[.7,.7,.7]);drawMesh(MESH.crate,model(e.x-3,e.y,e.z+3,0,0,0,1.6,1.2,1),[.3,.45,.3])}}
