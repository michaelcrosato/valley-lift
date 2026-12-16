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
function updCampfire(dt){if(!G||!CAR||state!=='play')return;const out=cfOut();if(!cfCan(out)){if(G.cf&&G.cf.t>=CF_DAWN_T&&nightK()<CF_NIGHT)cfDawn(out);cfOut2();return}
  if(!G.cf){G.cfT=(G.cfT||0)+dt;if(G.cfT>=CF_LIGHT)cfLight(out);return}
  const f=G.cf;f.t+=dt;f.r=(f.r||0)+dt;if(f.r>=CF_MOOD){f.r=0;cfRest(out)}if(f.cold)return;
  if(Math.random()<dt*14){const y=terrH(f.x,f.z)+.3;emit(f.x+rnd(-.3,.3),y,f.z+rnd(-.3,.3),rnd(-.2,.2),rnd(.8,1.6),rnd(-.2,.2),.6,.5,1.1,1,.6,.2,.5,1,0)}
  if(Math.random()<dt*2)addLight(f.x,terrH(f.x,f.z)+1,f.z,14,[1,.6,.3],.6);
  f.m+=dt;if(f.m>=CF_MOOD){f.m=0;for(const e of out)e.m.mood=clamp(e.m.mood+1,0,100)}
  if(f.t>=CF_STORY)cfStory(out);if(f.t>=CF_VISIT&&!f.vr){f.vr=1;cfVisit(out)}
  if(G.fdPat||f.site==='hollow'||!out.some(e=>(e.fdT||0)>=FDP_T))return;if((G.cfP=(G.cfP||FDP_EVERY)-dt)>0)return;G.cfP=FDP_EVERY;
  if(Math.random()<FDP_P&&fdpSpawn(out)){G.fdPat=1;CAR.cfSeen=(CAR.cfSeen||0)+1;radio('m:'+mercName(out[0].m),'crew.cf_seen')}}
{const ur=updRout;updRout=function(dt){ur(dt);updCampfire(dt)}}
{const hf=hudFo;hudFo=function(){const r=hf();if(!G||!G.cf)return r;const d=t(G.cf.cold?'hud.cf_cold':'hud.cf_lit');return r?r+' · '+d:d}}
// a camp rests: every minute the team sheds fatigue, more by a fire. With three or more, one keeps watch instead, and a watch spots a patrol before it can open fire
const CF_REST=3,CF_REST_COLD=2,CF_WATCH_N=3,CF_WARN=6;
function cfSentry(out){if(out.length<CF_WATCH_N)return null;const sc=e=>(e.m.role==='marksman'?100:0)+(e.m.quirk==='loner'?50:0)-(e.m.fat||0);return out.reduce((b,e)=>!b||sc(e)>sc(b)?e:b,null)}
function cfRest(out){const f=G.cf;if(!f)return 0;const w=cfSentry(out);f.w=w?w.m.id:null;let n=0;
  for(const e of out){if(w&&e===w){e.m.fat=clamp((e.m.fat||0)+1,0,100);continue}e.m.fat=clamp((e.m.fat||0)-(f.cold?CF_REST_COLD:CF_REST),0,100);n++}return n}
