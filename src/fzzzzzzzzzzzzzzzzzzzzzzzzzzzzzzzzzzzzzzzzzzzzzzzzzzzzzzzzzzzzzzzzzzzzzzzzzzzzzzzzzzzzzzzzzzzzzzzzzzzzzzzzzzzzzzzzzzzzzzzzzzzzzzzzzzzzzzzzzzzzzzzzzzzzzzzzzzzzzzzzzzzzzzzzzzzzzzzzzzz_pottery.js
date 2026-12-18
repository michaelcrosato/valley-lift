// Round 602: the pottery wheel and kiln. A crew member with an artist's hand (a sketcher first, then a carver, then whoever is in the best mood) throws a pot every two days. Some crack in the kiln, a hothead's more often and a sharp potter's less. A good pot goes as a gift to the crewmate the potter likes best, and once everyone has a mug, every third pot is sold.
function ptyLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function ptyBuy(){if(!CAR||CAR.pty)return false;if(!canPay(3)){toast(t('pty.broke'),'bad');return false}CAR.cr-=3;CAR.pty={c:4,n:0,sold:0};return true}
function ptyClay(){const P=CAR&&CAR.pty;if(!P||P.c>=8)return false;if(!canPay(1)){toast(t('pty.broke'),'bad');return false}CAR.cr-=1;P.c=Math.min(8,P.c+4);return true}
function ptyPotter(){const ok=ptyLive().filter(m=>m.st==='ok');return ok.find(m=>m.hby==='sketch')||ok.find(m=>m.hby==='carve')||ok.slice().sort((a,b)=>(b.mood||0)-(a.mood||0))[0]||null}
function ptyDay(roll){const P=CAR&&CAR.pty;if(!P)return'none';if(P.last!==undefined&&(CAR.day||0)-P.last<2)return'none';const s=ptyPotter();if(!s)return'none';P.last=CAR.day||0;
  if(P.c<=0){radio('m:'+mercName(s),'pty.noclay',{});return'noclay'}P.c--;
  const r=roll==null?Math.random():roll,crack=s.quirk==='hothead'?.4:s.trait==='sharp'?.1:.2;
  if(r<crack){s.mood=clamp((s.mood||0)-1,0,100);radio('m:'+mercName(s),'pty.crack',{});return'crack'}
  s.mood=clamp((s.mood||0)+1,0,100);const need=ptyLive().filter(m=>m!==s&&!m.mug).sort((a,b)=>((s.rel[b.id]||0)-(s.rel[a.id]||0)));
  if(need.length){const to=need[0];to.mug=1;to.mood=clamp((to.mood||0)+2,0,100);bond([s,to],3);P.n++;radio('m:'+mercName(s),'pty.gift',{name:mercName(to)});return'gift'}
  if(!s.mug){s.mug=1;P.n++;return'own'}
  P.n++;P.x=(P.x||0)+1;if(P.x%3===0){CAR.cr+=2;P.sold++;radio('m:'+mercName(s),'pty.sold',{cr:2});return'sold'}return'shelf'}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.ptyD===CAR.day)return;if(CAR.ptyD!==undefined)ptyDay();CAR.ptyD=CAR.day}}
function ptyHTML(){if(!CAR||!ptyLive().length)return'';const P=CAR.pty;
  if(!P)return'<div class="stat">'+th('pty.title')+' '+B(th('pty.buy')+' '+t('ui.cr',{cr:nf(3)}),()=>{ptyBuy();renderUI()},{k:'ptybuy'})+'</div>';
  const mg=ptyLive().filter(m=>m.mug).length;let h='<div class="stat">'+th('pty.have',{count:P.n})+' '+th('pty.mugs',{count:mg})+' '+th('pty.clay',{count:P.c});
  if(P.c<8)h+=' '+B(th('pty.more')+' '+t('ui.cr',{cr:nf(1)}),()=>{ptyClay();renderUI()},{k:'ptyclay'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+ptyHTML()}
