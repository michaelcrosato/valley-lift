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
// the name gets ahead of you: a shepherd's downed riflemen give up more often; a reaper's kills pin the riflemen standing near the one who fell
const PNK_SURR=.5,PNK_FEAR=1.2,PNK_FEAR_R=40;
function pnkNick(){return CAR&&CAR.pilot&&CAR.pilot.nk||''}
function pnkSurr(e,roll){if(!e||e.surr||pnkNick()!=='shepherd')return false;if((roll===undefined?Math.random():roll)>=PNK_SURR)return false;pnkMs(e);if(!e.surr)return false;CAR.pnkS=(CAR.pnkS||0)+1;return true}
let pnkMs=maybeSurrender;
{const ms=maybeSurrender;pnkMs=ms;maybeSurrender=function(e){ms(e);pnkSurr(e)}}
function pnkFear(e){if(!e||!G||pnkNick()!=='reaper')return 0;let n=0;
  for(const f of G.ents)if(f!==e&&f.k==='inf'&&f.hp>0&&entHostile(f)&&Math.hypot(f.x-e.x,f.z-e.z)<PNK_FEAR_R){f.sup=Math.min(SUP_MAX,(f.sup||0)+PNK_FEAR);n++}
  if(n)CAR.pnkF=(CAR.pnkF||0)+n;return n}
{const he=hitEnt;hitEnt=function(e,n,me){const was=e&&e.hp>0;he(e,n,me);if(was&&me&&e.hp<=0&&e.k==='inf')pnkFear(e)}}
{const pl=TAB.pilot;TAB.pilot=()=>{const nk=pnkNick(),h=pl();if(!nk)return h;const c=nk==='shepherd'&&CAR.pnkS?chip(th('pnk.surr',{count:CAR.pnkS}),'#c8e6c9'):nk==='reaper'&&CAR.pnkF?chip(th('pnk.fear',{count:CAR.pnkF}),'#ffcdd2'):'';
  return h.replace('</b></div></div>','</b></div><p class="small">'+th('pnk.eff_'+nk)+'</p>'+c+'</div>')}}
// a treetop's squads hold out longer, trusting the supplies will come; a courier is greeted in any town where someone holds the place, once a day
const PNK_TREE=1.25,PNK_POST_REP=1,PNK_POST_TIP=10;
{const fl=fdLimit;fdLimit=function(out){return fl(out)*(pnkNick()==='treetop'?PNK_TREE:1)}}
function pnkPost(h){if(pnkNick()!=='courier'||!h||!landedOK(h))return null;
  const s=towns().find(s=>s.own&&s.own!=='you'&&s.own!=='relief'&&dist2(s,h)<320);if(!s)return null;
  const D=CAR.pnkPD=CAR.pnkPD||{};if(D[s.id]===CAR.day)return null;D[s.id]=CAR.day;
  addRep(s.own,PNK_POST_REP,true);money(PNK_POST_TIP);CAR.pnkP=(CAR.pnkP||0)+1;radio('ops','ops.pnk_post',{place:siteName(s.id)});return s.id}
{const ur=updRout;updRout=function(dt){ur(dt);if(G&&CAR&&state==='play'&&HL&&HL.onGround)pnkPost(HL)}}
{const pl=TAB.pilot;TAB.pilot=()=>{const h=pl();return pnkNick()==='courier'&&CAR.pnkP?h.replace('</b></div>','</b></div>'+chip(th('pnk.post',{count:CAR.pnkP}),'#fff3c4')):h}}
