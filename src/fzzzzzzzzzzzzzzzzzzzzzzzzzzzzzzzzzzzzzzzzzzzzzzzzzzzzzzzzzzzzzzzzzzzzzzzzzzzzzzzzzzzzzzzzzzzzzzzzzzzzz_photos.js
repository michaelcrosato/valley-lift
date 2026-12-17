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
  else if(r!=='few')h+=' '+B(th('pic.take',{cost:nf(PIC_COST)+' '+t('ui.cr')}),()=>{const e=picTake();if(e)toast(t('pic.err_'+e),'bad');renderUI()},{k:'pict'});
  return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+picHTML()}
