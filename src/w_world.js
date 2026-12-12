// ---------------------------------------------------------------- world: terrain, sites, props
const MAPR=5200,WATER=0,CH=400,chunks=new Map();
const SUND=nrm([.55,.34,-.66]);
function ridge(x,z){let s=0,a=.5,f=1;for(let i=0;i<4;i++){const n=1-Math.abs(vnoise(x*f,z*f)*2-1);s+=n*n*a;a*=.5;f*=2.1}return s/.9375}
const riverX=z=>Math.sin(z*.0007)*900+Math.sin(z*.0019+1)*300+200;
function baseH(x,z,coarse){
  let h=fbm(x*.0011+7,z*.0011+2)*190-72;
  const e=Math.max(Math.abs(x),Math.abs(z))/MAPR;
  const hills=ridge(x*.0016+3,z*.0016+8);h+=hills*hills*150*sstep((fbm(x*.0005+1,z*.0005+4)-.35)/.3);
  h+=sstep((e-.74)/.3)*(260+ridge(x*.0011,z*.0011+5)*360);
  if(!coarse)h+=(fbm(x*.008+2,z*.008)-.5)*22;
  const d=Math.abs(x-riverX(z));if(d<420){const t=sstep((d-55)/330);h=lerp(Math.min(h,-7),h,t)}
  return h}
// sites: the base, towns and faction outposts (type camp). own: the faction that holds it
const SITES=[
  {id:'base',type:'base',x:-260,z:900,r:150,ro:260},
  {id:'mill',type:'town',own:'auth',x:1450,z:-500,r:55,ro:120},{id:'cedar',type:'town',own:'front',x:-1750,z:-1300,r:55,ro:120},
  {id:'fenn',type:'town',own:'relief',x:2150,z:1850,r:50,ro:110},{id:'otter',type:'town',own:'auth',x:-2250,z:1500,r:55,ro:120},
  {id:'halden',type:'town',own:'corv',x:500,z:-2500,r:50,ro:110},{id:'salt',type:'town',own:'salt',x:2650,z:-1650,r:55,ro:120},
  {id:'bran',type:'town',own:'corv',x:-700,z:3000,r:55,ro:120},{id:'wex',type:'town',own:'relief',x:1100,z:3200,r:55,ro:120},
  {id:'tarn',type:'town',own:'front',x:-3200,z:-2700,r:55,ro:120},
  {id:'ash',type:'camp',own:'front',x:1550,z:-2150,r:55,ro:120},{id:'red',type:'camp',own:'front',x:-950,z:-2800,r:55,ro:120},
  {id:'gorse',type:'camp',own:'auth',x:3000,z:500,r:55,ro:120},{id:'pine',type:'camp',own:'salt',x:-2950,z:-250,r:55,ro:120},
  {id:'quarry',type:'camp',own:'corv',x:-150,z:-1350,r:55,ro:120},{id:'tamsin',type:'camp',own:'auth',x:3000,z:3100,r:55,ro:120},
  {id:'gull',type:'camp',own:'salt',x:3400,z:-3300,r:55,ro:120},{id:'brack',type:'camp',own:'front',x:-3100,z:3200,r:55,ro:120}];
for(const s of SITES)s.own0=s.own;
const SITE={};for(const s of SITES){SITE[s.id]=s;Object.defineProperty(s,'name',{get(){return siteName(s.id)},configurable:true});s.h=Math.max(baseH(s.x,s.z,true),WATER+7);s.a=hash2(s.x|0,s.z|0)*TAU;if(s.type==='base')s.strip={a:local(s,0,-60),b:local(s,0,-300)}}
// landing zones in the open, for troop drops and rescues
const LZS=[];{const R=rng(4441);let tries=0;
  while(LZS.length<54&&tries++<6000){const x=rnd2(R,-4200,4200),z=rnd2(R,-4200,4200);
    if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<s.ro+250)||stripD(x,z,SITE.base)<160||LZS.some(l=>Math.hypot(l.x-x,l.z-z)<450))continue;
    const h=baseH(x,z,true);if(h<WATER+6||h>230)continue;
    let mx=-1e9,mn=1e9;for(let i=0;i<8;i++){const a=i/8*TAU,hh=baseH(x+Math.cos(a)*30,z+Math.sin(a)*30,true);mx=Math.max(mx,hh);mn=Math.min(mn,hh)}
    if(mx-mn>14)continue;LZS.push({x,z,h,r:22,ro:55,grid:String.fromCharCode(65+((x+MAPR)/800|0))+(((z+MAPR)/800|0)+1),get name(){return t('place.grid',{grid:this.grid})}})}}
