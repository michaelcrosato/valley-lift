// ---------------------------------------------------------------- fares: carry people between towns for money, with all their troubles
const FARE_W={family:20,trader:22,doctor:10,reporter:10,fugitive:12,pilgrim:14,wounded:12};
const fareSeats=h=>(h.fares||[]).reduce((a,f)=>a+f.n,0);
function fareKind(){let s=0;for(const k in FARE_W)s+=FARE_W[k];let x=Math.random()*s;for(const k in FARE_W){x-=FARE_W[k];if(x<=0)return k}return'trader'}
function makeFare(s){const towns=SITES.filter(x=>x.type==='town'&&x!==s&&!hostileTo(x.own));if(!towns.length)return null;const to=pick(towns),d=Math.hypot(to.x-s.x,to.z-s.z),k=fareKind();
  const n=k==='family'?2+(Math.random()*3|0):k==='pilgrim'?2+(Math.random()*4|0):1;let pay=Math.round(d*.35*(1+(n-1)*.5)*(k==='fugitive'?3:k==='wounded'?2:k==='pilgrim'?.5:1)/10)*10+150;
  const wf=k==='fugitive'?pick(FACS.filter(f=>f!=='relief')):null;return{id:uid(),k,n,from:s.id,to:to.id,pay,wf,t:Math.round(d/35+(k==='wounded'?120:300))}}
function fareBoard(s){CAR.fareb=CAR.fareb||{};let b=CAR.fareb[s.id];if(!b||b.day!==CAR.day){b={day:CAR.day,list:[]};for(let i=0;i<3;i++){const f=makeFare(s);if(f)b.list.push(f)}CAR.fareb[s.id]=b}return b}
function freeSeats(h){return h.S.seats-paxN(h)-h.crates*CRATE_SEATS}
function takeFare(s,id){const h=HL,b=fareBoard(s),f=b.list.find(x=>x.id===id);if(!f||!h||!h.alive)return'none';if(freeSeats(h)<f.n)return'seats';
  b.list=b.list.filter(x=>x!==f);h.fares=h.fares||[];h.fares.push(f);fareMarks();radio('pilot','pilot.fare_on',{place:siteName(f.to)});return''}
function fareMarks(){if(!G)return;G.marks=(G.marks||[]).filter(m=>!m.fare).concat((HL&&HL.fares||[]).map(f=>{const s=SITE[f.to];return{x:s.x,z:s.z,k:'mark.fare',fare:f.id}}))}
function fareWho(f){return t('fare.k.'+f.k,{count:f.n})}
function updFares(dt){const h=HL;if(!h||!h.fares||!h.fares.length)return;
  if(!h.alive){h.fares=[];fareMarks();return}
  for(const f of h.fares.slice()){f.t-=dt;
    if(f.k==='wounded'&&f.t<-60){h.fares=h.fares.filter(x=>x!==f);moodAll(-3);logE('log.fare_died');radio('pilot','pilot.fare_died');fareMarks();continue}
    const s=SITE[f.to];if(!landedOK(h)||Math.hypot(s.x-h.x,s.z-h.z)>s.ro+40)continue;
    h.fares=h.fares.filter(x=>x!==f);fareMarks();fareDone(f,s)}
  if(landedOK(h))for(const f of h.fares.slice()){if(!f.wf)continue;const s=SITES.find(x=>x.type==='town'&&x.own===f.wf&&Math.hypot(x.x-h.x,x.z-h.z)<x.ro+40);
    if(s){h.fares=h.fares.filter(x=>x!==f);fareMarks();const fine=Math.min(CAR.cr,500+f.pay);money(-fine);addRep(f.wf,-10);logE('log.fare_caught',{fac:facName(f.wf),cr:nf(fine)});radio('fac:'+f.wf,'fac.fare_caught')}}}
function fareDone(f,s){const late=f.t<0,pay=Math.round(f.pay*(late?.5:1)*callK('ferryman')/10)*10;money(pay);CAR.st.fares=(CAR.st.fares||0)+1;
  logE('log.fare_done',{who:fareWho(f),place:siteName(s.id),cr:nf(pay)});radio('pilot',late?'pilot.fare_late':'pilot.fare_done',{place:siteName(s.id)});
  if(s.own&&s.own!=='you'&&FAC[s.own])addRep(s.own,f.k==='doctor'?3:1,true);
  if(f.k==='doctor'&&CAR.tw&&CAR.tw[s.id])CAR.tw[s.id].unrest=Math.max(0,CAR.tw[s.id].unrest-12);
  if(f.k==='reporter')deed('dare',1);if(f.k==='pilgrim'||f.k==='wounded'||f.k==='family')deed('mercy',1);
  if(f.k==='fugitive'){deed('greed',1);addRep(f.wf,-4,true)}
  if(f.k==='trader'&&Math.random()<.35){const R=typeof makeRum==='function'&&makeRum(s,'cache');if(R&&(CAR.rum||[]).length<3){addRum(R);radio('ops','ops.fare_tip')}}
  saveCareer()}
function fareHTML(s){const h=HL;if(!h||!h.alive||h.kind==='car')return'';const b=fareBoard(s),free=freeSeats(h);
  return`<h3>${th('fare.title')}</h3><p class="small dim">${th('fare.note',{count:Math.max(0,free)})}</p><div class="grid2">`+(b.list.map(f=>`<div class="item"><div class="tags"><b>${esc(fareWho(f))}</b>${chip(th('fare.to',{place:siteName(f.to)}))}${chip(th('ui.cr',{cr:nf(f.pay)}),'#9effb0')}</div>
    <p class="small">${th('fare.d.'+f.k,{fac:f.wf?facName(f.wf):''})}</p><div class="tags">${chip(th('fare.time',{s:nf(f.t)}),f.k==='wounded'?'#ff7a6a':'#d9ddd2')}${chip(th('m.seats',{n:f.n}))}</div>
    ${B(th('fare.take'),()=>{const r=takeFare(s,f.id);if(r==='seats')toast(t('fare.seats'),'bad');renderUI()},{cls:'primary',off:free<f.n,k:'fare'+f.id})}</div>`).join('')||`<p class="dim">${th('fare.none')}</p>`)+'</div>'}
function aboardHTML(){const h=HL;if(!h||!h.fares||!h.fares.length)return'';
  return`<h3>${th('fare.aboard',{count:fareSeats(h)})}</h3><div class="grid2">`+h.fares.map(f=>`<div class="item"><b>${esc(fareWho(f))}</b> ${chip(th('fare.to',{place:siteName(f.to)}))}${chip(f.t>0?th('fare.time',{s:nf(f.t)}):th('fare.overdue'),f.t>0?'#d9ddd2':'#ff7a6a')}</div>`).join('')+'</div>'}
{const mk=TAB.market;TAB.market=()=>{const h=mk();if(!G.market||!h)return h;return h+fareHTML(SITE[G.market.site])}}
