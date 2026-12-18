// Round 628: volunteer days. Once a week you can send the off-duty crew to lend a hand with the relief workers in the valley: hauling sacks, mending roofs, digging ditches. It earns goodwill with the relief folk, more the more hands turn up. The pious and the romantics find it rewarding, most people don't mind, and loners would rather not. The greedy refuse to work for nothing, and the volunteers think less of them for it. The ones who go come back a little closer.
function volLive(){return(CAR&&CAR.crew||[]).filter(m=>m.st==='ok')}
function volReady(){return!!CAR&&volLive().length>0&&(CAR.volLast===undefined||(CAR.day||0)-CAR.volLast>=7)}
function volGo(){if(!volReady())return false;const ok=volLive();const go=ok.filter(m=>m.trait!=='greedy'),no=ok.filter(m=>m.trait==='greedy');if(!go.length)return false;
  CAR.volLast=CAR.day||0;CAR.volN=(CAR.volN||0)+1;const up=(m,n)=>{m.mood=clamp((m.mood||0)+n,0,100)};
  for(const m of go)up(m,m.quirk==='pious'||m.quirk==='romantic'?2:m.quirk==='loner'?-1:1);
  for(const m of go)for(const g of no)m.rel[g.id]=clamp((m.rel[g.id]||0)-1,-100,100);
  bond(go,1);addRep('relief',Math.min(3,go.length*.5));if(no.length)radio('m:'+mercName(no[0]),'vol.refuse',{});else radio('m:'+mercName(go[0]),'vol.back',{});return go.length}
function volHTML(){if(!CAR||!volLive().length)return'';if(!volReady()){const left=7-((CAR.day||0)-CAR.volLast);return'<div class="stat">'+th('vol.wait',{count:left})+'</div>'}
  return'<div class="stat">'+th('vol.title',{fac:facName('relief')})+' '+B(th('vol.go'),()=>{volGo();renderUI()},{k:'volgo'})+(CAR.volN?' '+th('vol.done',{count:CAR.volN}):'')+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+volHTML()}
