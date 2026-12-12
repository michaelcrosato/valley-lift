// ---------------------------------------------------------------- wildfire: hang a bucket under the helicopter, scoop from the river, and save a town
function fireStart(s){if(CAR.fire)return null;s=s||pick(towns());if(!s)return null;const p=landSpot(s.x,s.z,rnd(160,300));if(!p)return null;
  CAR.fire={site:s.id,x:p.x,z:p.z,hp:80,day:CAR.day};radio('ops','ops.fire_start',{place:siteName(s.id)});logE('log.fire_start',{place:siteName(s.id)});fireMarks();return CAR.fire}
function fireMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.fire);const F=CAR&&CAR.fire;if(F)G.marks.push({x:F.x,z:F.z,k:'mark.fire',fire:1})}
function fireDay(){if(!CAR.fire&&CAR.day>3&&Math.random()<.12*seasonFireK())fireStart()}
const fireR=F=>10+F.hp*.18;
function fireOut(){const F=CAR.fire;if(!F)return;CAR.fire=null;fireMarks();const s=SITE[F.site];const pay=Math.round((1200+CAR.pilot.lvl*100)/50)*50;money(pay);if(s&&FAC[s.own])addRep(s.own,4,true);deed('mercy',1);addXP(80);
  radio('ops','ops.fire_out');logE('log.fire_out',{place:siteName(F.site),cr:nf(pay)});saveCareer()}
function updFire(dt){const F=CAR&&CAR.fire;const h=HL;if(!G||state!=='play')return;
  if(h&&h.alive&&h.kind==='heli'){const hw=h.y-WATER,sp=Math.hypot(h.vx,h.vz);
    if(!h.bucket&&terrH(h.x,h.z)<WATER-.5&&hw<15&&sp<7){h.fillT=(h.fillT||0)+dt;if(h.fillT>=2){h.bucket=1;h.fillT=0;G.prompt={k:'ui.bucket_full',age:0};SFX.ok&&SFX.ok();for(let i=0;i<14;i++)emit(h.x+rnd(-3,3),WATER+.5,h.z+rnd(-3,3),rnd(-2,2),rnd(2,5),rnd(-2,2),1,1,3,.8,.9,1,.6,2,-1)}}else h.fillT=0;
    if(F&&h.bucket&&Math.hypot(F.x-h.x,F.z-h.z)<fireR(F)+15&&h.y-terrH(h.x,h.z)<70){h.bucket=0;F.hp-=60;for(let i=0;i<30;i++)emit(h.x+rnd(-4,4),h.y-4,h.z+rnd(-4,4),rnd(-2,2),rnd(-12,-6),rnd(-2,2),1.4,1.4,4,.75,.85,.95,.4,2,1);
      for(let i=0;i<16;i++)emit(F.x+rnd(-8,8),terrH(F.x,F.z)+1,F.z+rnd(-8,8),0,rnd(3,6),0,3,3,10,.9,.9,.92,.3,2,-.2);if(F.hp<=0)return fireOut()}}
  if(!F)return;if(G.fireMk!==G.ents){G.fireMk=G.ents;fireMarks()}F.hp+=dt*1.1;
  G.flameT=(G.flameT||0)-dt;if(G.flameT<=0){G.flameT=.08;const r=fireR(F),y=terrH(F.x,F.z);for(let i=0;i<3;i++){const x=F.x+rnd(-r,r),z=F.z+rnd(-r,r);emit(x,y+1,z,rnd(-.6,.6),rnd(3,6),rnd(-.6,.6),rnd(.8,1.6),rnd(1.5,3),rnd(3,6),1,rnd(.35,.6),.1,.6,2,-.4)}
    emit(F.x+rnd(-r,r)*.5,y+6,F.z+rnd(-r,r)*.5,rnd(-.5,.5),4,rnd(-.5,.5),8,4,16,.25,.23,.22,.2,2,-.1)}
  if(F.hp>=220){CAR.fire=null;fireMarks();const s=SITE[F.site];if(s&&FAC[s.own])addRep(s.own,-2,true);logE('log.fire_burned',{place:siteName(F.site)});radio('ops','ops.fire_burned',{place:siteName(F.site)})}}