function cfWatch(){const f=G&&G.cf;if(!f||!f.w)return 0;const out=cfOut(),w=out.find(e=>e.m.id===f.w);if(!w)return 0;let n=0;
  for(const e of G.ents)if(e.grp==='fdp'&&e.k==='inf'&&e.hp>0){e.cd=Math.max(e.cd||0,CF_WARN);n++}
  if(n){CAR.cfW=(CAR.cfW||0)+1;radio('m:'+mercName(w.m),'crew.cf_watch')}return n}
{const fs=fdpSpawn;fdpSpawn=function(out){const k=fs(out);if(k&&G&&G.cf)cfWatch();return k}}
{const hf=hudFo;hudFo=function(){const r=hf();const f=G&&G.cf;if(!f||!f.w)return r;const w=cfOut().find(e=>e.m.id===f.w);if(!w)return r;const d=t('hud.cf_watch',{name:mercName(w.m)});return r?r+' · '+d:d}}
// someone walks in out of the dark, once a night at most: a hunter shares a meal, or a deserter trades what they know for a seat by the fire
const CF_VISIT=120,CF_VISIT_P=.25;
function cfVisit(out,roll,kind){if(!G||!G.cf||G.cf.cold||CAR.cfVD===CAR.day)return null;if((roll===undefined?Math.random():roll)>=CF_VISIT_P)return null;CAR.cfVD=CAR.day;
  const c=cfCentre(out);let k=kind||(Math.random()<.5?'hunter':'deserter'),s=null;
  if(k==='deserter'){let bd=1e9;for(const x of camps()){if(!x.own||x.own==='you'||x.own==='relief'||!hostileTo(x.own))continue;const d=Math.hypot(x.x-c.x,x.z-c.z);if(d<bd){bd=d;s=x}}if(!s)k='hunter'}
  const w=out[0];CAR.cfV=(CAR.cfV||0)+1;
  if(k==='hunter'){for(const e of out){e.fdT=0;e.m.fdH=0;e.m.mood=clamp(e.m.mood+2,0,100)}radio('m:'+mercName(w.m),'crew.cf_hunter');return'hunter'}
  G.marks=(G.marks||[]).filter(m=>m.intel!==s.id);G.marks.push({x:s.x,z:s.z,k:'mark.cf_intel',intel:s.id});addXP(10);radio('m:'+mercName(w.m),'crew.cf_deserter',{place:siteName(s.id),fac:facName(s.own)});return'deserter'}
