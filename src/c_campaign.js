// ---------------------------------------------------------------- the career: money, factions, base, crew, gear and the pilot
let CAR=null,UID=1;
const SAVEKEY='valley-lift:career';
const uid=()=>(CAR?(CAR.uid=(CAR.uid||1)+1):UID++);
function newCareer(p){let old=null;try{old=JSON.parse(localStorage.getItem(SAVEKEY)||'null')}catch(e){}CAR={v:1,uid:1,pilot:{name:p.name,pron:p.pron,att:p.att,lvl:1,xp:0,pts:0,perks:{}},cr:1500,day:1,dayT:0,turnT:120,
    fac:{},own:{},bld:{hq:1,bunk:0,fuel:0,shop:0,armory:0,hangar:0,motor:0,strip:0,med:0,guns:0},build:null,
    items:{},gar:[],act:0,crew:[],cands:[],log:[],st:{jobs:0,kills:0,lost:0,earned:0},plan:null,intro:0,seen:{},first:1};
  for(const f of FACS)CAR.fac[f]={rep:0,str:50};for(const s of SITES)if(s.own0)CAR.own[s.id]=s.own0;
  const h=addVehicle('heron',true);CAR.act=h.u;
  const fl=makeItem('flr',0,1);fl.a=[];CAR.items[fl.u]=fl;h.eq.counter=fl.u;h.ammo.fl=6;
  genCands();logE('log.start',{name:p.name});inherit(old);saveCareer();applyCareer()}
function saveCareer(){if(!CAR)return;try{localStorage.setItem(SAVEKEY,JSON.stringify(CAR))}catch(e){}}
function loadCareer(){try{const j=JSON.parse(localStorage.getItem(SAVEKEY)||'null');if(j&&j.v===1&&j.pilot){CAR=j;applyCareer();return true}}catch(e){}return false}
function applyCareer(){for(const s of SITES)if(s.type!=='base'){s.own=CAR.own[s.id]||s.own0;if(s.flag)s.flag.tint=FAC[s.own].rgb}buildBase()}
const logE=(k,v)=>{CAR.log.push({d:CAR.day,k,v:v||{}});if(CAR.log.length>240)CAR.log.shift();if(CHRON.has(k))chron(k,v)};
function money(n,why){CAR.cr=Math.round(CAR.cr+n);if(n>0)CAR.st.earned+=n;if(n&&G)toast((n>0?'+':'')+t('ui.cr',{cr:nf(n)}),n>0?'good':'bad')}
const canPay=n=>CAR.cr>=n;
// ---------------------------------------------------------------- items
const rarName=r=>t('rar.'+r);
function rollRarity(boost){const luck=1+(boost||0)+pstat('loot')+callTier('hunter')*.05;let w=RARITY.map((r,i)=>r.w*(i===0?1:Math.pow(luck,i)));const s=w.reduce((a,b)=>a+b);let x=Math.random()*s;for(let i=0;i<w.length;i++){x-=w[i];if(x<=0)return i}return 0}
function makeItem(b,r,l,lg){const it={u:uid(),b,r,l:Math.max(1,l|0),a:[]};if(lg)it.lg=lg;const slot=IB[b].slot;
  const pool=Object.keys(AFX).filter(k=>AFX[k].for.split(' ').includes(slot));const n=Math.min(RARITY[r].n,pool.length);
  for(let i=0;i<n;i++){const k=pool.splice(Math.random()*pool.length|0,1)[0];it.a.push([k,rollAfx(k,it.l)])}return it}
function rollAfx(k,l){const r=AFX[k].r,f=clamp((l-1)/19,0,1.4);const v=lerp(r[0],r[1],f)*rnd(.7,1);return Math.abs(r[1])>=2?Math.round(v*10)/10:Math.round(v*1000)/1000}
function rollItem(l,o){o=o||{};let r=o.r!==undefined?o.r:rollRarity(o.boost);
  if(r===4){const ks=Object.keys(LEG).filter(k=>!o.slot||IB[LEG[k].b].slot===o.slot);if(ks.length){const k=pick(ks);return makeItem(LEG[k].b,4,l,k)}r=3}
  let bs=IB_ORDER.filter(b=>(!o.slot||IB[b].slot===o.slot)&&(!o.kind||IB[b].k.includes(o.kind)));if(!bs.length)bs=IB_ORDER;return makeItem(pick(bs),r,l)}
