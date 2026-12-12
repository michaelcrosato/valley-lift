// ---------------------------------------------------------------- the valley's newspaper: what people read about you, and what money can make them read
const PAPER_K=['sos_saved','bty_alive','bty_bribe','pris_freed','rum_lost','pir_cash','pir_goods','pris_handed','sold_out','kept_cargo','claimed','taken','raid_beaten','raid_lost','tw_crushed',
  'leader_dead','race_crash','dip_peace','pact','rv_war','rv_heli','arc_end','rum_relic','bounty','died','wev_flood','wev_storm','wev_sick','banner','nm_new'];
const PAPER_FILL=8,PAPER_EVERY=3;
function paperOf(){if(!CAR)return null;return CAR.paper=CAR.paper||{no:0,day:-99,heads:[],ed:'none',since:CAR.day,bought:{}}}
function paperEd(){const N=ensureName();if(!N)return'none';const v=NM_AX.map(a=>[a,N[a]]).sort((a,b)=>b[1]-a[1]);return v[0][1]<3?'none':v[0][0]}
function printPaper(){const P=paperOf();if(!P)return null;const heads=[];
  if(P.next){for(const x of [].concat(P.next))heads.push(x);P.next=null}
  const seen=new Set();for(let i=CAR.log.length-1;i>=0&&heads.length<4;i--){const e=CAR.log[i];if(e.d<P.since)break;const k=e.k.slice(4);if(!PAPER_K.includes(k)||seen.has(k))continue;seen.add(k);heads.push({k:'paper.h.'+k,v:e.v})}
  let f=0;while(heads.length<3&&f++<6){const n=Math.random()*PAPER_FILL|0;if(!heads.some(h=>h.k==='paper.fill.'+n))heads.push({k:'paper.fill.'+n,v:{}})}
  P.no++;P.day=CAR.day;P.since=CAR.day;P.heads=heads;P.ed=paperEd();P.bought={};paperExposed();return P}
function paperDay(){const P=paperOf();if(!P)return;if(CAR.day-P.day>=PAPER_EVERY){printPaper();if(G)radio('ops','ops.paper',{n:P.no})}}
const PUFF_CR=800,SMEAR_CR=1000;
function paperPuff(){const P=paperOf();if(!P||P.bought.puff)return'done';if(!canPay(PUFF_CR))return'cr';money(-PUFF_CR);P.bought.puff=1;
  for(const f of FACS)if(FAC[f]&&!hostileTo(f))addRep(f,1.5,true);deed('dare',1);
  const ex=Math.random()<.2;P.next=[].concat(P.next||[],[{k:ex?'paper.h.bought':'paper.h.puff',v:{}}]);if(ex)P.exposed=1;return''}
function paperSmear(f){const P=paperOf();if(!P||P.bought.smear||!FAC[f])return'done';if(!canPay(SMEAR_CR))return'cr';money(-SMEAR_CR);P.bought.smear=1;
  for(const o of FACS)if(o!==f&&FAC[o])drelAdd(f,o,-.08);deed('ruth',1);P.next=[].concat(P.next||[],[{k:'paper.h.smear',v:{fac:facName(f)}}]);
  if(Math.random()<.2){addRep(f,-8,true);ldrMem(f,'mem.smear');ldrOp(f,-6);radio('ldr:'+f,'ldr.smear')}return''}
// a bought story that got found out costs you once the issue runs
function paperExposed(){const P=paperOf();if(P&&P.exposed&&P.heads.some(h=>h.k==='paper.h.bought')){P.exposed=0;for(const f of FACS)if(FAC[f])addRep(f,-2,true)}}
function paperHTML(){const P=paperOf();if(!P)return'';if(!P.no)return`<h3>${th('paper.title')}</h3><p class="small dim">${th('paper.none')}</p>`;
  const nm=CAR.pilot.name,ed=th('paper.ed.'+P.ed,{pilot:nm});
  let h=`<h3>${th('paper.title')}</h3><p class="small dim">${th('paper.issue',{n:P.no,day:P.day})}</p><div class="item">`+P.heads.map((x,i)=>`<p${i?'':' style="font-size:1.15em"'}><b>${th(x.k,Object.assign({pilot:nm},x.v))}</b></p>`).join('')+`<p class="small"><i>${ed}</i></p></div>`;
  h+=`<p class="small dim">${th('paper.buy_note')}</p><div class="row">`+B(th('paper.puff',{cr:nf(PUFF_CR)}),()=>{const r=paperPuff();toast(t(r===''?'paper.t_puff':r==='cr'?'ui.need_cr':'paper.t_done',{cr:nf(PUFF_CR)}),r===''?'good':'bad');renderUI()},{k:'ppuff',off:P.bought.puff||!canPay(PUFF_CR)})+'</div>';
  if(!P.bought.smear)h+=`<p class="small dim">${th('paper.smear_note',{cr:nf(SMEAR_CR)})}</p><div class="row">`+FACS.filter(f=>FAC[f]&&f!=='relief').map(f=>B(th('paper.smear',{fac:facName(f)}),()=>{const r=paperSmear(f);toast(t(r===''?'paper.t_smear':r==='cr'?'ui.need_cr':'paper.t_done',{cr:nf(SMEAR_CR),fac:facName(f)}),r===''?'good':'bad');renderUI()},{k:'psm'+f,off:!canPay(SMEAR_CR)})).join('')+'</div>';
  return h}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+paperHTML()}
