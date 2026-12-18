// Round 705: late payers. Not every client pays on the day. When a ground team wins, a client you are not close to may hold back part of the fee "until the books clear". Most pay up in time on their own. You can chase them, which gets the money faster but sours them a little, or write it off as a favour and earn their goodwill. A debt left a month is gone. The factions tab lists who owes you.
const TPL_CUT=.4,TPL_DAYS=30,TPL_WAIT=3;
function tplChance(f){const r=rep(f);return clamp(.2-r/400,.05,.4)}
function tplOwed(){return CAR&&CAR.tpl?CAR.tpl.reduce((s,D)=>s+D.amt,0):0}
function tplAdd(T,amt){if(!CAR||!T||!(amt>0))return null;CAR.tpl=CAR.tpl||[];if(CAR.tpl.length>=5)CAR.tpl.shift();
  const D={id:(CAR.tplN=(CAR.tplN||0)+1),client:T.client,amt,d:CAR.day||0,job:tTitle(T),ask:-99};CAR.tpl.push(D);radio('ops','tpl.held',{fac:facName(T.client),cr:nf(amt)});return D}
function tplPaid(D,how){CAR.tpl=CAR.tpl.filter(x=>x!==D);money(D.amt);radio('ops',how==='chase'?'tpl.chased':'tpl.paid',{fac:facName(D.client),cr:nf(D.amt)})}
function tplDo(id,how,r){if(!CAR||!CAR.tpl)return false;const D=CAR.tpl.find(x=>x.id===id);if(!D)return false;
  if(how==='forgive'){CAR.tpl=CAR.tpl.filter(x=>x!==D);addRep(D.client,3);deed('honor',1);radio('ops','tpl.forgiven',{fac:facName(D.client)});return'forgive'}
  if((CAR.day||0)-D.ask<TPL_WAIT)return false;D.ask=CAR.day||0;
  if((r===undefined?Math.random():r)<.7){addRep(D.client,-2);tplPaid(D,'chase');return'paid'}
  addRep(D.client,-1);radio('ops','tpl.refused',{fac:facName(D.client)});return'refused'}
function tplDay(r){if(!CAR||!CAR.tpl||!CAR.tpl.length)return 0;let n=0;
  for(const D of CAR.tpl.slice()){if((CAR.day||0)-D.d>=TPL_DAYS){CAR.tpl=CAR.tpl.filter(x=>x!==D);radio('ops','tpl.lost',{fac:facName(D.client),cr:nf(D.amt)});n++;continue}
    if((r===undefined?Math.random():r)<.15){tplPaid(D,'self');n++}}return n}
{const tb0=teamBack;teamBack=function(T){if(!CAR||!T||!T.client||!(T.reward>0)||Math.random()>=tplChance(T.client))return tb0.apply(this,arguments);
  const ms=T.crew.map(crewById).filter(Boolean),h0={};for(const m of ms)h0[m.id]=(m.hist||[]).length;const full=T.reward;T.reward=Math.round(full*(1-TPL_CUT));
  let res;try{res=tb0.apply(this,arguments)}finally{T.reward=full}
  let ok=false;for(const m of ms)for(const e of (m.hist||[]).slice(h0[m.id]))if(e.k==='hist.team_ok')ok=true;
  if(ok)tplAdd(T,Math.round(full*.8)-Math.round(Math.round(full*(1-TPL_CUT))*.8));return res}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tplD===CAR.day)return;if(CAR.tplD!==undefined)tplDay();CAR.tplD=CAR.day}}
function tplHTML(){if(!CAR||!CAR.tpl||!CAR.tpl.length)return'';return'<h3>'+th('tpl.title',{cr:nf(tplOwed())})+'</h3>'+CAR.tpl.map(D=>{const wait=(CAR.day||0)-D.ask<TPL_WAIT;
  return'<div class="item"><p>'+th('tpl.line',{fac:facName(D.client),cr:nf(D.amt),job:D.job,days:Math.max(0,TPL_DAYS-((CAR.day||0)-D.d))})+'</p><div class="row">'+
    B(th(wait?'tpl.chase_wait':'tpl.chase'),()=>{tplDo(D.id,'chase');renderUI()},{k:'tplc'+D.id,off:wait})+B(th('tpl.forgive'),()=>{tplDo(D.id,'forgive');renderUI()},{k:'tplf'+D.id})+'</div></div>'}).join('')}
{const fx0=TAB.factions;TAB.factions=()=>tplHTML()+fx0()}
