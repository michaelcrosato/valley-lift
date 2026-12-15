// ---------------------------------------------------------------- the fossil dig: a dig team has found a great beast's bones on a ridge and wrapped them in four plaster jackets. Hook each one under the helicopter and fly it to the museum without jolting it, before the rains wash out the site. A private collector pays more, and asks no questions
const kbOf=()=>CAR&&CAR.kb||null;
const KB_N=4,KB_LINE=12,KB_HOOK=6,KB_V=2,KB_HOLD=3,KB_DROP=20,KB_G=5,KB_JOLT=.02,KB_HIT=.3,KB_LIMIT=1200;
function kbMake(){const tw=towns();if(tw.length<1)return null;for(let k=0;k<80;k++){const T=pick(tw);if(!T)continue;const a=Math.random()*TAU,r=rnd(1500,3000),x=T.x+Math.cos(a)*r,z=T.z+Math.sin(a)*r;if(Math.abs(x)>MAPR*.85||Math.abs(z)>MAPR*.85)continue;const g=terrH(x,z);if(g<WATER+15)continue;
    const b=a+rnd(1.5,4.5),q=rnd(1000,2500),cx=T.x+Math.cos(b)*q,cz=T.z+Math.sin(b)*q;if(Math.abs(cx)>MAPR*.9||Math.abs(cz)>MAPR*.9||terrH(cx,cz)<WATER+2)continue;const own=SITE[T.id]&&SITE[T.id].own;
    const js=[];for(let i=0;i<KB_N;i++){const jx=x+(i%2?8:-8),jz=z+(i<2?6:-6);js.push({x:jx,z:jz,y:terrH(jx,jz),st:'site',dmg:0})}
    return{town:T.id,x,z,cx,cz,own:FACS.includes(own)?own:null,st:'offer',t:0,js,hk:-1,hold:0,hit:0,pv:null,mus:0,col:0,cr:0,per:Math.round((60+CAR.pilot.lvl*5)/10)*10}}return null}
function kbStart(){if(kbOf())return null;const J=kbMake();if(!J)return null;CAR.kb=J;radio('ops','ops.kb_call',{town:siteName(J.town)});kbMarks();saveCareer();return J}
function kbTake(){const J=kbOf();if(!J||J.st!=='offer')return'no';J.st='on';J.t=0;radio('ops','ops.kb_take',{town:siteName(J.town)});kbEnts();kbMarks();saveCareer();return'ok'}
function kbMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.kb2);const J=kbOf();if(!J)return;const T=SITE[J.town];if(J.st!=='on'){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.kb_museum',kb2:1});return}
  if(J.hk>=0){if(T)G.marks.push({x:T.x,z:T.z,k:'mark.kb_museum',kb2:1});G.marks.push({x:J.cx,z:J.cz,k:'mark.kb_collector',kb2:1})}else G.marks.push({x:J.x,z:J.z,k:'mark.kb_dig',kb2:1})}
function kbEnts(){if(!G)return;G.ents=G.ents.filter(e=>e.k!=='kbjacket');const J=kbOf();if(!J||J.st!=='on')return;J.js.forEach((j,i)=>{if(j.st==='site'||j.st==='hook')G.ents.push({k:'kbjacket',x:j.x,y:j.y,z:j.z,i})})}
function kbDeliver(to){const J=kbOf();if(!J||J.hk<0)return'no';const j=J.js[J.hk];J.hk=-1;j.st=to;const q=Math.max(0,1-j.dmg);let cr;
  if(to==='museum'){cr=Math.round(J.per*2*q/10)*10;J.mus++;addXP(2);radio('pilot','pilot.kb_museum',{q:Math.round(q*100),cr:nf(cr)})}else{cr=Math.round(J.per*3*q/10)*10;J.col++;deed('greed',1);addXP(1);radio('pilot','pilot.kb_collector',{q:Math.round(q*100),cr:nf(cr)})}
  if(cr)money(cr);J.cr+=cr;kbEnts();if(J.js.every(j=>j.st==='museum'||j.st==='collector'||j.st==='lost'))kbFinish();else{kbMarks();saveCareer()}return'ok'}
function kbFinish(){const J=kbOf();if(!J)return;const done=J.js.filter(j=>j.st==='museum'),avg=done.length?done.reduce((s,j)=>s+j.dmg,0)/done.length:1;let bonus=0;
  if(J.mus===KB_N&&avg<.25){bonus=J.per*2;money(bonus);deed('honor',1)}if(J.own)addRep(J.own,J.col?-1:(J.mus?1:0),true);addXP(2);
  radio('ops',J.mus===KB_N?'ops.kb_whole':J.col?'ops.kb_sold':'ops.kb_part',{m:J.mus,c:J.col,cr:nf(J.cr+bonus)});logE('log.kb',{m:J.mus,c:J.col,cr:nf(J.cr+bonus)});kbEnd(J.mus===KB_N?'whole':J.col?'sold':'part')}
