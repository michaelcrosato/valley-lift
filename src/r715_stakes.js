// Round 715: stakes. You can buy a share in a town's trading houses, five hundred at a time, up to three thousand in any one town. A stake pays a little every day the town does well and nothing when it struggles, and what it would fetch if you sold it rises and falls with the town's fortunes. Money put in helps the town a little, and if the town falls to a new owner, there's a real chance they seize what foreigners hold.
const TSK_STEP=500,TSK_MAX=3000,TSK_SEIZE=.4;
function tskOf(sid){return CAR&&CAR.tsk?CAR.tsk[sid]||0:0}
function tskRate(sid){return Math.max(0,(tprOf(sid)-40)/30*.01)}
function tskWorth(sid){return Math.round(tskOf(sid)*(.7+tprOf(sid)/200))}
function tskBuy(sid){if(!CAR||!SITE[sid]||SITE[sid].type!=='town'||SITE[sid].own==='you'||tskOf(sid)+TSK_STEP>TSK_MAX||!canPay(TSK_STEP))return false;money(-TSK_STEP);CAR.tsk=CAR.tsk||{};CAR.tsk[sid]=tskOf(sid)+TSK_STEP;tprAdd(sid,1);return CAR.tsk[sid]}
function tskSell(sid){const v=tskWorth(sid);if(!tskOf(sid))return false;delete CAR.tsk[sid];money(v);return v}
function tskDay(){if(!CAR||!CAR.tsk)return 0;let tot=0;for(const sid in CAR.tsk)tot+=Math.round(CAR.tsk[sid]*tskRate(sid));if(tot>0)money(tot);return tot}
{const so0=setOwner;setOwner=function(s,f){const was=s&&s.own;const r=so0.apply(this,arguments);if(s&&CAR&&CAR.tsk&&CAR.tsk[s.id]&&was&&was!==s.own){if(s.own==='you'||Math.random()>=TSK_SEIZE)radio('ops','tsk.kept',{place:siteName(s.id)});else{delete CAR.tsk[s.id];radio('ops','tsk.seized',{place:siteName(s.id)})}}return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tskD===CAR.day)return;if(CAR.tskD!==undefined)tskDay();CAR.tskD=CAR.day}}
function tskHTML(sid){if(!CAR)return'';let h='';const here=sid&&SITE[sid]&&SITE[sid].type==='town'&&SITE[sid].own!=='you';
  if(here)h+='<p class="small">'+th('tsk.here',{place:siteName(sid),cr:nf(tskOf(sid)),worth:nf(tskWorth(sid)),day:nf(Math.round(tskOf(sid)*tskRate(sid)))})+' '+
    B(th('tsk.buy',{cr:nf(TSK_STEP)}),()=>{tskBuy(sid);renderUI()},{k:'tskb',off:tskOf(sid)+TSK_STEP>TSK_MAX||!canPay(TSK_STEP)})+(tskOf(sid)?' '+B(th('tsk.sell',{cr:nf(tskWorth(sid))}),()=>{tskSell(sid);renderUI()},{k:'tsks'}):'')+'</p>';
  const L=Object.keys(CAR.tsk||{}).filter(x=>x!==sid);if(L.length)h+='<p class="small dim">'+th('tsk.list')+' '+L.map(x=>th('tsk.item',{place:siteName(x),worth:nf(tskWorth(x))})).join(', ')+'</p>';return h}
{const mk0=TAB.market;TAB.market=()=>mk0()+tskHTML(G&&G.market?G.market.site:null)}