function rnd2(R,a,b){return a+R()*(b-a)}
function stripD(x,z,b){const A=b.strip.a,B=b.strip.b,dx=B[0]-A[0],dz=B[1]-A[1],l=dx*dx+dz*dz,t=clamp(((x-A[0])*dx+(z-A[1])*dz)/l,0,1);return Math.hypot(A[0]+dx*t-x,A[1]+dz*t-z)}
function terrH(x,z,coarse){let h=baseH(x,z,coarse);
  for(const s of SITES){const dx=x-s.x,dz=z-s.z;if(dx>s.ro||dx<-s.ro||dz>s.ro||dz<-s.ro)continue;const d=Math.hypot(dx,dz);if(d<s.ro)h=lerp(s.h,h,sstep((d-s.r)/(s.ro-s.r)))}
  {const b=SITES[0];const ax=-260,az=900;const dx=x-ax,dz=z-az;if(dx*dx+dz*dz<400*400&&b.strip){const r=stripD(x,z,b);if(r<70)h=lerp(b.h,h,sstep((r-22)/48))}}
  for(const s of LZS){const dx=x-s.x,dz=z-s.z;if(dx>s.ro||dx<-s.ro||dz>s.ro||dz<-s.ro)continue;const d=Math.hypot(dx,dz);if(d<s.ro)h=lerp(s.h,h,sstep((d-s.r)/(s.ro-s.r)))}
  return h}
// buildings and other solid things: boxes [x0,y0,z0,x1,y1,z1]
const SOLIDS=[];
function groundAt(x,z){let h=Math.max(terrH(x,z),WATER);
  for(const b of SOLIDS)if(x>b[0]&&x<b[3]&&z>b[2]&&z<b[5]&&b[4]>h)h=b[4];return h}
const overWater=(x,z)=>terrH(x,z)<WATER;
// ------------------------------------------------ props at the sites
const PROPS=[],PADS=[];
function prop(mesh,x,z,ry,sx,sy,sz,o){o=o||{};const y=(o.y!==undefined?o.y:terrH(x,z))+(o.dy||0);
  const p={mesh,x,y,z,ry,sx,sy:sy===undefined?sx:sy,sz:sz===undefined?sx:sz,tint:o.tint||[1,1,1]};PROPS.push(p);
  if(o.box){const[a,b0,b1,c]=o.box;const cs=Math.abs(Math.cos(ry)),sn=Math.abs(Math.sin(ry)),ex=a*p.sx*cs+c*p.sz*sn,ez=a*p.sx*sn+c*p.sz*cs;
    SOLIDS.push([x-ex,y+b0*p.sy,z-ez,x+ex,y+b1*p.sy,z+ez]);p.box=SOLIDS[SOLIDS.length-1]}return p}
