// ---------------------------------------------------------------- smoke rockets: a cheap pod load that bursts into a thick white cloud where it lands. Nobody can see through the cloud, so a gun or missile site behind it loses you, and so does everyone else. It drifts with the wind and thins out after about twenty seconds
const SMK_R=34,SMK_T=22;
function smokeCloud(x,y,z,k){k=k||1;if(!G)return;G.clouds=G.clouds||[];if(G.clouds.length>=8)G.clouds.shift();G.clouds.push({x,y,z,t:SMK_T*k,r:SMK_R*.4,R:SMK_R*(k>1?1.5:1)});CAR&&(CAR.smkN=(CAR.smkN||0)+1)}
function updSmokeClouds(dt){if(!G||!G.clouds||!G.clouds.length)return;const w=typeof windV==='function'?windV():null;
  for(const c of G.clouds){c.t-=dt;c.r=Math.min(c.R||SMK_R,c.r+dt*20);if(w){c.x+=w[0]*dt*.4;c.z+=(w[2]!==undefined?w[2]:w[1])*dt*.4}
    if(Math.random()<dt*14){const a=rnd(0,TAU),q=rnd(0,c.r*.8);emit(c.x+Math.cos(a)*q,c.y+rnd(1,c.r*.5),c.z+Math.sin(a)*q,rnd(-1,1),rnd(.2,1),rnd(-1,1),rnd(3,5),6,14,.86,.86,.84,.3,2,-.05)}}
  G.clouds=G.clouds.filter(c=>c.t>0)}
const smokeBlocks=(ax,ay,az,bx,by,bz)=>!!(G&&G.clouds&&G.clouds.some(c=>c.t>2&&segSphere(ax,ay,az,bx,by,bz,c.x,c.y+c.r*.35,c.z,c.r)));
{const l0=los;los=function(ax,ay,az,bx,by,bz){if(smokeBlocks(ax,ay,az,bx,by,bz))return false;return l0(ax,ay,az,bx,by,bz)}}
