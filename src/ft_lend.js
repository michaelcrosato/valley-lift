// ---------------------------------------------------------------- your money on the street: people ask you for loans, and some of them do not pay back
const LEND_W={merchant:1,farmer:1,crew:.6,faction:.5};const LEND_RISK={merchant:.2,farmer:.35,crew:.15,faction:.1};
const lendOf=()=>CAR?(CAR.lend=CAR.lend||{asks:[],out:[],next:2}):null;
function lendAsk(k){const L=lendOf();k=k||wpick(LEND_W);const lvl=CAR.pilot.lvl;const a={id:uid(),k,day:CAR.day,rate:+(1.15+Math.random()*.25).toFixed(2),days:5+(Math.random()*6|0),risk:LEND_RISK[k]+Math.random()*.15};
  if(k==='crew'){const m=pick(CAR.crew.filter(m=>m.st!=='dead'&&!m.away));if(!m)return null;a.m=m.id;a.amt=Math.round((300+m.wage*3)/50)*50}
  else if(k==='faction'){a.f=pick(FACS.filter(f=>f!=='relief'&&standing(f)!=='hostile'));if(!a.f)return null;a.amt=Math.round((5000+lvl*800)/100)*100}
  else{const s=pick(towns());a.site=s.id;a.amt=Math.round((800+lvl*250)*(k==='farmer'?.6:1)/50)*50}
  a.n1=pick(NAMES1);a.n2=pick(NAMES2);L.asks.push(a);if(L.asks.length>4)L.asks.shift();return a}
const lendWho=a=>a.k==='crew'?(crewById(a.m)?mercName(crewById(a.m)):tn(a.n1)):a.k==='faction'?facName(a.f):tn(a.n1)+' '+tn(a.n2);
const lendOwner=a=>a.site?SITE[a.site]&&SITE[a.site].own:a.f;
function lendGive(id){const L=lendOf();const a=L.asks.find(x=>x.id===id);if(!a)return'';if(!canPay(a.amt))return'cr';money(-a.amt);L.asks=L.asks.filter(x=>x!==a);
  a.due=CAR.day+a.days;a.owe=Math.round(a.amt*a.rate/10)*10;a.st='out';L.out.push(a);const m=a.m&&crewById(a.m);if(m)m.loy=clamp((m.loy||40)+10,0,100);logE('log.lend_gave',{who:lendWho(a),cr:nf(a.amt)});saveCareer();return'ok'}
function lendDay(){const L=lendOf();if(CAR.day>=L.next){L.next=CAR.day+2+(Math.random()*3|0);lendAsk();if(Math.random()<.4)lendAsk()}
  L.asks=L.asks.filter(a=>CAR.day-a.day<6);
  for(const a of L.out.slice()){
    if(a.st==='out'&&CAR.day>=a.due){if(a.m&&!crewById(a.m)){a.st='late';a.late=CAR.day;continue}
      if(Math.random()>a.risk){money(a.owe);L.out=L.out.filter(x=>x!==a);const o=lendOwner(a);if(o&&FAC[o])addRep(o,a.k==='faction'?4:1,true);deed('honor',1);logE('log.lend_paid',{who:lendWho(a),cr:nf(a.owe)})}
      else{a.st='late';a.late=CAR.day;logE('log.lend_late',{who:lendWho(a),cr:nf(a.owe)});radio('ops','ops.lend_late',{who:lendWho(a)})}}
    else if(a.st==='late'&&CAR.day-a.late>=10){L.out=L.out.filter(x=>x!==a);logE('log.lend_gone',{who:lendWho(a)})}}}
function lendForgive(id){const L=lendOf();const a=L.out.find(x=>x.id===id);if(!a)return;L.out=L.out.filter(x=>x!==a);deed('mercy',2);const o=lendOwner(a);if(o&&FAC[o])addRep(o,3,true);
  const m=a.m&&crewById(a.m);if(m){m.loy=clamp((m.loy||40)+25,0,100);m.mood=clamp(m.mood+15,0,100)}logE('log.lend_forgave',{who:lendWho(a)});saveCareer()}
function lendSell(id){const L=lendOf();const a=L.out.find(x=>x.id===id);if(!a)return;L.out=L.out.filter(x=>x!==a);money(Math.round(a.owe*.45/10)*10);deed('greed',1);logE('log.lend_sold',{who:lendWho(a)});saveCareer()}
// collecting by hand: crew pay out of their wages, everyone else you have to go and see
function lendCollect(a){const L=lendOf();L.out=L.out.filter(x=>x!==a);const cr=Math.round(a.owe*.8/10)*10;money(cr);deed('ruth',1);const o=lendOwner(a);if(o&&FAC[o])addRep(o,a.k==='faction'?-8:-4,true);
  const m=a.m&&crewById(a.m);if(m){m.mood=clamp(m.mood-20,0,100);m.loy=clamp((m.loy||40)-15,0,100)}if(a.f)ldrMem(a.f,'mem.lend_collected',{cr:nf(cr)});logE('log.lend_collected',{who:lendWho(a),cr:nf(cr)});saveCareer()}
function lendAction(h){if(!CAR||!CAR.lend||!landedOK(h))return null;for(const a of CAR.lend.out){if(a.st!=='late'||a.m)continue;const s=a.site?SITE[a.site]:ownSites(a.f)[0];if(!s||Math.hypot(s.x-h.x,s.z-h.z)>160)continue;
    return{k:'act.lend_collect',v:{who:lendWho(a)},fn:()=>lendCollect(a)}}return null}
function lendHTML(){const L=CAR.lend;if(!L||!L.asks.length&&!L.out.length)return'';const re=()=>renderUI();let h=`<h3>${th('lend.title')}</h3>`;
  for(const a of L.asks)h+=`<div class="item"><b>${th('lend.ask.'+a.k,{who:lendWho(a),place:a.site?siteName(a.site):''})}</b><p class="small">${th('lend.terms',{cr:nf(a.amt),owe:nf(Math.round(a.amt*a.rate/10)*10),count:a.days})}</p>`+
    B(th('lend.give',{cr:nf(a.amt)}),()=>{const r=lendGive(a.id);if(r==='cr')toast(t('ui.need_cr',{cr:nf(a.amt)}),'bad');re()},{k:'lnd'+a.id,off:!canPay(a.amt)})+'</div>';
  for(const a of L.out){h+=`<div class="item"><b>${esc(lendWho(a))}</b><p class="small">${a.st==='late'?th('lend.late',{cr:nf(a.owe)}):th('lend.out',{owe:nf(a.owe),cr:nf(a.owe),count:Math.max(0,a.due-CAR.day)})}</p>`;
    if(a.st==='late'){h+=B(th('lend.forgive'),()=>{lendForgive(a.id);re()},{k:'lfg'+a.id})+B(th('lend.sell',{cr:nf(Math.round(a.owe*.45/10)*10)}),()=>{lendSell(a.id);re()},{k:'lsl'+a.id});
      if(a.m)h+=B(th('lend.wages'),()=>{lendCollect(a);re()},{k:'lcl'+a.id});else h+=`<p class="small dim">${th('lend.go',{place:a.site?siteName(a.site):facName(a.f)})}</p>`}
    h+='</div>'}return h}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+lendHTML()}
