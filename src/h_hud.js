// a short tag in the cabin panel for the crew's standing order; modules fill it in
function hudFo(){return''}
// ---------------------------------------------------------------- the flight display (2D canvas), sized for a TV across the room and for a phone
const HG='rgba(150,255,170,.95)',HGD='rgba(170,255,190,.55)',HR='#ff5a4e',HY='#ffd35a',FONT='"SF Mono","Consolas","Menlo",monospace',SANS='system-ui,"Segoe UI",sans-serif';
let U=1,PORT=false;
function txt(s,x,y,sz,col,al,wt,font){hx.font=`${wt||600} ${sz*U}px ${font||FONT}`;hx.fillStyle=col;hx.textAlign=al||'left';hx.fillText(s,x,y)}
function stxt(s,x,y,sz,col,al,wt,font){hx.font=`${wt||600} ${sz*U}px ${font||FONT}`;hx.textAlign=al||'left';hx.lineWidth=3*U;hx.strokeStyle='rgba(0,0,0,.6)';hx.strokeText(s,x,y);hx.fillStyle=col;hx.fillText(s,x,y)}
function fitTxt(s,maxW,sz,wt,font){hx.font=`${wt||600} ${sz*U}px ${font||FONT}`;if(hx.measureText(s).width<=maxW)return s;const g=graphemes(s);let lo=0,hi=g.length;while(lo<hi){const m=(lo+hi+1)>>1;if(hx.measureText(g.slice(0,m).join('')+'…').width<=maxW)lo=m;else hi=m-1}return g.slice(0,lo).join('')+'…'}
function panel(x,y,w,h,r){hx.fillStyle='rgba(6,12,10,.5)';hx.beginPath();hx.roundRect?hx.roundRect(x,y,w,h,(r||10)*U):hx.rect(x,y,w,h);hx.fill()}
function bar(x,y,w,label,v,col,tv){const lw=w*.34;txt(fitTxt(label,lw-4*U,11),x,y,11,HGD);hx.fillStyle='rgba(255,255,255,.14)';hx.fillRect(x+lw,y-8*U,w-lw-58*U,7*U);hx.fillStyle=col;hx.fillRect(x+lw,y-8*U,(w-lw-58*U)*clamp(v,0,1),7*U);txt(tv,x+w-6*U,y,11,col,'right',700)}
function objText(m){const st=m.stage,v=Object.assign({},m.v);
  if(m.type==='strike')return tc('obj.strike',{count:G.ents.filter(e=>e.site===m.camp&&(e.k==='aa'||e.k==='sam')&&e.hp>0).length});
  if(m.type==='convoy')return tc('obj.convoy',{count:(m.items||[]).filter(e=>e.k==='truck'&&e.hp>0).length});
  if(m.type==='escort')return st==='go'?tc('obj.escort_go',{place:siteName(m.a)}):tc('obj.escort',{count:(m.items||[]).filter(e=>e.hp>0).length});
  if(m.type==='recon')return tc('obj.recon',{count:m.pts.filter(p=>p.done).length,total:m.pts.length});
  if(m.type==='hunt')return tc('obj.hunt',{name:m.v.name});
  const cargo=m.type==='supply'||m.type==='smuggle';
  if(st==='go')return tc(cargo?'obj.load':'obj.pickup',{place:m.src.name});if(st==='loading')return tc(cargo?'obj.loading':'obj.boarding');
  if(st==='carry')return tc(cargo?'obj.deliver':'obj.dropoff',{place:m.dest.name});return tc('obj.unloading')}