function local(s,lx,lz){const c=Math.cos(s.a),n=Math.sin(s.a);return[s.x+lx*c+lz*n,s.z-lx*n+lz*c]}
function buildSites(){
  for(const s of SITES){const L=(lx,lz)=>local(s,lx,lz);s.pads=[];
    const pad=(lx,lz)=>{const[x,z]=L(lx,lz);prop(MESH.pad,x,z,s.a,9,1,9,{y:s.h,dy:.02});const p={x,z,y:s.h+.08,site:s};PADS.push(p);s.pads.push(p)};
    if(s.type==='base'){pad(-35,-20);pad(0,-28);pad(35,-20);
      {const[x,z]=L(62,-5);s.depot=[x,z]}{const[x,z]=L(46,8);s.muster=[x,z]}{const[x,z]=L(-2,-6);s.hospital=[x,z]}
      // the runway: a strip of flattened ground along the base's own axis
      buildBase()
    }else if(s.type==='town'){pad(0,0);const R=rng(s.x*7+s.z|0);
      for(let i=0;i<9;i++){const a=i/9*TAU+R()*.4,d=36+R()*30,lx=Math.cos(a)*d,lz=Math.sin(a)*d,[x,z]=L(lx,lz);const w=4+R()*2.5,l=5+R()*3,ht=3+R()*1.5;
        const tint=[[.95,.92,.85],[.8,.78,.72],[.9,.82,.7],[.75,.8,.85]][i%4];prop(MESH.house,x,z,s.a+a+Math.PI/2,w,ht,l,{y:Math.min(s.h,terrH(x,z)),box:[1,0,1.55,1],tint})}
      for(let i=0;i<3;i++){const[x,z]=L(14+i*1.4,12);prop(MESH.crate,x,z,s.a+i,1.1,1.1,1.1,{y:s.h})}
      {const[x,z]=L(-18,16);prop(MESH.truck,x,z,s.a+1,1,1,1,{y:s.h,box:[1.35,0,2.4,3.4],tint:[.8,.5,.35]})}
      {const[x,z]=L(16,-14);prop(MESH.drum,x,z,0,1,1,1,{y:s.h})}
      s.drop=[s.pads[0].x,s.pads[0].z];
    }else{const R=rng(s.x*13+s.z|0);
      for(let i=0;i<6;i++){const a=i/6*TAU+.3,[x,z]=L(Math.cos(a)*24,Math.sin(a)*24);prop(MESH.tent,x,z,s.a+a,3,3,3.2,{y:s.h,box:[1,0,1.2,1.5],tint:[.85,.78,.62]})}
      for(let i=0;i<10;i++){const a=i/10*TAU,[x,z]=L(Math.cos(a)*48,Math.sin(a)*48);prop(MESH.sand,x,z,s.a+a+Math.PI/2,3,1.2,1,{y:s.h})}
      for(let i=0;i<2;i++){const[x,z]=L(-8+i*9,-6);prop(MESH.truck,x,z,s.a+R(),1,1,1,{y:s.h,box:[1.35,0,2.4,3.4],tint:[.6,.55,.45]})}
      {const[x,z]=L(30,30);prop(MESH.cont,x,z,s.a+.4,1,1,1,{y:s.h,box:[1.25,0,2.6,3]})}
    }
    if(s.type!=='base'){const[x,z]=L(-10,-10);prop(MESH.pole,x,z,0,1,1,1,{y:s.h});s.flag=prop(MESH.cloth,x,z,s.a,1,1,1,{y:s.h,tint:FAC[s.own].rgb})}}}
