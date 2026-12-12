// ---------------------------------------------------------------- the company charter: up to three rules your outfit lives by, which the crew believe in, and which cost you when you break them
const CHR=['spare','clean','honest','share','never'],CHR_MAX=3;
const chrOf=()=>{if(!CAR)return{rules:[]};return CAR.chr||(CAR.chr={rules:[],f:null,since:0,br:{},kept:0,day:0})};
const chrHas=id=>!!(CAR&&CAR.chr&&CAR.chr.rules.includes(id));
function chrBreak(id){const C=chrOf();if(!C.rules.includes(id))return;C.br[id]=(C.br[id]||0)+1;C.since=CAR.day;moodAll(-6);deed('honor',-1);radio('pilot','pilot.chr_broke');logE('log.chr_broke',{rule:t('chr.r_'+id,{fac:C.f?facName(C.f):''})});
  if(C.br[id]%3===0){C.rules=C.rules.filter(r=>r!==id);moodAll(-4);radio('ops','ops.chr_dropped');logE('log.chr_dropped',{rule:t('chr.r_'+id,{fac:C.f?facName(C.f):''})})}saveCareer()}
function chrToggle(id){const C=chrOf();if(C.rules.includes(id)){C.rules=C.rules.filter(r=>r!==id);if(CAR.day>C.day)moodAll(-3);logE('log.chr_off',{rule:t('chr.r_'+id,{fac:C.f?facName(C.f):''})})}
  else{if(C.rules.length>=CHR_MAX)return'full';if(id==='never'&&!(C.f&&FAC[C.f]))C.f=FACS.find(f=>FAC[f]&&f!=='relief')||FACS[0];C.rules.push(id);C.since=Math.max(C.since,CAR.day);C.day=CAR.day;logE('log.chr_on',{rule:t('chr.r_'+id,{fac:C.f?facName(C.f):''})})}saveCareer();return'ok'}
{const d=deed;deed=function(a,n){d.apply(this,arguments);if(a==='ruth'&&n>0&&chrHas('spare'))chrBreak('spare')}}
{const c=complete;complete=function(m){const was=m&&m.stage;c.apply(this,arguments);if(!m||was==='done')return;if(chrHas('honest'))addRep(m.client,2,true);if(chrHas('never')&&m.client===chrOf().f)chrBreak('never')}}
{const f=fail;fail=function(m){const was=m&&m.stage;f.apply(this,arguments);if(m&&was!=='done'&&chrHas('honest'))chrBreak('honest')}}
{const a=abandon;abandon=function(){const had=G&&G.mission&&G.mission.stage!=='done';a.apply(this,arguments);if(had&&chrHas('honest'))chrBreak('honest')}}
{const cc=custChance;custChance=function(s){return cc(s)*(chrHas('clean')?.3:1)}}
function chrDay(){const C=chrOf();if(!C.rules.length)return;
  if(chrHas('clean')){const H=holdOf();if((H.arms||0)+(H.spirits||0)>0)chrBreak('clean')}
  if(chrHas('share')){const n=CAR.crew.filter(m=>m.st!=='dead').length;if(n){money(-20*n);moodAll(1)}}
  if(CAR.day-C.since>=7&&C.rules.length){C.since=CAR.day;C.kept++;deed('honor',1);moodAll(2);radio('ops','ops.chr_week');
    if(chrHas('spare'))addRep('relief',3,true);if(chrHas('never'))for(const f of FACS)if(FAC[f]&&f!==C.f)addRep(f,1,true)}}
function chrHTML(){const C=chrOf();let s=`<div class="item"><b>${th('chr.title')}</b>`+(C.kept?` ${chip(th('chr.kept',{count:C.kept}),'#b7f0b7')}`:'');
  s+=`<p class="small">${th('chr.what',{n:CHR_MAX})}</p>`;const ok=!HL||!HL.alive||where()==='base';if(!ok)s+=`<p class="warn small">${th('chr.at_base')}</p>`;
  for(const id of CHR){const on=C.rules.includes(id),fac=C.f&&FAC[C.f]?facName(C.f):'';s+=`<p class="small"><b>${th('chr.r_'+id,{fac})}</b> ${on?chip(th('chr.on'),'#b7f0b7'):''} ${C.br[id]?chip(th('chr.broken',{count:C.br[id]}),'#ffd27a'):''}<br>${th('chr.d_'+id)}</p>`;
    s+=`<div class="row">`+B(th(on?'chr.drop':'chr.adopt'),()=>{const r=chrToggle(id);if(r==='full')toast(t('chr.full',{n:CHR_MAX}));renderUI()},{k:'chr'+id,off:!ok||(!on&&C.rules.length>=CHR_MAX)});
    if(id==='never'&&ok)s+=B(th('chr.pick',{fac}),()=>{const L=FACS.filter(f=>FAC[f]);C.f=L[(L.indexOf(C.f)+1)%L.length];if(on)moodAll(-2);saveCareer();renderUI()},{k:'chrf'});s+='</div>'}
  return s+'</div>'}
{const pb=TAB.base;TAB.base=()=>pb()+chrHTML()}
