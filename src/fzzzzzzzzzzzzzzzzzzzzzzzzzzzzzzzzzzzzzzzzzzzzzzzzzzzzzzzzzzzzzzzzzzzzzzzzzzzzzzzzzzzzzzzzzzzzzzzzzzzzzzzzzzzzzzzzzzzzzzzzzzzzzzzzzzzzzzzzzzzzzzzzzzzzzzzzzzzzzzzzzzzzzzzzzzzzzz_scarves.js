// Round 597: wool and knitting needles for the cold months. In autumn and winter, every fifth day, the crew's knitter (anyone whose hobby is knitting, else someone pious, else someone homesick) turns a ball of wool into a scarf. It goes to the crewmate they like best who has none yet, and they keep themselves for last. A scarf is a warm gift: the wearer's mood lifts and the two grow closer, and on days the woodpile runs out the wearers don't feel the cold.
function kntLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function kntWool(){if(!CAR)return false;const K=CAR.knt=CAR.knt||{w:0,n:0};if(K.w>=6)return false;if(!canPay(1)){toast(t('knt.broke'),'bad');return false}CAR.cr-=1;K.w=Math.min(6,K.w+3);return true}
function kntKnitter(){const ok=kntLive().filter(m=>m.st==='ok');return ok.find(m=>m.hby==='knit')||ok.find(m=>m.quirk==='pious')||ok.find(m=>m.quirk==='homesick')||null}
function kntDay(){const K=CAR&&CAR.knt;if(!K)return'none';const s=seasonOf();if(s!=='autumn'&&s!=='winter')return'none';if(K.last!==undefined&&(CAR.day||0)-K.last<5)return'none';
  const k=kntKnitter();if(!k)return'none';const need=kntLive().filter(m=>!m.scarf);if(!need.length)return'all';if(K.w<1)return'nowool';
  const others=need.filter(m=>m!==k);const to=others.length?others.sort((a,b)=>(k.rel[b.id]||0)-(k.rel[a.id]||0))[0]:k;
  K.last=CAR.day||0;K.w--;K.n++;to.scarf=1;to.mood=clamp((to.mood||0)+3,0,100);
  if(to!==k){bond([k,to],5);radio('m:'+mercName(to),'knt.gift',{name:mercName(k)})}else radio('m:'+mercName(k),'knt.self',{});return to===k?'self':'gift'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.kntD===CAR.day)return;if(CAR.kntD!==undefined)kntDay();CAR.kntD=CAR.day}}
{const base=wdpDay;wdpDay=function(roll){const res=base(roll);if(res==='cold')for(const m of kntLive())if(m.scarf)m.mood=clamp((m.mood||0)+1,0,100);return res}}
function kntHTML(){if(!CAR||!kntLive().length)return'';const K=CAR.knt,w=K?K.w:0,sc=kntLive().filter(m=>m.scarf).length;
  let h='<div class="stat">'+th(K?'knt.have':'knt.title',{count:w})+(sc?' '+th('knt.worn',{count:sc}):'');if(w<6)h+=' '+B(th('knt.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{kntWool();renderUI()},{k:'kntwool'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+kntHTML()}