function kbEnd(how){CAR.kbN=(CAR.kbN||0)+1;CAR.kbK=CAR.kbK||{whole:0,part:0,sold:0};if(CAR.kbK[how]!=null)CAR.kbK[how]++;CAR.kb=null;if(G)G.ents=G.ents.filter(e=>e.k!=='kbjacket');kbMarks();saveCareer()}
function updFossil(dt){const J=kbOf();if(!J||!G||state!=='play'||J.st!=='on')return;if(!G.marks.some(k=>k.kb2))kbMarks();if(!G.ents.some(e=>e.k==='kbjacket')&&J.js.some(j=>j.st==='site'||j.st==='hook'))kbEnts();J.t+=dt;J.hit=Math.max(0,J.hit-dt);
  if(J.t>KB_LIMIT){let n=0;for(const j of J.js)if(j.st==='site'){j.st='lost';n++}if(n){radio('ops','ops.kb_rain',{n});kbEnts()}if(J.hk<0){kbFinish();return}}
  const h=HL;if(!h||h.kind!=='heli'||!h.alive)return;const v=Math.hypot(h.vx||0,h.vy||0,h.vz||0);
  if(J.hk>=0){const j=J.js[J.hk];j.x=h.x;j.z=h.z;j.y=h.y-KB_LINE;const g=Math.max(terrH(h.x,h.z),WATER);
    if(J.pv&&dt>0){const a=Math.hypot((h.vx||0)-J.pv[0],(h.vy||0)-J.pv[1],(h.vz||0)-J.pv[2])/dt;if(a>KB_G){j.dmg=Math.min(1,j.dmg+(a-KB_G)*dt*KB_JOLT);G.prompt={k:'ui.kb_jolt',v:{q:Math.round((1-j.dmg)*100)},age:0}}}J.pv=[h.vx||0,h.vy||0,h.vz||0];
    if(j.y<g+.5&&J.hit<=0&&v>KB_V){J.hit=2;j.dmg=Math.min(1,j.dmg+KB_HIT);radio('pilot','pilot.kb_hit',{q:Math.round((1-j.dmg)*100)})}
    const e=G.ents.find(e=>e.k==='kbjacket'&&e.i===J.hk);if(e){e.x=j.x;e.y=j.y;e.z=j.z}
    const T=SITE[J.town],agl=h.y-g;if(agl<KB_DROP&&v<KB_V*1.5){if(T&&Math.hypot(h.x-T.x,h.z-T.z)<KB_DROP){kbDeliver('museum');return}if(Math.hypot(h.x-J.cx,h.z-J.cz)<KB_DROP){kbDeliver('collector');return}}
    if(G.prompt&&G.prompt.k==='ui.kb_jolt')return;G.prompt={k:'ui.kb_carry',v:{q:Math.round((1-j.dmg)*100)},age:0};return}
  J.pv=null;let best=-1,bd=1e9;J.js.forEach((j,i)=>{if(j.st!=='site')return;const d=Math.hypot(h.x-j.x,h.z-j.z);if(d<bd){bd=d;best=i}});if(best<0)return;const j=J.js[best],ab=h.y-j.y;
  if(bd<KB_HOOK&&ab>=KB_LINE-4&&ab<=KB_LINE+8&&v<KB_V){J.hold+=dt;G.prompt={k:'ui.kb_hook',v:{s:Math.max(0,Math.ceil(KB_HOLD-J.hold))},age:0};if(J.hold>=KB_HOLD){J.hold=0;J.hk=best;j.st='hook';J.pv=[h.vx||0,h.vy||0,h.vz||0];radio('pilot','pilot.kb_hooked');kbMarks();saveCareer()}return}
  J.hold=0;if(bd<150)G.prompt={k:'ui.kb_site',v:{n:J.js.filter(j=>j.st==='site').length,m:Math.max(0,Math.ceil((KB_LIMIT-J.t)/60))},age:0}}
function kbDay(){const J=kbOf();if(J){if(J.st==='offer'&&Math.random()<.3){CAR.kb=null;kbMarks();saveCareer()}return}if(CAR.day>6&&Math.random()<.03)kbStart()}
function kbHTML(){const J=kbOf();if(!J&&!CAR.kbN)return'';const K=CAR.kbK||{whole:0,part:0,sold:0};let s=`<div class="item"><b>${th('kb.title')}</b>`+(CAR.kbN?` ${chip(th('kb.n',{a:K.whole,b:K.part,c:K.sold}),'#e8dcc0')}`:'');
  if(!J)return s+`<p>${th('kb.none')}</p></div>`;if(J.st==='offer')return s+`<p>${th('kb.offer',{town:siteName(J.town),cr:nf(J.per*2)})}</p>`+B(th('kb.take'),()=>{kbTake();renderUI()},{k:'kbtake'})+'</div>';
  return s+`<p>${th('kb.on',{town:siteName(J.town),m:J.mus,c:J.col,n:J.js.filter(j=>j.st==='site').length,t:Math.max(0,Math.ceil((KB_LIMIT-J.t)/60))})}</p></div>`}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+kbHTML()}
{const d2=drawEnt2;drawEnt2=function(e,s){if(e.k!=='kbjacket')return d2(e,s);const J=kbOf(),j=J&&J.js[e.i],dm=j?j.dmg:0;drawMesh(MESH.crate,model(e.x,e.y,e.z,e.i*.7,0,0,2.2,1,1.4),[.92-dm*.4,.9-dm*.5,.82-dm*.5]);
  if(J&&J.hk===e.i&&HL)drawMesh(MESH.pole,model(e.x,e.y+1,e.z,0,0,0,.5,Math.max(.1,(HL.y-e.y-1)/9),.5),[.15,.15,.15])}}
