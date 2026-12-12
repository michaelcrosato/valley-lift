// ---------------------------------------------------------------- pilot fatigue: long days in the seat wear you down, and a tired pilot flies worse
const fatOf=()=>CAR&&CAR.pilot?(CAR.pilot.fat=CAR.pilot.fat||0):0;
function fatAdd(n){if(!CAR)return;CAR.pilot.fat=clamp(fatOf()+n,0,100)}
function updFatigue(dt){const h=HL;if(!G||state!=='play'||!h||!h.alive)return;
  if(!h.onGround)fatAdd(dt/12*(h.kind==='heli'?1:.7));
  const f=fatOf();if(f<60||h.onGround)return;
  const k=(f-60)/40;G.fatT=(G.fatT||0)-dt;
  if(G.fatT<=0){G.fatT=rnd(6,14)*(1.2-k);G.fatNod=f>=95&&Math.random()<.5?1.2:rnd(.3,.8)*k;if(f>=80)G.prompt={k:f>=95?'ui.fat_nod':'ui.fat_tired',age:0}}
  if(G.fatNod>0){G.fatNod-=dt;if(h.w){h.w[0]+=rnd(-.5,.5)*dt*6*k;h.w[2]+=rnd(-.5,.5)*dt*6*k}}}
{const hu=hurt;hurt=function(h,n,src){if(h===HL&&n>0)fatAdd(Math.min(4,n*.05));return hu.apply(this,arguments)}}
function fatDay(){const atB=!HL||!HL.alive||where()==='base';fatAdd(atB?-30:-12);CAR.pilot.cof=0}
{const de=doEvening;doEvening=function(k){const r=de.apply(this,arguments);if(k==='rest'&&r!=='done'&&r!=='nobody')fatAdd(-25);return r}}
function fatCoffee(){if(CAR.pilot.cof===CAR.day)return'done';if(!storeTake('food',1))return'food';CAR.pilot.cof=CAR.day;fatAdd(-15);logE('log.fat_coffee');return'ok'}
function fatHTML(){const f=Math.round(fatOf());const st=f>=95?'4':f>=80?'3':f>=60?'2':f>=30?'1':'0';
  return `<div class="item"><b>${th('fat.title')}</b> ${barH(f/100,f>=80?'#ff7a6a':f>=60?'#ffd35a':'#9effb0')} ${f}%<p class="small">${th('fat.st.'+st)}</p><p class="small dim">${th('fat.note')}</p>${B(th('fat.coffee'),()=>{const r=fatCoffee();if(r==='food')toast(t('fat.no_food'));renderUI()},{k:'fatcof',off:CAR.pilot.cof===CAR.day})}</div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+fatHTML()}
