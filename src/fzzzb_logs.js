// ---------------------------------------------------------------- heli-logging: a sawmill pays for logs cut on slopes too steep for trucks; hover over a log, hook it on the long line, fly it swinging to the log deck and set it down gently
const LOG_ROPE=16,LOG_COL=[.5,.36,.22];
const logOf=()=>CAR&&CAR.logj||null;
function logMake(){const s=pick(SITES.filter(x=>x.type==='town'&&!(FAC[x.own]&&hostileTo(x.own))));if(!s)return null;let deck=null;
  for(let i=0;i<30&&!deck;i++){const a=rnd(0,TAU),d=(s.ro||200)+rnd(60,140),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)<MAPR*.85&&Math.abs(z)<MAPR*.85&&terrH(x,z)>WATER+1)deck={x,z}}if(!deck)return null;
  const logs=[];let c=null;for(let i=0;i<300&&!c;i++){const a=rnd(0,TAU),d=rnd(600,1300),x=s.x+Math.cos(a)*d,z=s.z+Math.sin(a)*d;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85||terrH(x,z)<=WATER+3)continue;
    if(typeof sprFlat==='function'&&sprFlat(x,z)<.12&&i<200)continue;c={x,z}}if(!c)return null;
  const n=5+(Math.random()*3|0);for(let i=0;i<n;i++){let x=c.x+rnd(-45,45),z=c.z+rnd(-45,45);if(terrH(x,z)<=WATER+1){x=c.x;z=c.z}logs.push({x:+x.toFixed(1),z:+z.toFixed(1),st:0,hp:100,ry:+rnd(0,TAU).toFixed(2)})}
  return{site:s.id,dx:+deck.x.toFixed(1),dz:+deck.z.toFixed(1),logs,per:Math.round((140+CAR.pilot.lvl*8)/10)*10,due:CAR.day+3,hook:-1}}
function logMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.logj);const L=logOf();if(!L)return;G.marks.push({x:L.dx,z:L.dz,k:'mark.log_deck',logj:1});
  const p=L.logs.find(l=>l.st===0);if(p&&L.hook<0)G.marks.push({x:p.x,z:p.z,k:'mark.log_cut',logj:1})}
function logTake(){const o=CAR.logOff;if(!o||logOf())return'no';CAR.logj=o;CAR.logOff=null;radio('ops','ops.log_go',{place:siteName(o.site),count:o.logs.length});logMarks();saveCareer();return'ok'}
const logCount=(L,st)=>L.logs.filter(l=>l.st===st).length;
function logEnd(why){const L=logOf();if(!L)return 0;CAR.logj=null;G.logSw=null;logMarks();const n=logCount(L,1),pay=Math.round(n*L.per/10)*10;if(pay)money(pay);addXP(10+n*6);CAR.logN=(CAR.logN||0)+n;
  const o=SITE[L.site].own;if(FAC[o]){if(n===L.logs.length)addRep(o,2,true);else if(why==='late'&&n<L.logs.length/2)addRep(o,-1,true)}if(n)CAR.logCheap={site:L.site,until:CAR.day+4};
  radio('pilot','pilot.log_paid',{cr:nf(pay),count:n});logE('log.log_end',{place:siteName(L.site),n,m:L.logs.length,cr:nf(pay)});saveCareer();return pay}
function logPos(h){const S=G.logSw||(G.logSw={ox:0,oz:0,vx:0,vz:0});return{x:h.x+S.ox,y:h.y-LOG_ROPE,z:h.z+S.oz}}
function updLogs(dt){const L=logOf();if(!L||!G||state!=='play')return;if(!G.marks||!G.marks.some(k=>k.logj))logMarks();const h=HL;if(L.hook<0||!h)return;const l=L.logs[L.hook];
  if(!h.alive){l.st=2;L.hook=-1;logMarks();return}const S=G.logSw||(G.logSw={ox:0,oz:0,vx:0,vz:0}),ax=(h.vx-(S.pvx==null?h.vx:S.pvx))/Math.max(dt,1e-3),az=(h.vz-(S.pvz==null?h.vz:S.pvz))/Math.max(dt,1e-3);S.pvx=h.vx;S.pvz=h.vz;
  S.vx+=(-S.ox*GRAV/LOG_ROPE-ax*.5)*dt;S.vz+=(-S.oz*GRAV/LOG_ROPE-az*.5)*dt;S.vx*=Math.pow(.7,dt);S.vz*=Math.pow(.7,dt);S.ox=clamp(S.ox+S.vx*dt,-10,10);S.oz=clamp(S.oz+S.vz*dt,-10,10);
  h.vy-=GRAV*.16*dt;h.vx-=S.ox*.04*dt;h.vz-=S.oz*.04*dt;if(h.g&&typeof wrAdd==='function')wrAdd(h.g,'rot',.006*dt);
  const p=logPos(h),gy=groundAt(p.x,p.z);l.x=+p.x.toFixed(1);l.z=+p.z.toFixed(1);
  if(p.y<gy+.5){const sp=Math.hypot(h.vx,h.vz);if(sp>6){l.hp-=sp*dt*8;G.prompt={k:'ui.log_drag',age:0};if(l.hp<=0){l.st=2;L.hook=-1;G.logSw=null;radio('pilot','pilot.log_broke');logMarks()}}}
  if(Math.hypot(S.ox,S.oz)>6&&!G.logSwW){G.logSwW=1;radio('pilot','pilot.log_swing')}else if(Math.hypot(S.ox,S.oz)<2)G.logSwW=0}