function itemStats(it){const b=IB[it.b],k=1+(it.l-1)*.035,S={};for(const x in b)if(typeof b[x]==='number')S[x]=b[x];
  if(S.dmg)S.dmg*=k;if(S.hull)S.hull*=k;if(S.flares)S.flares=Math.round(S.flares*(1+(it.l-1)*.02));
  for(const[a,v]of it.a){if(a==='dmg'||a==='rof'||a==='splash')S[a]=(S[a]||0)*(1+v);else if(a==='ammo')S.ammo=Math.round((S.ammo||0)*(1+v));else if(a==='acc')S.spread=(S.spread||0)*(1-v);
    else S['+'+a]=(S['+'+a]||0)+v}
  return S}
function itemName(it){if(it.lg)return tn(t('leg.'+it.lg));const base=t('ib.'+it.b);if(!it.a.length)return base;
  const pre=t('pre.'+it.a[0][0]);return it.a.length>1?t('ui.item_name2',{pre,base,suf:t('suf.'+it.a[1][0])}):t('ui.item_name1',{pre,base})}
const itemValue=it=>Math.round(IB[it.b].cost*(1+.03*it.l)*(1+it.r*.9));
const isEquipped=u=>CAR.gar.some(g=>Object.values(g.eq).includes(u));
const invItems=()=>Object.values(CAR.items).filter(it=>!isEquipped(it.u));
function gainItem(it,src){if(invItems().length>=60){const v=Math.round(itemValue(it)*.3);money(v);toast(t('ui.inv_full_sold',{item:itemName(it),cr:v}));return false}
  CAR.items[it.u]=it;if(it.r>=2)logE('log.loot',{item:itemName(it),r:it.r});return true}
// ---------------------------------------------------------------- vehicles
function addVehicle(v,free){const d=VEH[v],g={u:uid(),v,eq:{},hull:d.hull,fuel:1,ammo:{gun:0,pod:0,fl:0},over:0};CAR.gar.push(g);
  for(const b of d.kit||[]){const it=makeItem(b,0,CAR.pilot.lvl);it.a=[];CAR.items[it.u]=it;g.eq[IB[b].slot]=it.u}
  const S=vstats(g);g.hull=S.hull;g.ammo.gun=S.gun?S.gun.ammo:0;g.ammo.pod=S.pod?S.pod.ammo:0;g.ammo.fl=S.flares;return g}
const activeVeh=()=>CAR.gar.find(g=>g.u===CAR.act)||CAR.gar[0];
const vehName=v=>tn(t('veh.'+v));
function pstat0(k){if(!CAR)return 0;const P=CAR.pilot,pk=n=>(P.perks[n]||0)*PERKS[n].v,a=ATT[P.att]||{};
  if(k==='hull')return pk('nerves')+(a.hull||0);if(k==='dmg')return pk('trigger')+(a.dmg||0);if(k==='pay')return pk('tongue');if(k==='fuel')return pk('sipper');
  if(k==='loot')return pk('scrounge');if(k==='rep')return pk('friend')+(a.rep||0);if(k==='hands')return pk('hands');if(k==='squad')return pk('leader');return 0}
