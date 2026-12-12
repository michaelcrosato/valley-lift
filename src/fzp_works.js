// ---------------------------------------------------------------- town works: fund and fly in the materials for a well, a clinic, a market hall, a school or a watchtower, and the town remembers
const WORKS={well:{need:{timber:4,parts:2},cr:800,price:{food:.85}},clinic:{need:{meds:6,timber:3,parts:2},cr:1500,price:{meds:.72}},
  hall:{need:{timber:6,parts:2,food:3},cr:1200,dues:120},school:{need:{timber:5,food:4,meds:2},cr:1000,recruit:1},tower:{need:{timber:4,parts:3,arms:2},cr:900,guard:1}};
const WORK_ORDER=['well','clinic','hall','school','tower'];
const worksOf=id=>{CAR.works=CAR.works||{};let w=CAR.works[id];if(!w){const k=pick(WORK_ORDER);w=CAR.works[id]={k,got:{},cr:0,done:[]}}return w};
function worksDone(id,k){const w=CAR&&CAR.works&&CAR.works[id];return!!(w&&w.done.includes(k))}
function worksLeft(w){const K=WORKS[w.k];if(!K)return{};const o={};for(const g in K.need){const r=K.need[g]-(w.got[g]||0);if(r>0)o[g]=r}return o}
function worksGive(id,g){const w=worksOf(id),H=holdOf(),left=worksLeft(w)[g]||0,n=Math.min(left,H[g]||0);if(n<=0)return 0;H[g]-=n;if(!H[g])delete H[g];w.got[g]=(w.got[g]||0)+n;worksCheck(id);saveCareer();return n}
function worksPay(id){const w=worksOf(id),K=WORKS[w.k];if(!K||w.cr>=K.cr)return'no';const n=K.cr-w.cr;if(!canPay(n))return'cash';money(-n);w.cr=K.cr;worksCheck(id);saveCareer();return'ok'}
function worksCheck(id){const w=worksOf(id),K=WORKS[w.k];if(!K||w.cr<K.cr||Object.keys(worksLeft(w)).length)return false;const s=SITE[id];w.done.push(w.k);const k=w.k;
  if(FAC[s.own])addRep(s.own,6,true);deed('mercy',1);addXP(80);CAR.worksN=(CAR.worksN||0)+1;logE('log.works_done',{what:t('works.k.'+k),place:siteName(id)});radio('pilot','pilot.works_done',{what:t('works.k.'+k),place:siteName(id)});
const rest=WORK_ORDER.filter(x=>!w.done.includes(x));w.k=rest.length?pick(rest):null;w.got={};w.cr=0;
  if(G){G.party={x:s.x,z:s.z,t:20}}return true}
{const f=midPrice;midPrice=function(s,g){let k=f(s,g);const w=CAR&&CAR.works&&s&&CAR.works[s.id];if(w)for(const d of w.done){const P=WORKS[d].price;if(P&&P[g])k*=P[g]}return k}}
function worksDay(){if(!CAR.works)return;let dues=0;for(const id in CAR.works){const w=CAR.works[id],s=SITE[id];if(!s)continue;
  if(w.done.includes('hall')&&!(FAC[s.own]&&hostileTo(s.own)))dues+=WORKS.hall.dues;
  if(w.done.includes('school')&&Math.random()<.18&&CAR.crew.length<crewCap()){const m=genMerc();m.lvl=(m.lvl||1)+1;addDecision('school_recruit',{name:mercName(m),place:siteName(id)},{m},['yes','no'])}}
  if(dues){money(dues);logE('log.works_dues',{cr:nf(dues)})}}
EVR.school_recruit=(o,d)=>{if(o!=='yes'||!d.m)return;if(CAR.crew.length>=crewCap()){toast(t('works.full'));return}const m=d.m;m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.hired'});CAR.crew.push(m);logE('log.works_recruit',{name:mercName(m)})};
function updTower(dt){if(!G||!CAR||!CAR.works)return;G.twT=(G.twT||0)-dt;if(G.twT>0)return;G.twT=3;G.marks=(G.marks||[]).filter(k=>!k.tw);const h=HL;if(!h||!h.alive)return;
  for(const id in CAR.works){if(!CAR.works[id].done.includes('tower'))continue;const s=SITE[id];if(!s||dist2(s,h)>2200*2200)continue;let x=0,z=0,n=0;
    for(const e of G.ents){if(!(e.hp>0)||!e.fac||!entHostile(e)||dist2(e,s)>700*700)continue;x+=e.x;z+=e.z;n++}
    if(n){G.marks.push({x:x/n,z:z/n,k:'mark.works_threat',tw:1});G.twSaid=G.twSaid||{};if(!G.twSaid[id]||G.twSaid[id]<G.t-90){G.twSaid[id]=G.t||0;radio('pilot','pilot.works_tower',{place:siteName(id),count:n})}}}}
function updWorks(dt){updTower(dt);const p=G&&G.party;if(!p)return;p.t-=dt;if(p.t<=0){G.party=null;return}if(Math.random()<dt*2.5){const a=rnd(0,TAU),r=rnd(10,60);emit(p.x+Math.cos(a)*r,terrH(p.x,p.z)+rnd(25,45),p.z+Math.sin(a)*r,rnd(-6,6),rnd(-2,4),rnd(-6,6),1.4,1.5,4,...pick([[1,.85,.3],[.4,.9,1],[1,.4,.5],[.6,1,.5]]),.9,1,.4)}}
function worksHTML(s){if(!s||s.type!=='town')return'';const w=worksOf(s.id);let h=`<div class="item"><b>${th('works.title',{place:siteName(s.id)})}</b>`;
  if(w.done.length)h+=`<p>${w.done.map(d=>chip(th('works.k.'+d),'#9effb0')).join(' ')}</p>`;
  if(!w.k)return h+`<p class="small">${th('works.all')}</p></div>`;
  const K=WORKS[w.k],left=worksLeft(w),H=holdOf();h+=`<p>${th('works.ask',{what:t('works.k.'+w.k)})} ${th('works.fx.'+w.k)}</p>`;
  for(const g in K.need){const got=w.got[g]||0,n=K.need[g];h+=`<p class="small">${goodName(g)}: ${got} / ${n}</p>${barH(got/n,'#ffd27a')}`;if(left[g]&&H[g])h+=B(th('works.give',{good:goodName(g),count:Math.min(left[g],H[g])}),()=>{worksGive(s.id,g);renderUI()},{k:'wkg_'+g})}
  h+=w.cr>=K.cr?`<p class="small">${th('works.paid')}</p>`:B(th('works.pay',{cr:nf(K.cr-w.cr)}),()=>{const r=worksPay(s.id);if(r==='cash')toast(t('works.cash'));renderUI()},{k:'wkc',off:!canPay(K.cr-w.cr)});
  if(!Object.keys(left).some(g=>H[g]))h+=`<p class="small">${th('works.bring')}</p>`;return h+'</div>'}
{const mk=TAB.market;TAB.market=()=>{const h=mk();if(!G.market||!h)return h;return h+worksHTML(SITE[G.market.site])}}
function worksPilot(){if(!CAR.worksN)return'';return`<div class="item"><b>${th('works.ptitle')}</b> ${chip(th('works.count',{count:CAR.worksN}),'#9effb0')}</div>`}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+worksPilot()}
