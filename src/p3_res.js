function shader(t,src){const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const log=gl.getShaderInfoLog(s);console.error(log,src);glFail('A shader failed to compile on this device: '+String(log).slice(0,240))}return s}
const SAMP={uNoise:0,uN3:1,uShadow:2,uSkyLo:3};
function program(vs,fs,defs){const d=defs?defs.map(x=>'#define '+x+'\n').join(''):'';
  const p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,GV+d+vs));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,GF+d+fs));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))glFail('A shader failed to link: '+String(gl.getProgramInfoLog(p)).slice(0,240));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);if(!a)continue;const nm=a.name.replace(/\[0\]$/,'');u[nm]=gl.getUniformLocation(p,a.name)}
  gl.useProgram(p);for(const k in SAMP)if(u[k])gl.uniform1i(u[k],SAMP[k]);return{p,u}}
const PR={
  obj:program(VS_OBJ,FS_OBJ),inst:program(VS_OBJ,FS_OBJ,['INST']),ter:program(VS_TER,FS_TER),wat:program(VS_WAT,FS_WAT),
  skylo:program(VS_FS,FS_SKYLO),sky:program(VS_FS,FS_SKY),sh:program(VS_SH,FS_SH),shi:program(VS_SH,FS_SH,['INST']),
  pt:program(VS_PT,FS_PT),pre:program(VS_FS,FS_PRE),down:program(VS_FS,FS_DOWN),up:program(VS_FS,FS_UP),
  lum:program(VS_FS,FS_LUM),adapt:program(VS_FS,FS_ADAPT),comp:program(VS_FS,FS_COMP)};
// uniform helpers: names absent from a program are skipped
const u1f=(P,n,v)=>{const l=P.u[n];if(l)gl.uniform1f(l,v)},u1i=(P,n,v)=>{const l=P.u[n];if(l)gl.uniform1i(l,v)},
  u2f=(P,n,a,b)=>{const l=P.u[n];if(l)gl.uniform2f(l,a,b)},u3v=(P,n,v)=>{const l=P.u[n];if(l)gl.uniform3fv(l,v)},
  u4v=(P,n,v)=>{const l=P.u[n];if(l)gl.uniform4fv(l,v)},uM4=(P,n,m)=>{const l=P.u[n];if(l)gl.uniformMatrix4fv(l,false,m)};

