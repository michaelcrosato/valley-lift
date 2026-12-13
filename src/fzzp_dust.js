// ---------------------------------------------------------------- brownout and whiteout: the rotor wash lifts dust or snow off the ground in a low hover and swallows the view; land by feel, and a filter keeps the grit out of the engine
const SANDF={k:'sandf',cr:1100};
function dustK(x,z){if(terrH(x,z)<=WATER+1)return 0;if(SITES.some(s=>Math.hypot(s.x-x,s.z-z)<(s.ro||200)*.5))return 0;if(wevOn('storm'))return 0;
  const s=seasonOf();return s==='summer'?1:s==='autumn'?.75:s==='winter'?.9:.45}
const dustSnow=()=>seasonOf()==='winter';
function updDust(dt){const h=HL;if(!G||!CAR||state!=='play')return;if(!h||!h.alive||h.kind!=='heli'){G.dust=0;return}const agl=h.y-terrH(h.x,h.z),k=h.onGround?0:dustK(h.x,h.z);
  if(k&&agl<14){G.dust=Math.min(10,(G.dust||0)+dt*(14-agl)/14*k*Math.max(.6,h.thrust||1)*2.2)}else G.dust=Math.max(0,(G.dust||0)-dt*(h.onGround?3:1.5));
  const D=G.dust;if(!D)return;const snow=dustSnow();
  G.dustT=(G.dustT||0)-dt;if(G.dustT<=0&&agl<20){G.dustT=.04;const gy=terrH(h.x,h.z)+.5;for(let i=0;i<Math.ceil(D/2);i++){const a=rnd(0,TAU),r=rnd(4,14);emit(h.x+Math.cos(a)*r,gy,h.z+Math.sin(a)*r,Math.cos(a)*rnd(4,9),rnd(1,4),Math.sin(a)*rnd(4,9),4,6,14,snow?.95:.62,snow?.96:.5,snow?.98:.36,.5,2,-.05)}}
  if(D>4&&!h.onGround){const calm=(h.mercs||[]).some(m=>m.st==='ok')?.5:1;G.dustDr=G.dustDr||[0,0];G.dustDr[0]=clamp(G.dustDr[0]+rnd(-1,1)*dt*3,-1,1);G.dustDr[1]=clamp(G.dustDr[1]+rnd(-1,1)*dt*3,-1,1);
    h.vx+=G.dustDr[0]*dt*(D-4)*.9*calm;h.vz+=G.dustDr[1]*dt*(D-4)*.9*calm;G.prompt={k:snow?'ui.dust_white':'ui.dust_brown',age:0};if(!G.dustW){G.dustW=1;radio('pilot',snow?'pilot.dust_white':'pilot.dust_brown')}}
  else if(D<1)G.dustW=0;
  const g=h.g;if(g&&!g.sandf&&!snow&&D>2&&typeof wrAdd==='function')wrAdd(g,'eng',.015*D*dt)}
{const dh=drawHUD;drawHUD=function(dt){const r=dh.apply(this,arguments);try{const D=G&&G.dust||0;if(state==='play'&&D>1.5){const a=Math.min(.55,(D-1.5)*.07);hx.fillStyle=dustSnow()?`rgba(235,240,245,${a})`:`rgba(150,120,80,${a})`;hx.fillRect(0,0,CW,CHh);G.dustHud=a}}catch(e){G.dustErr=String(e)}return r}}
function dustGarHTML(){const g=activeVeh();if(!g||!VEH[g.v]||VEH[g.v].kind!=='heli')return'';let s=`<div class="item"><b>${th('dust.gear')}</b>`;
  s+=g.sandf?`<p class="small">${th('dust.has')}</p>`:`<p class="small">${th('dust.what')}</p>`+B(th('dust.buy',{cr:nf(SANDF.cr)}),()=>{if(!canPay(SANDF.cr))return toast(t('sky.cash'));money(-SANDF.cr);g.sandf=1;logE('log.dust_buy');saveCareer();renderUI()},{k:SANDF.k,off:!canPay(SANDF.cr)});return s+'</div>'}
function dustHTML(){const s=seasonOf();if(s==='spring'&&!wevOn('storm'))return'';return`<div class="item"><b>${th('dust.title')}</b><p class="small">${th(wevOn('storm')?'dust.wet':s==='winter'?'dust.snow':'dust.dry')}</p></div>`}
{const gg=TAB.garage;TAB.garage=()=>gg()+dustGarHTML()}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+dustHTML()}