// the base: what stands on each lot depends on the building's level
const BASE_LOTS={hq:[-45,32],bunk:[45,36],fuel:[-70,10],shop:[0,62],armory:[72,-8],hangar:[-40,80],motor:[60,70],strip:[0,-150],med:[-55,-55],guns:[0,0]};
function buildBase(){const s=SITE.base;if(!s||!s.pads)return;for(let i=PROPS.length-1;i>=0;i--)if(PROPS[i].dyn){const p=PROPS[i];if(p.box){const k=SOLIDS.indexOf(p.box);if(k>=0)SOLIDS.splice(k,1)}PROPS.splice(i,1)}
  const lv=id=>(typeof CAR!=='undefined'&&CAR&&CAR.bld)?CAR.bld[id]||0:(id==='hq'?1:0);
  const P=(mesh,lx,lz,ry,sx,sy,sz,o)=>{const[x,z]=local(s,lx,lz);const p=prop(mesh,x,z,s.a+(ry||0),sx,sy,sz,Object.assign({y:s.h},o||{}));p.dyn=1;return p};
  const at=(id,dx,dz)=>[BASE_LOTS[id][0]+(dx||0),BASE_LOTS[id][1]+(dz||0)];
  // radio shack: a tent and the mast, then a hut, then a proper building
  {const[x,z]=at('hq');if(lv('hq')<=1)P(MESH.tent,x,z,0,3,3,3.4,{box:[1,0,1.2,1.5],tint:[.8,.76,.6]});else P(MESH.house,x,z,0,5+lv('hq'),4,7+lv('hq'),{box:[1,0,1.55,1],tint:[.75,.8,.72]});P(MESH.mast,x-12,z-10,0,1,1,1)}
  // bunks: two tents, then more tents, then huts
  {const n=[2,4,3,4][lv('bunk')];for(let i=0;i<n;i++){const[x,z]=at('bunk',(i%2)*10,(i/2|0)*10);if(lv('bunk')<2)P(MESH.tent,x,z,0,2.6,2.6,3,{box:[1,0,1.2,1.5],tint:[.85,.8,.62]});else P(MESH.house,x,z,0,4,3.5,7,{box:[1,0,1.55,1],tint:[.72,.8,.7]})}}
  {const n=lv('fuel');const[x,z]=at('fuel');P(MESH.drum,x+6,z-8,0,1,1,1);for(let i=0;i<n;i++)P(MESH.tank,x,z+i*9,0,1.4,1.4,1.4,{box:[1.2,0,2.5,3]})}
  if(lv('shop')>0){const[x,z]=at('shop');P(MESH.hangar,x,z,Math.PI/2,6+lv('shop')*2,6,9,{box:[1,0,1,1]})}
  {const[x,z]=at('armory');const n=2+lv('armory')*3;for(let i=0;i<n;i++)P(MESH.crate,x+(i%3)*1.5,z+(i/3|0)*1.5,0,1.2,1.2,1.2);if(lv('armory')>1)P(MESH.cont,x+8,z,0,1,1,1,{box:[1.25,0,2.6,3]})}
  if(lv('hangar')>0){const[x,z]=at('hangar');P(MESH.hangar,x,z,Math.PI/2,11+lv('hangar')*2,9,18,{box:[1,0,1,1]})}
  if(lv('motor')>0){const[x,z]=at('motor');for(let i=0;i<lv('motor')+1;i++)P(MESH.truck,x+i*7,z,0,1,1,1,{box:[1.35,0,2.4,3.4]})}
  if(lv('med')>0){const[x,z]=at('med');P(MESH.tent,x,z,0,3.4,3.2,4,{box:[1,0,1.2,1.5],tint:[1.2,1.2,1.15]});if(lv('med')>1)P(MESH.house,x+12,z,0,5,3.5,8,{box:[1,0,1.55,1],tint:[1,1,1]})}
  if(lv('strip')>0){for(let i=0;i<14;i++){const lz=-70-i*17;P(MESH.pad,-6,lz,0,3,1,3,{dy:.03});P(MESH.pad,6,lz,0,3,1,3,{dy:.03})}}
  {const n=lv('guns');s.guns=[];for(let i=0;i<n+1&&i<4;i++){const a=i/4*TAU+.8;const[x,z]=local(s,Math.cos(a)*125,Math.sin(a)*125);s.guns.push({x,z})}}
  G&&G.ents&&typeof spawnBaseGuns==='function'&&spawnBaseGuns()}
