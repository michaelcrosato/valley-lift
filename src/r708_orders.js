// Round 708: delivery orders. Towns post orders on the market board: so many crates of food, fuel, timber or medicine, delivered within a few days, with a bonus on top of the usual price. Take one on and sell those goods at that town to fill it. Fill it in time and you earn the bonus and the owner's thanks. Miss the date and the owner remembers. Two open orders at most, two in hand at most.
const TDO_OPEN=2,TDO_TAKE=2,TDO_LIVE=3,TDO_CH=.4;
function tdoGoods(){return Object.keys(GOODS).filter(g=>!GOODS[g].ill)}
function tdoOf(){if(!CAR)return null;return CAR.tdo||(CAR.tdo={open:[],taken:[]})}
function tdoMake(r,sid,g){const O=tdoOf();if(!O||O.open.length>=TDO_OPEN)return null;if((r===undefined?Math.random():r)>=TDO_CH)return null;
  const T=towns().filter(s=>s.own&&s.own!=='you'&&FAC[s.own]);const s=sid?SITE[sid]:pick(T);if(!s||!T.includes(s))return null;g=g||pick(tdoGoods());if(!GOODS[g]||GOODS[g].ill)return null;
  const n=4+Math.floor(Math.random()*7),days=5+Math.floor(Math.random()*4),per=Math.round(GOODS[g].p*.5/5)*5;
  const D={id:(CAR.tdoN=(CAR.tdoN||0)+1),s:s.id,g,n,bonus:per*n,days,made:CAR.day||0};O.open.push(D);return D}
function tdoTake(id){const O=tdoOf();if(!O||O.taken.length>=TDO_TAKE)return false;const D=O.open.find(x=>x.id===id);if(!D)return false;
  O.open=O.open.filter(x=>x!==D);D.got=0;D.due=(CAR.day||0)+D.days;O.taken.push(D);radio('ops','tdo.took',{count:D.n,good:goodName(D.g),place:siteName(D.s)});return D}
function tdoFill(sid,g,n){const O=tdoOf();if(!O||!(n>0))return 0;let done=0;for(const D of O.taken.slice()){if(n<=0)break;if(D.s!==sid||D.g!==g)continue;const u=Math.min(n,D.n-D.got);D.got+=u;n-=u;
    if(D.got>=D.n){O.taken=O.taken.filter(x=>x!==D);money(D.bonus);const f=SITE[D.s]&&SITE[D.s].own;if(f&&FAC[f])addRep(f,3);radio('ops','tdo.done',{place:siteName(D.s),cr:nf(D.bonus)});done++}}return done}
function tdoDay(r){const O=tdoOf();if(!O)return 0;const d=CAR.day||0;let n=0;
  for(const D of O.taken.slice())if(d>D.due){O.taken=O.taken.filter(x=>x!==D);const f=SITE[D.s]&&SITE[D.s].own;if(f&&FAC[f])addRep(f,-2);radio('ops','tdo.late',{place:siteName(D.s)});n++}
  O.open=O.open.filter(D=>d-D.made<TDO_LIVE);if(tdoMake(r))n++;return n}
{const sg0=sellGood;sellGood=function(s,g,n){const sold=Math.min(n,holdOf()[g]||0);const got=sg0.apply(this,arguments);if(s&&sold>0&&got>0)tdoFill(s.id,g,sold);return got}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tdoD===CAR.day)return;if(CAR.tdoD!==undefined)tdoDay();CAR.tdoD=CAR.day}}
function tdoHTML(){const O=tdoOf();if(!O||(!O.open.length&&!O.taken.length))return'';const d=CAR.day||0;let h='<h3>'+th('tdo.title')+'</h3>';
  for(const D of O.taken)h+='<div class="item"><p>'+th('tdo.mine',{count:D.n,got:D.got,good:goodName(D.g),place:siteName(D.s),days:Math.max(0,D.due-d)})+'</p></div>';
  for(const D of O.open)h+='<div class="item"><p>'+th('tdo.offer',{count:D.n,good:goodName(D.g),place:siteName(D.s),days:D.days,cr:nf(D.bonus)})+'</p><div class="row">'+
    B(th('tdo.take'),()=>{tdoTake(D.id);renderUI()},{k:'tdo'+D.id,off:O.taken.length>=TDO_TAKE})+'</div></div>';return h}
{const mk0=TAB.market;TAB.market=()=>mk0()+tdoHTML()}
