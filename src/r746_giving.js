// Round 746: giving. A town that has fallen on hard times will gladly take what you can spare. Hand over up to five crates of something it can use from your hold, and the town gets back on its feet a little faster. The faction that runs it takes note, and so do the crewmates who care about that sort of thing. Give enough over time and the town counts you as a friend, which shows at its market.
const TDN_PROS=40,TDN_N=5,TDN_GAP=4,TDN_FRIEND=1000,TDN_K=.97;
function tdnPoor(sid){const s=SITE[sid];return!!(s&&s.type==='town'&&s.own&&FAC[s.own]&&tprOf(sid)<TDN_PROS)}
function tdnLeft(sid){const L=CAR&&CAR.tdn&&CAR.tdn[sid];return L!==undefined&&(CAR.day||0)-L<TDN_GAP?TDN_GAP-((CAR.day||0)-L):0}
function tdnGoods(sid){if(!CAR||!tdnPoor(sid))return[];const s=SITE[sid],H=holdOf();return GOOD_ORDER.filter(g=>!GOODS[g].ill&&(H[g]||0)>0&&needOf(s.own,g)>=1)}
function tdnGiven(sid){return CAR&&CAR.tdnT&&CAR.tdnT[sid]||0}
function tdnFriend(sid){return!!(CAR&&CAR.tdnF&&CAR.tdnF[sid])}
function tdnGive(sid,g){if(!CAR||tdnLeft(sid)||tdnGoods(sid).indexOf(g)<0)return null;const s=SITE[sid],n=Math.min(TDN_N,holdOf()[g]||0);if(n<1)return null;
  const v=n*GOODS[g].p,p=clamp(Math.round(v/150),1,4),r=clamp(Math.round(v/300),1,3);
  addHold(g,-n);CAR.tdn=CAR.tdn||{};CAR.tdn[sid]=CAR.day||0;CAR.tdnT=CAR.tdnT||{};CAR.tdnT[sid]=(CAR.tdnT[sid]||0)+v;
  tprAdd(sid,p);addRep(s.own,r);let moved=0;for(const m of CAR.crew||[])if(m.quirk==='pious'){m.mood=clamp(m.mood+3,0,100);moved++}
  radio('ops','tdn.gave',{n,good:goodName(g),place:siteName(sid)});
  let friend=false;if(!tdnFriend(sid)&&CAR.tdnT[sid]>=TDN_FRIEND){CAR.tdnF=CAR.tdnF||{};CAR.tdnF[sid]=1;friend=true;radio('ops','tdn.friend',{place:siteName(sid)})}
  return{n,v,p,r,moved,friend}}
{const sk0=standK;standK=function(s){const k=sk0.apply(this,arguments);return s&&s.id&&CAR&&tdnFriend(s.id)?k*TDN_K:k}}
function tdnHTML(sid){if(!CAR||!sid||!SITE[sid]||SITE[sid].type!=='town')return'';const fr=tdnFriend(sid),poor=tdnPoor(sid);if(!fr&&!poor)return'';
  let h='<h3>'+th('tdn.title')+'</h3><div class="item">';if(fr)h+='<p class="small">'+th('tdn.friend_line')+'</p>';
  if(!poor)return h+'</div>';h+='<p class="small">'+th('tdn.line')+'</p>';const v=tdnGiven(sid);if(v)h+='<p class="small">'+th('tdn.total',{cr:nf(v)})+'</p>';
  const left=tdnLeft(sid);if(left)return h+'<p class="small">'+th('tdn.wait',{days:left})+'</p></div>';
  const gs=tdnGoods(sid);if(!gs.length)return h+'<p class="small">'+th('tdn.none')+'</p></div>';
  for(const g of gs)h+=B(th('tdn.give',{n:Math.min(TDN_N,holdOf()[g]||0),good:goodName(g)}),()=>{tdnGive(sid,g);renderUI()},{k:'tdn_'+g});
  return h+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tdnHTML(G&&G.market?G.market.site:null)}