function vstats(g){const d=VEH[g.v],S={kind:d.kind,v:g.v,hull:d.hull,dr:d.dr||0,power:1,fuel:1,speed:1,dmg:d.dmg||1,flares:0,fe:.7,lock:1,radar:0,aim:0,stab:0,loot:0,pay:0,rep:0,crit:0,regen:0,leech:0,fx:{},gun:null,pod:null,seats:d.seats,crates:d.crates,pods:false};
  for(const slot of d.slots){const it=CAR&&g.eq[slot]?CAR.items[g.eq[slot]]:null;if(!it)continue;const st=itemStats(it);if(it.lg)S.fx[LEG[it.lg].fx]=1;
    if(slot==='gun'||slot==='turret')S.gun=Object.assign({b:it.b},st);else if(slot==='pod'||slot==='launcher'){S.pod=Object.assign({b:it.b},st);S.pods=true}
    if(st.hull&&slot!=='gun'&&slot!=='turret')S.hull+=st.hull;if(st.dr)S.dr+=st.dr;if(st.power)S.power+=st.power;if(st.fuel)S.fuel-=st.fuel;if(st.thirst&&!(it.lg&&LEG[it.lg].fx==='cool'))S.fuel+=st.thirst;if(st.speed)S.speed+=st.speed;
    if(st.flares){S.flares+=st.flares;S.fe=Math.max(S.fe,st.fe||.7)}if(st.lock)S.lock*=1-st.lock;if(st.radar)S.radar=Math.max(S.radar,st.radar);if(st.aim)S.aim=1;if(st.stab)S.stab=1;if(st.pay)S.pay+=st.pay;if(st.loot)S.loot+=st.loot;if(st.sys)S.sys=Math.min(.8,(S.sys||0)+st.sys);if(st.rep)S.rep+=st.rep;
    for(const k of['hull','dr','regen','power','fuel','speed','flares','lock','radar','loot','pay','rep','crit','leech']){const v=st['+'+k];if(!v)continue;
      if(k==='fuel')S.fuel-=v;else if(k==='lock')S.lock*=1-v;else if(k==='radar')S.radar+=v;else S[k]+=v}}
  S.hull=Math.round(S.hull*(1+pstat('hull'))*(1+g.over*.06));S.dmg*=1+pstat('dmg');S.dr=Math.min(.75,S.dr);S.fuel=Math.max(.3,S.fuel*(1-pstat('fuel'))*(S.fx.faith?.7:1));
  S.loot+=0;S.pay+=pstat('pay');S.rep+=pstat('rep');S.power*=1+g.over*.03;if(S.fx.ear)S.radar=Math.max(S.radar,6000);return S}
// ---------------------------------------------------------------- factions
const facName=f=>tn(t('fac.'+f));
const rep=f=>CAR?CAR.fac[f].rep:0;
function standing(f){const r=rep(f);return r<=-40?'hostile':r<-10?'wary':r<20?'neutral':r<50?'friendly':'allied'}
const hostileTo=f=>!!f&&f!=='relief'&&rep(f)<=-40;
function addRep(f,n,quiet){if(!f||!CAR)return;leaderRep(f,n);const before=standing(f);const k=n>0?1+pstat('rep')+(HL&&HL.S?HL.S.rep:0):1;
  for(const o of FACS){const d=o===f?n*k:n*k*rel(f,o)*.45;if(Math.abs(d)<.05)continue;CAR.fac[o].rep=clamp(CAR.fac[o].rep+d,-100,100)}
  for(const o of FACS){const now=standing(o);if(o===f&&now!==before||o!==f&&CAR.seen['st'+o]!==now){if(CAR.seen['st'+o]!==undefined&&now!==CAR.seen['st'+o]){
    if(!quiet)radio('ops',now==='hostile'?'ops.went_hostile':now==='allied'?'ops.went_allied':now==='friendly'&&CAR.seen['st'+o]!=='allied'?'ops.went_friendly':'ops.standing',{fac:facName(o),st:t('st.'+now)});
    logE('log.standing',{fac:facName(o),st:t('st.'+now)})}CAR.seen['st'+o]=now}}}
const siteName=id=>tn(t('site.'+id));
const ownSites=f=>SITES.filter(s=>s.own===f);
function setOwner(s,f,why){if(s.own===f)return;const old=s.own;s.own=f;CAR.own[s.id]=f;if(s.flag)s.flag.tint=FAC[f].rgb;
  if(s.type==='camp'&&G){G.ents=G.ents.filter(e=>e.site!==s.id||e.k==='loot');spawnCampDefences(s)}
  wevOnTaken(s,f,old);twOwner(s,f);
  if(f==='you'&&FAC[old]&&old!=='you'){ldrMem(old,'mem.took',{site:siteName(s.id)});ldrOp(old,-15)}
  logE('log.taken',{site:siteName(s.id),fac:facName(f),old:facName(old)})}
