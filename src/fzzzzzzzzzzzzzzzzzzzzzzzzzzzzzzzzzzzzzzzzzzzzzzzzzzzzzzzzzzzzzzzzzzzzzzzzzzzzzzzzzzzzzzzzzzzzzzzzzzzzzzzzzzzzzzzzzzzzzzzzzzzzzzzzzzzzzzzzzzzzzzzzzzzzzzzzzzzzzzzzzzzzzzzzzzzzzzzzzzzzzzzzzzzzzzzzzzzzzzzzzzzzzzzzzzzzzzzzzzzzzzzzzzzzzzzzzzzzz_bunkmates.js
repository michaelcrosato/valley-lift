// Round 660: bunkmates. The crew sleep two to a room. Every other night each pair grows a little closer just from sharing the space, a homesick crewmate sleeps better beside a storyteller, but a hothead is hard to share with (a veteran can put up with it) and two people who already dislike each other make each other miserable. A loner left without a bunkmate is glad of it. You can reassign the rooms once a week: put friends together, or shuffle everyone.
function bnkAll(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok'||m.st==='hurt')}
function bnkUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function bnkRel(a,b,n){a.rel[b.id]=clamp((a.rel[b.id]||0)+n,-100,100)}
function bnkMate(m){if(!m||!m.bnkW)return null;return bnkAll().find(o=>o.id===m.bnkW)||null}
function bnkFill(){const L=bnkAll();for(const m of L)if(m.bnkW&&!bnkMate(m))m.bnkW=null;const free=L.filter(m=>!m.bnkW);
  for(let i=0;i+1<free.length;i+=2){free[i].bnkW=free[i+1].id;free[i+1].bnkW=free[i].id}}
function bnkPair(mode,rolls){if(!CAR)return false;const d=CAR.day||0;if(CAR.bnkT!==undefined&&d-CAR.bnkT<7)return false;let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();
  const L=bnkAll();for(const m of L)m.bnkW=null;
  if(mode==='friends'){const left=L.slice();while(left.length>1){let best=null,bs=-1e9;for(let i=0;i<left.length;i++)for(let j=i+1;j<left.length;j++){const s=(left[i].rel[left[j].id]||0)+(left[j].rel[left[i].id]||0);if(s>bs){bs=s;best=[i,j]}}
      const a=left[best[0]],b=left[best[1]];a.bnkW=b.id;b.bnkW=a.id;left.splice(best[1],1);left.splice(best[0],1)}}
  else{const s=L.slice();for(let i=s.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[s[i],s[j]]=[s[j],s[i]]}for(let i=0;i+1<s.length;i+=2){s[i].bnkW=s[i+1].id;s[i+1].bnkW=s[i].id}}
  CAR.bnkT=d;return true}
function bnkDay(){if(!CAR)return'none';bnkFill();if((CAR.day||0)%2!==1)return'none';const res=[];const seen=new Set();
  for(const m of bnkAll()){if(seen.has(m))continue;const o=bnkMate(m);
    if(!o){if(m.quirk==='loner')bnkUp(m,1);seen.add(m);continue}seen.add(m);seen.add(o);const r={a:m,b:o,kind:'fine'};
    if((m.rel[o.id]||0)<-20||(o.rel[m.id]||0)<-20){bnkUp(m,-1);bnkUp(o,-1);r.kind='sour'}
    else{bnkRel(m,o,1);bnkRel(o,m,1);
      for(const [x,y] of [[m,o],[o,m]]){if(x.quirk==='homesick'&&y.quirk==='storyteller'){bnkUp(x,1);r.kind='cosy'}
        if(x.quirk==='hothead'&&y.quirk!=='veteran'){bnkUp(y,-1);bnkRel(y,x,-2);r.kind='clash'}}}
    res.push(r)}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.bnkD===CAR.day)return;if(CAR.bnkD!==undefined)bnkDay();CAR.bnkD=CAR.day}}
function bnkHTML(){if(!CAR)return'';const L=bnkAll();if(L.length<2)return'';const pairs=L.filter(m=>bnkMate(m)).length/2|0;const d=CAR.day||0;const can=CAR.bnkT===undefined||d-CAR.bnkT>=7;
  let s=th('bnk.n',{count:pairs});
  if(can)s+=' '+B(th('bnk.friends'),()=>{bnkPair('friends');renderUI()},{k:'bnkF'})+' '+B(th('bnk.shuffle'),()=>{bnkPair('shuffle');renderUI()},{k:'bnkS'});
  else s+=' '+th('bnk.wait',{count:7-(d-CAR.bnkT)});
  return'<div class="stat">'+s+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+bnkHTML()}