// ------------------------------------------------ terrain chunks
const TB=2;
function* chunkGen(cx,cz,lod){const st=lod?16:8,N=CH/st,x0=cx*CH,z0=cz*CH,GW=N+1+TB*2,H=new Float32Array(GW*GW);
  for(let r=0;r<GW;r++){for(let c=0;c<GW;c++)H[r*GW+c]=terrH(x0+(c-TB)*st,z0+(r-TB)*st,lod);if(r%8===7)yield}
  const at=(r,c)=>H[(r+TB)*GW+c+TB];
  // sun visibility on a quarter grid, marching toward the sun over the coarse terrain
  const hx=Math.hypot(SUND[0],SUND[2]),dx=SUND[0]/hx,dz=SUND[2]/hx,tanE=SUND[1]/hx,Q=lod?2:4;
  const VW=(N/Q|0)+1,VIS=new Float32Array(VW*VW);
  for(let r=0;r<VW;r++){for(let c=0;c<VW;c++){const x=x0+c*Q*st,z=z0+r*Q*st,h0=at(Math.min(N,r*Q),Math.min(N,c*Q))+2;let v=1,d=20;
    for(let s=0;s<9;s++){const hs=baseH(x+dx*d,z+dz*d,true),hr=h0+d*tanE;v=Math.min(v,clamp((hr-hs)/(d*.05+2)+.5,0,1));if(v<=0)break;d*=1.7}
    VIS[r*VW+c]=v}if(r%4===3)yield}
  const vis=(r,c)=>{const fr=r/Q,fc=c/Q,r0=Math.min(VW-2,fr|0),c0=Math.min(VW-2,fc|0),a=fr-r0,b=fc-c0;
    return lerp(lerp(VIS[r0*VW+c0],VIS[r0*VW+c0+1],b),lerp(VIS[(r0+1)*VW+c0],VIS[(r0+1)*VW+c0+1],b),a)};
  const nG=(N+1)*(N+1),nS=4*N+4,V=new Float32Array((nG+nS)*8);
  for(let r=0;r<=N;r++)for(let c=0;c<=N;c++){const o=(r*(N+1)+c)*8,h=at(r,c);
    const gx=(at(r,c+1)-at(r,c-1))/(2*st),gz=(at(r+1,c)-at(r-1,c))/(2*st);const l=Math.hypot(gx,1,gz);
    let av=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[2,2],[-2,2],[2,-2],[-2,-2]])av+=at(r+a,c+b);av/=8;
    V[o]=x0+c*st;V[o+1]=h;V[o+2]=z0+r*st;V[o+3]=-gx/l;V[o+4]=1/l;V[o+5]=-gz/l;V[o+6]=clamp(1-(av-h)*(lod?.012:.025),.45,1);V[o+7]=vis(r,c)}
  yield;
  // skirt: copies of the edge, dropped, to hide cracks between levels of detail
  const edge=[];for(let c=0;c<=N;c++)edge.push(c);for(let r=1;r<=N;r++)edge.push(r*(N+1)+N);for(let c=N-1;c>=0;c--)edge.push(N*(N+1)+c);for(let r=N-1;r>=1;r--)edge.push(r*(N+1));
  edge.forEach((g,i)=>{const o=(nG+i)*8;for(let j=0;j<8;j++)V[o+j]=V[g*8+j];V[o+1]-=lod?40:22});
  const I=new Uint16Array(N*N*6+edge.length*6);let n=0;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const a=r*(N+1)+c,b=a+1,d=a+N+1,e=d+1;
    if((r+c)&1){I[n++]=a;I[n++]=d;I[n++]=e;I[n++]=a;I[n++]=e;I[n++]=b}else{I[n++]=a;I[n++]=d;I[n++]=b;I[n++]=b;I[n++]=d;I[n++]=e}}
  for(let i=0;i<edge.length;i++){const j=(i+1)%edge.length,a=edge[i],b=edge[j],sa=nG+i,sb=nG+j;I[n++]=a;I[n++]=sa;I[n++]=b;I[n++]=b;I[n++]=sa;I[n++]=sb}
  yield;
  const vb=abuf(V);let ib;
  const vao=vaoOf(()=>{gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);
    gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,32,12);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,32,24);
    ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW)});
  // forests and boulders, from this chunk's own height grid
  const R=rng((cx*7919+cz*104729)|0),tr=[],bo=[];
  const clearAt=(x,z)=>stripD(x,z,SITE.base)<45||SITES.some(s=>Math.abs(x-s.x)<s.ro+15&&Math.abs(z-s.z)<s.ro+15&&Math.hypot(x-s.x,z-s.z)<s.ro+15)||LZS.some(s=>Math.hypot(x-s.x,z-s.z)<s.ro+10);
  const hAt=(x,z)=>{const fc=(x-x0)/st,fr=(z-z0)/st,c=Math.min(N-1,fc|0),r=Math.min(N-1,fr|0),a=fr-r,b=fc-c;return lerp(lerp(at(r,c),at(r,c+1),b),lerp(at(r+1,c),at(r+1,c+1),b),a)};
  yield;
  for(let i=0;i<1100&&tr.length<380*8;i++){if(i===550)yield;const x=x0+R()*CH,z=z0+R()*CH,f=fbm(x*.0021+11,z*.0021+3);if(f<.47)continue;
    const h=hAt(x,z);if(h<WATER+2.5||h>250+vnoise(x*.01,z*.01)*40)continue;
    const fc=(x-x0)/st|0,fr=(z-z0)/st|0,ny=V[((Math.min(N,fr))*(N+1)+Math.min(N,fc))*8+4];if(ny<.82)continue;if(clearAt(x,z))continue;
    const s=.85+R()*.8;tr.push(x,h-.4,z,s,R()*TAU,R(),.8+R()*.45,1)}
  for(let i=0;i<30;i++){const x=x0+R()*CH,z=z0+R()*CH,h=hAt(x,z);if(h<WATER-1||clearAt(x,z))continue;const s=.8+Math.pow(R(),2)*4;bo.push(x,h-s*.3,z,s,R()*TAU,R(),.5+R()*.4,0)}
  yield;
  const trees=tr.length?new Float32Array(tr):null,rocks=bo.length?new Float32Array(bo):null;
  return{cx,cz,lod,vao,vb,ib,n,x:x0+CH/2,z:z0+CH/2,hmin:Math.min(...H),hmax:Math.max(...H),tdata:trees,
    trees:trees?instPair(MESH.tree,MESH.treeLo,trees):null,rocks:rocks?instVAO(MESH.boulder,rocks):null}}
