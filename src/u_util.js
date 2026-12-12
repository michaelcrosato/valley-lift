const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a);
const sstep=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function rng(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash2(x,y){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
const NT=new Float32Array(65536);{const R=rng(90211);for(let i=0;i<65536;i++)NT[i]=R()}
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const x0=xi&255,x1=(xi+1)&255,y0=(yi&255)<<8,y1=((yi+1)&255)<<8,a=NT[x0|y0],b=NT[x1|y0];return a+(b-a)*u+(NT[x0|y1]+(NT[x1|y1]-NT[x0|y1])*u-a-(b-a)*u)*v}
function fbm(x,y){let s=0,a=.5,f=1;for(let i=0;i<4;i++){s+=vnoise(x*f,y*f)*a;f*=2.03;a*=.5}return s/.9375}

// ---------------------------------------------------------------- math
const M4={
  persp(fy,a,n,f){const t=1/Math.tan(fy/2),nf=1/(n-f);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(f+n)*nf,-1,0,0,2*f*n*nf,0])},
  mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
  look(e,t,u){let zx=e[0]-t[0],zy=e[1]-t[1],zz=e[2]-t[2],l=Math.hypot(zx,zy,zz);zx/=l;zy/=l;zz/=l;
    let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz);xx/=l;xy/=l;xz/=l;
    const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
    return{m:new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1]),r:[xx,xy,xz],u:[yx,yy,yz],f:[-zx,-zy,-zz]}}
};
const MM=new Float32Array(16);
function model(x,y,z,ry,rx,rz,sa,sb,sc){
  if(sb===undefined){sb=sa;sc=sa}
  const cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
  MM[0]=(cy*cz+sy*sx*sz)*sa;MM[1]=cx*sz*sa;MM[2]=(-sy*cz+cy*sx*sz)*sa;MM[3]=0;
  MM[4]=(-cy*sz+sy*sx*cz)*sb;MM[5]=cx*cz*sb;MM[6]=(sy*sz+cy*sx*cz)*sb;MM[7]=0;
  MM[8]=sy*cx*sc;MM[9]=-sx*sc;MM[10]=cy*cx*sc;MM[11]=0;MM[12]=x;MM[13]=y;MM[14]=z;MM[15]=1;return MM}
