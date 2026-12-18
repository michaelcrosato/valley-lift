// Round 756: farmland. Buy a field outside a town and let local tenants work it. They send what it grows to your base store as food: nothing in winter, a little in spring, more in summer and the most at harvest in autumn. The work helps the town prosper. But the tenants answer to whoever holds the town: if that faction turns against you they hold back the food, and if it comes to hate you, or the town falls to someone who doesn't like you, the field is taken. When the faction holding the town is losing its war, fighting can burn the field and leave it fallow for a while. Three fields at most; you can sell one back for part of what you paid.
const TFL_MAX=3,TFL_BASE=1800,TFL_BACK=.6,TFL_SEIZE=-30,TFL_PROS=15,TFL_WEAK=30,TFL_BURN=.04,TFL_FALLOW=5,TFL_YIELD={spring:1,summer:2,autumn:3,winter:0};
function tflOf(sid){return CAR&&CAR.tfl&&CAR.tfl[sid]||null}
function tflN(){return Object.keys(CAR&&CAR.tfl||{}).length}
function tflPrice(sid){return Math.round(TFL_BASE*(1+tprOf(sid)/100)/50)*50}
function tflOwnRep(sid){const s=SITE[sid],f=s&&s.own;if(!f||f==='you')return 100;const F=CAR&&CAR.fac&&CAR.fac[f];return F?F.rep:0}
function tflWhy(sid){const s=SITE[sid];if(!CAR||!s||s.type!=='town')return'no';if(tflOf(sid))return'have';if(tflN()>=TFL_MAX)return'max';if(tflOwnRep(sid)<0)return'rep';return'ok'}
function tflBuy(sid){const p=tflPrice(sid);if(tflWhy(sid)!=='ok'||!canPay(p))return false;money(-p);CAR.tfl=CAR.tfl||{};CAR.tfl[sid]={day:CAR.day||0,paid:p,got:0};
  radio('ops','tfl.bought',{place:siteName(sid)});return true}
function tflSell(sid){const r=tflOf(sid);if(!r)return 0;const v=Math.round(r.paid*TFL_BACK);money(v);delete CAR.tfl[sid];return v}
function tflSeize(sid,f){if(!tflOf(sid))return false;delete CAR.tfl[sid];radio('ops','tfl.seized',{fac:f&&FAC[f]?facName(f):'?',place:siteName(sid)});return true}
function tflYield(sid,d){const r=tflOf(sid);if(!r)return 0;if(r.burnt!==undefined&&d<r.burnt)return 0;if(tflOwnRep(sid)<0)return 0;return TFL_YIELD[seasonOf(d)]||0}
function tflDay(roll){if(!CAR||!CAR.tfl)return 0;const d=CAR.day||0;let tot=0;
  for(const sid of Object.keys(CAR.tfl)){const r=CAR.tfl[sid],s=SITE[sid];if(!s){delete CAR.tfl[sid];continue}
    if(tflOwnRep(sid)<=TFL_SEIZE){tflSeize(sid,s.own);continue}
    const F=s.own&&s.own!=='you'&&CAR.fac[s.own];if(F&&F.str<TFL_WEAK&&!(r.burnt!==undefined&&d<r.burnt)&&(roll===undefined?Math.random():roll)<TFL_BURN){r.burnt=d+TFL_FALLOW;radio('ops','tfl.burned',{place:siteName(sid)});continue}
    const n=tflYield(sid,d);if(n>0){storeAdd('food',n);r.got+=n;tot+=n}
    if(d>r.day&&(d-r.day)%TFL_PROS===0)tprAdd(sid,1)}
  return tot}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tflD===CAR.day)return;if(CAR.tflD!==undefined)tflDay();CAR.tflD=CAR.day}}
{const so0=setOwner;setOwner=function(s,f){const id=s&&s.id||s,was=SITE[id]&&SITE[id].own;const r=so0.apply(this,arguments);if(was!==f&&tflOf(id)&&tflOwnRep(id)<0)tflSeize(id,f);return r}}
function tflHTML(sid){if(!CAR||!sid||!SITE[sid]||SITE[sid].type!=='town')return'';const w=tflWhy(sid),d=CAR.day||0,s=SITE[sid];
  let h='<h3>'+th('tfl.title')+'</h3><div class="item"><p class="small">'+th('tfl.line',{n:TFL_MAX})+'</p>';
  if(w==='have'){const r=tflOf(sid);h+='<p>'+th('tfl.have',{n:nf(r.got)})+'</p>';
    if(r.burnt!==undefined&&d<r.burnt)h+='<p class="small">'+th('tfl.fallow',{days:r.burnt-d})+'</p>';
    else if(tflOwnRep(sid)<0&&s.own&&FAC[s.own])h+='<p class="small">'+th('tfl.idle',{fac:facName(s.own)})+'</p>';
    return h+B(th('tfl.sell',{cr:nf(Math.round(r.paid*TFL_BACK))}),()=>{tflSell(sid);renderUI()},{k:'tfls'})+'</div>'}
  if(w==='max')return h+'<p class="small">'+th('tfl.need_max',{n:TFL_MAX})+'</p></div>';
  if(w==='rep')return h+'<p class="small">'+th('tfl.need_rep',{fac:s.own&&FAC[s.own]?facName(s.own):''})+'</p></div>';
  const p=tflPrice(sid);return h+B(th('tfl.buy',{cr:nf(p)}),()=>{tflBuy(sid);renderUI()},{k:'tflb',off:!canPay(p)})+'</div>'}
{const mk0=TAB.market;TAB.market=()=>mk0()+tflHTML(G&&G.market?G.market.site:null)}