// fullscreen triangle and unit quads
function vaoOf(fn){const v=gl.createVertexArray();gl.bindVertexArray(v);fn();gl.bindVertexArray(null);return v}
function abuf(data,usage){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,usage||gl.STATIC_DRAW);return b}
const fsVAO=vaoOf(()=>{abuf(new Float32Array([-1,-1,3,-1,-1,3]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)});
const watVAO=vaoOf(()=>{abuf(new Float32Array([0,0,1,0,1,1,0,0,1,1,0,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)});
const PTMAX=9000,PTS=12,PT=new Float32Array(PTMAX*PTS);let ptN=0;
const ptBuf=gl.createBuffer();
const ptVAO=vaoOf(()=>{abuf(new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,ptBuf);gl.bufferData(gl.ARRAY_BUFFER,PT.byteLength,gl.DYNAMIC_DRAW);
  for(let i=1;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,PTS*4,(i-1)*16);gl.vertexAttribDivisor(i,1)}});
// one particle or glow: position, size, colour (alpha means age for fire and smoke), stretch vector, kind
function pushP(x,y,z,s,r,g,b,a,sx,sy,sz,k,sd){if(ptN>=PTMAX)return;const o=ptN*PTS;PT[o]=x;PT[o+1]=y;PT[o+2]=z;PT[o+3]=s;PT[o+4]=r;PT[o+5]=g;PT[o+6]=b;PT[o+7]=a;
  PT[o+8]=sx;PT[o+9]=sy;PT[o+10]=sz;PT[o+11]=k+(sd||0)*.98;ptN++}
function pt(x,y,z,s,r,g,b,a){pushP(x,y,z,s*.6,r*3*a,g*3*a,b*3*a,1,0,0,0,0,0)}

// ---------------------------------------------------------------- noise textures
function makeNoise(){const N=256,d=new Uint8Array(N*N*4);
  const hsh=(x,y,p,s)=>{x=((x%p)+p)%p;y=((y%p)+p)%p;let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,982451653)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
  const vn=(x,y,p,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*xf*(xf*(xf*6-15)+10),v=yf*yf*yf*(yf*(yf*6-15)+10);
    return lerp(lerp(hsh(xi,yi,p,s),hsh(xi+1,yi,p,s),u),lerp(hsh(xi,yi+1,p,s),hsh(xi+1,yi+1,p,s),u),v)};
  const fb=(x,y,f0,s)=>{let t=0,a=.5,f=f0,w=0;for(let o=0;o<5;o++){t+=vn(x*f/N,y*f/N,f,s+o)*a;w+=a;a*=.5;f*=2}return t/w};
  const G=16,pts=[];for(let j=0;j<G;j++)for(let i=0;i<G;i++)pts.push([(i+hsh(i,j,G,77))*N/G,(j+hsh(i,j,G,78))*N/G]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;
    let md=1e9;const ci=Math.floor(x/(N/G)),cj=Math.floor(y/(N/G));
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=(ci+di+G)%G,jj=(cj+dj+G)%G,p=pts[jj*G+ii];
      let dx=Math.abs(x-p[0]);dx=Math.min(dx,N-dx);let dy=Math.abs(y-p[1]);dy=Math.min(dy,N-dy);md=Math.min(md,Math.hypot(dx,dy))}
    d[o]=clamp(fb(x,y,4,1)*1.25-.12,0,1)*255;d[o+1]=clamp(fb(x,y,8,9)*1.25-.12,0,1)*255;d[o+2]=clamp(1-md/(N/G)*.9,0,1)*255;d[o+3]=hsh(x,y,N,5)*255}
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  const M=32,v=new Uint8Array(M*M*M);const h3=(x,y,z,p)=>{x=((x%p)+p)%p;y=((y%p)+p)%p;z=((z%p)+p)%p;let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;h=Math.imul(h^(h>>>13),1103515245);return((h^(h>>>16))>>>0)/4294967296};
  const v3=(x,y,z,p)=>{const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),a=x-xi,b=y-yi,c=z-zi,u=a*a*(3-2*a),w=b*b*(3-2*b),q=c*c*(3-2*c);
    const l=(dz)=>lerp(lerp(h3(xi,yi,zi+dz,p),h3(xi+1,yi,zi+dz,p),u),lerp(h3(xi,yi+1,zi+dz,p),h3(xi+1,yi+1,zi+dz,p),u),w);return lerp(l(0),l(1),q)};
  for(let z=0;z<M;z++)for(let y=0;y<M;y++)for(let x=0;x<M;x++){const s=v3(x/4,y/4,z/4,8)*.6+v3(x/2,y/2,z/2,16)*.4;v[(z*M+y)*M+x]=clamp(s*1.3-.15,0,1)*255}
  const t3=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_3D,t3);
  gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,M,M,M,0,gl.RED,gl.UNSIGNED_BYTE,v);
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,w,gl.REPEAT);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.activeTexture(gl.TEXTURE0);return[t,t3]}
const[TXN2,TXN3]=makeNoise();

// ---------------------------------------------------------------- render targets
const SHS=2048;
const shTex=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,shTex);
gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SHS,SHS);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
const shFBO=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shFBO);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shTex,0);
gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);
const CF=HDR?{i:gl.RGBA16F,f:gl.RGBA,t:gl.HALF_FLOAT}:{i:gl.RGBA8,f:gl.RGBA,t:gl.UNSIGNED_BYTE};
function tex2(w,h,mip){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,CF.i,w,h,0,CF.f,CF.t,null);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
function fbo(t,depthRB){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  if(depthRB)gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depthRB);return f}
const RT={};let RS=1,rw=1,rh=1,MSAA=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)||0);
const AUTOX=!!EXT_CBF;
function freeRT(){for(const k in RT){const v=RT[k];if(!v)continue;if(Array.isArray(v))v.forEach(l=>{gl.deleteTexture(l.t);gl.deleteFramebuffer(l.f)});
  else if(v instanceof WebGLTexture)gl.deleteTexture(v);else if(v instanceof WebGLFramebuffer)gl.deleteFramebuffer(v);else if(v instanceof WebGLRenderbuffer)gl.deleteRenderbuffer(v);RT[k]=null}}
