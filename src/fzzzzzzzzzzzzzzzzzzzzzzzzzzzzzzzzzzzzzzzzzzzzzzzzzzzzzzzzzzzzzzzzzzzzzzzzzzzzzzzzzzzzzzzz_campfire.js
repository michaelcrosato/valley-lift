// ---------------------------------------------------------------- campfire: a team on the ground at night, holding still where it's quiet, makes camp
// a lit fire warms them and gets them talking, but its light carries: patrols find a lit camp twice as often. Under hold-fire orders they keep a cold camp
const CF_NIGHT=.5,CF_LIGHT=30,CF_MOOD=60,CF_STORY=45,CF_R=25;
function cfOut(){return fdOut().filter(e=>e.st==='hold'&&!e.down)}
function cfCentre(out){return{x:out.reduce((a,e)=>a+e.x,0)/out.length,z:out.reduce((a,e)=>a+e.z,0)/out.length}}
function cfCan(out){if(!G||out.length<2||nightK()<CF_NIGHT)return false;const c=cfCentre(out);if(out.some(e=>Math.hypot(e.x-c.x,e.z-c.z)>CF_R))return false;return ptQuiet(c)}
function cfOut2(){if(G&&G.cf){G.cf=null;G.marks=(G.marks||[]).filter(k=>!k.cf)}if(G)G.cfT=0}
function cfLight(out){const c=cfCentre(out),cold=typeof foMode==='function'&&foMode()==='hold';G.cf={x:c.x,z:c.z,t:0,m:0,cold:cold?1:0};
  if(cold){radio('m:'+mercName(out[0].m),'crew.cf_cold');return G.cf}
  CAR.cfN=(CAR.cfN||0)+1;G.marks=(G.marks||[]).filter(k=>!k.cf);G.marks.push({x:c.x,z:c.z,k:'mark.campfire',cf:1});radio('m:'+mercName(out[0].m),'crew.cf_lit');return G.cf}
function cfStory(out){if(CAR.cfDay===CAR.day||out.length<2)return null;CAR.cfDay=CAR.day;const i=Math.random()*out.length|0;let j=Math.random()*(out.length-1)|0;if(j>=i)j++;
  const a=out[i].m,b=out[j].m;social(a,b,(k,v)=>logE(k,v));CAR.cfS=(CAR.cfS||0)+1;radio('m:'+mercName(a),'crew.cf_story',{a:mercName(a),b:mercName(b)});return[a,b]}
function updCampfire(dt){if(!G||!CAR||state!=='play')return;const out=cfOut();if(!cfCan(out)){cfOut2();return}
  if(!G.cf){G.cfT=(G.cfT||0)+dt;if(G.cfT>=CF_LIGHT)cfLight(out);return}
  const f=G.cf;f.t+=dt;if(f.cold)return;
  if(Math.random()<dt*14){const y=terrH(f.x,f.z)+.3;emit(f.x+rnd(-.3,.3),y,f.z+rnd(-.3,.3),rnd(-.2,.2),rnd(.8,1.6),rnd(-.2,.2),.6,.5,1.1,1,.6,.2,.5,1,0)}
  if(Math.random()<dt*2)addLight(f.x,terrH(f.x,f.z)+1,f.z,14,[1,.6,.3],.6);
  f.m+=dt;if(f.m>=CF_MOOD){f.m=0;for(const e of out)e.m.mood=clamp(e.m.mood+1,0,100)}
  if(f.t>=CF_STORY)cfStory(out);
  if(G.fdPat||!out.some(e=>(e.fdT||0)>=FDP_T))return;if((G.cfP=(G.cfP||FDP_EVERY)-dt)>0)return;G.cfP=FDP_EVERY;
  if(Math.random()<FDP_P&&fdpSpawn(out)){G.fdPat=1;CAR.cfSeen=(CAR.cfSeen||0)+1;radio('m:'+mercName(out[0].m),'crew.cf_seen')}}
{const ur=updRout;updRout=function(dt){ur(dt);updCampfire(dt)}}
{const hf=hudFo;hudFo=function(){const r=hf();if(!G||!G.cf)return r;const d=t(G.cf.cold?'hud.cf_cold':'hud.cf_lit');return r?r+' · '+d:d}}
