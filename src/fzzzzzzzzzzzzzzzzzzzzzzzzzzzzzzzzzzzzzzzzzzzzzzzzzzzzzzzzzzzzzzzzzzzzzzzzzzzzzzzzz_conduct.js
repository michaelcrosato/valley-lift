// ---------------------------------------------------------------- how you fight: the valley keeps score of what you do once a fight is won. Spare the ones who run and enemies give up to you more easily. Shoot them and camps break sooner out of fear, but fewer will trust you with their lives
const CD_N=3;
function cdName(){if(!CAR)return'';const s=CAR.rtS||0,m=CAR.rtM||0,g=(CAR.wdG||0)+m;if(s>=CD_N&&s>m)return'ruthless';if(m>=CD_N-1&&s===0&&g>=CD_N)return'merciful';return''}
{const ms=maybeSurrender;maybeSurrender=function(e){ms(e);if(e&&!e.surr&&cdName()==='merciful'&&Math.random()<.5)ms(e)}}
{const rc=rtCheck;rtCheck=function(id){if(cdName()!=='ruthless'||!G||!G.rtN||!G.rtN[id])return rc(id);const n=G.rtN[id];G.rtN[id]=Math.round(n*.75);const r=rc(id);if(G.rtN)G.rtN[id]=n;return r}}
function cdHTML(){if(!CAR)return'';const k=cdName(),rows=[['cd.of',CAR.ofK||0],['cd.rt',CAR.rtK||0],['cd.give',CAR.wdG||0],['cd.mercy',CAR.rtM||0],['cd.shot',CAR.rtS||0]];
  return`<h3>${th('cd.title')}</h3><div class="item"><p class="small dim">${th('cd.note')}</p>${rows.map(([s,v])=>`<div class="stat"><span>${th(s)}</span><b>${nf(v)}</b></div>`).join('')}${k?chip(th('cd.'+k),k==='merciful'?'#b9c7a0':'#d08a6a'):''}${k?`<p class="small dim">${th('cd.'+k+'_d')}</p>`:''}</div>`}
{const pl=TAB.pilot;TAB.pilot=()=>pl()+cdHTML()}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||!G||G.rtT!==1)return;const k=cdName();if(k!==(CAR.cdK||'')){CAR.cdK=k;if(k)radio('ops','ops.cd_'+k)}}}
// prisoners have heard the stories too. Taken by a crew known for mercy, they settle in and listen; taken by a crew known for shooting runners, they're sullen and watch for a way out
const CD_PM=15;
function cdPris(p){if(!p||p.cdSet)return 0;p.cdSet=1;const k=cdName();const d=k==='merciful'?CD_PM:k==='ruthless'?-CD_PM:0;if(d)p.mood=clamp(p.mood+d,0,100);return d}
{const pa=prisAction;prisAction=function(h){const r=pa(h);if(!r||!r.fn)return r;const fn=r.fn;r.fn=()=>{const n=(h.pris||[]).length;fn();if(h.pris&&h.pris.length>n)cdPris(h.pris[h.pris.length-1])};return r}}