function finish(g){let r;do r=g.next();while(!r.done);return r.value}
function freeChunk(c){gl.deleteVertexArray(c.vao);gl.deleteBuffer(c.vb);gl.deleteBuffer(c.ib);freePair(c.trees);freeInst(c.rocks)}
let cjob=null;const LOAD_R=2700,NEAR_LOD=1300;
const ckey=(cx,cz)=>cx*1000+cz;
function wantLod(cx,cz,x,z){const d=Math.hypot(cx*CH+CH/2-x,cz*CH+CH/2-z);return d<NEAR_LOD?0:1}
function updTerrain(x,z,all){const c0x=Math.floor((x-LOAD_R)/CH),c1x=Math.floor((x+LOAD_R)/CH),c0z=Math.floor((z-LOAD_R)/CH),c1z=Math.floor((z+LOAD_R)/CH);
  for(const[k,c]of chunks){const d=Math.hypot(c.x-x,c.z-z);if(d>LOAD_R+CH*.9){freeChunk(c);chunks.delete(k)}}
  // the job in progress is dropped if it is now out of range
  if(cjob&&Math.hypot(cjob.cx*CH+CH/2-x,cjob.cz*CH+CH/2-z)>LOAD_R+CH*.6)cjob=null;
  const want=[];for(let cx=c0x;cx<=c1x;cx++)for(let cz=c0z;cz<=c1z;cz++){if(Math.abs(cx*CH+CH/2)>MAPR+1600||Math.abs(cz*CH+CH/2)>MAPR+1600)continue;
    const d=Math.hypot(cx*CH+CH/2-x,cz*CH+CH/2-z);if(d>LOAD_R)continue;const lod=d<NEAR_LOD-80?0:d>NEAR_LOD+80?1:null;
    const c=chunks.get(ckey(cx,cz));if(c&&(lod===null||c.lod===lod))continue;want.push({cx,cz,lod:lod===null?0:lod,d,has:!!c})}
  want.sort((a,b)=>(a.has-b.has)||(a.d-b.d));
  if(all){cjob=null;for(const w of want)if(!w.has&&w.d<1500){const k=ckey(w.cx,w.cz);chunks.set(k,finish(chunkGen(w.cx,w.cz,w.lod)))}return}
  if(!cjob&&want.length){const w=want[0];cjob={cx:w.cx,cz:w.cz,lod:w.lod,g:chunkGen(w.cx,w.cz,w.lod)}}
  if(cjob){const t0=performance.now();let r;do r=cjob.g.next();while(!r.done&&performance.now()-t0<5);
    if(r.done){const k=ckey(cjob.cx,cjob.cz),old=chunks.get(k);if(old)freeChunk(old);chunks.set(k,r.value);cjob=null}}}
