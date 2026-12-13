// ---------------------------------------------------------------- frost nights: on a still, cold spring or autumn night the vineyards hire a helicopter to hover low over the vines and stir the warmer air above down onto them. Every block needs a pass before its frost sets in
const FR_CW=40,FR_NX=4,FR_NZ=3,FR_WARM=90,FR_LEN=360;
const frOf=()=>CAR&&CAR.fr||null;
const frNight=()=>!(SET&&SET.noDN)&&nightK()>.5;
function frMake(){if(SET&&SET.noDN)return null;const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;
  for(let i=0;i<40;i++){const a=rnd(0,TAU),d=(s.ro||200)+rnd(200,500),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(terrH(x,z)<=WATER+3)continue;if(typeof sprFlat==='function'&&sprFlat(x,z)>.18)continue;
    return{site:s.id,x:+x.toFixed(1),z:+z.toFixed(1),ry:+rnd(0,TAU).toFixed(2),pay:Math.round((700+CAR.pilot.lvl*30)/10)*10,day:CAR.day,on:0,t:0,warm:Array(FR_NX*FR_NZ).fill(FR_WARM),dmg:Array(FR_NX*FR_NZ).fill(0)}}return null}
function frCell(F,i){const cx=((i%FR_NX)-(FR_NX-1)/2)*FR_CW,cz=(((i/FR_NX)|0)-(FR_NZ-1)/2)*FR_CW,c=Math.cos(F.ry),s=Math.sin(F.ry);return{x:F.x+cx*c+cz*s,z:F.z-cx*s+cz*c}}
function frMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.fr);const F=frOf();if(F)G.marks.push({x:F.x,z:F.z,k:'mark.fr_vines',fr:1})}
function frTake(){const o=CAR.frOff;if(!o||frOf())return'no';CAR.fr=o;CAR.frOff=null;radio('ops','ops.fr_go',{place:siteName(o.site)});frMarks();saveCareer();return'ok'}
function frSaved(F){let k=0;for(const d of F.dmg)k+=1-d;return k/F.dmg.length}
function frEnd(why){const F=frOf();if(!F)return 0;CAR.fr=null;frMarks();if(G)G.ents=G.ents.filter(e=>e.k!=='vines');const s=SITE[F.site],sv=why==='late'?0:frSaved(F);
  const pay=why==='late'?0:Math.round(F.pay*clamp((sv-.3)/.6,0,1.15)/10)*10;if(pay>0)money(pay);CAR.frN=(CAR.frN||0)+(why==='late'?0:1);
  if(why!=='late'){addXP(25+Math.round(sv*30));if(FAC[s.own])addRep(s.own,sv>=.9?2:sv>=.6?1:-1,true)}else if(FAC[s.own])addRep(s.own,-1,true);
  if(sv<.6){CAR.frBad=(CAR.frBad||0)+1;CAR.frLow={site:F.site,till:CAR.day+4}}
  radio('pilot',why==='late'?'pilot.fr_late':'pilot.fr_done',{pct:Math.round(sv*100),cr:nf(pay)});logE(why==='late'?'log.fr_late':'log.fr_done',{place:siteName(F.site),pct:Math.round(sv*100),cr:nf(pay)});saveCareer();return pay}
function updFrost(dt){const F=frOf();if(!F||!G||state!=='play')return;if(!G.marks||!G.marks.some(k=>k.fr))frMarks();const h=HL;if(!h)return;const d=Math.hypot(F.x-h.x,F.z-h.z);
  if(d<3000&&!G.ents.some(e=>e.k==='vines'))G.ents.push({k:'vines',x:F.x,z:F.z,y:groundAt(F.x,F.z)});
  if(!F.on){if(frNight()&&d<400){F.on=1;radio('ops','ops.fr_start',{n:Math.round(FR_LEN/60)})}else{if(d<900&&!frNight())G.prompt={k:'ui.fr_wait',age:0};return}}
  F.t+=dt;const agl=h.y-terrH(h.x,h.z),low=h.alive&&!h.onGround&&agl<35&&agl>3;
  for(let i=0;i<F.warm.length;i++){const c=frCell(F,i);if(low&&Math.hypot(c.x-h.x,c.z-h.z)<FR_CW*.65)F.warm[i]=FR_WARM;else F.warm[i]=Math.max(0,F.warm[i]-dt);if(F.warm[i]<=0)F.dmg[i]=Math.min(1,F.dmg[i]+dt*.01)}
  if(d<700){const cold=F.warm.filter(w=>w<20).length;G.prompt={k:'ui.fr_work',v:{count:cold,pct:Math.round(frSaved(F)*100),m:Math.max(0,Math.ceil((FR_LEN-F.t)/60))},age:0}}
  if(F.t>=FR_LEN||F.on&&!frNight()&&F.t>30)frEnd('done')}
function frDay(){const F=frOf();if(F){if(CAR.day>F.day)frEnd(F.on?'done':'late');return}if(CAR.frOff&&CAR.day>CAR.frOff.day)CAR.frOff=null;if(CAR.frLow&&CAR.day>CAR.frLow.till)CAR.frLow=null;
  const sn=seasonOf();if(!CAR.frOff&&(sn==='spring'||sn==='autumn')&&!wevOn('storm')&&Math.random()<.15)CAR.frOff=frMake()}
// a frost-burnt harvest makes that town's food dearer for a few days
{const mp=midPrice;midPrice=function(s,g){const v=mp.apply(this,arguments);const L=CAR&&CAR.frLow;if(L&&s&&s.id===L.site&&g==='food')return v*1.08;return v}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='vines')return d2(e,s);const F=frOf();if(!F)return;const nk=nightK();
  for(let i=0;i<F.warm.length;i++){const c=frCell(F,i),gy=groundAt(c.x,c.z),dm=F.dmg[i],fz=F.on&&F.warm[i]<20?.35:0,col=[lerp(.25,.45,dm)+fz,lerp(.5,.32,dm)+fz,lerp(.2,.18,dm)+fz];
    for(let r=-1;r<=1;r++){const ox=Math.sin(F.ry)*r*11,oz=Math.cos(F.ry)*r*11;drawMesh(MESH.crate,model(c.x+ox,gy,c.z+oz,F.ry,0,0,FR_CW/1.4,.9,.5),col)}}}}
function frHTML(){const F=frOf(),o=CAR.frOff;if(!F&&!o)return'';let s=`<div class="item"><b>${th('fr.title')}</b>`+(CAR.frN?` ${chip(th('fr.n',{count:CAR.frN}),'#cfe9ff')}`:'');
  if(F)s+=`<p>${th(F.on?'fr.on':'fr.wait',{place:siteName(F.site),pct:Math.round(frSaved(F)*100),cr:nf(F.pay)})}</p><p class="small">${th('fr.how',{s:FR_WARM})}</p>`;
  else s+=`<p>${th('fr.offer',{place:siteName(o.site),cr:nf(o.pay)})}</p>`+B(th('fr.take'),()=>{frTake();renderUI()},{k:'frt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+frHTML()}
