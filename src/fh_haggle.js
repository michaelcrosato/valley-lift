// ---------------------------------------------------------------- haggling: ask a client for more before you take the job
function hagChance(o){const L=ldr(o.client),st=standing(o.client);let c=.5+(L?L.op:0)/250+(st==='allied'?.2:st==='friendly'?.1:st==='wary'?-.15:0)-(o.hag||0)*.2;
  if(typeof nmIs==='function'&&nmIs('wolf','pirate'))c+=.08;if(o.arc||o.war)c-=.15;if(typeof callTier==='function')c+=callTier('soldier')*.03;return clamp(c,.05,.9)}
function haggle(id){const i=G.offers.findIndex(o=>o.id===id),o=G.offers[i];if(!o||(o.hag||0)>=2)return'none';const ok=Math.random()<hagChance(o);
  if(ok){o.hag=(o.hag||0)+1;o.reward=Math.round(o.reward*1.2/10)*10;radio('ldr:'+o.client,'hag.yes'+o.hag);deed('greed',1);return'yes'}
  G.offers.splice(i,1);addRep(o.client,-1,true);ldrOp(o.client,-3);ldrMem(o.client,'mem.haggle',{job:offerTitle(o)});radio('ldr:'+o.client,'hag.no');logE('log.hag_lost',{job:offerTitle(o),fac:facName(o.client)});return'no'}
const hagBtn=o=>(o.hag||0)>=2?'':B(th('hag.btn',{pct:Math.round(hagChance(o)*100)}),()=>{const r=haggle(o.id);toast(t('hag.t_'+r),r==='yes'?'good':'bad');renderUI()},{k:'hag'+o.id});