// the world moves on: every few minutes one faction tries to take a site from a rival
function worldTurn(){const F=CAR.fac;for(const f of FACS)F[f].str=clamp(F[f].str+(50-F[f].str)*.06,5,95);
  const p=CAR.plan;if(p){const s=SITE[p.site];if(s.own===p.def){const ch=clamp(.45+(F[p.att].str-F[p.def].str)/110,.12,.88);
      if(Math.random()<ch){setOwner(s,p.att);F[p.att].str+=4;F[p.def].str-=6;radio('ops','ops.news_taken',{att:facName(p.att),def:facName(p.def),site:siteName(s.id)})}
      else{F[p.def].str+=3;F[p.att].str-=4;radio('ops','ops.news_held',{att:facName(p.att),def:facName(p.def),site:siteName(s.id)});logE('log.held',{site:siteName(s.id),fac:facName(p.def)})}}
    CAR.plan=null}
  const opts=[];for(const a of FACS){if(a==='relief')continue;for(const b of FACS){if(b===a||b==='relief'||rel(a,b)>-.3)continue;
    for(const s of ownSites(b)){const near=ownSites(a).some(o=>dist2(o,s)<4200);if(near)opts.push({a,b,s,w:F[a].str/(F[b].str+10)*(s.type==='camp'?1.4:1)})}}}
  if(opts.length){let tot=opts.reduce((x,o)=>x+o.w,0),x=Math.random()*tot;let o=opts[0];for(const q of opts){x-=q.w;if(x<=0){o=q;break}}
    CAR.plan={att:o.a,def:o.b,site:o.s.id};radio('ops','ops.news_plan',{att:facName(o.a),def:facName(o.b),site:siteName(o.s.id)});
    if(G){const c=makeOffer('strike',{client:o.a,site:o.s,war:1});if(c){G.offers=G.offers.filter(x=>!x.war);G.offers.unshift(c);if(G.offers.length>boardSize()+1)G.offers.pop()}}}}
// ---------------------------------------------------------------- base buildings
const bldName=id=>t('bld.'+id);
const bldLv=id=>CAR?CAR.bld[id]||0:0;
function canBuild(id){const b=BLD[id],l=bldLv(id);if(l>=b.max)return'max';if(CAR.build)return'busy';if(id!=='hq'&&l+1>bldLv('hq'))return'hq';if(!canPay(b.cost[l+1]))return'cr';return''}
function startBuild(id){if(canBuild(id))return false;const l=bldLv(id)+1;money(-BLD[id].cost[l]);CAR.build={id,t:0,T:BLD[id].time[l]};radio('ops','ops.build_start',{b:bldName(id)});saveCareer();return true}
function updBuild(dt){const b=CAR.build;if(!b)return;b.t+=dt*(1+staffN('engineer')*.35);if(b.t>=b.T){CAR.bld[b.id]=(CAR.bld[b.id]||0)+1;CAR.build=null;buildBase();
  radio('ops','ops.build_done',{b:bldName(b.id),lv:CAR.bld[b.id]});logE('log.built',{b:bldName(b.id),lv:CAR.bld[b.id]});SFX.win&&SFX.win();saveCareer()}}
