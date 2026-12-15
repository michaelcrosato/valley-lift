// ---------------------------------------------------------------- the door gun: a gun on a swing mount in the cabin door, worked by one of your crew riding along. It needs a fit crew member and a free seat, fires on its own at hostile targets beside you, hits less often the faster you fly, and only rearms on the base pads
const VD_RANGE=320;
function vdGun(h){h=h||HL;return h&&(h.kind==='heli'||(h.kind==='car'&&VEH[h.v]&&VEH[h.v].slots.includes('door')))&&h.S&&h.S.door?h.S.door:null}
function vdMan(h){if(!CAR)return null;h=h||HL;if(!h||freeSeats(h)<1)return null;const J=CAR.jt;const ok=CAR.crew.filter(m=>m.st==='ok'&&!m.away&&!(J&&J.m===m.id));return ok.find(m=>m.role==='gunner')||ok[0]||null}
function vdHit(h,D,m){const sp=Math.hypot(h.vx||0,h.vy||0,h.vz||0);return clamp(.6-sp/160+pstat('eye')+(m&&m.role==='gunner'?.15:0)-(D.spread||.02)*4,.08,.85)}
function vdTarget(h){let best=null,bd=VD_RANGE;for(const t of G.ents){if(!isTgt(t)||!entHostile(t))continue;const d=Math.hypot(t.x-h.x,t.y-h.y,t.z-h.z);if(d<bd){bd=d;best=t}}return best}
function updDoorGun(dt){if(!G||state!=="play")return;const h=HL;const D=vdGun(h);if(!D||!h.alive)return;const g=h.g;if(!g)return;if(g.ammo.door===undefined)g.ammo.door=D.ammo;
  if(landedOK(h)&&dist2(SITE.base,h)<200){G.vdAcc=(G.vdAcc||0)+dt*D.ammo/5;const k=G.vdAcc|0;G.vdAcc-=k;if(g.ammo.door<D.ammo){g.ammo.door=Math.min(D.ammo,g.ammo.door+k);G.vdDry=0}return}
  if(h.kind==='heli'&&h.onGround)return;G.vdCd=(G.vdCd||0)-dt;if(G.vdCd>0)return;const m=vdMan(h);if(!m){G.vdCd=1;return}const t=vdTarget(h);if(!t){G.vdCd=.3;return}
  if(g.ammo.door<=0){if(!G.vdDry){G.vdDry=1;radio('ops','ops.vd_dry',{name:mercName(m)})}G.vdCd=2;return}
  G.vdCd=1/Math.max(.5,D.rof||4);g.ammo.door--;CAR.vdN=(CAR.vdN||0)+1;
  const ax=h.ax||[1,0,0],sd=((t.x-h.x)*ax[0]+(t.z-h.z)*ax[2])>0?1:-1,ox=h.x+ax[0]*1.4*sd,oz=h.z+ax[2]*1.4*sd,oy=h.y+.4;
  for(let i=1;i<=6;i++){const q=i/6;emit(ox+(t.x-ox)*q,oy+(t.y+1-oy)*q,oz+(t.z-oz)*q,0,0,0,.07,.5,.35,1,.8,.35,0,2,0)}
  for(let r=h.S.fx&&h.S.fx.twin?2:1;r>0;r--)if(Math.random()<vdHit(h,D,m)){const was=t.hp;hitEnt(t,(D.dmg||12)*(m.role==='gunner'?1.2:1),true);if(was>0&&t.hp<=0)CAR.vdK=(CAR.vdK||0)+1}}
{const vs=vstats;vstats=function(g){const S=vs(g);const it=CAR&&g&&g.eq&&g.eq.door?CAR.items[g.eq.door]:null;if(it&&IB[it.b]&&IB[it.b].slot==='door'&&VEH[g.v].slots.includes('door'))S.door=Object.assign({b:it.b},itemStats(it));return S}}
function vdHTML(){const h=HL;if(!h||(h.kind!=='heli'&&h.kind!=='car')||!VEH[h.v].slots.includes('door'))return'';const D=vdGun(h);let s=`<div class="item"><b>${th('vd.title')}</b>`;
  if(!D)return s+`<p>${th('vd.none')}</p></div>`;const m=vdMan(h),a=h.g&&h.g.ammo.door!==undefined?h.g.ammo.door:D.ammo;
  if(!m)return s+`<p>${th('vd.nocrew',{ammo:nf(a),max:nf(D.ammo)})}</p></div>`;
  return s+`<p>${th('vd.on',{name:mercName(m),ammo:nf(a),max:nf(D.ammo)})}</p>${chip(th('vd.tally',{n:nf(CAR.vdK||0)}),'#e8dcc0')}</div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+vdHTML()}
