// Round 739: wages in kind. When the cash runs out on payday, the crew will take goods from the base stores instead, if you've told them they can. Food goes first, then timber, ore, fuel, parts and medicine, valued a little below their list price because the crew have to sell them on. Nobody likes being paid in sacks of flour, but it beats being paid nothing. Turn it on or off from the crew page.
const TKD_K=.9,TKD_ORDER=['food','timber','ore','fuel','parts','meds'],TKD_MOOD=-5,TKD_HOME=-2;
function tkdOn(){return!!(CAR&&CAR.tkdOn)}
function tkdSet(on){if(!CAR)return false;CAR.tkdOn=!!on;return CAR.tkdOn}
function tkdWorth(){const S=CAR&&CAR.store||{};return TKD_ORDER.reduce((a,g)=>a+Math.floor(GOODS[g].p*TKD_K)*(S[g]||0),0)}
function tkdPlan(need){if(!CAR||need<=0)return null;const S=CAR.store||{},take={};let v=0;
  for(const g of TKD_ORDER){const u=Math.floor(GOODS[g].p*TKD_K);let n=S[g]||0;while(n>0&&v<need){take[g]=(take[g]||0)+1;v+=u;n--}if(v>=need)break}
  return v>=need?{take,v}:null}
function tkdTake(P){const S=CAR.store=CAR.store||{};for(const[g,n]of Object.entries(P.take)){S[g]-=n;if(S[g]<=0)delete S[g]}CAR.cr+=P.v}
function tkdBack(P){const S=CAR.store=CAR.store||{};for(const[g,n]of Object.entries(P.take))S[g]=(S[g]||0)+n;CAR.cr-=P.v}
function tkdList(P){return Object.entries(P.take).map(([g,n])=>n+' '+goodName(g)).join(', ')}
function tkdMood(){for(const m of CAR.crew){if(!m||m.st==='dead')continue;m.mood=clamp(m.mood+TKD_MOOD+(m.quirk==='homesick'?TKD_HOME:0),0,100)}}
{const pd0=payday;payday=function(){if(!CAR||!tkdOn())return pd0.apply(this,arguments);
  const due=CAR.crew.reduce((a,m)=>a+(m.wage||0),0),P=due>0&&!canPay(due)?tkdPlan(due-Math.max(0,CAR.cr)):null;if(!P)return pd0.apply(this,arguments);
  tkdTake(P);const r0=radio;let short=false,paid=false;radio=function(s,k){if(k==='ops.payday_short')short=true;if(k==='ops.payday')paid=true;return r0.apply(this,arguments)};
  let out;try{out=pd0.apply(this,arguments)}finally{radio=r0}
  if(short&&!paid){tkdBack(P);return out}
  if(paid&&CAR.cr>=P.v){tkdBack(P);return out}
  if(paid){tkdMood();CAR.tkdN=(CAR.tkdN||0)+1;radio('ops','tkd.paid',{goods:tkdList(P),cr:nf(P.v)})}
  return out}}
function tkdHTML(){if(!CAR)return'';const on=tkdOn();let h='<h3>'+th('tkd.title')+'</h3><div class="item"><p class="small">'+th('tkd.line')+'</p>';
  h+='<p>'+th(on?'tkd.on':'tkd.off')+'</p><p class="small">'+th('tkd.worth',{cr:nf(tkdWorth())})+'</p>';
  if(CAR.tkdN)h+='<p class="small">'+th('tkd.count',{n:CAR.tkdN})+'</p>';
  return h+B(th(on?'tkd.stop':'tkd.start'),()=>{tkdSet(!on);renderUI()},{k:'tkdt'})+'</div>'}
{const cr0=TAB.crew;TAB.crew=()=>cr0()+tkdHTML()}
