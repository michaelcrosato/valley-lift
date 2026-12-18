// Round 659: secret admirers. A romantic crewmate quietly takes a shine to the crewmate they like best and starts leaving unsigned notes under their bunk, every third day. Each note brightens the reader's day, though a joker on the crew may spot it and tease them for it. After three notes the writer owns up: if the feeling is shared, both are thrilled and much closer; if not, the writer is let down gently and the reader is at least flattered.
function admLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function admUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function admRel(a,b,n){a.rel[b.id]=clamp((a.rel[b.id]||0)+n,-100,100)}
function admDay(rolls){if(!CAR)return'none';if((CAR.day||0)%3!==2)return'none';let k=0;const R=()=>rolls?rolls[(k++)%rolls.length]:Math.random();const L=admLive();const res=[];
  for(const m of L){if(m.quirk!=='romantic'||m.admDone)continue;
    let to=m.admT?L.find(o=>o.id===m.admT):null;
    if(!to){to=L.filter(o=>o!==m&&(m.rel[o.id]||0)>=20).sort((a,b)=>(m.rel[b.id]||0)-(m.rel[a.id]||0))[0];if(!to)continue;m.admT=to.id;m.admC=0}
    admUp(to,1);m.admC=(m.admC||0)+1;const r={m,to,teased:null,end:null};
    const jk=L.find(o=>o!==m&&o!==to&&o.quirk==='joker');if(jk&&to.quirk!=='joker'&&R()<.3){admUp(to,-1);r.teased=jk}
    if(m.admC>=3){m.admDone=true;
      if((to.rel[m.id]||0)>=20){admUp(m,3);admUp(to,3);admRel(m,to,5);admRel(to,m,5);(m.hist=m.hist||[]).push({d:CAR.day||0,k:'hist.adm_match',v:{name:mercName(to)}});CAR.admM=(CAR.admM||0)+1;radio('m:'+mercName(to),'adm.yes',{name:mercName(m)});r.end='match'}
      else{admUp(m,-2);admRel(to,m,1);r.end='kind'}}
    res.push(r)}
  return res}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.admD===CAR.day)return;if(CAR.admD!==undefined)admDay();CAR.admD=CAR.day}}
function admHTML(){if(!CAR)return'';const L=admLive();const w=L.find(m=>m.quirk==='romantic'&&!m.admDone&&m.admT&&(m.admC||0)>0);const to=w&&L.find(o=>o.id===w.admT);let s='';
  if(to)s+=th('adm.now',{name:mercName(to)});if(CAR.admM)s+=(s?' ':'')+th('adm.n',{count:CAR.admM});return s?'<div class="stat">'+s+'</div>':''}
{const cr=TAB.crew;TAB.crew=()=>cr()+admHTML()}
