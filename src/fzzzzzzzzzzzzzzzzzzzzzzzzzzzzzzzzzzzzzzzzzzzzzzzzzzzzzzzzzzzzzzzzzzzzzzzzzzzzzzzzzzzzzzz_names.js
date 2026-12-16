// ---------------------------------------------------------------- names earned in the field: the crew hands out nicknames for what people keep doing. Disarm enough wired bodies, hold the line against patrols, carry other people's letters, go through enough pockets, and the name sticks
const NK_RULES=[['wire',m=>(m.nkD||0)>=2],['post',m=>(m.nkH||0)>=2],['quill',m=>(m.hist||[]).filter(h=>h.k==='hist.pt_letter').length>=2],['magpie',m=>(m.nkS||0)>=15]];
function nkCheck(m){if(!m||m.nk||!CAR)return'';for(const[k,f]of NK_RULES)if(f(m)){m.nk=k;m.hist=m.hist||[];m.hist.push({d:CAR.day,k:'hist.nk',v:{nick:t('nk.'+k)}});radio('ops','ops.nk',{name:tn(m.n1)+' '+tn(m.n2),nick:t('nk.'+k)});return k}return''}
{const tr=ptTrap;ptTrap=function(e,b){const r=tr(e,b);if(r===1&&e&&e.m){e.m.nkD=(e.m.nkD||0)+1;nkCheck(e.m)}return r}}
{const tk=ptTake;ptTake=function(e,b){const was=b&&!b.ptk;const r=tk(e,b);if(was&&b.ptk&&e&&e.m&&r){e.m.nkS=(e.m.nkS||0)+1;nkCheck(e.m)}else if(e&&e.m)nkCheck(e.m);return r}}
{const fh=fdpHeld;fdpHeld=function(){const out=fdOut();const r=fh();if(r)for(const e of out){e.m.nkH=(e.m.nkH||0)+1;nkCheck(e.m)}return r}}
// more names for older habits: the medic who keeps dragging people back, the marksman who doesn't miss. The crew checks every few seconds; once a name sticks it stays
NK_RULES.push(['stitch',m=>(m.hist||[]).filter(h=>h.k==='hist.saved').length>=3],['hawk',m=>m.role==='marksman'&&(m.kills||0)>=25],['iron',m=>(m.hist||[]).filter(h=>h.k==='hist.crash').length>=2&&m.st!=='dead']);
{const ur=updRout;updRout=function(dt){ur(dt);if(!G||!CAR||state!=='play')return;if((G.nkT=(G.nkT||0)-dt)>0)return;G.nkT=5;for(const m of CAR.crew||[])nkCheck(m)}}
// a name carries a little weight: whoever's called Longsight shoots a touch truer, a Wirecutter knows wire whatever their trade, and a Magpie always finds a bit more
const NK_HAWK=1.05,NK_MAG=.5;
{const la=lifeAcc;lifeAcc=function(m){return la(m)*(m&&m.nk==='hawk'?NK_HAWK:1)}}
{const tr=ptTrap;ptTrap=function(e,b){const m=e&&e.m;if(!m||m.nk!=='wire'||m.role==='engineer')return tr(e,b);const r0=m.role;m.role='engineer';try{return tr(e,b)}finally{m.role=r0}}}
{const tk=ptTake;ptTake=function(e,b){const r=tk(e,b);if(r>0&&e&&e.m&&e.m.nk==='magpie'){const x=Math.round(r*NK_MAG/5)*5;if(x)money(x);return r+x}return r}}
// the crew names you too, once you've earned it: for how you treat the beaten, for the letters you carry, for how low you'll hover to keep them fed
const PNK_RULES=[['shepherd',()=>typeof cdName==='function'&&cdName()==='merciful'],['reaper',()=>typeof cdName==='function'&&cdName()==='ruthless'],['courier',()=>(CAR.ptDel||0)>=5],['treetop',()=>(CAR.fdKN||0)>=10]];
function pnkCheck(){if(!CAR||!CAR.pilot||CAR.pilot.nk)return'';for(const[k,f]of PNK_RULES)if(f()){CAR.pilot.nk=k;radio('ops','ops.pnk',{nick:t('pnk.'+k)});logE('log.pnk',{nick:t('pnk.'+k)});return k}return''}
{const fk=fdKick;fdKick=function(h,dt){const r=fk(h,dt);if(r&&CAR)CAR.fdKN=(CAR.fdKN||0)+1;return r}}
{const ur=updRout;updRout=function(dt){ur(dt);if(G&&CAR&&state==='play'&&G.nkT===5)pnkCheck()}}
{const pl=TAB.pilot;TAB.pilot=()=>{const nk=CAR&&CAR.pilot&&CAR.pilot.nk;return(nk?`<div class="item"><div class="stat"><span>${th('pnk.label')}</span><b>${th('pnk.'+nk)}</b></div></div>`:'')+pl()}}
// your name travels ahead of you: people who'd follow a Shepherd come looking, and so do people who'd follow a Reaper. A Courier or a Treetop is simply well thought of, and hires a little cheaper
const PNK_Q=.3,PNK_FEE=.9;
function pnkShape(m){const nk=CAR&&CAR.pilot&&CAR.pilot.nk;if(!m||!nk)return m;
  if(nk==='shepherd'&&Math.random()<PNK_Q)m.quirk=pick(['pious','romantic','veteran']);else if(nk==='reaper'&&Math.random()<PNK_Q)m.quirk=pick(['hothead','gambler']);
  else if(nk==='courier'||nk==='treetop'){m.fee=Math.round(m.fee*PNK_FEE/5)*5;m.pnk=1}return m}
{const gm=genMerc;genMerc=function(){return pnkShape(gm())}}
