// ---------------------------------------------------------------- particles
// kinds: 0 glow, 1 fire, 2 smoke, 3 spark streak, 4 shock ring
const PN=6000,px=new Float32Array(PN),py=new Float32Array(PN),pz=new Float32Array(PN),pvx=new Float32Array(PN),pvy=new Float32Array(PN),pvz=new Float32Array(PN),
  pl=new Float32Array(PN),pm=new Float32Array(PN),ps0=new Float32Array(PN),ps1=new Float32Array(PN),pr=new Float32Array(PN),pg=new Float32Array(PN),pb=new Float32Array(PN),pd=new Float32Array(PN),
  pk=new Uint8Array(PN),pgv=new Float32Array(PN),pq=new Float32Array(PN);
let pIdx=0;const LIGHTS=[];
function emit(x,y,z,vx,vy,vz,life,s0,s1,r,g,b,drag,kind,grav){const i=pIdx;pIdx=(pIdx+1)%PN;px[i]=x;py[i]=y;pz[i]=z;pvx[i]=vx;pvy[i]=vy;pvz[i]=vz;pl[i]=pm[i]=life;ps0[i]=s0;ps1[i]=s1;pr[i]=r;pg[i]=g;pb[i]=b;pd[i]=drag||0;
  pk[i]=kind||0;pgv[i]=grav||0;pq[i]=Math.random()}
function addLight(x,y,z,r,c,life){LIGHTS.push({x,y,z,r,c,l:life,m:life});if(LIGHTS.length>24)LIGHTS.shift()}
function updParticles(dt){for(let i=0;i<PN;i++)if(pl[i]>0){pl[i]-=dt;const k=Math.max(0,1-pd[i]*dt);pvx[i]*=k;pvy[i]=pvy[i]*k-pgv[i]*dt;pvz[i]*=k;px[i]+=pvx[i]*dt;py[i]+=pvy[i]*dt;pz[i]+=pvz[i]*dt}
  for(let i=LIGHTS.length-1;i>=0;i--){LIGHTS[i].l-=dt;if(LIGHTS[i].l<=0)LIGHTS.splice(i,1)}}
function drawParticles(){for(let i=0;i<PN;i++)if(pl[i]>0){const t=1-pl[i]/pm[i],k=pk[i],s=ps0[i]+(ps1[i]-ps0[i])*(k===1||k===2?1-(1-t)*(1-t):t);
  if(k===1||k===2)pushP(px[i],py[i],pz[i],s,pr[i],pg[i],pb[i],t,0,0,0,k,pq[i]);
  else if(k===3){const f=1-t;pushP(px[i],py[i],pz[i],s,pr[i]*f,pg[i]*f*(1-t*.4),pb[i]*f*(1-t*.7),1,-pvx[i]*.035,-pvy[i]*.035,-pvz[i]*.035,3,0)}
  else if(k===4){const f=(1-t)*(1-t);pushP(px[i],py[i],pz[i],s,pr[i]*f,pg[i]*f,pb[i]*f,1,0,0,0,4,pq[i])}
  else{const f=1-t,sp=Math.abs(pvx[i])+Math.abs(pvy[i])+Math.abs(pvz[i]);
    if(sp>40&&s<1.6)pushP(px[i],py[i],pz[i],s*.5,pr[i]*2.4*f,pg[i]*2.4*f*(1-t*.35),pb[i]*2.4*f*(1-t*.6),1,-pvx[i]*.025,-pvy[i]*.025,-pvz[i]*.025,3,0);
    else pushP(px[i],py[i],pz[i],s*.55,pr[i]*2.2*f,pg[i]*2.2*f*(1-t*.35),pb[i]*2.2*f*(1-t*.6),1,0,0,0,0,0)}}}
function sphereRand(){const u=rnd(-1,1),a=rnd(0,TAU),s=Math.sqrt(1-u*u);return[s*Math.cos(a),u,s*Math.sin(a)]}
function boom(x,y,z,sc,col,vz){col=col||[1,.55,.2];vz=vz||0;const rs=Math.sqrt(sc);
  emit(x,y,z,0,0,vz,.16,7*sc,3*sc,1.8,1.5,1.2,0);
  const nf=Math.min(22,7+sc*6|0);
  for(let i=0;i<nf;i++){const d=sphereRand(),sp=rnd(3,13)*rs,o=rnd(0,.7)*sc;
    emit(x+d[0]*o,y+d[1]*o,z+d[2]*o,d[0]*sp,d[1]*sp,d[2]*sp+vz,rnd(.55,1)*(.75+sc*.15),rnd(1,1.6)*sc,rnd(3.4,5)*sc,1,1,1,2.6,1,-3)}
  const ns=Math.min(16,5+sc*4|0);
  for(let i=0;i<ns;i++){const d=sphereRand(),sp=rnd(1,6)*rs,o=rnd(.2,1)*sc;const g=rnd(.22,.36);
    emit(x+d[0]*o,y+d[1]*o,z+d[2]*o,d[0]*sp,d[1]*sp+2,d[2]*sp+vz*.85,rnd(1.6,2.8)*(.8+sc*.12),rnd(1.6,2.4)*sc,rnd(6,9)*sc,g,g*.96,g*.92,1.4,2,-2.5)}
  const nk=Math.min(40,14+sc*10|0);
  for(let i=0;i<nk;i++){const d=sphereRand(),sp=rnd(25,75)*rs;emit(x,y,z,d[0]*sp,d[1]*sp+8,d[2]*sp+vz,rnd(.4,1.1),rnd(.12,.22)*Math.min(2,sc),0,3,1.9,.8,1.1,3,22)}
  for(let i=0;i<Math.min(10,3+sc*2|0);i++){const d=sphereRand(),sp=rnd(12,30)*rs;emit(x,y,z,d[0]*sp,d[1]*sp+6,d[2]*sp+vz,rnd(.8,1.6),rnd(.35,.6),0,1.2,.5,.2,.6,3,26)}
  emit(x,y,z,0,0,vz,.42,.8*sc,13*sc,col[0]*1.4,col[1]*1.4,col[2]*1.4,0,4);
  addLight(x,y,z,22+sc*16,[260*sc,150*sc,55*sc],.55+sc*.1);
  G.shake=Math.min(1.2,G.shake+.18*sc)}
function spark(x,y,z,col,n){for(let i=0;i<(n||6);i++){const d=sphereRand(),sp=rnd(20,45);emit(x,y,z,d[0]*sp,d[1]*sp,d[2]*sp+15,rnd(.15,.35),.14,0,col[0]*3,col[1]*3,col[2]*3,2,3,10)}
  emit(x,y,z,0,0,0,.09,2.2,.8,col[0],col[1],col[2],0)}
