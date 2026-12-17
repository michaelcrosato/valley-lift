// ---------------------------------------------------------------- crew photos: once a month the pilot can line everyone up by the helicopter for a picture. It costs a roll of film. The photos go on the wall, and when someone in them dies, the others have the picture to hold on to
const PIC_COST=10,PIC_EVERY=30,PIC_MAX=8;
function picPhotos(){return CAR&&CAR.picPhotos||[]}
function picLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function picReady(){if(!CAR)return'none';if(picLive().length<2)return'few';if(CAR.picDay!==undefined&&CAR.day-CAR.picDay<PIC_EVERY)return'soon';if((CAR.cr||0)<PIC_COST)return'cash';return''}
function picTake(){const r=picReady();if(r)return r;const live=picLive();CAR.cr-=PIC_COST;CAR.picDay=CAR.day;
  CAR.picPhotos=picPhotos().concat([{d:CAR.day,ids:live.map(m=>m.id),n:live.map(m=>mercName(m))}]).slice(-PIC_MAX);
  for(const m of live)m.mood=clamp((m.mood||0)+((m.quirk==='romantic'||m.quirk==='homesick')?3:2),0,100);
  radio('pilot','pilot.pic_take',{count:live.length});saveCareer&&saveCareer();return''}
{const md=mercDies;mercDies=function(m,why){md(m,why);if(!CAR||!m)return;const P=picPhotos().filter(p=>p.ids.includes(m.id));if(!P.length)return;let n=0;
  for(const o of picLive())if(P.some(p=>p.ids.includes(o.id))){o.mood=clamp((o.mood||0)+2,0,100);n++}
  if(n)radio('ops','ops.pic_grief',{name:mercName(m)})}}
function picHTML(){if(!CAR)return'';const r=picReady();if(r==='few'&&!picPhotos().length)return'';let h='<div class="stat">'+th('pic.title')+' '+chip(t('pic.wall',{count:picPhotos().length}),'#cb9');
  if(r==='soon')h+=' '+chip(t('pic.next',{count:PIC_EVERY-(CAR.day-CAR.picDay)}),'#aaa');
  else if(r!=='few')h+=' '+B(th('pic.take',{cost:t('ui.cr',{cr:nf(PIC_COST)})}),()=>{const e=picTake();if(e)toast(t('pic.err_'+e),'bad');renderUI()},{k:'pict'});
  return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+picHTML()}
// an evening with the old photos: once a week the crew can pass them round. Anyone who is in one smiles at it, and veterans tell the stories behind the faces that are gone
const PIC_LOOK=7;
function picRemember(){if(!CAR)return'none';if(!picPhotos().length)return'none';if(CAR.picLook!==undefined&&CAR.day-CAR.picLook<PIC_LOOK)return'soon';CAR.picLook=CAR.day;
  const P=picPhotos(),live=picLive(),gone=new Set();for(const p of P)for(const id of p.ids)if(!live.some(m=>m.id===id))gone.add(id);let n=0;
  for(const m of live){const inIt=P.some(p=>p.ids.includes(m.id));let d=inIt?1:0;if(m.quirk==='veteran'&&gone.size)d+=2;if(d){m.mood=clamp((m.mood||0)+d,0,100);n++}}
  radio('ops',gone.size?'ops.pic_look_gone':'ops.pic_look',{count:gone.size});saveCareer&&saveCareer();return''}
{const ph=picHTML;picHTML=function(){const h=ph();if(!CAR||!picPhotos().length)return h;const ok=CAR.picLook===undefined||CAR.day-CAR.picLook>=PIC_LOOK;
  return h+'<div class="stat">'+(ok?B(th('pic.look'),()=>{if(picRemember())toast(t('pic.err_look'),'bad');renderUI()},{k:'picl'}):chip(t('pic.looked'),'#aaa'))+'</div>'}}
// prints for home: for a few days after a photo, the crew who miss someone can have a copy posted home. A few credits each, and it means a lot to them
const PIC_PRINT=3,PIC_PRINT_D=3;
function picWant(){const P=picPhotos(),p=P[P.length-1];if(!CAR||!p||CAR.day-p.d>PIC_PRINT_D||p.sent)return[];return picLive().filter(m=>p.ids.includes(m.id)&&(m.quirk==='homesick'||m.quirk==='romantic'))}
function picPrints(){const W=picWant();if(!W.length)return'none';const cost=PIC_PRINT*W.length;if((CAR.cr||0)<cost)return'cash';CAR.cr-=cost;const P=picPhotos();P[P.length-1].sent=true;
  for(const m of W){m.mood=clamp((m.mood||0)+3,0,100);m.loy=clamp((m.loy||0)+1,0,100)}radio('m:'+mercName(W[0]),'crew.pic_print',{});saveCareer&&saveCareer();return''}
{const ph=picHTML;picHTML=function(){const h=ph(),W=picWant();if(!W.length)return h;
  return h+'<div class="stat">'+B(th('pic.print',{count:W.length,cost:t('ui.cr',{cr:nf(PIC_PRINT*W.length)})}),()=>{const e=picPrints();if(e)toast(t('pic.err_'+(e==='cash'?'cash':'none')),'bad');renderUI()},{k:'picp'})+'</div>'}}
// not on the wall yet: a newcomer who has been aboard three weeks and still isn't in any photo feels it. The next photo makes up for it
const PIC_NEW=20;
function picDaily(){if(!CAR||!picPhotos().length)return 0;let n=0;
  for(const m of picLive()){if(m.picFirst===undefined)m.picFirst=CAR.day;if(m.picLeft||CAR.day-m.picFirst<PIC_NEW)continue;if(picPhotos().some(p=>p.ids.includes(m.id)))continue;
    m.picLeft=true;m.mood=clamp((m.mood||0)-1,0,100);if(!n)radio('m:'+mercName(m),'crew.pic_left',{});n++}return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.picD===CAR.day)return;if(CAR.picD!==undefined)picDaily();CAR.picD=CAR.day}}
{const pt0=picTake;picTake=function(){const L=picLive().filter(m=>m.picLeft);const r=pt0();if(!r)for(const m of L){m.mood=clamp((m.mood||0)+2,0,100);delete m.picLeft}return r}}
