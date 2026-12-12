// ---------------------------------------------------------------- protection: guard a town for a fee, honestly or with a threat, and answer when raiders come
const PROT_MAX=3,PROT_EVERY=5;
const protList=()=>CAR?(CAR.guard=CAR.guard||[]):[];
const protFee=(s,racket)=>Math.round((400+s.ro*3)*(racket?1.6:1)/50)*50;
function protOffer(s,racket){const L=protList();if(!s||s.type!=='town'||s.own==='you')return'no';if(L.some(p=>p.site===s.id))return'have';if(L.length>=PROT_MAX)return'full';if(hostileTo(s.own))return'host';
  if(!racket&&(rep(s.own)<10||Math.random()<.3)){ldrOp(s.own,-1);return'refused'}
  L.push({id:uid(),site:s.id,racket:!!racket,fee:protFee(s,racket),day:CAR.day,threat:null,kept:0});
  if(racket){addRep(s.own,-6,true);ldrMem(s.own,'mem.racket',{place:siteName(s.id)});deed('greed',1);deed('ruth',1)}else deed('honor',1);
  logE(racket?'log.prot_racket':'log.prot_deal',{place:siteName(s.id)});saveCareer();return'ok'}
function protEnd(id,why){const P=protList().find(x=>x.id===id);if(!P)return;CAR.guard=protList().filter(x=>x!==P);G&&(G.marks=(G.marks||[]).filter(m=>m.prot!==id));
  if(why)logE('log.prot_'+why,{place:siteName(P.site)})}
function protThreat(P){const s=SITE[P.site];if(!s||!G)return;const fs=FACS.filter(f=>FAC[f]&&f!==s.own&&f!=='relief');const f=pick(fs);if(!f)return;const a0=rnd(0,TAU);
  for(let i=0;i<5;i++){const a=a0+rnd(-.6,.6),d=rnd(180,260);let x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1){x=s.x+i*4;z=s.z+s.ro+40}
    const e=infantry(x,z,'e',null);e.fac=f;e.hunt=1;e.btyG=1;e.grp='prot'+P.id;G.ents.push(e)}
  P.threat={until:CAR.day+1};G.marks=(G.marks||[]).concat([{x:s.x,z:s.z,k:'mark.prot',prot:P.id}]);radio('ops','ops.prot_threat',{place:siteName(s.id)})}
const protAlive=P=>G?G.ents.filter(e=>e.grp==='prot'+P.id&&e.hp>0).length:0;
function protDay(){for(const P of protList().slice()){const s=SITE[P.site];if(!s||s.own==='you'||hostileTo(s.own)){protEnd(P.id,'over');continue}
    if(P.threat&&CAR.day>P.threat.until){if(protAlive(P)>0){if(G)G.ents=G.ents.filter(e=>e.grp!=='prot'+P.id);addRep(s.own,-5,true);ldrMem(s.own,'mem.prot_failed',{place:siteName(s.id)});protEnd(P.id,'failed');continue}P.threat=null}
    if((CAR.day-P.day)%PROT_EVERY===0&&CAR.day>P.day){money(P.fee);logE('log.prot_paid',{place:siteName(s.id),cr:nf(P.fee)})}
    if(P.racket)addRep(s.own,-.5,true);
    if(!P.threat&&G&&Math.random()<.18)protThreat(P)}}
function updProtect(dt){const L=CAR&&CAR.guard;if(!L||!L.length||!G)return;for(const P of L)if(P.threat&&P.threat.seen!==1&&protAlive(P)===0&&G.ents.some(e=>e.grp==='prot'+P.id)){
    P.threat.seen=1;P.threat=null;P.kept++;const s=SITE[P.site];const cr=Math.round(P.fee*.5/50)*50;money(cr);addRep(s.own,P.racket?1:3,true);ldrOp(s.own,P.racket?0:2);deed('mercy',P.racket?0:1);
    G.marks=(G.marks||[]).filter(m=>m.prot!==P.id);G.ents=G.ents.filter(e=>e.grp!=='prot'+P.id||e.hp>0);radio('ops','ops.prot_saved',{place:siteName(s.id),cr:nf(cr)});logE('log.prot_saved',{place:siteName(s.id)})}}
function protHTML(s){if(!s||s.type!=='town'||s.own==='you')return'';const P=protList().find(x=>x.site===s.id);let h=`<h3>${th('prot.title')}</h3>`;
  if(P){const nx=PROT_EVERY-((CAR.day-P.day)%PROT_EVERY);h+=`<p>${th(P.racket?'prot.have_racket':'prot.have',{cr:nf(P.fee)})} ${th('prot.next',{count:nx})}</p><div class="tags">${P.threat?chip(th('prot.threat'),'#ff7a6a'):''}${P.kept?chip(th('prot.kept',{count:P.kept}),'#7dffa0'):''}</div>`+
    B(th('prot.end'),()=>{protEnd(P.id,'ended');renderUI()},{k:'pend'});return h}
  h+=`<p class="small dim">${th('prot.note')}</p><div class="row">`+B(th('prot.fair',{cr:nf(protFee(s,false))}),()=>{const r=protOffer(s,false);toast(t('prot.t_'+r,{fac:facName(s.own)}),r==='ok'?'good':'bad');renderUI()},{k:'pfair',off:hostileTo(s.own)})+
    B(th('prot.racket',{cr:nf(protFee(s,true))}),()=>{const r=protOffer(s,true);toast(t('prot.t_'+r,{fac:facName(s.own)}),r==='ok'?'good':'bad');renderUI()},{k:'prack',off:hostileTo(s.own)})+'</div>';return h}
{const mk=TAB.market;TAB.market=()=>{const h=mk();if(!G.market||!h)return h;return h+protHTML(SITE[G.market.site])}}
