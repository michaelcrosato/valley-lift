// ---------------------------------------------------------------- roadblocks: armed men set up on the road between two towns and charge every cart a toll. Prices climb in both towns while they stand. The traders' guild pays to have them cleared; clear them and the guild will pay a bit extra each week to keep you flying that road
const RB_SPAWN=1500;
const rbOf=()=>CAR&&CAR.rb||null;
function rbMake(){const T=towns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));for(let i=0;i<30;i++){const a=pick(T),b=pick(T);if(!a||!b||a===b)continue;const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<900||d>3500)continue;
    const p=landSpot(a.x+(b.x-a.x)*rnd(.35,.65),a.z+(b.z-a.z)*rnd(.35,.65),rnd(0,120));if(!p)continue;const f=pick(FACS.filter(x=>x!=='relief'&&x!==a.own&&x!==b.own))||pick(FACS.filter(x=>x!=='relief'));
    return{a:a.id,b:b.id,x:p.x,z:p.z,f,n:4+(Math.random()*4|0),st:'up',per:Math.round((700+CAR.pilot.lvl*60)/50)*50,day:CAR.day}}return null}
function rbMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.rb2);const R=rbOf();if(!R||R.st!=='up')return;G.marks.push({x:R.x,z:R.z,k:'mark.rb_block',rb2:1})}
function rbAlive(){return G?G.ents.filter(e=>e.grp==='rb'&&e.hp>0).length:0}
function rbSpawn(){const R=rbOf();if(!R||!G||G.rbSp)return;G.rbSp=1;G.ents=G.ents.filter(e=>e.k!=='rbbar');G.ents.push({k:'rbbar',x:R.x,z:R.z,y:terrH(R.x,R.z)});
  for(let i=0;i<R.n;i++){const a=rnd(0,TAU),d=rnd(8,45);let x=R.x+Math.cos(a)*d,z=R.z+Math.sin(a)*d;if(terrH(x,z)<WATER+1){x=R.x+i*2;z=R.z}const e=infantry(x,z,'e',null);e.fac=R.f;e.hunt=1;e.btyG=1;e.grp='rb';G.ents.push(e)}}
function rbClear(){const R=rbOf();if(!R)return 0;R.st='clear';const pay=R.per;money(pay);addXP(25);addRep(FAC[SITE[R.a].own]?SITE[R.a].own:null,1,true);addRep(FAC[SITE[R.b].own]?SITE[R.b].own:null,1,true);
  CAR.rbN=(CAR.rbN||0)+1;CAR.rbRet=(CAR.rbRet||0)+1;radio('ops','ops.rb_clear',{cr:nf(pay),a:siteName(R.a),b:siteName(R.b)});logE('log.rb_clear',{a:siteName(R.a),b:siteName(R.b),cr:nf(pay)});CAR.rb=null;if(G){G.rbSp=0;G.ents=G.ents.filter(e=>e.k!=='rbbar')}rbMarks();saveCareer();return pay}
{const mp=midPrice;midPrice=function(s,g){const v=mp(s,g);const R=CAR&&CAR.rb;return R&&R.st==='up'&&s&&(s.id===R.a||s.id===R.b)?v*1.15:v}}
function updRoad(dt){const R=rbOf();if(!R||!G||state!=='play'||R.st!=='up')return;if(!G.marks.some(k=>k.rb2))rbMarks();const h=HL;
  if(!G.rbSp){if(h&&Math.hypot(h.x-R.x,h.z-R.z)<RB_SPAWN)rbSpawn();return}if(rbAlive()===0)rbClear()}
function rbDay(){const R=rbOf();if(CAR.rbRet&&!R){const k=Math.min(CAR.rbRet,5)*40;if(CAR.day%7===0){money(k);radio('ops','ops.rb_retainer',{cr:nf(k)})}}
  if(R){if(R.st==='up'&&CAR.day-R.day>6){CAR.rb=null;if(G){G.rbSp=0;G.ents=G.ents.filter(e=>e.k!=='rbbar'&&e.grp!=='rb')}radio('ops','ops.rb_moved');rbMarks()}return}
  if(CAR.day>4&&Math.random()<.06){const o=rbMake();if(o){CAR.rb=o;if(G)G.rbSp=0;radio('ops','ops.rb_up',{a:siteName(o.a),b:siteName(o.b),fac:facName(o.f),cr:nf(o.per)});rbMarks()}}}
function rbHTML(){const R=rbOf();if(!R&&!CAR.rbN)return'';let s=`<div class="item"><b>${th('rb.title')}</b>`+(CAR.rbN?` ${chip(th('rb.n',{count:CAR.rbN}),'#ffcfa0')}`:'');
  if(R)s+=`<p>${th('rb.on',{a:siteName(R.a),b:siteName(R.b),fac:facName(R.f),cr:nf(R.per)})}</p><p class="small">${th('rb.how')}</p>`;
  if(CAR.rbRet)s+=`<p class="small">${th('rb.ret',{cr:nf(Math.min(CAR.rbRet,5)*40)})}</p>`;return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+rbHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='rbbar')return d2(e,s);drawMesh(MESH.crate,model(e.x,e.y,e.z,.3,0,0,9,1.3,1.4),[.45,.35,.25]);drawMesh(MESH.crate,model(e.x+3,e.y+1.3,e.z,.3,0,0,2,1,1.2),[.4,.3,.2]);drawMesh(MESH.pole,model(e.x-5,e.y,e.z,0,0,0,.3,.25,.3),[.8,.75,.7])}}
