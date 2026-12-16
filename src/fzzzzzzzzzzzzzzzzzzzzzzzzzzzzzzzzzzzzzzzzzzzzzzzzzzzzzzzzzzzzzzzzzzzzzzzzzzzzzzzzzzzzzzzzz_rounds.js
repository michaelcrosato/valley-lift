// ---------------------------------------------------------------- rounds: a team on the ground carries only what it can hump. Every volley comes out of the pouches; when they run dry they can only keep their heads down.
// A gunner's belts go fastest, a marksman's few rounds go far, and a quartermaster along means everyone carries half again as much. Land or hover close, and arms from the store top them back up
const AM_CAP={gunner:14,marksman:20},AM_BASE=30,AM_QM=1.5,AM_LOW=.25,AM_PER=2;
function amCap(e,out){const q=(out||fdOut()).some(o=>o!==e&&o.m&&o.m.role==='qm'&&!o.down)||e.m.role==='qm';return Math.round((AM_CAP[e.m.role]||AM_BASE)*(q?AM_QM:1))}
function amInit(e){if(e.am===undefined){e.amC=amCap(e);e.am=e.amC}return e.am}
function amSpend(e){amInit(e);if(e.am<=0)return 0;e.am--;const k=e.am/e.amC;
  if(e.am===0){CAR.amOut=(CAR.amOut||0)+1;radio('m:'+mercName(e.m),'crew.am_out')}else if(k<=AM_LOW&&!e.amL){e.amL=1;radio('m:'+mercName(e.m),'crew.am_low')}return e.am}
{const um=updMerc;updMerc=function(e,dt){if(!e||!e.m||e.down||e.st==='board')return um(e,dt);amInit(e);if(e.am<=0&&e.m.role!=='medic')e.cd=Math.max(e.cd||0,.5);
  const n0=G.fshots.length;const r=um(e,dt);if(G.fshots.length>n0)amSpend(e);return r}}
function amRefill(out){if(!CAR||!out.length)return 0;const S=CAR.store=CAR.store||{};const low=out.filter(e=>amInit(e)<e.amC);if(!low.length)return 0;
  const need=Math.ceil(low.length/AM_PER),got=Math.min(S.arms||0,need);if(!got){radio('ops','ops.am_none');return 0}S.arms-=got;
  const n=Math.min(low.length,got*AM_PER);for(const e of low.slice(0,n)){e.am=e.amC=amCap(e,out);e.amL=0}CAR.amR=(CAR.amR||0)+n;radio('m:'+mercName(low[0].m),'crew.am_full');return n}
{const fr=fdResupply;fdResupply=function(h,out){const r=fr(h,out);amRefill(out);return r}}
{const hf=hudFo;hudFo=function(){const r=hf();if(!G)return r;const out=fdOut();if(!out.some(e=>e.am!==undefined&&e.amC&&e.am/e.amC<=AM_LOW))return r;const d=t(out.some(e=>e.am===0)?'hud.am_out':'hud.am_low');return r?r+' · '+d:d}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!G||!CAR||state!=='play')return;const h=HL;if(!h||!h.alive||!h.onGround){G.amLand=0;return}if(G.amLand||!landedOK(h))return;
  const near=fdOut().filter(e=>Math.hypot(e.x-h.x,e.z-h.z)<FD_R&&e.am!==undefined&&e.am<e.amC);if(!near.length)return;G.amLand=1;amRefill(near)}}
// a dry soldier scrounges: going through a body turns up a few loose magazines, and someone with an empty rifle will crawl to a body close by even with the shooting still going on
const AM_SCAV=8,AM_SCR=15;
{const tk=ptTake;ptTake=function(e,b){const was=b&&!b.ptk;const r=tk(e,b);if(was&&b.ptk&&e&&e.am!==undefined&&e.amC&&e.am<e.amC){e.am=Math.min(e.amC,e.am+AM_SCAV);if(e.am/e.amC>AM_LOW)e.amL=0;CAR.amScav=(CAR.amScav||0)+1;radio('m:'+mercName(e.m),'crew.am_scav')}return r}}
{const pq=ptQuiet;ptQuiet=function(p){if(p&&p.k==='merc'&&p.am===0){const b=ptBody(p);if(b&&Math.hypot(b.x-p.x,b.z-p.z)<AM_SCR)return true}return pq(p)}}
// no need to land to rearm them: hover low and slow over a team short of rounds and the door crew kicks out a box of magazines. And you can see who's short: a dry soldier shows a red tag, a low one an amber one
const AM_KICK=.5,AM_TAG={low:[1,.7,.2],out:[1,.25,.2]};
function amKick(h,dt){if(!G||!h||!h.alive||h.onGround||h.kind!=='heli'){if(G)G.amK=0;return 0}const ok=(h.agl||99)<FD_KAGL&&Math.hypot(h.vx||0,h.vz||0)<FD_KSP;
  const near=ok?fdOut().filter(e=>Math.hypot(e.x-h.x,e.z-h.z)<FD_R&&e.am!==undefined&&e.amC&&e.am/e.amC<AM_KICK):[];if(!near.length){G.amK=0;return 0}
  G.amK=(G.amK||0)+dt;if(G.amK<FD_KT)return 0;G.amK=0;CAR.amKN=(CAR.amKN||0)+1;return amRefill(near)}
{const ur=updRout;updRout=function(dt){ur(dt);if(G&&CAR&&state==='play')amKick(HL,dt)}}
function amTag(e){if(!e||e.k!=='merc'||e.down||e.am===undefined||!e.amC)return'';return e.am===0?'out':e.am/e.amC<=AM_LOW?'low':''}
{const d2=drawEnt2;drawEnt2=function(e,sh){const r=d2(e,sh);if(sh||e.k!=='merc')return r;const k=amTag(e);if(k)drawMesh(MESH.crate,model(e.x,e.y+2.25,e.z,e.ry,0,0,.12,.12,.12),AM_TAG[k]);return r}}
// a quartermaster keeps the team even: every so often they move magazines from whoever has plenty to whoever's short, and they carry one spare box that can bring the whole team back to half
const AM_SHARE_T=20,AM_GIVE=10,AM_RICH=.6,AM_BOX=.5;
function amShare(out){out=out||fdOut();const q=out.find(e=>e.m&&e.m.role==='qm'&&!e.down);if(!q)return 0;for(const e of out)amInit(e);
  const low=out.filter(e=>!e.down&&e.am/e.amC<=AM_LOW);if(!low.length)return 0;let n=0;
  for(const r of low){const d=out.filter(e=>e!==r&&!e.down&&e.am/e.amC>AM_RICH).sort((a,b)=>b.am/b.amC-a.am/a.amC)[0];if(!d)continue;
    const g=Math.min(AM_GIVE,d.am-Math.ceil(d.amC*AM_RICH)+1,r.amC-r.am);if(g<=0)continue;d.am-=g;r.am+=g;if(r.am/r.amC>AM_LOW)r.amL=0;n++}
  if(!n&&!q.amBox){q.amBox=1;for(const r of low){r.am=Math.max(r.am,Math.ceil(r.amC*AM_BOX));r.amL=0;n++}if(n)radio('m:'+mercName(q.m),'crew.am_box')}
  else if(n)radio('m:'+mercName(q.m),'crew.am_share');if(n)CAR.amSh=(CAR.amSh||0)+n;return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!G||!CAR||state!=='play')return;if((G.amShT=(G.amShT||AM_SHARE_T)-dt)>0)return;G.amShT=AM_SHARE_T;amShare()}}
