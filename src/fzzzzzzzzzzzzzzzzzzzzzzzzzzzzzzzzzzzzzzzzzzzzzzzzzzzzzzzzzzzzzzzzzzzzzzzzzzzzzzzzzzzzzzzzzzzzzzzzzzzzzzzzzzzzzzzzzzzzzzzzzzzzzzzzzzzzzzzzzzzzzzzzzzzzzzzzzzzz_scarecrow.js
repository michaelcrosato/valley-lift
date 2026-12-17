// Round 578: birds and a scarecrow. Birds now peck at the garden's seedlings and set the crop back a day. The crew can build a scarecrow from old clothes; whoever dresses it is proud of it, and a joker dresses it to look like the pilot, which the whole camp finds funny. A jumpy crewmate gets a fright the first night. Rain and wind wear it out after a month, and patching it up costs a little.
const SCR_LIFE=30;
function scrLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function scrUp(){return!!CAR&&!!CAR.scr&&(CAR.day||0)-CAR.scr.d<SCR_LIFE}
function scrDresser(){const L=scrLive();return L.find(m=>m.quirk==='joker')||L.find(m=>m.quirk==='romantic')||L.find(m=>m.quirk==='storyteller')||L[0]||null}
function scrBuild(){if(!CAR||scrUp())return null;if(!canPay(1)){toast(t('scr.broke'),'bad');return null}const m=scrDresser();if(!m)return null;CAR.cr-=1;
  const up=(x,n)=>{x.mood=clamp((x.mood||0)+n,0,100)};const re=!!CAR.scr;CAR.scr={d:CAR.day||0,by:m.id,joke:m.quirk==='joker'};up(m,2);
  if(m.quirk==='joker'){for(const x of scrLive())up(x,1);radio('m:'+mercName(m),'scr.joke',{})}else radio('m:'+mercName(m),re?'scr.patched':'scr.built',{});
  for(const x of scrLive())if((x.ghsScared||0)>0&&x!==m)up(x,-1);return m}
{const base=gdnDaily;gdnDaily=function(rDry,rGoat,rChase,rBird){const res=base(rDry,rGoat,rChase);if(!res||res.g===undefined||res.goat||res.crop||!CAR.gdn)return res;
  const rb=rBird!==undefined?rBird:(rDry!==undefined?1:Math.random());if(rb>=.12)return res;
  if(scrUp()){CAR.scrSaved=(CAR.scrSaved||0)+1;res.birds='scared';return res}CAR.gdn.g=Math.max(0,CAR.gdn.g-1);res.g=CAR.gdn.g;res.birds='ate';radio('ops','ops.scr_birds',{});return res}}
function scrHTML(){if(!CAR||!scrLive().length)return'';if(scrUp()){const m=scrLive().find(x=>x.id===CAR.scr.by);
    return'<div class="stat">'+th(CAR.scr.joke?'scr.have_joke':'scr.have',{name:m?mercName(m):''})+(CAR.scrSaved?' '+th('scr.saved',{count:CAR.scrSaved}):'')+'</div>'}
  return'<div class="stat">'+th(CAR.scr?'scr.worn':'scr.title')+' '+B(th(CAR.scr?'scr.patch':'scr.build')+' '+t('ui.cr',{cr:nf(1)}),()=>{scrBuild();renderUI()},{k:'scrbuild'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+scrHTML()}