function allocRT(){freeRT();rw=Math.max(32,Math.round(W*RS));rh=Math.max(32,Math.round(H*RS));
  RT.scene=tex2(rw,rh);
  if(MSAA>1){RT.msC=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,RT.msC);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,MSAA,CF.i,rw,rh);
    RT.msD=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,RT.msD);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,MSAA,gl.DEPTH_COMPONENT24,rw,rh);
    RT.msF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,RT.msF);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,RT.msC);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,RT.msD);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){MSAA=0;return allocRT()}
    RT.sceneF=fbo(RT.scene)}
  else{RT.dep=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,RT.dep);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,rw,rh);RT.sceneF=fbo(RT.scene,RT.dep)}
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)glFail(t('m.no_rt'));
  RT.skyW=Math.max(8,rw>>2);RT.skyH=Math.max(8,rh>>2);RT.sky=tex2(RT.skyW,RT.skyH);RT.skyF=fbo(RT.sky);
  RT.bl=[];let w=rw,h=rh;for(let i=0;i<6;i++){w=Math.max(2,w>>1);h=Math.max(2,h>>1);const t=tex2(w,h);RT.bl.push({t,f:fbo(t),w,h})}
  if(AUTOX){RT.lum=tex2(64,64,true);RT.lumF=fbo(RT.lum);RT.ad=[0,1].map(()=>{const t=tex2(1,1);return{t,f:fbo(t),w:1,h:1}})}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)}

// ---------------------------------------------------------------- geometry
// a material is [r,g,b,metal,rough,emissive,detail]; detail 1 panels, 2 rock, 3 glass, 4 foliage
const MAT=(r,g,b,m,ro,e,d)=>[r,g,b,m||0,ro===undefined?.6:ro,e||0,d||0];
class Geo{constructor(){this.p=[];this.m=[]}
  tri(a,b,c,k){if(k.length<7)k=MAT(k[0],k[1],k[2]);this.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(let i=0;i<3;i++)this.m.push(k[0],k[1],k[2],k[3],k[4],k[5],k[6])}
  quad(a,b,c,d,k){this.tri(a,b,c,k);this.tri(a,c,d,k)}
  build(crease){crease=crease===undefined?38:crease;const P=this.p,nt=P.length/9,fn=new Float32Array(nt*3),fa=new Float32Array(nt);
    for(let t=0;t<nt;t++){const i=t*9,ux=P[i+3]-P[i],uy=P[i+4]-P[i+1],uz=P[i+5]-P[i+2],vx=P[i+6]-P[i],vy=P[i+7]-P[i+1],vz=P[i+8]-P[i+2];
      let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;fn[t*3]=nx/l;fn[t*3+1]=ny/l;fn[t*3+2]=nz/l;fa[t]=l*.5}
    const nv=nt*3,out=new Float32Array(nv*13),cs=Math.cos(crease*Math.PI/180);let map=null;const key=v=>Math.round(P[v*3]*500)+','+Math.round(P[v*3+1]*500)+','+Math.round(P[v*3+2]*500);
    if(crease>0){map=new Map();for(let v=0;v<nv;v++){const k=key(v);let l=map.get(k);if(!l)map.set(k,l=[]);l.push(v/3|0)}}
    for(let v=0;v<nv;v++){const t=v/3|0,o=v*13;let nx=fn[t*3],ny=fn[t*3+1],nz=fn[t*3+2];
      if(map){let sx=0,sy=0,sz=0;for(const u of map.get(key(v))){const d=fn[u*3]*nx+fn[u*3+1]*ny+fn[u*3+2]*nz;if(d>=cs){sx+=fn[u*3]*fa[u];sy+=fn[u*3+1]*fa[u];sz+=fn[u*3+2]*fa[u]}}
        const l=Math.hypot(sx,sy,sz);if(l>1e-9){nx=sx/l;ny=sy/l;nz=sz/l}}
      out[o]=P[v*3];out[o+1]=P[v*3+1];out[o+2]=P[v*3+2];out[o+3]=nx;out[o+4]=ny;out[o+5]=nz;for(let j=0;j<7;j++)out[o+6+j]=this.m[v*7+j]}
    const buf=abuf(out);const vao=vaoOf(()=>meshAttribs(buf));return{vao,buf,count:nv}}}