function drawHUD(dt){hx.setTransform(DPR,0,0,DPR,0,0);hx.clearRect(0,0,CW,CHh);if(state==='title'||!HL||!G)return;
  const cw=CW,ch=CHh;PORT=ch>cw*1.15;U=PORT?Math.max(.72,Math.min(cw/430,ch/900)):Math.max(.78,Math.min(cw/1180,ch/660));
  const h=HL,tch=LASTDEV==='touch'&&state==='play',bot=tch?(PORT?ch*.36:ch*.06):0;
  if(G.flash>0&&!REDUCED_MOTION){hx.fillStyle=`rgba(235,240,255,${G.flash*.16})`;hx.fillRect(0,0,cw,ch)}
  if(!h.alive){hx.fillStyle=`rgba(0,0,0,${Math.min(.45,G.crashT*.25)})`;hx.fillRect(0,0,cw,ch);return}
  if(state==='menu')return;
  const k=h.kind,hd=(vehHeading(h)*180/Math.PI+360)%360,sp=Math.hypot(h.vx,h.vz),alt=h.y-(k==='car'?0:SKID),agl=Math.max(0,h.agl||0);
  // crosshair: where the gun points about 500 m out
  if(h.S.gun||h.S.pod){const gd=gunDir(h),R=k==='car'?300:500,tt=R/900,aimP=proj(h.x+gd[0]*R+h.vx*tt,h.y+gd[1]*R-GRAV*tt*tt*.5+h.vy*tt,h.z+gd[2]*R+h.vz*tt);
    if(aimP){const[x,y]=aimP,r=12*U;hx.strokeStyle=HG;hx.lineWidth=1.8*U;hx.beginPath();hx.arc(x,y,r,0,TAU);hx.moveTo(x-r*1.8,y);hx.lineTo(x-r*1.15,y);hx.moveTo(x+r*1.15,y);hx.lineTo(x+r*1.8,y);hx.moveTo(x,y-r*1.8);hx.lineTo(x,y-r*1.15);hx.moveTo(x,y+r*1.15);hx.lineTo(x,y+r*1.8);hx.stroke();hx.fillStyle=HG;hx.fillRect(x-1,y-1,2,2)}
    const tg=assistTgt(h,.25,1200);if(tg&&entHostile(tg)){const p=proj(tg.x,tg.y+2,tg.z);if(p){const s=16*U;hx.strokeStyle=HR;hx.lineWidth=2*U;hx.strokeRect(p[0]-s,p[1]-s,s*2,s*2)}}}
  // marked enemies: red brackets over air defences and armed trucks you have seen
  for(const e of G.ents){if(!(e.k==='aa'||e.k==='sam'||e.k==='tech'||e.k==='truck')||e.hp<=0)continue;const d=Math.hypot(e.x-h.x,e.z-h.z);if(d>2200)continue;const hos=entHostile(e);if(!hos&&d>900)continue;
    const p=proj(e.x,e.y+3,e.z);if(!p||p[0]<0||p[0]>cw||p[1]<0||p[1]>ch)continue;const s=(e.k==='sam'?9:7)*U;hx.strokeStyle=hos?HR:FAC[e.fac]?FAC[e.fac].col:HGD;hx.lineWidth=1.6*U;hx.beginPath();
    hx.moveTo(p[0]-s,p[1]-s*.4);hx.lineTo(p[0]-s,p[1]-s);hx.lineTo(p[0]-s*.4,p[1]-s);hx.moveTo(p[0]+s,p[1]+s*.4);hx.lineTo(p[0]+s,p[1]+s);hx.lineTo(p[0]+s*.4,p[1]+s);hx.stroke()}
  // loot on the ground: a small label in the item's colour
  for(const e of G.ents)if(e.surr&&!e.taken&&e.hp<=0){const d=Math.hypot(e.x-h.x,e.z-h.z);if(d>1200)continue;const p=proj(e.x,e.y+3,e.z);if(p)stxt(fitTxt(t('hud.surrendered'),200*U,11),p[0],p[1],11,'#ffffff','center',700,SANS)}
  for(const w of G.salv||[]){if(w.done)continue;const d=Math.hypot(w.x-h.x,w.z-h.z);if(d>700)continue;const p=proj(w.x,terrH(w.x,w.z)+4,w.z);if(p)stxt(fitTxt(t('salv.mark')+' '+t('ui.m',{n:nf(Math.round(d))}),200*U,11),p[0],p[1],11,'#c9b38a','center',600,SANS)}
  for(const k of G.marks||[]){const p=proj(k.x,terrH(k.x,k.z)+6,k.z);if(p)stxt(fitTxt(t(k.k)+' '+t('ui.m',{n:nf(Math.round(Math.hypot(k.x-h.x,k.z-h.z)))}),220*U,12),p[0],p[1],12,'#ffd35a','center',700,SANS)}
  for(const e of G.ents)if(e.k==='loot'){const d=Math.hypot(e.x-h.x,e.z-h.z);if(d>900)continue;const p=proj(e.x,e.y+4,e.z);if(p)stxt(fitTxt(itemName(e.it),180*U,11),p[0],p[1],11,RARITY[e.it.r].col,'center',700,SANS)}
  // the objective in the world, or an arrow at the screen edge
  const o=objective();if(o){const oy=(o.y!==undefined?o.y:groundAt(o.x,o.z))+6,d=Math.hypot(o.x-h.x,o.z-h.z),p=proj(o.x,oy,o.z);
    const lab=o.label+'  '+(d>=1000?t('ui.km',{n:nf1(d/1000)}):t('ui.m',{n:Math.round(d)}));
    if(p&&p[0]>20&&p[0]<cw-20&&p[1]>20&&p[1]<ch-20-bot){const[x,y]=p,s=(9+Math.sin(G.t*4)*1.5)*U;hx.strokeStyle=HY;hx.lineWidth=2*U;hx.beginPath();hx.moveTo(x,y-s);hx.lineTo(x+s,y);hx.lineTo(x,y+s);hx.lineTo(x-s,y);hx.closePath();hx.stroke();stxt(lab,x,y-16*U,12,HY,'center',700,SANS)}
    else{const a=Math.atan2(o.x-h.x,-(o.z-h.z))-vehHeading(h),r=Math.min(cw,ch)*.36;const x=clamp(cw/2+Math.sin(a)*r*1.25,40*U,cw-40*U),y=clamp(ch/2-Math.cos(a)*r,90*U,ch-90*U-bot);
      hx.save();hx.translate(x,y);hx.rotate(a);hx.fillStyle=HY;hx.beginPath();hx.moveTo(0,-13*U);hx.lineTo(9*U,7*U);hx.lineTo(-9*U,7*U);hx.closePath();hx.fill();hx.restore();stxt(lab,x,y+26*U,11,HY,'center',700,SANS)}}
  // heading tape
  const tw=Math.min(420*U,cw*.55),ty=(PORT?118:34)*U;hx.save();hx.beginPath();hx.rect(cw/2-tw/2,ty-20*U,tw,44*U);hx.clip();
  for(let a=Math.floor((hd-70)/5)*5;a<=hd+70;a+=5){const x=cw/2+(a-hd)/70*tw/2,v=(a+360)%360;hx.fillStyle=HG;hx.fillRect(x,ty+(v%10?6:2)*U,1.5*U,(v%10?5:9)*U);
    if(v%30===0)txt(v%90===0?t('dir.'+v):String(v/10|0).padStart(2,'0'),x,ty-3*U,12,HG,'center',700)}
  if(o){const b=(Math.atan2(o.x-h.x,-(o.z-h.z))*180/Math.PI+360)%360,dd=angd(b*Math.PI/180,hd*Math.PI/180)*180/Math.PI;const x=cw/2+clamp(dd,-70,70)/70*tw/2;hx.fillStyle=HY;hx.beginPath();hx.moveTo(x,ty+20*U);hx.lineTo(x-6*U,ty+12*U);hx.lineTo(x+6*U,ty+12*U);hx.fill()}
  hx.restore();stxt(String(Math.round(hd)).padStart(3,'0'),cw/2,ty+36*U,13,HG,'center',700);
  // speed and height on either side of the centre
  const yy=PORT?ch*.42:ch*.5,gap=PORT?cw*.5-12*U-96*U:tw*.5+16*U;
  const lx=cw/2-gap-96*U,rx=cw/2+gap;panel(lx,yy-36*U,96*U,72*U);const spv=k==='car'?Math.abs(h.spd)*3.6:sp*1.944;
  txt(t(k==='car'?'hud.speed_kmh':'hud.speed'),lx+48*U,yy-16*U,10,HGD,'center');txt(nf(Math.round(spv)),lx+48*U,yy+8*U,20,HG,'center',700);txt(t(k==='car'?'hud.kmh':'hud.kt'),lx+48*U,yy+25*U,10,HGD,'center');
  panel(rx,yy-44*U,104*U,88*U);const ax=rx+52*U;
  if(k==='car'){txt(t('hud.throttle'),ax,yy-24*U,10,HGD,'center');txt(nf(Math.round(Math.abs(IN.thr)*100))+'%',ax,yy,20,HG,'center',700);txt(t(h.spd<-.5?'hud.reverse':'hud.drive'),ax,yy+22*U,11,HG,'center')}
  else{txt(t('hud.alt'),ax,yy-26*U,10,HGD,'center');txt(t('ui.m',{n:Math.round(alt)}),ax,yy-4*U,19,HG,'center',700);
    txt(t('hud.radar',{n:agl<500?t('ui.m',{n:Math.round(agl)}):'---'}),ax,yy+14*U,11,agl<12&&!h.onGround?HY:HG,'center');const vs=h.vy;txt((vs>=0?'▲ ':'▼ ')+nf1(Math.abs(vs)),ax,yy+31*U,11,vs<-6&&agl<60?HR:HG,'center')}
  // hover box: drift over the ground
  if(k==='heli'&&agl<80&&sp<18){const bx=cw/2,by=yy+(PORT?150:120)*U,r=34*U;hx.strokeStyle=HGD;hx.lineWidth=1.2*U;hx.beginPath();hx.arc(bx,by,r,0,TAU);hx.moveTo(bx-r,by);hx.lineTo(bx+r,by);hx.moveTo(bx,by-r);hx.lineTo(bx,by+r);hx.stroke();
    const vx=dot([h.vx,0,h.vz],nrm([h.ax[0],0,h.ax[2]])),vz=-dot([h.vx,0,h.vz],nrm([h.az[0],0,h.az[2]])),m=Math.hypot(vx,vz),s=m>0?Math.min(m,8)/8*r/m:0;
    hx.fillStyle=m<1?HG:HY;hx.beginPath();hx.arc(bx+vx*s,by-vz*s,4.5*U,0,TAU);hx.fill();txt(t('hud.drift'),bx,by+r+14*U,10,HGD,'center')}
  // attitude for aircraft
  if(k!=='car'){const pitch=Math.asin(clamp(-h.az[1],-1,1)),bank=-Math.asin(clamp(h.ax[1],-1,1)),cx=cw/2,cy=yy;hx.save();hx.translate(cx,cy);hx.rotate(-bank);
    const off=pitch*180/Math.PI*4*U;hx.strokeStyle=HGD;hx.lineWidth=1.4*U;for(const p of[-20,-10,0,10,20]){const y=off-p*4*U;if(Math.abs(y)>110*U)continue;const w=(p===0?80:32)*U;hx.beginPath();hx.moveTo(-w-30*U,y);hx.lineTo(-30*U,y);hx.moveTo(30*U,y);hx.lineTo(w+30*U,y);hx.stroke()}
    hx.restore();hx.strokeStyle=HG;hx.lineWidth=2*U;hx.beginPath();hx.moveTo(cx-26*U,cy);hx.lineTo(cx-10*U,cy);hx.lineTo(cx-5*U,cy+6*U);hx.moveTo(cx+26*U,cy);hx.lineTo(cx+10*U,cy);hx.lineTo(cx+5*U,cy+6*U);hx.stroke()}
  // systems, bottom left
  const pw=Math.min(230*U,cw*.46),rows=k==='heli'?5:4,ph=(rows*19+34)*U,px=12*U,py=ch-ph-12*U-bot;panel(px,py,pw,ph);let y=py+20*U;
  if(k==='heli'){bar(px+10*U,y,pw-10*U,t('hud.coll'),h.col,HG,nf(Math.round(h.col*100))+'%');y+=19*U;bar(px+10*U,y,pw-10*U,t('hud.rotor'),h.rpm/1.1,h.rpm<.9?HR:h.rpm>1.04?HY:HG,nf(Math.round(h.rpm*100))+'%');y+=19*U}
  else if(k==='plane'){bar(px+10*U,y,pw-10*U,t('hud.thr'),h.thr,HG,nf(Math.round(h.thr*100))+'%');y+=19*U}
  bar(px+10*U,y,pw-10*U,t('hud.fuel'),h.fuel,h.fuel<.2?HR:HG,nf(Math.round(h.fuel*100))+'%');y+=19*U;
  bar(px+10*U,y,pw-10*U,t('hud.hull'),h.hull/h.S.hull,h.hull<h.S.hull*.35?HR:h.hull<h.S.hull*.65?HY:HG,nf(Math.max(0,Math.round(h.hull))));y+=19*U;
  if(k==='car')bar(px+10*U,y,pw-10*U,t('hud.speed_kmh'),Math.abs(h.spd)/VEH[h.v].vmax,HG,nf(Math.round(Math.abs(h.spd)*3.6)));
  else if(k==='plane')bar(px+10*U,y,pw-10*U,t('hud.lift'),clamp(sp/VEH[h.v].vmin,0,1.5)/1.5,sp<VEH[h.v].vmin*1.08?HR:HG,nf(Math.round(sp*1.944)));
  else bar(px+10*U,y,pw-10*U,t('hud.power'),h.thrust/1.7,h.thrust>1.45?HY:HG,nf(Math.round(clamp(h.col*(h.eng?1:0)*100,0,120)))+'%');
  y+=20*U;txt(fitTxt(vehLabel(h.g||h)+'  ·  '+t(h.eng?'hud.eng_on':'hud.eng_off')+(k==='heli'?'  ·  '+t(SET.assist?'hud.assist':'hud.manual'):''),pw-20*U,10),px+10*U,y,10,h.eng?HGD:HR);
  // weapons and cabin, bottom right
  const qw=Math.min(210*U,cw*.42),qr=[];if(h.S.gun){qr.push([t('hud.gun'),h.gun,h.gun<h.S.gun.ammo*.15]);if(h.S.gun.heat)qr.push(['',0,0,1])}if(h.S.pod)qr.push([t(h.S.pod.bomb?'hud.bombs':k==='car'?'hud.launcher':'hud.pod'),h.rkt,h.rkt<3]);if(h.S.flares)qr.push([t(k==='car'?'hud.smoke':'hud.flares'),h.flr,h.flr<3]);
  const qh=(qr.length*19+44)*U,qx=cw-qw-12*U,qy=ch-qh-12*U-bot;panel(qx,qy,qw,qh);let q=qy+22*U;
  for(const r of qr){if(r[3]){const hv=h.gh||0,hot=h.ghL>0||hv>.8;bar(qx+12*U,q,qw-18*U,t('hud.heat'),hv,hot?HR:HG,h.ghL>0?t('hud.hot'):Math.round(hv*100)+'%');q+=19*U;continue}txt(fitTxt(r[0],qw*.6,11),qx+12*U,q,11,HGD);txt(nf(r[1]),qx+qw-12*U,q,14,r[2]?HR:HG,'right',700);q+=19*U}
  if(!qr.length){txt(t('hud.unarmed'),qx+12*U,q,11,HGD);q+=19*U}
  const pax=paxN(h);txt(fitTxt(t('hud.cabin',{n:pax,cap:h.S.seats})+(h.S.crates?'  '+t('hud.crates',{n:h.crates,cap:h.S.crates}):''),qw-24*U,11),qx+12*U,q+2*U,11,pax||h.crates?HY:HGD);
  if(h.mercs.length)txt(fitTxt(t('hud.squad_aboard',{count:h.mercs.length}),qw-24*U,10),qx+12*U,q+18*U,10,HG);{const fo=hudFo();if(fo)txt(fo,qx+qw-12*U,q+18*U,10,HY,'right',700)}
  // the job, top left
  const m=G.mission,mw=PORT?cw-24*U:Math.min(380*U,cw*.4),my=(PORT?14:14)*U;panel(12*U,my,mw,56*U);
  const ttl=m?offerTitle(m):t('hud.no_job'),sub=m?plain(objText(m)):plain(tc('hud.no_job_sub',{}));
  stxt(fitTxt(ttl,mw-110*U,13,700,SANS),24*U,my+22*U,13,m?HY:HG,'left',700,SANS);txt(fitTxt(sub,mw-24*U,11,500,SANS),24*U,my+42*U,11,HG,'left',500,SANS);txt(t('ui.cr_n',{cr:nf(CAR.cr)}),12*U+mw-10*U,my+22*U,12,HGD,'right',700);
  // minimap, top right (moves under the job panel on a phone held upright)
  {const r=(PORT?54:70)*U,mx=cw-r-14*U,mmy=PORT?my+56*U+r+12*U+44*U:my+r;drawMini(mx,mmy,r,h)}
  // warnings
  const warns=[];if(G.launch>0)warns.push([t('warn.launch'),(G.t*6|0)%2?HR:HY]);else if(G.lock>.05)warns.push([t(G.lock>=.98?'warn.lock':'warn.search'),G.lock>=.98?HR:HY]);
  if(k==='heli'){if(!h.onGround&&h.rpm<.88)warns.push([t('warn.rpm'),HR]);if(h.vrs>.3)warns.push([t('warn.vrs'),HR]);if(!h.eng)warns.push([t('warn.engine'),HR]);if(h.tailHP<=0)warns.push([t('warn.tail'),HR])}
  if(k==='plane'&&!h.onGround&&sp<VEH[h.v].vmin*1.05)warns.push([t('warn.stall'),HR]);
  if(k!=='car'&&!h.onGround&&agl<45&&h.vy<-9)warns.push([t('warn.pull_up'),HR]);if(h.fuel<.15)warns.push([t('warn.fuel'),HY]);if(h.hull<h.S.hull*.3)warns.push([t('warn.hull'),HR]);
  if(G.raid)warns.push([t('warn.raid'),HR]);if(Math.max(Math.abs(h.x),Math.abs(h.z))>MAPR+250)warns.push([t('warn.edge'),HY]);
  warns.slice(0,3).forEach((w,i)=>stxt(w[0],cw/2,ty+66*U+i*24*U,15,w[1],'center',800,SANS));
  // banner
  if(G.banner){const b=G.banner,a=clamp(Math.min(b.age*3,(b.dur-b.age)*2),0,1);hx.globalAlpha=a;stxt(fitTxt(b.t,cw*.9,32,800,SANS),cw/2,ch*.3,32,'#fff','center',800,SANS);stxt(fitTxt(b.s,cw*.9,14,600,SANS),cw/2,ch*.3+30*U,14,HY,'center',600,SANS);hx.globalAlpha=1}
  // first-flight tips for the device in use
  if(G.tip>0&&!m){const dev=LASTDEV,ks=[1,2,3].map(i=>`tip.${dev}.${k}${i}`);hx.globalAlpha=clamp(G.tip/2,0,1);ks.forEach((id,i)=>{const s=plain(tc(id));stxt(fitTxt(s,cw*.92,13,600,SANS),cw/2,ch*(PORT?.2:.22)+i*22*U+(PORT?60*U:0),13,'#fff','center',600,SANS)});hx.globalAlpha=1}
  if(G.hurt>.05){hx.fillStyle=`rgba(255,40,20,${G.hurt*.25})`;hx.fillRect(0,0,cw,ch)}
  if(tch)drawTouch();updPromptUI()}
