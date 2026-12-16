// ---------------------------------------------------------------- how you fight: the valley keeps score of what you do once a fight is won. Spare the ones who run and enemies give up to you more easily. Shoot them and camps break sooner out of fear, but fewer will trust you with their lives
const CD_N=3;
function cdName(){if(!CAR)return'';const s=CAR.rtS||0,m=CAR.rtM||0,g=(CAR.wdG||0)+(CAR.aidN||0)+(CAR.ptDel||0)+m;if(s>=CD_N&&s>m)return'ruthless';if(m>=CD_N-1&&s===0&&g>=CD_N)return'merciful';return''}
{const ms=maybeSurrender;maybeSurrender=function(e){ms(e);if(e&&!e.surr&&cdName()==='merciful'&&Math.random()<.5)ms(e)}}
{const rc=rtCheck;rtCheck=function(id){if(cdName()!=='ruthless'||!G||!G.rtN||!G.rtN[id])return rc(id);const n=G.rtN[id];G.rtN[id]=Math.round(n*.75);const r=rc(id);if(G.rtN)G.rtN[id]=n;return r}}
function cdHTML(){if(!CAR)return'';const k=cdName(),rows=[['cd.of',CAR.ofK||0],['cd.rt',CAR.rtK||0],['cd.give',CAR.wdG||0],['cd.mercy',CAR.rtM||0],['cd.aid',CAR.aidN||0],['cd.shot',CAR.rtS||0],['cd.letters',CAR.ptDel||0]];if((CAR.ptLs||[]).length)rows.push(['cd.carry',CAR.ptLs.length]);
  return`<h3>${th('cd.title')}</h3><div class="item"><p class="small dim">${th('cd.note')}</p>${rows.map(([s,v])=>`<div class="stat"><span>${th(s)}</span><b>${nf(v)}</b></div>`).join('')}${k?chip(th('cd.'+k),k==='merciful'?'#b9c7a0':'#d08a6a'):''}${k?`<p class="small dim">${th('cd.'+k+'_d')}</p>`:''}</div>`}
{const pl=TAB.pilot;TAB.pilot=()=>pl()+cdHTML()}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||!G||G.rtT!==1)return;const k=cdName();if(k!==(CAR.cdK||'')){CAR.cdK=k;if(k)radio('ops','ops.cd_'+k)}}}
// prisoners have heard the stories too. Taken by a crew known for mercy, they settle in and listen; taken by a crew known for shooting runners, they're sullen and watch for a way out
const CD_PM=15;
function cdPris(p){if(!p||p.cdSet)return 0;p.cdSet=1;const k=cdName();const d=k==='merciful'?CD_PM:k==='ruthless'?-CD_PM:0;if(d)p.mood=clamp(p.mood+d,0,100);return d}
{const pa=prisAction;prisAction=function(h){const r=pa(h);if(!r||!r.fn)return r;const fn=r.fn;r.fn=()=>{const n=(h.pris||[]).length;fn();if(h.pris&&h.pris.length>n)cdPris(h.pris[h.pris.length-1])};return r}}
// faces from the last fight: people you let walk away turn up again in other camps of the same side. When your crew close in on one of them, they remember who let them live and give up. Shoot runners, and the ones who saw it fight to the end
const CD_KN=30;
{const rs=rtSettle;rtSettle=function(id){const r=rs(id);if(r&&CAR){const s=SITE[id],f=s&&s.own;if(f){CAR.rtSp=CAR.rtSp||{};CAR.rtSp[f]=(CAR.rtSp[f]||0)+((G.rtEsc||{})[id]||0)}}return r}}
{const sh=rtShot;rtShot=function(e){const r=sh(e);if(r&&CAR&&e.fac){CAR.rtGr=CAR.rtGr||{};CAR.rtGr[e.fac]=(CAR.rtGr[e.fac]||0)+1}return r}}
function cdTag(s){if(!G||!CAR||!s||!s.own)return 0;const f=s.own,sp=(CAR.rtSp||{})[f]||0,gr=(CAR.rtGr||{})[f]||0;if(!sp&&!gr)return 0;let n=0;
  for(const e of G.ents)if(e.k==='inf'&&e.site===s.id&&!e.sn&&!e.off&&!e.cdT){e.cdT=1;const r=Math.random();if(r<Math.min(.3,sp*.06)){e.known=1;n++}else if(r<Math.min(.3,sp*.06)+Math.min(.3,gr*.08)){e.grudge=1;n++}}return n}
{const sc=spawnCampDefences;spawnCampDefences=function(s){const r=sc(s);if(G)cdTag(s);return r}}
{const ms=maybeSurrender;maybeSurrender=function(e){if(e&&e.grudge)return;ms(e)}}
function cdKnown(e){if(!G||!e||!e.known||!(e.hp>0)||e.surr)return false;if(!G.ents.some(o=>o.k==='merc'&&!o.down&&o.hp>0&&!o.gone&&Math.hypot(o.x-e.x,o.z-e.z)<CD_KN))return false;
  e.surr={n1:pick(NAMES1),n2:pick(NAMES2),lvl:Math.max(1,(CAR?CAR.pilot.lvl:1)-1+(Math.random()*3|0))};e.hp=0;e.run=false;e.known=0;if(CAR)CAR.cdKn=(CAR.cdKn||0)+1;
  radio('ops','ops.cd_known',{fac:facName(e.fac)});return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!G||state!=='play'||G.rtT!==1)return;for(const e of G.ents)if(e.known)cdKnown(e)}}
