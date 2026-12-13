// ---------------------------------------------------------------- birds: flocks cross the valley in spring and autumn and wheel over the lakes all year; hit one fast and the windscreen and the blades pay for it
const birdMig=()=>{const s=seasonOf();return s==='spring'?1:s==='autumn'?-1:0};
function birdMake(mig){const r=rnd(25,45),n=20+(Math.random()*25|0);
  if(mig){const x=rnd(-MAPR*.8,MAPR*.8),z=mig>0?MAPR*.95:-MAPR*.95,sp=rnd(10,15);return{x,z,vx:rnd(-2,2),vz:-mig*sp,agl:rnd(60,200),r,n,mig:1,t:0}}
  let p=null;for(let i=0;i<40&&!p;i++){const x=rnd(-MAPR*.8,MAPR*.8),z=rnd(-MAPR*.8,MAPR*.8);if(terrH(x,z)<WATER-1)p={x,z}}if(!p)return null;return{x:p.x,z:p.z,cx:p.x,cz:p.z,a:rnd(0,TAU),agl:rnd(25,80),r,n,mig:0,t:0}}
function birdsInit(){const m=birdMig(),F=[];const nm=m?2+(Math.random()*3|0):0;for(let i=0;i<nm;i++){const b=birdMake(m);if(b){b.z=rnd(-MAPR*.9,MAPR*.9);F.push(b)}}
  for(let i=0;i<2;i++){const b=birdMake(0);if(b)F.push(b)}G.flocks=F;G.birdDay=CAR.day}
function updBirds(dt){if(!G||!CAR||state!=='play')return;if(G.birdDay!==CAR.day||!G.flocks)birdsInit();const h=HL,m=birdMig(),E=CAM&&CAM.eye;
  for(const f of G.flocks){if(f.mig){f.x+=f.vx*dt;f.z+=f.vz*dt;if(Math.abs(f.z)>MAPR||Math.abs(f.x)>MAPR){const b=m?birdMake(m):null;if(b)Object.assign(f,b);else f.n=0}}
    else{f.a+=dt*.25;f.x=f.cx+Math.cos(f.a)*90;f.z=f.cz+Math.sin(f.a)*90}
    f.y=Math.max(terrH(f.x,f.z),WATER)+f.agl;f.t=Math.max(0,f.t-dt);if(f.n<=0)continue;
    if(E&&Math.hypot(E[0]-f.x,E[2]-f.z)<700){f.e=(f.e||0)-dt;if(f.e<=0){f.e=.05;const k=Math.ceil(f.n/5);for(let i=0;i<k;i++){const a=rnd(0,TAU),r=rnd(0,f.r);emit(f.x+Math.cos(a)*r,f.y+rnd(-6,6),f.z+Math.sin(a)*r,(f.vx||0)+rnd(-2,2),rnd(-1,1),(f.vz||0)+rnd(-2,2),.12,.7,.7,.12,.12,.14,.9,2,0)}}}
    if(!h||!h.alive||h.kind!=='heli'||h.onGround)continue;const d=Math.hypot(f.x-h.x,f.y-h.y,f.z-h.z),sp=Math.hypot(h.vx,h.vy,h.vz);
    if(!f.warned&&d<400&&d>f.r&&sp>10&&(h.mercs||[]).some(q=>q.st==='ok')){const dot=((f.x-h.x)*h.vx+(f.z-h.z)*h.vz)/(Math.hypot(f.x-h.x,f.z-h.z)*Math.hypot(h.vx,h.vz)+1e-6);if(dot>.8){f.warned=1;radio('pilot','pilot.bird_ahead')}}
    if(d<f.r&&!f.t){f.t=8;if(sp>15){const n=clamp((sp-15)*.6,2,25);hurt(h,n,'bird');if(h.g&&typeof wrAdd==='function')wrAdd(h.g,'rot',n*.4);f.n=Math.max(0,f.n-(2+(Math.random()*4|0)));
        for(let i=0;i<20;i++)emit(h.x+rnd(-2,2),h.y+1,h.z+rnd(-2,2),rnd(-6,6),rnd(-2,6),rnd(-6,6),.8,.4,.6,.85,.85,.82,.8,2,2);CAR.birdHits=(CAR.birdHits||0)+1;radio('pilot','pilot.bird_hit');logE('log.bird_hit')}
      else{f.agl+=30;if(f.vx!=null){f.vx+=rnd(-4,4)}radio('pilot','pilot.bird_scatter')}}}}
function birdHTML(){const m=birdMig();return`<div class="item"><b>${th('bird.title')}</b>`+(CAR.birdHits?` ${chip(th('bird.hits',{count:CAR.birdHits}),'#ffd27a')}`:'')+`<p class="small">${th(m>0?'bird.north':m<0?'bird.south':'bird.local')}</p><p class="small">${th('bird.how')}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+birdHTML()}
