// ---------------------------------------------------------------- defectors: an officer wants out, and their own side will shoot the helicopter that takes them
const defOf=()=>CAR&&CAR.def||null;
function defOffer(f){if(defOf())return null;f=f||pick(FACS.filter(x=>FAC[x]&&ownSites(x).length));if(!f)return null;const to=pick(FACS.filter(x=>x!==f&&FAC[x]));if(!to)return null;
  const s=pick(ownSites(f).filter(x=>x.type!=='town'))||pick(ownSites(f));if(!s)return null;const p=landSpot(s.x,s.z,rnd(320,520));if(!p)return null;
  const m=genMerc();m.lvl=Math.max(m.lvl,CAR.pilot.lvl+2);addDecision('defector',{fac:facName(f),to:facName(to),place:siteName(s.id),name:mercName(m)},{f,to,site:s.id,x:p.x,z:p.z,m},['yes','no']);return f}
EVR.defector=(o,d)=>{if(o!=='yes'||defOf())return;CAR.def={f:d.f,to:d.to,site:d.site,x:d.x,z:d.z,m:d.m,due:CAR.day+2,aboard:0};defMarks();radio('ops','ops.def_go',{name:mercName(d.m)})};
function defMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.def);const D=defOf();if(D&&!D.aboard)G.marks.push({x:D.x,z:D.z,k:'mark.def',def:1})}
function defEnd(k,v){const D=defOf();if(!D)return;CAR.def=null;defMarks();if(G)for(const e of G.ents)if(e.grp==='def')e.hunt=0;logE('log.def_'+k,Object.assign({name:mercName(D.m)},v||{}));saveCareer()}
function defDay(){const D=defOf();if(!D){if(CAR.day>6&&CAR.day%10===7&&Math.random()<.6)defOffer();return}
  if(!D.aboard&&CAR.day>D.due){addRep(D.to,-2,true);defEnd('lost',{fac:facName(D.f)})}}
function updDefect(dt){const D=defOf();if(!D||!G)return;if(G.defMk!==G.ents){G.defMk=G.ents;defMarks()}}
function defPay(){return Math.round((2000+CAR.pilot.lvl*250)/50)*50}
function defAction(h){const D=defOf();if(!D||!landedOK(h))return null;
  if(!D.aboard){if(Math.hypot(D.x-h.x,D.z-h.z)>70)return null;return{k:'act.def_take',v:{name:mercName(D.m)},fn:()=>{D.aboard=1;defMarks();
    for(let i=0;i<4;i++){const a=rnd(0,TAU),e=infantry(D.x+Math.cos(a)*rnd(140,220),D.z+Math.sin(a)*rnd(140,220),'e',null);e.fac=D.f;e.hunt=1;e.btyG=1;e.grp='def';G.ents.push(e)}
    addRep(D.f,-6,true);ldrMem(D.f,'mem.def_took',{name:mercName(D.m)});radio('ops','ops.def_aboard',{name:mercName(D.m)});saveCareer()}}}
  const near=SITES.filter(s=>Math.hypot(s.x-h.x,s.z-h.z)<180);
  const tw=near.find(s=>s.own===D.to);if(tw)return{k:'act.def_deliver',v:{name:mercName(D.m),fac:facName(D.to)},fn:()=>{const pay=defPay();money(pay);addRep(D.to,8,true);addRep(D.f,-4,true);drelAdd(D.to,D.f,-.1);
    gainItem(rollItem(CAR.pilot.lvl,{r:3}));deed('honor',1);ldrMem(D.to,'mem.def_brought',{name:mercName(D.m)});defEnd('delivered',{fac:facName(D.to),cr:nf(pay)})}};
  if(near.some(s=>s===SITE.base))return{k:'act.def_base',v:{name:mercName(D.m)},fn:()=>addDecision('def_fate',{name:mercName(D.m),fac:facName(D.f),to:facName(D.to),cr:nf(Math.round(defPay()*.6/50)*50)},{id:D.m.id},['keep','sell','free'])};
  return null}
EVR.def_fate=(o,d)=>{const D=defOf();if(!D||D.m.id!==d.id||!D.aboard)return;
  if(o==='keep'){const m=D.m;m.fee=0;m.loy=50;m.hist.push({d:CAR.day,k:'hist.defected',v:{fac:facName(D.f)}});CAR.cands.unshift(m);addRep(D.to,-4,true);defEnd('kept')}
  else if(o==='sell'){const c=Math.round(defPay()*.6/50)*50;money(c);addRep(D.f,8,true);addRep(D.to,-8,true);deed('ruth',2);deed('greed',1);ldrMem(D.to,'mem.def_sold',{name:mercName(D.m)});defEnd('sold',{fac:facName(D.f),cr:nf(c)})}
  else{deed('mercy',1);addRep(D.to,-2,true);defEnd('freed')}};
{const cr=crash;crash=function(h,why){const D=defOf();const was=h&&h.alive;const r=cr.apply(this,arguments);if(was&&D&&D.aboard&&h===HL){if(Math.random()<.5)defEnd('died');else{addRep(D.f,2,true);defEnd('taken',{fac:facName(D.f)})}}return r}}
function defHTML(){const D=defOf();if(!D)return'';return `<h3>${th('def.title')}</h3><div class="item"><p>${th(D.aboard?'def.aboard':'def.wait',{name:mercName(D.m),fac:facName(D.f),to:facName(D.to),place:siteName(D.site),count:Math.max(0,D.due-CAR.day)})}</p>${D.aboard?`<p class="small">${th('def.how',{to:facName(D.to)})}</p>`:''}</div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+defHTML()}