function meshAttribs(buf){gl.bindBuffer(gl.ARRAY_BUFFER,buf);const S=52;
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,S,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,S,12);
  gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,S,24);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.FLOAT,false,S,36)}
// instanced copy of a mesh: per instance [x,y,z,scale] and [yaw,variation,yscale,sway]
function instVAO(mesh,data){const ib=abuf(data);const vao=vaoOf(()=>{meshAttribs(mesh.buf);gl.bindBuffer(gl.ARRAY_BUFFER,ib);
  gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,4,gl.FLOAT,false,32,0);gl.vertexAttribDivisor(4,1);
  gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.FLOAT,false,32,16);gl.vertexAttribDivisor(5,1)});return{vao,ib,n:data.length/8,mesh}}
function freeInst(o){if(!o)return;gl.deleteVertexArray(o.vao);gl.deleteBuffer(o.ib)}
const nrm=v=>{const l=Math.hypot(v[0],v[1],v[2]);return[v[0]/l,v[1]/l,v[2]/l]};
// rings of points joined into a skin; mf(i,j) gives the material of the quad from ring i, point j
function skin(g,R,mf,capA,capB){const n=R[0].length;
  for(let i=0;i<R.length-1;i++)for(let j=0;j<n;j++){const j2=(j+1)%n;g.quad(R[i][j],R[i+1][j],R[i+1][j2],R[i][j2],mf(i,j))}
  const cap=(r,flip,k)=>{const c=[0,0,0];r.forEach(p=>{c[0]+=p[0]/n;c[1]+=p[1]/n;c[2]+=p[2]/n});for(let j=0;j<n;j++){const j2=(j+1)%n;flip?g.tri(c,r[j2],r[j],k):g.tri(c,r[j],r[j2],k)}};
  if(capA)cap(R[0],true,capA);if(capB)cap(R[R.length-1],false,capB)}
// superellipse ring in the x-y plane at depth z
function sring(n,cx,cy,z,w,h,e){const r=[];for(let j=0;j<n;j++){const a=j/n*TAU,c=Math.cos(a),s=Math.sin(a);
  r.push([cx+w*Math.sign(c)*Math.pow(Math.abs(c),2/e),cy+h*Math.sign(s)*Math.pow(Math.abs(s),2/e),z])}return r}
// airfoil ring: leading edge (x,y,z0), chord c along +z, thickness t
function foil(n,x,y,z0,c,t,dy){const r=[];for(let j=0;j<n;j++){const a=j/n*TAU,u=(1-Math.cos(a))/2,s=a<Math.PI?1:-1;
  const th=5*t*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u*u*u-.1036*u*u*u*u);r.push([x,y+s*th+(dy||0)*u,z0+u*c])}return r}
function gBox(g,x,y,z,a,b,c,k,kTop){const v=[[x-a,y-b,z-c],[x+a,y-b,z-c],[x+a,y+b,z-c],[x-a,y+b,z-c],[x-a,y-b,z+c],[x+a,y-b,z+c],[x+a,y+b,z+c],[x-a,y+b,z+c]];
  [[0,3,2,1],[5,6,7,4],[4,7,3,0],[1,2,6,5],[3,7,6,2],[4,0,1,5]].forEach((f,i)=>g.quad(v[f[0]],v[f[1]],v[f[2]],v[f[3]],i===4&&kTop?kTop:k))}
function gCyl(g,r,y0,y1,n,k,kt,r1){r1=r1===undefined?r:r1;for(let i=0;i<n;i++){const a0=i/n*TAU,a1=(i+1)/n*TAU,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);
  g.quad([c0*r,y0,s0*r],[c0*r1,y1,s0*r1],[c1*r1,y1,s1*r1],[c1*r,y0,s1*r],k);if(kt){g.tri([0,y1,0],[c1*r1,y1,s1*r1],[c0*r1,y1,s0*r1],kt);g.tri([0,y0,0],[c0*r,y0,s0*r],[c1*r,y0,s1*r],kt)}}}
