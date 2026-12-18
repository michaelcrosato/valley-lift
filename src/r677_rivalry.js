// Round 677: friendly rivalries. Two crewmates of the same rank with a competitive streak (a hothead, a gambler, or someone sharp) start keeping score of who flies more jobs. Each week the one ahead crows and the one behind sulks, unless they're good friends, when it just spurs them both on. After four weeks the rivalry winds down and whoever won more weeks gets the bragging rights.
function frvUp(m,n){m.mood=clamp((m.mood||0)+n,0,100)}
function frvKeen(m){return m.quirk==='hothead'||m.quirk==='gambler'||m.trait==='sharp'}
function frvPair(){const R0=CAR&&CAR.frv;if(!R0)return null;const by=new Map(bnkAll().map(m=>[m.id,m]));const a=by.get(R0.a),b=by.get(R0.b);if(!a||!b){CAR.frv=null;return null}return[a,b]}
function frvStart(){const L=bnkAll().filter(m=>m.st==='ok');for(const a of L)for(const b of L){if(a===b||a.id>b.id||(a.lvl||1)!==(b.lvl||1)||!(frvKeen(a)||frvKeen(b)))continue;
  CAR.frv={a:a.id,b:b.id,ja:a.jobs||0,jb:b.jobs||0,wa:0,wb:0,wk:0};return[a,b]}return null}
function frvDay(){if(!CAR)return'none';if((CAR.day||0)%7!==0)return'none';let p=frvPair();
  if(!p){p=frvStart();if(p)radio('m:'+mercName(p[0]),'frv.start',{name:mercName(p[1])});return p?'start':'none'}
  const R0=CAR.frv,[a,b]=p;const da=(a.jobs||0)-R0.ja,db=(b.jobs||0)-R0.jb;R0.ja=a.jobs||0;R0.jb=b.jobs||0;R0.wk++;
  const pals=(a.rel[b.id]||0)>=40&&(b.rel[a.id]||0)>=40;let out='tie';
  if(da!==db){const [w,l]=da>db?[a,b]:[b,a];if(w===a)R0.wa++;else R0.wb++;out='lead';if(pals){frvUp(w,1);frvUp(l,1)}else{frvUp(w,1);frvUp(l,-1)}}
  if(R0.wk>=4){const champ=R0.wa===R0.wb?null:(R0.wa>R0.wb?a:b);if(champ){frvUp(champ,2);champ.hist=champ.hist||[];champ.hist.push({d:CAR.day,k:'hist.frv_won',v:{name:mercName(champ===a?b:a)}});radio('m:'+mercName(champ),'frv.won',{name:mercName(champ===a?b:a)})}
    a.rel[b.id]=clamp((a.rel[b.id]||0)+2,-100,100);b.rel[a.id]=clamp((b.rel[a.id]||0)+2,-100,100);CAR.frv=null;CAR.frvN=(CAR.frvN||0)+1;return'end'}
  return out}
{const ur=updRout;updRout=function(dt){ur(dt);if(!CAR||state!=='play')return;if(CAR.frvD===CAR.day)return;if(CAR.frvD!==undefined)frvDay();CAR.frvD=CAR.day}}
function frvHTML(){const p=CAR&&frvPair();if(!p)return'';const R0=CAR.frv;return'<div class="stat">'+th('frv.score',{a:mercName(p[0]),b:mercName(p[1]),wa:R0.wa,wb:R0.wb})+'</div>'}
{const cr=TAB.crew;TAB.crew=()=>cr()+frvHTML()}