function drawMini(cx,cy,r,h){hx.save();hx.beginPath();hx.arc(cx,cy,r,0,TAU);hx.fillStyle='rgba(0,0,0,.35)';hx.fill();hx.clip();
  const range=miniRange(h),hd=vehHeading(h),k=r/range,inf=miniInf(h);hx.translate(cx,cy);hx.rotate(-hd);
  if(MAPIMG){const S=MAPR*2.2,px=S*k;hx.globalAlpha=.85;hx.drawImage(MAPIMG,(-MAPR*1.1-h.x)*k,(-MAPR*1.1-h.z)*k,px,px);hx.globalAlpha=1}
  for(const s of SITES){const x=(s.x-h.x)*k,y=(s.z-h.z)*k;if(Math.abs(x)>r*1.5||Math.abs(y)>r*1.5)continue;hx.fillStyle=s.type==='base'?'#7dff9a':FAC[s.own]?FAC[s.own].col:'#fff';hx.fillRect(x-3*U,y-3*U,6*U,6*U)}
  for(const e of G.ents){if(e.hp<=0)continue;let c=null;if((e.k==='aa'||e.k==='sam')&&entHostile(e))c=HR;else if((e.k==='tech'||e.k==='truck')&&(entHostile(e)||e.esc))c=e.esc?'#9effb0':HR;else if(e.k==='loot')c=RARITY[e.it.r].col;else if(e.k==='merc')c=e.sup>=1?'#ffd27f':'#9effb0';else if(e.k==='rh')c=entHostile(e)?HR:'#c98bff';else if(e.sn&&e.hp>0&&entHostile(e)&&(inf||snSpot(h)))c=e.sup>=1?'#c8d0ff':'#ff3b3b';else if(inf&&e.k==='inf'&&entHostile(e))c=e.sup>=1?'#c8d0ff':'#ff9a7a';if(!c)continue;
    const x=(e.x-h.x)*k,y=(e.z-h.z)*k;if(Math.hypot(x,y)>r*1.4)continue;hx.fillStyle=c;hx.beginPath();hx.arc(x,y,2.2*U,0,TAU);hx.fill()}
  for(const m of G.missiles){const x=(m.x-h.x)*k,y=(m.z-h.z)*k;hx.fillStyle='#fff';hx.fillRect(x-1.5,y-1.5,3,3)}
  const o=objective();if(o){let x=(o.x-h.x)*k,y=(o.z-h.z)*k;const l=Math.hypot(x,y);if(l>r-6*U){x*=(r-6*U)/l;y*=(r-6*U)/l}hx.fillStyle=HY;hx.beginPath();hx.arc(x,y,4*U,0,TAU);hx.fill()}
  hx.restore();hx.strokeStyle=HGD;hx.lineWidth=1.2*U;hx.beginPath();hx.arc(cx,cy,r,0,TAU);hx.stroke();
  hx.fillStyle='#fff';hx.beginPath();hx.moveTo(cx,cy-6*U);hx.lineTo(cx+4.5*U,cy+5*U);hx.lineTo(cx-4.5*U,cy+5*U);hx.closePath();hx.fill();
  const nx=cx-Math.sin(-hd)*(r-9*U),ny=cy-Math.cos(-hd)*(r-9*U);txt(t('dir.0'),nx,ny+4*U,11,HG,'center',800)}
function drawTouch(){const s=TS.L;if(s&&s.id!==null){const R=Math.min(70,innerWidth*.12);hx.strokeStyle='rgba(255,255,255,.4)';hx.lineWidth=2;hx.beginPath();hx.arc(s.ox,s.oy,R,0,TAU);hx.stroke();
  hx.fillStyle='rgba(150,255,170,.4)';hx.beginPath();hx.arc(s.ox+s.x*R,s.oy+s.y*R,R*.42,0,TAU);hx.fill()}
  const sl=$('tS');if(sl&&HL){const v=HL.kind==='heli'?HL.col:HL.kind==='plane'?HL.thr:0;sl.querySelector('i').style.height=(v*100)+'%'}}