// fire discipline: a merc who's running low slows down and picks shots; a veteran starts saving at half, a hothead never does and burns through faster
const AM_SLOW=1.6,AM_HOT=.85,AM_VET=.5;
function amDisc(e){amInit(e);const q=e.m&&e.m.quirk,k=e.am/e.amC;if(q==='hothead')return AM_HOT;if(e.am>0&&k<=(q==='veteran'?AM_VET:AM_LOW))return AM_SLOW;return 1}
{const sp=amSpend;amSpend=function(e){const r=sp(e);const f=amDisc(e);if(f!==1&&e.cd>0){e.cd*=f;if(f>1&&!e.amD){e.amD=1;CAR.amDisc=(CAR.amDisc||0)+1}}return r}}
function amHTML(){if(!CAR)return'';const c=(k,n,col)=>n?chip(th(k,{count:n}),col):'';const s=c('am.tab_refill',CAR.amR,'#c9a227')+c('am.tab_scav',CAR.amScav,'#a0a0a0')+c('am.tab_share',CAR.amSh,'#7fb069')+c('am.tab_kick',CAR.amKN,'#6aa3d8')+c('am.tab_disc',CAR.amDisc,'#d08c60');
  return s?'<div class="stat">'+th('am.tab_h')+'</div><div class="stat">'+s+'</div>':''}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+amHTML()}
// calling for rounds: when the team as a whole is down to a quarter, they put a mark on the map where they want the drop; the mark clears once they're topped up
function amNeed(out){out=(out||fdOut()).filter(e=>e.m&&!e.down);if(!out.length)return 0;let a=0,c=0;for(const e of out){amInit(e);a+=e.am;c+=e.amC}return c?a/c:1}
function amCall(out){out=out||fdOut();if(!out.length||!G)return 0;const k=amNeed(out),has=(G.marks||[]).some(m=>m.am);
  if(k>AM_LOW){if(has)G.marks=G.marks.filter(m=>!m.am);return 0}if(has)return 0;
  let x=0,z=0;for(const e of out){x+=e.x;z+=e.z}x/=out.length;z/=out.length;G.marks=(G.marks||[]);G.marks.push({x,z,k:'mark.am_need',am:1});
  CAR.amCall=(CAR.amCall||0)+1;radio('m:'+mercName(out[0].m),'crew.am_call');return 1}
{const ur=updRout;updRout=function(dt){ur(dt);if(!G||!CAR||state!=='play')return;if((G.amCT=(G.amCT||5)-dt)>0)return;G.amCT=5;amCall()}}
// evening out at camp: once a night, around the fire, the team pools what it carries and splits it fairly by what each one can carry
function amPool(out){out=(out||[]).filter(e=>e.m&&!e.down);if(out.length<2)return 0;let a=0,c=0;for(const e of out){amInit(e);a+=e.am;c+=e.amC}if(!c)return 0;
  const k=a/c;let left=a,moved=0;const s=out.slice().sort((p,q)=>q.amC-p.amC);
  for(let i=0;i<s.length;i++){const e=s[i],n=i===s.length-1?Math.min(e.amC,left):Math.min(e.amC,Math.floor(e.amC*k));moved+=Math.abs(n-e.am);e.am=n;left-=n;if(e.am/e.amC>AM_LOW)e.amL=0}
  return moved}
{const cr=cfRest;cfRest=function(out){const r=cr(out);const f=G&&G.cf;if(f&&!f.amP&&out&&out.length>=2){f.amP=1;const mv=amPool(out);if(mv>0){CAR.amPool=(CAR.amPool||0)+1;radio('m:'+mercName(out[0].m),'crew.am_pool')}}return r}}
