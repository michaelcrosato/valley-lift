// ---------------------------------------------------------------- the day's wind: drift in the hover, lift on the windward side of a ridge, sink and rough air behind it
const windOf=()=>{if(!CAR)return{a:0,s:0};if(!CAR.wnd)windDay(true);return CAR.wnd};
function windDay(quiet){const w=seasonOf()==='winter'?1.4:seasonOf()==='autumn'?1.15:seasonOf()==='summer'?.8:1;const prev=CAR.wnd;const a=prev?prev.a+rnd(-.9,.9):rnd(0,TAU);
  const s=clamp((prev?prev.s*.4:0)+rnd(0,9)*w+(Math.random()<.12?rnd(4,8):0),0,16);CAR.wnd={a,s:+s.toFixed(1)};if(!quiet&&s>10)radio('ops','ops.wind_strong',{n:Math.round(s*1.944)})}
const windV=()=>{const w=windOf(),k=wevOn('storm')?1.5:1;return[Math.cos(w.a)*w.s*k,Math.sin(w.a)*w.s*k]};
function updWind(dt){const h=HL;if(!G||!CAR||state!=='play'||!h||!h.alive||h.kind!=='heli'||h.onGround)return;const W=windV(),ws=Math.hypot(W[0],W[1]);if(ws<.2)return;
  h.vx+=(W[0]-h.vx)*.05*dt;h.vz+=(W[1]-h.vz)*.05*dt;
  const e=6,gx=(terrH(h.x+e,h.z,true)-terrH(h.x-e,h.z,true))/(2*e),gz=(terrH(h.x,h.z+e,true)-terrH(h.x,h.z-e,true))/(2*e);const agl=h.y-terrH(h.x,h.z);
  const up=(W[0]*gx+W[1]*gz)*.4*Math.exp(-Math.max(0,agl)/140);G.wUp=up;h.vy+=clamp(up,-6,6)*.55*dt;
  if(up<-1.2){G.wTurb=(G.wTurb||0)-dt;if(G.wTurb<=0){G.wTurb=rnd(.3,1.2);const j=Math.min(3,-up*.5);h.vx+=rnd(-j,j);h.vy+=rnd(-j,j*.5);h.vz+=rnd(-j,j);rumble(.15+j*.08,.12)}}}
// a windsock on the HUD beside the hover box, turned to show where the wind comes from relative to the nose
{const dh=drawHUD;drawHUD=function(dt){const r=dh.apply(this,arguments);try{const h=HL;if(state!=='play'||!h||!h.alive||h.kind!=='heli'||!CAR)return r;const W=windV(),ws=Math.hypot(W[0],W[1]);
  const cw=CW,ch=CHh,yy=PORT?ch*.42:ch*.5,bx=cw/2+(PORT?92:110)*U,by=yy+(PORT?150:120)*U,rr=16*U;const A=h.az||[0,0,1],R=h.ax||[1,0,0];
  const fx=-A[0],fz=-A[2],rx=R[0],rz=R[2];const wf=(W[0]*fx+W[1]*fz)/(ws||1),wr=(W[0]*rx+W[1]*rz)/(ws||1);
  hx.strokeStyle=HGD;hx.lineWidth=1.2*U;hx.beginPath();hx.arc(bx,by,rr,0,TAU);hx.stroke();if(ws>.5){hx.strokeStyle=ws>10?HY:HG;hx.lineWidth=2*U;hx.beginPath();const tx=bx+wr*rr,ty=by-wf*rr,sx=bx-wr*rr,sy=by+wf*rr;hx.moveTo(sx,sy);hx.lineTo(tx,ty);
    const ang=Math.atan2(ty-sy,tx-sx);hx.lineTo(tx-Math.cos(ang-.5)*6*U,ty-Math.sin(ang-.5)*6*U);hx.moveTo(tx,ty);hx.lineTo(tx-Math.cos(ang+.5)*6*U,ty-Math.sin(ang+.5)*6*U);hx.stroke()}
  txt(t('hud.wind',{n:Math.round(ws*1.944)}),bx,by+rr+12*U,10,ws>10?HY:HGD,'center');if(G.wUp&&Math.abs(G.wUp)>1.2)txt(t(G.wUp>0?'hud.lift':'hud.sink'),bx,by-rr-6*U,10,G.wUp>0?HG:HY,'center');G.wHud=1}catch(e){G.wHudErr=String(e)}return r}}
function windHTML(){const w=windOf();const deg=Math.round(((Math.atan2(-Math.cos(w.a),-Math.sin(w.a))*180/Math.PI)+360)%360);return `<div class="item"><b>${th('wind.title')}</b> ${chip(th('hud.wind',{n:Math.round(w.s*1.944)}),w.s>10?'#ffd27a':'#9fd8ff')}<p class="small">${th('wind.from',{n:deg})}</p><p class="small">${th('wind.how')}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+windHTML()}