const boardSize=()=>2+bldLv('hq');
const crewCap=()=>[2,4,6,8][bldLv('bunk')];
// ---------------------------------------------------------------- crew: hired hands with roles, traits, moods and friendships
const staffN=role=>CAR?CAR.crew.filter(m=>m.assign==='base'&&m.role===role&&m.st==='ok'&&postOf(m)==='trade').length:0;
const mercName=m=>m&&m.nk?t('nk.fmt',{first:tn(m.n1),nick:t('nk.'+m.nk),last:tn(m.n2)}):tn(m.n1)+' '+tn(m.n2);
function genMerc(){const role=pick(ROLES),lvl=Math.max(1,CAR.pilot.lvl-1+(Math.random()*3|0)),tr=pick(TRAITS);
  let wage=Math.round((90+lvl*35)*(tr==='cheap'?.7:tr==='greedy'?1.4:1)/5)*5;
  return nmCand(ensureLife({id:uid(),n1:pick(NAMES1),n2:pick(NAMES2),role,lvl,xp:0,hp:100,trait:tr,wage,fee:wage*4,mood:55,st:'ok',hurtT:0,assign:'squad',kills:0,jobs:0,rel:{},hist:[],age:22+(Math.random()*30|0)}))}
function genCands(){CAR.cands=[];for(let i=0;i<3+bldLv('bunk');i++)CAR.cands.push(genMerc())}
function hire(id){const c=CAR.cands.find(m=>m.id===id);if(!c)return'none';if(CAR.crew.length>=crewCap())return'full';if(!canPay(c.fee))return'cr';if(nmRefuse(c))return'nm';
  money(-c.fee);CAR.cands=CAR.cands.filter(m=>m!==c);c.hist.push({d:CAR.day,k:'hist.hired'});CAR.crew.push(c);radio('ops','ops.hired',{name:mercName(c),role:t('role.'+c.role)});logE('log.hired',{name:mercName(c)});saveCareer();return''}
function dismiss(id){const m=CAR.crew.find(x=>x.id===id);if(!m)return;CAR.crew=CAR.crew.filter(x=>x!==m);for(const o of CAR.crew)delete o.rel[m.id];logE('log.left',{name:mercName(m)});saveCareer()}
const squad=()=>CAR?CAR.crew.filter(m=>m.assign==='squad'&&m.st==='ok'&&!m.away&&!tooTired(m)):[];
function mercXP(m,n){m.xp+=n;const need=120*m.lvl;if(m.xp>=need){m.xp-=need;m.lvl++;m.mood=Math.min(100,m.mood+8);toast(t('ui.merc_level',{name:mercName(m),lv:m.lvl}),'good');m.hist.push({d:CAR.day,k:'hist.level',v:{lv:m.lvl}})}}
function moodAll(n,who){for(const m of who||CAR.crew)m.mood=clamp(m.mood+n*(m.trait==='swift'&&n<0?.7:1),0,100)}
function bond(list,n){for(const a of list)for(const b of list)if(a!==b)a.rel[b.id]=clamp((a.rel[b.id]||0)+n,-100,100)}
function hurtMerc(m,n){m.hp-=n*(m.trait==='tough'?.7:1);if(m.hp<=0){m.hp=0;return true}return false}
function payday(){dailyIncome();tradeDay();lifeDay();roomsDay();leadersDay();wevDay();prisonDay();rivalDay();goalsDay();nameDay();advanceDay();townsDay();injuryDay();diploDay();rumourDay();paintDay();petDay();callDay();btyDay();paperDay();loanDay();homeDay();aucDay();reconDay();protDay();hostDay();moleDay();folkDay();lendDay();wallDay();insDay();retDay();mntDay();wedDay();fireDay();seasonDay();voteDay();defDay();feudDay();wearDay();liftDay();stealDay();fatDay();farpDay();mineDay();schoolDay();mstDay();worksDay();storeDay();medDay();custDay();tourDay();dreamDay();mailDay();avDay();wildDay();darkDay();windDay();heatDay();rdDay();noiseDay();chrDay();festDay();hstDay();lostDay();fldDay();sprDay();lnDay();metDay();thrDay();hdDay();jmpDay();railDay();seedDay();logDay();wolfDay();flmDay();pchDay();digDay();balDay();mastDay();frDay();tagDay();vfDay();fgDay();lsDay();skDay();sfDay();ijDay();ndDay();btDay();hcDay();hvDay();rwDay();shwDay();lcsDay();hgtDay();lkDay();fshDay();dwDay();hyDay();sqDay();obDay();lfDay();mhDay();eqDay();rbDay();rsDay();ouDay();csDay();sgDay();sbDay();pxDay();dfDay();lgDay();cnDay();ecDay();wkDay();bwDay();brDay();rpDay();rfDay();ogDay();tnDay();cbDay();mnDay();arDay();bmDay();sdDay();haDay();pcDay();krDay();rgDay();xfDay();cvDay();swDay();zoDay();tiDay();wyDay();ryDay();ibDay();ppDay();blDay();fbDay();psDay();acDay();ccDay();elDay();gpDay();ubDay();fmDay();rcDay();dvDay();bgDay();cpDay();tbDay();vbDay();pkDay();fwDay();svDay();tcDay();egDay();hjDay();pnDay();lqDay();wqDay();vgDay();smDay();zpDay();icDay();bkDay();gqDay();qpDay();xdDay();jqDay();mqDay();zrDay();zdDay();yqDay();xqDay();nqDay();ybDay();jxDay();qzDay();jwDay();lpDay();kvDay();sjDay();qnDay();dqDay();kjDay();riDay();zqDay();qvDay();yvDay();zgDay();vqDay();wjDay();nwDay();kqDay();jyDay();zkDay();jkDay();qkDay();vwDay();jhDay();xgDay();ztDay();qtDay();ykDay();vjDay();jvDay();zbDay();cqDay();qcDay();xnDay();bqDay();jzDay();qjDay();yjDay();jbDay();yhDay();xjDay();kbDay();fjDay();jdDay();bjDay();zjDay();qdDay();jfDay();zvDay();qgDay();xkDay();jgDay();zfDay();xmDay();jnDay();xwDay();jrDay();jtDay();vsDay();grDay();bannerDay();const due=CAR.crew.reduce((a,m)=>a+m.wage,0);
  if(due&&canPay(due)){money(-due);radio('ops','ops.payday',{cr:due});moodAll(3)}
  else if(due){radio('ops','ops.payday_short',{cr:due});moodAll(-25);for(const m of CAR.crew.slice())if(m.mood<12){radio('ops','ops.quit',{name:mercName(m)});m.hist.push({d:CAR.day,k:'hist.quit'});dismiss(m.id)}}
  for(const m of CAR.crew){if(m.assign==='idle')m.mood=clamp(m.mood-4,0,100);if(m.trait==='greedy')m.mood=clamp(m.mood+(CAR.cr>20000?2:-2),0,100)}
  genCands()}
