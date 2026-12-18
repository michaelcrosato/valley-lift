// Round 644: snack stashes. Cooks and greedy crewmates squirrel away a little stash of snacks in their lockers, up to three treats. Every third day a joker or greedy crewmate may raid someone else's stash, preferring the one they like least: a treat for the raider, and if the owner catches them the owner sulks and thinks much less of them. A pious crewmate or a cook shares from their stash with their best friend every fourth day. A tin lockbox for the mess stops the raids, and a raider who finds it locked goes away grumpy.
function snsLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function snsUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function snsBuy(){if(!CAR||CAR.snsBox)return false;if(!canPay(1)){toast(t('sns.broke'),'bad');return false}CAR.cr-=1;CAR.snsBox=1;return true}
function snsDay(rolls){if(!CAR)return'none';const d=CAR.day||0;const ok=snsLive();if(ok.length<2)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const res={add:[],share:[]};
  if(d%2===0)for(const m of ok)if((m.quirk==='cook'||m.trait==='greedy')&&(m.snsN||0)<3){m.snsN=(m.snsN||0)+1;res.add.push(m)}
  if(d%3===1)for(const r of ok){if(r.quirk!=='joker'&&r.trait!=='greedy')continue;if(R()>=.4)continue;
    const vs=ok.filter(v=>v!==r&&(v.snsN||0)>0).sort((a,b)=>(r.rel[a.id]||0)-(r.rel[b.id]||0));const v=vs[0];if(!v)continue;
    if(CAR.snsBox){snsUp(r,-1);res.raid={r,v,locked:true};break}
    v.snsN--;snsUp(r,1);const caught=R()<.5;if(caught){v.rel[r.id]=clamp((v.rel[r.id]||0)-3,-100,100);snsUp(v,-1);radio('m:'+mercName(v),'sns.caught',{name:mercName(r)})}
    res.raid={r,v,caught};break}
  if(d%4===0)for(const g of ok){if(g.quirk!=='pious'&&g.quirk!=='cook')continue;if((g.snsN||0)<1)continue;
    let f=null,fv=19;for(const o of ok)if(o!==g&&(g.rel[o.id]||0)>fv){fv=g.rel[o.id];f=o}if(!f)continue;
    g.snsN--;snsUp(f,2);f.rel[g.id]=clamp((f.rel[g.id]||0)+2,-100,100);res.share.push([g,f])}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.snsD===CAR.day)return;if(CAR.snsD!==undefined)snsDay();CAR.snsD=CAR.day}}
function snsHTML(){if(!CAR)return'';const ok=snsLive();const n=ok.reduce((s,m)=>s+(m.snsN||0),0);if(!n&&!CAR.snsBox)return'';let h='<div class="stat">'+th('sns.count',{count:n});
  if(!CAR.snsBox)h+=' '+B(th('sns.buy')+' '+t('ui.cr',{cr:nf(1)}),()=>{snsBuy();renderUI()},{k:'snsB'});else h+=' '+th('sns.locked');return h+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+snsHTML()}