// cylinder along z
function gTube(g,x,y,z0,z1,r0,r1,n,k,capK){const R=[];for(const[z,r]of[[z0,r0],[z1,r1]])R.push(sring(n,x,y,z,r,r,2));skin(g,R,()=>k,capK,capK)}
function ico(sub){const t=(1+Math.sqrt(5))/2;const V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(nrm);
  let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  for(let s=0;s<sub;s++){const nf=[],cache={};const mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(cache[k]!==undefined)return cache[k];const p=V[a],q=V[b];V.push(nrm([(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2]));return cache[k]=V.length-1};
    for(const[a,b,c]of F){const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);nf.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca])}F=nf}return{V,F}}
// sphere-ish blob: disp(v) scales the radius, colf(faceIndex,v) picks the material; sx,sy,sz squash it
function gIco(g,sub,r,disp,colf,ox,oy,oz,sx,sy,sz){ox=ox||0;oy=oy||0;oz=oz||0;sx=sx||1;sy=sy||sx;sz=sz||sx;const{V,F}=ico(sub);
  const Wp=V.map(v=>{const d=r*(disp?disp(v):1);return[ox+v[0]*d*sx,oy+v[1]*d*sy,oz+v[2]*d*sz]});F.forEach((f,i)=>g.tri(Wp[f[0]],Wp[f[1]],Wp[f[2]],colf(i,V[f[0]])))}
function gTorus(g,R,r,n,m,k){const P=(a,b)=>{const u=a/n*TAU,v=b/m*TAU;return[(R+r*Math.cos(v))*Math.cos(u),(R+r*Math.cos(v))*Math.sin(u),r*Math.sin(v)]};
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)g.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),k)}
function gSpike(g,dir,len,w,k,base){const d=nrm(dir);const a=Math.abs(d[1])<.9?[0,1,0]:[1,0,0];base=base||0;
  let u=[d[1]*a[2]-d[2]*a[1],d[2]*a[0]-d[0]*a[2],d[0]*a[1]-d[1]*a[0]];u=nrm(u);const v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
  const tip=[d[0]*len,d[1]*len,d[2]*len];const n=8;const b=[];for(let i=0;i<n;i++){const an=i*TAU/n,c=Math.cos(an)*w,s=Math.sin(an)*w;b.push([d[0]*base+u[0]*c+v[0]*s,d[1]*base+u[1]*c+v[1]*s,d[2]*base+u[2]*c+v[2]*s])}
  for(let i=0;i<n;i++)g.tri(b[i],b[(i+1)%n],tip,k)}
function gArc(g,R,w,d,a0,a1,n,kf,ks){const P=(a,rr,z)=>[Math.cos(a)*rr,Math.sin(a)*rr,z];
  for(let i=0;i<n;i++){const A=lerp(a0,a1,i/n),B=lerp(a0,a1,(i+1)/n);
    g.quad(P(A,R-w,d),P(A,R+w,d),P(B,R+w,d),P(B,R-w,d),kf);g.quad(P(A,R-w,-d),P(B,R-w,-d),P(B,R+w,-d),P(A,R+w,-d),kf);
    g.quad(P(A,R+w,d),P(A,R+w,-d),P(B,R+w,-d),P(B,R+w,d),ks);g.quad(P(A,R-w,d),P(B,R-w,d),P(B,R-w,-d),P(A,R-w,-d),ks)}
  g.quad(P(a0,R-w,d),P(a0,R-w,-d),P(a0,R+w,-d),P(a0,R+w,d),ks);g.quad(P(a1,R-w,d),P(a1,R+w,d),P(a1,R+w,-d),P(a1,R-w,-d),ks)}
// 3D value noise for meshes
function hash3(x,y,z){let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1274126177)|0;h=Math.imul(h^(h>>>13),1103515245);return((h^(h>>>16))>>>0)/4294967296}
function vn3(x,y,z){const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),a=x-xi,b=y-yi,c=z-zi,u=a*a*(3-2*a),w=b*b*(3-2*b),q=c*c*(3-2*c);
  const l=dz=>lerp(lerp(hash3(xi,yi,zi+dz),hash3(xi+1,yi,zi+dz),u),lerp(hash3(xi,yi+1,zi+dz),hash3(xi+1,yi+1,zi+dz),u),w);return lerp(l(0),l(1),q)}
function fb3(x,y,z,o){let s=0,a=.5,f=1,t=0;for(let i=0;i<(o||4);i++){s+=vn3(x*f,y*f,z*f)*a;t+=a;a*=.5;f*=2.03}return s/t}