function updCrew(dt){lifeRest(dt);const heal=(.25+bldLv('med')*.35+staffN('medic')*.3)*dt;
  for(const m of CAR.crew){if(m.st==='hurt'){m.hp+=heal;if(m.hp>=100){m.hp=100;m.st='ok';toast(t('ui.merc_healed',{name:mercName(m)}),'good')}}}}
// ---------------------------------------------------------------- the pilot
const xpNeed=l=>Math.round(400*Math.pow(l,1.45));
function addXP(n){if(!CAR||n<=0)return;const P=CAR.pilot;P.xp+=Math.round(n);while(P.xp>=xpNeed(P.lvl)){P.xp-=xpNeed(P.lvl);P.lvl++;P.pts++;
  G.banner={t:t('ui.level_up',{lv:P.lvl}),s:t('ui.level_up_sub'),age:0,dur:4.5};radio('ops','ops.level_up',{lv:P.lvl});logE('log.level',{lv:P.lvl});SFX.win&&SFX.win()}}
function buyPerk(k){const P=CAR.pilot;if(P.pts<1||(P.perks[k]||0)>=3)return false;P.pts--;P.perks[k]=(P.perks[k]||0)+1;refreshStats();saveCareer();return true}
// ---------------------------------------------------------------- the clock: days, paydays and world turns
const DAYLEN=480;
function updCareer(dt){if(!CAR)return;CAR.dayT+=dt;if(CAR.dayT>=DAYLEN){CAR.dayT-=DAYLEN;CAR.day++;payday();saveCareer()}
  CAR.turnT-=dt;if(CAR.turnT<=0){CAR.turnT=200;worldTurn();saveCareer()}updBuild(dt);updCrew(dt)}
