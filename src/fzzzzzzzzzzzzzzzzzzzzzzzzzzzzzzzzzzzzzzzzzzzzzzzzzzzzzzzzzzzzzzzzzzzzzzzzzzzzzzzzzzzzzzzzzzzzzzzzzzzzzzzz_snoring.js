// ---------------------------------------------------------------- snoring: some people snore. Light sleepers in the bunkroom pay for it every few nights. Earplugs for everyone fix it for good; a cot in the hangar fixes it too, but the snorer takes it personally
const ZZ_P=.2,ZZ_EVERY=3,ZZ_PLUGS=8;
function zzLive(){return(CAR&&CAR.crew||[]).filter(m=>m&&m.st!=='dead')}
function zzIs(m){if(m.zzSn===undefined)m.zzSn=Math.random()<ZZ_P;return m.zzSn}
function zzLight(m){return m.quirk==='loner'||m.quirk==='veteran'||m.trait==='sharp'}
function zzDaily(){if(!CAR||CAR.zzPlugs)return 0;const live=zzLive();const S=live.filter(m=>zzIs(m)&&!m.zzCot);if(!S.length)return 0;if((CAR.day||0)%ZZ_EVERY)return 0;let n=0;
  for(const m of live)if(!S.includes(m)&&zzLight(m)&&!S.some(x=>x.partner===m.id)){m.mood=clamp((m.mood||0)-1,0,100);n++}if(n)radio('m:'+mercName(live.find(m=>!S.includes(m)&&zzLight(m)&&!S.some(x=>x.partner===m.id))),'crew.zz_awake',{name:mercName(S[0])});return n}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.zzD===CAR.day)return;if(CAR.zzD!==undefined)zzDaily();CAR.zzD=CAR.day}}
function zzPlugs(){if(!CAR)return'none';if(CAR.zzPlugs)return'same';if((CAR.cr||0)<ZZ_PLUGS)return'cash';CAR.cr-=ZZ_PLUGS;CAR.zzPlugs=true;radio('pilot','pilot.zz_plugs',{});saveCareer&&saveCareer();return''}
function zzCot(id){if(!CAR)return'none';const m=zzLive().find(x=>x.id===id);if(!m||!zzIs(m))return'none';if(m.zzCot)return'same';m.zzCot=true;m.mood=clamp((m.mood||0)-2,0,100);
  radio('m:'+mercName(m),'crew.zz_cot',{});saveCareer&&saveCareer();return''}
function zzHTML(){if(!CAR||CAR.zzPlugs)return'';const S=zzLive().filter(m=>zzIs(m)&&!m.zzCot);if(!S.length)return'';
  return'<div class="stat">'+th('zz.title')+' '+S.map(m=>chip(mercName(m),'#99b')+' '+B(th('zz.cot'),()=>{zzCot(m.id);renderUI()},{k:'zzc'+m.id})).join(' ')+' '+
    B(th('zz.plugs',{cost:t('ui.cr',{cr:nf(ZZ_PLUGS)})}),()=>{const e=zzPlugs();if(e)toast(t('zz.err_cash'),'bad');renderUI()},{k:'zzp'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+zzHTML()}
// love is deaf: a snorer's partner sleeps through it. And a joker who hears it may record it and play it back at breakfast
function zzTape(r){if(!CAR||CAR.zzPlugs)return null;const live=zzLive(),j=live.find(m=>m.quirk==='joker'),S=live.filter(m=>zzIs(m)&&!m.zzCot&&m!==j);if(!j||!S.length)return null;
  if((r===undefined?Math.random():r)>=.25)return null;const s=S[0];s.mood=clamp((s.mood||0)-1,0,100);for(const m of live)if(m!==s)m.mood=clamp((m.mood||0)+1,0,100);
  radio('m:'+mercName(j),'crew.zz_tape',{name:mercName(s)});return s}
{const zd=zzDaily;zzDaily=function(){const n=zd();if(CAR&&!CAR.zzPlugs&&!((CAR.day||0)%ZZ_EVERY))zzTape();return n}}
