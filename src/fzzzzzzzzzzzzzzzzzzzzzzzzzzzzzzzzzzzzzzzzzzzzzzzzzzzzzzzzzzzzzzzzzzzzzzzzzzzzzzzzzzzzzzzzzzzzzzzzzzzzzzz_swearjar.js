// ---------------------------------------------------------------- the swear jar: an old tin on the shelf. Every bad word costs a coin from your own pocket. Hotheads keep it fed. When it is full, the crew buys a treat for everyone, unless the pilot gets to it first
const JAR_FULL=20,JAR_RAID=5;
function jarLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function jarSwear(m){return m.quirk==='hothead'?.5:m.quirk==='veteran'?.2:.08}
function jarDaily(R){if(!CAR)return 0;const live=jarLive();let n=0;live.forEach((m,i)=>{if((R===undefined?Math.random():R[i%R.length])<jarSwear(m))n++});
  CAR.jar=(CAR.jar||0)+n;if(CAR.jar>=JAR_FULL){CAR.jar-=JAR_FULL;for(const m of live)m.mood=clamp((m.mood||0)+2,0,100);radio('ops','ops.jar_treat',{})}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.jarD===CAR.day)return;if(CAR.jarD!==undefined)jarDaily();CAR.jarD=CAR.day}}
function jarRaid(){if(!CAR)return'none';const c=CAR.jar||0;if(c<JAR_RAID)return'few';CAR.jar=0;money(c,'jar');for(const m of jarLive()){m.mood=clamp((m.mood||0)-1,0,100);m.loy=clamp((m.loy||0)-1,0,100)}
  radio('ops','ops.jar_raid',{});saveCareer&&saveCareer();return''}
function jarHTML(){if(!CAR||!jarLive().length)return'';const c=CAR.jar||0;let h='<div class="stat">'+th('jar.title')+' '+chip(nf(c)+' / '+t('ui.cr',{cr:nf(JAR_FULL)}),'#ca7');
  if(c>=JAR_RAID)h+=' '+B(th('jar.raid'),()=>{if(jarRaid())toast(t('jar.err_few'),'bad');renderUI()},{k:'jarr'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+jarHTML()}
// the pious don't like the language; a loud day bothers them. And the pilot can drop a few coins in, which the crew takes as a good sign
const JAR_LOUD=3,JAR_GIFT=5,JAR_GIFT_D=10;
{const jd=jarDaily;jarDaily=function(R){const n=jd(R);if(CAR&&n>=JAR_LOUD)for(const m of jarLive())if(m.quirk==='pious')m.mood=clamp((m.mood||0)-1,0,100);return n}}
function jarGive(){if(!CAR)return'none';if(CAR.jarGift!==undefined&&CAR.day-CAR.jarGift<JAR_GIFT_D)return'soon';if((CAR.cr||0)<JAR_GIFT)return'cash';CAR.cr-=JAR_GIFT;CAR.jarGift=CAR.day;
  for(const m of jarLive())m.mood=clamp((m.mood||0)+1,0,100);radio('pilot','pilot.jar_give',{});CAR.jar=(CAR.jar||0)+JAR_GIFT;
  if(CAR.jar>=JAR_FULL){CAR.jar-=JAR_FULL;for(const m of jarLive())m.mood=clamp((m.mood||0)+2,0,100);radio('ops','ops.jar_treat',{})}saveCareer&&saveCareer();return''}
{const jh=jarHTML;jarHTML=function(){const h=jh();if(!h)return h;const ok=CAR.jarGift===undefined||CAR.day-CAR.jarGift>=JAR_GIFT_D;if(!ok)return h;
  return h+'<div class="stat">'+B(th('jar.give',{cost:t('ui.cr',{cr:nf(JAR_GIFT)})}),()=>{const e=jarGive();if(e)toast(t(e==='cash'?'jar.err_cash':'jar.err_soon'),'bad');renderUI()},{k:'jarg'})+'</div>'}}
// light fingers: a gambler sometimes helps themselves to half the jar. If a hothead notices, there is a shouting match
const JAR_PINCH=.05,JAR_PINCH_MIN=10;
function jarPinch(r1,r2){if(!CAR||(CAR.jar||0)<JAR_PINCH_MIN)return null;const live=jarLive(),g=live.find(m=>m.quirk==='gambler');if(!g)return null;
  if((r1===undefined?Math.random():r1)>=JAR_PINCH)return null;const took=Math.floor(CAR.jar/2);CAR.jar-=took;g.mood=clamp((g.mood||0)+2,0,100);
  const h=live.find(m=>m.quirk==='hothead');const caught=!!h&&(r2===undefined?Math.random():r2)<.5;
  if(caught){g.mood=clamp((g.mood||0)-3,0,100);h.mood=clamp((h.mood||0)-2,0,100);radio('m:'+mercName(h),'crew.jar_caught',{name:mercName(g)})}
  else radio('ops','ops.jar_light',{});return{g,took,caught}}
{const jd=jarDaily;jarDaily=function(R){const n=jd(R);if(R===undefined)jarPinch();return n}}
