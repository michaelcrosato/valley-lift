// Round 579: a suggestion box. Once a week someone drops in an idea for camp, and what they ask for depends on who they are: a cook wants a better stove, a homesick crewmate wants more mail runs, a joker wants a prank day. Saying yes costs credits but means a lot to the person who asked, saying no stings, and an idea left too long goes stale. Each idea is only asked for once.
function sbxLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
const SBX={stove:{q:'cook',c:3},chapel:{q:'pious',c:3},corner:{q:'loner',c:1},music:{q:'romantic',c:2},table:{q:'gambler',c:1},drill:{q:'veteran',c:0},pranks:{q:'joker',c:0},mail:{q:'homesick',c:2},stories:{q:'storyteller',c:1},bag:{q:'hothead',c:2},paint:{q:'',c:2}};
function sbxKind(m){const done=CAR.sbxDone||[];for(const k in SBX)if(SBX[k].q===m.quirk&&!done.includes(k))return k;return done.includes('paint')?null:'paint'}
function sbxDrop(roll){if(!CAR||CAR.sbx||sbxLive().length<2)return null;if(CAR.sbxLast!==undefined&&(CAR.day||0)-CAR.sbxLast<7)return null;CAR.sbxLast=CAR.day||0;
  const L=sbxLive();const r=roll==null?Math.random():roll;for(let i=0;i<L.length;i++){const m=L[(Math.floor(r*L.length)+i)%L.length];const k=sbxKind(m);if(k){CAR.sbx={id:m.id,k,d:CAR.day||0};return m}}return null}
function sbxWho(){return CAR&&CAR.sbx?sbxLive().find(m=>m.id===CAR.sbx.id)||null:null}
function sbxYes(){const s=CAR&&CAR.sbx;if(!s)return false;const m=sbxWho();if(!m){CAR.sbx=null;return false}const c=SBX[s.k].c;if(c&&!canPay(c)){toast(t('sbx.broke'),'bad');return false}CAR.cr-=c;
  const up=(x,n)=>{x.mood=clamp((x.mood||0)+n,0,100)};up(m,3);m.loy=(m.loy||0)+1;const L=sbxLive();
  if(s.k==='drill'){for(const x of L)if(x!==m)up(x,x.quirk==='hothead'?-1:1)}else if(s.k==='pranks'){for(const x of L)if(x!==m)up(x,x.quirk==='loner'?-1:1)}else for(const x of L)if(x!==m)up(x,1);
  CAR.sbxDone=(CAR.sbxDone||[]).concat(s.k);CAR.sbx=null;radio('m:'+mercName(m),'sbx.yes_'+s.k,{});return true}
function sbxNo(){const s=CAR&&CAR.sbx;if(!s)return false;const m=sbxWho();CAR.sbx=null;if(!m)return false;m.mood=clamp((m.mood||0)-(m.quirk==='hothead'?2:1),0,100);CAR.sbxNoN=(CAR.sbxNoN||0)+1;radio('m:'+mercName(m),'sbx.no',{});return true}
function sbxStale(){const s=CAR&&CAR.sbx;if(!s||(CAR.day||0)-s.d<7)return false;const m=sbxWho();CAR.sbx=null;if(m)m.mood=clamp((m.mood||0)-1,0,100);return true}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.sbxD===CAR.day)return;if(CAR.sbxD!==undefined){if(!sbxStale())sbxDrop()}CAR.sbxD=CAR.day}}
function sbxHTML(){if(!CAR||sbxLive().length<2)return'';const s=CAR.sbx,m=sbxWho();if(!s||!m)return'<div class="stat">'+th('sbx.title')+((CAR.sbxDone||[]).length?' '+th('sbx.done',{count:CAR.sbxDone.length}):'')+'</div>';
  const c=SBX[s.k].c;return'<div class="stat">'+th('sbx.ask_'+s.k,{name:mercName(m)})+' '+B(th('sbx.yes')+(c?' '+t('ui.cr',{cr:nf(c)}):''),()=>{sbxYes();renderUI()},{k:'sbxyes'})+' '+B(th('sbx.nobtn'),()=>{sbxNo();renderUI()},{k:'sbxno'})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+sbxHTML()}
