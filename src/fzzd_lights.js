// ---------------------------------------------------------------- lights in the dark: lit windows in the towns, navigation lights and a landing lamp on the helicopter
const SITELITES={};
function siteLites(s){if(SITELITES[s.id])return SITELITES[s.id];const L=[];let seed=(s.x*13.7+s.z*7.3)|0;const r=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
  for(const b of SOLIDS){const cx=(b[0]+b[3])/2,cz=(b[2]+b[5])/2;if(Math.hypot(cx-s.x,cz-s.z)>s.ro)continue;if(b[4]-b[1]<2.2)continue;const n=1+(r()*2|0);
    for(let i=0;i<n&&L.length<22;i++){const side=r()*4|0,y=b[1]+(b[4]-b[1])*(.35+r()*.35);let x=cx,z=cz;if(side===0)x=b[0]-.15;else if(side===1)x=b[3]+.15;else if(side===2)z=b[2]-.15;else z=b[5]+.15;
      if(side<2)z=b[2]+(b[5]-b[2])*(.2+r()*.6);else x=b[0]+(b[3]-b[0])*(.2+r()*.6);L.push({x,y,z,w:r()<.25?1:0,ph:r()*TAU})}}
  if(L.length<4)for(let i=0;i<10;i++){const a=r()*TAU,d=r()*s.r;const x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;L.push({x,y:groundAt(x,z)+1.5+r()*2,z,w:0,ph:r()*TAU})}
  return SITELITES[s.id]=L}
function updLights(dt){if(!G||!CAR||state!=='play')return;const k=nightK();G.liteT=(G.liteT||0)-dt;if(k<=.05||G.liteT>0)return;G.liteT=.2;const e=CAM.eye,tn=G.t||0;
  for(const s of SITES){const d=Math.hypot(s.x-e[0],s.z-e[2]);if(d>3200)continue;const pop=s.type==='base'?1:s.own==='you'||FAC[s.own]?1:.4;
    for(const l of siteLites(s)){if(Math.sin(l.ph+tn*.05)<-.6+(1-pop))continue;const fl=.85+.15*Math.sin(tn*3+l.ph);const c=l.w?[1.2,1.4,1.7]:[2.2,1.45,.6];
      emit(l.x,l.y,l.z,0,0,0,.26,1.6+d/900,1.6+d/900,c[0]*k*fl,c[1]*k*fl,c[2]*k*fl,0,0,0)}}
  const h=HL;if(!h||!h.alive||h.kind!=='heli')return;const A=h.az||[0,0,1],R=h.ax||[1,0,0],fl0=Math.hypot(A[0],A[2])||1,rl0=Math.hypot(R[0],R[2])||1,fx=-A[0]/fl0,fz=-A[2]/fl0,rx=R[0]/rl0,rz=R[2]/rl0;
  emit(h.x-rx*1.6,h.y+.4,h.z-rz*1.6,h.vx,h.vy,h.vz,.22,.9,.9,2.4*k,.1,.1,0,0,0);emit(h.x+rx*1.6,h.y+.4,h.z+rz*1.6,h.vx,h.vy,h.vz,.22,.9,.9,.1,2.2*k,.4*k,0,0,0);
  if((tn%1.2)<.25)emit(h.x-fx*7,h.y+1.2,h.z-fz*7,h.vx,h.vy,h.vz,.12,1.6,1.6,3*k,3*k,3*k,0,0,0);
  const gy=groundAt(h.x+fx*6,h.z+fz*6),agl=h.y-gy;if(!h.onGround&&agl<160&&agl>1){const f=(1-agl/160)*k;emit(h.x+fx*6,Math.max(gy,WATER)+.4,h.z+fz*6,0,0,0,.24,10+agl*.12,10+agl*.12,1.1*f,1.1*f,.95*f,0,0,0)}}
