// Round 624: the hangar radio. Everyone has their own taste in music (folk, jazz, rock or dance), and the radio in the hangar can only play one station. You choose: keep one station on, let it change every day so everyone gets their turn, or switch it off. Every other day, those who like what's playing cheer up, and a hothead stuck with music they hate gets crabby. With it off, only the loners are happy. Changing it every day pleases nobody for long, but nobody complains either.
const TUN_G=['folk','jazz','rock','dance'];
function tunLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function tunTaste(m){if(!m.tune){let h=0;for(const ch of String(m.id||''))h=(h*31+ch.charCodeAt(0))>>>0;m.tune=TUN_G[h%4]}return m.tune}
function tunSet(v){if(!CAR||!TUN_G.concat(['turn','off']).includes(v))return false;CAR.tunS=v;return true}
function tunNow(){const v=CAR&&CAR.tunS||'folk';return v==='turn'?TUN_G[(CAR.day||0)%4]:v}
function tunDay(){if(!CAR||(CAR.day||0)%2)return'none';const ok=tunLive();if(!ok.length)return'none';const v=CAR.tunS||'folk',g=tunNow();let up=0,dn=0;
  for(const m of ok){const likes=g==='off'?m.quirk==='loner':tunTaste(m)===g;
    if(likes){m.mood=clamp((m.mood||0)+1,0,100);up++}else if(g!=='off'&&v!=='turn'&&m.quirk==='hothead'){m.mood=clamp((m.mood||0)-1,0,100);dn++}}
  return{g,up,dn}}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.tunD===CAR.day)return;if(CAR.tunD!==undefined)tunDay();CAR.tunD=CAR.day}}
function tunHTML(){if(!CAR)return'';const ok=tunLive();if(ok.length<2)return'';const v=CAR.tunS||'folk',g=tunNow();const fans=g==='off'?0:ok.filter(m=>tunTaste(m)===g).length;
  let h='<div class="stat">'+th('tun.now_'+(v==='turn'?'turn':g))+(g!=='off'?' '+th('tun.fans',{count:fans}):'')+' ';
  for(const k of TUN_G.concat(['turn','off']))if(k!==v)h+=B(th('tun.set_'+k),()=>{tunSet(k);renderUI()},{k:'tun'+k})+' ';return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+tunHTML()}
