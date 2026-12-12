// ---------------------------------------------------------------- distress calls: people in trouble out in the valley, if you choose to go
const SOS_K=['crash','stranded','fire','ambushed','flood'];
function nearestSite(x,z,f){let b=null,bd=1e9;for(const s of SITES){if(f&&!f(s))continue;const d=Math.hypot(s.x-x,s.z-z);if(d<bd){bd=d;b=s}}return b}
function dirWord(dx,dz){const a=Math.atan2(dx,-dz);const i=((Math.round(a/(Math.PI/4))%8)+8)%8;return t('dir.'+i)}
function startSOS(k){const h=HL;if(!h||!CAR)return null;const p=landSpot(h.x,h.z,rnd(1400,3200));if(!p)return null;k=k||pick(SOS_K);const n=k==='crash'?1+(Math.random()*2|0):k==='stranded'?2+(Math.random()*3|0):k==='flood'?3+(Math.random()*3|0):2+(Math.random()*2|0);
  const near=nearestSite(p.x,p.z,s=>s.type!=='base');const S={id:uid(),k,n,x:p.x,z:p.z,t:Math.round(Math.hypot(p.x-h.x,p.z-h.z)/30+200),f:near&&near.own};
  G.sos=S;G.marks=(G.marks||[]).filter(m=>!m.sos).concat([{x:S.x,z:S.z,k:'mark.sos',sos:1}]);
  if(k==='ambushed'){const fs=FACS.filter(f=>f!=='relief'&&f!==S.f);spawnHot({x:S.x,z:S.z},pick(fs))}
  radio('ops','ops.sos.'+k,{count:n,dir:dirWord(S.x-h.x,S.z-h.z),km:nf1(Math.hypot(S.x-h.x,S.z-h.z)/1000)});return S}
function sosClear(){G.sos=null;G.marks=(G.marks||[]).filter(m=>!m.sos)}
function updSOS(dt){const h=HL;if(!h||!h.alive||!CAR||state!=='play')return;
  if(!G.sos){G.sosT=(G.sosT===undefined?rnd(240,420):G.sosT)-dt;if(G.sosT<=0&&!G.mission){G.sosT=rnd(360,720);startSOS()}}
  else{const S=G.sos;S.t-=dt;if(S.t<=0){logE('log.sos_lost',{count:S.n});radio('ops','ops.sos_lost');sosClear()}}
  if(h.sosN&&landedOK(h)){const s=SITES.find(x=>(x.type==='town'||x.type==='base')&&Math.hypot(x.x-h.x,x.z-h.z)<x.ro+60&&(x.type==='base'||x.own==='you'||!hostileTo(x.own)));
    if(s){const n=h.sosN,cr=Math.round(n*rnd(120,220)*callK('rescuer')/10)*10;h.sosN=0;money(cr);addRep('relief',2+n,true);if(h.sosF&&FAC[h.sosF])addRep(h.sosF,2,true);deed('mercy',1);
      CAR.st.saved=(CAR.st.saved||0)+n;logE('log.sos_saved',{count:n,place:siteName(s.id),cr:nf(cr)});radio('ops','ops.sos_saved');moodAll(3);saveCareer()}}}
function sosAction(h){const S=G.sos;if(!S||!landedOK(h)||Math.hypot(S.x-h.x,S.z-h.z)>50)return null;
  return{k:'act.sos_board',v:{count:S.n},fn:()=>{const free=h.S.seats-paxN(h)-h.crates*CRATE_SEATS;if(free<S.n){G.prompt={k:'ui.no_seats',age:0};return}
    h.sosN=(h.sosN||0)+S.n;h.sosF=S.f;radio('pilot','pilot.sos_aboard',{count:S.n});sosClear()}}}
