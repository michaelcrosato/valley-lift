// ---------------------------------------------------------------- valley fog: on still, cool mornings the low ground fills with fog until it burns off before noon. From above it is a white deck with the hills sticking out; inside it you see almost nothing. Fogbound towns pay well for a pilot who will come down through it
const vfOf=()=>CAR&&CAR.vfog||null;
const vfOn=()=>{const F=vfOf();return!!F&&!(SET&&SET.noDN)&&typeof todOf==='function'&&todOf()<.42};
const vfTop=()=>{const F=vfOf();return F?F.top:-1e9};
const vfIn=(x,y,z)=>vfOn()&&y<vfTop()&&terrH(x,z)<vfTop();
const vfTowns=()=>vfOn()?SITES.filter(s=>s.type==='town'&&terrH(s.x,s.z)<vfTop()-3):[];
function vfDay(){CAR.vfog=null;CAR.fgOff=null;const sn=seasonOf();if(wevOn('storm')||sn==='summer')return;const W=typeof windV==='function'?windV():[0,0];if(Math.hypot(W[0],W[1])>9)return;
  if(Math.random()<(sn==='autumn'?.35:.22)){CAR.vfog={top:+(WATER+rnd(30,65)).toFixed(1),day:CAR.day};radio('ops','ops.vf_morning');
    const fg=vfTowns().filter(s=>!(FAC[s.own]&&hostileTo(s.own)));if(fg.length){const a=pick(fg),b=pick(SITES.filter(s=>s.type==='town'&&s.id!==a.id&&!(FAC[s.own]&&hostileTo(s.own))));
      if(b)CAR.fgOff={from:a.id,to:b.id,pay:Math.round((450+CAR.pilot.lvl*20)/10)*10,day:CAR.day,why:pick(['doc','mail','part'])}}}}
// in the fog the world closes in; from above the low ground disappears under a white deck
{const uw=updWorld;updWorld=function(dt){uw.apply(this,arguments);if(!G)return;const e=CAM.eye;if(e&&vfIn(e[0],e[1],e[2])){const k=clamp((vfTop()-e[1])/12,0,1)*3;G.fogK=Math.max(G.fogK||0,lerp(G.fogK||0,k,Math.min(1,dt*1.5)))}
  if(vfOn()&&!G.ents.some(x=>x.k==='fogdeck'))G.ents.push({k:'fogdeck',x:0,y:0,z:0});if(!vfOn()&&G.ents.some(x=>x.k==='fogdeck'))G.ents=G.ents.filter(x=>x.k!=='fogdeck')}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='fogdeck')return d2(e,s);if(!vfOn())return;const c=CAM.eye,top=vfTop();if(c[1]<top+2)return;const SP=220,R=8,nk=nightK(),col=[.88-nk*.6,.9-nk*.6,.93-nk*.55];
  const bx=Math.round(c[0]/SP)*SP,bz=Math.round(c[2]/SP)*SP;for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const x=bx+i*SP,z=bz+j*SP;if(terrH(x,z)>top-4)continue;drawMesh(MESH.crate,model(x,top-1.5,z,0,0,0,SP/1.15,1.3,SP/1.15),col)}}}
// a fogbound town's roads stop, so its food costs more until the fog lifts
{const mp=midPrice;midPrice=function(s,g){const v=mp.apply(this,arguments);if(g==='food'&&s&&s.type==='town'&&vfOn()&&terrH(s.x,s.z)<vfTop()-3)return v*1.1;return v}}
// the fog run: carry something urgent out of a fogbound town. With an instrument rating you get paid more for it
const fgOf=()=>CAR&&CAR.fg||null;
function fgTake(){const o=CAR.fgOff;if(!o||fgOf())return'no';CAR.fg=Object.assign({aboard:0},o);CAR.fgOff=null;radio('ops','ops.fg_go_'+o.why,{from:siteName(o.from),to:siteName(o.to)});fgMarks();saveCareer();return'ok'}
function fgMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.fg);const F=fgOf();if(!F)return;const s=SITE[F.aboard?F.to:F.from];G.marks.push({x:s.x,z:s.z,k:F.aboard?'mark.fg_to':'mark.fg_from',fg:1})}
function fgAction(h){const F=fgOf();if(!F||!G)return null;
  if(!F.aboard&&atTown(h,F.from))return{k:'act.fg_load',fn:()=>{F.aboard=1;F.inFog=vfIn(h.x,h.y+1,h.z)?1:0;radio('pilot','pilot.fg_loaded');fgMarks();saveCareer()}};
  if(F.aboard&&atTown(h,F.to))return{k:'act.fg_drop',fn:()=>{const ir=hasRate('inst'),pay=Math.round(F.pay*(ir?1.3:1)*(F.inFog?1:.6)/10)*10;money(pay);addXP(20);const s=SITE[F.to];if(FAC[s.own])addRep(s.own,1,true);const a=SITE[F.from];if(FAC[a.own])addRep(a.own,F.inFog?2:1,true);
    CAR.fgN=(CAR.fgN||0)+1;radio('pilot',F.inFog?'pilot.fg_paid':'pilot.fg_paid_late',{cr:nf(pay)});logE('log.fg_done',{from:siteName(F.from),to:siteName(F.to),cr:nf(pay)});CAR.fg=null;fgMarks();saveCareer()}};return null}
function fgDay(){const F=fgOf();if(F&&CAR.day>F.day){if(FAC[SITE[F.from].own])addRep(SITE[F.from].own,-1,true);logE('log.fg_late',{from:siteName(F.from)});CAR.fg=null;fgMarks()}}
function updVFog(dt){if(!G||state!=='play')return;const F=fgOf();if(F&&(!G.marks||!G.marks.some(k=>k.fg)))fgMarks();const h=HL;if(!h||!h.alive)return;
  if(vfIn(h.x,h.y,h.z)&&!h.onGround){G.vfT=(G.vfT||0)-dt;if(G.vfT<=0){G.vfT=20;G.prompt={k:hasRate('inst')?'ui.vf_in_ir':'ui.vf_in',age:0}}
    // without an instrument rating the fog plays tricks: a slow drift you do not feel until the ground is there
    if(!hasRate('inst')){G.vfDr=(G.vfDr||0)+dt*.3;h.vx+=Math.sin(G.vfDr)*dt*.6;h.vz+=Math.cos(G.vfDr*.7)*dt*.6}}}
function vfHTML(){const on=vfOn(),F=fgOf(),o=CAR.fgOff;if(!on&&!F)return'';let s=`<div class="item"><b>${th('vf.title')}</b>`+(CAR.fgN?` ${chip(th('vf.runs',{count:CAR.fgN}),'#e8eef5')}`:'');
  if(on){const n=vfTowns().length;s+=`<p>${th('vf.on',{m:Math.round(vfTop()),count:n})}</p>`}
  if(F)s+=`<p>${th(F.aboard?'vf.fg_aboard':'vf.fg_on',{from:siteName(F.from),to:siteName(F.to),cr:nf(F.pay)})}</p>`;
  else if(o&&on)s+=`<p>${th('vf.fg_offer_'+o.why,{from:siteName(o.from),to:siteName(o.to),cr:nf(o.pay)})}</p><p class="small">${th('vf.fg_how')}</p>`+B(th('vf.fg_take'),()=>{fgTake();renderUI()},{k:'fgt',cls:'primary'});
  return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+vfHTML()}
