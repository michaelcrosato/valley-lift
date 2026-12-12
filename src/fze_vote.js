// ---------------------------------------------------------------- town votes: a faction's town picks who runs it, and both sides want a helicopter on their side
const voteOf=()=>CAR&&CAR.vote||null;
function voteStart(s){if(voteOf())return null;s=s||pick(SITES.filter(x=>x.type==='town'&&FAC[x.own]&&x.own!=='you'));if(!s)return null;
  const ch=pick(FACS.filter(f=>f!==s.own&&FAC[f]));if(!ch)return null;const pay=()=>Math.round((1500+CAR.pilot.lvl*200)*rnd(.8,1.3)/50)*50;
  const V=CAR.vote={site:s.id,inc:s.own,ch,day:CAR.day,due:CAR.day+6,sway:Math.round(rnd(-15,15)),side:null,ci:pay(),cc:pay(),act:-1,fly:-1,caught:0};
  radio('ops','ops.vote_start',{place:siteName(s.id)});logE('log.vote_start',{place:siteName(s.id),a:facName(V.inc),b:facName(ch)});
  addDecision('vote_side',{place:siteName(s.id),a:facName(V.inc),b:facName(ch),ca:nf(V.ci),cb:nf(V.cc)},{site:s.id,day:V.day},['inc','ch','none']);voteMarks();return V}
EVR.vote_side=(o,d)=>{const V=voteOf();if(!V||V.site!==d.site||V.day!==d.day)return;V.side=o==='none'?null:o;if(V.side){const f=V[V.side];addRep(f,1,true);radio('fac:'+f,'fac.vote_hired',{place:siteName(V.site)})}};
const voteDir=V=>V.side==='ch'?1:-1;
function voteMarks(){if(!G)return;G.marks=(G.marks||[]).filter(k=>!k.vote);const V=voteOf();if(V){const s=SITE[V.site];if(s)G.marks.push({x:s.x,z:s.z,k:'mark.vote',vote:1})}}
function voteDay(){const V=voteOf();if(!V){if(CAR.day>5&&CAR.day%9===4&&Math.random()<.7)voteStart();return}
  V.sway+=Math.round(rnd(-4,4));if(CAR.day>=V.due)voteEnd()}
function voteEnd(){const V=voteOf();if(!V)return;CAR.vote=null;voteMarks();const s=SITE[V.site];if(!s)return;
  const chWin=Math.random()*100<50+clamp(V.sway,-45,45),win=chWin?V.ch:V.inc,lose=chWin?V.inc:V.ch;
  if(chWin&&s.own===V.inc)setOwner(s,V.ch,'vote');
  logE(chWin?'log.vote_flip':'log.vote_keep',{place:siteName(V.site),fac:facName(win)});radio('ops',chWin?'ops.vote_flip':'ops.vote_keep',{place:siteName(V.site),fac:facName(win)});
  if(V.side){const mine=V[V.side];if(mine===win){money(V.side==='ch'?V.cc:V.ci);addRep(mine,6,true);addRep(lose,-4,true);ldrMem(mine,'mem.vote_won',{place:siteName(V.site)});logE('log.vote_paid',{fac:facName(mine),cr:nf(V.side==='ch'?V.cc:V.ci)})}
    else{addRep(mine,-2,true);logE('log.vote_lost',{fac:facName(mine)})}}
  saveCareer()}
// a low pass over the town with the loudspeaker, once a day
function updVote(dt){const V=voteOf();if(!V||!G||state!=='play')return;if(G.voteMk!==G.ents){G.voteMk=G.ents;voteMarks()}
  const h=HL,s=SITE[V.site];if(!V.side||!h||!h.alive||h.onGround||!s||V.fly===CAR.day)return;
  if(Math.hypot(s.x-h.x,s.z-h.z)<260&&h.y-terrH(h.x,h.z)<110){V.fly=CAR.day;V.sway+=4*voteDir(V);radio('ops','ops.vote_pass',{fac:facName(V[V.side])})}}
function voteAction(h){const V=voteOf();if(!V||!V.side||V.act===CAR.day||!landedOK(h))return null;const s=SITE[V.site];if(!s||Math.hypot(s.x-h.x,s.z-h.z)>180)return null;
  return{k:'act.vote',v:{place:siteName(V.site)},fn:()=>{V.act=CAR.day;addDecision('vote_act',{place:siteName(V.site),fac:facName(V[V.side]),cr:nf(600)},{site:V.site,day:CAR.day},['rally','scare','stuff','leave'])}}}
EVR.vote_act=(o,d)=>{const V=voteOf();if(!V||V.site!==d.site||!V.side)return;const dir=voteDir(V),mine=V[V.side],them=V[V.side==='ch'?'inc':'ch'];
  if(o==='rally'){if(!canPay(600))return logE('log.vote_broke');money(-600);V.sway+=14*dir;deed('honor',1);logE('log.vote_rally',{place:siteName(V.site)})}
  else if(o==='scare'){V.sway+=24*dir;deed('ruth',2);const T=CAR.tw&&CAR.tw[V.site];if(T)T.unrest=Math.min(100,T.unrest+10);
    if(Math.random()<.4){V.caught++;addRep(them,-8,true);V.sway-=8*dir;logE('log.vote_scare_seen',{fac:facName(them)})}else logE('log.vote_scare',{place:siteName(V.site)})}
  else if(o==='stuff'){if(Math.random()<.3){V.caught++;addRep(them,-15,true);addRep(mine,-6,true);V.sway-=20*dir;deed('greed',1);logE('log.vote_stuff_caught',{place:siteName(V.site)});radio('ops','ops.vote_caught')}
    else{V.sway+=40*dir;deed('greed',1);logE('log.vote_stuff',{place:siteName(V.site)})}}};
function voteHTML(){const V=voteOf();if(!V)return'';const s=SITE[V.site];if(!s)return'';const p=clamp(50+V.sway,5,95);
  let h=`<h3>${th('vote.title')}</h3><div class="item"><p>${th('vote.text',{place:siteName(V.site),a:facName(V.inc),b:facName(V.ch),count:Math.max(0,V.due-CAR.day)})}</p>`;
  h+=`<p class="small">${th('vote.lean',{a:facName(V.inc),b:facName(V.ch)})}</p>${barH(p/100,'#ffd35a')}`;
  h+=V.side?`<p>${th('vote.side',{fac:facName(V[V.side]),cr:nf(V.side==='ch'?V.cc:V.ci)})}</p><p class="small">${th('vote.how')}</p>`:`<p class="small">${th('vote.free')}</p>`;
  if(V.caught)h+=`<p class="bad">${th('vote.caught',{count:V.caught})}</p>`;return h+'</div>'}
{const pj=TAB.jobs;TAB.jobs=()=>pj()+voteHTML()}
