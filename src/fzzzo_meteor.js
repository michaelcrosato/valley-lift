// ---------------------------------------------------------------- falling stars: now and then a fireball crosses the night sky and comes down somewhere in the valley. The fragments are worth money to whoever gets there first, and other outfits saw it too
const SF_FALL=6,SF_ODDS=.06;
const sfOf=()=>CAR&&CAR.sf||null;
function sfSpot(){for(let i=0;i<80;i++){const x=rnd(-MAPR*.8,MAPR*.8),z=rnd(-MAPR*.8,MAPR*.8),y=terrH(x,z);if(y<WATER+8)continue;if(SITES.some(s=>dist2(s,{x,z})<700))continue;return{x,z}}return null}
function sfStart(){if(sfOf())return null;const p=sfSpot();if(!p)return null;const n=3+(Math.random()*4|0),frag=[];for(let i=0;i<n;i++){const a=rnd(0,TAU),d=rnd(6,120);frag.push({x:p.x+Math.cos(a)*d,z:p.z+Math.sin(a)*d,got:0})}
  const riv=pick(['front','salt']);const a0=rnd(0,TAU);
  CAR.sf={x:p.x,z:p.z,frag,riv,fall:SF_FALL,sx:p.x+Math.cos(a0)*2500,sz:p.z+Math.sin(a0)*2500,rivT:rnd(150,260),rivOn:0,day:CAR.day,smoke:240};CAR.sfNight=CAR.day;
  radio('pilot','pilot.sf_seen');sfMarks();return CAR.sf}
function sfMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.sf2);const M=sfOf();if(M&&M.fall<=0&&M.frag.some(f=>!f.got))G.marks.push({x:M.x,z:M.z,k:'mark.sf_site',sf2:1})}
function sfAction(h){const M=sfOf();if(!M||M.fall>0||!G||!landedOK(h))return null;const near=M.frag.filter(f=>!f.got&&Math.hypot(f.x-h.x,f.z-h.z)<25);if(!near.length)return null;
  return{k:'act.sf_pick',fn:()=>{for(const f of near)f.got=1;CAR.sfHold=(CAR.sfHold||0)+near.length;const left=M.frag.filter(f=>!f.got).length;radio('pilot',left?'pilot.sf_got':'pilot.sf_all',{count:left});sfMarks();saveCareer()}}}
function sfTake(){const M=sfOf();if(!M)return;const n=M.frag.filter(f=>!f.got).length;for(const f of M.frag)f.got=1;if(n)radio('ops','ops.sf_taken',{fac:facName(M.riv),count:n});sfMarks()}
function updSf(dt){if(!CAR||!G||state!=='play')return;if(!sfOf()&&!(SET&&SET.noDN)&&nightK()>.6&&CAR.sfNight!==CAR.day&&CAR.day>2){CAR.sfNight=CAR.day;if(Math.random()<SF_ODDS)sfStart()}
  const M=sfOf();if(!M)return;if(!G.ents.some(e=>e.k==='sfsite'))G.ents.push({k:'sfsite',x:M.x,z:M.z,y:terrH(M.x,M.z)});
  if(M.fall>0){M.fall-=dt;const f=1-Math.max(0,M.fall)/SF_FALL,x=lerp(M.sx,M.x,f),z=lerp(M.sz,M.z,f),y=lerp(2600,terrH(M.x,M.z),f);
    for(let i=0;i<3;i++)emit(x+rnd(-4,4),y+rnd(-4,4),z+rnd(-4,4),rnd(-3,3),rnd(-3,3),rnd(-3,3),rnd(1.5,2.5),9,2,2.4,1.6,.8,.3,1,0);addLight(x,y,z,900,[1,.8,.5],.15);
    if(M.fall<=0){const gy=terrH(M.x,M.z);boom(M.x,gy+2,M.z,4);addLight(M.x,gy+20,M.z,1400,[1,.6,.3],1.5);radio('ops','ops.sf_down');sfMarks()}return}
  if(M.smoke>0){M.smoke-=dt;if(Math.random()<.3){const gy=terrH(M.x,M.z);emit(M.x+rnd(-3,3),gy+2,M.z+rnd(-3,3),rnd(-.6,.6),rnd(4,7),rnd(-.6,.6),rnd(6,9),2,9,.35,.33,.3,.4,2,-.3)}}
  if(!M.rivOn&&M.frag.some(f=>!f.got)){M.rivT-=dt;if(M.rivT<=0){M.rivOn=1;const h=HL;
      if(h&&h.alive&&Math.hypot(h.x-M.x,h.z-M.z)<1500){for(let i=0;i<4;i++){const a=rnd(0,TAU),e=infantry(M.x+Math.cos(a)*rnd(30,90),M.z+Math.sin(a)*rnd(30,90),'e',null);e.fac=M.riv;e.hunt=1;e.grp='sf';G.ents.push(e)}radio('pilot','pilot.sf_rivals',{fac:facName(M.riv)})}
      else sfTake()}}}
function sfDay(){const M=sfOf();if(M&&CAR.day>M.day){const n=M.frag.filter(f=>!f.got).length;if(n)logE('log.sf_gone',{count:n});CAR.sf=null;if(G)G.ents=G.ents.filter(e=>e.k!=='sfsite');sfMarks()}}
function sfSell(how){const n=CAR.sfHold||0,tw=pchTown();if(!n||!tw)return 0;let cr;
  if(how==='museum'){cr=n*200;if(FAC[tw.own])addRep(tw.own,Math.ceil(n/2),true);deed('honor',1)}else{cr=n*450;addRep('salt',1,true)}
  money(cr);CAR.sfHold=0;CAR.sfN=(CAR.sfN||0)+n;logE('log.sf_sold',{count:n,cr:nf(cr),place:siteName(tw.id)});saveCareer();return cr}
function sfHTML(){const M=sfOf(),n=CAR.sfHold||0;if(!n&&!(M&&M.fall<=0))return'';let s=`<div class="item"><b>${th('sf.title')}</b>`+(CAR.sfN?` ${chip(th('sf.n',{count:CAR.sfN}),'#ffe0b0')}`:'');
  if(M&&M.fall<=0){const left=M.frag.filter(f=>!f.got).length;if(left)s+=`<p>${th('sf.site',{count:left,fac:facName(M.riv)})}</p>`}
  if(n){s+=`<p>${th('sf.hold',{count:n})}</p>`;const tw=pchTown();if(tw)s+=B(th('sf.museum',{cr:nf(n*200)}),()=>{sfSell('museum');renderUI()},{k:'sfm'})+B(th('sf.collector',{cr:nf(n*450)}),()=>{sfSell('collector');renderUI()},{k:'sfc'});else s+=`<p class="small">${th('sf.land')}</p>`}
  return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+sfHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='sfsite')return d2(e,s);const M=sfOf();if(!M||M.fall>0)return;const gy=terrH(M.x,M.z);
  drawMesh(MESH.crate,model(M.x,gy-.9,M.z,0,0,0,14,1,14),[.12,.1,.09]);const glow=M.smoke>0?.8:.25;
  for(const f of M.frag)if(!f.got){const y=terrH(f.x,f.z);drawMesh(MESH.crate,model(f.x,y,f.z,f.x*.3,0,0,.6,.45,.6),[.3+glow,.18+glow*.4,.1])}}}
