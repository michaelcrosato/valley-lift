// ---------------------------------------------------------------- service record: one page in the pilot tab that adds up every kind of job you have flown, so you can see what the valley knows you for. Every 25 jobs, word of your work spreads and you learn from it
const ZR_STEP=25;
function zrList(){const L=[];if(!CAR)return L;for(const k of Object.keys(CAR)){const m=/^([a-z]{2,3})N$/.exec(k);if(!m)continue;const n=CAR[k];if(typeof n!=='number'||n<=0)continue;const id=m[1]+'.title';if(GL.lines[id]===undefined)continue;L.push({p:m[1],id,n})}
  L.sort((a,b)=>b.n-a.n||a.id.localeCompare(b.id));return L}
function zrTotal(){return zrList().reduce((s,x)=>s+x.n,0)}
function zrDay(){if(!CAR)return;const n=zrTotal(),m=CAR.zrMile||0,next=(Math.floor(m/ZR_STEP)+1)*ZR_STEP;if(n<next)return;CAR.zrMile=Math.floor(n/ZR_STEP)*ZR_STEP;const k=zrList().length;addXP(25);
  radio('ops','ops.zr_mile',{n:CAR.zrMile,k});logE('log.zr_mile',{n:CAR.zrMile,k});saveCareer()}
function zrHTML(){const L=zrList();if(!L.length)return'';const n=L.reduce((s,x)=>s+x.n,0),top=L.slice(0,12);
  let s=`<div class="item"><b>${th('zr.title')}</b> ${chip(th('zr.sum',{n,k:L.length}),'#d8d0c0')}<p>`+top.map(x=>`${th(x.id)}: ${nf(x.n)}`).join(' · ')+'</p>';
  if(L.length>top.length)s+=`<p>${th('zr.more',{k:L.length-top.length})}</p>`;return s+'</div>'}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+zrHTML()}
