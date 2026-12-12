// ---------------------------------------------------------------- letters from home: the people you left behind, and what you owe them
const HOME_REL=['sib','par','mate'];
const LETTERS={money:{a:500,ah:12,ad:'mercy',bh:-8},news:{a:200,ah:6,bh:3},worry:{ah:4,bh:-2,bd:'honor'},come:{ah:5,bh:-6,bd:'dare'},asked:{a:1000,ah:8,bh:-10},
  tip:{ah:2,bh:0,tip:1},sick:{a:1500,ah:15,ad:'mercy',bh:-12},photo:{ah:5,bh:3}};
const LETTER_K=Object.keys(LETTERS);
function homeOf(){if(!CAR)return null;if(!CAR.home){const kin=HOME_REL.map(r=>({r,n:pick(NAMES1)}));CAR.home={heart:55,kin,letter:null,next:CAR.day+2,got:0}}return CAR.home}
const homeK=()=>{const H=CAR&&CAR.home;if(!H)return 1;return H.heart>=70?1.05:H.heart<25?.95:1};
const kinOf=L=>CAR.home.kin[L.kin]||CAR.home.kin[0];
function newLetter(k){const H=homeOf();if(!H)return null;k=k||pick(LETTER_K);const kin=k==='tip'?2:Math.random()*H.kin.length|0;const s=pick(SITES.filter(x=>x.type!=='base'));
  H.letter={k,kin,day:CAR.day,place:s?s.id:null};H.got++;return H.letter}
function homeDay(){const H=homeOf();if(!H)return;if(H.letter&&CAR.day-H.letter.day>=5){H.heart=clamp(H.heart-4,0,100);H.letter=null;logE('log.home_unread')}
  if(!H.letter&&CAR.day>=H.next){newLetter();H.next=CAR.day+4+(Math.random()*3|0);if(G)radio('ops','ops.letter')}}
function answerLetter(opt){const H=homeOf();const L=H&&H.letter;if(!L)return'';const D=LETTERS[L.k];
  if(opt==='a'){if(D.a){if(!canPay(D.a))return'cr';money(-D.a)}H.heart=clamp(H.heart+D.ah,0,100);if(D.ad)deed(D.ad,1);
    if(D.tip){const s=SITE[L.place];const spot=s&&landSpot(s.x,s.z,rnd(300,600));if(spot){dropLoot(spot.x,spot.z,{r:Math.max(2,rollRarity(1))});G.marks=(G.marks||[]).concat([{x:spot.x,z:spot.z,k:'mark.stash'}]);radio('ops','ops.letter_tip',{place:siteName(s.id)})}}}
  else{H.heart=clamp(H.heart+D.bh,0,100);if(D.bd)deed(D.bd,1)}
  logE('log.home_letter',{name:tn(kinOf(L).n)});H.letter=null;saveCareer();return''}
function homeHTML(){const H=homeOf();if(!H)return'';const hw=H.heart>=70?'good':H.heart>=45?'ok':H.heart>=25?'low':'cold';
  let h=`<h3>${th('home.title')}</h3><div class="tags">${chip(th('home.heart.'+hw),hw==='good'?'#7dffa0':hw==='cold'?'#ff7a6a':'#ffd35a')}${H.kin.map(k=>chip(th('home.kin',{name:tn(k.n),rel:t('home.rel.'+k.r)}))).join('')}</div><p class="small dim">${th('home.note')}</p>`;
  const L=H.letter;if(!L)return h+`<p class="small dim">${th('home.none')}</p>`;const D=LETTERS[L.k],kin=kinOf(L),v={name:tn(kin.n),rel:t('home.rel.'+kin.r),place:L.place?siteName(L.place):'',cr:nf(D.a||0)};
  h+=`<div class="item"><p class="small dim">${th('home.from',v)}</p><p>“${th('letter.'+L.k,v)}”</p><div class="row">`+
    B(th('letter.'+L.k+'.a',v),()=>{const r=answerLetter('a');if(r==='cr')toast(t('ui.need_cr',{cr:nf(D.a)}),'bad');renderUI()},{cls:'primary',k:'lta',off:!!D.a&&!canPay(D.a)})+
    B(th('letter.'+L.k+'.b',v),()=>{answerLetter('b');renderUI()},{k:'ltb'})+'</div></div>';return h}
{const pp=TAB.pilot;TAB.pilot=()=>pp()+homeHTML()}