function logAction(h){const L=logOf();if(!L||!G||h.onGround)return null;const agl=h.y-terrH(h.x,h.z);
  if(L.hook<0){for(let i=0;i<L.logs.length;i++){const l=L.logs[i];if(l.st!==0)continue;if(Math.hypot(l.x-h.x,l.z-h.z)<10&&agl>LOG_ROPE-5&&agl<LOG_ROPE+8)return{k:'act.log_hook',fn:()=>{L.hook=i;G.logSw={ox:0,oz:0,vx:0,vz:0};radio('pilot','pilot.log_hooked');logMarks()}}}return null}
  return{k:'act.log_drop',fn:()=>{const l=L.logs[L.hook],p=logPos(h),gy=groundAt(p.x,p.z),drop=p.y-gy;L.hook=-1;G.logSw=null;l.x=+p.x.toFixed(1);l.z=+p.z.toFixed(1);
    if(drop>8){l.st=2;radio('pilot','pilot.log_smash')}else if(Math.hypot(p.x-L.dx,p.z-L.dz)<35){l.st=1;radio('pilot','pilot.log_deck',{n:logCount(L,1),m:L.logs.length})}else radio('pilot','pilot.log_set');
    logMarks();if(!L.logs.some(x=>x.st===0))logEnd('done');saveCareer()}}}
function logDay(){const L=logOf();if(L){if(CAR.day>L.due)logEnd('late');return}if(CAR.logCheap&&CAR.day>CAR.logCheap.until)CAR.logCheap=null;
  if(CAR.logOff&&CAR.day>CAR.logOff.due)CAR.logOff=null;if(!CAR.logOff&&CAR.day>1&&Math.random()<(seasonOf()==='winter'?.1:.25))CAR.logOff=logMake()}
{const f=midPrice;midPrice=function(s,g){let k=f(s,g);const c=CAR&&CAR.logCheap;if(c&&s&&s.id===c.site&&g==='timber')k*=.85;return k}}
function logEnts(){if(!G)return;if(logOf()&&!G.ents.some(e=>e.k==='logs'))G.ents.push({k:'logs',x:0,z:0,y:0})}
{const u=updLogs;updLogs=function(dt){logEnts();return u(dt)}}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='logs')return d2(e,s);const L=logOf();if(!L)return;const E=CAM.eye,h=HL;
  for(let i=0;i<L.logs.length;i++){const l=L.logs[i];if(l.st===2&&i!==L.hook)continue;if(Math.hypot(l.x-E[0],l.z-E[2])>2200)continue;
    if(i===L.hook&&h&&h.alive){const p=logPos(h);drawMesh(MESH.drum,model(p.x,p.y,p.z,h.ry||0,0,Math.PI/2,.5,6,.5),LOG_COL);const mx=(p.x+h.x)/2,my=(p.y+h.y)/2,mz=(p.z+h.z)/2;
      drawMesh(MESH.pole,model(mx,my,mz,0,Math.atan2(h.z-p.z,LOG_ROPE),-Math.atan2(h.x-p.x,LOG_ROPE),.03,LOG_ROPE/2,.03),[.15,.15,.15]);continue}
    const y=groundAt(l.x,l.z)+.5;drawMesh(MESH.drum,model(l.x,y,l.z,l.ry,0,Math.PI/2,.5,6,.5),l.st===1?[.6,.45,.3]:LOG_COL)}
  const dy=groundAt(L.dx,L.dz);for(const sx of[-1,1])drawMesh(MESH.pole,model(L.dx+sx*8,dy+1,L.dz,0,0,0,.2,2,.2),[.4,.3,.2])}}
function logHTML(){const L=logOf(),o=CAR.logOff;if(!L&&!o)return'';let s=`<div class="item"><b>${th('logj.title')}</b>`+(CAR.logN?` ${chip(th('logj.count',{count:CAR.logN}),'#e8d3a8')}`:'');
  if(L)s+=`<p>${th('logj.on',{place:siteName(L.site),n:logCount(L,1),m:L.logs.length,cr:nf(L.per)})}</p>`+(logCount(L,2)?`<p class="warn small">${th('logj.lost',{count:logCount(L,2)})}</p>`:'')+`<p class="small">${th('logj.how',{n:LOG_ROPE})}</p>`;
  else s+=`<p>${th('logj.offer',{place:siteName(o.site),count:o.logs.length,cr:nf(o.per)})}</p>`+B(th('logj.take'),()=>{logTake();renderUI()},{k:'logt',cls:'primary'});return s+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+logHTML()}
