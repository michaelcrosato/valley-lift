// The camp goat: the one that kept eating the garden, now on a rope by the hangar. It gives milk, eats everything, and has opinions about hotheads.
const GTE_COST=5,GTE_FEED=1,GTE_EVERY=3;
function gteLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function gteAdopt(){if(!CAR)return'none';if(CAR.gte)return'have';if((CAR.cr||0)<GTE_COST)return'cash';CAR.cr-=GTE_COST;CAR.gte={day:CAR.day||0};radio('pilot','pilot.gte_adopt',{});saveCareer&&saveCareer();return''}
function gteDaily(){if(!CAR||!CAR.gte)return null;const d=CAR.day||0,L=gteLive();let out=null;
  if(d%GTE_EVERY===0){if((CAR.cr||0)<GTE_FEED){delete CAR.gte;CAR.gteGone=d;radio('pilot','pilot.gte_gone',{});return'gone'}CAR.cr-=GTE_FEED;
    const ok=m=>!(typeof clSick==='function'&&clSick(m));const cook=L.find(m=>m.quirk==='cook'&&ok(m));
    if(cook){for(const m of L)m.mood=clamp((m.mood||0)+1,0,100);radio('m:'+mercName(cook),'crew.gte_cheese',{});out='cheese'}
    else{for(const m of L)if(m.quirk==='homesick')m.mood=clamp((m.mood||0)+1,0,100);out='milk'}}
  if(d%9===0){const h=L.find(m=>m.quirk==='hothead'&&m.id!==CAR.gte.by);if(h){h.mood=clamp((h.mood||0)-1,0,100);for(const m of L)if(m.quirk==='joker')m.mood=clamp((m.mood||0)+1,0,100);radio('m:'+mercName(h),'crew.gte_butt',{});out=(out?out+'+':'')+'butt'}}
  if(d%13===0&&!CAR.diaLock&&typeof diaHas==='function'){const v=L.find(diaHas);if(v){v.dia=false;v.mood=clamp((v.mood||0)-2,0,100);radio('m:'+mercName(v),'crew.gte_diary',{});out=(out?out+'+':'')+'diary'}}
  return out}
const GTE_NAMES=['gte.name_biscuit','gte.name_admiral','gte.name_rotor'];
function gteName(i){if(!CAR||!CAR.gte)return'none';if(CAR.gte.name)return'have';const k=GTE_NAMES[i];if(!k)return'none';CAR.gte.name=k;const L=gteLive();let top=L[0];for(const m of L)if((m.mood||0)>(top.mood||0))top=m;
  if(top){top.mood=clamp((top.mood||0)+2,0,100);CAR.gte.by=top.id;radio('m:'+mercName(top),'crew.gte_named',{name:t(k)})}saveCareer&&saveCareer();return''}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.gteD===CAR.day)return;if(CAR.gteD!==undefined)gteDaily();CAR.gteD=CAR.day}}
function gteHTML(){if(!CAR||!gteLive().length)return'';if(!CAR.gte&&!CAR.gdn&&CAR.gteGone===undefined)return'';let h='<div class="stat">'+th('gte.title')+' ';
  if(CAR.gte){h+=chip((CAR.gte.name?t(CAR.gte.name)+': ':'')+t('gte.have',{cost:t('ui.cr',{cr:nf(GTE_FEED)})}),'#bb9');if(!CAR.gte.name)h+=' '+GTE_NAMES.map((k,i)=>B(th(k),()=>{gteName(i);renderUI()},{k:'gten'+i})).join(' ')}
  else h+=B(th('gte.adopt',{cost:t('ui.cr',{cr:nf(GTE_COST)})}),()=>{const e=gteAdopt();if(e==='cash')toast(t('gte.err_cash'),'bad');renderUI()},{k:'gtea'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+gteHTML()}
