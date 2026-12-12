// ---------------------------------------------------------------- shaders
const GV='#version 300 es\nprecision highp float;precision highp int;\n';
const GF='#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;precision highp sampler2DShadow;\n';
const ATMO=`
const float RG=6360.0,RT=6420.0,HR=8.0,HM=1.2,BM=0.021;
const vec3 BR=vec3(0.0058,0.0135,0.0331);
vec2 rsi(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.0)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
vec3 trs(vec3 p,vec3 d){if(rsi(p,d,RG).x>0.0)return vec3(0.0);float t=rsi(p,d,RT).y;if(t<=0.0)return vec3(1.0);float ds=t/6.0,r=0.0,m=0.0;
 for(int i=0;i<6;i++){float h=max(length(p+d*(ds*(float(i)+0.5)))-RG,0.0);r+=exp(-h/HR);m+=exp(-h/HM);}return exp(-(BR*r+BM*1.1*m)*ds);}
`;
const COMMON=`
#define PI 3.14159265
uniform vec3 uSunDir,uSunCol,uSkyZen,uSkyHor,uGnd,uMie,uCam;
uniform vec4 uFogP;
uniform float uOS,uTime,uShT;
uniform vec2 uRes;
uniform sampler2D uNoise,uSkyLo;
uniform sampler2DShadow uShadow;
uniform mat4 uLVP;
uniform vec4 uPL[8];
uniform vec3 uPC[8];
uniform int uPLN;
vec3 env(vec3 d,float r){float y=d.y;vec3 s=mix(uSkyHor,uSkyZen,smoothstep(0.02,0.75,y));vec3 g=mix(uSkyHor,uGnd,smoothstep(0.0,-0.2,y));
 vec3 c=y>=0.0?s:g;float mu=max(dot(d,uSunDir),0.0);return c+uMie*pow(mu,mix(48.0,3.0,r))*mix(1.2,0.25,r);}
vec3 envD(vec3 n){return mix(uGnd,mix(uSkyHor,uSkyZen,0.6),n.y*0.5+0.5)+uMie*0.08*max(dot(n,uSunDir),0.0);}
vec2 envB(float r,float nv){vec4 c0=vec4(-1.0,-0.0275,-0.572,0.022);vec4 c1=vec4(1.0,0.0425,1.04,-0.04);vec4 rr=r*c0+c1;
 float a=min(rr.x*rr.x,exp2(-9.28*nv))*rr.x+rr.y;return vec2(-1.04,1.04)*a+rr.zw;}
float shadowAt(vec3 wp,vec3 n){vec4 p=uLVP*vec4(wp+n*0.3,1.0);vec3 s=p.xyz*0.5+0.5;
 if(s.x<=0.0||s.x>=1.0||s.y<=0.0||s.y>=1.0||s.z>=1.0)return 1.0;float a=0.0;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)a+=texture(uShadow,vec3(s.xy+vec2(float(x),float(y))*uShT,s.z-0.0005));
 a/=9.0;vec2 e=smoothstep(0.0,0.06,s.xy)*smoothstep(1.0,0.94,s.xy);return mix(1.0,a,e.x*e.y);}
vec3 brdf(vec3 alb,float met,float rg,vec3 N,vec3 V,vec3 L,vec3 rad){float nl=max(dot(N,L),0.0);if(nl<=0.0)return vec3(0.0);
 vec3 H=normalize(L+V);float nv=max(dot(N,V),0.001),nh=max(dot(N,H),0.0),vh=max(dot(V,H),0.0);
 float a=max(rg*rg,0.002),a2=a*a;float dd=nh*nh*(a2-1.0)+1.0;float D=a2/(PI*dd*dd);float k=(rg+1.0)*(rg+1.0)*0.125;
 float G=nv/(nv*(1.0-k)+k)*nl/(nl*(1.0-k)+k);vec3 F0=mix(vec3(0.04),alb,met);vec3 F=F0+(1.0-F0)*pow(1.0-vh,5.0);
 vec3 sp=D*G*F/(4.0*nv*nl+0.0001);vec3 kd=(1.0-F)*(1.0-met);return (kd*alb/PI+sp)*rad*nl;}
vec3 shade(vec3 alb,float met,float rg,vec3 N,vec3 V,vec3 wp,float sh,float ao){
 vec3 c=brdf(alb,met,rg,N,V,uSunDir,uSunCol*sh);
 float nv=max(dot(N,V),0.001);vec3 F0=mix(vec3(0.04),alb,met);vec2 eb=envB(rg,nv);
 vec3 R=reflect(-V,N);vec3 spec=env(R,rg)*(F0*eb.x+eb.y)*mix(0.55,1.0,sh);
 vec3 dif=alb*(1.0-met)*envD(N);
 c+=(dif+spec)*ao;
 for(int i=0;i<8;i++){if(i>=uPLN)break;vec3 lv=uPL[i].xyz-wp;float d2=dot(lv,lv);float r=uPL[i].w;float q=d2/(r*r);
  float f=clamp(1.0-q*q,0.0,1.0);f=f*f/(d2+1.0);if(f>0.0)c+=brdf(alb,met,max(rg,0.25),N,V,lv*inversesqrt(d2+0.0001),uPC[i]*f);}
 return c;}
vec3 fogA(vec3 c,vec3 wp){vec3 v=wp-uCam;float d=length(v);float k=uFogP.y;float h0=uCam.y-uFogP.z;float dy=v.y;
 float fi=abs(dy*k)>0.001?(1.0-exp(-k*dy))/(k*dy):1.0;float am=min(1.0-exp(-uFogP.x*exp(-k*h0)*d*fi),uFogP.w);
 vec3 fc=texture(uSkyLo,gl_FragCoord.xy/uRes).rgb/uOS;return mix(c,fc,am);}
`;
// lit objects (meshes), optionally instanced (trees, boulders)
const VS_OBJ=`
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec4 aM;
#ifdef INST
layout(location=4) in vec4 aI;layout(location=5) in vec4 aJ;uniform float uSink,uTime;
#else
uniform mat4 uM;uniform vec3 uTint;
#endif
uniform mat4 uVP;
out vec3 vW;out vec3 vN;out vec3 vC;out vec4 vM;out vec3 vO;out vec3 vON;
void main(){
#ifdef INST
 float c=cos(aJ.x),s=sin(aJ.x);vec3 p=aP*vec3(aI.w,aI.w*aJ.z,aI.w);
 float sway=sin(uTime*1.3+aI.x*0.13+aI.z*0.07)*0.012*max(aP.y,0.0)*aJ.w;
 vec3 w=vec3(c*p.x+s*p.z+sway*p.y,p.y,-s*p.x+c*p.z)+aI.xyz;w.y-=uSink;
 vec3 n=vec3(c*aN.x+s*aN.z,aN.y,-s*aN.x+c*aN.z);
 vC=aC*vec3(0.8+0.4*aJ.y,0.85+0.3*aJ.y,0.9+0.2*(1.0-aJ.y));vO=p;
#else
 vec3 w=(uM*vec4(aP,1.0)).xyz;vec3 n=mat3(uM)*aN;vC=aC*uTint;vO=aP;
#endif
 vW=w;vN=n;vM=aM;vON=aN;gl_Position=uVP*vec4(w,1.0);}
`;
const FS_OBJ=COMMON+`
in vec3 vW;in vec3 vN;in vec3 vC;in vec4 vM;in vec3 vO;in vec3 vON;
uniform vec3 uEmis;uniform float uFlash;
out vec4 o;
void main(){
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;
 vec3 V=normalize(uCam-vW);
 vec3 alb=vC;float met=vM.x,rg=vM.y,ao=1.0;int dt=int(vM.w+0.5);
 if(dt==1){vec3 an=abs(vON);vec2 pp=an.x>an.y&&an.x>an.z?vO.zy:(an.y>an.z?vO.xz:vO.xy);pp*=2.3;
  pp.x+=step(0.5,fract(pp.y*0.5))*0.5;vec2 cl=floor(pp),f=fract(pp);
  float e=min(min(f.x,1.0-f.x),min(f.y,1.0-f.y));float seam=1.0-smoothstep(0.015,0.04,e);
  float hv=fract(sin(dot(cl,vec2(12.9898,78.233)))*43758.5453);
  float sc=texture(uNoise,pp*0.23+hv).a;
  alb*=(0.9+0.18*hv)*(1.0-seam*0.55);rg=clamp(rg+(hv-0.5)*0.14+(sc-0.5)*0.12+seam*0.25,0.05,1.0);ao*=1.0-seam*0.45;}
 else if(dt==2){vec3 w=abs(vON);w/=(w.x+w.y+w.z);
  float n=texture(uNoise,vO.yz*0.33).r*w.x+texture(uNoise,vO.xz*0.33).r*w.y+texture(uNoise,vO.xy*0.33).r*w.z;
  float m=texture(uNoise,vO.yz*1.4).g*w.x+texture(uNoise,vO.xz*1.4).g*w.y+texture(uNoise,vO.xy*1.4).g*w.z;
  alb*=0.55+0.9*n*(0.6+0.7*m);rg=clamp(rg+(m-0.5)*0.2,0.3,1.0);ao*=0.65+0.45*n;}
 else if(dt==4){float n=texture(uNoise,vO.xz*2.7+vO.y*0.9).r;alb*=0.65+0.7*n;ao*=0.55+0.45*clamp(vO.y*0.12+0.3,0.0,1.0);}
 float sh=shadowAt(vW,N);
 vec3 c=shade(alb,met,rg,N,V,vW,sh,ao);
 if(dt==4)c+=alb*uSunCol*0.22*pow(max(dot(-V,uSunDir),0.0),3.0)*sh;
 c+=vC*vM.z+uEmis+vec3(uFlash*3.0);
 c=fogA(c,vW);
 o=vec4(c*uOS,1.0);}
`;
const VS_TER=`
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aA;
uniform mat4 uVP;uniform float uSink;
out vec3 vW;out vec3 vN;out vec2 vA;out float vH;
void main(){vec3 w=aP;vH=aP.y;w.y-=uSink;vW=w;vN=aN;vA=aA;gl_Position=uVP*vec4(w,1.0);}
`;
const FS_TER=COMMON+`
in vec3 vW;in vec3 vN;in vec2 vA;in float vH;
uniform float uWater;
out vec4 o;
void main(){
 vec3 N0=normalize(vN);vec2 p=vW.xz;
 float n1=texture(uNoise,p*0.0031).r,n2=texture(uNoise,p*0.021).g,n3=texture(uNoise,p*0.13).r,n4=texture(uNoise,p*0.71).b;
 vec2 q=p*0.11;float e=1.0/256.0;float h0=texture(uNoise,q).r,hx=texture(uNoise,q+vec2(e,0.0)).r,hz=texture(uNoise,q+vec2(0.0,e)).r;
 vec2 q2=p*0.53;float k0=texture(uNoise,q2).g,kx=texture(uNoise,q2+vec2(e,0.0)).g,kz=texture(uNoise,q2+vec2(0.0,e)).g;
 vec3 g=vec3(hx-h0,0.0,hz-h0)*(256.0*0.11)*1.1+vec3(kx-k0,0.0,kz-k0)*(256.0*0.53)*0.16;
 float sl=1.0-N0.y;
 float rk=smoothstep(0.3,0.46,sl+(n3-0.5)*0.18);
 g*=mix(1.0,2.2,rk);
 vec3 N=normalize(N0-(g-N0*dot(g,N0)));
 vec3 grass=mix(vec3(0.05,0.075,0.025),vec3(0.12,0.13,0.045),n2);
 grass=mix(grass,vec3(0.19,0.16,0.085),smoothstep(0.55,0.8,n1)*0.8);
 vec3 dirt=vec3(0.15,0.115,0.08);
 vec3 rock=mix(vec3(0.15,0.14,0.13),vec3(0.3,0.28,0.25),n3)*(0.8+0.4*n4);
 vec3 sand=mix(vec3(0.33,0.29,0.22),vec3(0.2,0.18,0.15),n3);
 vec3 alb=mix(grass,dirt,smoothstep(0.16,0.3,sl)*0.65);
 alb=mix(alb,rock,rk);float rg=mix(0.93,0.8,rk);
 float sd=1.0-smoothstep(uWater+0.5,uWater+2.0+n3*1.6,vH);
 alb=mix(alb,sand,sd);rg=mix(rg,0.55,sd);
 float sn=smoothstep(175.0,205.0,vH+n1*70.0)*(1.0-smoothstep(0.42,0.62,sl));
 alb=mix(alb,vec3(0.82,0.85,0.9),sn);rg=mix(rg,0.45,sn);
 alb*=0.82+0.36*n4;
 float wd=uWater-vH;if(wd>0.0){alb=mix(alb,vec3(0.1,0.09,0.065),0.6);rg=0.4;}
 float sh=min(shadowAt(vW,N0),vA.y);
 vec3 V=normalize(uCam-vW);
 vec3 c=shade(alb,0.0,rg,N,V,vW,sh,vA.x);
 if(wd>0.0)c*=exp(-wd*vec3(0.5,0.28,0.22));
 c=fogA(c,vW);
 o=vec4(c*uOS,1.0);}
`;
const VS_WAT=`
layout(location=0) in vec2 aP;uniform mat4 uVP;uniform vec4 uBox;uniform float uY;
out vec3 vW;
void main(){vec3 w=vec3(uBox.x+aP.x*uBox.z,uY,uBox.y+aP.y*uBox.w);vW=w;gl_Position=uVP*vec4(w,1.0);}
`;
const FS_WAT=COMMON+`
in vec3 vW;out vec4 o;
void main(){
 vec2 p=vW.xz;float e=1.0/256.0;
 vec2 q1=p*0.045+vec2(uTime*0.012,uTime*0.03),q2=p*0.12-vec2(uTime*0.025,-uTime*0.012),q3=p*0.4+vec2(0.0,uTime*0.06);
 float a0=texture(uNoise,q1).r,ax=texture(uNoise,q1+vec2(e,0.0)).r,az=texture(uNoise,q1+vec2(0.0,e)).r;
 float b0=texture(uNoise,q2).g,bx=texture(uNoise,q2+vec2(e,0.0)).g,bz=texture(uNoise,q2+vec2(0.0,e)).g;
 float c0=texture(uNoise,q3).r,cx=texture(uNoise,q3+vec2(e,0.0)).r,cz=texture(uNoise,q3+vec2(0.0,e)).r;
 vec2 g=vec2(ax-a0,az-a0)*(256.0*0.045)*1.2+vec2(bx-b0,bz-b0)*(256.0*0.12)*0.35+vec2(cx-c0,cz-c0)*(256.0*0.4)*0.06;
 vec3 N=normalize(vec3(-g.x,1.0,-g.y));
 vec3 V=normalize(uCam-vW);float nv=max(dot(N,V),0.0);
 float F=0.02+0.98*pow(1.0-nv,5.0);
 vec3 R=reflect(-V,N);R.y=abs(R.y);
 vec3 refl=env(R,0.04);
 float sh=shadowAt(vW,vec3(0.0,1.0,0.0));
 vec3 H=normalize(uSunDir+V);float nh=max(dot(N,H),0.0);
 vec3 spec=uSunCol*(pow(nh,900.0)*40.0+pow(nh,140.0)*0.8)*sh;
 vec3 body=vec3(0.012,0.03,0.026)*(envD(vec3(0.0,1.0,0.0))+uSunCol*max(uSunDir.y,0.0)*0.2*sh);
 vec3 c=mix(body,refl,F)+spec*(0.04+F);
 c=fogA(c,vW);
 o=vec4(c*uOS,mix(0.7,1.0,F));}
`;
const VS_FS=`
layout(location=0) in vec2 aP;out vec2 vP;out vec2 vUV;
void main(){vP=aP;vUV=aP*0.5+0.5;gl_Position=vec4(aP,1.0,1.0);}
`;
const FS_SKYLO=`
#define PI 3.14159265
`+ATMO+`
uniform vec3 uR,uU,uF,uSunDir;uniform vec2 uT;uniform float uAlt,uSunI,uOS;
in vec2 vP;out vec4 o;
void main(){vec3 d=normalize(uF+vP.x*uT.x*uR+vP.y*uT.y*uU);vec3 org=vec3(0.0,RG+uAlt,0.0);
 vec2 a=rsi(org,d,RT);if(a.y<=0.0){o=vec4(0.0,0.0,0.0,1.0);return;}
 float t0=max(a.x,0.0),t1=a.y;vec2 g=rsi(org,d,RG);if(g.x>0.0)t1=min(t1,g.x);
 float L=t1-t0;float mu=dot(d,uSunDir);float pr=3.0/(16.0*PI)*(1.0+mu*mu);const float gg=0.76;
 float pm=3.0/(8.0*PI)*((1.0-gg*gg)*(1.0+mu*mu))/((2.0+gg*gg)*pow(1.0+gg*gg-2.0*gg*mu,1.5));
 vec3 sr=vec3(0.0),sm=vec3(0.0);float odr=0.0,odm=0.0;
 for(int i=0;i<16;i++){float s0=float(i)/16.0,s1=float(i+1)/16.0;float ta=t0+L*s0*s0,tb=t0+L*s1*s1;float ds=tb-ta;
  vec3 q=org+d*(0.5*(ta+tb));float h=max(length(q)-RG,0.0);float hr=exp(-h/HR)*ds,hm=exp(-h/HM)*ds;
  odr+=0.5*hr;odm+=0.5*hm;vec3 att=exp(-(BR*odr+BM*1.1*odm))*trs(q,uSunDir);sr+=hr*att;sm+=hm*att;odr+=0.5*hr;odm+=0.5*hm;}
 vec3 T=exp(-(BR*odr+BM*1.1*odm));
 vec3 c=uSunI*(sr*BR*pr+sm*BM*pm);
 c+=uSunI*0.012*BR*odr*smoothstep(-0.2,0.3,uSunDir.y);
 o=vec4(c*uOS,dot(T,vec3(0.3333)));}
`;
const FS_SKY=COMMON+ATMO+`
uniform vec3 uR,uU,uF,uCamKm;uniform vec2 uT;uniform float uAlt,uSunI,uCloud;
uniform sampler3D uN3;
in vec2 vP;out vec4 o;
float n3(vec3 p){return texture(uN3,p).r;}
float f3(vec3 p){return n3(p)*0.5+n3(p*2.03)*0.25+n3(p*4.1)*0.125+n3(p*8.3)*0.0625;}
void main(){
 vec3 d=normalize(uF+vP.x*uT.x*uR+vP.y*uT.y*uU);
 vec4 a=texture(uSkyLo,gl_FragCoord.xy/uRes);vec3 c=a.rgb/uOS;float T=a.a;
 vec3 org=vec3(0.0,RG+uAlt,0.0);vec2 g=rsi(org,d,RG);float mu=dot(d,uSunDir);
 if(g.x>0.0){
  vec3 p=org+d*g.x;vec3 n=normalize(p);
  vec3 q=n*2.2+vec3(uCamKm.x,0.0,uCamKm.z)*0.002;
  float land=f3(q),det=f3(q*5.0+3.7);
  float cl=smoothstep(0.46,0.7,f3(q*3.0+vec3(uTime*0.0008,1.3,0.0))*0.75+det*0.3);
  vec3 alb=land>0.47?mix(vec3(0.05,0.075,0.03),vec3(0.2,0.16,0.1),smoothstep(0.35,0.65,det)):vec3(0.008,0.02,0.04);
  alb=mix(alb,vec3(0.72),cl);
  vec3 sun=uSunI*trs(p+n*0.02,uSunDir);
  vec3 s=alb*sun*max(dot(n,uSunDir),0.0)/PI;
  if(land<=0.47){vec3 rr=reflect(d,n);s+=sun*0.12*pow(max(dot(rr,uSunDir),0.0),160.0)*(1.0-cl);}
  c+=s*T;
 }else{
  vec3 sq=d*230.0;vec3 id=floor(sq);float h=fract(sin(dot(id,vec3(12.9898,78.233,37.719)))*43758.5453);
  vec3 st=vec3(0.0);
  if(h>0.9965){vec3 f=fract(sq)-0.5;float b=pow((h-0.9965)/0.0035,4.0)*14.0+0.4;float tc=fract(h*91.7);
   st=mix(vec3(1.0,0.75,0.55),vec3(0.65,0.78,1.0),tc)*b*exp(-dot(f,f)*22.0);}
  float band=exp(-pow(dot(d,normalize(vec3(0.35,0.85,0.4))),2.0)*7.0);
  float nb=f3(d*1.3+vec3(4.0)),nb2=f3(d*3.1);
  st+=(vec3(0.16,0.09,0.22)*nb*nb+vec3(0.05,0.11,0.16)*nb2*nb2)*band*0.35;
  c+=st*T;
  float sd=1.0-mu;
  if(sd<0.00008)c+=uSunCol*(36.0-18.0*sd/0.00008);
  c+=uSunCol*0.35*exp(-sd*2500.0);
 }
 if(uCloud>0.0&&d.y>0.0){
  float t=(2.2-uAlt)/d.y;
  if(t>0.0){
   vec2 cp=uCamKm.xz+d.xz*t;vec2 uv=cp*0.09+vec2(uTime*0.0015,0.0);
   float n=texture(uNoise,uv).r*0.55+texture(uNoise,uv*2.3+0.31).g*0.3+texture(uNoise,uv*6.1+0.7).r*0.15;
   float cov=smoothstep(0.52,0.74,n),dens=smoothstep(0.55,0.95,n);
   float fade=exp(-t*0.02)*smoothstep(0.0,0.06,d.y);
   float hg=(1.0-0.36)/pow(1.0+0.36-1.2*mu,1.5)/(4.0*PI);
   vec3 cc=uSunCol*1.1*(0.22+3.0*hg)*(1.0-dens*0.6)/PI+uSkyZen*(1.0-dens*0.35);
   c=mix(c,cc,cov*fade*uCloud);
  }
 }
 o=vec4(c*uOS,1.0);}
`;
const VS_SH=`
layout(location=0) in vec3 aP;
#ifdef INST
layout(location=4) in vec4 aI;layout(location=5) in vec4 aJ;uniform float uSink;
#else
uniform mat4 uM;
#endif
uniform mat4 uLVP;
void main(){
#ifdef INST
 float c=cos(aJ.x),s=sin(aJ.x);vec3 p=aP*vec3(aI.w,aI.w*aJ.z,aI.w);vec3 w=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+aI.xyz;w.y-=uSink;
#else
 vec3 w=(uM*vec4(aP,1.0)).xyz;
#endif
 gl_Position=uLVP*vec4(w,1.0);}
`;
const FS_SH=`out vec4 o;void main(){o=vec4(1.0);}`;
const VS_PT=`
layout(location=0) in vec2 aQ;layout(location=1) in vec4 aPS;layout(location=2) in vec4 aC;layout(location=3) in vec4 aSK;
uniform mat4 uV,uP;uniform vec3 uCam,uSunDir,uSunCol,uAmbP,uFogC;uniform float uFogD;
out vec2 vUV;out vec4 vCol;flat out int vK;out float vSd;out float vFog;out vec3 vFogC;out vec3 vL;
void main(){
 int k=int(floor(aSK.w));float sd=fract(aSK.w);vK=k;vSd=sd;vCol=aC;vUV=aQ;
 vec4 v0=uV*vec4(aPS.xyz,1.0);float s=aPS.w;vec3 vp=v0.xyz;
 if(k==3){vec4 v1=uV*vec4(aPS.xyz+aSK.xyz,1.0);
  vec2 a0=v0.xy/max(-v0.z,0.1),a1=v1.xy/max(-v1.z,0.1);vec2 dd=a1-a0;float l=length(dd);
  vec2 dir=l>0.00001?dd/l:vec2(1.0,0.0);vec2 pp=vec2(-dir.y,dir.x);
  vec3 base=aQ.x<0.0?v0.xyz:v1.xyz;if(v1.z>-0.3)base=v0.xyz;
  vp=base+vec3(pp*aQ.y*s+dir*aQ.x*s,0.0);
 }else vp.xy+=aQ*s;
 gl_Position=v0.z>-0.3?vec4(2.0,2.0,2.0,1.0):uP*vec4(vp,1.0);
 float dist=length(v0.xyz);vFog=1.0-exp(-dist*uFogD);vFogC=uFogC;
 vec3 rd=normalize(aPS.xyz-uCam);float ph=0.5+1.4*pow(max(dot(rd,uSunDir),0.0),5.0);
 vL=uAmbP+uSunCol*0.09*ph;}
`;
const FS_PT=`
uniform sampler2D uNoise;uniform float uOS;
in vec2 vUV;in vec4 vCol;flat in int vK;in float vSd;in float vFog;in vec3 vFogC;in vec3 vL;
out vec4 o;
void main(){
 float r2=dot(vUV,vUV);vec4 c=vec4(0.0);
 if(vK==3){float y=vUV.y,x=vUV.x;float g=exp(-y*y*5.0)*(1.0-smoothstep(0.6,1.0,abs(x)))*mix(1.0,0.4,x*0.5+0.5);
  float core=exp(-y*y*40.0)*(1.0-smoothstep(0.4,0.9,abs(x)));c=vec4(vCol.rgb*(g+core*2.5)*vCol.a,0.0);}
 else{
  if(r2>1.0)discard;
  float an=vSd*6.2831;mat2 R=mat2(cos(an),-sin(an),sin(an),cos(an));vec2 uv=R*vUV*0.5;
  if(vK==0){float g=(exp(-r2*5.0)+exp(-r2*45.0)*1.5)*(1.0-r2);c=vec4(vCol.rgb*g*vCol.a,0.0);}
  else if(vK==1){float t=vCol.a;
   float n=texture(uNoise,uv*0.45+vec2(vSd*7.0,t*0.3)).r*0.6+texture(uNoise,uv*1.15+vec2(t*0.45,vSd*3.0)).g*0.4;
   float sh=(1.0-r2)*(0.55+n);float d=smoothstep(0.2+t*0.5,0.55+t*0.45,sh);
   float tp=d*(1.0-t)*(0.6+0.6*n);
   vec3 col=mix(vec3(0.9,0.16,0.02),vec3(1.0,0.5,0.12),smoothstep(0.05,0.4,tp));col=mix(col,vec3(1.0,0.88,0.68),smoothstep(0.4,0.85,tp));
   float I=tp*(14.0*(1.0-t)+1.5);float sm=d*smoothstep(0.3,0.9,t)*0.55;
   c=vec4(col*vCol.rgb*I*(1.0-sm)+vL*0.04*sm,sm);}
  else if(vK==2){float t=vCol.a;
   float n=texture(uNoise,uv*0.55+vec2(vSd*5.0,t*0.18)).r*0.65+texture(uNoise,uv*1.5+vec2(t*0.25,vSd)).g*0.35;
   float dens=smoothstep(0.3,0.9,(1.0-r2)*(0.45+n))*(1.0-t)*smoothstep(0.0,0.1,t)*0.8;
   c=vec4(vL*vCol.rgb*(0.6+0.7*n)*dens,dens);}
  else{float g=exp(-pow((sqrt(r2)-0.8)*8.0,2.0));c=vec4(vCol.rgb*g*vCol.a,0.0);}
 }
 c.rgb=c.rgb*(1.0-vFog)+vFogC*c.a*vFog;
 o=vec4(c.rgb*uOS,c.a);}
`;
const FS_PRE=`
uniform sampler2D uSrc;uniform vec2 uTx;uniform float uThr,uOS;in vec2 vUV;out vec4 o;
float lm(vec3 c){return dot(c,vec3(0.2126,0.7152,0.0722));}
void main(){vec3 a=texture(uSrc,vUV+vec2(-1.0,-1.0)*uTx).rgb,b=texture(uSrc,vUV+vec2(1.0,-1.0)*uTx).rgb,
 c=texture(uSrc,vUV+vec2(-1.0,1.0)*uTx).rgb,d=texture(uSrc,vUV+vec2(1.0,1.0)*uTx).rgb;
 a/=uOS;b/=uOS;c/=uOS;d/=uOS;
 float wa=1.0/(1.0+lm(a)),wb=1.0/(1.0+lm(b)),wc=1.0/(1.0+lm(c)),wd=1.0/(1.0+lm(d));
 vec3 m=(a*wa+b*wb+c*wc+d*wd)/(wa+wb+wc+wd);
 float br=max(m.r,max(m.g,m.b));float k=0.5*uThr;float sf=clamp(br-uThr+k,0.0,2.0*k);sf=sf*sf/(4.0*k+0.0001);
 float w=max(sf,br-uThr)/max(br,0.0001);o=vec4(m*w*uOS,1.0);}
`;
const FS_DOWN=`
uniform sampler2D uSrc;uniform vec2 uTx;in vec2 vUV;out vec4 o;
void main(){vec3 c=texture(uSrc,vUV+vec2(-1.0,-1.0)*uTx).rgb+texture(uSrc,vUV+vec2(1.0,-1.0)*uTx).rgb+texture(uSrc,vUV+vec2(-1.0,1.0)*uTx).rgb+texture(uSrc,vUV+vec2(1.0,1.0)*uTx).rgb;o=vec4(c*0.25,1.0);}
`;
const FS_UP=`
uniform sampler2D uSrc;uniform vec2 uTx;in vec2 vUV;out vec4 o;
vec3 s(float x,float y){return texture(uSrc,vUV+vec2(x,y)*uTx).rgb;}
void main(){vec3 c=s(-1.0,-1.0)+s(1.0,-1.0)+s(-1.0,1.0)+s(1.0,1.0)+2.0*(s(0.0,-1.0)+s(0.0,1.0)+s(-1.0,0.0)+s(1.0,0.0))+4.0*s(0.0,0.0);o=vec4(c/16.0,1.0);}
`;
const FS_LUM=`
uniform sampler2D uSrc;uniform float uOS;in vec2 vUV;out vec4 o;
void main(){vec3 c=(texture(uSrc,vUV).rgb+texture(uSrc,vUV+vec2(0.004,0.007)).rgb+texture(uSrc,vUV-vec2(0.006,0.003)).rgb)/(3.0*uOS);
 float l=dot(c,vec3(0.2126,0.7152,0.0722));vec2 d=vUV-0.5;float w=exp(-dot(d,d)*4.0);o=vec4(log(l+0.0005)*w,w,0.0,1.0);}
`;
const FS_ADAPT=`
uniform sampler2D uLum,uPrev;uniform float uK;in vec2 vUV;out vec4 o;
void main(){vec4 s=textureLod(uLum,vec2(0.5),6.0);float t=exp(s.r/max(s.g,0.0001));float p=texture(uPrev,vec2(0.5)).r;
 float v=p>0.0?p+(t-p)*uK:t;o=vec4(v,0.0,0.0,1.0);}
`;
const FS_COMP=`
uniform sampler2D uScene,uBloom,uAdapt;uniform float uBloomK,uExpo,uBlur,uCA,uTime,uAuto,uOS,uSunVis,uAsp,uSat;uniform vec2 uSun;uniform vec3 uFlareC;
in vec2 vUV;out vec4 o;
vec3 aces(vec3 x){return clamp(x*(2.51*x+0.03)/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
float disc(vec2 uv,vec2 c,float r){vec2 d=(uv-c)*vec2(uAsp,1.0);return smoothstep(r,r*0.55,length(d));}
void main(){vec2 uv=vUV;vec2 dc=uv-0.5;vec3 c;
 if(uBlur>0.001){vec3 acc=vec3(0.0);for(int i=0;i<8;i++){float k=1.0-float(i)*uBlur*0.011;acc+=texture(uScene,0.5+dc*k).rgb;}c=acc/8.0;}
 else{float ca=uCA*dot(dc,dc);c=vec3(texture(uScene,uv+dc*ca).r,texture(uScene,uv).g,texture(uScene,uv-dc*ca).b);}
 c/=uOS;c+=texture(uBloom,uv).rgb/uOS*uBloomK;
 float ex=uExpo;if(uAuto>0.5){float av=texture(uAdapt,vec2(0.5)).r;ex*=clamp(0.16/max(av,0.0001),0.08,4.0);}
 c=aces(c*ex);
 if(uSunVis>0.001){vec2 dir=0.5-uSun;vec3 fl=vec3(0.0);
  fl+=vec3(0.5,0.7,1.0)*disc(uv,uSun+dir*0.45,0.035)*0.06;
  fl+=vec3(1.0,0.6,0.3)*disc(uv,uSun+dir*0.75,0.07)*0.05;
  fl+=vec3(0.4,1.0,0.6)*disc(uv,uSun+dir*1.25,0.025)*0.08;
  fl+=vec3(0.7,0.5,1.0)*disc(uv,uSun+dir*1.6,0.11)*0.035;
  fl+=vec3(1.0,0.8,0.5)*disc(uv,uSun+dir*2.05,0.05)*0.05;
  float rh=length((uv-uSun)*vec2(uAsp,1.0));
  fl+=uFlareC*(exp(-abs(uv.y-uSun.y)*260.0)*exp(-abs(uv.x-uSun.x)*2.2)*0.35+exp(-rh*6.0)*0.18+exp(-pow((rh-0.32)*22.0,2.0))*0.025);
  c+=fl*uSunVis;}
 float l=dot(c,vec3(0.2126,0.7152,0.0722));c=mix(vec3(l),c,uSat);
 c=c+vec3(0.006,0.009,0.016)*(1.0-c);c*=vec3(1.015,1.0,0.985);
 c=pow(clamp(c,0.0,1.0),vec3(1.0/2.2));
 c*=1.0-dot(dc,dc)*0.7;
 float gn=fract(sin(dot(gl_FragCoord.xy+fract(uTime)*91.0,vec2(12.9898,78.233)))*43758.5453);c+=(gn-0.5)*0.03;
 o=vec4(c,1.0);}
`;
