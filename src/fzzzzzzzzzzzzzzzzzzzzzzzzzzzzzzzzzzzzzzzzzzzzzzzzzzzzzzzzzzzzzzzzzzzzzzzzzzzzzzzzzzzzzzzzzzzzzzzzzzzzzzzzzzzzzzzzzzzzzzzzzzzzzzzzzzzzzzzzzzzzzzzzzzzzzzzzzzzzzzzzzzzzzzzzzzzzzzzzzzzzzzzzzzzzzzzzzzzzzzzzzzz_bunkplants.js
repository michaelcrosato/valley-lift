// Round 626: bunk plants. A tray of pot plants from town gives everyone a bit of green by their bunk. People water their own, but while someone is hurt or away on leave, it falls to whichever crewmate likes them most, if anyone likes them enough to bother. Four dry days and the plant dies. Coming back to a plant a friend kept alive is a small kindness that brings them closer; coming back to a dead one stings.
function bplAll(){return(CAR&&CAR.crew||[]).filter(m=>m.st!=='dead')}
function bplBuy(){if(!CAR)return false;const need=bplAll().filter(m=>!m.plant);if(!need.length)return false;if(!canPay(2)){toast(t('bpl.broke'),'bad');return false}CAR.cr-=2;for(const m of need){m.plant=1;m.pDry=0}CAR.bpl=1;return true}
function bplDay(){if(!CAR||!CAR.bpl)return'none';const all=bplAll(),ok=all.filter(m=>m.st==='ok');const res={kept:0,dry:0,died:0,back:0};
  for(const m of all){
    if(m.st==='ok'){if(m.bplAway){m.bplAway=0;res.back++;if(m.bplDead){m.bplDead=0;m.mood=clamp((m.mood||0)-2,0,100);radio('m:'+mercName(m),'bpl.dead',{})}
        else if(m.bplBy){const f=ok.find(x=>x.id===m.bplBy);if(f){m.rel[f.id]=clamp((m.rel[f.id]||0)+3,-100,100);m.mood=clamp((m.mood||0)+1,0,100);radio('m:'+mercName(m),'bpl.thanks',{name:mercName(f)})}}m.bplBy=null}
      if(m.plant)m.pDry=0;continue}
    m.bplAway=1;if(!m.plant)continue;
    const f=ok.filter(x=>(x.rel[m.id]||0)>=10).sort((a,b)=>(b.rel[m.id]||0)-(a.rel[m.id]||0))[0];
    if(f){m.pDry=0;m.bplBy=f.id;res.kept++;continue}
    m.pDry=(m.pDry||0)+1;res.dry++;if(m.pDry>=4){m.plant=0;m.bplDead=1;m.bplBy=null;res.died++}}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.bplD===CAR.day)return;if(CAR.bplD!==undefined)bplDay();CAR.bplD=CAR.day}}
function bplHTML(){if(!CAR)return'';const all=bplAll();if(!all.length)return'';const have=all.filter(m=>m.plant).length,need=all.length-have;
  let h='<div class="stat">'+(CAR.bpl?th('bpl.have',{count:have}):th('bpl.title'));if(need)h+=' '+B(th('bpl.buy')+' '+t('ui.cr',{cr:nf(2)}),()=>{bplBuy();renderUI()},{k:'bplbuy'});return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+bplHTML()}
