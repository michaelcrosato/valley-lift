// a fake WebGL2 that records buffers, vertex arrays, programs and uniforms, and keeps the draws of one frame when asked
let CAPTURE=false;const DRAWS=[];
const S_={buf:{ARRAY_BUFFER:null,ELEMENT_ARRAY_BUFFER:null},vao:null,prog:null,fb:null};
const defVAO={attr:{},el:null};
let bufId=1;
const unifNames=src=>{const out=[];for(const m of src.matchAll(/uniform\s+\w+\s+([^;]+);/g))for(const n of m[1].split(','))out.push(n.trim().replace(/\[.*$/,''));return out};
const GLimpl={
  getParameter:p=>p===consts.MAX_SAMPLES?4:4096,getShaderParameter:()=>true,getShaderInfoLog:()=>'',getProgramInfoLog:()=>'',
  getProgramParameter:(p,q)=>q===consts.ACTIVE_UNIFORMS?p.unifs.length:true,getActiveUniform:(p,i)=>({name:p.unifs[i]}),
  getUniformLocation:(p,n)=>({name:n.replace(/\[0\]$/,''),p}),getAttribLocation:()=>0,getUniformBlockIndex:()=>0,isContextLost:()=>false,
  checkFramebufferStatus:()=>GL.FRAMEBUFFER_COMPLETE,getExtension:()=>GL,getSupportedExtensions:()=>[],getContextAttributes:()=>({}),
  createTexture:()=>new WebGLTexture(),createFramebuffer:()=>new WebGLFramebuffer(),createRenderbuffer:()=>new WebGLRenderbuffer(),
  createShader:t=>({t,src:''}),shaderSource:(s,src)=>{s.src=src},createProgram:()=>({sh:[],unifs:[],U:{}}),attachShader:(p,s)=>p.sh.push(s),
  linkProgram:p=>{p.unifs=[...new Set(p.sh.flatMap(s=>unifNames(s.src)))];p.vs=p.sh[0].src;p.fs=p.sh[1].src},useProgram:p=>{S_.prog=p},
  createBuffer:()=>({id:bufId++,data:null}),bindBuffer:(t,b)=>{const k=t===GL.ELEMENT_ARRAY_BUFFER?'ELEMENT_ARRAY_BUFFER':'ARRAY_BUFFER';S_.buf[k]=b;if(k==='ELEMENT_ARRAY_BUFFER')(S_.vao||defVAO).el=b},
  bufferData:(t,d,u)=>{const b=t===GL.ELEMENT_ARRAY_BUFFER?S_.buf.ELEMENT_ARRAY_BUFFER:S_.buf.ARRAY_BUFFER;if(!b)return;if(typeof d==='number')b.data=new ArrayBuffer(d);else b.data=d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength);b.el=t===GL.ELEMENT_ARRAY_BUFFER},
  bufferSubData:(t,off,d)=>{const b=t===GL.ELEMENT_ARRAY_BUFFER?S_.buf.ELEMENT_ARRAY_BUFFER:S_.buf.ARRAY_BUFFER;if(!b||!b.data)return;new Uint8Array(b.data).set(new Uint8Array(d.buffer,d.byteOffset,d.byteLength),off)},
  createVertexArray:()=>({attr:{},el:null}),bindVertexArray:v=>{S_.vao=v},
  vertexAttribPointer:(i,size,type,norm,stride,off)=>{const v=S_.vao||defVAO;v.attr[i]=Object.assign(v.attr[i]||{},{buf:S_.buf.ARRAY_BUFFER,size,stride,off,div:(v.attr[i]&&v.attr[i].div)||0})},
  vertexAttribDivisor:(i,d)=>{const v=S_.vao||defVAO;v.attr[i]=Object.assign(v.attr[i]||{},{div:d})},
  bindFramebuffer:(t,f)=>{S_.fb=f},
  uniformMatrix4fv:(l,tr,d)=>{if(l)l.p.U[l.name]=Float32Array.from(d)},
  drawArrays:(m,first,count)=>{if(CAPTURE)DRAWS.push({kind:'arr',prog:S_.prog,U:snapU(S_.prog),vao:S_.vao,first,count,inst:1})},
  drawElements:(m,count,type,off)=>{if(CAPTURE)DRAWS.push({kind:'el',prog:S_.prog,U:snapU(S_.prog),vao:S_.vao,count,off,inst:1})},
  drawArraysInstanced:(m,first,count,n)=>{if(CAPTURE)DRAWS.push({kind:'arr',prog:S_.prog,U:snapU(S_.prog),vao:S_.vao,first,count,inst:n})},
  drawElementsInstanced:(m,count,type,off,n)=>{if(CAPTURE)DRAWS.push({kind:'el',prog:S_.prog,U:snapU(S_.prog),vao:S_.vao,count,off,inst:n})}
};
for(const n of['uniform1f','uniform1i','uniform2f','uniform3f','uniform4f'])GLimpl[n]=(l,...a)=>{if(l)l.p.U[l.name]=a};
for(const n of['uniform1fv','uniform2fv','uniform3fv','uniform4fv','uniform1iv'])GLimpl[n]=(l,d)=>{if(l)l.p.U[l.name]=Array.from(d)};
const snapU=p=>p?Object.assign({},p.U):{};
const GL=new Proxy({},{get(t,k){if(typeof k!=='string')return undefined;if(/^[A-Z0-9_]+$/.test(k))return consts[k]||(consts[k]=cn++);
  if(k==='drawingBufferWidth')return W0;if(k==='drawingBufferHeight')return H0;if(k==='canvas')return els.gl;
  glCalls[k]=(glCalls[k]||0)+1;return GLimpl[k]||function(){return {}}},set(){return true}});