// a camp that lasts until first light: everyone who slept out counts the night, wakes a little brighter, and whoever keeps sleeping out earns a name for it
const CF_DAWN_T=180,CF_NK=3;
function cfDawn(out){if(!out.length)return 0;for(const e of out){e.m.cfN=(e.m.cfN||0)+1;e.m.mood=clamp(e.m.mood+2,0,100);nkCheck(e.m)}CAR.cfD=(CAR.cfD||0)+1;radio('m:'+mercName(out[0].m),'crew.cf_dawn');return out.length}
NK_RULES.push(['ember',m=>(m.cfN||0)>=CF_NK]);
{const cr=cfRest;cfRest=function(out){const n=cr(out);const f=G&&G.cf;if(f&&!f.cold&&out.some(e=>e.m.nk==='ember'))for(const e of out)if(e.m.id!==f.w)e.m.fat=clamp((e.m.fat||0)-1,0,100);return n}}
function cfHTML(){if(!CAR||!CAR.cfN&&!CAR.cfD)return'';const c=(k,n,col)=>n?chip(th(k,{count:n}),col):'';
  return `<div class="item"><b>${th('cf.title')}</b> ${c('cf.fires',CAR.cfN,'#ffd8a8')}${c('cf.dawns',CAR.cfD,'#fff3c4')}${c('cf.stories',CAR.cfS,'#d0e8ff')}${c('cf.visits',CAR.cfV,'#d8f0d0')}${c('cf.watches',CAR.cfW,'#e0d8ff')}${c('cf.seen',CAR.cfSeen,'#ffcdd2')}<p class="small">${th('cf.how')}</p></div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+cfHTML()}
// weather reaches a camp too: rain won't let a fire take, a storm puts one out, and on a freezing night a cold camp gets no real rest and low spirits, while a fire counts for more
const CF_FREEZE=2;
function cfFreezing(f){return!!f&&tempAt(terrH(f.x,f.z))<CF_FREEZE}
function cfDouse(f){if(!f||f.cold||!wevOn('storm'))return false;f.cold=1;f.wet=1;G.marks=(G.marks||[]).filter(k=>!k.cf);const o=cfOut();if(o.length)radio('m:'+mercName(o[0].m),'crew.cf_wet');return true}
{const cl=cfLight;cfLight=function(out){const f=cl(out);if(f&&!f.cold&&wevOn('storm'))cfDouse(f);return f}}
{const cr=cfRest;cfRest=function(out){const n=cr(out);const f=G&&G.cf;if(!f)return n;cfDouse(f);if(!cfFreezing(f))return n;
  for(const e of out){if(e.m.id===f.w)continue;if(f.cold){e.m.fat=clamp((e.m.fat||0)+CF_REST_COLD,0,100);e.m.mood=clamp(e.m.mood-1,0,100)}else e.m.mood=clamp(e.m.mood+1,0,100)}
  if(f.cold&&!f.said){f.said=1;radio('m:'+mercName(out[0].m),'crew.cf_freeze')}return n}}
{const hf=hudFo;hudFo=function(){const r=hf();const f=G&&G.cf;if(!f||!f.cold||!cfFreezing(f))return r;const d=t('hud.cf_freeze');return r?r+' · '+d:d}}
// the pilot can set down and sit with them: a landed pilot at a camp rests too, and the first time each camp they're glad of the company and a little more loyal for it
const CF_PR=40,CF_PREST=3,CF_PREST_COLD=1,CF_PLOY=2;
function cfPilot(h){const f=G&&G.cf;return!!(f&&h&&h.alive&&landedOK(h)&&Math.hypot(h.x-f.x,h.z-f.z)<CF_PR)}
{const cr=cfRest;cfRest=function(out){const n=cr(out);const f=G&&G.cf;if(!f||!cfPilot(HL))return n;fatAdd(-(f.cold?CF_PREST_COLD:CF_PREST));
  if(!f.pl&&out.length){f.pl=1;CAR.cfPl=(CAR.cfPl||0)+1;for(const e of out){e.m.mood=clamp(e.m.mood+2,0,100);e.m.loy=clamp((e.m.loy===undefined?40:e.m.loy)+CF_PLOY,0,100)}radio('m:'+mercName(out[0].m),'crew.cf_pilot')}return n}}
// where they camp matters: a ridge lets even a pair see trouble coming, a hollow hides the fire's light but holds the cold, and running water by the camp lifts everyone a little
const CF_SITE_D=150,CF_SITE_H=15,CF_RIVER=40,CF_HOLLOW_T=4;
function cfSite(c){if(typeof riverX==='function'){const rx=riverX(c.z);if(rx!==null&&rx!==undefined&&Math.abs(rx-c.x)<CF_RIVER)return'river'}
  const h0=terrH(c.x,c.z);let a=0;for(let i=0;i<4;i++){const q=i*Math.PI/2;a+=terrH(c.x+Math.cos(q)*CF_SITE_D,c.z+Math.sin(q)*CF_SITE_D)}a/=4;
  return h0-a>CF_SITE_H?'ridge':a-h0>CF_SITE_H?'hollow':''}
{const cl=cfLight;cfLight=function(out){const f=cl(out);if(f){f.site=cfSite(f);if(f.site)CAR.cfSites=Object.assign(CAR.cfSites||{},{[f.site]:((CAR.cfSites||{})[f.site]||0)+1})}return f}}
{const fz=cfFreezing;cfFreezing=function(f){return fz(f)||!!f&&f.site==='hollow'&&tempAt(terrH(f.x,f.z))<CF_FREEZE+CF_HOLLOW_T}}
{const cw=cfWatch;cfWatch=function(){const f=G&&G.cf;if(!f||f.w||f.site!=='ridge')return cw();const o=cfOut();if(!o.length)return 0;f.w=o[0].m.id;const n=cw();f.w=null;return n}}
{const cr=cfRest;cfRest=function(out){const n=cr(out);const f=G&&G.cf;if(f&&f.site==='river')for(const e of out)e.m.mood=clamp(e.m.mood+1,0,100);return n}}
{const hf=hudFo;hudFo=function(){const r=hf();const f=G&&G.cf;if(!f||!f.site)return r;const d=t('hud.cf_'+f.site);return r?r+' · '+d:d}}