// trees near a point, for rotor strikes
function treesNear(x,z,R,fn){for(const c of chunks.values()){if(!c.tdata||Math.abs(c.x-x)>CH/2+R||Math.abs(c.z-z)>CH/2+R)continue;const t=c.tdata;
  for(let i=0;i<t.length;i+=8){const dx=t[i]-x,dz=t[i+2]-z;if(dx*dx+dz*dz<R*R)fn(t[i],t[i+1],t[i+2],t[i+3],t[i+6])}}}
// terrain line of sight (sampled)
function los(ax,ay,az,bx,by,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.max(2,Math.ceil(d/45));
  for(let i=1;i<n;i++){const t=i/n,x=lerp(ax,bx,t),z=lerp(az,bz,t),y=lerp(ay,by,t);if(baseH(x,z,true)+4>y&&terrH(x,z)>y)return false}return true}
// shaded relief map for the map screen and minimap
let MAPIMG=null;const MAPN=320;
function buildMapImage(){const cv=document.createElement('canvas');cv.width=cv.height=MAPN;const c2=cv.getContext('2d'),im=c2.createImageData(MAPN,MAPN),S=MAPR*2.2/MAPN,O=-MAPR*1.1;
  const hs=new Float32Array(MAPN*MAPN);for(let j=0;j<MAPN;j++)for(let i=0;i<MAPN;i++)hs[j*MAPN+i]=terrH(O+(i+.5)*S,O+(j+.5)*S,true);
  for(let j=0;j<MAPN;j++)for(let i=0;i<MAPN;i++){const h=hs[j*MAPN+i],o=(j*MAPN+i)*4;
    const hx=hs[j*MAPN+Math.min(MAPN-1,i+1)]-hs[j*MAPN+Math.max(0,i-1)],hz=hs[Math.min(MAPN-1,j+1)*MAPN+i]-hs[Math.max(0,j-1)*MAPN+i];
    const sh=clamp(.72-(hx*.55+hz*.75)/(2*S)*1.4,.25,1.2);let r,g,b;
    if(h<WATER){const d=clamp(-h/40,0,1);r=30-d*12;g=62-d*20;b=78-d*18}
    else if(h>185){r=200;g=204;b=208}else if(h>120){const t=(h-120)/65;r=lerp(88,140,t);g=lerp(90,132,t);b=lerp(66,118,t)}else{const t=clamp(h/120,0,1);r=lerp(70,96,t);g=lerp(92,96,t);b=lerp(52,62,t)}
    im.data[o]=clamp(r*sh,0,255);im.data[o+1]=clamp(g*sh,0,255);im.data[o+2]=clamp(b*sh,0,255);im.data[o+3]=255}
  c2.putImageData(im,0,0);
  // a light grid every 800 m
  c2.strokeStyle='rgba(255,255,255,.08)';c2.lineWidth=1;for(let v=-MAPR;v<=MAPR;v+=800){const p=(v-O)/S;c2.beginPath();c2.moveTo(p,0);c2.lineTo(p,MAPN);c2.moveTo(0,p);c2.lineTo(MAPN,p);c2.stroke()}
  MAPIMG=cv}
const mapXY=(x,z,sz)=>[(x+MAPR*1.1)/(MAPR*2.2)*sz,(z+MAPR*1.1)/(MAPR*2.2)*sz];
