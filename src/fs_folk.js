// ---------------------------------------------------------------- camp followers: people settle outside your wire, and a mercenary camp slowly becomes a village
const FOLK_K={family:1.4,smith:1,cook:1,trader:1,healer:.8,teacher:.7,drifters:1};
const folkOf=()=>CAR?(CAR.folk=CAR.folk||{pop:0,mood:60,pol:0,tr:{},fam:0,next:4,raid:null,kid:0}):null;
function folkArrive(k){const F=folkOf();k=k||wpick(FOLK_K);const n=k==='family'?3+(Math.random()*3|0):k==='drifters'?2+(Math.random()*2|0):1;addDecision('f_'+k,{count:n},{k,n},['yes','no']);return k}
function wpick(W){let s=0;for(const k in W)s+=W[k];let r=Math.random()*s;for(const k in W){r-=W[k];if(r<=0)return k}return Object.keys(W)[0]}
function folkTake(o,d){const F=folkOf();if(o!=='yes'){if(d.k==='family')deed('ruth',1);return}
  if(d.k==='drifters'&&Math.random()<.3){storeTake('food',Math.min(3,(CAR.store||{}).food||0));const cr=Math.min(CAR.cr,300);money(-cr);logE('log.folk_robbed',{cr:nf(cr)});return}
  F.pop+=d.n;if(d.k==='family'){F.fam++;deed('mercy',1)}else if(d.k!=='drifters')F.tr[d.k]=(F.tr[d.k]||0)+1;logE('log.folk_came',{count:d.n})}
for(const k in FOLK_K)EVR['f_'+k]=folkTake;
const folkNeed=()=>Math.ceil(folkOf().pop/4);
function folkRaid(){const F=folkOf();if(!F||F.raid)return;F.raid={day:CAR.day,f:pick(FACS.filter(x=>x!=='relief'))};radio('ops','ops.folk_raid');folkSpawn()}
function folkSpawn(){const F=folkOf(),R=F&&F.raid;if(!R||R.sp||!G)return;const b=SITE.base;if(!b)return;R.sp=1;
  for(let i=0;i<5;i++){const p=landSpot(b.x,b.z,rnd(160,260))||{x:b.x+180+i*4,z:b.z};const e=infantry(p.x,p.z,'e',null);e.fac=R.f;e.hunt=1;e.btyG=1;e.grp='folk';G.ents.push(e)}}
function folkDay(){const F=folkOf();
  if(CAR.day>=F.next){F.next=CAR.day+2+(Math.random()*3|0);if(Math.random()<.5+Math.min(.3,F.pop*.01))folkArrive()}
  if(F.raid&&F.raid.day<CAR.day){const lost=Math.ceil(F.pop*.25);F.pop-=lost;F.mood-=15;storeTake('food',Math.min(4,(CAR.store||{}).food||0));logE('log.folk_sacked',{count:lost});
    if(G)G.ents=G.ents.filter(e=>e.grp!=='folk');F.raid=null}
  if(!F.pop)return;
  if(storeTake('food',folkNeed()))F.mood+=2;else{F.mood-=8;logE('log.folk_hungry')}
  if(F.pol===1){money(F.pop*15);F.mood-=1}else if(F.pol===2){money(F.pop*30);F.mood-=3}else F.mood+=1;
  const T=F.tr;if(T.smith&&CAR.day%2===0)storeAdd('parts',T.smith);if(T.cook)moodAll(Math.min(3,T.cook));if(T.trader)money(T.trader*60);
  if(T.healer)for(const m of CAR.crew)if(m.st==='hurt')m.hp=Math.min(99,m.hp+5*T.healer);
  if(F.fam&&CAR.day%6===0&&Math.random()<.35+(T.teacher||0)*.15){const m=genMerc();m.fee=0;m.loy=70;m.mood=75;m.hist.push({d:CAR.day,k:'hist.folk_grew'});CAR.cands.unshift(m);logE('log.folk_grew',{name:mercName(m)})}
  F.mood=clamp(F.mood,0,100);
  if(F.mood<20){const n=Math.min(F.pop,1+(Math.random()*3|0));F.pop-=n;if(F.fam&&Math.random()<.4)F.fam--;logE('log.folk_left',{count:n})}
  if(F.pop>=6&&!F.raid&&Math.random()<.1)folkRaid()}
function updFolk(dt){const F=CAR&&CAR.folk,R=F&&F.raid;if(!R||!G||state!=='play')return;if(!R.sp){folkSpawn();return}
  if(!G.ents.some(e=>e.grp==='folk'&&e.hp>0)){F.raid=null;F.mood=clamp(F.mood+10,0,100);deed('honor',1);radio('ops','ops.folk_saved');logE('log.folk_saved')}}
function folkHTML(){const F=CAR.folk;if(!F||!F.pop&&!F.raid)return'';const mc=F.mood<30?'#ff6a5a':F.mood<55?'#ffd35a':'#9effb0';
  let h=`<h3>${th('folk.title')}</h3><div class="item"><p>${th('folk.text',{count:F.pop})}</p><div class="stat"><span>${th('folk.mood')}</span>${barH(F.mood/100,mc)}</div><div class="tags">`;
  for(const k in F.tr)if(F.tr[k])h+=chip(th('folk.tr.'+k,{count:F.tr[k]}));
  h+=chip(th('folk.food',{count:folkNeed()}),((CAR.store||{}).food||0)<folkNeed()?'#ff7a6a':null)+`</div>`;
  if(F.raid)h+=`<p class="bad">${th('folk.raid')}</p>`;
  h+=`<p class="small dim">${th('folk.pol_note')}</p>`;
  for(let i=0;i<3;i++)h+=B(th('folk.pol.'+i)+(F.pol===i?' ✓':''),()=>{F.pol=i;saveCareer();renderUI()},{k:'fpol'+i,cls:F.pol===i?'primary':''});
  return h+'</div>'}
{const bb=TAB.base;TAB.base=()=>bb()+folkHTML()}
