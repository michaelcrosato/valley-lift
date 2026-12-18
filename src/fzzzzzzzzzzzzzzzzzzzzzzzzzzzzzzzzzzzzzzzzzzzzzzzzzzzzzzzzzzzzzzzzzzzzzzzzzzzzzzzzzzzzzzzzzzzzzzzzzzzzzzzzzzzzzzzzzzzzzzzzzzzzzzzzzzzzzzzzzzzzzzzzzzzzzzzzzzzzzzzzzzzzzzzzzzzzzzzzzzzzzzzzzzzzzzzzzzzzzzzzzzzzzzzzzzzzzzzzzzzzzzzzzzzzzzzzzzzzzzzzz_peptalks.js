// Round 664: pep talks. Once a day you can take the crewmate in the lowest spirits aside for a word. Most perk up a bit. Homesick and romantic crew take it to heart. Loners, veterans and hotheads get less from it, and a hothead you talk to two days running feels nagged. After your third talk with the same crewmate they feel you've got their back, which lifts them once more.
function pepLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function pepUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function pepLow(){return pepLive().slice().sort((a,b)=>(a.mood||0)-(b.mood||0))[0]||null}
function pepTalk(m){if(!CAR)return false;m=m||pepLow();if(!m)return false;const d=CAR.day||0;if(CAR.pepT===d)return false;CAR.pepT=d;
  let g=2;if(m.quirk==='homesick'||m.quirk==='romantic')g=3;else if(m.quirk==='loner'||m.quirk==='veteran')g=1;
  else if(m.quirk==='hothead')g=(m.pepL===d-1)?-1:1;
  pepUp(m,g);m.pepL=d;m.pepN=(m.pepN||0)+1;let loyal=false;if(m.pepN===3){pepUp(m,1);(m.hist=m.hist||[]).push({d:CAR.day||0,k:'hist.pep_loyal'});loyal=true}
  CAR.pepC=(CAR.pepC||0)+1;return{m,g,loyal}}
function pepHTML(){if(!CAR)return'';const m=pepLow();if(!m)return'';if(CAR.pepT===(CAR.day||0))return'<div class="stat">'+th('pep.done')+'</div>';
  return'<div class="stat">'+th('pep.low',{name:mercName(m)})+' '+B(th('pep.talk'),()=>{const r=pepTalk(m);if(r)toast(th(r.g<0?'pep.nag':'pep.ok',{name:mercName(m)}),r.g<0?'bad':'good');renderUI()},{k:'pepT'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+pepHTML()}
